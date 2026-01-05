import ExcelJS from 'exceljs'
import type {
  Tournament,
  TournamentPlayer,
  Player,
  Round,
  StandingRow,
  ReportRow,
} from '../types'
import {
  loadRound,
} from '../storage'
import { 
  loadAllTables,
  calculateReport 
} from '../pages/Report'
import { 
    calculateStandings,
    getRank
 } from '../pages/Standings'

/**
 * Exporta o relatório V:EKN usando o template oficial Archon
 */
export async function exportVeknReport(
  tournament: Tournament,
  tournamentPlayers: TournamentPlayer[],
  report: ReportRow[]
) {
  // 1️⃣ carrega template
  const response = await fetch('/thearchon1.5l.xlsx')
  const buffer = await response.arrayBuffer()

  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(buffer)
  console.log(
  workbook.worksheets.map(ws => ws.name)
)

  // abas obrigatórias
  const tournamentSheet =
    workbook.getWorksheet('Tournament Info')
  const methuselahsSheet =
    workbook.getWorksheet('Methuselahs')

  // dados derivados
  const tables = loadAllTables()
  const standings = calculateStandings(
    tables,
    tournamentPlayers
  )
  const reportData = calculateReport(
    tables,
    tournamentPlayers
  )

  // validações mínimas
  if (
    !tournamentSheet ||
    !methuselahsSheet
  ) {
    alert('Template inválido ou abas ausentes')
    return
  }

  // 2️⃣ preenche abas principais
  fillTournamentInfo(
    tournamentSheet,
    tournament
  )

  fillMethuselahs(
    methuselahsSheet,
    tournamentPlayers,
    tournament.players,
    standings,
    standings,
    tournament
  )

  fillStandings(
    workbook.getWorksheet('Standings')!,
    standings
  )

  fillReport(
    workbook.getWorksheet('VEKN Report')!,
    reportData
  )

  // 3️⃣ rounds
  const r1 = loadRound(1)
  if (r1)
    fillRound(
      workbook.getWorksheet('Round 1')!,
      r1,
      tournamentPlayers,
      tournament.players
    )

  const r2 = loadRound(2)
  if (r2)
    fillRound(
      workbook.getWorksheet('Round 2')!,
      r2,
      tournamentPlayers,
      tournament.players
    )

  const r3 = loadRound(3)
  if (r3)
    fillRound(
      workbook.getWorksheet('Round 3')!,
      r3,
      tournamentPlayers,
      tournament.players
    )

  const final = loadRound(0)
  if (final)
    fillFinal(
      workbook.getWorksheet('Final Round')!,
      final,
      tournamentPlayers,
      tournament.players,
      standings
    )

  // 3️⃣ gera arquivo final
  const output = await workbook.xlsx.writeBuffer()

  const blob = new Blob([output], {
    type:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })

  const fileName = `Report_${tournament.name}.xlsx`

  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = fileName
  link.click()
}

/* ------------------------------------------------------------------ */
/* ------------------------- TOURNAMENT INFO ------------------------- */
/* ------------------------------------------------------------------ */

function fillTournamentInfo(
  sheet: ExcelJS.Worksheet,
  tournament: Tournament
) {
    const d = new Date(tournament.date)
    d.setHours(0, 0, 0, 0)
  // ⚠️ células conforme template Archon 1.5

  sheet.getCell('B3').value = tournament.name
  const cell = sheet.getCell('B4')
    cell.value = d
    cell.numFmt = 'dd/mm/yyyy'
  sheet.getCell('B7').value = tournament.city
  sheet.getCell('B8').value = 'Constructed'
  sheet.getCell('B9').value = tournament.format
  sheet.getCell('B10').value = tournament.players.length
  sheet.getCell('B11').value = tournament.rounds+1
  sheet.getCell('B6').value =
    tournament.organizerName
  sheet.getCell('C6').value =
    tournament.organizerVekn

  sheet.getCell('B17').value =
    tournament.headJudge
      .map(j => `${j.firstName} ${j.lastName}`)
      .join(', ')

  sheet.getCell('B18').value =
    tournament.assistantJudges
      .map(j => `${j.firstName} ${j.lastName}`)
      .join(', ')

  sheet.getCell('B16').value =
    tournament.multiJudge ? 'Yes' : 'No'
}

/* ------------------------------------------------------------------ */
/* --------------------------- METHUSELAHS --------------------------- */
/* ------------------------------------------------------------------ */

