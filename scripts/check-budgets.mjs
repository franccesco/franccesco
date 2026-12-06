import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const budgets = [
  {
    path: 'docs/build/app.js',
    limit: 25 * 1024,
    measure: (contents) => gzipSync(contents).byteLength,
    label: 'homepage JavaScript (gzip)',
  },
  {
    path: 'docs/assets/avatar-192.webp',
    limit: 10 * 1024,
    measure: (contents) => contents.byteLength,
    label: 'masthead photo at 192px wide',
  },
];

// Header art: every article that names one has both of its files, and they stay light.
const articles = JSON.parse(await readFile('docs/articles/index.json', 'utf8'));
for (const article of articles.filter((entry) => entry.art)) {
  for (const [width, limit] of [[1600, 120], [800, 40]]) {
    budgets.push({
      path: `docs/assets/art/${article.slug}-${width}.avif`,
      limit: limit * 1024,
      measure: (contents) => contents.byteLength,
      label: `header art of ${article.slug} at ${width}px wide`,
      quiet: true,
    });
  }
}

let failed = false;

for (const budget of budgets) {
  const contents = await readFile(budget.path);
  const bytes = budget.measure(contents);
  const limitKb = (budget.limit / 1024).toFixed(1);
  const actualKb = (bytes / 1024).toFixed(1);

  if (!budget.quiet || bytes > budget.limit) {
    console.log(`${budget.label}: ${actualKb} kB / ${limitKb} kB`);
  }
  failed ||= bytes > budget.limit;
}

if (failed) {
  throw new Error('Performance budget exceeded');
}
