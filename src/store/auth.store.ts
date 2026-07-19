/**
 * MELLAH POS — Auth Store (Zustand)
 * Manages user authentication state and PIN login flow.
 */
import { create } from 'zustand'
import type { User } from '../types'

interface AuthState {
  currentUser: User | null
  isAuthenticated: boolean
  users: User[]
  isSetupComplete: boolean

  setCurrentUser: (user: User | null) => void
  setUsers: (users: User[]) => void
  setSetupComplete: (complete: boolean) => void
  logout: () => void
  login: (user: User) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  currentUser: null,
  isAuthenticated: false,
  users: [],
  isSetupComplete: false,

  setCurrentUser: (user) => set({ currentUser: user, isAuthenticated: !!user }),
  setUsers: (users) => set({ users }),
  setSetupComplete: (complete) => set({ isSetupComplete: complete }),
  logout: () => set({ currentUser: null, isAuthenticated: false }),
  login: (user) => set({ currentUser: user, isAuthenticated: true }),
}))
