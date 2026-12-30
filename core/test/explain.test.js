import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { explain } from '../explain.js'

const sample = () => JSON.parse(readFileSync(new URL('../examples/synthetic.json', import.meta.url), 'utf8'))

test('explains the margin, opposing trade-offs, crossover and every evidence gap', () => {
  const input = sample()
  const text = explain(input)
  assert.match(text, /cedar leads birch by 5 points/)
  assert.match(text, /accuracy .* -7\.5 points/)
  assert.match(text, /latency .* \+12\.5 points/)
  assert.match(text, /accuracy \/ latency\) is approximately 5\./)
  assert.match(text, /Above that ratio birch leads\. Below it cedar leads\./)
  assert.match(text, /ash.*accuracy stale.*2026-02-21.*8 days.*latency missing/)
  assert.doesNotMatch(text, /https|example.invalid/)
  assert.deepEqual(input, sample())
  input.metrics.reverse()
  input.models.reverse().forEach(m => m.observations.reverse())
  assert.equal(explain(input), text)
})

test('shows an exact tie and the switch in leader on either side', () => {
  const input = sample()
  input.metrics[0].weight = 5
  assert.match(explain(input), /Tied for first.*birch, cedar/)
  input.metrics[0].weight = 6
  const text = explain(input)
  assert.match(text, /birch leads cedar by 1\.42857 points/)
  assert.match(text, /Above that ratio birch leads\. Below it cedar leads\./)
})

test('a small lead stays visible when scores round to the same hundredth', () => {
  const input = sample()
  input.metrics[0].weight = 5
  input.models[0].observations[0].value = 80.001
  const text = explain(input)
  assert.match(text, /cedar leads birch by 0\.000833333 points/)
  assert.doesNotMatch(text, /Tied for first/)
  assert.match(text, /cedar 79\.1675/)
  assert.match(text, /birch 79\.1666/)
  input.models.push({ ...input.models[0], id: 'elm' })
  const withTie = explain(input)
  assert.match(withTie, /Tied for first.*cedar, elm/)
  assert.match(withTie, /cedar 79\.1675.*\n  elm 79\.1675/)
})

test('does not infer a contest from one or zero eligible models', () => {
  const input = sample()
  input.maxAgeDays = 6
  assert.match(explain(input), /Only birch qualifies/)
  input.maxAgeDays = 1
  const text = explain(input)
  assert.match(text, /No model qualifies/)
  assert.doesNotMatch(text, /leads|Tied for first|NaN|Infinity/)
  assert.match(text, /birch.*accuracy stale/)
})

test('lists all tied leaders and avoids pairwise crossover claims in larger fields', () => {
  const input = sample()
  input.metrics[0].weight = 5
  input.models.push({ ...input.models[0], id: 'elm' })
  const text = explain(input)
  assert.match(text, /Tied for first.*birch, cedar, elm/)
  assert.doesNotMatch(text, /Above that ratio|leads/)
})

test('omits a switch point when one model dominates or there are extra metrics', () => {
  const input = sample()
  input.models[0].observations[0].value = 91
  assert.doesNotMatch(explain(input), /Above that ratio/)
  input.models[0].observations[0].value = 80
  input.metrics.push({ ...input.metrics[1], id: 'time' })
  for (const model of input.models.slice(0, 2)) {
    model.observations.push({ ...model.observations[1], metric: 'time' })
  }
  assert.doesNotMatch(explain(input), /Above that ratio/)
})
