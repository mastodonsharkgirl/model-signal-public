import {
  BOARD_SPECS,
  buildSnapshot,
  MAX_PAYLOAD_BYTES,
  normalizeArenaConfigs,
  normalizeBoard as normalizeArenaBoard,
  parsePreviousRow,
  serializeSnapshot,
  validateArenaPages,
  validateSnapshot
} from './contract-runtime.mjs';
import type { Board, Snapshot } from './schema';

export { BOARD_SPECS, buildSnapshot, MAX_PAYLOAD_BYTES, normalizeArenaConfigs, parsePreviousRow, serializeSnapshot, validateArenaPages };

export function normalizeBoard(category: string, config: string, response: unknown, now?: Date): Board {
  return normalizeArenaBoard(category, config, response, now) as Board;
}

export function parseSnapshot(value: unknown, now?: Date): Snapshot {
  return validateSnapshot(value, now) as Snapshot;
}

export function snapshotIsStale(checkedAt: string, now = new Date()) {
  return now.getTime() - new Date(checkedAt).getTime() > 48 * 60 * 60 * 1000;
}
