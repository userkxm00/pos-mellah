/**
 * MELLAH POS — Local Database Connection Manager (better-sqlite3)
 */
import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'
import { SCHEMA } from './schema'

let dbInstance: Database.Database | null = null

export function closeDatabase(): void {
  if (dbInstance) {
    try {
      dbInstance.close()
    } catch (_) {}
    dbInstance = null
  }
}

export function getDatabase(): Database.Database {
  if (dbInstance) return dbInstance

  // Determine database path: app userData or temporary local directory if app not fully loaded
  let dbPath = ':memory:'
  try {
    const userData = app.getPath('userData')
    dbPath = path.join(userData, 'mellah.db')
  } catch (err) {
    // Fallback for environment/pre-ready stages
    dbPath = path.join(process.cwd(), 'mellah.db')
  }

  dbInstance = new Database(dbPath, { verbose: console.log })
  
  // Enable WAL (Write-Ahead Logging) mode for performance and concurrent reading
  dbInstance.pragma('journal_mode = WAL')
  dbInstance.pragma('foreign_keys = ON')

  // Initialize DB tables schema
  dbInstance.exec(SCHEMA)

  // Migration: Add loyalty_points column to customers table if not exists
  try {
    dbInstance.prepare('ALTER TABLE customers ADD COLUMN loyalty_points INTEGER DEFAULT 0').run()
  } catch (_) {
    // Column already exists or table is not ready
  }

  // Seed default categories if empty
  const catCount = dbInstance.prepare('SELECT count(*) as count FROM categories').get() as { count: number }
  if (catCount.count === 0) {
    const insertCat = dbInstance.prepare('INSERT INTO categories (id, name, color, icon) VALUES (?, ?, ?, ?)')
    const defaultCats = [
      ['cat-1', 'T-Shirts', '#C9A84C', 'shirt'],
      ['cat-2', 'Pants', '#3B82F6', 'scissors'],
      ['cat-3', 'Jackets', '#EF4444', 'cloud-snow'],
      ['cat-4', 'Shoes', '#22C55E', 'footprints'],
      ['cat-5', 'Accessories', '#A855F7', 'watch'],
    ]
    const transaction = dbInstance.transaction(() => {
      for (const cat of defaultCats) {
        insertCat.run(cat[0], cat[1], cat[2], cat[3])
      }
    })
    transaction()
  }

  // Seed default products if empty
  const prodCount = dbInstance.prepare('SELECT count(*) as count FROM products').get() as { count: number }
  if (prodCount.count === 0) {
    const insertProd = dbInstance.prepare('INSERT INTO products (id, name, category_id, description, selling_price, purchase_cost, season, featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    const insertVar = dbInstance.prepare('INSERT INTO product_variants (id, product_id, size, color, color_name, barcode, stock_quantity) VALUES (?, ?, ?, ?, ?, ?, ?)')
    
    const transaction = dbInstance.transaction(() => {
      // Product 1
      insertProd.run('prod-1', 'Premium Cotton T-Shirt', 'cat-1', '100% organic cotton slim fit t-shirt', 3500, 1800, 'summer', 1)
      insertVar.run('var-1-1', 'prod-1', 'M', '#000000', 'Black', '6912345678901', 15)
      insertVar.run('var-1-2', 'prod-1', 'L', '#FFFFFF', 'White', '6912345678902', 10)

      // Product 2
      insertProd.run('prod-2', 'Classic Slim Fit Jeans', 'cat-2', 'Stretchable blue denim jeans', 5500, 2800, 'all', 1)
      insertVar.run('var-2-1', 'prod-2', '32', '#000080', 'Navy', '6912345678903', 8)
      insertVar.run('var-2-2', 'prod-2', '34', '#808080', 'Grey', '6912345678904', 12)

      // Product 3
      insertProd.run('prod-3', 'Winter Bomber Jacket', 'cat-3', 'Warm water-resistant winter jacket', 12000, 6500, 'winter', 0)
      insertVar.run('var-3-1', 'prod-3', 'L', '#000000', 'Black', '6912345678905', 5)
    })
    transaction()
  }

  // Seed default admin settings if empty
  const settingCount = dbInstance.prepare('SELECT count(*) as count FROM settings').get() as { count: number }
  if (settingCount.count === 0) {
    const insertSetting = dbInstance.prepare('INSERT INTO settings (key, value) VALUES (?, ?)')
    const defaultSettings = [
      ['store_name', 'MELLAH Boutique'],
      ['language', 'en'],
      ['currency', 'DZD'],
      ['branch_id', 'main-branch'],
      ['branch_name', 'Alger Central'],
      ['app_pin_enabled', '1'],
      ['setup_complete', '0'],
      ['receipt_footer', 'Thank you for shopping at MELLAH POS!'],
      ['printer_width', '80mm'],
    ]
    const transaction = dbInstance.transaction(() => {
      for (const s of defaultSettings) {
        insertSetting.run(s[0], s[1])
      }
    })
    transaction()
  }

  return dbInstance
}
