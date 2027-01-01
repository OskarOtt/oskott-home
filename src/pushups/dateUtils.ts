/** Formats a Date as a local (not UTC) ISO `yyyy-MM-dd` string, matching the backend's `LocalDate`. */
export function toLocalDateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayLocalDateString(): string {
  return toLocalDateString(new Date())
}

/** The challenge's first day. ISO date strings compare correctly lexicographically. */
export const CHALLENGE_START_DATE = '2027-01-01'

/** Whether the challenge has started, i.e. today's local date is on or after {@link CHALLENGE_START_DATE}. */
export function isChallengeStarted(): boolean {
  return todayLocalDateString() >= CHALLENGE_START_DATE
}

export function formatDisplayDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })
}

/** Converts JS `Date.getDay()` (0=Sunday) to a Monday-first index (0=Monday..6=Sunday). */
export function mondayFirstDayIndex(date: Date): number {
  return (date.getDay() + 6) % 7
}
