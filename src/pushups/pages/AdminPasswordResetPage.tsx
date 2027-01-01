import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../api'
import type { AdminUserDto } from '../api'
import '../../styles/pushups/admin-password-reset.css'

function AdminPasswordResetPage() {
  const [users, setUsers] = useState<AdminUserDto[]>([])
  const [selectedUsername, setSelectedUsername] = useState('')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generateError, setGenerateError] = useState<string | null>(null)
  const [resetLink, setResetLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let cancelled = false
    api
      .getUsers()
      .then((result) => {
        if (cancelled) return
        setUsers(result)
        setSelectedUsername((current) => current || result[0]?.username || '')
      })
      .catch((err: unknown) => {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : 'Failed to load users')
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function handleGenerate() {
    if (!selectedUsername) return

    setIsGenerating(true)
    setGenerateError(null)
    setResetLink(null)
    setCopied(false)
    try {
      const { resetLink: link } = await api.generatePasswordResetLink(selectedUsername)
      setResetLink(link)
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : 'Failed to generate reset link')
    } finally {
      setIsGenerating(false)
    }
  }

  async function handleCopy() {
    if (!resetLink) return
    try {
      await navigator.clipboard.writeText(resetLink)
      setCopied(true)
    } catch {
      // Clipboard access can fail (e.g. insecure context); the link is still selectable/copyable manually.
    }
  }

  return (
    <div className="admin-password-reset">
      <Link to="/pushups/profile" className="admin-password-reset__back">
        ← Back to profile
      </Link>
      <h1 className="admin-password-reset__title">Password reset</h1>
      <p className="admin-password-reset__description">
        Pick a user and generate a one-time link they can use to set a new password. Links are valid for 1 hour.
      </p>

      {loadError && (
        <p className="admin-password-reset__error" role="alert">
          {loadError}
        </p>
      )}

      {!loadError && (
        <>
          <label className="admin-password-reset__field" htmlFor="admin-password-reset-user">
            User
          </label>
          <select
            id="admin-password-reset-user"
            className="admin-password-reset__select"
            value={selectedUsername}
            onChange={(e) => {
              setSelectedUsername(e.target.value)
              setResetLink(null)
              setGenerateError(null)
            }}
          >
            {users.map((user) => (
              <option key={user.username} value={user.username}>
                {user.displayName} (@{user.username})
              </option>
            ))}
          </select>

          <button
            type="button"
            className="admin-password-reset__submit"
            disabled={isGenerating || !selectedUsername}
            onClick={() => void handleGenerate()}
          >
            {isGenerating ? 'Generating…' : 'Generate reset link'}
          </button>

          {generateError && (
            <p className="admin-password-reset__error" role="alert">
              {generateError}
            </p>
          )}

          {resetLink && (
            <div className="admin-password-reset__result">
              <input type="text" className="admin-password-reset__link" value={resetLink} readOnly />
              <button type="button" className="admin-password-reset__copy" onClick={() => void handleCopy()}>
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default AdminPasswordResetPage
