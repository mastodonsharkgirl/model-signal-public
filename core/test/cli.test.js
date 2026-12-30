import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
const cwd = new URL('../', import.meta.url)
const fixture = 'examples/synthetic.json'
const run = (args, input) => spawnSync(process.execPath, ['cli.js', ...args], { cwd, input, encoding: 'utf8' })

test('compare emits a JSON report for a local file', () => {
  const result = run(['compare', fixture])
  assert.equal(result.status, 0)
  assert.equal(JSON.parse(result.stdout).ranked[0].score, 78.75)
  assert.equal(result.stderr, '')
})

test('explain gives the same plain text from a file and a pipe', () => {
  const result = run(['explain', fixture])
  assert.equal(result.status, 0)
  assert.equal(result.stderr, '')
  assert.match(result.stdout, /cedar leads birch by 5 points/)
  const piped = run(['explain', '-'], readFileSync(new URL(fixture, cwd)))
  assert.equal(piped.status, 0)
  assert.equal(piped.stdout, result.stdout)
})

test('explain rejects bad snapshots without printing a partial recommendation', () => {
  const result = run(['explain', '-'], '{}')
  assert.equal(result.status, 1)
  assert.equal(result.stdout, '')
  assert.match(result.stderr, /asOf/)
})

test('validate accepts piped JSON', () => {
  const result = run(['validate', '-'], readFileSync(new URL(fixture, cwd)))
  assert.equal(result.status, 0)
  assert.deepEqual(JSON.parse(result.stdout), { valid: true })
})

test('invalid data fails cleanly on stderr', () => {
  const result = run(['validate', '-'], '{}')
  assert.equal(result.status, 1)
  assert.equal(result.stdout, '')
  assert.match(result.stderr, /asOf/)
})

test('invalid command exits with usage status', () => {
  const result = run(['rank', fixture])
  assert.equal(result.status, 2)
  assert.match(result.stderr, /Usage/)
})
