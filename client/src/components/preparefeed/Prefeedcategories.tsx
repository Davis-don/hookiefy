// src/components/preparefeed/Prefeedcategories.tsx

import { useMemo, useState } from 'react'
import { FiX } from 'react-icons/fi'
import { useCategories } from '../../features/individual/hooks/useBusinesses'
import './prefeedcategories.css'


function Prefeedcategories() {
  const {
    data: categories = [],
    isLoading,
    isError,
    refetch,
  } = useCategories()

  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return categories
    return categories.filter((c) => {
      const haystack = `${c.name || ''} ${c.description || ''}`.toLowerCase()
      return haystack.includes(q)
    })
  }, [categories, search])

  if (isLoading) {
    return (
      <div className="prefeed-categories">
        <div className="prefeed-categories__status">
          Loading categories…
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="prefeed-categories">
        <div className="prefeed-categories__error">
          Could not load categories.{' '}
          <button
            type="button"
            className="prefeed-categories__link-btn"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (categories.length === 0) {
    return (
      <div className="prefeed-categories">
        <div className="prefeed-categories__error">
          No categories available yet. Ask an admin to create one.
        </div>
      </div>
    )
  }

  return (
    <div className="prefeed-categories">
      {/* Search box — no icon inside, just clean input */}
      <div className="prefeed-categories__search">
        <input
          type="search"
          className="prefeed-categories__search-input"
          placeholder="Search categories…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search categories"
        />
        {search && (
          <button
            type="button"
            className="prefeed-categories__search-clear"
            onClick={() => setSearch('')}
            aria-label="Clear search"
          >
            <FiX size={16} />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="prefeed-categories__error">
          No categories match “{search}”.
        </div>
      ) : (
        <ul className="prefeed-categories__list">
          {filtered.map((c) => (
            <li key={c.id} className="prefeed-categories__item">
              {c.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Prefeedcategories