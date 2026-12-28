import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compare } from '../index.js'

const read = file => readFileSync(new URL('../examples/' + file, import.meta.url), 'utf8')

test('downloadable lab data matches the SDK at every weight and preserves exclusions', () => {
  const html = read('weight-lab.html')
  const match = html.match(/<script id="samples" type="application\/json">([\s\S]*?)<\/script>/)
  assert.ok(match)
  const { fixture, points } = JSON.parse(match[1])
  assert.deepEqual(fixture, JSON.parse(read('synthetic.json')))
  assert.equal(points.length, 7)
  for (const [index, pair] of points.entries()) {
    const input = structuredClone(fixture)
    input.metrics.find(m => m.id === 'accuracy').weight = index + 1
    const { ranked, excluded } = compare(input)
    assert.deepEqual(ranked.map(row => row.id).sort(), ['birch', 'cedar'])
    assert.deepEqual(pair, ['cedar', 'birch'].map(id => ranked.find(r => r.id === id).score))
    assert.deepEqual(excluded.map(row => row.id), ['ash'])
    assert.deepEqual(excluded[0].details.map(row => row.status), ['stale', 'missing'])
  }
})
