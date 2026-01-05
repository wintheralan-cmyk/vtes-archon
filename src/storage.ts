import type { 
    Player,
    Round,
    Tournament,
    TournamentPlayer
} from './types'

//player storage
export function loadPlayers(): Player[] {
  const raw = localStorage.getItem('players')
  if (!raw) return []

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
     return parsed.map(player => ({
      ...player,
      vekn: typeof player.vekn === 'string' ? Number(player.vekn) : player.vekn
    }))
  } catch {
    return []
  }
}

export function savePlayers(players: Player[]) {
  localStorage.setItem('players', JSON.stringify(players))
}

//tournament storage
export function saveTournament(tournament: Tournament) {
  localStorage.setItem('tournament', JSON.stringify(tournament))
}

export function loadTournament(): Tournament | null {
  const raw = localStorage.getItem('tournament')
  return raw ? JSON.parse(raw) : null
}

export function clearTournament() {
  localStorage.removeItem('tournament')
}

//tournament players storage
export function saveTournamentPlayers(
  players: TournamentPlayer[]
) {
  localStorage.setItem('tournament_players', JSON.stringify(players))
}

export function loadTournamentPlayers(): TournamentPlayer[] {
  const raw = localStorage.getItem('tournament_players')
  return raw ? JSON.parse(raw) : []
}

export function clearTournamentPlayers() {
  localStorage.removeItem('tournament_players')
}

//round storage
const PREFIX = 'vtes_round_'

export function saveRound(round: Round) {
  localStorage.setItem(
    `${PREFIX}${round.number}`,
    JSON.stringify(round)
  )
}

export function loadRound(
  number: number
): Round | null {
  const data = localStorage.getItem(
    `${PREFIX}${number}`
  )
  return data ? JSON.parse(data) : null
}

