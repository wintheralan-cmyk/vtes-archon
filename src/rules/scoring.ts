import type { TableResult } from '../types'

export function scoreTable(
  results: TableResult[],
  tableSize: 4 | 5
): TableResult[] {
  const ordered = [...results].sort(
    (a, b) => b.vp - a.vp
  )

  const tpTable =
    tableSize === 5
      ? [60, 48, 36, 24, 12]
      : [60, 48, 24, 12]

  const rankMap = new Map<number, number>()

  let rank = 1
  for (let i = 0; i < ordered.length; i++) {
    if (
      i > 0 &&
      ordered[i].vp < ordered[i - 1].vp
    ) {
      rank = i + 1
    }
    rankMap.set(ordered[i].playerId, rank)
  }

  const top = ordered[0]
  const gw =
    top.vp >= 2 &&
    ordered.filter(r => r.vp === top.vp)
      .length === 1

  return results.map(r => {
    const rnk = rankMap.get(r.playerId)!

    const tied = ordered.filter(
      o => rankMap.get(o.playerId) === rnk
    )

    const tp =
      tied.reduce(
        (sum, _, i) =>
          sum + (tpTable[rnk - 1 + i] ?? 0),
        0
      ) / tied.length

    return {
      ...r,
      rank: rnk,
      tp,
      gw: gw && r.playerId === top.playerId,
    }
  })
}
