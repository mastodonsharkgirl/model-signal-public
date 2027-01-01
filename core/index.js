function requireField(condition, path, message) {
  if (!condition) throw new TypeError(path + ': ' + message)
}

function record(value, path, fields) {
  requireField(value && typeof value === 'object' && !Array.isArray(value), path, 'expected object')
  for (const key of Object.keys(value)) {
    requireField(fields.includes(key), path + '.' + key, 'unknown field')
  }
  for (const key of fields) requireField(Object.hasOwn(value, key), path + '.' + key, 'required')
}

function list(value, path, allowEmpty = false) {
  requireField(Array.isArray(value) && (allowEmpty || value.length), path, 'invalid array length or type')
}

function identifier(id, path) {
  requireField(typeof id === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(id), path, 'invalid ID')
}

function day(value, path) {
  requireField(typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value), path, 'expected YYYY-MM-DD')
  const time = Date.parse(value)
  requireField(Number.isFinite(time) && new Date(time).toISOString().startsWith(value), path, 'invalid date')
  return time / 86400000
}

function checkMetric(metric, path) {
  record(metric, path, ['id', 'unit', 'min', 'max', 'direction', 'weight'])
  const { id, unit, min, max, direction, weight } = metric
  identifier(id, path + '.id')
  requireField(typeof unit === 'string' && unit.trim(), path + '.unit', 'expected nonempty unit')
  requireField(Number.isFinite(min) && Number.isFinite(max) && min < max && Number.isFinite(max - min),
    path, 'expected finite increasing bounds')
  requireField(['higher', 'lower'].includes(direction), path + '.direction', 'expected higher or lower')
  requireField(Number.isFinite(weight) && weight > 0, path + '.weight', 'expected positive finite weight')
}

function checkValue(value, { id, min, max }, path, modelId) {
  const context = (modelId ? modelId + ' / ' : '') + id
  requireField(Number.isFinite(value) && value >= min && value <= max, path,
    'outside declared scale or nonnumeric for ' + context + '. Enter a number from ' + min + ' to ' + max + ' inclusive.')
}

function scale(value, { min, max, direction }) {
  return ((direction === 'higher' ? value - min : max - value) / (max - min)) * 100
}

/** Return a utility score in [0, 100] on the supplied metric's scale. */
export function normalize(value, metric) {
  checkMetric(metric, 'metric')
  checkValue(value, metric, 'value')
  return scale(value, metric)
}

function validSource(source) {
  if (typeof source !== 'string' || !/^https:\/\/[^/\s]+/i.test(source) || /[\s\\\p{Cc}]/u.test(source)) return false
  try {
    const url = new URL(source)
    return !url.username && !url.password
  } catch {
    return false
  }
}

const byId = (a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0

function prepare(input) {
  record(input, 'snapshot', ['asOf', 'maxAgeDays', 'metrics', 'models'])
  const cutoff = day(input.asOf, 'asOf')
  requireField(Number.isSafeInteger(input.maxAgeDays) && input.maxAgeDays >= 0, 'maxAgeDays', 'expected nonnegative integer')
  list(input.metrics, 'metrics')
  const metrics = new Map()
  for (const [i, metric] of input.metrics.entries()) {
    const path = 'metrics[' + i + ']'
    checkMetric(metric, path)
    requireField(!metrics.has(metric.id), path + '.id', 'duplicate metric')
    metrics.set(metric.id, metric)
  }

  // The divisor must be the very same sum that passed the overflow check.
  const ordered = [...metrics.values()].sort(byId)
  let total = 0
  for (const metric of ordered) {
    total += metric.weight
    if (!Number.isFinite(total)) {
      throw new TypeError('metrics[' + input.metrics.indexOf(metric) + '].weight: weight sum overflow')
    }
  }

  list(input.models, 'models')
  const ids = new Set()
  for (const [i, model] of input.models.entries()) {
    const path = 'models[' + i + ']'
    record(model, path, ['id', 'observations'])
    identifier(model.id, path + '.id')
    requireField(!ids.has(model.id), path + '.id', 'duplicate model')
    ids.add(model.id)
    list(model.observations, path + '.observations', true)
    const seen = new Set()
    for (const [j, row] of model.observations.entries()) {
      const field = path + '.observations[' + j + ']'
      record(row, field, ['metric', 'value', 'source', 'observedOn'])
      requireField(metrics.has(row.metric), field + '.metric', 'unknown metric')
      requireField(!seen.has(row.metric), field + '.metric',
        'duplicate observation for ' + model.id + ' / ' + row.metric + '. Keep one measurement for this pair.')
      seen.add(row.metric)
      checkValue(row.value, metrics.get(row.metric), field + '.value', model.id)
      requireField(validSource(row.source), field + '.source', 'expected HTTPS URL without credentials, whitespace, backslashes or control characters')
      requireField(day(row.observedOn, field + '.observedOn') <= cutoff, field + '.observedOn',
        'after asOf for ' + model.id + ' / ' + row.metric + '. Use evidence dated ' + input.asOf + ' or earlier.')
    }
  }
  return { ordered, total }
}

/** Validate a snapshot or throw TypeError with the failing field path. */
export function validate(input) {
  prepare(input)
  return true
}

/** Rank only models with a fresh observation for every requested metric. */
export function compare(input) {
  const { ordered, total } = prepare(input)
  const { asOf, maxAgeDays } = input
  const cutoff = day(asOf, 'asOf')
  const metrics = ordered.map(({ id, unit, min, max, direction, weight }) =>
    ({ id, unit, min, max, direction, weight }))
  const ranked = []
  const excluded = []
  for (const { id, observations } of input.models) {
    const rows = new Map(observations.map(row => [row.metric, row]))
    const details = metrics.map(metric => {
      const row = rows.get(metric.id)
      if (!row) return { metric: metric.id, status: 'missing' }
      const { value, observedOn, source } = row
      const ageDays = cutoff - day(observedOn, 'observedOn')
      const evidence = { metric: metric.id, value, source, observedOn, ageDays }
      if (ageDays > maxAgeDays) return { ...evidence, status: 'stale' }
      const normalized = scale(value, metric)
      const contribution = normalized * (metric.weight / total)
      return { ...evidence, status: 'fresh', normalized, contribution }
    })
    if (details.every(d => d.status === 'fresh')) {
      const score = details.reduce((sum, d) => sum + d.contribution, 0)
      ranked.push({ id, score, details })
    } else {
      excluded.push({ id, score: null, details })
    }
  }
  ranked.sort((a, b) => b.score - a.score || byId(a, b))
  excluded.sort(byId)
  return { asOf, maxAgeDays, metrics, ranked, excluded }
}
