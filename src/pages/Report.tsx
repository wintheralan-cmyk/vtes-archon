import { useEffect, useMemo, useState } from 'react'
import type {
  StandingRow,
  Table,
  TournamentPlayer,
  ReportRow
} from '../types'
import {
  loadTournament,
  loadTournamentPlayers,
  loadRound 
} from '../storage'
import { exportVeknReport } from '../rules/exportReport'

/* ======================================================
   STANDINGS (base para ordenação final)
   ====================================================== */

function calculateStandings(
  tables: Table[],
  players: TournamentPlayer[]
): StandingRow[] {
  const map = new Map<number, StandingRow>()

  for (const p of players) {
    map.set(p.tid, {
      tid: p.tid,
      name: p.name,
      gw: 0,
      vp: 0,
      finalVP: 0,
      tp: 0,
      playedFinal: false,
    })
  }

  for (const table of tables) {
    const isFinal = (table as any).__isFinal === true

    for (const r of table.results) {
      const row = map.get(r.playerId)
      if (!row) continue

      if (isFinal) {
        row.finalVP = r.vp
        row.tp += r.tp
        row.playedFinal = true
      } else {
        row.gw += r.gw ? 1 : 0
        row.vp += r.vp
        row.tp += r.tp
      }
    }
  }

  return [...map.values()].sort((a, b) => {
    if (b.finalVP !== a.finalVP) return b.finalVP - a.finalVP
    if (b.gw !== a.gw) return b.gw - a.gw
    if (b.vp !== a.vp) return b.vp - a.vp
    if (b.tp !== a.tp) return b.tp - a.tp
    return 0
  })
}

/* ======================================================
   REPORT
   ====================================================== */

export function calculateReport(
  tables: Table[],
  players: TournamentPlayer[]
): ReportRow[] {

  const standings = calculateStandings(tables, players)
  const map = new Map<number, ReportRow>()

  for (const p of players) {
    map.set(p.tid, {
      tid: p.tid,
      name: p.name,
      vekn: p.vekn,
      gamesPlayed: 0,
      gamesWon: 0,
      totalVP: 0,
      rank: 0,
    })
  }

  for (const table of tables) {
    for (const r of table.results) {
      const row = map.get(r.playerId)
      if (!row) continue

      row.gamesPlayed += 1
      row.totalVP += r.vp
      if (r.gw) row.gamesWon += 1
    }
  }

  standings.forEach((s, index) => {
  const row = map.get(s.tid)
  if (!row) return

  if (index === 0) {
    row.rank = 1
  } else if (index < 5) {
    row.rank = 2
  } else {
    row.rank = null
  }
})


  return [...map.values()].sort((a, b) => {
  if (a.rank === null && b.rank === null) return 0
  if (a.rank === null) return 1
  if (b.rank === null) return -1
  return a.rank - b.rank
})

}

/* ======================================================
   LOAD TABLES
   ====================================================== */

export function loadAllTables(): Table[] {
  const tables: Table[] = []

  for (const n of [1, 2, 3] as const) {
    const r = loadRound(n)
    if (r) tables.push(...r.tables)
  }

  const final = loadRound(0)
  if (final) {
    final.tables.forEach(t => {
      ;(t as any).__isFinal = true
    })
    tables.push(...final.tables)
  }

  return tables
}

/* ======================================================
   COMPONENT
   ====================================================== */

export default function Report() {
  const [players, setPlayers] = useState<TournamentPlayer[]>([])
  const [tables, setTables] = useState<Table[]>([])
  const tournament = loadTournament()
  const tournamentPlayers = loadTournamentPlayers()


  useEffect(() => {
    setPlayers(loadTournamentPlayers())
    setTables(loadAllTables())
  }, [])

  const report = useMemo(
    () => calculateReport(tables, players),
    [tables, players]
  )

  return (
  <div>
    <div className="report-header">
      <h1>V:EKN Report</h1>

      <button
        onClick={() => {
          if (!tournament) {
            alert('Torneio não encontrado')
            return
          }
        
          exportVeknReport(
            tournament,
            tournamentPlayers,
            report
          )
        }}
      >
        Gerar Relatório
      </button>
    </div>

    <div className="panel">
      <table className="table table-report">
      <thead>
        <tr>
          <th>Player Num</th>
          <th>V:EKN Num</th>
          <th>Name</th>
          <th>Games Played</th>
          <th>Games Won</th>
          <th>Total VPs</th>
          <th>Rank</th>
        </tr>
      </thead>
      <tbody>
        {report.map(row => (
          <tr key={row.tid}>
            <td>{row.tid}</td>
            <td>{row.vekn}</td>
            <td>{row.name}</td>
            <td>{row.gamesPlayed}</td>
            <td>{row.gamesWon}</td>
            <td>{row.totalVP}</td>
            <td>{row.rank ?? ''}</td>
          </tr>
        ))}
      </tbody>
    </table> </div>
  </div>
)

}
