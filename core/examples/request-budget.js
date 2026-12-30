// Use a monthly limit and a per-request cost in the same currency.
// Null means the rate or limit is unknown. Zero is an explicit value.
export function requestBudget(limit, perRequest) {
  for (const amount of [limit, perRequest]) {
    if (amount !== null && (!Number.isFinite(amount) || amount < 0)) {
      throw new TypeError('Use nonnegative finite amounts or null for missing values')
    }
  }
  if (limit === null || perRequest === null) return { status: 'unknown', requests: null }
  if (perRequest === 0) return { status: 'free', requests: null }
  const ratio = limit / perRequest
  // Recover a whole request lost to floating-point rounding (e.g. 0.3 / 0.1).
  // At huge ratios, adjacent whole counts are no longer reliably distinguishable.
  if (ratio >= 2 ** 50) return { status: 'out-of-range', requests: null }
  const nearest = Math.round(ratio)
  const requests = Math.abs(ratio - nearest) <= Math.abs(ratio) * 2 * Number.EPSILON
    ? nearest : Math.floor(ratio)
  return { status: 'priced', requests }
}
