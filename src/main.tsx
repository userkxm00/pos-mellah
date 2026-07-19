import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Mock Electron API for browser preview mode (running in Chrome/Safari)
if (typeof window !== 'undefined' && !(window as any).electronAPI) {
  const getMockData = (key: string, defaultVal: any) => {
    const val = localStorage.getItem(`mock_${key}`)
    return val ? JSON.parse(val) : defaultVal
  }
  const setMockData = (key: string, val: any) => {
    localStorage.setItem(`mock_${key}`, JSON.stringify(val))
  }

  // Seed default categories
  if (!localStorage.getItem('mock_categories')) {
    setMockData('categories', [
      { id: 'cat-1', name: 'T-Shirts', color: '#C9A84C', icon: 'shirt' },
      { id: 'cat-2', name: 'Pants', color: '#3B82F6', icon: 'scissors' },
      { id: 'cat-3', name: 'Jackets', color: '#EF4444', icon: 'cloud-snow' },
      { id: 'cat-4', name: 'Shoes', color: '#22C55E', icon: 'footprints' },
      { id: 'cat-5', name: 'Accessories', color: '#A855F7', icon: 'watch' },
    ])
  }

  // Seed default products
  if (!localStorage.getItem('mock_products')) {
    setMockData('products', [
      {
        id: 'prod-1',
        name: 'Premium Cotton T-Shirt',
        category_id: 'cat-1',
        description: '100% organic cotton slim fit t-shirt',
        selling_price: 3500,
        purchase_cost: 1800,
        season: 'summer',
        featured: 1,
        variants: [
          { id: 'var-1-1', product_id: 'prod-1', size: 'M', color: '#000000', color_name: 'Black', barcode: '6912345678901', stock_quantity: 15, low_stock_threshold: 5 },
          { id: 'var-1-2', product_id: 'prod-1', size: 'L', color: '#FFFFFF', color_name: 'White', barcode: '6912345678902', stock_quantity: 10, low_stock_threshold: 5 }
        ]
      },
      {
        id: 'prod-2',
        name: 'Classic Slim Fit Jeans',
        category_id: 'cat-2',
        description: 'Stretchable blue denim jeans',
        selling_price: 5500,
        purchase_cost: 2800,
        season: 'all',
        featured: 1,
        variants: [
          { id: 'var-2-1', product_id: 'prod-2', size: '32', color: '#000080', color_name: 'Navy', barcode: '6912345678903', stock_quantity: 8, low_stock_threshold: 5 },
          { id: 'var-2-2', product_id: 'prod-2', size: '34', color: '#808080', color_name: 'Grey', barcode: '6912345678904', stock_quantity: 12, low_stock_threshold: 5 }
        ]
      },
      {
        id: 'prod-3',
        name: 'Winter Bomber Jacket',
        category_id: 'cat-3',
        description: 'Warm water-resistant winter jacket',
        selling_price: 12000,
        purchase_cost: 6500,
        season: 'winter',
        featured: 0,
        variants: [
          { id: 'var-3-1', product_id: 'prod-3', size: 'L', color: '#000000', color_name: 'Black', barcode: '6912345678905', stock_quantity: 5, low_stock_threshold: 5 }
        ]
      }
    ])
  }

  // Seed default settings
  if (!localStorage.getItem('mock_settings')) {
    setMockData('settings', {
      store_name: 'MELLAH Boutique',
      language: 'en',
      currency: 'DZD',
      branch_id: 'main-branch',
      branch_name: 'Alger Central',
      app_pin_enabled: '1',
      setup_complete: '1',
      receipt_footer: 'Thank you for shopping at MELLAH POS!',
      printer_width: '80mm'
    })
  }

  // Seed default customers
  if (!localStorage.getItem('mock_customers')) {
    setMockData('customers', [
      { id: 'cust-1', name: 'Karim Bensaid', phone: '0555123456', email: 'karim@gmail.com', address: 'Algiers', total_spent: 8500, visit_count: 2, loyalty_points: 85 },
      { id: 'cust-2', name: 'Yasmine Mellah', phone: '0666987654', email: 'yasmine@gmail.com', address: 'Oran', total_spent: 12000, visit_count: 1, loyalty_points: 120 }
    ])
  }

  // Seed default users
  if (!localStorage.getItem('mock_users')) {
    setMockData('users', [
      { id: 'admin-1', name: 'Admin', role: 'admin', pin: '1234', active: 1 }
    ])
  }

  if (!localStorage.getItem('mock_debts')) setMockData('debts', []);
  if (!localStorage.getItem('mock_expenses')) setMockData('expenses', []);
  if (!localStorage.getItem('mock_sales')) setMockData('sales', []);

  ;(window as any).electronAPI = {
    window: {
      minimize: () => console.log('minimize'),
      maximize: () => console.log('maximize'),
      close: () => console.log('close'),
      isMaximized: () => Promise.resolve(false),
    },
    settings: {
      get: (key: string) => {
        const settings = getMockData('settings', {})
        return Promise.resolve({ success: true, data: settings[key] || null })
      },
      getAll: () => Promise.resolve({ success: true, data: getMockData('settings', {}) }),
      set: (key: string, value: string) => {
        const settings = getMockData('settings', {})
        settings[key] = value
        setMockData('settings', settings)
        return Promise.resolve({ success: true })
      },
      setMultiple: (entries: Record<string, string>) => {
        const settings = getMockData('settings', {})
        Object.assign(settings, entries)
        setMockData('settings', settings)
        return Promise.resolve({ success: true })
      }
    },
    users: {
      getAll: () => Promise.resolve({ success: true, data: getMockData('users', []) }),
      create: (user: any) => {
        const users = getMockData('users', [])
        users.push(user)
        setMockData('users', users)
        return Promise.resolve({ success: true, data: user })
      },
      verifyPin: (userId: string, pin: string) => {
        const users = getMockData('users', [])
        const user = users.find((u: any) => u.id === userId && u.pin === pin)
        return Promise.resolve({ success: !!user, data: user || null })
      }
    },
    categories: {
      getAll: () => Promise.resolve({ success: true, data: getMockData('categories', []) })
    },
    products: {
      getAll: () => Promise.resolve({ success: true, data: getMockData('products', []) }),
      getById: (id: string) => {
        const products = getMockData('products', [])
        const prod = products.find((p: any) => p.id === id)
        return Promise.resolve({ success: !!prod, data: prod || null })
      },
      search: (query: string) => {
        const products = getMockData('products', [])
        const filtered = products.filter((p: any) => p.name.toLowerCase().includes(query.toLowerCase()))
        return Promise.resolve({ success: true, data: filtered })
      },
      create: (product: any) => {
        const products = getMockData('products', [])
        product.variants = product.variants || []
        products.push(product)
        setMockData('products', products)
        return Promise.resolve({ success: true, data: product })
      },
      createVariant: (variant: any) => {
        const products = getMockData('products', [])
        const prod = products.find((p: any) => p.id === variant.product_id)
        if (prod) {
          prod.variants = prod.variants || []
          prod.variants.push(variant)
          setMockData('products', products)
        }
        return Promise.resolve({ success: true, data: variant })
      }
    },
    sales: {
      getAll: () => Promise.resolve({ success: true, data: getMockData('sales', []) }),
      create: (sale: any) => {
        const sales = getMockData('sales', [])
        sales.push(sale)
        setMockData('sales', sales)
        
        // Update product stock quantities
        const products = getMockData('products', [])
        sale.items.forEach((item: any) => {
          const prod = products.find((p: any) => p.id === item.product_id)
          if (prod) {
            const variant = prod.variants.find((v: any) => v.id === item.variant_id)
            if (variant) {
              variant.stock_quantity = Math.max(0, variant.stock_quantity - item.quantity)
            }
          }
        })
        setMockData('products', products)

        if (sale.payment_method === 'debt' && sale.customer_id) {
          const debts = getMockData('debts', [])
          debts.push({
            id: Math.random().toString(),
            customer_id: sale.customer_id,
            customer_name: sale.customer_name,
            sale_id: sale.id,
            total_amount: sale.total_amount,
            paid_amount: 0.0,
            status: 'pending',
            created_at: new Date().toISOString()
          })
          setMockData('debts', debts)
        }

        return Promise.resolve({ success: true })
      },
      getStats: (period: string) => {
        const sales = getMockData('sales', [])
        const revenue = sales.reduce((sum: number, s: any) => sum + s.total_amount, 0)
        return Promise.resolve({
          success: true,
          data: {
            revenue,
            count: sales.length,
            avgBasket: sales.length > 0 ? revenue / sales.length : 0,
            dailyData: [],
            recentSales: sales.slice(-10)
          }
        })
      }
    },
    customers: {
      getAll: () => Promise.resolve({ success: true, data: getMockData('customers', []) }),
      create: (customer: any) => {
        const customers = getMockData('customers', [])
        customers.push(customer)
        setMockData('customers', customers)
        return Promise.resolve({ success: true, data: customer })
      },
      search: (query: string) => {
        const customers = getMockData('customers', [])
        const filtered = customers.filter((c: any) => c.name.toLowerCase().includes(query.toLowerCase()) || c.phone.includes(query))
        return Promise.resolve({ success: true, data: filtered })
      },
      updatePoints: (id: string, points: number) => {
        const customers = getMockData('customers', [])
        const cust = customers.find((c: any) => c.id === id)
        if (cust) {
          cust.loyalty_points = points
          setMockData('customers', customers)
        }
        return Promise.resolve({ success: true })
      }
    },
    debts: {
      getAll: () => Promise.resolve({ success: true, data: getMockData('debts', []) }),
      createPayment: (payment: any) => {
        const debts = getMockData('debts', [])
        const debt = debts.find((d: any) => d.id === payment.debt_id)
        if (debt) {
          debt.paid_amount += payment.amount
          if (debt.paid_amount >= debt.total_amount) debt.status = 'paid'
          else debt.status = 'partial'
          setMockData('debts', debts)
        }
        return Promise.resolve({ success: true })
      }
    },
    expenses: {
      getAll: () => Promise.resolve({ success: true, data: getMockData('expenses', []) }),
      create: (expense: any) => {
        const expenses = getMockData('expenses', [])
        expenses.push(expense)
        setMockData('expenses', expenses)
        return Promise.resolve({ success: true })
      }
    },
    inventory: {
      getMovements: () => Promise.resolve({ success: true, data: [] }),
      adjustStock: () => Promise.resolve({ success: true })
    },
    system: {
      backupDb: () => Promise.resolve({ success: false, error: 'Backup disabled in browser mode' }),
      restoreDb: () => Promise.resolve({ success: false, error: 'Restore disabled in browser mode' })
    }
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
