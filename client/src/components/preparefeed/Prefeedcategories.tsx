// src/components/preparefeed/Prefeedcategories.tsx

import { useCategories } from '../../features/individual/hooks/useBusinesses'
import './prefeedcategories.css'


function Prefeedcategories() {
  const {
    data: categories = [],
    isLoading,
    isError,
    refetch,
  } = useCategories()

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

  // Placeholder rendering — the real picker UI comes later.
  return (
    <div className="prefeed-categories">
      <ul className="prefeed-categories__list">
        {categories.map((c) => (
          <li key={c.id} className="prefeed-categories__item">
            {c.name}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Prefeedcategories