import { useEffect, useState } from 'react'
import type { Table } from '../types'
import { 
  loadRound,
  saveRound, 
  loadTournamentPlayers 
} from '../storage'
import { scoreTable } from '../rules/scoring'

type Props = {
  roundNumber: 1 | 2 | 3
}

export default function RoundPage({ roundNumber }: Props) {
  const [tables, setTables] = useState<Table[]>([])
  const [players, setPlayers] = useState<
    { tid: number; name: string }[]
  >([])

  // carrega jogadores do torneio
  useEffect(() => {
    setPlayers(loadTournamentPlayers())
  }, [])

  const nameByTid = new Map(
    players.map(p => [p.tid, p.name])
  )

  // carrega a rodada JÁ EXISTENTE
  useEffect(() => {
    const saved = loadRound(roundNumber)
    if (!saved) return

    setTables(saved.tables)
  }, [roundNumber])

  function updateVP(
    tableId: number,
    playerId: number,
    vp: number
  ) {
    if (vp < 0) {
      alert('VP não pode ser negativo')
      return
    }

    const updatedTables = tables.map(t => {
      if (t.id !== tableId) return t
      if (vp > t.size) return t

      const updatedResults = t.results.map(r =>
        r.playerId === playerId
          ? { ...r, vp }
          : r
      )

      return {
        ...t,
        results: scoreTable(updatedResults, t.size),
      }
    })

    setTables(updatedTables)

    // 🔒 persiste imediatamente
    saveRound({
      number: roundNumber,
      tables: updatedTables,
    })
  }

  return (
    <div>
      <h1>Rodada {roundNumber}</h1>

      {tables.map(table => (
        <div key={table.id}>
          <h3>Mesa {table.id}</h3>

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
                    {nameByTid.get(r.playerId) ??
                      `#${r.playerId}`}
                  </td>
                  <td>
                    <input
                      type="number"
                      step="0.5"
                      value={r.vp}
                      onChange={e =>
                        updateVP(
                          table.id,
                          r.playerId,
                          Number(e.target.value)
                        )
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
      ))}
    </div>
  )
}
