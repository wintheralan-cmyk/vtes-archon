import type { Player } from '../types'

const KEY = 'players'

export function loadPlayers(): Player[] {
  const raw = localStorage.getItem('players')
  if (!raw) return []

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

export function savePlayers(players: Player[]) {
  localStorage.setItem(KEY, JSON.stringify(players))
}
