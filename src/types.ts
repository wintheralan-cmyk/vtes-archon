export type Player = {
  firstName: string
  lastName: string
  city: string
  vekn: number
  selected: boolean
}

export type Tournament = {
  name: string
  date: Date
  organizerName: string
  organizerVekn: number
  city: string
  format: "Standard Constructed" | "National Qualifier" | "National Championship" | "Continental Qualifier" | "Continental Championship" | "Grand Prix" | "Storyline" | "Limited" | "Demo" | "Unsanctioned Tournament"
  rounds: 2 | 3
  hasFinal: boolean
  multiJudge: boolean
  headJudge: Player []
  assistantJudges: Player []
  players: Player[]
}

export type TournamentPlayer = {
  tid: number       // 1..N (TEMPORÁRIO DO TORNEIO)
  name: string
  vekn: number
}

export type TableResult = {
  playerId: number  // tid
  vp: number
  gw: boolean
  tp: number
  rank: number
}

export type Table = {
  id: number
  size: 4 | 5
  results: TableResult[]
}

export type Round = {
  number: 0 | 1 | 2 | 3
  tables: Table[]
  finalists?: number[]
}

export type StandingRow = {
  tid: number
  name: string
  gw: number
  vp: number
  tp: number
  finalVP: number
  playedFinal: boolean  
}

export type ReportRow = {
  tid: number
  name: string
  vekn: number
  gamesPlayed: number
  gamesWon: number
  totalVP: number
  rank: number | null
}
