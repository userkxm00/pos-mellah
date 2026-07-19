/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // MELLAH POS Dark Luxury Theme
        dark: {
          bg: '#F2F2F7',
          card: '#FFFFFF',
          hover: '#E5E5EA',
          border: 'rgba(0,0,0,0.08)',
          surface: '#F2F2F7',
          text: '#1C1C1E',
          muted: '#8E8E93',
        },
        gold: {
          DEFAULT: '#0A84FF',
          light: '#5AC8FA',
          dark: '#0070F5',
          muted: 'rgba(10, 132, 255, 0.08)',
        },
        mellah: {
          success: '#30D158',
          warning: '#FF9F0A',
          danger: '#FF453A',
          info: '#0A84FF',
          purple: '#BF5AF2',
          teal: '#5AC8FA',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Tajawal', 'system-ui', 'sans-serif'],
        arabic: ['Tajawal', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'shake': 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both',
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
        'pulse-gold': 'pulseGold 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        shake: {
          '10%, 90%': { transform: 'translate3d(-1px, 0, 0)' },
          '20%, 80%': { transform: 'translate3d(2px, 0, 0)' },
          '30%, 50%, 70%': { transform: 'translate3d(-4px, 0, 0)' },
          '40%, 60%': { transform: 'translate3d(4px, 0, 0)' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(201,168,76,0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(201,168,76,0)' },
        }
      },
      boxShadow: {
        'stripe': '0 1px 3px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.05)',
      },
      borderRadius: {
        'card': '14px',
      }
    },
  },
  plugins: [],
}
