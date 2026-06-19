import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { clsx } from 'clsx'
import { MdSearch, MdClose, MdHistory, MdTrendingUp, MdStore, MdCategory, MdLocalOffer } from 'react-icons/md'
import { searchService } from '@/services/searchService'
import { useDebounce } from '@/hooks/useDebounce'
import { useLocalStorage } from '@/hooks/useLocalStorage'

interface SearchBarProps {
  placeholder?: string
  autoFocus?: boolean
  onSearch?: (query: string) => void
  className?: string
}

const SUGGESTION_ICON: Record<string, React.ElementType> = {
  product: MdLocalOffer,
  brand:   MdLocalOffer,
  category: MdCategory,
  seller:  MdStore,
}

export function SearchBar({ placeholder = 'Search for clothes, brands, styles…', autoFocus, onSearch, className }: SearchBarProps) {
  const navigate = useNavigate()
  const [query, setQuery]       = useState('')
  const [focused, setFocused]   = useState(false)
  const debouncedQuery          = useDebounce(query, 300)
  const containerRef             = useRef<HTMLDivElement>(null)
  const [recentSearches, setRecentSearches] = useLocalStorage<string[]>('fashionhub-recent-searches', [])

  const { data: suggestions = [] } = useQuery({
    queryKey: ['search-suggestions', debouncedQuery],
    queryFn: async () => {
      const { data } = await searchService.getSuggestions(debouncedQuery)
      return data.data
    },
    enabled: debouncedQuery.length >= 2,
  })

  const { data: popularSearches = [] } = useQuery({
    queryKey: ['popular-searches'],
    queryFn: async () => { const { data } = await searchService.getPopularSearches(); return data.data },
    staleTime: 60 * 60_000,
  })

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setFocused(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const submitSearch = (term: string) => {
    const trimmed = term.trim()
    if (!trimmed) return
    setRecentSearches((prev) => [trimmed, ...prev.filter((s) => s !== trimmed)].slice(0, 6))
    setFocused(false)
    setQuery(trimmed)
    if (onSearch) onSearch(trimmed)
    else navigate(`/search?q=${encodeURIComponent(trimmed)}`)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') submitSearch(query)
    if (e.key === 'Escape') setFocused(false)
  }

  const showDropdown = focused && (query.length > 0 || recentSearches.length > 0 || popularSearches.length > 0)

  return (
    <div ref={containerRef} className={clsx('relative w-full', className)}>
      <div className="relative">
        <MdSearch size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={handleKeyDown}
          autoFocus={autoFocus}
          placeholder={placeholder}
          className="w-full pl-10 pr-9 h-10 text-sm bg-secondary-50 border border-secondary-200 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 focus:bg-white transition-all"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
          >
            <MdClose size={16} />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-white border border-secondary-200 rounded-2xl shadow-dropdown z-30 overflow-hidden max-h-[28rem] overflow-y-auto animate-fade-in">
          {/* Live suggestions */}
          {query.length >= 2 && suggestions.length > 0 && (
            <div className="py-2">
              <p className="px-4 py-1 text-2xs font-semibold text-secondary-400 uppercase tracking-wide">Suggestions</p>
              {suggestions.map((s, i) => {
                const Icon = SUGGESTION_ICON[s.type] ?? MdSearch
                return (
                  <button
                    key={`${s.type}-${i}`}
                    onClick={() => submitSearch(s.value)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-secondary-50 transition-colors text-left"
                  >
                    {s.imageUrl ? (
                      <img src={s.imageUrl} alt="" className="w-8 h-8 rounded-lg object-cover" />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-secondary-100 flex items-center justify-center"><Icon size={16} className="text-secondary-500" /></div>
                    )}
                    <div>
                      <p className="text-sm text-secondary-800">{s.label}</p>
                      <p className="text-2xs text-secondary-400 capitalize">{s.type}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          {/* Recent searches */}
          {query.length === 0 && recentSearches.length > 0 && (
            <div className="py-2 border-b border-secondary-100">
              <div className="flex items-center justify-between px-4 py-1">
                <p className="text-2xs font-semibold text-secondary-400 uppercase tracking-wide">Recent Searches</p>
                <button onClick={() => setRecentSearches([])} className="text-2xs text-primary-600 hover:text-primary-700">Clear</button>
              </div>
              {recentSearches.map((term) => (
                <button key={term} onClick={() => submitSearch(term)} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-secondary-50 transition-colors text-left">
                  <MdHistory size={16} className="text-secondary-400" />
                  <span className="text-sm text-secondary-700">{term}</span>
                </button>
              ))}
            </div>
          )}

          {/* Popular searches */}
          {query.length === 0 && popularSearches.length > 0 && (
            <div className="py-2">
              <p className="px-4 py-1 text-2xs font-semibold text-secondary-400 uppercase tracking-wide">Trending</p>
              <div className="flex flex-wrap gap-2 px-4 py-2">
                {popularSearches.slice(0, 8).map((term) => (
                  <button
                    key={term}
                    onClick={() => submitSearch(term)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-secondary-50 hover:bg-primary-50 hover:text-primary-700 rounded-full text-xs font-medium text-secondary-600 transition-colors"
                  >
                    <MdTrendingUp size={12} /> {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.length >= 2 && suggestions.length === 0 && (
            <div className="py-8 text-center">
              <p className="text-sm text-secondary-400">No matches found for "{query}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}