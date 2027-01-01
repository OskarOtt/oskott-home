import { clearTokens, decodeExpiry, getTokens, setTokens, type StoredUser } from './tokenStore'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

export type EntryDto = {
  date: string
  target: number
  amount: number
  completed: boolean
}

export type LeaderboardEntryDto = {
  username: string
  displayName: string
  completedToday: boolean
  todayAmount: number
  todayTarget: number
  total: number
}

export type UserOverviewDto = {
  username: string
  displayName: string
  joinedAt: string
  total: number
  entries: EntryDto[]
}

type AuthResponseDto = {
  accessToken: string
  refreshToken: string
}

type MeDto = {
  username: string
  displayName: string
  role: 'USER' | 'ADMIN'
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string }
    return body.message ?? `Request failed (${response.status})`
  } catch {
    return `Request failed (${response.status})`
  }
}

async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; accessToken?: string } = {},
): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.accessToken ? { Authorization: `Bearer ${options.accessToken}` } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

/** Calls /auth/refresh and, on success, persists the rotated token pair. Returns false if the refresh token is no longer valid. */
export async function refreshSession(): Promise<boolean> {
  const tokens = getTokens()
  if (!tokens) return false

  try {
    const response = await request<AuthResponseDto>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken: tokens.refreshToken },
    })
    // Re-fetch the user (rather than reusing the cached copy) so fields added
    // to /me after a session was first established (e.g. role) get picked up
    // without requiring the user to log out and back in.
    const user = await fetchCurrentUser(response.accessToken)
    setTokens({ ...response, user })
    return true
  } catch {
    clearTokens()
    return false
  }
}

/** Authenticated request that transparently retries once via a silent refresh on 401. */
async function authRequest<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const tokens = getTokens()
  if (!tokens) throw new ApiError('Not signed in', 401)

  try {
    return await request<T>(path, { ...options, accessToken: tokens.accessToken })
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) {
      throw error
    }
    const refreshed = await refreshSession()
    if (!refreshed) throw error
    const retried = getTokens()
    if (!retried) throw error
    return request<T>(path, { ...options, accessToken: retried.accessToken })
  }
}

async function fetchCurrentUser(accessToken: string): Promise<StoredUser> {
  const me = await request<MeDto>('/me', { accessToken })
  return { username: me.username, displayName: me.displayName, role: me.role }
}

export async function register(input: {
  username: string
  email: string
  displayName: string
  password: string
}): Promise<void> {
  const response = await request<AuthResponseDto>('/auth/register', { method: 'POST', body: input })
  const user = await fetchCurrentUser(response.accessToken)
  setTokens({ ...response, user })
}

export async function login(input: { email: string; password: string }): Promise<void> {
  const response = await request<AuthResponseDto>('/auth/login', { method: 'POST', body: input })
  const user = await fetchCurrentUser(response.accessToken)
  setTokens({ ...response, user })
}

export function logout() {
  clearTokens()
}

export function accessTokenExpiresAt(): number | null {
  const tokens = getTokens()
  return tokens ? decodeExpiry(tokens.accessToken) : null
}

export function updateDisplayName(displayName: string): Promise<StoredUser> {
  return authRequest<MeDto>('/me', { method: 'PATCH', body: { displayName } }).then((me) => ({
    username: me.username,
    displayName: me.displayName,
    role: me.role,
  }))
}

export function getToday(): Promise<EntryDto> {
  return authRequest<EntryDto>('/pushups/today')
}

export function putEntry(date: string, amount: number): Promise<EntryDto> {
  return authRequest<EntryDto>(`/pushups/entries/${date}`, { method: 'PUT', body: { amount } })
}

export function getLeaderboard(): Promise<LeaderboardEntryDto[]> {
  return authRequest<LeaderboardEntryDto[]>('/pushups/leaderboard')
}

export function getUserOverview(username: string): Promise<UserOverviewDto> {
  return authRequest<UserOverviewDto>(`/pushups/users/${encodeURIComponent(username)}`)
}

export type AdminUserDto = {
  id: number
  username: string
  displayName: string
}

export function getUsers(): Promise<AdminUserDto[]> {
  return authRequest<AdminUserDto[]>('/admin/users')
}

export function generatePasswordResetLink(username: string): Promise<{ resetLink: string }> {
  return authRequest<{ resetLink: string }>(`/admin/users/${encodeURIComponent(username)}/password-reset-links`, {
    method: 'POST',
  })
}

/** Unauthenticated: the user setting a new password via a reset link isn't signed in. */
export function resetPassword(token: string, newPassword: string): Promise<void> {
  return request<void>('/auth/reset-password', { method: 'POST', body: { token, newPassword } })
}
