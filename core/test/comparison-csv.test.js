import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { comparisonCsv } from '../examples/comparison-csv.js'

const sample = () => JSON.parse(readFileSync(new URL('../examples/synthetic.json', import.meta.url)))

test('keeps dated rows, null scores and empty cells distinct from numeric zero', () => {
  const data = sample()
  data.metrics[0].unit = 'private unit,with comma'
  const text = comparisonCsv(data)
  const lines = text.trimEnd().split('\r\n')
  assert.equal(lines.length, 7)
  assert.ok(lines.every(line => line.split(',').length === 12))
  assert.match(lines[1], /"cedar","true","78.75","accuracy","fresh","2026-02-22","7","80","80","60"$/)
  assert.match(lines[5], /"ash","false","","accuracy","stale","2026-02-21","8","99","",""$/)
  assert.match(lines[6], /"latency","missing","","","","",""$/)
  assert.doesNotMatch(text, /https|private unit/)
  data.models[0].observations[0].value = 0
  assert.match(comparisonCsv(data), /"7","0","0","0"/)
})

test('export is stable across input order and rejects unvalidated model labels', () => {
  const input = sample()
  const text = comparisonCsv(input)
  input.models.reverse().forEach(m => m.observations.reverse())
  input.metrics.reverse()
  assert.equal(comparisonCsv(input), text)
  input.models[0].id = '=1+1'
  assert.throws(() => comparisonCsv(input), /invalid ID/)
})
