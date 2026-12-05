/*
 * This marked function is deliberately plain JavaScript. The workflow generator
 * copies it into n8n Code nodes, while the site and local collector import the
 * exports below. Keeping one executable contract prevents source validation
 * rules from drifting between the three runtimes.
 */
/* n8n-contract:start */
function createModelSignalContract() {
  const SYNTHETIC_SOURCE_URL = 'https://example.invalid/model-signal-synthetic';
  const MAX_PAYLOAD_BYTES = 1_048_576;
  const MAX_MODELS_PER_BOARD = 500;
  const MAX_HISTORY = 14;
  const BOARD_SPECS = [
    { config: 'text_style_control', category: 'overall', title: 'Overall' },
    { config: 'text_style_control', category: 'coding', title: 'Coding' },
    { config: 'webdev', category: 'overall', title: 'Overall' },
    { config: 'document', category: 'overall', title: 'Overall' },
    { config: 'search', category: 'overall', title: 'Overall' },
    { config: 'text_to_video', category: 'overall', title: 'Overall' },
    { config: 'image_to_video', category: 'overall', title: 'Overall' },
    { config: 'video_edit', category: 'overall', title: 'Overall' },
    { config: 'text_to_image', category: 'overall', title: 'Overall' },
    { config: 'agent', category: 'overall', title: 'Overall' }
  ];
  const ALLOWED_NEWS = {
    'Google DeepMind': 'deepmind.google',
    'Hugging Face': 'huggingface.co'
  };
  const SHA40 = /^[0-9a-f]{40}$/;

  const fail = (message) => { throw new Error(`Model Signal: ${message}`); };
  const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
  const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
  const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);
  const isInteger = (value) => Number.isInteger(value);
  const boardId = (config, category) => `${config}/${category}`;
  const expectedBoardIds = () => BOARD_SPECS.map((spec) => boardId(spec.config, spec.category));

  function assertRecord(value, label) {
    if (!isRecord(value)) fail(`${label} must be an object`);
    return value;
  }

  function assertExactKeys(value, keys, label) {
    const actual = Object.keys(value);
    if (actual.length !== keys.length || actual.some((key) => !keys.includes(key))) fail(`${label} has unexpected fields`);
  }

  function assertText(value, label, maximum = 300) {
    if (typeof value !== 'string' || !value.trim() || value.length > maximum) fail(`${label} must be non-empty text`);
    return value;
  }

  function assertFinite(value, label) {
    if (!isFiniteNumber(value)) fail(`${label} must be a finite number`);
    return value;
  }

  function assertCount(value, label) {
    if (!isFiniteNumber(value) || !isInteger(value) || value < 0) fail(`${label} must be a non-negative integer`);
    return value;
  }

  function assertRank(value, label) {
    if (!isFiniteNumber(value) || !isInteger(value) || value < 1 || value > MAX_MODELS_PER_BOARD) fail(`${label} must be an integer from 1 to ${MAX_MODELS_PER_BOARD}`);
    return value;
  }

  function assertOrganization(value, label) {
    // Some publisher rows omit the provider. Preserve that absence without
    // guessing an organization from the model name.
    if (typeof value !== 'string' || value.length > 300) fail(`${label} must be bounded text`);
    return value;
  }

  function dateOnly(value, label, now = new Date()) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) fail(`${label} must be an ISO date`);
    const parsed = new Date(`${value}T00:00:00.000Z`);
    if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) fail(`${label} is not a real date`);
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    if (parsed.getTime() > today.getTime()) fail(`${label} cannot be in the future`);
    return value;
  }

  function timestamp(value, label, now = new Date()) {
    if (typeof value !== 'string') fail(`${label} must be an ISO timestamp`);
    const parsed = new Date(value);
    if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== value) fail(`${label} must be a canonical UTC timestamp`);
    if (parsed.getTime() > now.getTime()) fail(`${label} cannot be in the future`);
    return value;
  }

  function assertRevision(value, label) {
    const revision = assertText(value, label, 40);
    if (!SHA40.test(revision)) fail(`${label} must be a 40-character lowercase SHA`);
    return revision;
  }

  function expectedSpec(config, category) {
    const spec = BOARD_SPECS.find((candidate) => candidate.config === config && candidate.category === category);
    if (!spec) fail(`unexpected board configuration ${config}/${category}`);
    return spec;
  }

  function validateEnvelope(value, label) {
    const envelope = assertRecord(value, label);
    assertExactKeys(envelope, ['row_idx', 'row', 'truncated_cells'], label);
    if (!isInteger(envelope.row_idx) || envelope.row_idx < 0) fail(`${label} has an invalid row_idx`);
    assertRecord(envelope.row, `${label}.row`);
    if (!Array.isArray(envelope.truncated_cells) || envelope.truncated_cells.length !== 0) fail(`${label} has truncated cells`);
    return envelope;
  }

  function validateCompleteRows(response, label) {
    const source = assertRecord(response, label);
    if (source.partial !== false) fail(`${label} is partial`);
    if (!isInteger(source.num_rows_total) || source.num_rows_total < 1) fail(`${label} has an invalid total`);
    if (!Array.isArray(source.rows) || source.rows.length !== source.num_rows_total) fail(`${label} is not complete`);
    const seen = new Set();
    const rows = source.rows.map((entry, index) => {
      const envelope = validateEnvelope(entry, `${label}.rows[${index}]`);
      if (seen.has(envelope.row_idx)) fail(`${label} has duplicate row indexes`);
      seen.add(envelope.row_idx);
      return envelope;
    }).sort((left, right) => left.row_idx - right.row_idx);
    for (let index = 0; index < rows.length; index += 1) {
      if (rows[index].row_idx !== index) fail(`${label} has non-contiguous row indexes`);
    }
    return rows;
  }

  function responseHeader(response, wanted) {
    if (!isRecord(response.headers)) return undefined;
    const key = Object.keys(response.headers).find((candidate) => candidate.toLowerCase() === wanted.toLowerCase());
    const value = key ? response.headers[key] : undefined;
    return Array.isArray(value) ? value[0] : value;
  }

  function validateArenaPages(config, pages, expectedRevision) {
    if (!BOARD_SPECS.some((spec) => spec.config === config)) fail(`unexpected Arena config ${config}`);
    assertRevision(expectedRevision, 'dataset revision');
    if (!Array.isArray(pages) || pages.length === 0 || pages.length > 150) fail(`${config} has an invalid page count`);
    let total;
    const rows = [];
    pages.forEach((page, pageIndex) => {
      const item = assertRecord(page, `${config} page ${pageIndex + 1}`);
      if (item.statusCode !== 200) fail(`${config} page ${pageIndex + 1} did not return 200`);
      if (responseHeader(item, 'x-revision') !== expectedRevision) fail(`${config} page ${pageIndex + 1} has a different dataset revision`);
      const body = assertRecord(item.body, `${config} page ${pageIndex + 1} body`);
      if (body.partial !== false) fail(`${config} page ${pageIndex + 1} is partial`);
      if (!isInteger(body.num_rows_total) || body.num_rows_total < 1) fail(`${config} page ${pageIndex + 1} has an invalid total`);
      if (total === undefined) total = body.num_rows_total;
      if (body.num_rows_total !== total) fail(`${config} pages disagree on their total`);
      if (!Array.isArray(body.rows)) fail(`${config} page ${pageIndex + 1} has no rows`);
      rows.push(...body.rows);
    });
    if (pages.length !== Math.ceil(total / 100)) fail(`${config} has an incomplete page count`);
    if (rows.length !== total) fail(`${config} does not contain every source row`);
    const complete = { partial: false, num_rows_total: total, rows };
    validateCompleteRows(complete, config);
    return { config, revision: expectedRevision, ...complete };
  }

  function normalizeBoard(category, config, response, now = new Date()) {
    const spec = expectedSpec(config, category);
    const rows = validateCompleteRows(response, `${config}/${category}`);
    const categoryRows = [];
    let sawOtherCategory = false;
    rows.forEach((envelope) => {
      const row = envelope.row;
      if (own(row, '_config') && row._config !== config) fail(`${config}/${category} has a wrong config`);
      if (row.category !== category) {
        sawOtherCategory = true;
        return;
      }
      if (!isInteger(row.rank) || row.rank < 1) fail(`${config}/${category} has an invalid rank`);
      categoryRows.push(row);
    });
    if (categoryRows.length === 0) fail(`${config}/${category} ${sawOtherCategory ? 'has a wrong category' : 'has no source rows'}`);
    const selectedLimit = Math.min(MAX_MODELS_PER_BOARD, categoryRows.length);
    const selected = categoryRows.filter((row) => row.rank <= MAX_MODELS_PER_BOARD);
    if (selected.length !== selectedLimit) fail(`${config}/${category} does not contain every published rank through ${selectedLimit}`);
    const selectedRanks = new Set(selected.map((row) => row.rank));
    if (selectedRanks.size !== selected.length) fail(`${config}/${category} has duplicate published ranks`);
    for (let rank = 1; rank <= selectedLimit; rank += 1) {
      if (!selectedRanks.has(rank)) fail(`${config}/${category} has non-contiguous published ranks`);
    }
    const identities = new Set();
    const labelCounts = new Map();
    selected.forEach((row) => labelCounts.set(row.model_name, (labelCounts.get(row.model_name) ?? 0) + 1));
    const dates = new Set();
    const agent = config === 'agent';
    const forbiddenMetricKeys = agent
      ? ['rating', 'rating_lower', 'rating_upper', 'vote_count']
      : ['score', 'score_ci_lower', 'score_ci_upper', 'observation_count', 'session_count'];
    const models = selected.map((row, index) => {
      const name = assertText(row.model_name, `${config}/${category} model ${index + 1} id`);
      // The publisher occasionally repeats a label with different source rows.
      // Selection keys distinguish those rows; name remains the exact source ID.
      const id = labelCounts.get(name) > 1 ? `arena-row:${row.rank}` : name;
      if (identities.has(id)) fail(`${config}/${category} has duplicate model identities`);
      identities.add(id);
      const rank = assertRank(row.rank, `${config}/${category} model ${id} rank`);
      if (forbiddenMetricKeys.some((key) => own(row, key))) fail(`${config}/${category} model ${id} has the wrong metric family`);
      const score = assertFinite(agent ? row.score : row.rating, `${config}/${category} model ${id} score`);
      const lower = assertFinite(agent ? row.score_ci_lower : row.rating_lower, `${config}/${category} model ${id} lower bound`);
      const upper = assertFinite(agent ? row.score_ci_upper : row.rating_upper, `${config}/${category} model ${id} upper bound`);
      const count = assertCount(agent ? row.observation_count : row.vote_count, `${config}/${category} model ${id} count`);
      if (agent && own(row, 'session_count')) assertCount(row.session_count, `${config}/${category} model ${id} session count`);
      if (lower > score || score > upper) fail(`${config}/${category} model ${id} has invalid bounds`);
      const publishedAt = dateOnly(row.leaderboard_publish_date, `${config}/${category} publisher date`, now);
      dates.add(publishedAt);
      assertOrganization(row.organization, `${config}/${category} model ${id} organization`);
      if (row.license !== null && row.license !== undefined && typeof row.license !== 'string') fail(`${config}/${category} model ${id} has an invalid license`);
      return {
        id,
        name,
        organization: row.organization,
        license: typeof row.license === 'string' ? row.license : null,
        sourceRank: rank,
        score,
        lower,
        upper,
        count,
        countLabel: agent ? 'observations' : 'votes'
      };
    }).sort((left, right) => left.sourceRank - right.sourceRank);
    models.forEach((model, index) => {
      if (model.sourceRank !== index + 1) fail(`${config}/${category} did not preserve contiguous published ranks`);
    });
    if (dates.size !== 1) fail(`${config}/${category} has inconsistent publisher dates`);
    return {
      id: boardId(config, category),
      config,
      category,
      title: spec.title,
      sourceUrl: SYNTHETIC_SOURCE_URL,
      publishedAt: [...dates][0],
      metricLabel: models[0].countLabel === 'observations' ? 'Demo agent score' : 'Demo score',
      models
    };
  }

  function normalizeArenaConfigs(configResponses, now = new Date()) {
    const source = assertRecord(configResponses, 'Arena source responses');
    const expectedConfigs = [...new Set(BOARD_SPECS.map((spec) => spec.config))];
    const keys = Object.keys(source);
    if (keys.length !== expectedConfigs.length || keys.some((key) => !expectedConfigs.includes(key))) fail('Arena source responses do not have the exact expected configs');
    return BOARD_SPECS.map((spec) => normalizeBoard(spec.category, spec.config, source[spec.config], now));
  }

  function canonicalNewsUrl(value, publisher) {
    if (typeof value !== 'string') fail(`${publisher} news URL is missing`);
    const allowedHost = ALLOWED_NEWS[publisher];
    const match = value.trim().match(/^https:\/\/([a-z0-9.-]+)(\/[^?#\s]*)?(?:\?[^#\s]*)?(?:#[^\s]*)?$/i);
    if (!allowedHost || !match || match[1].toLowerCase() !== allowedHost) fail(`${publisher} news URL is unsafe`);
    const path = match[2] || '/';
    if (path.includes('\\') || path.split('/').some((segment) => segment === '.' || segment === '..')) fail(`${publisher} news URL is not canonical`);
    return `https://${allowedHost}${path}`;
  }

  function cleanXmlText(value) {
    return value
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, '$1')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function xmlTag(block, tagNames) {
    for (const tag of tagNames) {
      const match = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
      if (match) return cleanXmlText(match[1]);
    }
    return '';
  }

  function xmlLink(block) {
    const attribute = block.match(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*>/i);
    return attribute ? cleanXmlText(attribute[1]) : xmlTag(block, ['link']);
  }

  function parseOfficialRss(body, publisher, now = new Date()) {
    if (typeof body !== 'string' || body.length === 0 || body.length > 2_000_000) fail(`${publisher} news feed is unavailable`);
    const entries = [...body.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((match) => match[2]);
    const headlines = [];
    const seen = new Set();
    entries.forEach((entry) => {
      if (headlines.length >= 8) return;
      try {
        const title = xmlTag(entry, ['title']);
        if (!title || title.length > 200) return;
        const url = canonicalNewsUrl(xmlLink(entry), publisher);
        const rawDate = xmlTag(entry, ['pubDate', 'published', 'updated']);
        const date = new Date(rawDate);
        if (!Number.isFinite(date.getTime())) return;
        const publishedAt = date.toISOString().slice(0, 10);
        dateOnly(publishedAt, `${publisher} news date`, now);
        if (seen.has(url)) return;
        seen.add(url);
        headlines.push({ title, url, publisher, publishedAt });
      } catch {
        // A single malformed feed item must not make a known-good source unusable.
      }
    });
    if (headlines.length === 0) fail(`${publisher} news feed has no valid headlines`);
    return headlines;
  }

  function parseNewsResponse(response, publisher, now = new Date()) {
    const source = assertRecord(response, `${publisher} news response`);
    if (source.statusCode !== 200) fail(`${publisher} news response was not successful`);
    return parseOfficialRss(source.body, publisher, now);
  }

  function collectNews(feeds, previousNews, now = new Date()) {
    const results = [];
    let failures = 0;
    feeds.forEach((feed) => {
      try { results.push(...parseNewsResponse(feed.response, feed.publisher, now)); } catch { failures += 1; }
    });
    if (failures > 0 && Array.isArray(previousNews) && previousNews.length > 0) return { news: previousNews, newsStatus: 'preserved' };
    const unique = new Map();
    results.forEach((item) => unique.set(item.url, item));
    const news = [...unique.values()].sort((left, right) => right.publishedAt.localeCompare(left.publishedAt) || left.url.localeCompare(right.url)).slice(0, 15);
    if (failures > 0) return { news, newsStatus: news.length ? 'partial' : 'unavailable' };
    return { news, newsStatus: 'live' };
  }

  function validateModel(value, label) {
    const model = assertRecord(value, label);
    assertExactKeys(model, ['id', 'name', 'organization', 'license', 'sourceRank', 'score', 'lower', 'upper', 'count', 'countLabel'], label);
    const id = assertText(model.id, `${label}.id`);
    const name = assertText(model.name, `${label}.name`);
    const organization = assertOrganization(model.organization, `${label}.organization`);
    if (model.license !== null && typeof model.license !== 'string') fail(`${label}.license is invalid`);
    const sourceRank = assertRank(model.sourceRank, `${label}.sourceRank`);
    const score = assertFinite(model.score, `${label}.score`);
    const lower = assertFinite(model.lower, `${label}.lower`);
    const upper = assertFinite(model.upper, `${label}.upper`);
    if (lower > score || score > upper) fail(`${label} has invalid score bounds`);
    const count = assertCount(model.count, `${label}.count`);
    if (!['votes', 'observations', 'sessions'].includes(model.countLabel)) fail(`${label}.countLabel is invalid`);
    return { id, name, organization, license: model.license, sourceRank, score, lower, upper, count, countLabel: model.countLabel };
  }

  function validateBoard(value, now = new Date()) {
    const board = assertRecord(value, 'board');
    assertExactKeys(board, ['id', 'config', 'category', 'title', 'sourceUrl', 'publishedAt', 'metricLabel', 'models'], 'board');
    const spec = expectedSpec(board.config, board.category);
    if (board.id !== boardId(spec.config, spec.category)) fail('board configuration does not match an expected board');
    if (board.title !== spec.title) fail('board title does not match its configured board');
    if (board.sourceUrl !== SYNTHETIC_SOURCE_URL) fail('board source URL is invalid');
    const publishedAt = dateOnly(board.publishedAt, 'board publisher date', now);
    if (!Array.isArray(board.models) || board.models.length === 0 || board.models.length > MAX_MODELS_PER_BOARD) fail('board has an invalid model list');
    const models = board.models.map((model, index) => validateModel(model, `board model ${index + 1}`));
    if (new Set(models.map((model) => model.id)).size !== models.length) fail('board has duplicate model identities');
    if (new Set(models.map((model) => model.sourceRank)).size !== models.length || models.some((model, index) => model.sourceRank !== index + 1)) fail('board does not preserve unique contiguous publisher ranks');
    const observationBoard = models.every((model) => model.countLabel === 'observations');
    const ratingBoard = models.every((model) => model.countLabel === 'votes');
    if (!observationBoard && !ratingBoard) fail('board mixes incompatible count labels');
    if ((board.config === 'agent' && !observationBoard) || (board.config !== 'agent' && !ratingBoard)) fail('board metric family does not match its config');
    const metricLabel = observationBoard ? 'Demo agent score' : 'Demo score';
    if (board.metricLabel !== metricLabel) fail('board metric label is invalid');
    return { id: board.id, config: board.config, category: board.category, title: board.title, sourceUrl: board.sourceUrl, publishedAt, metricLabel, models };
  }

  function assertExactBoards(boards, now = new Date()) {
    if (!Array.isArray(boards) || boards.length !== BOARD_SPECS.length) fail('snapshot does not have exactly ten boards');
    const canonical = boards.map((board) => validateBoard(board, now));
    const ids = canonical.map((board) => board.id);
    if (new Set(ids).size !== ids.length || ids.some((id, index) => id !== expectedBoardIds()[index])) fail('snapshot board configuration does not match the expected boards');
    return canonical;
  }

  function validateNewsItem(value, now = new Date()) {
    const item = assertRecord(value, 'news item');
    assertExactKeys(item, ['title', 'url', 'publisher', 'publishedAt'], 'news item');
    const publisher = assertText(item.publisher, 'news publisher', 60);
    if (!own(ALLOWED_NEWS, publisher)) fail('news publisher is not allowed');
    const title = assertText(item.title, 'news title', 200);
    const url = canonicalNewsUrl(item.url, publisher);
    if (item.url !== url) fail('news URL is not canonical');
    const publishedAt = dateOnly(item.publishedAt, 'news publication date', now);
    return { title, url, publisher, publishedAt };
  }

  function historyProjection(snapshot) {
    return {
      checkedAt: snapshot.checkedAt,
      datasetRevision: snapshot.datasetRevision,
      boards: snapshot.boards.map((board) => ({
        id: board.id,
        models: board.models.map((model) => ({
          id: model.id,
          sourceRank: model.sourceRank,
          score: model.score,
          lower: model.lower,
          upper: model.upper,
          count: model.count
        }))
      }))
    };
  }

  function validateHistorySnapshot(value, now = new Date()) {
    const history = assertRecord(value, 'history snapshot');
    assertExactKeys(history, ['checkedAt', 'datasetRevision', 'boards'], 'history snapshot');
    const checkedAt = timestamp(history.checkedAt, 'history checkedAt', now);
    const datasetRevision = assertRevision(history.datasetRevision, 'history dataset revision');
    if (!Array.isArray(history.boards) || history.boards.length !== BOARD_SPECS.length) fail('history snapshot does not have exactly ten boards');
    const boards = history.boards.map((board, boardIndex) => {
      const source = assertRecord(board, `history board ${boardIndex + 1}`);
      assertExactKeys(source, ['id', 'models'], `history board ${boardIndex + 1}`);
      if (source.id !== expectedBoardIds()[boardIndex] || !Array.isArray(source.models) || source.models.length === 0 || source.models.length > MAX_MODELS_PER_BOARD) fail('history board is invalid');
      const models = source.models.map((model, modelIndex) => {
        const entry = assertRecord(model, `history model ${modelIndex + 1}`);
        assertExactKeys(entry, ['id', 'sourceRank', 'score', 'lower', 'upper', 'count'], `history model ${modelIndex + 1}`);
        const id = assertText(entry.id, 'history model id');
        const sourceRank = assertRank(entry.sourceRank, 'history model rank');
        const score = assertFinite(entry.score, 'history model score');
        const lower = assertFinite(entry.lower, 'history model lower');
        const upper = assertFinite(entry.upper, 'history model upper');
        if (lower > score || score > upper) fail('history model has invalid bounds');
        const count = assertCount(entry.count, 'history model count');
        return { id, sourceRank, score, lower, upper, count };
      });
      if (new Set(models.map((model) => model.id)).size !== models.length || new Set(models.map((model) => model.sourceRank)).size !== models.length || models.some((model, modelIndex) => model.sourceRank !== modelIndex + 1)) fail('history board has invalid publisher ranks');
      return { id: source.id, models };
    });
    return { checkedAt, datasetRevision, boards };
  }

  function validateSnapshot(value, now = new Date()) {
    const snapshot = assertRecord(value, 'snapshot');
    if (!own(snapshot, 'newsStatus')) fail('snapshot news status is missing');
    assertExactKeys(snapshot, ['schemaVersion', 'checkedAt', 'datasetRevision', 'sourceStatus', 'boards', 'news', 'newsStatus', 'history'], 'snapshot');
    if (snapshot.schemaVersion !== 1) fail('snapshot schema version is invalid');
    const checkedAt = timestamp(snapshot.checkedAt, 'snapshot checkedAt', now);
    const datasetRevision = assertRevision(snapshot.datasetRevision, 'snapshot dataset revision');
    if (!['live', 'bootstrap', 'stale'].includes(snapshot.sourceStatus)) fail('snapshot source status is invalid');
    const boards = assertExactBoards(snapshot.boards, now);
    if (!Array.isArray(snapshot.news) || snapshot.news.length > 15) fail('snapshot news is invalid');
    const news = snapshot.news.map((item) => validateNewsItem(item, now));
    if (new Set(news.map((item) => item.url)).size !== news.length) fail('snapshot news has duplicate URLs');
    if (!['live', 'partial', 'preserved', 'unavailable'].includes(snapshot.newsStatus)) fail('snapshot news status is invalid');
    if (!Array.isArray(snapshot.history) || snapshot.history.length > MAX_HISTORY) fail('snapshot history is invalid');
    const history = snapshot.history.map((item) => validateHistorySnapshot(item, now));
    history.forEach((item, index) => {
      const itemTime = new Date(item.checkedAt).getTime();
      if (itemTime >= new Date(checkedAt).getTime()) fail('history checkedAt must be earlier than the current snapshot');
      if (index > 0 && new Date(history[index - 1].checkedAt).getTime() >= itemTime) fail('history checkedAt values must be strictly increasing');
    });
    return { schemaVersion: 1, checkedAt, datasetRevision, sourceStatus: snapshot.sourceStatus, boards, news, newsStatus: snapshot.newsStatus, history };
  }

  function boardContentChanged(previousBoards, nextBoards) {
    if (previousBoards.length !== nextBoards.length) return true;
    return previousBoards.some((previous, boardIndex) => {
      const next = nextBoards[boardIndex];
      if (!next || previous.id !== next.id || previous.models.length !== next.models.length) return true;
      return previous.models.some((model, modelIndex) => {
        const candidate = next.models[modelIndex];
        return !candidate || model.id !== candidate.id || model.sourceRank !== candidate.sourceRank || model.score !== candidate.score || model.lower !== candidate.lower || model.upper !== candidate.upper || model.count !== candidate.count || model.countLabel !== candidate.countLabel;
      });
    });
  }

  function buildSnapshot({ previous, boards, datasetRevision, checkedAt, feeds, now = new Date() }) {
    const prior = previous === null || previous === undefined ? null : validateSnapshot(previous, now);
    const nextCheckedAt = timestamp(checkedAt, 'snapshot checkedAt', now);
    assertRevision(datasetRevision, 'snapshot dataset revision');
    if (prior && new Date(nextCheckedAt).getTime() <= new Date(prior.checkedAt).getTime()) fail('snapshot checkedAt must be later than the prior check');
    const canonicalBoards = assertExactBoards(boards, now);
    const news = collectNews(Array.isArray(feeds) ? feeds : [], prior ? prior.news : [], now);
    const history = prior ? [...prior.history] : [];
    if (prior && boardContentChanged(prior.boards, canonicalBoards)) history.push(historyProjection(prior));
    const next = validateSnapshot({
      schemaVersion: 1,
      checkedAt: nextCheckedAt,
      datasetRevision,
      sourceStatus: 'live',
      boards: canonicalBoards,
      news: news.news,
      newsStatus: news.newsStatus,
      history: history.slice(-MAX_HISTORY)
    }, now);
    // Keep the current published rows first. Older projections are optional and
    // must not prevent a larger, valid board from being published atomically.
    while (new TextEncoder().encode(JSON.stringify(next)).byteLength > MAX_PAYLOAD_BYTES && next.history.length) {
      next.history.shift();
    }
    serializeSnapshot(next, now);
    return next;
  }

  function parsePreviousRow(value, now = new Date()) {
    const row = assertRecord(value, 'latest snapshot row');
    if (row.id !== 1 || row.key !== 'latest') fail('latest snapshot row is missing or has the wrong identity');
    if (row.payload === null || row.payload === undefined) return null;
    if (typeof row.payload !== 'string') fail('latest snapshot payload is not a string');
    let parsed;
    try { parsed = JSON.parse(row.payload); } catch { fail('latest snapshot payload is corrupt'); }
    return validateSnapshot(parsed, now);
  }

  function serializeSnapshot(snapshot, now = new Date()) {
    const payload = JSON.stringify(validateSnapshot(snapshot, now));
    if (new TextEncoder().encode(payload).byteLength > MAX_PAYLOAD_BYTES) fail('snapshot exceeds the one MiB payload limit');
    return payload;
  }

  return {
    SYNTHETIC_SOURCE_URL,
    BOARD_SPECS,
    MAX_PAYLOAD_BYTES,
    normalizeBoard,
    normalizeArenaConfigs,
    validateArenaPages,
    validateSnapshot,
    parsePreviousRow,
    buildSnapshot,
    serializeSnapshot,
    parseOfficialRss,
    collectNews,
    boardContentChanged,
    historyProjection
  };
}
/* n8n-contract:end */

const contract = createModelSignalContract();

export const SYNTHETIC_SOURCE_URL = contract.SYNTHETIC_SOURCE_URL;
export const BOARD_SPECS = contract.BOARD_SPECS;
export const MAX_PAYLOAD_BYTES = contract.MAX_PAYLOAD_BYTES;
export const normalizeBoard = contract.normalizeBoard;
export const normalizeArenaConfigs = contract.normalizeArenaConfigs;
export const validateArenaPages = contract.validateArenaPages;
export const validateSnapshot = contract.validateSnapshot;
export const parsePreviousRow = contract.parsePreviousRow;
export const buildSnapshot = contract.buildSnapshot;
export const serializeSnapshot = contract.serializeSnapshot;
export const parseOfficialRss = contract.parseOfficialRss;
export const collectNews = contract.collectNews;
export const boardContentChanged = contract.boardContentChanged;
export const historyProjection = contract.historyProjection;
