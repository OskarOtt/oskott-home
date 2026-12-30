import { useEffect, useRef, useState, type ReactNode } from 'react'
import * as api from './api'
import { getTokens, subscribe, setTokens, type StoredUser } from './tokenStore'
import { AuthContext, type AuthContextValue } from './authContext'

// Refresh this many ms before the access token's known expiry so a request
// made right before the deadline never has to wait on a synchronous refresh.
const REFRESH_SKEW_MS = 60_000

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StoredUser | null>(() => getTokens()?.user ?? null)
  const [isLoading, setIsLoading] = useState(true)
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => subscribe((tokens) => setUser(tokens?.user ?? null)), [])

  // On mount: if we have a persisted session, silently validate/rotate it so
  // a returning user never has to re-enter credentials.
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      if (getTokens()) {
        await api.refreshSession()
      }
      if (!cancelled) setIsLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // While signed in, proactively refresh shortly before the access token
  // expires so the session keeps sliding forward as long as the tab is open.
  useEffect(() => {
    function scheduleNext() {
      if (refreshTimer.current) clearTimeout(refreshTimer.current)
      if (!user) return

      const expiresAt = api.accessTokenExpiresAt()
      const delay = expiresAt ? Math.max(expiresAt - Date.now() - REFRESH_SKEW_MS, 5_000) : 5 * 60_000

      refreshTimer.current = setTimeout(async () => {
        await api.refreshSession()
        scheduleNext()
      }, delay)
    }

    scheduleNext()
    return () => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current)
    }
  }, [user])

  const value: AuthContextValue = {
    user,
    isLoading,
    async login(email, password) {
      await api.login({ email, password })
    },
    async register(input) {
      await api.register(input)
    },
    logout() {
      api.logout()
    },
    async updateDisplayName(displayName) {
      const updatedUser = await api.updateDisplayName(displayName)
      const tokens = getTokens()
      if (tokens) setTokens({ ...tokens, user: updatedUser })
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