function fillMethuselahs(
  sheet: ExcelJS.Worksheet,
  tournamentPlayers: TournamentPlayer[],
  players: Player[],
  prelimStandings: StandingRow[],
  finalStandings: StandingRow[],
  tournament: Tournament
) {

  function getRankWithTies(
  rows: StandingRow[],
  index: number
) {
  if (index === 0) return 1

  const prev = rows[index - 1]
  const curr = rows[index]

  if (
    prev.gw === curr.gw &&
    prev.vp === curr.vp &&
    prev.tp === curr.tp
  ) {
    return getRankWithTies(rows, index - 1)
  }

  return index + 1
}

function hasTie(
  rows: StandingRow[],
  index: number
) {
  const rank = getRankWithTies(rows, index)
  return rows.filter((_, i) =>
    getRankWithTies(rows, i) === rank
  ).length > 1
}

function ratingCoef(
  numPlayers: number,
  tournament: Tournament
) {
  let coef =
    Math.log(Math.pow(numPlayers, 2)) /
      Math.log(15) -
    1

  if (tournament.format === 'National Championship')
    coef += 0.25

  if (tournament.format === 'Continental Championship')
    coef += 1.0

  return coef
}

  const coef = ratingCoef(
    tournamentPlayers.length,
    tournament
  )

  let rowIndex = 7

  for (const tp of tournamentPlayers) {
    const player = players.find(
      p => p.vekn === tp.vekn
    )
    if (!player) continue

    const row = sheet.getRow(rowIndex)

    // =====================
    // BASE
    // =====================
    row.getCell(1).value = tp.tid
    row.getCell(2).value = player.firstName
    row.getCell(3).value = player.lastName
    row.getCell(4).value = player.city
    row.getCell(5).value = player.vekn

    // =====================
    // STANDINGS PRELIM
    // =====================
    const prelimIndex = prelimStandings.findIndex(
      s => s.tid === tp.tid
    )

    const prelim =
      prelimIndex >= 0
        ? prelimStandings[prelimIndex]
        : null

    // F – rounds jogados
    const playedFinal = finalStandings
  .slice(0, 5)
  .some(f => f.tid === tp.tid)

const roundsPlayed =
  tournament.rounds + (playedFinal ? 1 : 0)


    row.getCell(6).value = roundsPlayed

    // H I J – GW / VP / TP preliminares
    row.getCell(8).value = prelim?.gw ?? 0
    row.getCell(9).value = prelim?.vp ?? 0
    row.getCell(10).value = prelim?.tp ?? 0

    // K – rank pré-final (com empates)
    if (prelimIndex >= 0) {
      row.getCell(11).value =
        getRankWithTies(
          prelimStandings,
          prelimIndex
        )
    }

    // L – TIE
    if (
      prelimIndex >= 0 &&
      hasTie(prelimStandings, prelimIndex)
    ) {
      row.getCell(12).value = 'TIE'
    }

    // N – rank sem empates
    if (prelimIndex >= 0) {
      row.getCell(14).value =
        prelimIndex + 1
    }

    // =====================
    // FINAL RANK
    // =====================
    const finalIndex = finalStandings.findIndex(
      s => s.tid === tp.tid
    )

    if (finalIndex === 0) {
  row.getCell(21).value = 1
} else if (finalIndex >= 1 && finalIndex <= 4) {
  row.getCell(21).value = 2
} else if (finalIndex >= 5) {
      row.getCell(21).value =
        getRankWithTies(
          finalStandings,
          finalIndex
        )
    }

    // =====================
    // RATING POINTS
    // =====================
    let rating =
      5 + // participação
      (prelim?.vp ?? 0) * 4 +
      (prelim?.gw ?? 0) * 8

    if (finalIndex === 0) {
      rating += 90 * coef
    } else if (finalIndex >= 1 && finalIndex <= 4) {
      rating += 30 * coef
    }

    row.getCell(28).value =
      Math.round(rating)

    row.commit()
    rowIndex++
  }
}


/* ------------------------------------------------------------------ */
/* --------------------------- STANDINGS --------------------------- */
/* ------------------------------------------------------------------ */

function fillStandings(
  sheet: ExcelJS.Worksheet,
  standings: StandingRow[]
) {
  let row = 6

  standings.forEach((s, index) => {
    const rank = getRank(standings, index)

    sheet.getCell(`A${row}`).value = rank
    sheet.getCell(`C${row}`).value = s.tid
    sheet.getCell(`D${row}`).value = s.name
    sheet.getCell(`E${row}`).value = s.gw
    sheet.getCell(`F${row}`).value = s.vp
    sheet.getCell(`G${row}`).value = s.finalVP
    sheet.getCell(`H${row}`).value = s.tp
    row++
  })
}


