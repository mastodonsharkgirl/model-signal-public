import { readFile } from 'node:fs/promises';
import { optimize } from 'svgo';
import { describe, expect, it } from 'vitest';

// Exercise SVGO itself while the web demo pins its selector dependencies.
describe('web demo SVG optimizer', () => {
  it('keeps the Model Signal mark and its three colours', async () => {
    const icon = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8');
    const { data } = optimize(icon);
    expect(data).toContain('viewBox="0 0 40 40"');
    expect(data.match(/<path\b/g)).toHaveLength(3);
    for (const fill of ['#312a55', '#7463bc', '#9d8de0']) {
      expect(data).toContain('fill="' + fill + '"');
    }
  });

  it('applies class and attribute rules to the correct chart paths', () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12">
      <style>g > path.cedar { fill: #55489e } path[data-model=birch] { stroke: #067261 }</style>
      <g>
        <path class="cedar" d="M0 0h5v5z"/>
        <path data-model="birch" d="M7 7h4v4z"/>
        <path d="M2 6h1v1z"/>
      </g>
    </svg>`;
    const { data } = optimize(svg, { plugins: ['inlineStyles'] });
    const paths = data.match(/<path\b[^>]+>/g) ?? [];
    expect(paths).toHaveLength(3);
    expect(paths[0]).toContain('style="fill:#55489e"');
    expect(paths[1]).toContain('style="stroke:#067261"');
    expect(paths[2]).not.toContain('style=');
  });
});
