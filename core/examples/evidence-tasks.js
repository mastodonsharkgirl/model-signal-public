import { compare } from '../index.js'

// Only emit validated IDs, fixed labels, dates and counts. Evidence links,
// measured values and free-form units stay in the original snapshot.
export function evidenceTasksCsv(snapshot) {
  const { asOf, maxAgeDays, excluded } = compare(snapshot)
  const rows = [['as_of', 'max_age_days', 'model_id', 'updates_needed', 'metric_id',
    'status', 'action', 'observed_on', 'age_days']]

  // Core orders excluded models and their details by ID. A stable sort keeps
  // that order for models with the same number of outstanding measurements.
  const groups = excluded.map(({ id, details }) => ({
    id, gaps: details.filter(row => row.status === 'stale' || row.status === 'missing')
  })).sort((a, b) => a.gaps.length - b.gaps.length)

  for (const { id, gaps } of groups) {
    for (const gap of gaps) {
      const action = gap.status === 'missing' ? 'measure' : 'refresh'
      rows.push([asOf, maxAgeDays, id, gaps.length, gap.metric, gap.status, action,
        gap.observedOn, gap.ageDays])
    }
  }
  const field = value => '"' + String(value ?? '').replaceAll('"', '""') + '"'
  return rows.map(row => row.map(field).join(',')).join('\r\n') + '\r\n'
}
