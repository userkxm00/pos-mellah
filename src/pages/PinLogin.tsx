/**
 * MELLAH POS — PIN Login Screen
 * User selection + 4-digit PIN numpad for authentication.
 * Redesigned to macOS + Stripe Dashboard light aesthetic.
 */
import { useState, useCallback, useEffect } from 'react'
import { useAuthStore } from '../store/auth.store'
import { getInitials } from '../utils/formatters'
import { Shield, User as UserIcon, Delete } from 'lucide-react'
import Logo from '../components/layout/Logo'
import type { User } from '../types'

interface PinLoginProps {
  onLogin: () => void
}

export default function PinLogin({ onLogin }: PinLoginProps) {
  const { users, login } = useAuthStore()
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)

  // For dev mode: if no users exist, auto-create one and log in
  useEffect(() => {
    if (users.length === 0) {
      const adminUser: User = {
        id: 'admin-1',
        name: 'Admin',
        role: 'admin',
        pin: '1234',
        active: 1,
      }
      // Create user via IPC if available
      window.electronAPI?.users.create(adminUser)
      useAuthStore.getState().setUsers([adminUser])
    }
  }, [])

  const currentUsers = useAuthStore.getState().users

  const handlePinInput = useCallback((digit: string) => {
    if (pin.length >= 4) return
    const newPin = pin + digit
    setPin(newPin)
    setError('')

    // Auto-submit at 4 digits
    if (newPin.length === 4 && selectedUser) {
      setTimeout(() => {
        if (newPin === selectedUser.pin) {
          login(selectedUser)
          onLogin()
        } else {
          setError('Wrong PIN. Try again.')
          setShake(true)
          setTimeout(() => { setShake(false); setPin('') }, 500)
        }
      }, 150)
    }
  }, [pin, selectedUser, login, onLogin])

  const handleDelete = () => {
    setPin(pin.slice(0, -1))
    setError('')
  }

  const handleBackToUsers = () => {
    setSelectedUser(null)
    setPin('')
    setError('')
  }

  // Keyboard support
  useEffect(() => {
    if (!selectedUser) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') handlePinInput(e.key)
      if (e.key === 'Backspace') handleDelete()
      if (e.key === 'Escape') handleBackToUsers()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedUser, handlePinInput])

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#F2F2F7] relative overflow-hidden">
      {/* Background glow in soft accent color */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[#0A84FF]/5 rounded-full blur-[150px]" />

      <div className="relative z-10 w-full max-w-lg px-6">
        {/* Logo */}
        <div className="text-center mb-10 group flex flex-col items-center">
          {/* Haute Couture Designer Logo */}
          <Logo size={74} className="mb-4" />
          
          <h1 className="text-2xl font-bold tracking-widest text-[#1C1C1E] uppercase mt-2">
            MELLAH <span className="font-light text-gray-400">POS</span>
          </h1>
          <p className="text-[10px] text-[#8E8E93] font-bold tracking-widest uppercase mt-1">Couture Retail System</p>
        </div>

        {!selectedUser ? (
          /* User Selection */
          <div className="animate-fade-in">
            <p className="text-[#8E8E93] text-center mb-6 text-xs font-semibold uppercase tracking-wider">Select your account to sign in</p>
            <div className="grid grid-cols-2 gap-4">
              {currentUsers.map(user => (
                <button
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className="glass-card p-5 flex flex-col items-center gap-3 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] hover:border-[#0A84FF]/25 transition-all duration-200 group"
                >
                  <div className="w-12 h-12 rounded-full bg-[#0A84FF]/10 text-[#0A84FF] flex items-center justify-center font-bold text-sm group-hover:scale-105 transition-transform">
                    <span>{getInitials(user.name)}</span>
                  </div>
                  <div className="text-center">
                    <p className="text-[#1C1C1E] font-bold text-sm">{user.name}</p>
                    <div className="flex items-center justify-center mt-1.5">
                      {user.role === 'admin' ? (
                        <span className="inline-flex items-center text-[9px] font-bold uppercase text-[#0A84FF] bg-[#0A84FF]/10 px-2 py-0.5 rounded-full border border-[#0A84FF]/15">
                          <Shield size={9} className="mr-0.5"/>Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[9px] font-bold uppercase text-gray-500 bg-black/5 px-2 py-0.5 rounded-full border border-black/5">
                          <UserIcon size={9} className="mr-0.5"/>Cashier
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* PIN Entry */
          <div className={`animate-fade-in ${shake ? 'animate-shake' : ''}`}>
            {/* Selected user */}
            <div className="flex flex-col items-center mb-8">
              <div className="w-14 h-14 rounded-full bg-[#0A84FF]/10 text-[#0A84FF] flex items-center justify-center font-bold text-sm mb-2">
                <span>{getInitials(selectedUser.name)}</span>
              </div>
              <p className="text-[#1C1C1E] font-bold text-sm">{selectedUser.name}</p>
              <button onClick={handleBackToUsers} className="text-[#0A84FF] text-xs font-semibold mt-1 hover:underline">
                Switch account
              </button>
            </div>

            {/* PIN dots */}
            <div className="flex items-center justify-center gap-3.5 mb-6">
              {[0, 1, 2, 3].map(i => (
                <div
                  key={i}
                  className={`w-3.5 h-3.5 rounded-full transition-all duration-200 ${
                    i < pin.length
                      ? 'bg-[#0A84FF] scale-110 shadow-sm'
                      : 'bg-black/[0.08]'
                  }`}
                />
              ))}
            </div>

            {/* Error message */}
            {error && (
              <p className="text-[#FF453A] text-xs font-semibold text-center mb-4 animate-fade-in">{error}</p>
            )}

            {/* Numpad */}
            <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto" dir="ltr">
              {['1','2','3','4','5','6','7','8','9','','0','del'].map((key) => {
                if (key === '') return <div key="empty" />
                if (key === 'del') return (
                  <button
                    key="del"
                    onClick={handleDelete}
                    className="h-12 rounded-xl bg-white border border-black/10 flex items-center justify-center text-gray-500 hover:text-[#1C1C1E] hover:bg-gray-50 hover:border-black/20 transition-all active:scale-95 shadow-sm"
                  >
                    <Delete size={18} />
                  </button>
                )
                return (
                  <button
                    key={key}
                    onClick={() => handlePinInput(key)}
                    className="h-12 rounded-xl bg-white border border-black/10 text-[#1C1C1E] text-lg font-bold hover:bg-gray-50 hover:border-black/20 transition-all active:scale-95 shadow-sm"
                  >
                    {key}
                  </button>
                )
              })}
            </div>

            <p className="text-[#8E8E93] text-[10px] font-bold uppercase tracking-wider text-center mt-6">Enter your 4-digit PIN</p>
          </div>
        )}
      </div>
    </div>
  )
}
