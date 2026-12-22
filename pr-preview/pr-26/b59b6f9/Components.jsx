// Components.jsx — shared pieces for the site. All styling lives in site.css.

import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { prefetch } from './content.js';
import { quotes } from './typography.js';

// Identity — change once, used everywhere.
const ME = {
  name: 'Francesco Orozco',
  role: 'AI Engineer & Data Scientist',
  company: 'Bloom Growth',
  host: 'thatai.dev',
  email: 'franccesco@thatai.dev',
  github: 'github.com/franccesco',
  twitter: '@franccesco',
  linkedin: 'linkedin.com/in/franccesco',
};

// Job history, newest first: [years, role, company, note].
const JOBS = [
  ['2019–now', 'Data Scientist & AI Engineer', 'Bloom Growth',
    'From analytics and machine learning to running the AI project cycle end to end. Most of my time now goes to Scout and the agent stack around it.'],
  ['2022', 'Customer Data Scientist', 'Deepnote',
    'Helped customers evaluate and adopt Deepnote, with product demos and notebook templates.'],
];

const THEMES = ['dark', 'light'];
// Topics as they are in articles/index.json, and as they are shown.
const TOPICS = { ai: 'AI', data: 'Data', python: 'Python', ruby: 'Ruby', web: 'Web', tools: 'Tools' };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "2025-04-01" → "Apr 1, 2025", or "Apr 1" without the year.
function formatDate(iso, year = true) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!m) return iso || '';
  return `${MONTHS[m[2] - 1]} ${Number(m[3])}${year ? `, ${m[1]}` : ''}`;
}

const articleHref = (slug) => `#/writing/${slug}`;

// The list of all writing, optionally narrowed to one topic.
const writingHref = (topic = '') => (topic ? `#/writing?topic=${topic}` : '#/writing');

// Handlers for a link to an article: start loading it as soon as the visitor
// points at the link or moves keyboard focus to it.
const warm = (slug) => ({
  onPointerEnter: () => prefetch(slug),
  onFocus: () => prefetch(slug),
});

// Icons are drawn on a 16-unit grid: [fill path] or, with `line`, a stroked path.
const ICONS = {
  mail: { line: 'M.8 3.2h14.4v9.6H.8zM1.1 3.7 8 9l6.9-5.3' },
  github: { fill: 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z' },
  linkedin: { fill: 'M1.2 0h13.6c.66 0 1.2.52 1.2 1.15v13.7c0 .63-.54 1.15-1.2 1.15H1.2C.54 16 0 15.48 0 14.85V1.15C0 .52.54 0 1.2 0zm1.3 6.1v7.3h2.4V6.1zm1.2-3.5c-.8 0-1.35.55-1.35 1.25S2.9 5.1 3.68 5.1c.84 0 1.37-.55 1.37-1.25-.02-.7-.53-1.25-1.35-1.25zM6.3 6.1v7.3h2.4V9.3c0-1 .5-1.5 1.25-1.5s1.15.5 1.15 1.5v4.1h2.4V9.1c0-2.1-1.1-3.15-2.7-3.15-1.05 0-1.7.5-2.1 1.1V6.1z' },
  x: { fill: 'M12.16 1.5h2.2L9.55 7l5.67 7.5h-4.44L7.3 9.95 3.33 14.5H1.12l5.15-5.89L.84 1.5h4.55l3.14 4.15zm-.77 11.68h1.22L4.72 2.75H3.41z' },
  sun: { line: 'M8 5.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6zM8 1.2v1.6M8 13.2v1.6M1.2 8h1.6M13.2 8h1.6M3.2 3.2l1.1 1.1M11.7 11.7l1.1 1.1M3.2 12.8l1.1-1.1M11.7 4.3l1.1-1.1' },
  down: { line: 'M4 6.2 8 10.2l4-4' },
  right: { line: 'M2.5 8h11M9.3 3.8 13.5 8l-4.2 4.2' },
  moon: { line: 'M13.6 9.6A5.9 5.9 0 0 1 6.4 2.4a5.9 5.9 0 1 0 7.2 7.2z' },
};

function Icon({ name, size = 16 }) {
  const { fill, line } = ICONS[name];
  return (
    <svg class="icon" viewBox="0 0 16 16" width={size} height={size} aria-hidden="true">
      {fill
        ? <path d={fill} fill="currentColor" fill-rule="evenodd"/>
        : <path d={line} fill="none" stroke="currentColor" stroke-width="1.3"
                stroke-linecap="round" stroke-linejoin="round"/>}
    </svg>
  );
}

// Profile links: [icon, label, href, text].
const SOCIALS = [
  ['mail', 'Email', `mailto:${ME.email}`, ME.email],
  ['github', 'GitHub', `https://${ME.github}`, ME.github],
  ['linkedin', 'LinkedIn', `https://${ME.linkedin}`, ME.linkedin],
  ['x', 'X', `https://twitter.com/${ME.twitter.replace('@', '')}`, ME.twitter],
];

const external = (href) => (href.startsWith('http')
  ? { target: '_blank', rel: 'noopener noreferrer' }
  : {});

function ThemeToggle({ theme, setTheme }) {
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" class="theme" onClick={() => setTheme(next)}
            aria-label={`Switch to the ${next} theme`} title={`Switch to the ${next} theme`}>
      <Icon name={next === 'light' ? 'sun' : 'moon'} size={18}/>
    </button>
  );
}

