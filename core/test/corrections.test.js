import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validate, normalize } from 'model-signal-core'

const sample = () => JSON.parse(readFileSync(new URL('../examples/synthetic.json', import.meta.url)))

test('invalid observations identify the row, model, metric and correction without echoing sources', () => {
  const input = sample()
  const rows = input.models[0].observations
  rows[1].value = 99
  assert.throws(() => validate(input), error => {
    assert.match(error.message, /models\[0\].observations\[1\].value.*cedar \/ latency.*100 to 500 inclusive/)
    assert.doesNotMatch(error.message, /example.invalid/)
    return true
  })
  rows[1].value = 100
  rows[1].observedOn = '2026-03-02'
  assert.throws(() => validate(input), /cedar \/ latency.*2026-03-01 or earlier/)
  rows[1].observedOn = input.asOf
  assert.equal(validate(input), true)
  rows.push(rows[1])
  assert.throws(() => validate(input), /duplicate observation for cedar \/ latency/)
})

test('standalone normalization gives scale guidance without a model ID', () => {
  assert.throws(() => normalize(101, sample().metrics[0]), /for accuracy.*0 to 100 inclusive/)
})
