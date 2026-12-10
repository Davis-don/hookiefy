// src/pages/individual/Search.tsx

import { useEffect, useRef, useState } from 'react'
import { FiSearch, FiX } from 'react-icons/fi'

type Result = {
  id: string
  title: string
  subtitle: string
}

function Search() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Result[]>([])
  const [isSearching, setIsSearching] = useState(false)

  const inputRef = useRef<HTMLInputElement | null>(null)

  // Auto-focus on mount — like Instagram's search page
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Debounced "search" — replace the timeout body with a real API call
  useEffect(() => {
    const q = query.trim()

    if (!q) {
      setResults([])
      setIsSearching(false)
      return
    }

    setIsSearching(true)

    const timer = window.setTimeout(() => {
      // ── Replace with your real search request ─────────────
      // e.g. const data = await searchApi(q); setResults(data)
      setResults([
        { id: '1', title: `Result for "${q}"`, subtitle: 'Placeholder result 1' },
        { id: '2', title: `Another match`, subtitle: 'Placeholder result 2' },
        { id: '3', title: `Related to ${q}`, subtitle: 'Placeholder result 3' },
      ])
      setIsSearching(false)
    }, 300)

    return () => window.clearTimeout(timer)
  }, [query])

  const clear = () => {
    setQuery('')
    inputRef.current?.focus()
  }

  return (
    <section className="dash-search-page">
      {/* Sticky search bar */}
      <div className="dash-search-bar">
        <FiSearch size={18} className="dash-search-bar-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          className="dash-search-input"
          placeholder="Search Youpata…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search"
        />
        {query && (
          <button
            type="button"
            className="dash-search-clear"
            onClick={clear}
            aria-label="Clear search"
          >
            <FiX size={16} />
          </button>
        )}
      </div>

      {/* Results area */}
      <div className="dash-search-results">
        {!query.trim() && (
          <p className="dash-search-hint">
            Search for people, businesses, posts and more.
          </p>
        )}

        {query.trim() && isSearching && (
          <p className="dash-search-hint">Searching…</p>
        )}

        {query.trim() && !isSearching && results.length === 0 && (
          <p className="dash-search-hint">
            No results for “{query}”. Try another term.
          </p>
        )}

        {results.map((r) => (
          <button
            type="button"
            key={r.id}
            className="dash-search-result"
          >
            <span className="dash-search-result-title">{r.title}</span>
            <span className="dash-search-result-subtitle">{r.subtitle}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

export default Search