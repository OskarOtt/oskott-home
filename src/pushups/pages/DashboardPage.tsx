import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import TodayPanel from '../components/TodayPanel'
import Leaderboard from '../components/Leaderboard'
import InfoModal from '../components/InfoModal'
import PullToRefresh from '../components/PullToRefresh'
import { useAuth } from '../useAuth'
import '../../styles/pushups/dashboard.css'

function DashboardPage() {
  const { user } = useAuth()
  const [refreshKey, setRefreshKey] = useState(0)
  const [isInfoOpen, setIsInfoOpen] = useState(false)

  const refreshAll = useCallback(async () => {
    setRefreshKey((key) => key + 1)
    // Keep the pull-to-refresh indicator visible briefly so the refresh
    // feels responsive, since the actual fetches happen in child components.
    await new Promise((resolve) => setTimeout(resolve, 500))
  }, [])

  return (
    <PullToRefresh onRefresh={refreshAll}>
      <div className="dashboard">
        <header className="dashboard__header">
          <h1 className="dashboard__title">Hi, {user?.displayName}</h1>
          <div className="dashboard__actions">
            <button
              type="button"
              className="dashboard__info"
              onClick={() => setIsInfoOpen(true)}
              aria-label="About the challenge"
            >
              info
            </button>
            <Link to="/pushups/profile" className="dashboard__profile-link" aria-label="Profile">
              <svg
                className="dashboard__profile-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4.4 3.6-7 8-7s8 2.6 8 7" />
              </svg>
            </Link>
          </div>
        </header>

        <TodayPanel refreshKey={refreshKey} onSubmitted={refreshAll} />
        <Leaderboard refreshKey={refreshKey} />

        {isInfoOpen && <InfoModal onClose={() => setIsInfoOpen(false)} />}
      </div>
    </PullToRefresh>
  )
}

export default DashboardPage
