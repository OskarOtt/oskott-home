import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import * as api from '../api'
import type { UserOverviewDto } from '../api'
import { formatDisplayDate } from '../dateUtils'
import { useAuth } from '../useAuth'
import YearView from '../components/YearView'
import '../../styles/pushups/user-overview.css'

function UserOverviewPage() {
  const { username } = useParams<{ username: string }>()
  // Keying on username remounts the content below whenever the route param
  // changes, so state naturally resets without setState calls in the effect.
  return <UserOverviewContent key={username} username={username} />
}

function UserOverviewContent({ username }: { username?: string }) {
  const { user } = useAuth()
  const [overview, setOverview] = useState<UserOverviewDto | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!username) return
    let cancelled = false
    api
      .getUserOverview(username)
      .then((result) => {
        if (!cancelled) setOverview(result)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load user')
      })
    return () => {
      cancelled = true
    }
  }, [username])

  const isOwnProfile = Boolean(user && username && user.username === username)

  async function handleEdit(date: string, amount: number) {
    const result = await api.putEntry(date, amount)
    setOverview((prev) => {
      if (!prev) return prev
      const existing = prev.entries.find((entry) => entry.date === date)
      const delta = result.amount - (existing?.amount ?? 0)
      const entries = existing
        ? prev.entries.map((entry) => (entry.date === date ? result : entry))
        : [...prev.entries, result].sort((a, b) => a.date.localeCompare(b.date))
      return { ...prev, entries, total: prev.total + delta }
    })
  }

  return (
    <div className="user-overview">
      <Link to="/pushups" className="user-overview__back">
        ← Back to leaderboard
      </Link>

      {error && (
        <p className="user-overview__error" role="alert">
          {error}
        </p>
      )}

      {!error && !overview && <p className="user-overview__status">Loading…</p>}

      {overview && (
        <>
          <header className="user-overview__header">
            <h1 className="user-overview__name">{overview.displayName}</h1>
            <p className="user-overview__username">@{overview.username}</p>
            <p className="user-overview__joined">
              Joined {new Date(overview.joinedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
            </p>
            <p className="user-overview__total">
              Total pushups: <strong>{overview.total}</strong>
            </p>
          </header>

          <YearView entries={overview.entries} editable={isOwnProfile} onEdit={handleEdit} />

          <h2 className="user-overview__entries-title">Entries</h2>
          {overview.entries.length === 0 && <p className="user-overview__status">No entries yet.</p>}
          {overview.entries.length > 0 && (
            <ul className="user-overview__entries">
              {[...overview.entries].reverse().map((entry) => (
                <li key={entry.date} className="user-overview__entry">
                  <span className="user-overview__entry-date">{formatDisplayDate(entry.date)}</span>
                  <span
                    className={`user-overview__entry-amount user-overview__entry-amount--${
                      entry.amount === 0 ? 'zero' : entry.completed ? 'done' : 'partial'
                    }`}
                  >
                    {entry.amount} / {entry.target}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}

export default UserOverviewPage
