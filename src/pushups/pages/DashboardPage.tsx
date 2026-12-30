import { useCallback, useState } from 'react'
import TodayPanel from '../components/TodayPanel'
import Leaderboard from '../components/Leaderboard'
import InfoModal from '../components/InfoModal'
import PullToRefresh from '../components/PullToRefresh'
import { useAuth } from '../useAuth'
import '../../styles/pushups/dashboard.css'

function DashboardPage() {
  const { user, logout } = useAuth()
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
            <button type="button" className="dashboard__logout" onClick={logout}>
              Log out
            </button>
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
