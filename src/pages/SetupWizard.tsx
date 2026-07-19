/**
 * MELLAH POS — Setup Wizard
 * First-launch configuration: store info, language, admin user, branch.
 * Redesigned to macOS + Stripe Dashboard light aesthetic.
 */
import { useState } from 'react'
import { useAuthStore } from '../store/auth.store'
import { generateId } from '../utils/formatters'
import { Store, Globe, User, GitBranch, Check, ChevronRight, ChevronLeft } from 'lucide-react'
import Logo from '../components/layout/Logo'

interface SetupWizardProps {
  onComplete: () => void
}

const steps = [
  { icon: Store, title: 'Store Information', desc: 'Tell us about your business' },
  { icon: Globe, title: 'Language & Currency', desc: 'Choose your preferences' },
  { icon: User, title: 'Admin Account', desc: 'Create your first user' },
  { icon: GitBranch, title: 'Branch Setup', desc: 'Configure your branch' },
]

export default function SetupWizard({ onComplete }: SetupWizardProps) {
  const [step, setStep] = useState(0)
  const [storeName, setStoreName] = useState('')
  const [storeAddress, setStoreAddress] = useState('')
  const [storePhone, setStorePhone] = useState('')
  const [language, setLanguage] = useState<'en' | 'fr' | 'ar'>('en')
  const [adminName, setAdminName] = useState('')
  const [adminPin, setAdminPin] = useState('')
  const [branchName, setBranchName] = useState('Main Branch')

  const handleComplete = async () => {
    try {
      const api = window.electronAPI
      if (api) {
        // Save settings
        await api.settings.setMultiple({
          store_name: storeName || 'MELLAH Store',
          store_address: storeAddress,
          store_phone: storePhone,
          language,
          currency: 'DZD',
          branch_name: branchName,
          branch_id: generateId(),
          setup_complete: '1',
        })

        // Create admin user
        const adminUser = {
          id: generateId(),
          name: adminName || 'Admin',
          role: 'admin',
          pin: adminPin || '1234',
          active: 1,
        }
        await api.users.create(adminUser)
        useAuthStore.getState().setUsers([adminUser as any])
      } else {
        // Dev mode fallback
        const adminUser = {
          id: 'admin-1',
          name: adminName || 'Admin',
          role: 'admin' as const,
          pin: adminPin || '1234',
          active: 1,
        }
        useAuthStore.getState().setUsers([adminUser])
      }

      onComplete()
    } catch (err) {
      console.error('Setup error:', err)
      onComplete() // Continue anyway
    }
  }

  return (
    <div className="h-screen flex flex-col bg-[#F2F2F7] relative overflow-hidden">
      {/* Background glow in soft accent color */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[#0A84FF]/5 rounded-full blur-[150px]" />

      {/* Header */}
      <div className="text-center pt-10 pb-6 relative z-10 flex flex-col items-center">
        <Logo size={48} className="mb-4" />
        <h1 className="text-xl font-bold text-[#1C1C1E]">Welcome to MELLAH POS</h1>
        <p className="text-[#8E8E93] text-xs mt-1">Let's set up your store workspace</p>
      </div>

      {/* Progress steps */}
      <div className="flex items-center justify-center gap-2 px-10 mb-8 relative z-10">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              i < step ? 'bg-[#30D158] text-white' : 
              i === step ? 'bg-[#0A84FF] text-white border border-[#0A84FF]/25 shadow-sm' : 
              'bg-white text-gray-400 border border-black/10'
            }`}>
              {i < step ? <Check size={12} /> : i + 1}
            </div>
            {i < steps.length - 1 && (
              <div className={`w-14 h-0.5 ${i < step ? 'bg-[#30D158]' : 'bg-black/[0.08]'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="flex-1 flex items-start justify-center px-6 relative z-10">
        <div className="w-full max-w-md glass-card p-8 animate-fade-in">
          <h2 className="text-sm font-bold text-[#1C1C1E] uppercase tracking-wider mb-1">{steps[step].title}</h2>
          <p className="text-[#8E8E93] text-xs mb-6 font-medium">{steps[step].desc}</p>

          {step === 0 && (
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Store Name *</label>
                <input value={storeName} onChange={e => setStoreName(e.target.value)} placeholder="e.g. MELLAH Boutique" className="input-dark text-xs" />
              </div>
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Address</label>
                <input value={storeAddress} onChange={e => setStoreAddress(e.target.value)} placeholder="e.g. Rue Didouche Mourad, Alger" className="input-dark text-xs" />
              </div>
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Phone</label>
                <input value={storePhone} onChange={e => setStorePhone(e.target.value)} placeholder="e.g. 0555 123 456" className="input-dark text-xs" />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-3">Language</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { code: 'en' as const, label: 'English', flag: '🇬🇧' },
                    { code: 'fr' as const, label: 'Français', flag: '🇫🇷' },
                    { code: 'ar' as const, label: 'العربية', flag: '🇩🇿' },
                  ].map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => setLanguage(lang.code)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        language === lang.code 
                          ? 'border-[#0A84FF]/30 bg-[#0A84FF]/10 text-[#0A84FF] shadow-inner font-semibold' 
                          : 'border-black/10 bg-white text-gray-500 hover:border-black/20'
                      }`}
                    >
                      <span className="text-xl mb-1 block">{lang.flag}</span>
                      <span className="text-[11px] font-semibold">{lang.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Currency</label>
                <div className="input-dark flex items-center gap-2 text-xs text-[#1C1C1E]">
                  <span>🇩🇿</span>
                  <span className="font-semibold">DZD (DA) — Algerian Dinar</span>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Admin Name *</label>
                <input value={adminName} onChange={e => setAdminName(e.target.value)} placeholder="Your full name" className="input-dark text-xs" />
              </div>
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">4-Digit PIN *</label>
                <input 
                  value={adminPin} 
                  onChange={e => setAdminPin(e.target.value.replace(/\D/g, '').substring(0, 4))} 
                  placeholder="e.g. 1234" 
                  type="password"
                  maxLength={4}
                  className="input-dark text-center text-xl tracking-[0.5em] font-mono text-[#1C1C1E]" 
                />
                <p className="text-[#8E8E93] text-[10px] font-medium mt-2">You'll use this PIN to log into your cashier session</p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Branch Name</label>
                <input value={branchName} onChange={e => setBranchName(e.target.value)} placeholder="Main Branch" className="input-dark text-xs" />
              </div>
              <div className="p-4 rounded-xl bg-[#E8F8EF] border border-[#30D158]/10">
                <p className="text-[#30D158] text-xs font-bold uppercase">🎉 Ready to Launch</p>
                <p className="text-[#8E8E93] text-xs mt-1 font-semibold">Click "Complete Setup" to initialize your workspace database.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation buttons */}
      <div className="flex items-center justify-between px-10 py-6 relative z-10">
        <button
          onClick={() => setStep(Math.max(0, step - 1))}
          disabled={step === 0}
          className="btn-ghost disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
        >
          <ChevronLeft size={15} /> Back
        </button>
        
        {step < steps.length - 1 ? (
          <button 
            onClick={() => setStep(step + 1)} 
            className="btn-gold flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white"
            style={{ backgroundColor: '#0A84FF' }}
          >
            <span>Next</span>
            <ChevronRight size={15} />
          </button>
        ) : (
          <button 
            onClick={handleComplete} 
            className="btn-gold flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white"
            style={{ backgroundColor: '#30D158' }}
          >
            <Check size={15} />
            <span>Complete Setup</span>
          </button>
        )}
      </div>
    </div>
  )
}
