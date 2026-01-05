import { useEffect, useState } from 'react'
import type { Player } from '../types'
import {
  loadPlayers,
  savePlayers,
} from '../storage'
type Props = {
  onChange?: (players: Player[]) => void
}
export default function Players({
  onChange,
}: Props) {
  const [players, setPlayers] = useState<Player[]>([])
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [city, setCity] = useState('')
  const [vekn, setVekn] = useState('')
  // carrega jogadores permanentes
  useEffect(() => {
  const stored = loadPlayers() ?? []
  setPlayers(
    stored.map(p => ({
      ...p,
      selected: p.selected ?? false,
    }))
  )
}, [])
  function persist(updated: Player[]) {
    setPlayers(updated)
    savePlayers(updated)
    onChange?.(updated)
  }
  function addPlayer() {
    if (!firstName.trim()) {
      alert('Informe o nome')
      return
    }
    const veknNumber = Number(vekn)
    if (
      vekn &&
      players.some(p => p.vekn === veknNumber)
    ) {
      alert('VEKN já cadastrado')
      return
    }
    const newPlayer: Player = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      city: city.trim(),
      vekn: veknNumber,
      selected: false,
    }
    persist([...players, newPlayer])
    setFirstName('')
    setLastName('')
    setCity('')
    setVekn('')
  }
  function toggleSelected(vekn: number) {
    persist(
      players.map(p =>
        p.vekn === vekn
          ? { ...p, selected: !p.selected }
          : p
      )
    )
  }
  function removePlayer(vekn: number) {
    if (!confirm('Excluir jogador?')) return
    persist(players.filter(p => p.vekn !== vekn))
  }
  return (
    <div>
      <h1>Jogadores</h1>
      <h3>Novo jogador</h3>
      <div className="form-inline">
      <input
        placeholder="Nome"
        value={firstName}
        onChange={e => setFirstName(e.target.value)}
      />
      <input
        placeholder="Sobrenome"
        value={lastName}
        onChange={e => setLastName(e.target.value)}
      />
      <input
        placeholder="Cidade"
        value={city}
        onChange={e => setCity(e.target.value)}
      />
      <input
        placeholder="VEKN"
        value={vekn}
        onChange={e => setVekn(e.target.value)}
      />
      <button onClick={addPlayer}>
        Adicionar
      </button>
      </div>
      <hr />
      <h3>Lista de jogadores</h3>
      {players.length === 0 ? (
        <p>Nenhum jogador cadastrado.</p>
      ) : (
        <table className="table table-players">
          <thead>
            <tr>
              <th>Usar</th>
              <th>Nome</th>
              <th>Sobrenome</th>
              <th>Cidade</th>
              <th>VEKN</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {players.map(p => (
              <tr key={p.vekn}>
                <td>
                  <input
                    type="checkbox"
                    checked={p.selected}
                    onChange={() =>
                      toggleSelected(p.vekn)
                    }
                  />
                </td>
                <td>{p.firstName}</td>
                <td>{p.lastName}</td>
                <td>{p.city}</td>
                <td>{p.vekn || '-'}</td>
                <td>
                  <button
                    onClick={() =>
                      removePlayer(p.vekn)
                    }
                  >
                    ❌
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}