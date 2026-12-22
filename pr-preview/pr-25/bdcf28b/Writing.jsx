// Writing.jsx — every article, newest first, grouped by year.
// `topic` narrows the list; it comes from `?topic=` in the hash.

import { Row, TOPICS, writingHref } from './Components.jsx';

function Writing({ articles, topic }) {
  const list = topic ? articles.filter((article) => article.topic === topic) : articles;

  // [[year, articles], …] in the order the list already has.
  const years = [];
  for (const article of list) {
    const year = article.date.slice(0, 4);
    if (years.at(-1)?.[0] !== year) years.push([year, []]);
    years.at(-1)[1].push(article);
  }

  return (
    <div class="archive">
      <h1 class="post-title">Writing</h1>
      <nav class="topics" aria-label="Topics">
        <a href={writingHref()} aria-current={topic ? undefined : 'true'}>All</a>
        {Object.entries(TOPICS).map(([name, label]) => (
          <a key={name} href={writingHref(name)} aria-current={topic === name ? 'true' : undefined}>
            {label}
          </a>
        ))}
      </nav>

      {articles.length > 0 && list.length === 0 && (
        <p class="status">Nothing here yet. <a href={writingHref()}>See all writing</a>.</p>
      )}
      {years.map(([year, entries]) => (
        <section key={year} class="year" aria-label={year}>
          <h2 class="label">{year}</h2>
          <div class="rows">
            {entries.map((article) => <Row key={article.slug} article={article} year={false}/>)}
          </div>
        </section>
      ))}
    </div>
  );
}

export { Writing };
