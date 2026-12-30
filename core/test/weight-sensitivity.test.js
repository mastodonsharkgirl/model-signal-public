import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { weightSensitivity } from '../examples/weight-sensitivity.js'

const sample = () => JSON.parse(readFileSync(new URL('../examples/synthetic.json', import.meta.url)))

test('change one weight at a time and include all leaders in the full field', () => {
  const input = sample()
  const previous = structuredClone(input)
  const runs = weightSensitivity(input)
  assert.deepEqual(runs.map(r => r.leaders), [['cedar'], ['birch'], ['birch'], ['cedar']])
  assert.deepEqual(runs.map(r => r.changed), [false, true, true, false])
  assert.deepEqual(input, previous)
  input.models.push({ ...input.models[1], id: 'elm' })
  assert.deepEqual(weightSensitivity(input)[1].leaders, ['birch', 'elm'])
  input.metrics.reverse()
  input.models.reverse()
  assert.deepEqual(weightSensitivity(input)[1].leaders, ['birch', 'elm'])
})

test('avoid forced winners with insufficient observations or unrepresentable weights', () => {
  const input = sample()
  input.maxAgeDays = 6
  assert.deepEqual(weightSensitivity(input), [])
  input.maxAgeDays = 7
  input.metrics[0].weight = Number.MAX_VALUE
  const double = weightSensitivity(input)[1]
  assert.equal(double.available, false)
  assert.equal(double.changed, null)
  input.metrics[0].weight = Number.MIN_VALUE
  assert.equal(weightSensitivity(input)[0].available, false)
})
