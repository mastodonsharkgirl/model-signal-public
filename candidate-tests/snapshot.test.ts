import { describe, expect, it } from 'vitest';
import snapshot from '../src/data/snapshot.json';
import library from '../src/data/library.json';
import { parseSnapshot } from '../src/lib/normalize';
import { parseLibrary } from '../src/lib/library';

describe('public synthetic snapshot', () => {
  it('validates the bundled demo data without claiming a real model library', () => {
    const parsed = parseSnapshot(snapshot);
    expect(parsed.sourceStatus).toBe('bootstrap');
    expect(parsed.boards).toHaveLength(10);
    expect(parsed.boards.every(board => board.models.every(model => model.name.endsWith('Demo')))).toBe(true);
    expect(parseLibrary(library).models).toEqual([]);
  });

  it('contains no runtime browser-fetch route in the interactive entry point', async () => {
    const source = await import('node:fs/promises').then(fs => fs.readFile(new URL('../src/components/ModelSignal.tsx', import.meta.url), 'utf8'));
    expect(source).not.toContain('fetch(');
    expect(source).not.toContain('/api/');
  });
});
