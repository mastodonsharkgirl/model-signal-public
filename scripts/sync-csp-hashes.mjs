import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const htmlPath = fileURLToPath(new URL('dist/index.html', root));
const headersPath = fileURLToPath(new URL('dist/_headers', root));
const token = '__ASTRO_INLINE_SCRIPT_HASHES__';
const html = await readFile(htmlPath, 'utf8');
const headers = await readFile(headersPath, 'utf8');
const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);

if (headers.split(token).length !== 2) throw new Error(`Expected one CSP template token in ${headersPath}`);
if (scripts.length === 0) throw new Error(`No inline scripts found in ${htmlPath}`);

const hashes = scripts
  .map((script) => `'sha256-${createHash('sha256').update(script, 'utf8').digest('base64')}'`)
  .join(' ');
await writeFile(headersPath, headers.replace(token, hashes), 'utf8');
