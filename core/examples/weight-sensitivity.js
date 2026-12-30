import { compare } from '../index.js'

// Recompute the whole field. A third model can overtake both initial leaders.
// Use weightSensitivity(snapshot) with the same input accepted by compare().
export function weightSensitivity(snapshot) {
  const report = compare(snapshot)
  const leaders = ranked => ranked.filter(row => row.score === ranked[0]?.score).map(row => row.id)
  const original = leaders(report.ranked)
  if (report.ranked.length < 2 || report.metrics.length < 2) return []
  return report.metrics.flatMap(metric => [0.5, 2].map(factor => {
    const weight = metric.weight * factor
    const base = { metric: metric.id, factor }
    const metrics = report.metrics.map(m => m.id === metric.id ? { ...m, weight } : m)
    // Reject underflow and overflow without silently altering other weights.
    if (weight === 0 || !Number.isFinite(metrics.reduce((sum, m) => sum + m.weight, 0))) {
      return { ...base, available: false, leaders: [], changed: null }
    }
    const next = leaders(compare({ ...snapshot, metrics }).ranked)
    return { ...base, available: true, leaders: next,
      changed: next.length !== original.length || next.some((id, i) => id !== original[i]) }
  }))
}
