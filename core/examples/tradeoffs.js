import { compare } from '../index.js'

// A witness matches or beats this model on all normalized metrics and improves
// at least one. Positive weights cannot reverse that comparison. Keeping a
// model on the frontier does not guarantee that it will win a weighted sum.
export function tradeoffs(snapshot) {
  const { ranked } = compare(snapshot)
  return ranked.map(model => {
    for (const candidate of ranked) {
      if (model === candidate) continue
      const better = []
      const matchesOrBeats = candidate.details.every((detail, i) => {
        const baseline = model.details[i].normalized
        if (detail.normalized > baseline) better.push(detail.metric)
        return detail.normalized >= baseline
      })
      if (matchesOrBeats && better.length) {
        return { id: model.id, alternative: candidate.id, better }
      }
    }
    return { id: model.id, alternative: null, better: [] }
  })
}
