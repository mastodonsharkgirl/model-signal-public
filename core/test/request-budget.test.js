import { test } from 'node:test'
import assert from 'node:assert/strict'
import { requestBudget } from '../examples/request-budget.js'

test('capacity is a whole monthly call count, including exact decimal boundaries', () => {
  assert.deepEqual(requestBudget(30, 0.004), { status: 'priced', requests: 7500 })
  assert.equal(requestBudget(0.3, 0.1).requests, 3)
  assert.equal(requestBudget(0.29999999, 0.1).requests, 2)
  assert.equal(requestBudget(0, 0.1).requests, 0)
  assert.equal(requestBudget(2, 3).requests, 0)
})

test('a shortfall smaller than the former tolerance still costs one request', () => {
  assert.equal(requestBudget(0.29999999999999993, 0.1).requests, 2)
  assert.equal(requestBudget(0.3, 0.10000000000000002).requests, 2)
  assert.equal(requestBudget(999999999999999.9, 1).requests, 999999999999999)
})

test('small and large decimal exponents give the same whole counts', () => {
  assert.equal(requestBudget(3e-7, 1e-7).requests, 3)
  assert.equal(requestBudget(3e-7, 1.0000000000000001e-7).requests, 2)
  assert.equal(requestBudget(0.000001, 2.5e-7).requests, 4)
  assert.equal(requestBudget(3e+300, 1e+300).requests, 3)
  assert.equal(requestBudget(2 ** 50 - 1, 1).requests, 2 ** 50 - 1)
  assert.deepEqual(requestBudget(2 ** 50, 1), { status: 'out-of-range', requests: null })
})

test('free, missing, invalid and extreme costs stay distinct', () => {
  assert.deepEqual(requestBudget(0, 0), { status: 'free', requests: null })
  assert.equal(requestBudget(30, null).status, 'unknown')
  assert.equal(requestBudget(null, 1).status, 'unknown')
  assert.equal(requestBudget(1, Number.MIN_VALUE).status, 'out-of-range')
  for (const bad of [-1, Infinity, NaN, '1', undefined]) {
    assert.throws(() => requestBudget(30, bad), TypeError)
    assert.throws(() => requestBudget(bad, 1), TypeError)
  }
})
