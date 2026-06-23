import React from 'react'
import { Link } from 'react-router-dom'
import {
  MdVerifiedUser, MdLocalShipping, MdSupportAgent,
  MdStar, MdArrowBack,
} from 'react-icons/md'
import { APP_NAME } from '@/lib/constants'

interface AuthLayoutProps {
  children: React.ReactNode
  /** Optional override for the back-link target shown top-left on mobile/desktop */
  backTo?: string
  backLabel?: string
}

const TRUST_BADGES = [
  { icon: MdVerifiedUser, label: 'Verified Sellers' },
  { icon: MdLocalShipping, label: 'Fast Delivery' },
  { icon: MdSupportAgent, label: '24/7 Support' },
]

/**
 * Shared split-screen layout used by every authentication page
 * (Login, Register, Forgot Password, Reset Password).
 *
 * Left panel: brand storytelling, social proof, trust badges —
 * gives the auth flow a premium, on-brand feel instead of a bare form.
 * Right panel: the actual form content passed in as children.
 *
 * Fully responsive — the left panel collapses on screens below `lg`,
 * leaving a clean, centered form experience on mobile.
 */
export function AuthLayout({ children, backTo = '/', backLabel = 'Back to home' }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex bg-white">
      {/* ── Left: Brand panel (hidden on mobile/tablet) ── */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-secondary-900">
        {/* Decorative background elements */}
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10" />
          <div className="absolute bottom-0 -left-20 w-72 h-72 rounded-full bg-white/5" />
          <div className="absolute top-1/3 right-1/4 w-40 h-40 rounded-full bg-accent-400/10" />
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        </div>

        <div className="relative flex flex-col justify-between p-10 lg:p-12 w-full">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
              <span className="text-white font-bold text-lg font-display">C</span>
            </div>
            <span className="font-display font-bold text-2xl text-white tracking-wide">{APP_NAME}</span>
          </Link>

          {/* Hero copy */}
          <div className="max-w-md">
            <h2 className="text-3xl font-display font-semibold text-white leading-tight">
              Fashion, in step with you.
            </h2>
            <p className="mt-4 text-white/75 leading-relaxed">
              Step into a curated marketplace where independent designers and
              boutique sellers bring you timeless pieces — chosen with intention,
              worn with confidence.
            </p>

            {/* Social proof */}
            <div className="flex items-center gap-3 mt-8">
              <div className="flex -space-x-2">
                {['EM', 'RK', 'PS', 'AV'].map((initials, i) => (
                  <div
                    key={initials}
                    className="w-9 h-9 rounded-full border-2 border-primary-700 bg-white/20 backdrop-blur-sm flex items-center justify-center text-2xs font-semibold text-white"
                    style={{ zIndex: 4 - i }}
                  >
                    {initials}
                  </div>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <MdStar key={i} size={14} className="text-accent-300" />
                  ))}
                </div>
                <p className="text-xs text-white/70 mt-0.5">Trusted by 50,000+ discerning shoppers</p>
              </div>
            </div>
          </div>

          {/* Trust badges */}
          <div className="flex items-center gap-6">
            {TRUST_BADGES.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2">
                <Icon size={18} className="text-white/70" />
                <span className="text-xs text-white/70">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right: Form panel ── */}
      <div className="flex-1 flex flex-col">
        {/* Mobile header (brand + back link) */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-5 lg:hidden">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm font-display">C</span>
            </div>
            <span className="font-display font-bold text-lg text-secondary-900">{APP_NAME}</span>
          </Link>
        </div>

        {/* Desktop back link */}
        <div className="hidden lg:block px-10 pt-8">
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 text-sm text-secondary-400 hover:text-secondary-600 transition-colors"
          >
            <MdArrowBack size={16} /> {backLabel}
          </Link>
        </div>

        {/* Form content, vertically centered */}
        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
          {children}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-6 text-center">
          <p className="text-xs text-secondary-400">
            © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}