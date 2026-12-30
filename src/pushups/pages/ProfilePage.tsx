import { useState } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../api'
import { isChallengeStarted, todayLocalDateString } from '../dateUtils'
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

  const editingEnabled = isChallengeStarted()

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
      await api.putEntry(dateInput, parsedAmount)
      setEntrySaved(true)
    } catch (err) {
      setEntryError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setIsSavingEntry(false)
    }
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
            <label className="profile__field" htmlFor="profile-entry-date">
              Date
            </label>
            <input
              id="profile-entry-date"
              type="date"
              className="profile__input"
              min={CHALLENGE_YEAR_START}
              max={maxEditableDate()}
              value={dateInput}
              onChange={(e) => {
                setDateInput(e.target.value)
                setEntrySaved(false)
              }}
            />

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

      <button type="button" className="profile__logout" onClick={logout}>
        Log out
      </button>
    </div>
  )
}

export default ProfilePage
