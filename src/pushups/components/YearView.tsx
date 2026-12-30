import { useMemo } from 'react'
import type { EntryDto } from '../api'
import { formatDisplayDate, toLocalDateString, todayLocalDateString } from '../dateUtils'
import '../../styles/pushups/year-view.css'

type DayCell = {
  dateStr: string
  inYear: boolean
  isFuture: boolean
  hasEntry: boolean
  amount: number
  target: number
  status: 'none' | 'zero' | 'partial' | 'done'
}

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** Converts JS `Date.getDay()` (0=Sunday) to a Monday-first index (0=Monday..6=Sunday). */
function mondayFirstDayIndex(date: Date): number {
  return (date.getDay() + 6) % 7
}

/**
 * Builds a flat, week-major list of day cells covering `year`, padded out to full
 * Monday-to-Sunday weeks. Rendered with CSS grid `grid-auto-flow: column` so each
 * run of 7 consecutive cells becomes one column (week), matching GitHub's layout.
 */
function buildYearCells(year: number, entriesByDate: Map<string, EntryDto>, today: string): DayCell[] {
  const jan1 = new Date(year, 0, 1)
  const dec31 = new Date(year, 11, 31)

  const start = new Date(jan1)
  start.setDate(start.getDate() - mondayFirstDayIndex(jan1))

  const end = new Date(dec31)
  end.setDate(end.getDate() + (6 - mondayFirstDayIndex(dec31)))

  const cells: DayCell[] = []
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = toLocalDateString(d)
    const inYear = d.getFullYear() === year
    const entry = entriesByDate.get(dateStr)
    const hasEntry = entry !== undefined
    const amount = entry?.amount ?? 0
    const target = entry?.target ?? 0
    const status: DayCell['status'] = !hasEntry
      ? 'none'
      : amount === 0
        ? 'zero'
        : amount >= target
          ? 'done'
          : 'partial'
    cells.push({
      dateStr,
      inYear,
      isFuture: dateStr > today,
      hasEntry,
      amount,
      target,
      status,
    })
  }
  return cells
}

type YearViewProps = {
  entries: EntryDto[]
}

function YearView({ entries }: YearViewProps) {
  const year = new Date().getFullYear()
  const today = todayLocalDateString()

  const entriesByDate = useMemo(() => new Map(entries.map((entry) => [entry.date, entry])), [entries])
  const cells = useMemo(() => buildYearCells(year, entriesByDate, today), [year, entriesByDate, today])

  return (
    <section className="year-view">
      <div className="year-view__body">
        <div className="year-view__weekday-labels" aria-hidden="true">
          {WEEKDAY_LABELS.map((label) => (
            <span key={label} className="year-view__weekday-label">
              {label}
            </span>
          ))}
        </div>

        <div className="year-view__grid" role="grid" aria-label={`${year} pushups activity`}>
          {cells.map((cell) => {
            if (!cell.inYear) {
              return <div key={cell.dateStr} className="year-view__cell year-view__cell--padding" aria-hidden="true" />
            }

            const classNames = [
              'year-view__cell',
              `year-view__cell--${cell.status}`,
              cell.isFuture ? 'year-view__cell--future' : '',
            ]
              .filter(Boolean)
              .join(' ')

            const title = `${formatDisplayDate(cell.dateStr)}: ${cell.amount} pushup${cell.amount === 1 ? '' : 's'}`

            return <div key={cell.dateStr} className={classNames} title={title} aria-label={title} role="img" />
          })}
        </div>
      </div>
    </section>
  )
}

export default YearView
