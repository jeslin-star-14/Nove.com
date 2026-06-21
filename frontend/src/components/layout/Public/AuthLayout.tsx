import React from 'react'
import { Link } from 'react-router-dom'
import { MdArrowBack } from 'react-icons/md'
import { APP_NAME } from '@/lib/constants'

interface AuthLayoutProps {
  children: React.ReactNode
  backTo?: string
  backLabel?: string
}

/**
 * AuthLayout — split-screen layout for authentication pages
 * Left side: branding and hero image
 * Right side: authentication form
 */
export function AuthLayout({ children, backTo = '/', backLabel = 'Back to home' }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/patterns/grid.svg')] opacity-10" />
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 mb-12 hover:opacity-80 transition-opacity">
              <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                <span className="text-white font-bold text-xl">F</span>
              </div>
              <span className="font-display font-bold text-2xl">{APP_NAME}</span>
            </Link>
            
            <div className="max-w-md">
              <h2 className="text-4xl font-display font-bold mb-6">
                Discover Your Style
              </h2>
              <p className="text-lg text-primary-100 mb-8">
                Join thousands of fashion enthusiasts. Shop the latest trends, connect with sellers, and express your unique style.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-xl">🛍️</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Curated Collections</h3>
                    <p className="text-sm text-primary-100">Handpicked items from trusted sellers</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-xl">⚡</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Fast Delivery</h3>
                    <p className="text-sm text-primary-100">Get your orders delivered quickly and safely</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-xl">🔒</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Secure Payments</h3>
                    <p className="text-sm text-primary-100">Shop with confidence using secure checkout</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-sm text-primary-200">
            © 2024 {APP_NAME}. All rights reserved.
          </div>
        </div>
      </div>

      {/* Right side - Auth Form */}
      <div className="w-full lg:w-1/2 flex flex-col">
        {/* Back button */}
        <div className="p-6">
          <Link 
            to={backTo} 
            className="inline-flex items-center gap-2 text-sm text-secondary-600 hover:text-secondary-900 transition-colors"
          >
            <MdArrowBack size={18} />
            <span>{backLabel}</span>
          </Link>
        </div>

        {/* Form container */}
        <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
          {children}
        </div>
      </div>
    </div>
  )
}
