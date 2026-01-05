import { Routes, Route, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'

import TournamentInfo from './pages/TournamentInfo'
import Players from './pages/Players'
import RoundPage from './pages/RoundPage'
import Standings from './pages/Standings'
import Final from './pages/Final'
import Report from './pages/Report'

import type { Player } from './types'
import { loadPlayers } from './storage/playerStorage'

export default function App() {
  const [players, setPlayers] = useState<Player[]>([])

  // carrega jogadores permanentes
  useEffect(() => {
    const stored = loadPlayers()
    setPlayers(stored)
  }, [])

  return (
    <div className="app-container">
      <h1>VTES Archon</h1>

      {/* MENU */}
      
        <nav className="nav-bar">
  <Link to="/">Torneio</Link>
  <Link to="/players">Jogadores</Link>
  <Link to="/round1">Rodada 1</Link>
  <Link to="/round2">Rodada 2</Link>
  <Link to="/round3">Rodada 3</Link>
  <Link to="/standings">Classificação</Link>
  <Link to="/final">Final</Link>
  <Link to="/report">Report</Link>
</nav>
      

      {/* ROTAS */}
      <Routes>
        <Route path="/" element={<TournamentInfo />} />
        <Route path="/players" element={<Players />} />
        <Route
          path="/round1"
          element={<RoundPage roundNumber={1} />}
        />
        <Route
          path="/round2"
          element={<RoundPage roundNumber={2} />}
        />
        <Route
          path="/round3"
          element={<RoundPage roundNumber={3} />}
        />

        <Route path="/standings" element={<Standings />} />
        <Route path="/final" element={<Final />} />
        <Route path="/report" element={<Report />} />
      </Routes>
    </div>
  )
}
