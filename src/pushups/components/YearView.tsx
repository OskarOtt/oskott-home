import { useMemo, useState } from 'react'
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
  editable: boolean
  onEdit: (date: string, amount: number) => Promise<void>
}

function YearView({ entries, editable, onEdit }: YearViewProps) {
  const year = new Date().getFullYear()
  const today = todayLocalDateString()

  const entriesByDate = useMemo(() => new Map(entries.map((entry) => [entry.date, entry])), [entries])
  const cells = useMemo(() => buildYearCells(year, entriesByDate, today), [year, entriesByDate, today])

  const [editingDate, setEditingDate] = useState<string | null>(null)
  const [inputValue, setInputValue] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function openEditor(cell: DayCell) {
    if (!editable || !cell.inYear || cell.isFuture) return
    setEditingDate(cell.dateStr)
    setInputValue(String(cell.amount))
    setError(null)
  }

  function closeEditor() {
    setEditingDate(null)
    setError(null)
  }

  async function handleSubmit() {
    if (!editingDate) return
    const parsed = Number(inputValue)
    if (!Number.isFinite(parsed) || parsed < 0) {
      setError('Enter a valid, non-negative amount')
      return
    }

    setIsSaving(true)
    setError(null)
    try {
      await onEdit(editingDate, parsed)
      setEditingDate(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setIsSaving(false)
    }
  }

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

            const interactive = editable && !cell.isFuture
            const classNames = [
              'year-view__cell',
              `year-view__cell--${cell.status}`,
              cell.isFuture ? 'year-view__cell--future' : '',
              interactive ? 'year-view__cell--interactive' : '',
            ]
              .filter(Boolean)
              .join(' ')

            const title = `${formatDisplayDate(cell.dateStr)}: ${cell.amount} pushup${cell.amount === 1 ? '' : 's'}`

            return (
              <button
                key={cell.dateStr}
                type="button"
                className={classNames}
                title={title}
                aria-label={title}
                disabled={!interactive}
                onClick={() => openEditor(cell)}
              />
            )
          })}
        </div>
      </div>

      {editingDate && (
        <div className="year-view__editor">
          <p className="year-view__editor-title">Editing {formatDisplayDate(editingDate)}</p>
          <div className="year-view__editor-row">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              className="year-view__editor-input"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') closeEditor()
              }}
              aria-label={`Pushups done on ${formatDisplayDate(editingDate)}`}
              autoFocus
            />
            <button
              type="button"
              className="year-view__editor-submit"
              disabled={isSaving}
              onClick={() => void handleSubmit()}
            >
              Submit
            </button>
            <button type="button" className="year-view__editor-cancel" disabled={isSaving} onClick={closeEditor}>
              Cancel
            </button>
          </div>
          {error && (
            <p className="year-view__editor-error" role="alert">
              {error}
            </p>
          )}
        </div>
      )}
    </section>
  )
}

export default YearView
