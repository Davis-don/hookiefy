// src/components/dashboard/DashboardSearchButton.tsx
import { useNavigate } from 'react-router-dom'
import { FiSearch } from 'react-icons/fi'

type Props = {
  /** Where to go on click. Default: the search page. */
  to?: string
}

function DashboardSearchButton({ to = '/account/individual/search' }: Props) {
  const navigate = useNavigate()

  return (
    <button
      type="button"
      className="dash-icon-btn"
      onClick={() => navigate(to)}
      aria-label="Search"
      title="Search"
    >
      <FiSearch size={20} />
    </button>
  )
}

export default DashboardSearchButton