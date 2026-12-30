import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compare } from 'model-signal-core'

const sample = () => JSON.parse(readFileSync(new URL('../examples/synthetic.json', import.meta.url), 'utf8'))

test('the ranking keeps an advantage hidden by two-decimal display rounding', () => {
  const input = sample()
  input.metrics.find(metric => metric.id === 'accuracy').weight = 5
  const cedar = input.models.find(model => model.id === 'cedar')
  cedar.observations.find(item => item.metric === 'accuracy').value = 80.001

  for (const models of [input.models, [...input.models].reverse()]) {
    const { ranked } = compare({ ...input, models })
    // A rounded tie broken by ID would place birch first.
    assert.deepEqual(ranked.map(model => model.id), ['cedar', 'birch'])
    assert.deepEqual(ranked.map(model => model.score.toFixed(2)), ['79.17', '79.17'])
    const gap = ranked[0].score - ranked[1].score
    assert.ok(Math.abs(gap - (0.001 * 5 / 6)) < 1e-10)
  }
})

test('a shorter freshness limit removes candidates without granting partial scores', () => {
  const input = sample()
  const run = maxAgeDays => compare({ ...input, maxAgeDays })
  assert.deepEqual(run(7).ranked.map(model => model.id), ['cedar', 'birch'])
  assert.deepEqual(run(6).ranked.map(model => model.id), ['birch'])
  const empty = run(1)
  assert.deepEqual(empty.ranked, [])
  assert.deepEqual(empty.excluded.map(model => model.id), ['ash', 'birch', 'cedar'])
  for (const model of empty.excluded) assert.equal(model.score, null)
  assert.deepEqual(input, sample())
})
