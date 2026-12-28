// Reuse identical observations at every step. Only the accuracy weight changes.
import { readFileSync } from 'node:fs'
import { compare } from '../index.js'

const snapshot = JSON.parse(readFileSync(new URL('./synthetic.json', import.meta.url), 'utf8'))
const baseline = compare(snapshot)
const reports = [1, 2, 3, 4, 5, 6, 7].map(weight => {
  const metrics = snapshot.metrics.map(metric =>
    metric.id === 'accuracy' ? { ...metric, weight } : metric
  )
  const { ranked } = compare({ ...snapshot, metrics })
  const scores = Object.fromEntries(ranked.map(model => [model.id, model.score]))
  // Show a mathematical tie even if the two sums differ by a rounding error.
  const leader = Math.abs(scores.cedar - scores.birch) < 1e-10 ? 'tie' : ranked[0].id
  return [weight + ':1', scores.cedar.toFixed(2), scores.birch.toFixed(2), leader].join('\t')
})

console.log('weight\tcedar\tbirch\tleader')
for (const line of reports) console.log(line)
for (const model of baseline.excluded) {
  const reasons = model.details.filter(d => d.status !== 'fresh').map(d => d.metric + ' ' + d.status)
  console.log('Excluded throughout: ' + model.id + ' (' + reasons.join(', ') + ')')
}
