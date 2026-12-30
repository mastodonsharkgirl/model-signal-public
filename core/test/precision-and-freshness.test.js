import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compare, validate } from 'model-signal-core'

const sample = () => JSON.parse(readFileSync(new URL('../examples/synthetic.json', import.meta.url), 'utf8'))

test('validation and scoring reject an overflowing divisor in every input order', () => {
  const input = sample()
  const template = input.metrics[0]
  const small = { ...template, id: 'a', weight: 7e291 }
  const medium = { ...small, id: 'b' }
  const large = { ...small, id: 'z', weight: Number.MAX_VALUE }
  const observation = input.models[0].observations[0]
  input.models = [{
    id: 'perfect',
    observations: ['a', 'b', 'z'].map(metric => ({ ...observation, metric, value: 100 }))
  }]
  // Each small addend rounds away individually, but the pair overflows with z.
  for (const metrics of [[large, small, medium], [small, medium, large], [medium, large, small]]) {
    for (const run of [validate, compare]) {
      assert.throws(() => run({ ...input, metrics }), /metrics\[\d+\]\.weight: weight sum overflow/)
    }
  }
  const finite = [{ ...large, weight: Number.MAX_VALUE / 2 }, small, medium]
  const normal = compare({ ...input, metrics: finite })
  assert.ok(Math.abs(normal.ranked[0].score - 100) < 1e-10)
  assert.deepEqual(compare({ ...input, metrics: [...finite].reverse() }), normal)
})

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
