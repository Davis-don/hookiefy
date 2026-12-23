// src/components/preparefeed/Prefeedcategories.tsx

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCategories } from '../../features/individual/hooks/useBusinesses'
import { useAddUserInterests } from '../../features/individual/hooks/useUserInterests'
import './prefeedcategories.css'


function Prefeedcategories() {
  const navigate = useNavigate()
  const { data: categories = [], isLoading, isError, refetch } = useCategories()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const addInterests = useAddUserInterests()

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return categories
    return categories.filter((c) => {
      const haystack = `${c.name || ''} ${c.description || ''}`.toLowerCase()
      return haystack.includes(q)
    })
  }, [categories, search])

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const save = () => {
    if (selected.size === 0) return
    addInterests.mutate(
      { categories: Array.from(selected) },
      {
        onSuccess: () => {
          setSelected(new Set())
          navigate('/account/individual', { replace: true })
        },
      },
    )
  }

  if (isLoading) {
    return (
      <div className="prefeed-categories">
        <div className="prefeed-categories__status">Loading categories…</div>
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
      <div className="prefeed-categories__search">
        <input
          type="search"
          className="prefeed-categories__search-input"
          placeholder="Search categories…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search categories"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="prefeed-categories__error">
          No categories match “{search}”.
        </div>
      ) : (
        <ul className="prefeed-categories__list">
          {filtered.map((c) => {
            const isSelected = selected.has(c.id)
            return (
              <li
                key={c.id}
                className={
                  'prefeed-categories__item'
                  + (isSelected ? ' is-active' : '')
                }
                role="button"
                tabIndex={0}
                onClick={() => toggle(c.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggle(c.id)
                  }
                }}
                aria-pressed={isSelected}
              >
                {c.name}
              </li>
            )
          })}
        </ul>
      )}

      <div className="prefeed-categories__actions">
        <span className="prefeed-categories__count">
          {selected.size} selected
        </span>

        <button
          type="button"
          className="prefeed-categories__save"
          onClick={save}
          disabled={selected.size === 0 || addInterests.isPending}
        >
          {addInterests.isPending ? (
            <span className="prefeed-categories__save-inner">
              <span className="prefeed-categories__save-spinner" />
              Saving…
            </span>
          ) : (
            <span className="prefeed-categories__save-inner">
              {selected.size > 0
                ? `Save ${selected.size} selection${selected.size === 1 ? '' : 's'}`
                : 'Save selection'}
            </span>
          )}
        </button>
      </div>
    </div>
  )
}

export default Prefeedcategories