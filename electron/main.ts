/**
 * MELLAH POS — Electron Main Process
 * Handles window creation, IPC handlers, SQLite database, and sync engine.
 */
import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import path from 'path'
import fs from 'fs'

// Disable GPU shader disk cache and HTTP cache to prevent Windows permission issues (Access Denied 0x5)
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache')
app.commandLine.appendSwitch('disable-http-cache')

// Force userData path to be inside the project workspace directory to avoid Windows AppData permission issues (Access Denied 0x5)
const localUserData = path.join(process.cwd(), '.data')
if (!fs.existsSync(localUserData)) {
  fs.mkdirSync(localUserData, { recursive: true })
}
app.setPath('userData', localUserData)

import { getDatabase, closeDatabase } from './database/db'

let mainWindow: BrowserWindow | null = null
const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1280,
    minHeight: 720,
    frame: true,
    backgroundColor: '#F2F2F7',
    icon: path.join(__dirname, '../assets/icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    show: true,
  })

  if (VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  // Open DevTools in dev mode
  mainWindow.webContents.openDevTools()

  // Window control IPC handlers
  ipcMain.on('window:minimize', () => mainWindow?.minimize())
  ipcMain.on('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow?.maximize()
    }
  })
  ipcMain.on('window:close', () => mainWindow?.close())
  ipcMain.handle('window:isMaximized', () => mainWindow?.isMaximized())
}

