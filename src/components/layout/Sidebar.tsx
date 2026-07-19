/**
 * MELLAH POS — Sidebar Navigation
 * Collapsible sidebar with gold accent active states and sync indicator.
 */
import { useLocation, useNavigate } from 'react-router-dom'
import { useSyncStore } from '../../store/sync.store'
import { useAuthStore } from '../../store/auth.store'
import { getInitials } from '../../utils/formatters'
import { useTranslation } from '../../utils/i18n'
import {
  LayoutDashboard, ShoppingCart, Package, Users, Truck,
  ShoppingBag, Receipt, CreditCard, Warehouse, BarChart3,
  Settings as SettingsIcon, ChevronLeft, ChevronRight,
  LogOut, Wifi, WifiOff, Loader2, AlertTriangle
} from 'lucide-react'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard', shortcut: 'F1', key: 'dashboard' as const },
  { path: '/pos', icon: ShoppingCart, label: 'POS', shortcut: 'F2', key: 'pos' as const },
  { path: '/products', icon: Package, label: 'Products', shortcut: 'F3', key: 'products' as const },
  { path: '/customers', icon: Users, label: 'Customers', shortcut: 'F4', key: 'customers' as const },
  { path: '/expenses', icon: Receipt, label: 'Expenses', key: 'expenses' as const },
  { path: '/debts', icon: CreditCard, label: 'Debts', key: 'debts' as const },
  { path: '/inventory', icon: Warehouse, label: 'Inventory', key: 'inventory' as const },
  { path: '/reports', icon: BarChart3, label: 'Reports', key: 'reports' as const },
  { path: '/settings', icon: SettingsIcon, label: 'Settings', key: 'settings' as const },
]

const navColors: Record<string, { bg: string, icon: string }> = {
  dashboard: { bg: '#E8F4FF', icon: '#0A84FF' },
  pos:       { bg: '#E8F8EF', icon: '#30D158' },
  products:  { bg: '#F0EEFF', icon: '#BF5AF2' },
  customers: { bg: '#E0F8F7', icon: '#5AC8FA' },
  expenses:  { bg: '#F2F2F7', icon: '#8E8E93' },
  debts:     { bg: '#FFF0F0', icon: '#FF453A' },
  inventory: { bg: '#E8F4FF', icon: '#0A84FF' },
  reports:   { bg: '#E8F4FF', icon: '#0A84FF' },
  settings:  { bg: '#F2F2F7', icon: '#8E8E93' },
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { status } = useSyncStore()
  const { currentUser, logout } = useAuthStore()
  const { t, language } = useTranslation()

  const handleLogout = () => {
    logout()
    window.location.reload()
  }

  const syncIndicator = {
    synced: { color: 'text-mellah-success', bg: 'bg-mellah-success', icon: Wifi, label: t('synced') },
    syncing: { color: 'text-gold', bg: 'bg-gold', icon: Loader2, label: t('syncing') },
    offline: { color: 'text-gray-500', bg: 'bg-gray-500', icon: WifiOff, label: t('offline') },
    error: { color: 'text-mellah-danger', bg: 'bg-mellah-danger', icon: AlertTriangle, label: t('syncError') },
  }[status]

  return (
    <aside className={`${collapsed ? 'w-[68px]' : 'w-[230px]'} h-full bg-white/75 backdrop-blur-xl border-r border-black/[0.08] flex flex-col transition-all duration-300 shrink-0`}>
      {/* Collapse toggle */}
      <div className={`flex items-center justify-end p-2 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
        <button 
          onClick={onToggle}
          className="p-1.5 rounded-lg text-gray-400 hover:text-[#1C1C1E] hover:bg-black/5 transition-colors"
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 px-2.5 space-y-1 overflow-y-auto">
        {navItems.map(({ path, icon: Icon, label, shortcut, key }) => {
          const isActive = location.pathname === path
          const translatedLabel = t(key)
          const colors = navColors[key] || { bg: '#F2F2F7', icon: '#8E8E93' }
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`w-full sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-1' : 'px-2'} ${language === 'ar' ? 'flex-row-reverse' : ''}`}
              title={collapsed ? `${translatedLabel}${shortcut ? ` (${shortcut})` : ''}` : undefined}
            >
              {/* Colored icon container */}
              <div 
                className="w-7 h-7 rounded-[7px] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105"
                style={{ backgroundColor: colors.bg }}
              >
                <Icon size={14} style={{ color: colors.icon }} />
              </div>
              
              {!collapsed && (
                <span className={`text-[13px] font-semibold flex-1 ${language === 'ar' ? 'text-right pr-1' : 'text-left pl-1'} ${isActive ? 'text-[#0A84FF]' : 'text-[#1C1C1E]'}`}>
                  {translatedLabel}
                </span>
              )}
              {!collapsed && shortcut && (
                <span className="px-1.5 py-0.5 rounded bg-black/[0.05] text-[9px] font-bold text-gray-500 font-mono">
                  {shortcut}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Bottom section: sync + user */}
      <div className="p-3 space-y-3 shrink-0 border-t border-black/[0.04]">
        {/* Sync indicator */}
        <div className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-black/[0.02] ${collapsed ? 'justify-center' : ''} ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
          <div className="relative">
            <div className={`w-1.5 h-1.5 rounded-full ${syncIndicator.bg}`} />
            {status === 'syncing' && (
              <div className={`absolute inset-0 w-1.5 h-1.5 rounded-full ${syncIndicator.bg} animate-ping`} />
            )}
          </div>
          {!collapsed && (
            <span className={`text-[10px] font-bold uppercase tracking-wider ${syncIndicator.color}`}>{syncIndicator.label}</span>
          )}
        </div>

        {/* Current user */}
        {currentUser && (
          <div className={`flex items-center gap-2 p-2 bg-[#F9F9F9] border border-[#E5E5EA] rounded-[10px] ${collapsed ? 'justify-center' : ''} ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
            <div 
              className="w-[30px] h-[30px] rounded-full flex items-center justify-center shrink-0 text-white font-bold text-[10px]"
              style={{ background: 'linear-gradient(135deg, #0A84FF, #BF5AF2)' }}
            >
              {getInitials(currentUser.name)}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0 text-left">
                <p className={`text-[12px] font-semibold text-[#1C1C1E] truncate ${language === 'ar' ? 'text-right' : 'text-left'}`}>{currentUser.name}</p>
                <p className={`text-[10px] text-[#8E8E93] capitalize font-medium ${language === 'ar' ? 'text-right' : 'text-left'}`}>{currentUser.role}</p>
              </div>
            )}
            {!collapsed && (
              <button 
                onClick={handleLogout}
                className="p-1 rounded text-gray-400 hover:text-mellah-danger hover:bg-black/5 transition-colors"
                title="Logout"
              >
                <LogOut size={13} />
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}
