import { useState } from 'react'
import TodayPanel from '../components/TodayPanel'
import Leaderboard from '../components/Leaderboard'
import InfoModal from '../components/InfoModal'
import { useAuth } from '../useAuth'
import '../../styles/pushups/dashboard.css'

function DashboardPage() {
  const { user, logout } = useAuth()
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0)
  const [isInfoOpen, setIsInfoOpen] = useState(false)

  return (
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

      <TodayPanel onSubmitted={() => setLeaderboardRefreshKey((key) => key + 1)} />
      <Leaderboard refreshKey={leaderboardRefreshKey} />

      {isInfoOpen && <InfoModal onClose={() => setIsInfoOpen(false)} />}
    </div>
  )
}

export default DashboardPage
