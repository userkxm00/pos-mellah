/**
 * MELLAH POS — Electron Preload Script
 * Exposes typed IPC API to the renderer process via contextBridge.
 */
import { contextBridge, ipcRenderer } from 'electron'

/** Type-safe API exposed to renderer */
const electronAPI = {
  // Window controls
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close: () => ipcRenderer.send('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  },

  // Settings
  settings: {
    get: (key: string) => ipcRenderer.invoke('settings:get', key),
    getAll: () => ipcRenderer.invoke('settings:getAll'),
    set: (key: string, value: string) => ipcRenderer.invoke('settings:set', key, value),
    setMultiple: (entries: Record<string, string>) => ipcRenderer.invoke('settings:setMultiple', entries),
  },

  // Users
  users: {
    getAll: () => ipcRenderer.invoke('users:getAll'),
    create: (user: any) => ipcRenderer.invoke('users:create', user),
    verifyPin: (userId: string, pin: string) => ipcRenderer.invoke('users:verifyPin', userId, pin),
  },

  // Categories
  categories: {
    getAll: () => ipcRenderer.invoke('categories:getAll'),
  },

  // Products
  products: {
    getAll: () => ipcRenderer.invoke('products:getAll'),
    getById: (id: string) => ipcRenderer.invoke('products:getById', id),
    search: (query: string) => ipcRenderer.invoke('products:search', query),
    create: (product: any) => ipcRenderer.invoke('products:create', product),
    createVariant: (variant: any) => ipcRenderer.invoke('products:createVariant', variant),
  },

  // Sales
  sales: {
    getAll: () => ipcRenderer.invoke('sales:getAll'),
    create: (sale: any) => ipcRenderer.invoke('sales:create', sale),
    getStats: (period: string) => ipcRenderer.invoke('sales:getStats', period),
  },

  // Customers
  customers: {
    getAll: () => ipcRenderer.invoke('customers:getAll'),
    create: (customer: any) => ipcRenderer.invoke('customers:create', customer),
    search: (query: string) => ipcRenderer.invoke('customers:search', query),
    updatePoints: (id: string, points: number) => ipcRenderer.invoke('customers:updatePoints', id, points),
  },

  // Suppliers
  suppliers: {
    getAll: () => ipcRenderer.invoke('suppliers:getAll'),
    create: (supplier: any) => ipcRenderer.invoke('suppliers:create', supplier),
  },

  // Purchases
  purchases: {
    getAll: () => ipcRenderer.invoke('purchases:getAll'),
    create: (purchase: any) => ipcRenderer.invoke('purchases:create', purchase),
  },

  // Expenses
  expenses: {
    getAll: () => ipcRenderer.invoke('expenses:getAll'),
    create: (expense: any) => ipcRenderer.invoke('expenses:create', expense),
  },

  // Debts
  debts: {
    getAll: () => ipcRenderer.invoke('debts:getAll'),
    createPayment: (payment: any) => ipcRenderer.invoke('debts:createPayment', payment),
  },

  // Inventory
  inventory: {
    getMovements: () => ipcRenderer.invoke('inventory:getMovements'),
    adjustStock: (variantId: string, changeQty: number, type: string, refId: string) => 
      ipcRenderer.invoke('inventory:adjustStock', variantId, changeQty, type, refId),
  },

  // System/Backup
  system: {
    backupDb: () => ipcRenderer.invoke('system:backupDb'),
    restoreDb: () => ipcRenderer.invoke('system:restoreDb'),
  },
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)

// Type declaration for renderer
export type ElectronAPI = typeof electronAPI
