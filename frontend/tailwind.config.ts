import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#F5F9FF',
          dim: '#E8F1FC',
          card: '#FFFFFF',
        },
        ink: {
          DEFAULT: '#1E2A38',
          soft: '#48586A',
          faint: '#8B9AAC',
        },
        primary: {
          50:  '#f4f9ff',
          100: '#e6f1ff',
          200: '#cde4ff',
          300: '#a8cdfb',
          400: '#7cb0f2',
          500: '#5590e0',
          600: '#3d72c2',
          700: '#33599c',
          800: '#2c4776',
          900: '#253a5c',
          950: '#172236',
        },
        secondary: {
          50:  '#fefcf4',
          100: '#fbf3dd',
          200: '#f8dfaf',
          300: '#f0c983',
          400: '#e3ac54',
          500: '#c98f39',
          600: '#a5712c',
          700: '#805726',
          800: '#5f4222',
          900: '#40301c',
          950: '#231a0f',
        },
        accent: {
          50:  '#fef8f1',
          100: '#fcedd9',
          200: '#f8dab0',
          300: '#f2c199',
          400: '#eba573',
          500: '#df8449',
          600: '#c46833',
          700: '#a1502a',
          800: '#7c3f26',
          900: '#5c2f1e',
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
        display: ['Fraunces', 'Playfair Display', 'Georgia', 'serif'],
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