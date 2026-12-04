export const TEAM_COUNT = 6

export const STORAGE_KEY = 'scoreboard:v1'

export interface PlacementGame {
  id: string
  label: string
  // Points awarded for 1st, 2nd, 3rd place (shorter array = fewer paid places).
  points: number[]
}

export const PLACEMENT_GAMES: PlacementGame[] = [
  { id: 'music', label: 'Music quiz', points: [10, 6, 3] },
  { id: 'oreo', label: 'Oreo cookie game', points: [3, 2, 1] },
  { id: 'nintendo', label: 'Nintendo games', points: [1] },
]

export const QUIZ_LABEL = 'Small quiz sheet'

export interface ScoreboardState {
  names: string[]
  // placements[gameId][place index] = team index, or null when unassigned
  placements: Record<string, (number | null)[]>
  quiz: number[]
}

export function createInitialState(): ScoreboardState {
  return {
    names: Array.from({ length: TEAM_COUNT }, (_, i) => `Table ${i + 1}`),
    placements: Object.fromEntries(
      PLACEMENT_GAMES.map((g) => [g.id, g.points.map(() => null)]),
    ),
    quiz: Array.from({ length: TEAM_COUNT }, () => 0),
  }
}

export function computeTotals(state: ScoreboardState): number[] {
  const totals = state.quiz.map((q) => (Number.isFinite(q) ? q : 0))
  for (const game of PLACEMENT_GAMES) {
    game.points.forEach((pts, place) => {
      const team = state.placements[game.id]?.[place]
      if (typeof team === 'number' && team >= 0 && team < TEAM_COUNT) {
        totals[team] += pts
      }
    })
  }
  return totals
}
