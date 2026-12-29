import { useState } from 'react'
import TodayPanel from '../components/TodayPanel'
import Leaderboard from '../components/Leaderboard'
import { useAuth } from '../useAuth'
import '../../styles/pushups/dashboard.css'

function DashboardPage() {
  const { user, logout } = useAuth()
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0)

  return (
    <div className="dashboard">
      <header className="dashboard__header">
        <h1 className="dashboard__title">Hi, {user?.displayName}</h1>
        <button type="button" className="dashboard__logout" onClick={logout}>
          Log out
        </button>
      </header>

      <TodayPanel onSubmitted={() => setLeaderboardRefreshKey((key) => key + 1)} />
      <Leaderboard refreshKey={leaderboardRefreshKey} />
    </div>
  )
}

export default DashboardPage
