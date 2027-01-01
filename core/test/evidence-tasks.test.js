import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { evidenceTasksCsv } from '../examples/evidence-tasks.js'

const sample = () => JSON.parse(readFileSync(new URL('../examples/synthetic.json', import.meta.url)))
const header = '"as_of","max_age_days","model_id","updates_needed","metric_id","status","action","observed_on","age_days"\r\n'

test('only stale and missing measurements become tasks, including both gaps for Ash', () => {
  const data = sample()
  const original = structuredClone(data)
  // Cedar's seven-day-old accuracy still qualifies on the cutoff day.
  assert.equal(evidenceTasksCsv(data), header +
    '"2026-03-01","7","ash","2","accuracy","stale","refresh","2026-02-21","8"\r\n' +
    '"2026-03-01","7","ash","2","latency","missing","measure","",""\r\n')
  assert.deepEqual(data, original)

  data.models[2].observations[0].observedOn = '2026-02-22'
  assert.equal(evidenceTasksCsv(data), header +
    '"2026-03-01","7","ash","1","latency","missing","measure","",""\r\n')
  data.models[2].observations.push({ ...data.models[0].observations[1] })
  assert.equal(evidenceTasksCsv(data), header)
})

test('fewest updates first, then model and metric ID, regardless of input order', () => {
  const data = sample()
  data.maxAgeDays = 6
  data.models.push({ ...structuredClone(data.models[0]), id: 'elm' })
  const expected = header +
    '"2026-03-01","6","cedar","1","accuracy","stale","refresh","2026-02-22","7"\r\n' +
    '"2026-03-01","6","elm","1","accuracy","stale","refresh","2026-02-22","7"\r\n' +
    '"2026-03-01","6","ash","2","accuracy","stale","refresh","2026-02-21","8"\r\n' +
    '"2026-03-01","6","ash","2","latency","missing","measure","",""\r\n'
  assert.equal(evidenceTasksCsv(data), expected)
  data.metrics.reverse()
  data.models.reverse().forEach(model => model.observations.reverse())
  assert.equal(evidenceTasksCsv(data), expected)
})

test('same-day limit and a leap day work even when no model qualifies', () => {
  const data = sample()
  data.asOf = '2024-03-01'
  data.maxAgeDays = 0
  data.models = [data.models[0]]
  data.models[0].observations[0].observedOn = '2024-02-29'
  data.models[0].observations[1].observedOn = data.asOf
  assert.equal(evidenceTasksCsv(data), header +
    '"2024-03-01","0","cedar","1","accuracy","stale","refresh","2024-02-29","1"\r\n')
})

test('changing a raw measure, unit or source leaves the shared checklist untouched', () => {
  const data = sample()
  const before = evidenceTasksCsv(data)
  data.metrics[0].unit = '=untrusted,unit'
  const ash = data.models[2].observations[0]
  ash.source = 'https://example.invalid/path?experiment=synthetic'
  ash.value = 51.12345
  assert.equal(evidenceTasksCsv(data), before)
  assert.doesNotMatch(before, /https|example\.invalid|untrusted|51\.12345/)
})

test('validation runs before export, including for rows that would be omitted', () => {
  const data = sample()
  data.models[2].id = '=formula'
  assert.throws(() => evidenceTasksCsv(data), /models\[2\]\.id: invalid ID/)
  data.models[2].id = 'ash'
  data.models[0].observations[1].observedOn = '2026-03-02'
  assert.throws(() => evidenceTasksCsv(data), /models\[0\]\.observations\[1\]\.observedOn/)
})
