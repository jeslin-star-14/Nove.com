import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { clsx } from 'clsx'
import {
  MdSearch, MdShoppingCart, MdFavoriteBorder, MdPerson,
  MdMenu, MdClose, MdArrowDropDown, MdLogout, MdDashboard,
} from 'react-icons/md'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { useAuth } from '@/hooks/useAuth'
import { APP_NAME, ROLES } from '@/lib/constants'
import { useDebounce } from '@/hooks/useDebounce'
import { getInitials } from '@/lib/formatters'

export function PublicNavbar() {
  const [menuOpen, setMenuOpen]       = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthStore()
  const { itemCount, openCart } = useCartStore()
  const { logout } = useAuth()

  const dashboardPath =
    user?.role === ROLES.ADMIN   ? '/admin'    :
    user?.role === ROLES.SELLER  ? '/seller'   : '/customer'

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
  }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-secondary-200 shadow-sm">
      {/* Top bar */}
      <div className="bg-secondary-900 text-secondary-300 text-xs py-1.5 text-center">
        Free delivery on orders above ₹999 &nbsp;|&nbsp; COD Available &nbsp;|&nbsp; Easy Returns
      </div>

      {/* Main navbar */}
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
        <div className="flex items-center h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">F</span>
            </div>
            <span className="font-display font-bold text-xl text-secondary-900 hidden sm:block">
              {APP_NAME}
            </span>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-auto">
            <div className="relative">
              <MdSearch size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for clothes, brands, styles…"
                className="w-full pl-10 pr-4 h-10 text-sm bg-secondary-50 border border-secondary-200 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 focus:bg-white transition-all"
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-primary-600 hover:text-primary-700"
              >
                Search
              </button>
            </div>
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Wishlist */}
            {isAuthenticated && user?.role === ROLES.CUSTOMER && (
              <Link
                to="/customer/wishlist"
                className="relative p-2 rounded-full text-secondary-600 hover:bg-secondary-100 hover:text-primary-600 transition-colors"
              >
                <MdFavoriteBorder size={22} />
              </Link>
            )}

            {/* Cart */}
            <button
              onClick={openCart}
              className="relative p-2 rounded-full text-secondary-600 hover:bg-secondary-100 hover:text-primary-600 transition-colors"
            >
              <MdShoppingCart size={22} />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary-600 text-white text-2xs font-bold rounded-full flex items-center justify-center">
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </button>

            {/* User menu */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen((o) => !o)}
                  className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-secondary-700 hover:bg-secondary-100 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-sm font-semibold">
                    {getInitials(user?.fullName ?? '')}
                  </div>
                  <MdArrowDropDown size={18} />
                </button>

                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                    <div className="absolute right-0 top-full mt-1.5 w-52 bg-white border border-secondary-200 rounded-xl shadow-dropdown z-20 py-1 animate-fade-in">
                      <div className="px-4 py-2.5 border-b border-secondary-100">
                        <p className="text-sm font-semibold text-secondary-900 truncate">{user?.fullName}</p>
                        <p className="text-xs text-secondary-500 truncate">{user?.email}</p>
                      </div>
                      <Link
                        to={dashboardPath}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-secondary-700 hover:bg-secondary-50 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <MdDashboard size={18} /> Dashboard
                      </Link>
                      <button
                        onClick={() => { logout(); setUserMenuOpen(false) }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-danger-600 hover:bg-danger-50 transition-colors"
                      >
                        <MdLogout size={18} /> Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-sm font-medium text-secondary-700 hover:text-primary-600 px-3 py-1.5 rounded-lg hover:bg-secondary-50 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 px-4 py-1.5 rounded-lg transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Category nav */}
        <nav className="hidden md:flex items-center gap-1 pb-2 overflow-x-auto scrollbar-hide">
          {['Men', 'Women', 'Kids', 'Western Wear', 'Ethnic Wear', 'Sports', 'Accessories', 'Footwear', 'Sale'].map((cat) => (
            <Link
              key={cat}
              to={`/products?category=${cat.toLowerCase().replace(' ', '-')}`}
              className={clsx(
                'text-sm font-medium whitespace-nowrap px-3 py-1.5 rounded-full transition-colors',
                cat === 'Sale'
                  ? 'text-danger-600 hover:bg-danger-50'
                  : 'text-secondary-600 hover:text-primary-600 hover:bg-primary-50',
              )}
            >
              {cat}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}