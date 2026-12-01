// Components.jsx — shared pieces for the site. All styling lives in site.css.

import { prefetch } from './content.js';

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
  ['2019 — now', 'Data Scientist & AI Engineer', 'Bloom Growth',
    'From analytics and machine learning to running the AI project cycle end to end. Most of my time now goes to Scout and the agent stack around it.'],
  ['2022', 'Customer Data Scientist', 'Deepnote',
    'Helped customers evaluate and adopt Deepnote, with product demos and notebook templates.'],
];

const THEMES = ['dark', 'light'];
const TOPICS = ['ai', 'data', 'python', 'ruby', 'web', 'tools'];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "2025-04-01" → "Apr 01, 2025", or "Apr 01" without the year.
function formatDate(iso, year = true) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!m) return iso || '';
  return `${MONTHS[m[2] - 1]} ${m[3]}${year ? `, ${m[1]}` : ''}`;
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
  mail: { line: 'M2 4h12v8.5H2zM2.2 4.4 8 9l5.8-4.6' },
  github: { fill: 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z' },
  linkedin: { fill: 'M1.2 0h13.6c.66 0 1.2.52 1.2 1.15v13.7c0 .63-.54 1.15-1.2 1.15H1.2C.54 16 0 15.48 0 14.85V1.15C0 .52.54 0 1.2 0zm1.3 6.1v7.3h2.4V6.1zm1.2-3.5c-.8 0-1.35.55-1.35 1.25S2.9 5.1 3.68 5.1c.84 0 1.37-.55 1.37-1.25-.02-.7-.53-1.25-1.35-1.25zM6.3 6.1v7.3h2.4V9.3c0-1 .5-1.5 1.25-1.5s1.15.5 1.15 1.5v4.1h2.4V9.1c0-2.1-1.1-3.15-2.7-3.15-1.05 0-1.7.5-2.1 1.1V6.1z' },
  x: { fill: 'M12.16 1.5h2.2L9.55 7l5.67 7.5h-4.44L7.3 9.95 3.33 14.5H1.12l5.15-5.89L.84 1.5h4.55l3.14 4.15zm-.77 11.68h1.22L4.72 2.75H3.41z' },
  sun: { line: 'M8 5.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6zM8 1.2v1.6M8 13.2v1.6M1.2 8h1.6M13.2 8h1.6M3.2 3.2l1.1 1.1M11.7 11.7l1.1 1.1M3.2 12.8l1.1-1.1M11.7 4.3l1.1-1.1' },
  down: { line: 'M4 6.2 8 10.2l4-4' },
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

// Masthead — who writes here. Every page has the name, a link to the list of
// writing, and the theme switch. The homepage (`full`) adds the role, the
// contact links and the job history. It is part of the page, not fixed, so it
// scrolls away and leaves only the writing.
function Masthead({ full = false, route, theme, setTheme }) {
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
      <span class="row-title">{article.title}</span>
      <span class="row-meta">
        <span>{formatDate(article.date, year)}</span>
        <span>{article.minutes} min</span>
      </span>
    </a>
  );
}

function Footer() {
  return (
    <footer class="foot">
      <span>{ME.name} · {ME.host}</span>
      <span class="foot-links">
        {SOCIALS.map(([icon, label, href]) => (
          <a key={icon} href={href} {...external(href)}>{label}</a>
        ))}
      </span>
    </footer>
  );
}

export {
  ME, THEMES, TOPICS,
  articleHref, formatDate, warm, writingHref,
  Footer, Icon, Masthead, Row,
};
