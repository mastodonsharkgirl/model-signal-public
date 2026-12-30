import { compare } from './index.js'

function points(value) {
  const rounded = Number(value.toPrecision(6))
  return rounded + (Math.abs(rounded) === 1 ? ' point' : ' points')
}
const days = n => n + (n === 1 ? ' day' : ' days')

function crossover(metrics, ranked) {
  if (metrics.length !== 2 || ranked.length !== 2) return []
  const [first, second] = ranked
  const [a, b] = first.details.map((d, i) => d.normalized - second.details[i].normalized)
  // At a tie, weight A * a + weight B * b = 0. Both weights must be positive.
  if (!a || !b || Math.sign(a) === Math.sign(b)) return []
  const ratio = -b / a
  if (!Number.isFinite(ratio) || ratio === 0) return []
  const [above, below] = a > 0 ? [first, second] : [second, first]
  return [
    '',
    `Break-even weight ratio (${metrics[0].id} / ${metrics[1].id}) is approximately ${ratio}.`,
    `Above that ratio ${above.id} leads. Below it ${below.id} leads.`
  ]
}

function decision(ranked) {
  const [first, second] = ranked
  if (!first) return 'No model qualifies. Check the evidence gaps below.'
  if (!second) return `Only ${first.id} qualifies. There is no head-to-head result.`
  if (first.score === second.score) {
    const leaders = ranked.filter(m => m.score === first.score)
    return 'Tied for first — ' + leaders.map(m => m.id).join(', ') + '.'
  }
  return `${first.id} leads ${second.id} by ${points(first.score - second.score)}.`
}

// An observation still qualifies on the limit itself. The oldest one expires first.
function nextRefresh(model, asOf, maxAgeDays) {
  const oldest = model.details.reduce((a, b) => a.ageDays >= b.ageDays ? a : b)
  const remaining = maxAgeDays - oldest.ageDays + 1
  const day = Date.parse(asOf) + remaining * 86400000
  if (day > Date.parse('9999-12-31')) return model.id + ' — beyond the supported calendar'
  const date = new Date(day).toISOString().slice(0, 10)
  const expiring = model.details.filter(row => row.ageDays === oldest.ageDays)
  return model.id + ' — ' + date + ' (' + expiring.map(row => row.metric).join(', ') + ')'
}

/** Present the existing comparison as text without printing source URLs or free-form units. */
export function explain(snapshot) {
  const { asOf, maxAgeDays, metrics, ranked, excluded } = compare(snapshot)
  const lines = [
    `Model Signal | ${asOf} | Maximum observation age of ${days(maxAgeDays)}`,
    decision(ranked)
  ]
  if (ranked.length) {
    lines.push('', 'Scores out of 100')
    // Use one precision for the entire list, including ties beside a near-tie.
    const hiddenGap = ranked.some(({ score }, i) => i > 0 && score !== ranked[i - 1].score &&
      score.toFixed(2) === ranked[i - 1].score.toFixed(2))
    for (const model of ranked) {
      lines.push(`  ${model.id} ${hiddenGap ? model.score : model.score.toFixed(2)}`)
    }
  }
  if (ranked.length >= 2) {
    const [first, second] = ranked
    lines.push('', `Weighted differences (${first.id} minus ${second.id})`)
    for (const [i, metric] of metrics.entries()) {
      const delta = first.details[i].contribution - second.details[i].contribution
      lines.push(`  ${metric.id} (weight ${metric.weight}) ${delta > 0 ? '+' : ''}${points(delta)}`)
    }
    lines.push(...crossover(metrics, ranked))
  }
  if (ranked.length) {
    lines.push('', 'First day each score expires if evidence stays unchanged')
    for (const model of ranked) lines.push('  ' + nextRefresh(model, asOf, maxAgeDays))
  }
  if (excluded.length) {
    lines.push('', 'Excluded from scoring')
    for (const model of excluded) {
      const gaps = model.details.filter(d => d.status !== 'fresh').map(d =>
        d.status === 'missing' ? d.metric + ' missing' : `${d.metric} stale (${d.observedOn}, ${days(d.ageDays)} old)`)
      lines.push(`  ${model.id} - ${gaps.join(', ')}`)
    }
  }
  return lines.join('\n')
}
