#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { compare, validate } from './index.js'

const [command, path, ...extra] = process.argv.slice(2)
if (!['validate', 'compare'].includes(command) || !path || extra.length) {
  console.error('Usage: model-signal <validate|compare> <file.json|->')
  process.exitCode = 2
} else {
  try {
    const text = readFileSync(path === '-' ? 0 : path, 'utf8')
    let snapshot
    try {
      snapshot = JSON.parse(text)
    } catch {
      throw new Error('Invalid JSON')
    }
    const result = command === 'compare' ? compare(snapshot) : { valid: validate(snapshot) }
    console.log(JSON.stringify(result, null, 2))
  } catch (error) {
    console.error('model-signal:', JSON.stringify(error.message))
    process.exitCode = 1
  }
}
