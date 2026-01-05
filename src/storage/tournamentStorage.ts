import type { Tournament } from '../types'

const KEY = 'vtes-tournament'

export function saveTournament(tournament: Tournament) {
  localStorage.setItem(KEY, JSON.stringify(tournament))
}

export function loadTournament(): Tournament | null {
  const raw = localStorage.getItem(KEY)
  return raw ? JSON.parse(raw) : null
}

export function clearTournament() {
  localStorage.removeItem(KEY)
}
