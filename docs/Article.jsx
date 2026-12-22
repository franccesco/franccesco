// Article.jsx — one piece of writing, in a single column, with its contents.
// Loading, parsing, and highlighting live in content.js, which keeps what it has fetched.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { formatDate, Icon, Row, TOPICS, writingHref } from './Components.jsx';
import { enhance, loadArticle, ready } from './content.js';
import { quotes } from './typography.js';

// How many other articles are offered under the one being read.
const MORE = 4;

// The headings that make up an essay's contents, and how many of them an
// essay needs before the contents are worth showing.
const HEADINGS = 'h2, h3';
const ENOUGH = 3;

// A heading is the current one once it has scrolled above this line.
const CURRENT_LINE = 140;

// From this width the margin on the left has room for the contents, so they
// stay beside the essay. While a figure is open the essay moves into that
// margin and the contents step aside (site.css, "Figures beside the text").
const ROOM = '(min-width: 1140px)';

const media = (query) => (typeof window.matchMedia === 'function' ? window.matchMedia(query) : null);

// Whether the screen matches a media query, kept up to date.
function useMedia(query) {
  const [matches, setMatches] = useState(() => !!media(query)?.matches);
  useEffect(() => {
    const list = media(query);
    if (!list) return undefined;
    const onChange = () => setMatches(list.matches);
    onChange();
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

// The essay's headings, read from its HTML, so the contents are drawn in the
// same pass as the text and nothing moves afterwards.
function outline(html) {
  if (!html) return [];
  const template = document.createElement('template');
  template.innerHTML = html;
  const items = [...template.content.querySelectorAll(HEADINGS)]
    .map((heading) => ({ text: heading.textContent.trim(), sub: heading.tagName === 'H3' }));
  // Third-level headings are set in only when there is a level above them.
  const levels = items.some((item) => !item.sub);
  return items.map((item) => ({ ...item, sub: item.sub && levels }));
}

// The contents of an essay. With room (`beside`) they are a list in the left
// margin that follows the reader and marks the section being read. Without
// it they are one line above the text that opens into the list.
function Contents({ items, current, beside, onJump }) {
  const [open, setOpen] = useState(false);
  return (
    <nav class={`toc${beside ? ' toc-beside' : ''}`} aria-label="Contents">
      <div class="toc-in">
        {beside ? <h2 class="label">Contents</h2> : (
          <button type="button" class="toc-toggle label" aria-expanded={open} onClick={() => setOpen(!open)}>
            Contents <Icon name="down" size={14}/>
          </button>
        )}
        {(beside || open) && (
          <ol class="toc-list">
            {items.map((item, n) => (
              <li key={n} class={item.sub ? 'sub' : undefined}>
                <button type="button" title={item.text} onClick={() => onJump(n)}
                        aria-current={beside && n === current ? 'true' : undefined}>
                  <span>{item.text}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </nav>
  );
}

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
  const [current, setCurrent] = useState(-1);
  const body = useRef(null);

  const index = articles.findIndex((a) => a.slug === slug);
  const meta = articles[index];

  const contents = useMemo(() => outline(html), [html]);
  const beside = useMedia(ROOM);
  const listed = contents.length >= ENOUGH;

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

  // Beside the essay, the contents mark the section being read.
  useEffect(() => {
    if (!html || !body.current || !beside || !listed) return undefined;
    const headings = [...body.current.querySelectorAll(HEADINGS)];
    let frame = 0;
    const update = () => {
      frame = 0;
      let reading = -1;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > CURRENT_LINE) break;
        reading += 1;
      }
      setCurrent(reading);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [html, beside, listed]);

  const jump = (n) => {
    const still = media('(prefers-reduced-motion: reduce)')?.matches;
    body.current?.querySelectorAll(HEADINGS)[n]
      ?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <article class="post">
      {/* The contents hang beside this part, from the title to the last line. */}
      <div class="post-main">
        <header class="post-head">
          {meta && (
            <p class="post-meta">
              {latest && <span class="post-latest">Latest</span>}
              <time datetime={meta.date}>{formatDate(meta.date)}</time>
              <span>{meta.minutes} min read</span>
              <a href={writingHref(meta.topic)}>{TOPICS[meta.topic] ?? meta.topic}</a>
            </p>
          )}
          <h1 class="post-title">{meta ? quotes(meta.title) : slug}</h1>
          {/* Not when it only repeats how the essay opens (scripts/article-facts.mjs). */}
          {meta?.description && !meta.echo && <p class="post-dek">{quotes(meta.description)}</p>}
        </header>

        {error && <p class="status">Couldn&rsquo;t load this essay: <code>{error}</code>.</p>}
        {/* The waiting space is a screen tall, so what follows never jumps when the text arrives. */}
        {!error && !html && <p class="status post-wait">Loading…</p>}
        {html && listed && <Contents items={contents} current={current} beside={beside} onJump={jump}/>}
        {html && (
          <div ref={body} class="article-body" dangerouslySetInnerHTML={{ __html: html }}/>
        )}
      </div>

      {(html || error) && articles.length > 1 && (
        <nav class="more" aria-label="More writing">
          <h2 class="label">Keep reading</h2>
          <div class="rows">
            {following(articles, index).map((article) => <Row key={article.slug} article={article}/>)}
          </div>
          <a class="more-all" href="#/writing">All writing <Icon name="right" size={12}/></a>
        </nav>
      )}
    </article>
  );
}

export { Article };
