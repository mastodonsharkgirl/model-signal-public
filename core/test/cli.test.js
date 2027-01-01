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

test('all commands accept one initial UTF-8 byte-order mark over stdin', () => {
  const json = readFileSync(new URL(fixture, cwd), 'utf8')
  for (const cmd of ['validate', 'compare', 'explain']) {
    const plain = run([cmd, fixture])
    const marked = run([cmd, '-'], '\uFEFF' + json)
    assert.equal(plain.status, 0)
    assert.equal(marked.status, 0)
    assert.equal(marked.stderr, '')
    assert.equal(marked.stdout, plain.stdout)
  }
})

test('the parser preserves byte-order marks within JSON strings', () => {
  const input = JSON.parse(readFileSync(new URL(fixture, cwd), 'utf8'))
  input.metrics[1].unit = 'ms\uFEFFunit'
  const result = run(['compare', '-'], '\uFEFF' + JSON.stringify(input))
  assert.equal(result.status, 0)
  assert.equal(JSON.parse(result.stdout).metrics[1].unit, input.metrics[1].unit)
})

test('a second or misplaced byte-order mark is still an input error', () => {
  const json = readFileSync(new URL(fixture, cwd), 'utf8')
  for (const prefix of ['\uFEFF\uFEFF', ' \uFEFF']) {
    const result = run(['validate', '-'], prefix + json)
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.match(result.stderr, /Invalid JSON/)
  }
})
