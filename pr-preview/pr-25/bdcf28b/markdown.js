import DOMPurify from 'dompurify';
import { marked } from 'marked';
import Prism from 'prismjs';
import 'prismjs/components/prism-markup.js';
import 'prismjs/components/prism-bash.js';
import 'prismjs/components/prism-json.js';
import 'prismjs/components/prism-markdown.js';
import 'prismjs/components/prism-python.js';
import 'prismjs/components/prism-ruby.js';
import 'prismjs/components/prism-toml.js';
import 'prismjs/components/prism-yaml.js';
// Pixel sizes of the files under assets/images, written by scripts/media-sizes.mjs.
import mediaSizes from './articles/media.json';
import { quotes } from './typography.js';
import { mountVisuals } from './visuals.js';

marked.setOptions({
  gfm: true,
});

// A picture from another site says its size in its address: "…?w=1080&h=720".
function sizeInAddress(src) {
  const size = /[?&#]w=(\d+)&h=(\d+)/.exec(src || '');
  return size && [size[1], size[2]];
}

// Images seen so far in the article being rendered.
let images = 0;

// Images and videos get their pixel size, so the page reserves their space
// before they load and the text below them does not jump. Every image after
// the first loads only when the reader gets near it. Videos are fetched and
// played when they scroll into view (see `enhance`), not all at once on load.
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  const tag = node.nodeName;
  if (tag !== 'IMG' && tag !== 'VIDEO') return;
  const src = node.getAttribute('src');
  const size = mediaSizes[src] ?? sizeInAddress(src);
  if (size) {
    node.setAttribute('width', size[0]);
    node.setAttribute('height', size[1]);
  }
  if (tag === 'IMG') {
    images += 1;
    node.setAttribute('decoding', 'async');
    if (images > 1) node.setAttribute('loading', 'lazy');
  } else {
    if (node.hasAttribute('autoplay')) node.setAttribute('data-autoplay', '');
    node.removeAttribute('autoplay');
    node.setAttribute('preload', 'none');
    node.setAttribute('playsinline', '');
  }
});

// The text of an essay gets curly quotes, and its code keeps the ones it has.
// `before` is the last character of the text so far: a quote after a link or
// an emphasis is judged by what comes before it, wherever that is.
let before = ' ';
DOMPurify.addHook('uponSanitizeElement', (node, { tagName }) => {
  if (tagName !== '#text' || !node.data) return;
  const text = node.data;
  if (!node.parentElement?.closest('pre, code, kbd, samp')) node.data = quotes(text, before);
  before = text.at(-1);
});

const nextTask = () => new Promise((resolve) => { setTimeout(resolve); });

// Parsing and sanitizing a long article each take a while on a phone, so they
// run as separate tasks and a tap in between is not held up.
async function render(markdown) {
  const parsed = marked.parse(markdown);
  await nextTask();
  images = 0;
  before = ' ';
  return DOMPurify.sanitize(parsed, {
    USE_PROFILES: { html: true },
  });
}

// Highlight one code block per task so a long article never blocks input.
// The first one waits a task too: this is called before the article is painted.
async function highlight(container) {
  for (const block of container.querySelectorAll('pre code[class*="language-"]')) {
    await nextTask();
    if (!container.isConnected) return;
    Prism.highlightElement(block);
  }
}

// Play each looping clip while it is on screen and pause it when it leaves.
// Readers who ask for reduced motion start the clips themselves.
function playInView(container) {
  const videos = [...container.querySelectorAll('video[data-autoplay]')];
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (videos.length === 0 || still || typeof IntersectionObserver !== 'function') return () => {};
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        target.muted = true;
        target.play().catch(() => {});
      } else {
        target.pause();
      }
    }
  }, { rootMargin: '200px 0px' });
  videos.forEach((video) => observer.observe(video));
  return () => observer.disconnect();
}

// Run once the rendered article is in the DOM, before it is painted, so the
// figures are drawn in their places from the first frame. Returns a cleanup function.
function enhance(container) {
  highlight(container);
  const stopClips = playInView(container);
  const stopVisuals = mountVisuals(container);
  return () => {
    stopClips();
    stopVisuals();
  };
}

export { enhance, render };
