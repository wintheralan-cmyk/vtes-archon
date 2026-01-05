import type { Table } from '../types'
import { seating } from './seating'

export type RoundNumber = 1 | 2 | 3

export function generateTables(
  roundNumber: RoundNumber,
  totalPlayers: number
): Table[] {
  const rounds: 2 | 3 = 3 // hoje o sistema sempre usa 3

  const byPlayers = seating[totalPlayers]
  if (!byPlayers) {
    throw new Error(
      `Seating não encontrado para ${totalPlayers} jogadores`
    )
  }

  const byRounds = byPlayers[rounds]
  if (!byRounds) {
    throw new Error(
      `Seating não encontrado para ${rounds} rodadas`
    )
  }

  const roundSeating = byRounds[roundNumber]
  if (!roundSeating) {
    throw new Error(
      `Seating não encontrado para round ${roundNumber}`
    )
  }

  return roundSeating.map(
    (table: number[], index: number): Table => ({
      id: index + 1,
      size: table.length as 4 | 5,
      results: table.map(tid => ({
        playerId: tid,
        vp: 0,
        gw: false,
        tp: 0,
        rank: 0,
      })),
    })
  )
}
