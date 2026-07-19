/**
 * MELLAH POS — App Root Component
 * Handles routing, splash screen, and authentication flow.
 */
import { useState, useEffect } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/auth.store'
import Layout from './components/layout/Layout'
import SplashScreen from './pages/SplashScreen'
import PinLogin from './pages/PinLogin'
import SetupWizard from './pages/SetupWizard'
import Dashboard from './pages/Dashboard'
import POS from './pages/POS'
import Products from './pages/Products'
import Customers from './pages/Customers'
import Expenses from './pages/Expenses'
import Debts from './pages/Debts'
import Inventory from './pages/Inventory'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

import { useSettingsStore } from './store/settings.store'

type AppPhase = 'splash' | 'setup' | 'login' | 'app'

export default function App() {
  const [phase, setPhase] = useState<AppPhase>('splash')
  const { isAuthenticated, isSetupComplete, setSetupComplete, setUsers } = useAuthStore()
  const { language, theme } = useSettingsStore()

  // Sync HTML tag direction & class properties for light theme and language
  useEffect(() => {
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr')
    const root = document.documentElement
    if (theme === 'light') {
      root.classList.add('light-theme')
    } else {
      root.classList.remove('light-theme')
    }
  }, [language, theme])

  useEffect(() => {
    // Splash → determine next phase
    const timer = setTimeout(async () => {
      try {
        // Check if setup is complete
        const api = window.electronAPI
        if (api) {
          const result = await api.settings.get('setup_complete')
          if (result?.data === '1') {
            setSetupComplete(true)
            // Load users
            const usersResult = await api.users.getAll()
            if (usersResult?.data) setUsers(usersResult.data)
            setPhase('login')
          } else {
            setPhase('setup')
          }
        } else {
          // Dev mode without Electron — skip to app with mock setup
          setSetupComplete(true)
          setPhase('login')
        }
      } catch {
        // Fallback: assume first launch
        setPhase('setup')
      }
    }, 2000) // 2 second splash

    return () => clearTimeout(timer)
  }, [])

  // After setup complete, go to login
  const handleSetupComplete = () => {
    setSetupComplete(true)
    setPhase('login')
  }

  // After login, go to app
  const handleLogin = () => {
    setPhase('app')
  }

  // Render based on current phase
  if (phase === 'splash') return <SplashScreen />
  if (phase === 'setup') return <SetupWizard onComplete={handleSetupComplete} />
  if (phase === 'login') return <PinLogin onLogin={handleLogin} />

  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pos" element={<POS />} />
          <Route path="/products" element={<Products />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/debts" element={<Debts />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  )
}
