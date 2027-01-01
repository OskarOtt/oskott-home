/**
 * Minimal persisted store for the pushups challenge's JWT pair. Lives
 * outside React so both the API client (attaching headers, refreshing on
 * 401) and AuthContext (driving UI state) can share the same source of
 * truth without a circular import between them.
 */

const STORAGE_KEY = 'pushups.auth'

export type StoredUser = {
  username: string
  displayName: string
  role: 'USER' | 'ADMIN'
}

export type AuthTokens = {
  accessToken: string
  refreshToken: string
  user: StoredUser
}

type Listener = (tokens: AuthTokens | null) => void

let current: AuthTokens | null = load()
const listeners = new Set<Listener>()

function load(): AuthTokens | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AuthTokens
    if (!parsed.accessToken || !parsed.refreshToken || !parsed.user) return null
    return parsed
  } catch {
    return null
  }
}

export function getTokens(): AuthTokens | null {
  return current
}

export function setTokens(tokens: AuthTokens) {
  current = tokens
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens))
  listeners.forEach((listener) => listener(current))
}

export function clearTokens() {
  current = null
  localStorage.removeItem(STORAGE_KEY)
  listeners.forEach((listener) => listener(current))
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Decodes the `exp` (seconds since epoch) claim out of a JWT without verifying it. */
export function decodeExpiry(token: string): number | null {
  try {
    const payload = token.split('.')[1]
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    const claims = JSON.parse(json) as { exp?: number }
    return typeof claims.exp === 'number' ? claims.exp * 1000 : null
  } catch {
    return null
  }
}
