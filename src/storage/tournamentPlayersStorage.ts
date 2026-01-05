import type { TournamentPlayer } from '../types'

const KEY = 'tournament_players'

export function saveTournamentPlayers(
  players: TournamentPlayer[]
) {
  localStorage.setItem(KEY, JSON.stringify(players))
}

export function loadTournamentPlayers(): TournamentPlayer[] {
  const raw = localStorage.getItem(KEY)
  return raw ? JSON.parse(raw) : []
}

export function clearTournamentPlayers() {
  localStorage.removeItem(KEY)
}
