import { useEffect, useState } from 'react'
import type { Table, TableResult } from '../types'
import { 
  loadRound,
  saveRound,
  loadTournamentPlayers 
} from '../storage'
import { scoreTable } from '../rules/scoring'

type StandingRow = {
  tid: number
  name: string
  gw: number
  vp: number
  tp: number
}

const FINAL_ROUND = 0

/* ===============================
   HELPERS
=============================== */
function move<T>(list: T[], from: number, to: number) {
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

/* ===============================
   COMPONENT
=============================== */
export default function Final() {
  const [standings, setStandings] = useState<StandingRow[]>([])
  const [candidates, setCandidates] = useState<StandingRow[]>([])
  const [finalists, setFinalists] = useState<StandingRow[] | null>(null)
  const [table, setTable] = useState<Table | null>(null)

  /* ===============================
     LOAD FINAL (ROUND 0)
  =============================== */
  useEffect(() => {
    const saved = loadRound(FINAL_ROUND)
    if (!saved) return

    const players = loadTournamentPlayers()
    const nameByTid = new Map(players.map(p => [p.tid, p.name]))

    const t = saved.tables[0]
    setTable(t)

    const restoredFinalists = t.results
      .sort((a, b) => a.rank - b.rank)
      .map(r => ({
        tid: r.playerId,
        name: nameByTid.get(r.playerId) ?? `#${r.playerId}`,
        gw: r.gw ? 1 : 0,
        vp: r.vp,
        tp: r.tp,
      }))

    setFinalists(restoredFinalists)
  }, [])

  /* ===============================
     CALCULA STANDINGS + CANDIDATOS
  =============================== */
  useEffect(() => {
    const players = loadTournamentPlayers()
    const map = new Map<number, StandingRow>()

    players.forEach(p => {
      map.set(p.tid, {
        tid: p.tid,
        name: p.name,
        gw: 0,
        vp: 0,
        tp: 0,
      })
    })

    ;[1, 2, 3].forEach(rn => {
      const round = loadRound(rn)
      if (!round) return

      round.tables.forEach(t =>
        t.results.forEach(r => {
          const row = map.get(r.playerId)
          if (!row) return
          row.vp += r.vp
          row.tp += r.tp
          if (r.gw) row.gw += 1
        })
      )
    })

    const sorted = [...map.values()].sort(
      (a, b) => b.gw - a.gw || b.vp - a.vp || b.tp - a.tp
    )

    setStandings(sorted)

    const fifth = sorted[4]
    if (!fifth) return

    const cut = sorted.filter(s =>
      s.gw > fifth.gw ||
      (s.gw === fifth.gw && s.vp > fifth.vp) ||
      (s.gw === fifth.gw && s.vp === fifth.vp && s.tp >= fifth.tp)
    )

    setCandidates(cut)
  }, [])

  /* ===============================
     CONFIRM FINALISTS
  =============================== */
  function confirmFinalists() {
    const selected = candidates.slice(0, 5)
    setFinalists(selected)

    saveRound({
      number: FINAL_ROUND,
      tables: [],
      finalists: selected.map(p => p.tid),
    })
  }

  /* ===============================
     CONFIRM ORDER
  =============================== */
  function confirmOrder() {
    if (!finalists) return

    const results: TableResult[] = finalists.map((p, i) => ({
      playerId: p.tid,
      vp: 0,
      gw: false,
      tp: 0,
      rank: i + 1,
    }))

    const t: Table = { id: 1, size: 5, results }
    setTable(t)

    saveRound({
      number: FINAL_ROUND,
      tables: [t],
      finalists: finalists.map(f => f.tid)
    })
  }

  /* ===============================
     UPDATE VP
  =============================== */
  function updateVP(playerId: number, vp: number) {
  if (!table) return

  // 1️⃣ guarda o rank original de cada jogador
  const rankByPlayer = new Map(
    table.results.map(r => [r.playerId, r.rank])
  )

  // 2️⃣ atualiza VP
  const updated = table.results.map(r =>
    r.playerId === playerId ? { ...r, vp } : r
  )

  // 3️⃣ calcula score (isso bagunça tudo internamente)
  const scored = scoreTable(updated, 5)

  // 4️⃣ RESTAURA o rank fixo da mesa
  const fixed = scored.map(r => ({
    ...r,
    rank: rankByPlayer.get(r.playerId)!,
  }))

  // 5️⃣ RESTAURA a ordem fixa da final
  fixed.sort((a, b) => a.rank - b.rank)

  const next = { ...table, results: fixed }

  setTable(next)
  saveRound({ number: FINAL_ROUND, tables: [next] })
}

  /* ===============================
     RENDER
  =============================== */
  return (
    <div className="final-container">
      <h1>Final</h1>

      {/* FASE 1 */}
      <div className="panel"></div>
      <h2>Seleção dos Finalistas</h2>
      {candidates.map((p, i) => (
        <div key={p.tid} style={{ display: 'flex', gap: 8 }}>
          <span>{i + 1}. {p.name}</span>
          {!finalists && (
            <>
              <button disabled={i === 0}
                onClick={() => setCandidates(move(candidates, i, i - 1))}>↑</button>
              <button disabled={i === candidates.length - 1}
                onClick={() => setCandidates(move(candidates, i, i + 1))}>↓</button>
            </>
          )}
        </div>
      ))}
      {!finalists && (
        <button onClick={confirmFinalists}>Confirmar 5 finalistas</button>
      )}

      {/* FASE 2 */}
      {finalists && (
        <div className="panel">
          <h2>Ordem da Mesa</h2>
          {finalists.map((p, i) => (
            <div key={p.tid} style={{ display: 'flex', gap: 12 }}>
              <strong>{i + 1}</strong> {p.name}
              {!table && (
                <>
                  <button disabled={i === 0}
                    onClick={() => setFinalists(move(finalists, i, i - 1))}>↑</button>
                  <button disabled={i === finalists.length - 1}
                    onClick={() => setFinalists(move(finalists, i, i + 1))}>↓</button>
                </>
                
              )}
            </div>
          ))}
          {!table && (
            <button onClick={confirmOrder}>Confirmar ordem</button>
          )}
        </div>
      )}

      {/* FASE 3 */}
      {table && (
        <div className="panel">
          <h2>Mesa Final</h2>
          <table className="table table-round">
            <thead>
              <tr>
                <th>Jogador</th>
                <th>VP</th>
                <th>GW</th>
                <th>TP</th>
              </tr>
            </thead>
            <tbody>
              {table.results.map(r => (
                <tr key={r.playerId}>
                  <td>
                    {finalists?.find(f => f.tid === r.playerId)?.name}
                  </td>
                  <td>
                    <input
                      type="number"
                      step="0.5"
                      value={r.vp}
                      onChange={e =>
                        updateVP(r.playerId, Number(e.target.value))
                      }
                    />
                  </td>
                  <td>{r.gw ? '✔' : ''}</td>
                  <td>{r.tp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
