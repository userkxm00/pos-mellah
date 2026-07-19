/**
 * MELLAH POS — Custom Title Bar
 * Frameless window controls with branding.
 * Redesigned to macOS + Stripe Dashboard light aesthetic.
 */
import { useState, useEffect } from 'react'
import { Minus, Square, X, Copy, Sun, Moon } from 'lucide-react'
import { useSettingsStore } from '../../store/settings.store'
import Logo from './Logo'

export default function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false)
  const { theme, setTheme, language } = useSettingsStore()

  useEffect(() => {
    const check = async () => {
      try {
        const result = await window.electronAPI?.window.isMaximized()
        setIsMaximized(!!result)
      } catch {}
    }
    check()
  }, [])

  const handleMinimize = () => window.electronAPI?.window.minimize()
  const handleMaximize = () => {
    window.electronAPI?.window.maximize()
    setIsMaximized(!isMaximized)
  }
  const handleClose = () => window.electronAPI?.window.close()

  return (
    <div className={`h-9 bg-white border-b border-black/[0.08] flex items-center justify-between px-4 window-drag select-none shrink-0 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
      {/* App branding */}
      <div className={`flex items-center gap-2.5 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
        <Logo size={16} />
        <span className="text-[10px] font-bold tracking-widest text-[#1C1C1E] uppercase select-none">
          MELLAH <span className="font-light text-gray-400">POS</span>
        </span>
      </div>

      {/* Window controls */}
      <div className={`flex items-center window-no-drag gap-0.5 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
        {/* Quick Theme Switcher */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="w-8 h-9 flex items-center justify-center text-gray-400 hover:text-[#1C1C1E] hover:bg-black/[0.04] transition-colors rounded"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={13} className="text-[#FF9F0A]" /> : <Moon size={13} />}
        </button>

        <div className="w-[1px] h-3 bg-black/[0.08] mx-1" />

        <button
          onClick={handleMinimize}
          className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-[#1C1C1E] hover:bg-black/[0.04] transition-colors"
        >
          <Minus size={13} />
        </button>
        <button
          onClick={handleMaximize}
          className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-[#1C1C1E] hover:bg-black/[0.04] transition-colors"
        >
          {isMaximized ? <Copy size={11} /> : <Square size={11} />}
        </button>
        <button
          onClick={handleClose}
          className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#FF453A] transition-colors"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  )
}
