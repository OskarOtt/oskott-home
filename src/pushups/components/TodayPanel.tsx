import { useEffect, useState } from 'react'
import * as api from '../api'
import { formatDisplayDate, isChallengeStarted, todayLocalDateString } from '../dateUtils'
import '../../styles/pushups/today-panel.css'

type TodayPanelProps = {
  onSubmitted?: () => void
}

function TodayPanel({ onSubmitted }: TodayPanelProps) {
  const started = isChallengeStarted()
  const [target, setTarget] = useState<number | null>(null)
  const [loggedAmount, setLoggedAmount] = useState(0)
  const [inputValue, setInputValue] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    api
      .getToday()
      .then((today) => {
        if (cancelled) return
        setTarget(today.target)
        setLoggedAmount(today.amount)
        setInputValue(String(today.amount || today.target))
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load today')
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (!started) {
    return (
      <section className="today-panel">
        <p className="today-panel__status today-panel__status--info">
          The 365 Pushups Challenge starts on January 1st, 2027. Come back then to log your first pushup!
        </p>
      </section>
    )
  }

  if (target === null) {
    return (
      <section className="today-panel" aria-busy="true">
        <p className="today-panel__status">Loading today…</p>
      </section>
    )
  }

  async function handleSubmit() {
    const parsed = Number(inputValue)
    if (!Number.isFinite(parsed) || parsed < 0) {
      setError('Enter a valid, non-negative amount')
      return
    }

    setIsSaving(true)
    setError(null)
    try {
      const result = await api.putEntry(todayLocalDateString(), parsed)
      setLoggedAmount(result.amount)
      setInputValue(String(result.amount))
      onSubmitted?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="today-panel">
      <p className="today-panel__date">{formatDisplayDate(todayLocalDateString())}</p>

      <p className="today-panel__target">
        Today's target: <strong>{target}</strong> pushup{target === 1 ? '' : 's'}
      </p>

      <input
        type="number"
        inputMode="numeric"
        min={0}
        className="today-panel__amount-input"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        aria-label="Pushups done today"
      />

      <button type="button" className="today-panel__submit" disabled={isSaving} onClick={() => void handleSubmit()}>
        Submit
      </button>

      <p className="today-panel__current">
        Logged today: <strong>{loggedAmount}</strong>
      </p>

      {error && (
        <p className="today-panel__error" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}

export default TodayPanel
