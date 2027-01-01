import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as api from '../api'
import '../../styles/pushups/reset-password.css'

function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [succeeded, setSucceeded] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (!token) {
      setError('This reset link is missing its token.')
      return
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    try {
      await api.resetPassword(token, newPassword)
      setSucceeded(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (succeeded) {
    return (
      <div className="reset-password">
        <h1 className="reset-password__title">Password updated</h1>
        <p className="reset-password__success">Your password has been changed. You can now sign in.</p>
        <Link to="/pushups" className="reset-password__switch">
          Go to sign in
        </Link>
      </div>
    )
  }

  return (
    <div className="reset-password">
      <h1 className="reset-password__title">Set a new password</h1>

      {!token && (
        <p className="reset-password__error" role="alert">
          This reset link is missing its token. Ask an admin for a new one.
        </p>
      )}

      <form className="reset-password__form" onSubmit={handleSubmit}>
        <label className="reset-password__field">
          New password
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </label>

        <label className="reset-password__field">
          Confirm new password
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </label>

        {error && (
          <p className="reset-password__error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="reset-password__submit" disabled={isSubmitting || !token}>
          {isSubmitting ? 'Saving…' : 'Set new password'}
        </button>
      </form>
    </div>
  )
}

export default ResetPasswordPage
