import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../api'
import type { EntryDto } from '../api'
import MonthCalendar from '../components/MonthCalendar'
import { formatDisplayDate, isChallengeStarted, todayLocalDateString } from '../dateUtils'
import { useAuth } from '../useAuth'
import '../../styles/pushups/profile.css'

/** The challenge only runs through calendar year 2027; entries outside that year are rejected. */
const CHALLENGE_YEAR = 2027
const CHALLENGE_YEAR_START = `${CHALLENGE_YEAR}-01-01`
const CHALLENGE_YEAR_END = `${CHALLENGE_YEAR}-12-31`

/** The latest date the edit-a-previous-day picker should allow: today, capped at the end of the challenge year. */
function maxEditableDate(): string {
  const today = todayLocalDateString()
  return today < CHALLENGE_YEAR_END ? today : CHALLENGE_YEAR_END
}

function ProfilePage() {
  const { user, logout, updateDisplayName } = useAuth()

  const [displayNameInput, setDisplayNameInput] = useState(user?.displayName ?? '')
  const [isSavingName, setIsSavingName] = useState(false)
  const [nameError, setNameError] = useState<string | null>(null)
  const [nameSaved, setNameSaved] = useState(false)

  const [dateInput, setDateInput] = useState('')
  const [amountInput, setAmountInput] = useState('')
  const [isSavingEntry, setIsSavingEntry] = useState(false)
  const [entryError, setEntryError] = useState<string | null>(null)
  const [entrySaved, setEntrySaved] = useState(false)

  const [entries, setEntries] = useState<EntryDto[]>([])

  const editingEnabled = isChallengeStarted()

  useEffect(() => {
    if (!editingEnabled || !user?.username) return
    let cancelled = false
    api
      .getUserOverview(user.username)
      .then((overview) => {
        if (!cancelled) setEntries(overview.entries)
      })
      .catch(() => {
        // Non-critical: the calendar still works without the "logged" indicator/lookup.
      })
    return () => {
      cancelled = true
    }
  }, [editingEnabled, user?.username])

  const entriesByDate = useMemo(() => new Map(entries.map((entry) => [entry.date, entry])), [entries])
  const datesWithEntries = useMemo(
    () => new Set([...entriesByDate].filter(([, entry]) => entry.amount > 0).map(([date]) => date)),
    [entriesByDate],
  )
  const selectedEntry = dateInput ? entriesByDate.get(dateInput) : undefined

  async function handleSaveName() {
    const trimmed = displayNameInput.trim()
    if (!trimmed) {
      setNameError('Display name cannot be empty')
      setNameSaved(false)
      return
    }

    setIsSavingName(true)
    setNameError(null)
    setNameSaved(false)
    try {
      await updateDisplayName(trimmed)
      setNameSaved(true)
    } catch (err) {
      setNameError(err instanceof Error ? err.message : 'Failed to update display name')
    } finally {
      setIsSavingName(false)
    }
  }

  async function handleSaveEntry() {
    setEntrySaved(false)

    if (!dateInput) {
      setEntryError('Pick a date.')
      return
    }
    if (dateInput < CHALLENGE_YEAR_START || dateInput > CHALLENGE_YEAR_END) {
      setEntryError('You can only edit days in 2027.')
      return
    }
    if (dateInput > todayLocalDateString()) {
      setEntryError('You can only edit days that have already happened.')
      return
    }

    const parsedAmount = Number(amountInput)
    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
      setEntryError('Enter a valid, non-negative amount')
      return
    }

    setIsSavingEntry(true)
    setEntryError(null)
    try {
      const saved = await api.putEntry(dateInput, parsedAmount)
      setEntrySaved(true)
      setEntries((prev) => [...prev.filter((entry) => entry.date !== saved.date), saved])
    } catch (err) {
      setEntryError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setIsSavingEntry(false)
    }
  }

  function handleSelectDate(date: string) {
    setDateInput(date)
    setAmountInput(String(entriesByDate.get(date)?.amount ?? ''))
    setEntrySaved(false)
    setEntryError(null)
  }

  return (
    <div className="profile">
      <header className="profile__header">
        <Link to="/pushups" className="profile__back">
          ← Back
        </Link>
        <h1 className="profile__title">Profile</h1>
      </header>

      <section className="profile__section">
        <h2 className="profile__section-title">Account</h2>
        <p className="profile__username">@{user?.username}</p>

        <label className="profile__field" htmlFor="profile-display-name">
          Display name
        </label>
        <input
          id="profile-display-name"
          type="text"
          className="profile__input"
          value={displayNameInput}
          onChange={(e) => {
            setDisplayNameInput(e.target.value)
            setNameSaved(false)
          }}
        />
        <button
          type="button"
          className="profile__submit"
          disabled={isSavingName}
          onClick={() => void handleSaveName()}
        >
          Save display name
        </button>
        {nameError && (
          <p className="profile__error" role="alert">
            {nameError}
          </p>
        )}
        {nameSaved && !nameError && <p className="profile__success">Saved.</p>}
      </section>

      <section className={`profile__section${editingEnabled ? '' : ' profile__section--locked'}`}>
        <h2 className="profile__section-title">Edit a previous day</h2>

        {editingEnabled ? (
          <>
            <span className="profile__field">Date</span>
            <MonthCalendar
              value={dateInput}
              min={CHALLENGE_YEAR_START}
              max={maxEditableDate()}
              navMin={CHALLENGE_YEAR_START}
              navMax={CHALLENGE_YEAR_END}
              datesWithEntries={datesWithEntries}
              onSelect={handleSelectDate}
            />

            {dateInput && (
              <p className="profile__logged-summary">
                {formatDisplayDate(dateInput)}:{' '}
                {selectedEntry && selectedEntry.amount > 0
                  ? `${selectedEntry.amount} pushup${selectedEntry.amount === 1 ? '' : 's'} logged.`
                  : 'No pushups logged yet.'}
              </p>
            )}

            <label className="profile__field" htmlFor="profile-entry-amount">
              Pushups done
            </label>
            <input
              id="profile-entry-amount"
              type="number"
              inputMode="numeric"
              min={0}
              className="profile__input"
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value)
                setEntrySaved(false)
              }}
            />

            <button
              type="button"
              className="profile__submit"
              disabled={isSavingEntry}
              onClick={() => void handleSaveEntry()}
            >
              Submit
            </button>
            {entryError && (
              <p className="profile__error" role="alert">
                {entryError}
              </p>
            )}
            {entrySaved && !entryError && <p className="profile__success">Saved.</p>}
          </>
        ) : (
          <p className="profile__locked-message">
            The 365 Pushups Challenge starts on January 1st, 2027. Come back then to edit a previous day.
          </p>
        )}
      </section>

      {user?.role === 'ADMIN' && (
        <section className="profile__section">
          <h2 className="profile__section-title">Admin</h2>
          <Link to="/pushups/admin/password-reset" className="profile__admin-link">
            Password reset →
          </Link>
        </section>
      )}

      <button type="button" className="profile__logout" onClick={logout}>
        Log out
      </button>
    </div>
  )
}

export default ProfilePage
