import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { tradeoffs } from '../examples/tradeoffs.js'

const sample = () => JSON.parse(readFileSync(new URL('../examples/synthetic.json', import.meta.url)))

test('opposing strengths remain options and incomplete evidence is never considered', () => {
  const input = sample()
  assert.deepEqual(tradeoffs(input), [
    { id: 'cedar', alternative: null, better: [] },
    { id: 'birch', alternative: null, better: [] }
  ])
  input.maxAgeDays = 0
  assert.deepEqual(tradeoffs(input), [])
})

test('a lower latency is better, equal observations are not strict gains', () => {
  const input = sample()
  const copy = structuredClone(input.models[0])
  copy.id = 'elm'
  input.models.push(copy)
  assert.ok(tradeoffs(input).every(item => item.alternative === null))
  copy.observations[1].value = 300
  const expected = { id: 'elm', alternative: 'cedar', better: ['latency'] }
  assert.deepEqual(tradeoffs(input).find(item => item.id === 'elm'), expected)
  input.metrics.reverse()
  input.models.reverse()
  assert.deepEqual(tradeoffs(input).find(item => item.id === 'elm'), expected)
})
