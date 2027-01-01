import { test } from 'node:test'
import assert from 'node:assert/strict'
import { tokenCost } from '../examples/token-cost.js'

test('add decimal charges before rounding the per-call estimate', () => {
  assert.equal(tokenCost(1_000_000, 1_000_000, 0.1, 0.2), 0.3)
  assert.equal(tokenCost(1, 1, 0.1, 0.2), 3e-7)
  // 350 + 25 = 375 millionths. Rounding upward can lose the thousandth call.
  assert.equal(tokenCost(2500, 250, 0.14, 0.1), 0.000375)
  assert.equal(tokenCost(1000, 250, 4.03, 0.1), 0.004055)
})

test('a missing charge matters only when that direction has usage', () => {
  assert.equal(tokenCost(50, 1, null, 3), null)
  assert.equal(tokenCost(50, 1, 0, null), null)
  assert.equal(tokenCost(0, 100, null, 2), 0.0002)
  assert.equal(tokenCost(100, 0, 2, null), 0.0002)
  assert.equal(tokenCost(0, 0, null, null), 0)
  assert.equal(tokenCost(10, 5, 0, 0), 0)
  assert.equal(tokenCost(10, 0, 0, null), 0)
})

test('large and small decimal powers preserve representable prices', () => {
  assert.equal(tokenCost(1_000_000_000, 1_000_000_000, 2.5e-7, 1e-8), 0.00026)
  assert.equal(tokenCost(250_000, 750_000, 1.2e+270, 2e+270), 1.8e+270)
  assert.equal(tokenCost(500_000, 500_000, Number.MAX_VALUE, Number.MAX_VALUE), Number.MAX_VALUE)
  assert.equal(tokenCost(1_000_000, 0, Number.MIN_VALUE, null), Number.MIN_VALUE)
  assert.equal(tokenCost(400_000, 400_000, Number.MIN_VALUE, Number.MIN_VALUE), Number.MIN_VALUE)
})

test('decline prices that would silently turn into zero or infinity', () => {
  assert.equal(tokenCost(1, 0, Number.MIN_VALUE, null), null)
  assert.equal(tokenCost(0, 1_000_001, null, Number.MAX_VALUE), null)
})

test('reject invalid arguments even when the other side is missing or unused', () => {
  for (const count of [null, undefined, true, '1', -1, 0.5, 1_000_000_001, NaN, Infinity]) {
    assert.throws(() => tokenCost(count, 1, 0, null), /whole token count/)
    assert.throws(() => tokenCost(0, count, null, 0), /whole token count/)
  }
  for (const rate of [undefined, false, '0', -Number.MIN_VALUE, NaN, Infinity]) {
    assert.throws(() => tokenCost(0, 1, rate, null), /nonnegative rate/)
    assert.throws(() => tokenCost(1, 0, null, rate), /nonnegative rate/)
  }
})
