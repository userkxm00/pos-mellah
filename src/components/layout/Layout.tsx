/**
 * MELLAH POS — Layout Component
 * Main app layout with sidebar, titlebar, and content area.
 */
import { ReactNode, useState, useEffect } from 'react'
import Sidebar from './Sidebar'
import TitleBar from './TitleBar'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') { window.location.hash = '#/'; e.preventDefault() }
      if (e.key === 'F2') { window.location.hash = '#/pos'; e.preventDefault() }
      if (e.key === 'F3') { window.location.hash = '#/products'; e.preventDefault() }
      if (e.key === 'F4') { window.location.hash = '#/customers'; e.preventDefault() }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="h-screen flex flex-col bg-[#F2F2F7] overflow-hidden border border-black/[0.08]">
      {/* Custom Title Bar */}
      <TitleBar />
      
      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar 
          collapsed={sidebarCollapsed} 
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
        />
        
        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  )
}
