import { useEffect, useState } from 'react'

export function useLocalStorage<T>(key: string, initial: () => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (raw) return JSON.parse(raw) as T
    } catch {
      // fall through to initial value
    }
    return initial()
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // storage unavailable; keep in-memory state only
    }
  }, [key, value])

  return [value, setValue] as const
}
