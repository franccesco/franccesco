// Writes what can be worked out from an article's text into its entry in
// docs/articles/index.json. Runs as part of `npm run build`; the file is only
// rewritten when something changes.
//
// - `minutes`: a reading-time estimate.
// - `echo`: true when the description only repeats how the article opens. The
//   page then leaves it out, so the same sentence is not read twice in a row.

import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const WORDS_PER_MINUTE = 220;
// How far into an article its opening goes, and how much of a description has
// to be found there, in characters of plain text.
const OPENING = 400;
const ENOUGH = 60;

const articles = resolve(import.meta.dirname, '../docs/articles');
const indexPath = resolve(articles, 'index.json');

// Text without its markup, its marks or its capitals, so that two copies of a sentence match.
const plain = (text) => text
  .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
  .replace(/\[([^\]]*)\](\([^)]*\)|\[[^\]]*\])/g, '$1')
  .replace(/<[^>]+>/g, ' ')
  .replace(/[^\p{L}\p{N}]+/gu, ' ')
  .trim()
  .toLowerCase();

const source = await readFile(indexPath, 'utf8');
const index = JSON.parse(source);

for (const entry of index) {
  const markdown = await readFile(resolve(articles, `${entry.slug}.md`), 'utf8');
  const words = markdown.split(/\s+/).filter(Boolean).length;
  entry.minutes = Math.max(1, Math.round(words / WORDS_PER_MINUTE));

  const start = plain(entry.description ?? '').slice(0, ENOUGH);
  const at = start ? plain(markdown).indexOf(start) : -1;
  if (at >= 0 && at < OPENING) entry.echo = true;
  else delete entry.echo;
}

const next = `${JSON.stringify(index, null, 2)}\n`;
if (next !== source) await writeFile(indexPath, next);
