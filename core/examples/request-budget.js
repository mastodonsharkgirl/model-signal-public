// Parse each finite amount's round-trip decimal spelling into integer units.
// A value such as 2.5e-7 is 25 units of 10^-8.
function decimal(amount) {
  const [digits, power = '0'] = String(amount).split('e')
  const [whole, fraction = ''] = digits.split('.')
  return { units: BigInt(whole + fraction), exponent: Number(power) - fraction.length }
}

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
  // Put both amounts on one decimal scale. Integer division drops any remainder.
  const budget = decimal(limit)
  const price = decimal(perRequest)
  const exponent = Math.min(budget.exponent, price.exponent)
  const available = budget.units * 10n ** BigInt(budget.exponent - exponent)
  const cost = price.units * 10n ** BigInt(price.exponent - exponent)
  const requests = available / cost
  if (requests >= 2n ** 50n) return { status: 'out-of-range', requests: null }
  return { status: 'priced', requests: Number(requests) }
}
