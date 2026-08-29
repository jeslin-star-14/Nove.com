import React from 'react'
import { Link } from 'react-router-dom'
import { MdEmail, MdPhone, MdLocationOn } from 'react-icons/md'
import { FaFacebook, FaInstagram, FaTwitter, FaYoutube } from 'react-icons/fa'
import { APP_NAME } from '@/lib/constants'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-secondary-900 text-secondary-300">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                <span className="text-white font-bold text-sm font-display">C</span>
              </div>
              <span className="font-display font-bold text-white text-xl">{APP_NAME}</span>
            </div>
            <p className="text-sm leading-relaxed text-secondary-400">
              India's premier multi-vendor fashion marketplace connecting buyers with the best sellers across the country.
            </p>
            <div className="flex items-center gap-3 mt-5">
              {[
                { icon: FaFacebook, href: '#', label: 'facebook' },
                { icon: FaInstagram, href: '#', label: 'instagram' },
                { icon: FaTwitter, href: '#', label: 'twitter' },
                { icon: FaYoutube, href: '#', label: 'youtube' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  className="w-9 h-9 rounded-lg bg-secondary-700 flex items-center justify-center text-secondary-300 hover:bg-primary-600 hover:text-white transition-colors"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Shop</h4>
            <ul className="space-y-2.5">
              {['New Arrivals', "Men's Fashion", "Women's Fashion", 'Kids Wear', 'Accessories', 'Sale'].map((l) => (
                <li key={l}>
                  <Link to="/products" className="text-sm text-secondary-400 hover:text-white transition-colors">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Seller links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Sell on {APP_NAME}</h4>
            <ul className="space-y-2.5">
              {[
                ['Register as Seller', '/seller/register'],
                ['Seller Guidelines', '/seller/guidelines'],
                ['Pricing Plans', '/seller/plans'],
                ['Seller Login', '/login'],
              ].map(([label, to]) => (
                <li key={label}>
                  <Link to={to} className="text-sm text-secondary-400 hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <MdEmail size={16} className="text-primary-400 mt-0.5 shrink-0" />
                <span className="text-sm text-secondary-400">support@nove.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MdPhone size={16} className="text-primary-400 mt-0.5 shrink-0" />
                <span className="text-sm text-secondary-400">+91 1800-123-4567</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MdLocationOn size={16} className="text-primary-400 mt-0.5 shrink-0" />
                <span className="text-sm text-secondary-400">Mumbai, Maharashtra, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-secondary-700 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-secondary-500">
            © {year} {APP_NAME}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {['Privacy Policy', 'Terms of Service', 'Refund Policy'].map((t) => (
              <Link key={t} to="#" className="text-xs text-secondary-500 hover:text-secondary-300 transition-colors">
                {t}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}