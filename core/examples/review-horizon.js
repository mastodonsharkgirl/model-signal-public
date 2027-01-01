import { compare } from '../index.js'

// Re-evaluate only the observation ages. No future measurements are invented.
export function reviewHorizon(snapshot, days) {
  if (!Number.isSafeInteger(days) || days < 0) {
    throw new TypeError('Use a nonnegative whole number of days')
  }
  const { asOf, ranked } = compare(snapshot)
  const target = Date.parse(asOf) + days * 86400000
  if (target > Date.parse('9999-12-31')) {
    throw new RangeError('Review date is outside the supported calendar')
  }
  const date = new Date(target).toISOString().slice(0, 10)
  const future = compare({ ...snapshot, asOf: date })
  const stillEligible = new Set(future.ranked.map(row => row.id))
  const expiring = ranked.filter(row => !stillEligible.has(row.id)).map(row => row.id)
  const leaders = rows => rows.filter(row => row.score === rows[0]?.score).map(row => row.id)
  return { date, current: leaders(ranked), projected: leaders(future.ranked), expiring }
}
