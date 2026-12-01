// Article.jsx — one piece of writing, in a single column.
// Loading, parsing, and highlighting live in content.js, which keeps what it has fetched.

import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { formatDate, Row, writingHref } from './Components.jsx';
import { enhance, loadArticle, ready } from './content.js';

// How many other articles are offered under the one being read.
const MORE = 4;

// The articles after this one, older first, carrying on from the newest when
// the list runs out.
function following(articles, index) {
  const rest = [...articles.slice(index + 1), ...articles.slice(0, Math.max(index, 0))];
  return rest.slice(0, MORE);
}

// `latest` marks the newest article where it is shown as the homepage.
function Article({ slug, articles, latest = false }) {
  // An essay that was prefetched or read before is rendered at once.
  const [html, setHtml] = useState(() => ready(slug));
  const [error, setError] = useState(null);
  const body = useRef(null);

  const index = articles.findIndex((a) => a.slug === slug);
  const meta = articles[index];

  // The component is keyed by slug, so this runs once per essay.
  useEffect(() => {
    if (html) return undefined;
    let cancelled = false;
    loadArticle(slug)
      .then((loaded) => { if (!cancelled) setHtml(loaded); })
      .catch((e) => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, []);

  // Once the markdown is in the DOM: highlight code, start the clips and figures.
  // This runs before the browser paints, so an essay never shows for a moment
  // without its figures and then moves when they are drawn.
  useLayoutEffect(() => {
    if (!html || !body.current) return undefined;
    return enhance(body.current);
  }, [html]);

  return (
    <article class="post">
      <header class="post-head">
        {meta && (
          <p class="post-meta">
            {latest && <span class="post-latest">Latest</span>}
            <time datetime={meta.date}>{formatDate(meta.date)}</time>
            <span>{meta.minutes} min read</span>
            <a href={writingHref(meta.topic)}>{meta.topic}</a>
          </p>
        )}
        <h1 class="post-title">{meta ? meta.title : slug}</h1>
        {meta?.description && <p class="post-dek">{meta.description}</p>}
      </header>

      {error && <p class="status">Couldn&rsquo;t load this essay: <code>{error}</code>.</p>}
      {/* The waiting space is a screen tall, so what follows never jumps when the text arrives. */}
      {!error && !html && <p class="status post-wait">Loading…</p>}
      {html && (
        <div ref={body} class="article-body" dangerouslySetInnerHTML={{ __html: html }}/>
      )}

      {(html || error) && articles.length > 1 && (
        <nav class="more" aria-label="More writing">
          <h2 class="label">Keep reading</h2>
          <div class="rows">
            {following(articles, index).map((article) => <Row key={article.slug} article={article}/>)}
          </div>
          <a class="more-all" href="#/writing">All writing <span aria-hidden="true">→</span></a>
        </nav>
      )}
    </article>
  );
}

export { Article };
