import React from 'react'
import { MdLightMode, MdDarkMode } from 'react-icons/md'
import { clsx } from 'clsx'
import { useUIStore } from '@/store/uiStore'

interface ThemeToggleProps {
  className?: string
}

/**
 * Light/dark theme switch.
 *
 * Styled as a small flipping tag rather than a generic iOS-style pill —
 * the sun/moon glyph swaps with a quarter-turn rotation, echoing a
 * swing tag being turned over to read the other side.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useUIStore()
  const isDark = theme === 'dark'

  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      className={clsx(
        'relative w-9 h-9 rounded-full flex items-center justify-center shrink-0',
        'border transition-colors duration-300',
        isDark
          ? 'bg-primary-900 border-paper/15 text-accent-300 hover:bg-primary-800'
          : 'bg-paper-dim border-ink/10 text-primary-700 hover:bg-accent-100',
        className,
      )}
    >
      <span
        key={theme}
        className="animate-tag-swing"
        style={{ display: 'inline-flex' }}
      >
        {isDark ? <MdDarkMode size={16} /> : <MdLightMode size={16} />}
      </span>
    </button>
  )
}