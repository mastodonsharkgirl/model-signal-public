// Convert a finite rate to decimal integer units before multiplying.
// For example, 2.5e-7 represents 25 units of 10^-8 per million tokens.
function charge(tokens, rate) {
  if (tokens === 0 || rate === 0) return { units: 0n, exponent: 0 }
  const [digits, power = '0'] = String(rate).split('e')
  const [whole, fraction = ''] = digits.split('.')
  return {
    units: BigInt(whole + fraction) * BigInt(tokens),
    exponent: Number(power) - fraction.length
  }
}

// Per-request cost for two rates quoted in the same currency per million tokens.
// A null result means no reliable price, never a free request.
export function tokenCost(inputTokens, outputTokens, inputRate, outputRate) {
  for (const count of [inputTokens, outputTokens]) {
    if (!Number.isInteger(count) || count < 0 || count > 1_000_000_000) {
      throw new TypeError('Use a whole token count from 0 to 1 billion per direction')
    }
  }
  for (const rate of [inputRate, outputRate]) {
    if (rate !== null && (!Number.isFinite(rate) || rate < 0)) {
      throw new TypeError('Use a finite nonnegative rate per million tokens or null')
    }
  }
  if ((inputTokens > 0 && inputRate === null) || (outputTokens > 0 && outputRate === null)) {
    return null
  }

  const input = charge(inputTokens, inputRate)
  const output = charge(outputTokens, outputRate)
  const scale = Math.min(input.exponent, output.exponent)
  const total = input.units * 10n ** BigInt(input.exponent - scale)
    + output.units * 10n ** BigInt(output.exponent - scale)
  if (total === 0n) return 0

  // Shift six decimal places for the per-million unit. Round just once.
  const cost = Number(total + 'e' + (scale - 6))
  return Number.isFinite(cost) && cost > 0 ? cost : null
}
