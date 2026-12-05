export interface Model {
  /** Opaque selection key; repeated publisher labels use a rank-based row key. */
  id: string;
  /** Exact publisher model identifier, including inference configuration. */
  name: string;
  organization: string;
  license: string | null;
  sourceRank: number;
  score: number;
  lower: number;
  upper: number;
  count: number;
  countLabel: 'votes' | 'observations' | 'sessions';
}

export interface Board {
  id: string;
  config: string;
  category: string;
  title: string;
  sourceUrl: string;
  publishedAt: string;
  metricLabel: 'Demo score' | 'Demo agent score';
  models: Model[];
}

export interface NewsItem {
  title: string;
  url: string;
  publisher: 'Google DeepMind' | 'Hugging Face';
  publishedAt: string;
}

export interface HistorySnapshot {
  checkedAt: string;
  datasetRevision: string;
  boards: Array<{ id: string; models: Array<Pick<Model, 'id' | 'sourceRank' | 'score' | 'lower' | 'upper' | 'count'>> }>;
}

export interface Snapshot {
  schemaVersion: 1;
  checkedAt: string;
  datasetRevision: string;
  sourceStatus: 'live' | 'bootstrap' | 'stale';
  boards: Board[];
  news: NewsItem[];
  newsStatus: 'live' | 'partial' | 'preserved' | 'unavailable';
  history: HistorySnapshot[];
}
