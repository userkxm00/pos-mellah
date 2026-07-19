/**
 * MELLAH POS — Splash Screen
 * Redesigned to macOS + Stripe Dashboard light aesthetic.
 */
import Logo from '../components/layout/Logo'

export default function SplashScreen() {
  return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#F2F2F7] relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#0A84FF]/5 rounded-full blur-[120px]" />
      </div>
      
      {/* Logo area */}
      <div className="relative z-10 flex flex-col items-center gap-8 group">
        {/* Haute Couture Designer Logo */}
        <Logo size={90} className="scale-110" />

        {/* Brand name */}
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-widest text-[#1C1C1E] uppercase">
            MELLAH <span className="font-light text-gray-400">POS</span>
          </h1>
          <p className="text-[#8E8E93] text-[10px] mt-2 tracking-widest uppercase font-bold">Couture Retail Management</p>
        </div>

        {/* Loading spinner */}
        <div className="flex flex-col items-center gap-3 mt-4">
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 rounded-full border border-black/[0.08]" />
            <div className="absolute inset-0 rounded-full border border-transparent border-t-[#0A84FF] animate-spin" />
          </div>
          <p className="text-gray-400 text-xs font-semibold animate-pulse">Initializing system...</p>
        </div>
      </div>

      {/* Version */}
      <div className="absolute bottom-6 text-gray-400 text-[10px] font-bold">
        v1.0.0
      </div>
    </div>
  )
}
