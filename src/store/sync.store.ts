/**
 * MELLAH POS — Sync Store (Zustand)
 * Tracks sync status between local SQLite and Supabase cloud.
 */
import { create } from 'zustand'
import type { SyncStatus } from '../types'

interface SyncStoreState {
  status: SyncStatus
  lastSyncAt: string | null
  pendingCount: number
  lastError: string | null
  isOnline: boolean

  setStatus: (status: SyncStatus) => void
  setLastSyncAt: (time: string) => void
  setPendingCount: (count: number) => void
  setError: (error: string | null) => void
  setOnline: (online: boolean) => void
}

export const useSyncStore = create<SyncStoreState>((set) => ({
  status: 'offline',
  lastSyncAt: null,
  pendingCount: 0,
  lastError: null,
  isOnline: navigator.onLine,

  setStatus: (status) => set({ status }),
  setLastSyncAt: (time) => set({ lastSyncAt: time }),
  setPendingCount: (count) => set({ pendingCount: count }),
  setError: (error) => set({ lastError: error, status: error ? 'error' : 'synced' }),
  setOnline: (online) => set({ isOnline: online, status: online ? 'synced' : 'offline' }),
}))
