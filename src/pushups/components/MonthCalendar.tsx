import { useMemo, useState } from 'react'
import { mondayFirstDayIndex, toLocalDateString } from '../dateUtils'
import '../../styles/pushups/month-calendar.css'

const WEEKDAY_LABELS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

type MonthCalendarProps = {
  /** Selected date as an ISO `yyyy-MM-dd` string, or '' if nothing is selected. */
  value: string
  /** Inclusive ISO date bounds; days outside this range cannot be selected. */
  min: string
  max: string
  /**
   * Inclusive ISO bounds for which months can be browsed via the prev/next buttons.
   * Defaults to `min`/`max`, but can be wider so users can browse months that contain
   * no selectable days (e.g. future months before they become editable).
   */
  navMin?: string
  navMax?: string
  /** Dates (ISO strings) that have a logged entry, used to show a dot indicator. */
  datesWithEntries?: Set<string>
  onSelect: (date: string) => void
}

type MonthCell = {
  dateStr: string
  day: number
  inMonth: boolean
  inRange: boolean
  hasEntry: boolean
}

function parseIsoDate(isoDate: string): { year: number; month: number } {
  const [year, month] = isoDate.split('-').map(Number)
  return { year, month: month - 1 }
}

/** Builds a flat list of day cells for `year`/`month`, padded to full Monday-to-Sunday weeks. */
function buildMonthCells(
  year: number,
  month: number,
  min: string,
  max: string,
  datesWithEntries: Set<string>,
): MonthCell[] {
  const first = new Date(year, month, 1)
  const last = new Date(year, month + 1, 0)

  const start = new Date(first)
  start.setDate(start.getDate() - mondayFirstDayIndex(first))

  const end = new Date(last)
  end.setDate(end.getDate() + (6 - mondayFirstDayIndex(last)))

  const cells: MonthCell[] = []
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = toLocalDateString(d)
    cells.push({
      dateStr,
      day: d.getDate(),
      inMonth: d.getMonth() === month,
      inRange: dateStr >= min && dateStr <= max,
      hasEntry: datesWithEntries.has(dateStr),
    })
  }
  return cells
}

function monthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

function MonthCalendar({ value, min, max, navMin, navMax, datesWithEntries, onSelect }: MonthCalendarProps) {
  const navMinParsed = parseIsoDate(navMin ?? min)
  const navMaxParsed = parseIsoDate(navMax ?? max)
  const initial = parseIsoDate(value || max)

  const [viewYear, setViewYear] = useState(initial.year)
  const [viewMonth, setViewMonth] = useState(initial.month)

  const viewIndex = viewYear * 12 + viewMonth
  const minIndex = navMinParsed.year * 12 + navMinParsed.month
  const maxIndex = navMaxParsed.year * 12 + navMaxParsed.month

  const entries = useMemo(() => datesWithEntries ?? new Set<string>(), [datesWithEntries])
  const cells = useMemo(
    () => buildMonthCells(viewYear, viewMonth, min, max, entries),
    [viewYear, viewMonth, min, max, entries],
  )

  function changeMonth(delta: number) {
    const next = new Date(viewYear, viewMonth + delta, 1)
    setViewYear(next.getFullYear())
    setViewMonth(next.getMonth())
  }

  return (
    <div className="month-calendar">
      <div className="month-calendar__header">
        <button
          type="button"
          className="month-calendar__nav"
          disabled={viewIndex <= minIndex}
          onClick={() => changeMonth(-1)}
          aria-label="Previous month"
        >
          ‹
        </button>
        <span className="month-calendar__label">{monthLabel(viewYear, viewMonth)}</span>
        <button
          type="button"
          className="month-calendar__nav"
          disabled={viewIndex >= maxIndex}
          onClick={() => changeMonth(1)}
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      <div className="month-calendar__weekday-labels" aria-hidden="true">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label} className="month-calendar__weekday-label">
            {label}
          </span>
        ))}
      </div>

      <div className="month-calendar__grid" role="grid" aria-label={monthLabel(viewYear, viewMonth)}>
        {cells.map((cell) => {
          const selectable = cell.inMonth && cell.inRange
          const isSelected = cell.dateStr === value

          const classNames = [
            'month-calendar__cell',
            cell.inMonth ? '' : 'month-calendar__cell--outside',
            selectable ? '' : 'month-calendar__cell--disabled',
            isSelected ? 'month-calendar__cell--selected' : '',
            cell.hasEntry ? 'month-calendar__cell--has-entry' : '',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <button
              key={cell.dateStr}
              type="button"
              role="gridcell"
              className={classNames}
              disabled={!selectable}
              aria-selected={isSelected}
              onClick={() => onSelect(cell.dateStr)}
            >
              {cell.day}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default MonthCalendar