/* ------------------------------------------------------------------ */
/* --------------------------- ROUNDS --------------------------- */
/* ------------------------------------------------------------------ */

function fillRound(
  sheet: ExcelJS.Worksheet,
  round: Round,
  tournamentPlayers: TournamentPlayer[],
  players: Player[]
) {
  let row = 7

  for (const table of round.tables) {
    let seat = 1
    for (const r of table.results) {
      sheet.getCell(`A${row}`).value = seat

      // acha o TournamentPlayer pelo playerId
      const tp = tournamentPlayers.find(
        tp => tp.tid === r.playerId
      )
      // acha o Player pelo vekn
      const player = tp
        ? players.find(p => p.vekn === tp.vekn)
        : null
      // escreve o nome (ou fallback)
      sheet.getCell(`B${row}`).value = player
        ? `${player.firstName}`
        : ''
      sheet.getCell(`C${row}`).value = player
        ? `${player.lastName}`
        : ''
      sheet.getCell(`D${row}`).value = table.id

      sheet.getCell(`E${row}`).value = r.vp
      sheet.getCell(`G${row}`).value = r.gw ? 1 : 0
      sheet.getCell(`H${row}`).value = r.tp
      sheet.getCell(`I${row}`).value = r.rank
      seat++
      row++
    }
    if (table.size == 4)row++ // pula linha em mesas de 4 jogadores
  }
}

/* ------------------------------------------------------------------ */
/* --------------------------- FINAL --------------------------- */
/* ------------------------------------------------------------------ */

function fillFinal(
  sheet: ExcelJS.Worksheet,
  round: Round,
  tournamentPlayers: TournamentPlayer[],
  players: Player[],
  standings: StandingRow[]
) {
    //tabela dos finalistas
   let row = 6

standings.slice(0, 5).forEach((s, index) => {
  // coluna A: tid
  sheet.getCell(`A${row}`).value = s.tid

  // acha o TournamentPlayer pelo tid
  const tp = tournamentPlayers.find(tp => tp.tid === s.tid)

  // acha o Player pelo vekn
  const player = tp
    ? players.find(p => p.vekn === tp.vekn)
    : null

  // coluna B: firstName
  sheet.getCell(`B${row}`).value = player?.firstName ?? ''

  // coluna C: lastName
  sheet.getCell(`C${row}`).value = player?.lastName ?? ''

  // coluna D: Place fixo (1–5)
  sheet.getCell(`D${row}`).value = index + 1

  row++
})

//mesa final
  row = row + 3

  for (const table of round.tables) {
    let seat = 1
    for (const r of table.results) {
      sheet.getCell(`A${row}`).value = seat

      // acha o TournamentPlayer pelo playerId
      const tp = tournamentPlayers.find(
        tp => tp.tid === r.playerId
      )
      // acha o Player pelo vekn
      const player = tp
        ? players.find(p => p.vekn === tp.vekn)
        : null
      // escreve o nome (ou fallback)
      sheet.getCell(`B${row}`).value = player
        ? `${player.firstName}`
        : ''
      sheet.getCell(`C${row}`).value = player
        ? `${player.lastName}`
        : ''
      sheet.getCell(`D${row}`).value = table.id

      sheet.getCell(`F${row}`).value = r.vp
      sheet.getCell(`H${row}`).value = r.gw ? 1 : 0
      sheet.getCell(`I${row}`).value = r.tp
      seat++
      row++
    }
  }
}

/* ------------------------------------------------------------------ */
/* --------------------------- REPORT --------------------------- */
/* ------------------------------------------------------------------ */

function fillReport(
  sheet: ExcelJS.Worksheet,
  report: ReportRow[]
) {
  let row = 7

  report.forEach(r => {
    sheet.getCell(`A${row}`).value = r.tid
    sheet.getCell(`B${row}`).value = r.vekn
    sheet.getCell(`C${row}`).value = r.name
    sheet.getCell(`D${row}`).value = r.gamesPlayed
    sheet.getCell(`E${row}`).value = r.gamesWon
    sheet.getCell(`F${row}`).value = r.totalVP
    sheet.getCell(`G${row}`).value = r.rank ?? ''
    row++
  })
}
