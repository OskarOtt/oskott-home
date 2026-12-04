import { useEffect } from 'react'
import '../styles/scoreboard.css'
import { useLocalStorage } from '../hooks/useLocalStorage'
import {
  PLACEMENT_GAMES,
  QUIZ_LABEL,
  STORAGE_KEY,
  TEAM_COUNT,
  computeTotals,
  createInitialState,
  type ScoreboardState,
} from '../data/scoreboard'

const PLACE_LABELS = ['1st', '2nd', '3rd']

// Guards against malformed/old data in localStorage.
function normalize(s: ScoreboardState): ScoreboardState {
  const base = createInitialState()
  return {
    names: base.names.map((d, i) => s.names?.[i] ?? d),
    quiz: base.quiz.map((d, i) =>
      typeof s.quiz?.[i] === 'number' ? s.quiz[i] : d,
    ),
    placements: Object.fromEntries(
      PLACEMENT_GAMES.map((g) => [
        g.id,
        g.points.map((_, p) => s.placements?.[g.id]?.[p] ?? null),
      ]),
    ),
  }
}

function Scoreboard() {
  const [raw, setState] = useLocalStorage<ScoreboardState>(
    STORAGE_KEY,
    createInitialState,
  )
  const state = normalize(raw)
  const totals = computeTotals(state)
  const ranking = totals
    .map((total, team) => ({ team, total }))
    .sort((a, b) => b.total - a.total)
  const top = ranking[0].total

  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    const previousTitle = document.title
    document.title = 'Julebord Bouvet!'
    return () => {
      meta.remove()
      document.title = previousTitle
    }
  }, [])

  const setName = (team: number, name: string) =>
    setState({ ...state, names: state.names.map((n, i) => (i === team ? name : n)) })

  const setQuiz = (team: number, value: string) => {
    const num = value === '' ? 0 : Number(value)
    setState({
      ...state,
      quiz: state.quiz.map((q, i) => (i === team ? (Number.isFinite(num) ? num : 0) : q)),
    })
  }

  const setPlacement = (gameId: string, place: number, value: string) => {
    const team = value === '' ? null : Number(value)
    const next = state.placements[gameId].map((t, p) => {
      if (p === place) return team
      // A team can only hold one place per game.
      return team !== null && t === team ? null : t
    })
    setState({ ...state, placements: { ...state.placements, [gameId]: next } })
  }

  const reset = () => {
    if (window.confirm('Reset all scores and team names?')) {
      setState(createInitialState())
    }
  }

  return (
    <div className="scoreboard-page">
      <img
        className="scoreboard__logo"
        src={`${import.meta.env.BASE_URL}Bouvet_Logo_white.png`}
        alt="Bouvet"
      />
      <h1 className="scoreboard__title">Julebord Bouvet!</h1>
    <main className="scoreboard">

      <section className="scoreboard__section">
        <h2>Leaderboard</h2>
        <ol className="scoreboard__ranking">
          {ranking.map(({ team, total }) => (
            <li
              key={team}
              className={`scoreboard__rank${total === top && top > 0 ? ' is-leader' : ''}`}
            >
              <span className="scoreboard__rank-name">{state.names[team]}</span>
              <span className="scoreboard__rank-total">{total}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="scoreboard__section">
        <h2>Teams</h2>
        <div className="scoreboard__teams">
          {state.names.map((name, team) => (
            <input
              key={team}
              className="scoreboard__input"
              value={name}
              aria-label={`Name of team ${team + 1}`}
              onChange={(e) => setName(team, e.target.value)}
            />
          ))}
        </div>
      </section>

      {PLACEMENT_GAMES.map((game) => (
        <section key={game.id} className="scoreboard__section">
          <h2>{game.label}</h2>
          {game.points.map((pts, place) => (
            <label key={place} className="scoreboard__row">
              <span>
                {PLACE_LABELS[place]} ({pts} {pts === 1 ? 'pt' : 'pts'})
              </span>
              <select
                className="scoreboard__input"
                value={state.placements[game.id][place] ?? ''}
                onChange={(e) => setPlacement(game.id, place, e.target.value)}
              >
                <option value="">—</option>
                {Array.from({ length: TEAM_COUNT }, (_, t) => (
                  <option key={t} value={t}>
                    {state.names[t]}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </section>
      ))}

      <section className="scoreboard__section">
        <h2>{QUIZ_LABEL}</h2>
        {state.names.map((name, team) => (
          <label key={team} className="scoreboard__row">
            <span>{name}</span>
            <input
              className="scoreboard__input"
              type="number"
              inputMode="decimal"
              value={state.quiz[team]}
              onChange={(e) => setQuiz(team, e.target.value)}
            />
          </label>
        ))}
      </section>

      <button className="scoreboard__reset" onClick={reset}>
        Reset all
      </button>
    </main>
    </div>
  )
}

export default Scoreboard
