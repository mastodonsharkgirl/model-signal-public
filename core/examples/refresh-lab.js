// Build the seven chart samples from the SDK. Only the JSON block changes.
import { readFileSync, writeFileSync } from 'node:fs'
import { compare } from '../index.js'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const fixture = JSON.parse(read('synthetic.json'))
const points = []
for (let weight = 1; weight <= 7; weight++) {
  const input = structuredClone(fixture)
  input.metrics.find(m => m.id === 'accuracy').weight = weight
  const { ranked } = compare(input)
  const values = Object.fromEntries(ranked.map(({ id, score }) => [id, score]))
  points.push([values.cedar, values.birch])
}
const data = JSON.stringify({fixture, points}).replaceAll('<', '\\u003c')
const page = new URL('weight-lab.html', import.meta.url)
const html = readFileSync(page, 'utf8')
const block = /(<script id="samples" type="application\/json">)[\s\S]*?(<\/script>)/
if (!block.test(html)) throw new Error('Missing lab data block')
writeFileSync(page, html.replace(block, (_, start, end) => start + data + end))
