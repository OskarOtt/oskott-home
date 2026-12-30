import { createContext } from 'react'
import type { StoredUser } from './tokenStore'

export type AuthContextValue = {
  user: StoredUser | null
  /** True while the initial silent-refresh-on-load check is in flight. */
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (input: { username: string; email: string; displayName: string; password: string }) => Promise<void>
  logout: () => void
  updateDisplayName: (displayName: string) => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
