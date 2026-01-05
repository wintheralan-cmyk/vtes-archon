import { useEffect, useState } from 'react'
import type {
  Tournament,
  TournamentPlayer,
  Player,
} from '../types'
import { 
  loadPlayers,
  saveTournamentPlayers,
  saveRound,
  loadRound 
} from '../storage'
import { generateTables } from '../rules/generateTables'

const TOURNAMENT_KEY = 'tournament'

export default function TournamentInfo() {
  const [tournament, setTournament] =
    useState<Tournament | null>(null)

  const [name, setName] = useState('')
  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10)
  )
  const [organizerName, setOrganizerName] = useState('')
  const [organizerVekn, setOrganizerVekn] = useState('')
  const [city, setCity] = useState('')
  const [format, setFormat] = useState<Tournament['format']>('Standard Constructed')
  const [rounds, setRounds] = useState<2 | 3>(3)
  const [hasFinal, setHasFinal] = useState(true)
  const [multiJudge, setMultiJudge] = useState(false)
  const [headJudge, setHeadJudge] = useState<Player[]>([])
  const [assistantJudges, setAssistantJudges] = useState<Player[]>([])
  const [playerCount, setPlayerCount] = useState(0)

  useEffect(() => {
    const raw = localStorage.getItem(TOURNAMENT_KEY)
    if (raw) {
      const t: Tournament = JSON.parse(raw)
      setTournament(t)
      setName(t.name)
      setDate(typeof t.date === 'string' ? t.date : new Date(t.date).toISOString().slice(0, 10))
      setOrganizerName(t.organizerName)
      setOrganizerVekn(t.organizerVekn.toString())
      setCity(t.city)
      setFormat(t.format)
      setRounds(t.rounds)
      setHasFinal(t.hasFinal)
      setMultiJudge(t.multiJudge)
      setHeadJudge(t.headJudge)
      setAssistantJudges(t.assistantJudges)
    }

    const players = loadPlayers()
    setPlayerCount(players.filter(p => p.selected).length)
  }, [])

  function shuffle<T>(array: T[]): T[] {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
  function initializeRounds(
  totalRounds: 2 | 3,
  playersCount: number
) {
  for (let round = 1; round <= totalRounds; round++) {
    const roundNumber = round as 1 | 2 | 3

    const tables = generateTables(
      roundNumber,
      playersCount
    )

    saveRound({
      number: roundNumber,
      tables,
    })
  }
}

function clearRounds() {
  ;[1, 2, 3, 0].forEach(r =>
    localStorage.removeItem(`round-${r}`)
  )
}

function createTournament() {
  if (!name) {
    alert('Informe o nome do torneio')
    return
  }

  if (!organizerName) {
    alert('Informe o nome do organizador')
    return
  }

  if (!organizerVekn) {
    alert('Informe o VEKN do organizador')
    return
  }

  if (!city) {
    alert('Informe a cidade do torneio')
    return
  }

  const selected = loadPlayers().filter(
    p => p.selected
  )

  if (selected.length === 0) {
    alert('Nenhum jogador selecionado')
    return
  }

  // 🔀 embaralha para evitar viés
  const shuffled = shuffle(selected)

  // IDs temporárias 1..N
  const tournamentPlayers: TournamentPlayer[] =
    shuffled.map((p, index) => ({
      tid: index + 1,
      name: p.firstName,
      vekn: p.vekn,
    }))

    clearRounds()
  saveTournamentPlayers(tournamentPlayers)

  const data: Tournament = {
    name,
    date: new Date(date),
    organizerName,
    organizerVekn: Number(organizerVekn),
    city,
    format,
    rounds,
    hasFinal,
    multiJudge,
    headJudge,
    assistantJudges,
    players: selected,
  }

  localStorage.setItem(
    TOURNAMENT_KEY,
    JSON.stringify(data)
  )

initializeRounds(
  rounds,
  tournamentPlayers.length
)
  setTournament(data)
}

function resetTournament() {
  const keys = [
    'tournament',
    'tournament_players',
    'vtes_round_0',
    'vtes_round_1',
    'vtes_round_2',
    'vtes_round_3',
  ]

  keys.forEach(key => {
    localStorage.removeItem(key)
  })
}

  return (
    <div>
      <h1>Torneio</h1>
      {tournament ? (
        <>
          <p><b>Nome:</b> {tournament.name}</p>
          <p><b>Data:</b> {new Date(tournament.date).toLocaleDateString('pt-BR')}</p>
          <p><b>Organizador:</b> {tournament.organizerName} <b>VEKN:</b> {tournament.organizerVekn}</p>
          <p><b>Cidade:</b> {tournament.city}</p>
          <p><b>Formato:</b> {tournament.format}</p>
          <p><b>Rodadas:</b> {tournament.rounds} | <b>Final:</b> {tournament.hasFinal ? 'Sim' : 'Não'}</p>
          <p><b>Múltiplos Juízes:</b> {tournament.multiJudge ? 'Sim' : 'Não'}</p>
          <p>
            <b>Juiz Principal:</b>{' '}
            {tournament.headJudge.map(j => `${j.firstName} ${j.lastName}`).join(', ') || 'Nenhum'}
          </p>
          <p>
            <b>Juízes Assistentes:</b>{' '}
            {tournament.assistantJudges.map(j => `${j.firstName} ${j.lastName}`).join(', ') || 'Nenhum'}
          </p>
          <p><b>Jogadores:</b> {playerCount}</p>
          <button
  className="danger"
  onClick={() => {
    resetTournament()
    setTournament(null)
  }}
>
  Resetar torneio
</button>
        </>
      ) : (
        <>
          <div style={{ marginBottom: '10px' }}>
            <label>
              Nome do torneio:{' '}
              <input
                placeholder="Nome do torneio"
                value={name}
                onChange={e => setName(e.target.value)}
                style={{ width: '100%', maxWidth: '400px' }}
              />
            </label>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label>
              Data:{' '}
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </label>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label>
              Organizador:{' '}
              <input
                placeholder="Nome do Organizador"
                value={organizerName}
                onChange={e => setOrganizerName(e.target.value)}
                style={{ marginRight: '10px' }}
              />
              <input
                placeholder="VEKN do Organizador"
                type="number"
                value={organizerVekn}
                onChange={e => setOrganizerVekn(e.target.value)}
              />
            </label>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label>
              Cidade:{' '}
              <input
                placeholder="Cidade"
                value={city}
                onChange={e => setCity(e.target.value)}
                style={{ width: '100%', maxWidth: '400px' }}
              />
            </label>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label>
              Formato:{' '}
              <select
                value={format}
                onChange={e => setFormat(e.target.value as Tournament['format'])}
              >
                <option value="Standard Constructed">Standard Constructed</option>
                <option value="National Qualifier">National Qualifier</option>
                <option value="National Championship">National Championship</option>
                <option value="Continental Qualifier">Continental Qualifier</option>
                <option value="Continental Championship">Continental Championship</option>
                <option value="Grand Prix">Grand Prix</option>
                <option value="Storyline">Storyline</option>
                <option value="Limited">Limited</option>
                <option value="Demo">Demo</option>
                <option value="Unsanctioned Tournament">Unsanctioned Tournament</option>
              </select>
            </label>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label>
              Rodadas:{' '}
              <select
                value={rounds}
                onChange={e =>
                  setRounds(
                    Number(e.target.value) as 2 | 3
                  )
                }
              >
                <option value={2}>2</option>
                <option value={3}>3</option>
              </select>
            </label>
            <label style={{ marginLeft: '20px' }}>
              <input
                type="checkbox"
                checked={hasFinal}
                onChange={e =>
                  setHasFinal(e.target.checked)
                }
              />
              {' '}Possui final
            </label>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label>
              <input
                type="checkbox"
                checked={multiJudge}
                onChange={e =>
                  setMultiJudge(e.target.checked)
                }
              />
              {' '}Múltiplos Juízes
            </label>
          </div>

          <p>
            Jogadores selecionados:{' '}
            <b>{playerCount}</b>
          </p>

          <button onClick={createTournament}>
            Criar torneio
          </button>
        </>
      )}
    </div>
  )
}