// Header art — a work in the public domain, one per article, drawn very faintly
// behind the masthead. An article names its own under `art` in
// articles/index.json, and the two files are assets/art/<slug>-{800,1600}.avif
// (scripts/header-art.py makes them). `tone` says whether the picture's ground
// is light, like a print on paper, or dark, like an aquatint: the page shows
// it as it is where that matches the theme and as its negative where it does
// not, so the ground always melts into the page (site.css, "Header art").
// `focus` is the part to keep in view where the picture is cropped.
const artSrc = (slug, width) => `assets/art/${slug}-${width}.avif`;

// A phone gets the small file whatever its pixel density: the picture is too
// faint to need more.
const smallScreen = () => typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 720px)').matches;

// The picture is painted on a canvas, not shown as an <img>. It is decoration
// that arrives after the text, and a canvas keeps it out of the browser's
// "largest contentful paint", which stays the measure of when the text is up.
function Art({ slug, art }) {
  const canvas = useRef(null);
  // '' while the picture loads, 'in' once it has, and 'in now' when it was
  // already here, so a picture seen before is not faded in again.
  const [state, setState] = useState('');
  useLayoutEffect(() => {
    const image = new Image();
    const paint = (next) => {
      if (!canvas.current) return;
      canvas.current.width = image.naturalWidth;
      canvas.current.height = image.naturalHeight;
      canvas.current.getContext('2d').drawImage(image, 0, 0);
      setState(next);
    };
    image.fetchPriority = 'low';
    image.src = artSrc(slug, smallScreen() ? 800 : 1600);
    if (image.complete && image.naturalWidth) {
      paint('in now');
      return undefined;
    }
    image.onload = () => paint('in');
    return () => { image.onload = null; };
  }, []);
  return (
    <div class={`art art-${art.tone === 'dark' ? 'dark' : 'light'}`} aria-hidden="true">
      <canvas ref={canvas} class={state || undefined}
              style={art.focus ? { objectPosition: art.focus } : undefined}/>
    </div>
  );
}

// Masthead — who writes here. Every page has the name, a link to the list of
// writing, and the theme switch. The homepage (`full`) adds the role, the
// contact links and the job history. It is part of the page, not fixed, so it
// scrolls away and leaves only the writing.
// `article` is the one on the page, when there is one: its art goes behind.
function Masthead({ full = false, route, theme, setTheme, article }) {
  const art = article?.art && <Art key={article.slug} slug={article.slug} art={article.art}/>;
  const photo = (
    <img class="who-photo" src="assets/avatar-96.webp"
         srcset="assets/avatar-96.webp 1x, assets/avatar-192.webp 2x"
         width="96" height="96" decoding="async" alt=""/>
  );
  const nav = (
    <nav class="mast-nav" aria-label="Main">
      <a href="#/writing" aria-current={route === 'writing' ? 'page' : undefined}>Writing</a>
      <ThemeToggle theme={theme} setTheme={setTheme}/>
    </nav>
  );

  if (!full) {
    return (
      <header class="mast">
        {art}
        <a class="who" href="#/" aria-label={`${ME.name}, home`}>
          {photo}
          <span class="who-name">{ME.name}</span>
        </a>
        {nav}
      </header>
    );
  }

  return (
    <header class="mast mast-full">
      {art}
      {photo}
      <p class="who-name">{ME.name}</p>
      <p class="who-role">{ME.role} at {ME.company}</p>
      {nav}

      <div class="mast-more">
        <section aria-label="Contact">
          <h2 class="label">Contact</h2>
          <ul class="links">
            {SOCIALS.map(([icon, label, href, text]) => (
              <li key={icon}>
                <a href={href} {...external(href)} aria-label={`${label}: ${text}`}>
                  <Icon name={icon}/>
                  <span class="link-full">{text}</span>
                  <span class="link-short">{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section aria-label="Experience">
          <h2 class="label">Experience</h2>
          <ol class="jobs">
            {JOBS.map(([when, role, where, note]) => (
              <li key={when} class="job">
                <span class="job-role">{role} <span class="job-where">{where}</span></span>
                <span class="job-when">{when}</span>
                <span class="job-note">{note}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </header>
  );
}

// One line in a list of articles. `year` adds the year to the date.
function Row({ article, year = true }) {
  return (
    <a class="row" href={articleHref(article.slug)} {...warm(article.slug)}>
      <span class="row-title">{quotes(article.title)}</span>
      <span class="row-meta">
        <span>{formatDate(article.date, year)}</span>
        <span>{article.minutes} min</span>
      </span>
    </a>
  );
}

// `art` is the header art of the page, when it has one: the footer says what it is.
function Footer({ art }) {
  return (
    <footer class="foot">
      <span>{ME.name} · {ME.host}</span>
      <span class="foot-links">
        {SOCIALS.map(([icon, label, href]) => (
          <a key={icon} href={href} {...external(href)}>{label}</a>
        ))}
      </span>
      {art && (
        <p class="foot-art">
          Header art: <a href={art.url} {...external(art.url)}>{art.artist}, <cite>{quotes(art.title)}</cite></a>, {art.date}. {art.source}, public domain.
        </p>
      )}
    </footer>
  );
}

export {
  ME, THEMES, TOPICS,
  articleHref, formatDate, warm, writingHref,
  Footer, Icon, Masthead, Row,
};