// Initialize database
app.whenReady().then(() => {
  app.setAppUserModelId('com.mellah.pos')
  const db = getDatabase()

  // ============================================
  // DATABASE IPC HANDLERS
  // ============================================

  // --- Settings ---
  ipcMain.handle('settings:get', (_e, key: string) => {
    try {
      const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as { value: string } | undefined
      return { success: true, data: row ? row.value : null }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('settings:getAll', () => {
    try {
      const rows = db.prepare('SELECT key, value FROM settings').all() as { key: string, value: string }[]
      const result: Record<string, string> = {}
      rows.forEach(r => { result[r.key] = r.value })
      return { success: true, data: result }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('settings:set', (_e, key: string, value: string) => {
    try {
      db.prepare('INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)').run(key, value)
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('settings:setMultiple', (_e, entries: Record<string, string>) => {
    try {
      const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)')
      const runTransaction = db.transaction((data: Record<string, string>) => {
        for (const [k, v] of Object.entries(data)) {
          stmt.run(k, v)
        }
      })
      runTransaction(entries)
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  // --- Users ---
  ipcMain.handle('users:getAll', () => {
    try {
      const rows = db.prepare('SELECT id, name, role, pin, active FROM users WHERE active = 1').all()
      return { success: true, data: rows }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('users:create', (_e, user: any) => {
    try {
      db.prepare('INSERT OR REPLACE INTO users (id, name, role, pin, active, updated_at) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)')
        .run(user.id, user.name, user.role, user.pin, user.active ?? 1)
      return { success: true, data: user }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('users:verifyPin', (_e, userId: string, pin: string) => {
    try {
      const user = db.prepare('SELECT id, name, role, pin, active FROM users WHERE id = ? AND pin = ? AND active = 1').get(userId, pin)
      return { success: !!user, data: user || null }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  // --- Categories ---
  ipcMain.handle('categories:getAll', () => {
    try {
      const rows = db.prepare('SELECT id, name, color, icon, branch_id FROM categories').all()
      return { success: true, data: rows }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  // --- Products & Variants ---
  ipcMain.handle('products:getAll', () => {
    try {
      const products = db.prepare('SELECT id, name, category_id, description, image_path, season, active, featured, selling_price, purchase_cost FROM products WHERE active = 1').all() as any[]
      for (const p of products) {
        p.variants = db.prepare('SELECT id, product_id, size, color, color_name, barcode, stock_quantity, low_stock_threshold, expiry_date FROM product_variants WHERE product_id = ?').all(p.id)
      }
      return { success: true, data: products }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('products:getById', (_e, id: string) => {
    try {
      const product = db.prepare('SELECT id, name, category_id, description, image_path, season, active, featured, selling_price, purchase_cost FROM products WHERE id = ?').get(id) as any
      if (product) {
        product.variants = db.prepare('SELECT id, product_id, size, color, color_name, barcode, stock_quantity, low_stock_threshold, expiry_date FROM product_variants WHERE product_id = ?').all(id)
      }
      return { success: !!product, data: product || null }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('products:search', (_e, query: string) => {
    try {
      const q = `%${query.toLowerCase()}%`
      const products = db.prepare(`
        SELECT DISTINCT p.* FROM products p
        LEFT JOIN product_variants v ON p.id = v.product_id
        WHERE p.active = 1 AND (LOWER(p.name) LIKE ? OR v.barcode LIKE ?)
      `).all(q, q) as any[]
      for (const p of products) {
        p.variants = db.prepare('SELECT id, product_id, size, color, color_name, barcode, stock_quantity, low_stock_threshold, expiry_date FROM product_variants WHERE product_id = ?').all(p.id)
      }
      return { success: true, data: products }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('products:create', (_e, product: any) => {
    try {
      db.prepare('INSERT INTO products (id, name, category_id, description, image_path, season, active, featured, selling_price, purchase_cost, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)')
        .run(product.id, product.name, product.category_id, product.description || '', product.image_path || '', product.season || 'all', product.active ?? 1, product.featured ?? 0, product.selling_price, product.purchase_cost)
      return { success: true, data: product }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('products:createVariant', (_e, variant: any) => {
    try {
      db.prepare('INSERT INTO product_variants (id, product_id, size, color, color_name, barcode, stock_quantity, low_stock_threshold, expiry_date, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)')
        .run(variant.id, variant.product_id, variant.size, variant.color, variant.color_name, variant.barcode || null, variant.stock_quantity ?? 0, variant.low_stock_threshold ?? 5, variant.expiry_date || null)
      return { success: true, data: variant }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  // --- Customers ---
  ipcMain.handle('customers:getAll', () => {
    try {
      const rows = db.prepare('SELECT id, name, phone, email, address, total_spent, visit_count, loyalty_points FROM customers').all()
      return { success: true, data: rows }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('customers:create', (_e, customer: any) => {
    try {
      db.prepare('INSERT INTO customers (id, name, phone, email, address, total_spent, visit_count, loyalty_points, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)')
        .run(customer.id, customer.name, customer.phone || '', customer.email || '', customer.address || '', customer.total_spent ?? 0.0, customer.visit_count ?? 0, customer.loyalty_points ?? 0)
      return { success: true, data: customer }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('customers:search', (_e, query: string) => {
    try {
      const q = `%${query.toLowerCase()}%`
      const rows = db.prepare('SELECT id, name, phone, email, address, total_spent, visit_count, loyalty_points FROM customers WHERE LOWER(name) LIKE ? OR phone LIKE ?').all(q, q)
      return { success: true, data: rows }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('customers:updatePoints', (_e, id: string, points: number) => {
    try {
      db.prepare('UPDATE customers SET loyalty_points = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(points, id)
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  // --- Suppliers ---
  ipcMain.handle('suppliers:getAll', () => {
    try {
      const rows = db.prepare('SELECT id, name, phone, email, address, note FROM suppliers').all()
      return { success: true, data: rows }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('suppliers:create', (_e, supplier: any) => {
    try {
      db.prepare('INSERT INTO suppliers (id, name, phone, email, address, note, updated_at) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)')
        .run(supplier.id, supplier.name, supplier.phone || '', supplier.email || '', supplier.address || '', supplier.note || '')
      return { success: true, data: supplier }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  // --- Sales & Checkout ---
  ipcMain.handle('sales:getAll', () => {
    try {
      const sales = db.prepare('SELECT id, customer_id, customer_name, user_id, total_amount, discount_amount, payment_method, status, note, created_at FROM sales').all() as any[]
      for (const s of sales) {
        s.items = db.prepare('SELECT id, sale_id, product_id, variant_id, product_name, variant_info, quantity, unit_price, total_price FROM sale_items WHERE sale_id = ?').all(s.id)
      }
      return { success: true, data: sales }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('sales:create', (_e, sale: any) => {
    const runTransaction = db.transaction((s: any) => {
      // 1. Insert sale
      db.prepare('INSERT INTO sales (id, customer_id, customer_name, user_id, total_amount, discount_amount, payment_method, status, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .run(s.id, s.customer_id || null, s.customer_name || null, s.user_id, s.total_amount, s.discount_amount || 0.0, s.payment_method, s.status || 'completed', s.note || '', s.created_at || new Date().toISOString())

      // 2. Insert items and adjust stock
      const insertItem = db.prepare('INSERT INTO sale_items (id, sale_id, product_id, variant_id, product_name, variant_info, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      const getStock = db.prepare('SELECT stock_quantity FROM product_variants WHERE id = ?')
      const updateStock = db.prepare('UPDATE product_variants SET stock_quantity = stock_quantity - ? WHERE id = ?')
      const logMovement = db.prepare('INSERT INTO stock_movements (id, variant_id, change_qty, type, reference_id, before_qty, after_qty) VALUES (?, ?, ?, ?, ?, ?, ?)')

      for (const item of s.items) {
        insertItem.run(item.id, s.id, item.product_id, item.variant_id, item.product_name, item.variant_info, item.quantity, item.unit_price, item.total_price)
        
        const currentStock = (getStock.get(item.variant_id) as { stock_quantity: number } | undefined)?.stock_quantity || 0
        updateStock.run(item.quantity, item.variant_id)
        
        logMovement.run(crypto.randomUUID(), item.variant_id, -item.quantity, 'sale', s.id, currentStock, Math.max(0, currentStock - item.quantity))
      }

      // 3. Update customer stats if selected
      if (s.customer_id) {
        db.prepare('UPDATE customers SET total_spent = total_spent + ?, visit_count = visit_count + 1 WHERE id = ?')
          .run(s.total_amount, s.customer_id)
      }

      // 4. Create debt record if debt payment method
      if (s.payment_method === 'debt' && s.customer_id) {
        db.prepare('INSERT INTO debts (id, customer_id, customer_name, sale_id, total_amount, paid_amount, status) VALUES (?, ?, ?, ?, ?, 0.0, \'pending\')')
          .run(crypto.randomUUID(), s.customer_id, s.customer_name || 'Customer', s.id, s.total_amount)
      }
    })

    try {
      runTransaction(sale)
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('sales:getStats', (_e, period: string) => {
    try {
      const now = new Date()
      let startDateStr: string
      
      switch (period) {
        case 'today':
          startDateStr = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
          break
        case 'week':
          startDateStr = new Date(now.getTime() - 7 * 86400000).toISOString()
          break
        case 'month':
          startDateStr = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
          break
        default:
          startDateStr = new Date(now.getTime() - 90 * 86400000).toISOString()
      }

      const sales = db.prepare('SELECT id, total_amount, created_at FROM sales WHERE status = \'completed\' AND created_at >= ?').all(startDateStr) as any[]
      const revenue = sales.reduce((sum, s) => sum + s.total_amount, 0)
      const count = sales.length
      const avgBasket = count > 0 ? revenue / count : 0

      // Trend data
      const trendMap: Record<string, number> = {}
      sales.forEach(s => {
        const dateStr = s.created_at.substring(0, 10)
        trendMap[dateStr] = (trendMap[dateStr] || 0) + s.total_amount
      })
      const dailyData = Object.entries(trendMap)
        .map(([date, amount]) => ({ date, amount }))
        .sort((a, b) => a.date.localeCompare(b.date))

      // Recent sales with items
      const recentSales = db.prepare('SELECT id, customer_name, total_amount, payment_method, created_at FROM sales ORDER BY created_at DESC LIMIT 10').all() as any[]
      for (const rs of recentSales) {
        rs.items = db.prepare('SELECT product_name FROM sale_items WHERE sale_id = ? LIMIT 1').all(rs.id)
      }

      return {
        success: true,
        data: { revenue, count, avgBasket, dailyData, recentSales }
      }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  // --- Purchases ---
  ipcMain.handle('purchases:getAll', () => {
    try {
      const rows = db.prepare('SELECT id, supplier_id, supplier_name, total_amount, payment_method, status, note, created_at FROM purchases').all()
      return { success: true, data: rows }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('purchases:create', (_e, purchase: any) => {
    const runTransaction = db.transaction((p: any) => {
      // 1. Insert purchase
      db.prepare('INSERT INTO purchases (id, supplier_id, supplier_name, total_amount, payment_method, status, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .run(p.id, p.supplier_id || null, p.supplier_name, p.total_amount, p.payment_method, p.status || 'completed', p.note || '', p.created_at || new Date().toISOString())

      // 2. Add stock and log movement
      const getStock = db.prepare('SELECT stock_quantity FROM product_variants WHERE id = ?')
      const updateStock = db.prepare('UPDATE product_variants SET stock_quantity = stock_quantity + ? WHERE id = ?')
      const logMovement = db.prepare('INSERT INTO stock_movements (id, variant_id, change_qty, type, reference_id, before_qty, after_qty) VALUES (?, ?, ?, ?, ?, ?, ?)')

      if (p.items) {
        for (const item of p.items) {
          const currentStock = (getStock.get(item.variant_id) as { stock_quantity: number } | undefined)?.stock_quantity || 0
          updateStock.run(item.quantity, item.variant_id)
          logMovement.run(crypto.randomUUID(), item.variant_id, item.quantity, 'purchase', p.id, currentStock, currentStock + item.quantity)
        }
      }
    })

    try {
      runTransaction(purchase)
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  // --- Expenses ---
  ipcMain.handle('expenses:getAll', () => {
    try {
      const rows = db.prepare('SELECT id, category, amount, description, payment_method, created_at FROM expenses').all()
      return { success: true, data: rows }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('expenses:create', (_e, expense: any) => {
    try {
      db.prepare('INSERT INTO expenses (id, category, amount, description, payment_method, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(expense.id, expense.category, expense.amount, expense.description || '', expense.payment_method, expense.created_at || new Date().toISOString())
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  // --- Debts ---
  ipcMain.handle('debts:getAll', () => {
    try {
      const rows = db.prepare('SELECT id, customer_id, customer_name, sale_id, total_amount, paid_amount, status, created_at FROM debts').all()
      return { success: true, data: rows }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('debts:createPayment', (_e, payment: any) => {
    const runTransaction = db.transaction((p: any) => {
      // 1. Insert payment record
      db.prepare('INSERT INTO debt_payments (id, debt_id, amount, payment_method, note, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(p.id, p.debt_id, p.amount, p.payment_method, p.note || '', new Date().toISOString())

      // 2. Fetch debt current state
      const debt = db.prepare('SELECT total_amount, paid_amount, customer_id FROM debts WHERE id = ?').get(p.debt_id) as any
      if (!debt) throw new Error('Debt record not found')

      const newPaidAmount = debt.paid_amount + p.amount
      const newStatus = newPaidAmount >= debt.total_amount ? 'paid' : 'partial'

      // 3. Update debt
      db.prepare('UPDATE debts SET paid_amount = ?, status = ? WHERE id = ?')
        .run(newPaidAmount, newStatus, p.debt_id)

      // 4. Update customer spent
      db.prepare('UPDATE customers SET total_spent = total_spent + ? WHERE id = ?')
        .run(p.amount, debt.customer_id)
    })

    try {
      runTransaction(payment)
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  // --- Inventory ---
  ipcMain.handle('inventory:getMovements', () => {
    try {
      const rows = db.prepare(`
        SELECT m.id, m.variant_id, m.change_qty, m.type, m.reference_id, m.before_qty, m.after_qty, m.created_at,
               v.size, v.color_name, p.name as product_name
        FROM stock_movements m
        JOIN product_variants v ON m.variant_id = v.id
        JOIN products p ON v.product_id = p.id
        ORDER BY m.created_at DESC
        LIMIT 50
      `).all()
      return { success: true, data: rows }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('inventory:adjustStock', (_e, variantId: string, changeQty: number, type: string, refId: string) => {
    const runTransaction = db.transaction(() => {
      const variant = db.prepare('SELECT stock_quantity FROM product_variants WHERE id = ?').get(variantId) as { stock_quantity: number } | undefined
      if (!variant) throw new Error('Variant not found')

      const before = variant.stock_quantity
      const after = Math.max(0, before + changeQty)

      db.prepare('UPDATE product_variants SET stock_quantity = ? WHERE id = ?').run(after, variantId)
      db.prepare('INSERT INTO stock_movements (id, variant_id, change_qty, type, reference_id, before_qty, after_qty) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(crypto.randomUUID(), variantId, changeQty, type, refId || null, before, after)
    })

    try {
      runTransaction()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  // --- System Backup & Restore ---
  ipcMain.handle('system:backupDb', async () => {
    try {
      const userData = app.getPath('userData')
      const dbPath = path.join(userData, 'mellah.db')
      
      const { filePath, canceled } = await dialog.showSaveDialog(mainWindow!, {
        title: 'Save Database Backup',
        defaultPath: path.join(app.getPath('downloads'), `mellah_backup_${Date.now()}.db`),
        filters: [{ name: 'SQLite Database', extensions: ['db'] }]
      })

      if (canceled || !filePath) return { success: false, error: 'Backup canceled' }

      fs.copyFileSync(dbPath, filePath)
      return { success: true, filePath }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('system:restoreDb', async () => {
    try {
      const userData = app.getPath('userData')
      const dbPath = path.join(userData, 'mellah.db')

      const { filePaths, canceled } = await dialog.showOpenDialog(mainWindow!, {
        title: 'Select Backup Database to Restore',
        properties: ['openFile'],
        filters: [{ name: 'SQLite Database', extensions: ['db'] }]
      })

      if (canceled || filePaths.length === 0) return { success: false, error: 'Restore canceled' }

      const backupPath = filePaths[0]

      closeDatabase()
      fs.copyFileSync(backupPath, dbPath)
      getDatabase()

      mainWindow?.reload()
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  })

  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
