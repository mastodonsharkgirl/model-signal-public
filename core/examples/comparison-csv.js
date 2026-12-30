import { compare } from '../index.js'

// One row per model and metric. IDs are validated by Core and start with an
// ASCII letter or digit. Exclude free-form units and potentially private URLs.
export function comparisonCsv(snapshot) {
  const { asOf, maxAgeDays, ranked, excluded } = compare(snapshot)
  const fields = ['as_of', 'max_age_days', 'model_id', 'eligible', 'score', 'metric_id',
    'status', 'observed_on', 'age_days', 'value', 'normalized', 'weighted_points']
  const rows = [fields]
  for (const model of [...ranked, ...excluded]) {
    for (const item of model.details) {
      rows.push([asOf, maxAgeDays, model.id, model.score !== null, model.score, item.metric,
        item.status, item.observedOn, item.ageDays, item.value, item.normalized, item.contribution])
    }
  }
  const field = value => '"' + String(value ?? '').replaceAll('"', '""') + '"'
  return rows.map(row => row.map(field).join(',')).join('\r\n') + '\r\n'
}
