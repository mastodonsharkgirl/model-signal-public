#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { compare, validate } from './index.js'
import { explain } from './explain.js'

const [command, path, ...extra] = process.argv.slice(2)
if (!['validate', 'compare', 'explain'].includes(command) || !path || extra.length) {
  console.error('Usage: model-signal <validate|compare|explain> <file.json|->')
  process.exitCode = 2
} else {
  try {
    const text = readFileSync(path === '-' ? 0 : path, 'utf8')
    let snapshot
    try {
      // A UTF-8 byte-order mark can prefix files exported by Windows tools.
      snapshot = JSON.parse(text.replace(/^\uFEFF/, ''))
    } catch {
      throw new Error('Invalid JSON')
    }
    if (command === 'explain') {
      console.log(explain(snapshot))
    } else {
      const result = command === 'compare' ? compare(snapshot) : { valid: validate(snapshot) }
      console.log(JSON.stringify(result, null, 2))
    }
  } catch (error) {
    console.error('model-signal:', JSON.stringify(error.message))
    process.exitCode = 1
  }
}
