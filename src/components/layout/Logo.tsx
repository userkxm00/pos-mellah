import React from 'react'

interface LogoProps {
  className?: string
  size?: number
  showText?: boolean
  lightText?: boolean
}

export default function Logo({ className = '', size = 48, showText = false, lightText = false }: LogoProps) {
  // Use a premium black/dark gray color for the logo symbol, or white in dark contexts
  const color = lightText ? '#FFFFFF' : '#1C1C1E'

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 hover:scale-105"
      >
        {/* Simple Minimalist Geometric "M" Monogram */}
        <path
          d="M25 75V30L50 55L75 30V75"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Minimal Blue Accent Dot representing POS connectivity */}
        <circle 
          cx="50" 
          cy="22" 
          r="5" 
          fill="#0A84FF" 
        />
      </svg>

      {showText && (
        <div className="flex flex-col">
          <span className={`text-base font-bold tracking-[0.2em] uppercase leading-none ${lightText ? 'text-white' : 'text-[#1C1C1E]'}`}>
            MELLAH
          </span>
          <span className="text-[8px] font-extrabold tracking-[0.3em] text-[#8E8E93] uppercase mt-1 leading-none">
            HAUTE COUTURE
          </span>
        </div>
      )}
    </div>
  )
}
