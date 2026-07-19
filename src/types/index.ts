/**
 * MELLAH POS — Type Definitions
 * All shared interfaces for the application.
 */

// ==================== Products ====================
export interface Product {
  id: string
  name: string
  category_id: string
  description?: string
  image_path?: string
  season: 'summer' | 'winter' | 'all' | 'ramadan'
  active: number
  featured: number
  selling_price: number
  purchase_cost: number
  wholesale_price?: number
  semi_wholesale_price?: number
  variants: ProductVariant[]
  branch_id?: string
}

export interface ProductVariant {
  id: string
  product_id: string
  size: string
  color: string       // hex color code
  color_name: string  // Arabic/French name
  barcode: string
  stock_quantity: number
  low_stock_threshold: number
  expiry_date?: string
  branch_id?: string
}

// ==================== Sales ====================
export interface Sale {
  id: string
  customer_id?: string
  customer_name?: string
  user_id: string
  total_amount: number
  discount_amount: number
  payment_method: 'cash' | 'card' | 'mobile_money' | 'debt'
  status: 'completed' | 'held' | 'cancelled' | 'refunded'
  note?: string
  items: SaleItem[]
  branch_id?: string
  created_at: string
}

export interface SaleItem {
  id: string
  sale_id?: string
  product_id: string
  variant_id: string
  product_name: string
  variant_info: string  // "L / Navy"
  quantity: number
  unit_price: number
  total_price: number
}

// ==================== Cart ====================
export interface CartItem {
  id: string           // unique cart line id
  product_id: string
  variant_id: string
  product_name: string
  variant_info: string
  size: string
  color: string
  color_name: string
  quantity: number
  unit_price: number
  total_price: number
  max_stock: number
}

// ==================== Customers ====================
export interface Customer {
  id: string
  name: string
  phone: string
  email?: string
  address?: string
  total_spent: number
  visit_count: number
  loyalty_points?: number
  branch_id?: string
}

// ==================== Suppliers ====================
export interface Supplier {
  id: string
  name: string
  phone?: string
  email?: string
  address?: string
  note?: string
  branch_id?: string
}

// ==================== Categories ====================
export interface Category {
  id: string
  name: string
  color: string
  icon: string
  branch_id?: string
}

// ==================== Users ====================
export interface User {
  id: string
  name: string
  role: 'admin' | 'cashier'
  pin: string
  active: number
}

// ==================== Expenses ====================
export interface Expense {
  id: string
  category: 'rent' | 'salaries' | 'utilities' | 'transport' | 'supplies' | 'maintenance' | 'other'
  amount: number
  description?: string
  payment_method: 'cash' | 'card' | 'mobile_money'
  branch_id?: string
  created_at: string
}

// ==================== Debts ====================
export interface Debt {
  id: string
  customer_id: string
  customer_name?: string
  sale_id?: string
  total_amount: number
  paid_amount: number
  status: 'pending' | 'partial' | 'paid'
  branch_id?: string
  created_at: string
}

// ==================== Sync ====================
export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'error'

export interface SyncState {
  status: SyncStatus
  lastSyncAt: string | null
  pendingCount: number
  lastError: string | null
}

// ==================== Settings ====================
export interface AppSettings {
  store_name: string
  store_address: string
  store_phone: string
  store_logo_path: string
  currency: string
  language: 'ar' | 'fr' | 'en'
  branch_id: string
  branch_name: string
  setup_complete: string
  receipt_footer: string
  printer_width: string
  app_pin_enabled: string
}

// ==================== IPC Response ====================
export interface IPCResponse<T = any> {
  success: boolean
  data?: T
  error?: string
}

// ==================== Dashboard Stats ====================
export interface DashboardStats {
  revenue: number
  count: number
  avgBasket: number
  dailyData: { date: string; amount: number }[]
  recentSales: Sale[]
}
