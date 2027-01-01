import { compare } from '../index.js'

// A witness matches or beats this model on all measured metrics and improves
// at least one. Positive weights cannot reverse that comparison. Keeping a
// model on the frontier does not guarantee that it will win a weighted sum.
export function tradeoffs(snapshot) {
  const { ranked, metrics } = compare(snapshot)
  return ranked.map(model => {
    for (const candidate of ranked) {
      if (model === candidate) continue
      const better = []
      const matchesOrBeats = candidate.details.every((detail, i) => {
        // Normalization can round distinct measurements to the same score.
        // Core returns metrics and fresh details in the same metric ID order.
        const baseline = model.details[i].value
        if (detail.value === baseline) return true
        const improved = metrics[i].direction === 'higher'
          ? detail.value > baseline
          : detail.value < baseline
        if (improved) better.push(detail.metric)
        return improved
      })
      if (matchesOrBeats && better.length) {
        return { id: model.id, alternative: candidate.id, better }
      }
    }
    return { id: model.id, alternative: null, better: [] }
  })
}
