import { useEffect, useMemo, useState } from 'react'
import type {
  StandingRow,
  Table,
  TournamentPlayer,
} from '../types'
import { 
  loadTournamentPlayers,
  loadRound 
} from '../storage'

export function calculateStandings(
  tables: Table[],
  players: TournamentPlayer[]
): StandingRow[] {
  const map = new Map<number, StandingRow>()

  // inicializa jogadores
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

  // soma resultados
  for (const table of tables) {
  const isFinal = (table as any).__isFinal === true

  for (const r of table.results) {
    const row = map.get(r.playerId)
    if (!row) continue

    if (isFinal) {
      // FINAL
      row.finalVP = r.vp
      row.tp += r.tp
      row.playedFinal = true
      // ❌ NÃO somar GW da final
    } else {
      // PRELIMINARES
      row.gw += r.gw ? 1 : 0
      row.vp += r.vp
      row.tp += r.tp
    }
  }
}

  const rows = [...map.values()]

// 1️⃣ ordenação preliminar (sempre)
rows.sort((a, b) => {
  if (b.gw !== a.gw) return b.gw - a.gw
  if (b.vp !== a.vp) return b.vp - a.vp
  if (b.tp !== a.tp) return b.tp - a.tp
  return 0
})

// 2️⃣ houve final?
const finalists = rows.filter(r => r.playedFinal)
if (finalists.length === 0) {
  return rows
}

// 3️⃣ lógica da final
const maxFinalVP = Math.max(
  ...finalists.map(f => f.finalVP)
)

return rows.sort((a, b) => {
  const aChampion =
    a.playedFinal && a.finalVP === maxFinalVP
  const bChampion =
    b.playedFinal && b.finalVP === maxFinalVP

  // campeão sempre primeiro
  if (aChampion !== bChampion) {
    return aChampion ? -1 : 1
  }

  // outros finalistas vêm antes dos não-finalistas
  if (a.playedFinal !== b.playedFinal) {
    return a.playedFinal ? -1 : 1
  }

  // mantém ordem preliminar
  if (b.gw !== a.gw) return b.gw - a.gw
  if (b.vp !== a.vp) return b.vp - a.vp
  if (b.tp !== a.tp) return b.tp - a.tp
  return 0
})

}

export function getRank(
  standings: StandingRow[],
  index: number
): number {
  const s = standings[index]

  const finalists = standings.filter(r => r.playedFinal)

  // ainda não houve final
  if (finalists.length === 0) {
    return index + 1
  }

   // campeão = primeiro finalista com maxFinalVP
  const maxFinalVP = Math.max(
    ...finalists.map(f => f.finalVP)
  )
   const champion = finalists.find(
    f => f.finalVP === maxFinalVP
  )

  if (s === champion) {
    return 1
  }

  // todos os outros que jogaram a final
  if (s.playedFinal) {
    return 2
  }

  // quem não jogou a final mantém ranking original
  return index + 1
}


function loadAllTables(): Table[] {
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

export default function Standings() {
  const [players, setPlayers] =
    useState<TournamentPlayer[]>([])
  const [tables, setTables] = useState<Table[]>([])

  useEffect(() => {
    setPlayers(loadTournamentPlayers())
    setTables(loadAllTables())
  }, [])

  const standings = useMemo(
    () => calculateStandings(tables, players),
    [tables, players]
  )
  
  return (
    <div>
      <h1>Classificação</h1>

      <div className="panel">
  <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>Jogador</th>
            <th>Prelim GW</th>
            <th>Prelim VP</th>
            <th>Final VP</th>
            <th>TP</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((s, index) => (
            <tr key={s.tid}>
              <td>{getRank(standings, index)}</td>
              <td>{s.name}</td>
              <td>{s.gw}</td>
              <td>{s.vp}</td>
              <td>{s.finalVP || ''}</td>
              <td>{s.tp}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div></div>
  )
}
