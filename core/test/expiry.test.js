import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { explain } from '../explain.js'

const sample = () => JSON.parse(readFileSync(new URL('../examples/synthetic.json', import.meta.url)))

test('refresh dates include the entire last qualifying day and omit excluded models', () => {
  const text = explain(sample())
  assert.match(text, /cedar — 2026-03-02 \(accuracy\)/)
  assert.match(text, /birch — 2026-03-06 \(accuracy\)/)
  assert.doesNotMatch(text, /ash —/)
})

test('all observations reaching the cutoff together appear on the same line', () => {
  const input = sample()
  input.asOf = '2024-02-28'
  input.maxAgeDays = 0
  input.models = input.models.slice(0, 1)
  for (const row of input.models[0].observations) row.observedOn = input.asOf
  assert.match(explain(input), /2024-02-29 \(accuracy, latency\)/)
  input.maxAgeDays = Number.MAX_SAFE_INTEGER
  assert.match(explain(input), /beyond the supported calendar/)
})
