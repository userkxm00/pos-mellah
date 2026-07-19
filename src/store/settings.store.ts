import { create } from 'zustand'

interface SettingsState {
  language: 'ar' | 'fr' | 'en'
  theme: 'dark' | 'light'
  setLanguage: (lang: 'ar' | 'fr' | 'en') => void
  setTheme: (theme: 'dark' | 'light') => void
}

export const useSettingsStore = create<SettingsState>((set) => ({
  language: (localStorage.getItem('language') as any) || 'ar',
  theme: (localStorage.getItem('theme') as any) || 'dark',
  
  setLanguage: (lang) => {
    localStorage.setItem('language', lang)
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr')
    set({ language: lang })
  },
  
  setTheme: (theme) => {
    localStorage.setItem('theme', theme)
    const root = document.documentElement
    if (theme === 'light') {
      root.classList.add('light-theme')
    } else {
      root.classList.remove('light-theme')
    }
    set({ theme })
  }
}))
