import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compare, normalize, validate } from 'model-signal-core'

const sample = () => JSON.parse(readFileSync(new URL('../examples/synthetic.json', import.meta.url), 'utf8'))

test('normalization uses the declared scale and rewards lower latency', () => {
  const [quality, speed] = sample().metrics
  assert.equal(normalize(80, quality), 80)
  assert.equal(normalize(200, speed), 75)
  assert.equal(normalize(100, speed), 100)
  assert.equal(normalize(500, speed), 0)
  assert.throws(() => normalize(501, speed), /value/)
})

test('scores expose their weighted terms and original evidence', () => {
  const input = sample()
  const { ranked } = compare(input)
  assert.deepEqual(ranked.map(m => [m.id, m.score]), [['cedar', 78.75], ['birch', 73.75]])
  const [accuracy, speed] = ranked[0].details
  assert.equal(accuracy.contribution, 60)
  assert.equal(speed.contribution, 18.75)
  assert.equal(accuracy.source, 'https://example.invalid/cedar/quality')
  assert.equal(accuracy.observedOn, '2026-02-22')
  assert.equal(accuracy.ageDays, 7)
  assert.equal(accuracy.status, 'fresh')
  assert.deepEqual(input, sample())
})

test('incomplete models retain stale and missing reasons without a partial score', () => {
  const { excluded } = compare(sample())
  assert.equal(excluded.length, 1)
  assert.equal(excluded[0].score, null)
  assert.deepEqual(excluded[0].details.map(d => [d.metric, d.status]), [
    ['accuracy', 'stale'], ['latency', 'missing']
  ])
})

test('identical scores use ID order independent of all input array orders', () => {
  const input = sample()
  input.models[1].observations = structuredClone(input.models[0].observations)
  const report = compare(input)
  assert.deepEqual(report.ranked.map(m => m.id), ['birch', 'cedar'])
  input.metrics.reverse()
  input.models.reverse().forEach(m => m.observations.reverse())
  assert.deepEqual(compare(input), report)
})

test('validation accepts a complete schema with missing observations', () => {
  assert.equal(validate(sample()), true)
})

for (const [name, mutate, field] of [
  ['impossible date', s => s.asOf = '2026-02-29', /asOf/],
  ['negative age threshold', s => s.maxAgeDays = -1, /maxAgeDays/],
  ['empty metric set', s => s.metrics = [], /metrics/],
  ['duplicate metric', s => s.metrics.push(s.metrics[0]), /metrics/],
  ['invalid scale', s => s.metrics[0].min = 100, /metrics/],
  ['zero weight', s => s.metrics[0].weight = 0, /weight/],
  ['unknown direction', s => s.metrics[0].direction = 'up', /direction/],
  ['missing unit', s => delete s.metrics[0].unit, /unit/],
  ['duplicate model', s => s.models.push(s.models[0]), /models/],
  ['duplicate observation', (s, rows) => rows.push(rows[0]), /metric/],
  ['unknown metric', (s, rows) => rows[0].metric = 'cost', /metric/],
  ['untrusted protocol', (s, rows) => rows[0].source = 'file:///tmp/data', /source/],
  ['URL credentials', (s, rows) => rows[0].source = 'https://a:b@example.invalid', /source/],
  ['future evidence', (s, rows) => rows[0].observedOn = '2026-03-02', /observedOn/],
  ['numeric string', (s, rows) => rows[0].value = '80', /value/],
  ['infinite value', (s, rows) => rows[0].value = Infinity, /value/],
  ['unknown field', s => s.models[0].observatons = [], /observatons/]
]) {
  test('rejects ' + name, () => {
    const input = sample()
    mutate(input, input.models[0].observations)
    assert.throws(() => validate(input), field)
    assert.throws(() => compare(input), field)
  })
}

test('evidence references reject raw control characters before URL parsing', () => {
  const input = sample()
  const row = input.models[0].observations[1]
  for (const unsafe of ['tail\u0000', 'be\u0007ll', 'tail\u001f', 'de\u007flete', 'next\u0085line']) {
    row.source = 'https://example.invalid/observations/' + unsafe
    for (const run of [validate, compare]) {
      assert.throws(() => run(input), error => {
        assert.ok(error instanceof TypeError)
        assert.match(error.message, /models\[0\]\.observations\[1\]\.source.*control characters/)
        assert.doesNotMatch(error.message, /example\.invalid/)
        return true
      })
    }
  }
})

test('encoded evidence URLs stay byte-for-byte intact in fresh and stale details', () => {
  const input = sample()
  const source = 'https://example.invalid/bench%20run?set=one%0Atwo#part-3'
  input.models[0].observations[1].source = source
  assert.equal(compare(input).ranked[0].details[1].source, source)
  input.maxAgeDays = 0
  const cedar = compare(input).excluded.find(model => model.id === 'cedar')
  assert.equal(cedar.details[1].status, 'stale')
  assert.equal(cedar.details[1].source, source)
})
