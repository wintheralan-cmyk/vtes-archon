import type { Round } from '../types'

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
