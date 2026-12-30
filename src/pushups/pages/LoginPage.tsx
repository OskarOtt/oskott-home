import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../useAuth'
import '../../styles/pushups/pushups-auth.css'

function LoginPage() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await login(email, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="pushups-auth">
      <h1 className="pushups-auth__title">365 Pushups Challenge</h1>
      <p className="pushups-auth__subtitle">Starts January 1st, 2027. One pushup on day one, 365 on Dec 31st.</p>

      <form className="pushups-auth__form" onSubmit={handleSubmit}>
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
            autoComplete="current-password"
            required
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
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="pushups-auth__switch">
        No account yet? <Link to="/pushups/register">Register</Link>
      </p>
    </div>
  )
}

export default LoginPage
