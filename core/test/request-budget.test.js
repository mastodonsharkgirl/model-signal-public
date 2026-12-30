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
