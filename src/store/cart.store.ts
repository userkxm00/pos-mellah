/**
 * MELLAH POS — Cart Store (Zustand)
 * Manages POS cart state: items, customer, discount, payment.
 */
import { create } from 'zustand'
import type { CartItem, Customer } from '../types'
import { generateId } from '../utils/formatters'

interface CartState {
  items: CartItem[]
  customer: Customer | null
  discountAmount: number
  discountType: 'amount' | 'percent'
  discountValue: number
  paymentMethod: 'cash' | 'card' | 'mobile_money' | 'debt'
  note: string

  // Computed
  subtotal: number
  total: number

  // Actions
  addItem: (item: Omit<CartItem, 'id' | 'total_price'>) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  setCustomer: (customer: Customer | null) => void
  setDiscount: (type: 'amount' | 'percent', value: number) => void
  setPaymentMethod: (method: 'cash' | 'card' | 'mobile_money' | 'debt') => void
  setNote: (note: string) => void
  clearCart: () => void
}

function calculateTotals(items: CartItem[], discountType: 'amount' | 'percent', discountValue: number) {
  const subtotal = items.reduce((sum, item) => sum + item.total_price, 0)
  const discountAmount = discountType === 'percent' 
    ? subtotal * (discountValue / 100) 
    : discountValue
  const total = Math.max(0, subtotal - discountAmount)
  return { subtotal, discountAmount, total }
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  customer: null,
  discountAmount: 0,
  discountType: 'amount',
  discountValue: 0,
  paymentMethod: 'cash',
  note: '',
  subtotal: 0,
  total: 0,

  addItem: (item) => set((state) => {
    // Check if same variant already in cart
    const existing = state.items.find(i => i.variant_id === item.variant_id)
    let newItems: CartItem[]
    
    if (existing) {
      const newQty = Math.min(existing.quantity + item.quantity, item.max_stock)
      newItems = state.items.map(i => 
        i.variant_id === item.variant_id 
          ? { ...i, quantity: newQty, total_price: newQty * i.unit_price }
          : i
      )
    } else {
      const newItem: CartItem = {
        ...item,
        id: generateId(),
        total_price: item.quantity * item.unit_price,
      }
      newItems = [...state.items, newItem]
    }

    const totals = calculateTotals(newItems, state.discountType, state.discountValue)
    return { items: newItems, ...totals }
  }),

  removeItem: (id) => set((state) => {
    const newItems = state.items.filter(i => i.id !== id)
    const totals = calculateTotals(newItems, state.discountType, state.discountValue)
    return { items: newItems, ...totals }
  }),

  updateQuantity: (id, quantity) => set((state) => {
    if (quantity <= 0) {
      const newItems = state.items.filter(i => i.id !== id)
      const totals = calculateTotals(newItems, state.discountType, state.discountValue)
      return { items: newItems, ...totals }
    }
    const newItems = state.items.map(i => 
      i.id === id 
        ? { ...i, quantity: Math.min(quantity, i.max_stock), total_price: Math.min(quantity, i.max_stock) * i.unit_price }
        : i
    )
    const totals = calculateTotals(newItems, state.discountType, state.discountValue)
    return { items: newItems, ...totals }
  }),

  setCustomer: (customer) => set({ customer }),

  setDiscount: (type, value) => set((state) => {
    const totals = calculateTotals(state.items, type, value)
    return { discountType: type, discountValue: value, ...totals }
  }),

  setPaymentMethod: (method) => set({ paymentMethod: method }),
  setNote: (note) => set({ note }),

  clearCart: () => set({
    items: [],
    customer: null,
    discountAmount: 0,
    discountType: 'amount',
    discountValue: 0,
    paymentMethod: 'cash',
    note: '',
    subtotal: 0,
    total: 0,
  }),
}))
