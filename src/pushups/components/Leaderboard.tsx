import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as api from '../api'
import type { LeaderboardEntryDto } from '../api'
import '../../styles/pushups/leaderboard.css'

type LeaderboardProps = {
  refreshKey?: number
}

function Leaderboard({ refreshKey }: LeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntryDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const navigate = useNavigate()

  const goToUser = (username: string) => {
    navigate(`/pushups/users/${encodeURIComponent(username)}`)
  }

  const handleManualRefresh = useCallback(async () => {
    setIsRefreshing(true)
    setError(null)
    try {
      const result = await api.getLeaderboard()
      setEntries(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leaderboard')
    } finally {
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    api
      .getLeaderboard()
      .then((result) => {
        if (!cancelled) setEntries(result)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load leaderboard')
      })
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  return (
    <section className="leaderboard">
      <div className="leaderboard__header">
        <h2 className="leaderboard__title">Leaderboard</h2>
        <button
          type="button"
          className="leaderboard__refresh"
          onClick={() => void handleManualRefresh()}
          disabled={isRefreshing}
          aria-label="Refresh leaderboard"
        >
          <span
            className={`leaderboard__refresh-icon${isRefreshing ? ' leaderboard__refresh-icon--spinning' : ''}`}
            aria-hidden="true"
          >
            ⟳
          </span>
        </button>
      </div>

      {error && (
        <p className="leaderboard__error" role="alert">
          {error}
        </p>
      )}

      {!error && !entries && <p className="leaderboard__status">Loading…</p>}

      {entries && entries.length === 0 && <p className="leaderboard__status">No one has logged pushups yet.</p>}

      {entries && entries.length > 0 && (
        <table className="leaderboard__table">
          <thead>
            <tr className="leaderboard__header-row">
              <th className="leaderboard__header-cell leaderboard__header-cell--name" scope="col">
                Name
              </th>
              <th className="leaderboard__header-cell leaderboard__header-cell--today" scope="col">
                Today
              </th>
              <th className="leaderboard__header-cell leaderboard__header-cell--total" scope="col">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr
                key={entry.username}
                className="leaderboard__row"
                tabIndex={0}
                role="link"
                onClick={() => goToUser(entry.username)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    goToUser(entry.username)
                  }
                }}
              >
                <td className="leaderboard__cell leaderboard__cell--name">{entry.displayName}</td>
                <td className="leaderboard__cell leaderboard__cell--today">
                  <span
                    className={`leaderboard__today-amount leaderboard__today-amount--${
                      entry.todayAmount === 0 ? 'zero' : entry.completedToday ? 'done' : 'partial'
                    }`}
                  >
                    {entry.todayAmount}
                  </span>
                  <span className="leaderboard__today-separator">/</span>
                  {entry.todayTarget}
                </td>
                <td className="leaderboard__cell leaderboard__cell--total">{entry.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

export default Leaderboard
