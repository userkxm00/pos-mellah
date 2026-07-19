/**
 * MELLAH POS — Settings Page
 * Redesigned to macOS + Stripe Dashboard light aesthetic.
 */
import { useState } from 'react'
import { Store, Palette, UserCog, Cog, Save, Globe, Shield, Plus, Wifi, WifiOff, Database, Trash2, Sun, Moon } from 'lucide-react'
import { useAuthStore } from '../store/auth.store'
import { useSettingsStore } from '../store/settings.store'
import { useTranslation } from '../utils/i18n'

export default function Settings() {
  const { language, setLanguage, theme, setTheme } = useSettingsStore()
  const { t } = useTranslation()
  const [tab, setTab] = useState<'store'|'catalog'|'account'|'system'>('store')
  const { currentUser } = useAuthStore()
  
  const tabs = [
    { id: 'store' as const, icon: Store, label: language === 'ar' ? 'المحل' : (language === 'fr' ? 'Boutique' : 'Store') },
    { id: 'catalog' as const, icon: Palette, label: language === 'ar' ? 'الكتالوج' : (language === 'fr' ? 'Catalogue' : 'Catalog') },
    { id: 'account' as const, icon: UserCog, label: language === 'ar' ? 'الحساب واللغة' : (language === 'fr' ? 'Compte & Langue' : 'Account & Lang') },
    { id: 'system' as const, icon: Cog, label: language === 'ar' ? 'النظام والنسخ' : (language === 'fr' ? 'Système & Sauvegarde' : 'System & Backup') },
  ]

  const handleBackup = async () => {
    if (window.electronAPI) {
      const res = await window.electronAPI.system.backupDb()
      if (res.success) {
        alert(language === 'ar' ? `تم حفظ النسخة الاحتياطية بنجاح في:\n${res.filePath}` : `Backup successfully saved to:\n${res.filePath}`)
      } else if (res.error && res.error !== 'Backup canceled') {
        alert(`Error: ${res.error}`)
      }
    }
  }

  const handleRestore = async () => {
    if (window.electronAPI) {
      if (confirm(language === 'ar' ? 'هل أنت متأكد من استرجاع قاعدة البيانات؟ سيتم إعادة تشغيل التطبيق.' : 'Are you sure you want to restore the database? The application will restart.')) {
        const res = await window.electronAPI.system.restoreDb()
        if (res.success) {
          window.location.reload()
        } else if (res.error && res.error !== 'Restore canceled') {
          alert(`Error: ${res.error}`)
        }
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-black/[0.04] pb-4">
        <h1 className="text-[18px] font-semibold tracking-[-0.4px] text-[#1C1C1E]">{t('settings')}</h1>
        <p className="text-[#8E8E93] text-[13px] mt-0.5">Configure store preferences, catalog parameters, and database tools</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#E5E5EA] p-[3px] rounded-[9px] border border-black/[0.04] w-fit">
        {tabs.map(t => (
          <button 
            key={t.id} 
            onClick={()=>setTab(t.id)} 
            className={`flex items-center gap-2 px-4 py-1.5 rounded-[7px] text-[11px] font-semibold transition-all duration-150 ${tab===t.id?'bg-white text-[#1C1C1E] shadow-[0_1px_3px_rgba(0,0,0,0.12)]':'text-[#8E8E93] hover:text-[#1C1C1E]'}`}
          >
            <t.icon size={13}/>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {tab === 'store' && (
        <div className="glass-card p-6 space-y-4 max-w-2xl">
          <h3 className="text-xs font-bold text-[#1C1C1E] uppercase tracking-wider">{t('storeInfo')}</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">{t('storeName')}</label><input defaultValue="MELLAH Boutique" className="input-dark text-xs"/></div>
            <div><label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">{t('phone')}</label><input defaultValue="0555 123 456" className="input-dark text-xs"/></div>
            <div className="col-span-2"><label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">{t('address')}</label><input defaultValue="Rue Didouche Mourad, Alger" className="input-dark text-xs"/></div>
            <div><label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">{t('currency')}</label><div className="input-dark flex items-center text-xs text-[#1C1C1E]">🇩🇿 DZD (DA)</div></div>
            <div><label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">{t('receiptFooter')}</label><input defaultValue="Thank you for shopping!" className="input-dark text-xs"/></div>
          </div>
          <button className="btn-gold flex items-center gap-2 mt-2" style={{ backgroundColor: '#0A84FF' }}>
            <Save size={15}/>
            <span>{t('saveChanges')}</span>
          </button>
        </div>
      )}

      {tab === 'catalog' && (
        <div className="glass-card p-6 max-w-2xl">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-black/[0.04]">
            <h3 className="text-xs font-bold text-[#1C1C1E] uppercase tracking-wider">{t('categories')}</h3>
            <button className="btn-gold text-xs flex items-center gap-1" style={{ backgroundColor: '#0A84FF' }}>
              <Plus size={13}/>
              <span>{t('add')}</span>
            </button>
          </div>
          <div className="space-y-2">
            {[{name:'T-Shirts',color:'#0A84FF'},{name:'Pants',color:'#BF5AF2'},{name:'Jackets',color:'#FF453A'},{name:'Shoes',color:'#30D158'},{name:'Accessories',color:'#5AC8FA'}].map(c => (
              <div key={c.name} className="flex items-center justify-between p-3 rounded-lg bg-[#F9F9F9] border border-black/5 hover:border-black/10 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-inner" style={{backgroundColor:c.color}}/>
                  <span className="text-xs font-bold text-[#1C1C1E]">{c.name}</span>
                </div>
                <button className="text-gray-400 hover:text-[#FF453A] transition-colors"><Trash2 size={13}/></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'account' && (
        <div className="glass-card p-6 max-w-2xl space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-black/[0.04]">
              <h3 className="text-xs font-bold text-[#1C1C1E] uppercase tracking-wider">{t('users')}</h3>
              <button className="btn-gold text-xs flex items-center gap-1" style={{ backgroundColor: '#0A84FF' }}>
                <Plus size={13}/>
                <span>{t('addCashier')}</span>
              </button>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#F9F9F9] border border-black/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#0A84FF]/10 text-[#0A84FF] flex items-center justify-center font-bold text-xs">
                    <span>A</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#1C1C1E]">{currentUser?.name || 'Admin'}</p>
                    <span className="inline-flex items-center text-[9px] font-bold uppercase text-[#0A84FF] bg-[#0A84FF]/10 px-2 py-0.5 rounded-full border border-[#0A84FF]/15 mt-0.5">
                      <Shield size={9} className="mr-0.5"/>Admin
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-xs font-bold text-[#1C1C1E] uppercase tracking-wider mb-3">{t('language')}</h3>
            <div className="grid grid-cols-3 gap-2">
              {[{code:'en' as const,label:'English',flag:'🇬🇧'},{code:'fr' as const,label:'Français',flag:'🇫🇷'},{code:'ar' as const,label:'العربية',flag:'🇩🇿'}].map(l => (
                <button 
                  key={l.code} 
                  onClick={()=>setLanguage(l.code)}
                  className={`p-3 rounded-xl border text-center transition-all ${language===l.code?'border-[#0A84FF]/30 bg-[#0A84FF]/10 text-[#0A84FF] shadow-inner font-semibold':'border-black/10 bg-white text-gray-500 hover:border-black/20'}`}
                >
                  <span className="text-xl block mb-1">{l.flag}</span>
                  <span className="text-[11px] font-semibold">{l.label}</span>
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="text-xs font-bold text-[#1C1C1E] uppercase tracking-wider mb-3">{t('theme')}</h3>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => setTheme('light')} 
                className={`p-3 rounded-xl border text-center flex items-center justify-center gap-2 transition-all ${theme === 'light' ? 'border-[#0A84FF]/30 bg-[#0A84FF]/10 text-[#0A84FF] shadow-inner font-semibold' : 'border-black/10 bg-white text-gray-500 hover:border-black/20'}`}
              >
                <Sun size={15}/>
                <span className="text-[11px] font-semibold">{t('lightMode')}</span>
              </button>
              <button 
                onClick={() => setTheme('dark')} 
                className={`p-3 rounded-xl border text-center flex items-center justify-center gap-2 transition-all ${theme === 'dark' ? 'border-[#0A84FF]/30 bg-[#0A84FF]/10 text-[#0A84FF] shadow-inner font-semibold' : 'border-black/10 bg-white text-gray-500 hover:border-black/20'}`}
              >
                <Moon size={15}/>
                <span className="text-[11px] font-semibold">{t('darkMode')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'system' && (
        <div className="glass-card p-6 max-w-2xl space-y-6">
          <div>
            <h3 className="text-xs font-bold text-[#1C1C1E] uppercase tracking-wider mb-3">{t('supabaseSync')}</h3>
            <div className="space-y-3">
              <div><label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Supabase URL</label><input placeholder="https://your-project.supabase.co" className="input-dark text-xs"/></div>
              <div><label className="block text-[10px] text-[#8E8E93] font-bold uppercase mb-1">Anon Key</label><input placeholder="eyJhbGciOiJIUzI1NiIs..." className="input-dark text-xs" type="password"/></div>
              <button className="btn-ghost flex items-center gap-2 text-xs font-semibold mt-1"><Wifi size={13}/>{t('testConnection')}</button>
            </div>
          </div>
          
          <div className="border-t border-black/[0.08] pt-4">
            <h3 className="text-xs font-bold text-[#1C1C1E] uppercase tracking-wider mb-3">{t('dataManagement')}</h3>
            <div className="space-y-2">
              <button onClick={handleBackup} className="w-full btn-ghost text-left flex items-center gap-3 px-4 py-2.5 bg-[#F9F9F9] border border-black/5 hover:border-black/10 hover:bg-[#F2F2F7] rounded-lg text-xs font-semibold"><Database size={15} className="text-[#0A84FF]"/>{t('exportDb')}</button>
              <button onClick={handleRestore} className="w-full btn-ghost text-left flex items-center gap-3 px-4 py-2.5 bg-[#F9F9F9] border border-black/5 hover:border-black/10 hover:bg-[#F2F2F7] rounded-lg text-xs font-semibold"><Database size={15} className="text-[#30D158]"/>{t('importDb')}</button>
              <button className="w-full px-4 py-2.5 bg-[#FF453A]/10 text-[#FF453A] border border-[#FF453A]/20 rounded-lg text-left flex items-center gap-3 hover:bg-[#FF453A]/15 transition-all text-xs font-bold uppercase tracking-wider"><Trash2 size={15}/>{t('clearData')}</button>
            </div>
          </div>
          <div className="border-t border-black/[0.08] pt-4"><p className="text-[10px] text-[#8E8E93] font-medium">MELLAH POS v1.0.0 • Built with ❤️ for Algerian businesses</p></div>
        </div>
      )}
    </div>
  )
}
