import { seating } from './seating.ts'

type MissingSeating = {
  players: number
  rounds: 2 | 3
  round: 1 | 2 | 3
  reason: string
}

export function validateSeatingCoverage() {
  const missing: MissingSeating[] = []

  const minPlayers = 4
  const maxPlayers = 100

  for (let players = minPlayers; players <= maxPlayers; players++) {
    const config = seating[players]

    if (!config) {
      missing.push({
        players,
        rounds: 2,
        round: 1,
        reason: 'no seating entry for players',
      })
      continue
    }

    for (const rounds of [2, 3] as const) {
      const roundsConfig = config[rounds]

      if (!roundsConfig) {
        missing.push({
          players,
          rounds,
          round: 1,
          reason: 'no config for this number of rounds',
        })
        continue
      }

      for (let round = 1; round <= rounds; round++) {
        const tables = roundsConfig[round as 1 | 2 | 3]

        if (!tables || tables.length === 0) {
          missing.push({
            players,
            rounds,
            round: round as 1 | 2 | 3,
            reason: 'missing or empty tables',
          })
        }
      }
    }
  }

  console.table(missing)
  return missing
}
validateSeatingCoverage()