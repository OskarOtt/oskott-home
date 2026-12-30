import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../useAuth'
import '../../styles/pushups/pushups-auth.css'

function RegisterPage() {
  const { register } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await register({ username, email, displayName, password })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="pushups-auth">
      <h1 className="pushups-auth__title">Join the challenge</h1>
      <p className="pushups-auth__subtitle">Starts January 1st, 2027. One pushup on day one, 365 on Dec 31st.</p>

      <form className="pushups-auth__form" onSubmit={handleSubmit}>
        <label className="pushups-auth__field">
          Username
          <input
            type="text"
            autoComplete="username"
            required
            minLength={3}
            maxLength={50}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>

        <label className="pushups-auth__field">
          Display name
          <input
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </label>

        <label className="pushups-auth__field">
          Email
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <label className="pushups-auth__field">
          Password
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={100}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error && (
          <p className="pushups-auth__error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="pushups-auth__submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="pushups-auth__switch">
        Already have an account? <Link to="/pushups">Sign in</Link>
      </p>
    </div>
  )
}

export default RegisterPage
