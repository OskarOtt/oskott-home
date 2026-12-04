export const TEAM_COUNT = 6

export const STORAGE_KEY = 'scoreboard:v1'

export interface PlacementGame {
  id: string
  label: string
  // Points awarded for 1st, 2nd, 3rd place (shorter array = fewer paid places).
  points: number[]
}

export const PLACEMENT_GAMES: PlacementGame[] = [
  { id: 'music', label: 'Music quiz', points: [8, 4, 2] },
  { id: 'oreo', label: 'Oreo cookie game', points: [3, 2, 1] },
  { id: 'beer', label: 'Beer can game', points: [3, 2, 1] },
  { id: 'quiz', label: 'Small quiz sheet', points: [3, 2, 1] },
  { id: 'kahoot', label: 'Kahoot', points: [3, 2, 1] },
]

export const NINTENDO_LABEL = 'Nintendo games'
export const NINTENDO_POINTS = 1

export interface ScoreboardState {
  names: string[]
  // placements[gameId][place index] = team index, or null when unassigned
  placements: Record<string, (number | null)[]>
  // nintendo[team] = true if someone from the table participated
  nintendo: boolean[]
}

export function createInitialState(): ScoreboardState {
  return {
    names: Array.from({ length: TEAM_COUNT }, (_, i) => `Table ${i + 1}`),
    placements: Object.fromEntries(
      PLACEMENT_GAMES.map((g) => [g.id, g.points.map(() => null)]),
    ),
    nintendo: Array.from({ length: TEAM_COUNT }, () => false),
  }
}

export function computeTotals(state: ScoreboardState): number[] {
  const totals = Array.from({ length: TEAM_COUNT }, (_, t) =>
    state.nintendo[t] === true ? NINTENDO_POINTS : 0,
  )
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
