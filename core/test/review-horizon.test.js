import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { reviewHorizon } from '../examples/review-horizon.js'

const fixture = () => JSON.parse(readFileSync(new URL('../examples/synthetic.json', import.meta.url)))

test('one day later the older leader drops out without changing the evidence', () => {
  const sample = fixture()
  assert.deepEqual(reviewHorizon(sample, 1), {
    date: '2026-03-02', current: ['cedar'], projected: ['birch'], expiring: ['cedar']
  })
  assert.deepEqual(sample, fixture())
  assert.deepEqual(reviewHorizon(sample, 0).expiring, [])
  assert.deepEqual(reviewHorizon(sample, 7).projected, [])
  assert.deepEqual(reviewHorizon(sample, 7).expiring, ['cedar', 'birch'])
})

test('reports every tied winner and distinguishes an already empty field', () => {
  const sample = fixture()
  sample.metrics[0].weight = 5
  const tied = reviewHorizon(sample, 1)
  assert.deepEqual(tied.current, ['birch', 'cedar'])
  assert.deepEqual(tied.projected, ['birch'])
  sample.maxAgeDays = 0
  assert.deepEqual(reviewHorizon(sample, 1), {
    date: '2026-03-02', current: [], projected: [], expiring: []
  })
})

test('uses calendar days in UTC and rejects invalid horizons', () => {
  const sample = fixture()
  sample.asOf = '2028-02-28'
  assert.equal(reviewHorizon(sample, 1).date, '2028-02-29')
  for (const bad of [-1, 1.1, NaN, Infinity, '1', undefined]) {
    assert.throws(() => reviewHorizon(sample, bad), TypeError)
  }
  sample.asOf = '9999-12-31'
  assert.equal(reviewHorizon(sample, 0).date, sample.asOf)
  assert.throws(() => reviewHorizon(sample, 1), RangeError)
})
