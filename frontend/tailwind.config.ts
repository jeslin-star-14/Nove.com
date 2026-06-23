import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#FAF8F4',
          dim: '#F2EEE6',
          card: '#FFFFFF',
        },
        ink: {
          DEFAULT: '#1F0805',
          soft: '#4A3530',
          faint: '#8A7868',
        },
        primary: {
          50:  '#fdf4f3',
          100: '#fbe6e3',
          200: '#f5cdc7',
          300: '#e8a89d',
          400: '#d47a6a',
          500: '#b8503e',
          600: '#963829',
          700: '#7a2920',
          800: '#5c2d28',
          900: '#3d1410',
          950: '#1f0805',
        },
        secondary: {
          50:  '#faf9f7',
          100: '#f2efe9',
          200: '#e3ddd1',
          300: '#cbc0a9',
          400: '#a89878',
          500: '#8a7858',
          600: '#6f5f45',
          700: '#574a37',
          800: '#3d342a',
          900: '#241f1a',
          950: '#13100d',
        },
        accent: {
          50:  '#fdfaee',
          100: '#fbf3d2',
          200: '#f5e3a0',
          300: '#ecca6a',
          400: '#dcab47',
          500: '#bd9361',
          600: '#a07641',
          700: '#7e5c33',
          800: '#62462a',
          900: '#473322',
        },
        success: {
          50:  '#f0fdf4',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
        },
        danger: {
          50:  '#fff1f2',
          500: '#f43f5e',
          600: '#e11d48',
          700: '#be123c',
        },
        warning: {
          50:  '#fffbeb',
          500: '#f59e0b',
          600: '#d97706',
        },
        info: {
          50:  '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Cormorant Garamond', 'Playfair Display', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.75rem' }],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(31,8,5,.06), 0 1px 2px -1px rgba(31,8,5,.04)',
        'card-hover': '0 12px 24px -8px rgba(31,8,5,.16), 0 4px 8px -4px rgba(31,8,5,.08)',
        'modal': '0 24px 48px -12px rgba(31,8,5,.24), 0 8px 16px -8px rgba(31,8,5,.12)',
        'dropdown': '0 8px 16px -4px rgba(31,8,5,.12), 0 2px 4px -1px rgba(31,8,5,.06)',
        'tag': '0 1px 2px rgba(31,8,5,.08), 0 0 0 1px rgba(31,8,5,.04)',
      },
      backgroundImage: {
        'stitch-h': 'repeating-linear-gradient(to right, currentColor 0, currentColor 6px, transparent 6px, transparent 12px)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'spin-slow': 'spin 2s linear infinite',
        'pulse-soft': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'bounce-soft': 'bounceSoft 1s ease-in-out infinite',
        'thread-draw': 'threadDraw 0.9s ease-out forwards',
        'tag-swing': 'tagSwing 0.4s ease-out',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideDown: { from: { opacity: '0', transform: 'translateY(-10px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideInRight: { from: { opacity: '0', transform: 'translateX(20px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        bounceSoft: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-4px)' } },
        threadDraw: { from: { strokeDashoffset: '240' }, to: { strokeDashoffset: '0' } },
        tagSwing: { '0%': { transform: 'rotate(0deg)' }, '30%': { transform: 'rotate(-3deg)' }, '60%': { transform: 'rotate(2deg)' }, '100%': { transform: 'rotate(0deg)' } },
      },
      screens: {
        'xs': '475px',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '112': '28rem',
        '128': '32rem',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      zIndex: {
        '60': '60',
        '70': '70',
        '80': '80',
        '90': '90',
        '100': '100',
      },
      transitionDuration: {
        '400': '400ms',
      },
    },
  },
  plugins: [],
}

export default config