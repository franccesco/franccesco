import { render } from 'preact';
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { Article } from './Article.jsx';
import { Footer, Masthead, ME, THEMES } from './Components.jsx';
import { quotes } from './typography.js';
import { Writing } from './Writing.jsx';

// index.html sets <html data-theme> from this key before first paint.
const THEME_STORAGE_KEY = 'fo:theme';
const TITLE = document.title;

function useTheme() {
  const [theme, setThemeState] = useState(() => {
    const current = document.documentElement.dataset.theme;
    return THEMES.includes(current) ? current : THEMES[0];
  });

  const setTheme = useCallback((next) => {
    setThemeState(next);
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable in privacy modes; the in-memory choice still works.
    }
  }, []);

  // The browser's own toolbar on a phone takes the color of the page.
  useEffect(() => {
    const color = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    if (color) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  }, [theme]);

  return [theme, setTheme];
}

// #/  ·  #/writing  ·  #/writing?topic=python  ·  #/writing/<slug>
// The homepage is the newest article. Addresses from older versions of the
// site still open something sensible: "#/?topic=python" is the list for that
// topic, and "#/contact" is the homepage, which has the contact links.
function parseHash() {
  const [path, query = ''] = (window.location.hash || '').replace(/^#\/?/, '').split('?');
  const parts = path.split('/').filter(Boolean);
  const topic = new URLSearchParams(query).get('topic') || '';
  if (parts[0] === 'writing' && parts[1]) return { route: 'article', slug: parts[1] };
  if (parts[0] === 'writing' || topic) return { route: 'writing', topic };
  return { route: 'home' };
}

// Scroll positions by address, restored when the visitor comes back with the
// browser's back and forward buttons. A navigation the page starts itself sets
// `started`; a hash change without it is the browser moving through history.
const scrolls = new Map();
let started = false;
window.history.scrollRestoration = 'manual';

document.addEventListener('click', (event) => {
  // A click with a modifier key opens a new tab and leaves this one alone.
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const link = event.target.closest?.('a[href^="#/"]');
  if (link && link.hash !== window.location.hash) started = true;
}, true);

function App({ articles }) {
  const [theme, setTheme] = useTheme();
  const [loc, setLoc] = useState(parseHash);
  const address = useRef(window.location.hash);
  const restore = useRef(0);

  useEffect(() => {
    const onHashChange = () => {
      scrolls.set(address.current, window.scrollY);
      address.current = window.location.hash;
      restore.current = started ? 0 : scrolls.get(address.current) || 0;
      started = false;
      setLoc(parseHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // A new page starts at the top, or where it was left when it is revisited
  // through history. Changing the topic of the list is not a new page.
  useEffect(() => {
    window.scrollTo({ top: restore.current, behavior: 'instant' });
  }, [loc.route, loc.slug]);

  const home = loc.route === 'home';
  const slug = home ? articles[0]?.slug : loc.slug;
  // The article on the page, if any: its header art goes behind the masthead.
  const article = loc.route === 'writing' ? undefined : articles.find((a) => a.slug === slug);

  useEffect(() => {
    const title = loc.route === 'writing' ? 'Writing'
      : article && loc.route === 'article' ? quotes(article.title)
        : '';
    document.title = title ? `${title} — ${ME.name}` : TITLE;
  }, [loc.route, slug]);

  return (
    <div class="wrap">
      <Masthead full={home} route={loc.route} theme={theme} setTheme={setTheme} article={article}/>
      <main>
        {loc.route === 'writing' ? <Writing articles={articles} topic={loc.topic}/>
          : slug ? <Article key={slug} slug={slug} articles={articles} latest={home}/>
            : <p class="status">Nothing published yet.</p>}
      </main>
      <Footer art={article?.art}/>
    </div>
  );
}

// The list of articles is on every page, so the app is drawn once it has
// arrived: nothing is laid out without its entries and then moved when they
// come in. index.html starts this download, and keeps it in `siteIndex`.
(window.siteIndex || fetch('articles/index.json').then((response) => (response.ok ? response.json() : [])))
  .catch(() => [])
  .then((articles) => render(<App articles={articles}/>, document.getElementById('root')));
