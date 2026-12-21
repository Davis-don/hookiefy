// src/pages/individual/Search.tsx

import { useEffect, useRef, useState } from 'react'
import { FiSearch, FiX } from 'react-icons/fi'

import SearchResultCard from '../../search/components/SearchResultCard'
import type { SearchResult } from '../../../features/search/api/search'

const API_BASE = import.meta.env.VITE_API_URL
const DEBOUNCE_MS = 300

function Search() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [submittedQuery, setSubmittedQuery] = useState('')

  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // ── Debounced live search — fires as the user types ──────
  // Cancels any pending request when the query changes again.
  useEffect(() => {
    const q = query.trim()

    if (!q) {
      setResults([])
      setSubmittedQuery('')
      setIsSearching(false)
      return
    }

    setIsSearching(true)

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `${API_BASE}/search/?q=${encodeURIComponent(q)}`,
          {
            method: 'GET',
            signal: controller.signal,
            cache: 'no-store',
          },
        )
        if (!res.ok) {
          setResults([])
          setSubmittedQuery(q)
          return
        }
        const json: any = await res.json()
        setResults(Array.isArray(json?.results) ? json.results : [])
        setSubmittedQuery(q)
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setResults([])
        }
      } finally {
        setIsSearching(false)
      }
    }, DEBOUNCE_MS)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  // Enter still runs an immediate search (skips the debounce wait)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    if (!q) return

    setIsSearching(true)
    setSubmittedQuery(q)

    fetch(`${API_BASE}/search/?q=${encodeURIComponent(q)}`, {
      method: 'GET',
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : { results: [] }))
      .then((json) => setResults(Array.isArray(json?.results) ? json.results : []))
      .catch(() => setResults([]))
      .finally(() => setIsSearching(false))
  }

  const clear = () => {
    setQuery('')
    setResults([])
    setSubmittedQuery('')
    inputRef.current?.focus()
  }

  return (
    <section className="dash-search-page">
      <form className="dash-search-bar" onSubmit={handleSubmit}>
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
        <button
          type="submit"
          className="dash-search-submit"
          aria-label="Run search"
          title="Run search"
          disabled={isSearching || !query.trim()}
        >
          <FiSearch size={18} />
        </button>
      </form>

      <div className="dash-search-results">
        {!query.trim() && (
          <p className="dash-search-hint">
            Start typing — results appear as you pause.
          </p>
        )}

        {query.trim() && isSearching && (
          <p className="dash-search-hint">Searching…</p>
        )}

        {query.trim() && !isSearching && submittedQuery && results.length === 0 && (
          <p className="dash-search-hint">
            No results for “{submittedQuery}”. Try another term.
          </p>
        )}

        {results.map((r) => (
          <SearchResultCard key={r.id} item={r} />
        ))}
      </div>
    </section>
  )
}

export default Search