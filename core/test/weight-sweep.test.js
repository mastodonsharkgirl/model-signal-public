import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

test('the worked example reproduces the crossover without relying on the working directory', () => {
  const file = fileURLToPath(new URL('../examples/weight-sweep.js', import.meta.url))
  const output = execFileSync(process.execPath, [file], {
    cwd: fileURLToPath(new URL('../test/', import.meta.url)), encoding: 'utf8'
  }).trim().split(/\r?\n/)
  const rows = output.slice(1, -1)
  assert.equal(rows.length, 7)
  for (const [index, row] of rows.entries()) {
    const w = index + 1
    const cedar = (80 * w + 75) / (w + 1)
    const birch = (90 * w + 25) / (w + 1)
    assert.deepEqual(row.split('\t'), [
      w + ':1', cedar.toFixed(2), birch.toFixed(2), w < 5 ? 'cedar' : w === 5 ? 'tie' : 'birch'
    ])
  }
  assert.equal(output.at(-1), 'Excluded throughout: ash (accuracy stale, latency missing)')
})
