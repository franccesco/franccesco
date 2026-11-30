// visuals.js — small animated figures inside an essay.
//
// An essay places one with `<figure data-viz="name"><figcaption>…</figcaption></figure>`.
// Each figure is drawn as a framed box with a title, and plays once when the
// reader gets to it. The replay button in its title row plays it again. On a
// phone the box sits in the column; on a wide screen it sits beside the column,
// tied to its paragraph (see "Placing the figures").
//
// How a figure is animated: an element with `data-at="1200"` gets the class
// `on` 1.2 seconds after the figure starts. `data-n` on such an element names
// the part of the diagram to light up at the same moment. Everything else is
// CSS in site.css (see "Essay figures").

const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// ---- The figures ---------------------------------------------------------

const loop = {
  title: 'the agent loop',
  html: `
    <div class="vz-nodes">
      <span class="vz-node" data-n="slack"><b>Slack</b><small>the person asking</small></span>
      <span class="vz-arrow">→</span>
      <span class="vz-group">
        <small class="vz-group-name">harness</small>
        <span class="vz-node" data-n="model"><b>Model</b><small>reads, decides, writes</small></span>
        <span class="vz-arrow">⇄</span>
        <span class="vz-node" data-n="tool"><b>Tool</b><small>asks the warehouse</small></span>
      </span>
    </div>
    <div class="vz-log">
      <div data-at="300" data-n="slack"><span>00s</span><span>“How many active customers did we have last month?”</span></div>
      <div data-at="1600" data-n="model"><span>pass 1</span><span>I need the number. Ask the warehouse.</span></div>
      <div data-at="2900" data-n="tool"><span>tool call</span><span>metric("active_customers", month="Aug")</span></div>
      <div data-at="4200" data-n="tool"><span>result</span><span>one row comes back</span></div>
      <div data-at="5500" data-n="model"><span>pass 2</span><span>Read the row and write the answer.</span></div>
      <div data-at="6800" data-n="slack"><span>20s</span><span>The answer lands in the thread.</span></div>
    </div>
    <div class="vz-stats" data-at="7600">2 passes of the model · 1 tool call · about 20 seconds</div>`,
};

// Twenty seconds of waiting, played in six.
const wait = {
  title: 'the same 20 seconds',
  html: `
    <div class="vz-clock">t = <b data-clock="20" data-dur="6000">00</b>s</div>
    <div class="vz-cols">
      <div class="vz-chat">
        <div class="vz-chat-name">working in silence</div>
        <div class="vz-msg me" data-at="0">How many active customers did we have last month?</div>
        <div class="vz-msg me" data-at="2700"><i>+9s</i>hello?</div>
        <div class="vz-msg me" data-at="4500"><i>+15s</i>?</div>
        <div class="vz-msg bot" data-at="6000"><i>+20s</i>Here’s the number for August, and how I counted it.</div>
      </div>
      <div class="vz-chat">
        <div class="vz-chat-name">with a heads-up</div>
        <div class="vz-msg me" data-at="0">How many active customers did we have last month?</div>
        <div class="vz-msg bot" data-at="1800"><i>+6s</i>Pulling active customers now. August, the latest complete month.</div>
        <div class="vz-msg bot" data-at="6000"><i>+20s</i>Here’s the number for August, and how I counted it.</div>
      </div>
    </div>`,
};

// One lane per way of getting messages back. `x` is where on the 30 minutes a
// message is due; a lane shows which of them the person actually sees.
const due = [8, 24, 40, 58, 76, 96];
const lane = (name, note, seen, lost = []) => `
  <div class="vz-lane">
    <b>${name}</b>
    <span class="vz-track">
      ${due.map((x) => `<i class="vz-due" style="left:${x}%"></i>`).join('')}
      ${seen.map((x) => `<i class="vz-dot" data-at="${x * 60}" style="left:${x}%"></i>`).join('')}
      ${lost.map((x) => `<i class="vz-dot lost" data-at="${x * 60}" style="left:${x}%">×</i>`).join('')}
    </span>
    <small>${note}</small>
  </div>`;

const transport = {
  title: 'when the person hears back',
  html: `
    <div class="vz-axis"><span>task starts</span><span>30 minutes later</span></div>
    <div class="vz-lanes">
      <i class="vz-head" data-at="0"></i>
      ${lane('Streaming', 'instant, until the connection drops', [8, 24, 58, 76, 96], [40])}
      ${lane('Webhooks', 'one delivery, when the agent stops', [96])}
      ${lane('Polling', 'arrives, but always late', [16, 32, 48, 64, 80, 98])}
      ${lane('A tool call', 'simple, until the agent forgets', [8, 24, 40, 76, 96], [58])}
    </div>
    <div class="vz-legend"><span><i class="vz-due"></i>the agent has something to say</span><span><i class="vz-dot on"></i>the person sees it</span><span><i class="vz-dot lost on">×</i>it never arrives</span></div>`,
};

const room = {
  title: 'inside the sandbox',
  html: `
    <div class="vz-term">
      <div data-at="200"><b>scout:~$</b> <span class="vz-cmd">ls data/</span></div>
      <div data-at="1000" class="out">customers.csv  invoices.csv</div>
      <div data-at="1700"><b>scout:~$</b> <span class="vz-cmd">python clean.py</span></div>
      <div data-at="2700" class="out">removed duplicate rows, fixed the dates</div>
      <div data-at="3400"><b>scout:~$</b> <span class="vz-cmd">python churn_by_month.py</span></div>
      <div data-at="4700" class="out">wrote churn.png</div>
      <div data-at="5400"><b>scout:~$</b> <span class="vz-cmd">python check_totals.py</span></div>
      <div data-at="6500" class="out ok">totals match the semantic layer ✓</div>
    </div>
    <div class="vz-stats" data-at="7200">7 passes of the model · 11 tool calls · a little over 2 minutes</div>`,
};

const integrations = ['warehouse', 'metrics', 'CRM', 'billing', 'analytics', 'code', 'chat', 'our app'];

const tools = {
  title: 'before it can say hello',
  html: `
    <div class="vz-meter">
      <div class="vz-meter-name">One agent holding all eight integrations</div>
      <div class="vz-segs">
        ${integrations.map((_, n) => `<i data-at="${300 + n * 320}"></i>`).join('')}
      </div>
      <div class="vz-seg-names">
        ${integrations.map((name, n) => `<span data-at="${300 + n * 320}">${name}</span>`).join('')}
      </div>
      <div class="vz-meter-value" data-at="3000"><b>400,000+</b> tokens of tool descriptions, read on every conversation</div>
    </div>
    <div class="vz-meter">
      <div class="vz-meter-name" data-at="3900">A coordinator, with specialists that each hold one group</div>
      <div class="vz-segs after"><i data-at="4300"></i></div>
      <div class="vz-meter-value" data-at="4900"><b>97% less</b> to read before the first word</div>
    </div>`,
};

const priceRow = (model, effort, cost, calls, minutes, best = '') => `
  <div class="vz-cost${best && ' best'}" data-at="${best ? 2100 : effort === 'low' ? 1200 : 300}">
    <span class="vz-cost-name"><b>${model}</b><small>${effort} effort</small></span>
    <span class="vz-bar" style="--w:${(cost / 12) * 100}%"><i></i></span>
    <span class="vz-cost-value"><b>~$${cost}</b><small>${calls} calls · ${minutes} min</small></span>
  </div>`;

const price = {
  title: 'same three tasks',
  html: `
    ${priceRow('Opus 5', 'extra high', 9, 76, 24)}
    ${priceRow('Opus 5', 'low', 12, 100, 30)}
    ${priceRow('Fable 5.1', 'low', 8, 54, 18, 'best')}
    <div class="vz-stats" data-at="3200">Fable costs twice as much per token. It was the cheapest per task.</div>`,
};

// Six architectures. Each stage is a small diagram; the stepper shows one at a time.
const box = (text, kind = '') => `<span class="vz-box ${kind}">${text}</span>`;
const row = (...boxes) => `<span class="vz-row">${boxes.join('')}</span>`;
const people = row(box('person', 'who'), box('person', 'who'), box('person', 'who'));
const specialists = row(box('data'), box('support'), box('engineering'), box('our app'));
const stages = [
  ['One shared container', 'Sep 2025', 'Everyone talks to the same agent on the same machine. I kept adding memory to it, from 4 GB up to 24.',
    `${people}<span class="vz-down">↓</span>${row(box('one agent, one container', 'wide'))}`],
  ['A computer for each conversation', 'Feb 2026', 'Safer and more capable, and I ran every one of them by hand.',
    `${people}<span class="vz-down">↓</span>${row(box('sandbox'), box('sandbox'), box('sandbox'))}`],
  ['Claude Managed Agents', 'Apr 2026', 'The loop and the sandbox are run for me, with sessions and caching built in.',
    `${people}<span class="vz-down">↓</span>${row(box('managed: loop + sandbox', 'wide rent'))}`],
  ['A coordinator with specialists', 'May 2026', 'Each specialist holds one group of integrations. 97% less to read up front.',
    `${row(box('coordinator', 'wide'))}<span class="vz-down">↓</span>${specialists}`],
  ['A fast front desk', 'Jun 2026', 'Answers in about two seconds and hands over the heavy work. Fast, good, and expensive.',
    `${row(box('front desk · ~2s', 'wide hot'))}<span class="vz-down">↓</span>${specialists}`],
  ['One agent again', 'Sep 2026', 'A stronger model, with skills it loads only when a task needs them.',
    `${row(box('one agent', 'wide'))}<span class="vz-down">+</span>${row(box('skill', 'skill'), box('skill', 'skill'), box('skill', 'skill'))}`],
];

const arch = {
  title: 'a year of architecture',
  html: `
    <div class="vz-steps" role="tablist">
      ${stages.map((_, n) => `<button type="button" role="tab" data-step="${n}">${n + 1}</button>`).join('')}
    </div>
    <div class="vz-stage-name"></div>
    <div class="vz-diagram"></div>
    <div class="vz-stage-note"></div>`,
  // Draws the first stage and wires the step buttons.
  setup(stage) {
    const buttons = [...stage.querySelectorAll('[data-step]')];
    stage.show = (n) => {
      const [name, when, note, diagram] = stages[n];
      buttons.forEach((button, i) => {
        button.classList.toggle('on', i === n);
        button.setAttribute('aria-selected', i === n);
      });
      stage.querySelector('.vz-stage-name').innerHTML = `<span>${n + 1}. ${name}</span><small>${when}</small>`;
      stage.querySelector('.vz-stage-note').textContent = note;
      const frame = stage.querySelector('.vz-diagram');
      frame.innerHTML = diagram;
      frame.classList.remove('in');
      void frame.offsetWidth;   // restart the fade
      frame.classList.add('in');
    };
    buttons.forEach((button, n) => {
      button.onclick = () => { clearTimeout(stage.timer); stage.show(n); };
    });
    stage.show(0);
  },
  // Steps through the stages by itself until the reader picks one.
  run(stage, { animate }) {
    clearTimeout(stage.timer);
    const advance = (n) => {
      stage.show(n);
      if (n < stages.length - 1) stage.timer = setTimeout(() => advance(n + 1), 2600);
    };
    if (animate) advance(0); else stage.show(stages.length - 1);
    return () => clearTimeout(stage.timer);
  },
};

// Three turns of one conversation. Each turn re-reads everything before it.
const turn = (n, talk) => `
  <div class="vz-turn${n === 1 ? ' first' : ''}" data-at="${300 + (n - 1) * 900}">
    <span>turn ${n}</span>
    <span class="vz-ctx">
      <i class="pre" style="--w:28%"><em>⏱</em>prompt</i>
      <i class="pre" style="--w:28%">tools</i>
      ${Array.from({ length: talk }, (_, i) => `<i class="${i === talk - 1 ? 'new' : 'pre'}" style="--w:11%">${i === talk - 1 ? 'new' : ''}</i>`).join('')}
    </span>
  </div>`;

const cache = {
  title: 'what the model re-reads',
  html: `
    <label class="vz-switch"><input type="checkbox"><span>a timestamp near the start of the prompt changes every second</span></label>
    ${turn(1, 1)}${turn(2, 2)}${turn(3, 3)}
    <div class="vz-legend" data-at="3000"><span><i class="vz-key cached"></i>read from the cache, cheap</span><span><i class="vz-key fresh"></i>read fresh, full price</span></div>
    <div class="vz-stats" data-at="3000"><span class="if-ok">Only the new message is read at full price.</span><span class="if-broken">Nothing matches the cache any more. Every turn pays full price for everything.</span></div>`,
  // Shows the healthy cache first, then flips the switch to break it.
  run(stage, { animate }) {
    const input = stage.querySelector('input');
    const set = (broken) => {
      input.checked = broken;
      stage.classList.toggle('broken', broken);
    };
    input.onchange = () => set(input.checked);
    set(false);
    if (!animate) return () => {};
    const timer = setTimeout(() => set(true), 5200);
    input.addEventListener('pointerdown', () => clearTimeout(timer), { once: true });
    return () => clearTimeout(timer);
  },
};

// The layers of context, and a conversation that keeps growing under them.
const layers = [
  ['instructions', 'who it is, how it talks, what it must never do'],
  ['tools', 'a description of every tool it can use'],
  ['memory', 'the notes it keeps about each person'],
  ['the business', 'roles, goals, and where the work happens'],
];

const context = {
  title: 'read again on every turn',
  html: `
    <div class="vz-layers">
      ${layers.map(([name, note], n) => `<div class="vz-layer" data-at="${300 + n * 450}"><b>${name}</b><span>${note}</span></div>`).join('')}
      <div class="vz-layer talk" data-at="2200">
        <b>the conversation so far</b>
        <span>turn <span data-clock="30" data-dur="4200" data-wait="2200" data-from="1">01</span></span>
        <span class="vz-bar"><i></i></span>
      </div>
    </div>
    <button type="button" class="vz-fresh" data-at="6800">open a new chat</button>
    <div class="vz-stats" data-at="6800"><span class="if-long">By turn 30 the model has read your first message 30 times, and everything above it too.</span><span class="if-fresh">A new chat starts small again. What it learned about you is still there, in its memory.</span></div>`,
  // The button empties the conversation, as opening a new chat does.
  run(stage) {
    stage.classList.remove('fresh');
    stage.querySelector('.vz-fresh').onclick = () => {
      stage.classList.add('fresh');
      stage.querySelector('[data-clock]').textContent = '01';
    };
    return () => {};
  },
};

// Four conversations on one machine, then on one machine each.
const chats = ['question', 'question', 'two heavy queries', 'question'];
const heavy = (n) => (n === 2 ? ' heavy' : '');
const chips = (at) => `
  <div class="vz-four">
    ${chats.map((text, n) => `<span class="vz-chip${heavy(n)}" data-at="${at + n * 350}">${text}</span>`).join('')}
  </div>`;

const shared = {
  title: 'one heavy conversation',
  html: `
    <div class="vz-host">
      <div class="vz-meter-name">One container for everyone</div>
      ${chips(300)}
      <div class="vz-machine">
        <small>memory</small>
        <span class="vz-mem">${chats.map((_, n) => `<i class="${heavy(n)}" data-at="${300 + n * 350}" style="--w:${n === 2 ? 70 : 10}%"></i>`).join('')}</span>
        <b class="vz-oom" data-at="2300">out of memory</b>
      </div>
      <div class="vz-four vz-fates">${chats.map(() => '<span class="bad" data-at="2800">no answer</span>').join('')}</div>
    </div>
    <div class="vz-host">
      <div class="vz-meter-name" data-at="3800">One small computer for each conversation</div>
      ${chips(4100)}
      <div class="vz-four">
        ${chats.map((_, n) => `<span class="vz-machine" data-at="${4300 + n * 350}"><span class="vz-mem"><i class="${heavy(n)}" style="--w:${n === 2 ? 100 : 30}%"></i></span></span>`).join('')}
      </div>
      <div class="vz-four vz-fates">${chats.map((_, n) => (n === 2 ? '<span class="bad" data-at="6000">fails alone</span>' : '<span data-at="6000">answered ✓</span>')).join('')}</div>
    </div>
    <div class="vz-stats" data-at="6800">A heavy conversation can still run out of memory. Now it only takes itself down.</div>`,
};

// One answer in the chat, and the passes behind it.
const trace = {
  title: 'behind one answer',
  html: `
    <div class="vz-cols">
      <div class="vz-chat">
        <div class="vz-chat-name">what the person saw</div>
        <div class="vz-msg me" data-at="0">How many active customers did we have last month?</div>
        <div class="vz-msg bot" data-at="5200">Here’s the number for August, and how I counted it.</div>
      </div>
      <div class="vz-chat">
        <div class="vz-chat-name">what the session shows</div>
        <div class="vz-log">
          <div class="miss" data-at="900"><span>pass 1</span><span>search the CRM<em>wrong tool</em></span></div>
          <div class="miss" data-at="2000"><span>pass 2</span><span>raw SQL on the warehouse<em>cancelled at 30 seconds</em></span></div>
          <div data-at="3100"><span>pass 3</span><span>ask the semantic layer<em>one row comes back</em></span></div>
          <div data-at="4200"><span>pass 4</span><span>write the answer</span></div>
        </div>
      </div>
    </div>
    <div class="vz-stats" data-at="6000">A correct answer, and no error anywhere. Half of the passes were stumbles, and all four were billed.</div>`,
};

const FIGURES = { loop, wait, transport, context, shared, room, tools, trace, price, arch, cache };

// ---- Playing a figure ----------------------------------------------------

// Counts a clock up to its `data-clock` value over `data-dur` milliseconds.
// `data-wait` delays the start, and `data-from` is the value it starts at.
function runClock(element) {
  const end = Number(element.dataset.clock);
  const duration = Number(element.dataset.dur);
  const from = Number(element.dataset.from || 0);
  const start = performance.now() + Number(element.dataset.wait || 0);
  let frame = 0;
  const tick = (now) => {
    const value = Math.max(from, Math.min(end, Math.floor(((now - start) / duration) * end)));
    element.textContent = String(value).padStart(2, '0');
    if (value < end) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

// Starts a figure from the beginning. Returns a function that stops it.
function play(figure, stage, animate) {
  const stops = [];
  const timed = [...stage.querySelectorAll('[data-at]')];
  delete stage.dataset.active;
  timed.forEach((element) => element.classList.remove('on'));

  const turnOn = (element) => {
    element.classList.add('on');
    if (element.dataset.n) stage.dataset.active = element.dataset.n;
  };

  if (animate) {
    void stage.offsetWidth;   // so removing `on` is seen before it is added again
    for (const element of timed) {
      const timer = setTimeout(() => turnOn(element), Number(element.dataset.at));
      stops.push(() => clearTimeout(timer));
    }
    stage.querySelectorAll('[data-clock]').forEach((clock) => stops.push(runClock(clock)));
  } else {
    timed.forEach((element) => element.classList.add('on'));
    stage.querySelectorAll('[data-clock]').forEach((clock) => { clock.textContent = clock.dataset.clock; });
  }
  if (figure.run) stops.push(figure.run(stage, { animate }));
  return () => stops.forEach((stop) => stop());
}

// ---- Placing the figures --------------------------------------------------

// From this width the figures leave the column and sit in the margin to its
// right; site.css ("Figures beside the text") makes the room for them.
const BESIDE = '(min-width: 1180px)';

// How many blocks of text after a figure still talk about it. The figure
// stays on screen while they are read.
const FOLLOWING = 2;

// The line from a paragraph to its figure looks drawn by hand: it is never
// quite straight. STEP is the distance between the points it is drawn
// through, SWAY how far an underline strays from straight, and WAVE how far
// the line waves on its way to the figure, all in pixels.
const STEP = 8;
const SWAY = 1.2;
const WAVE = 3.5;

// A slow, uneven wander between -1 and 1 along a line, different per `seed`.
const drift = (along, seed) => 0.6 * Math.sin(along / 58 + seed * 3.1) + 0.4 * Math.sin(along / 21 + seed * 7.3);

// A smooth path through `points`, each first moved sideways off the line by
// `sway(distance along the line, index)`. Returns the path and its length.
const penned = (points, sway) => {
  let along = 0;
  const moved = points.map(([x, y], i) => {
    const [beforeX, beforeY] = points[Math.max(0, i - 1)];
    const [afterX, afterY] = points[Math.min(points.length - 1, i + 1)];
    if (i) along += Math.hypot(x - beforeX, y - beforeY);
    const span = Math.hypot(afterX - beforeX, afterY - beforeY) || 1;
    const off = sway(along, i);
    return [x - ((afterY - beforeY) / span) * off, y + ((afterX - beforeX) / span) * off];
  });
  const r = (value) => Math.round(value * 10) / 10;
  let d = `M${r(moved[0][0])} ${r(moved[0][1])}`;
  for (let i = 1; i < moved.length - 1; i += 1) {
    const [x, y] = moved[i];
    const [nextX, nextY] = moved[i + 1];
    d += `Q${r(x)} ${r(y)} ${r((x + nextX) / 2)} ${r((y + nextY) / 2)}`;
  }
  const [endX, endY] = moved[moved.length - 1];
  return { d: `${d}L${r(endX)} ${r(endY)}`, length: along };
};

// Numbers the masks of the lines, whose ids have to be different on a page.
let masks = 0;

const SVG = 'http://www.w3.org/2000/svg';
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

// Draws every figure in the essay and plays each one when it is reached.
// Returns a function that stops them all.
//
// In the column, a figure is a box between two paragraphs and plays when it
// is scrolled to. Beside the column, the margin works as a stage that shows
// one figure at a time. Each figure is tied to the paragraph before it (its
// "anchor"): when the reader gets to that paragraph the figure comes in and
// plays, a line runs from the paragraph to the figure, and the figure stays
// while the paragraphs about it are read.
function mountVisuals(container) {
  const cleanups = [];
  const items = [];

  for (const element of container.querySelectorAll('figure[data-viz]')) {
    const figure = FIGURES[element.dataset.viz];
    if (!figure) continue;

    // Drawn before: keep the caption and start over.
    const drawn = element.querySelector(':scope > .viz-card');
    if (drawn) {
      element.append(...drawn.querySelectorAll(':scope > figcaption'));
      drawn.remove();
    }

    element.classList.add('viz');
    const card = document.createElement('div');
    card.className = 'viz-card';
    const head = document.createElement('div');
    head.className = 'viz-head';
    head.innerHTML = `<span class="viz-name">${figure.title}</span><button type="button" class="viz-replay">replay</button>`;
    const stage = document.createElement('div');
    stage.className = `viz-stage vz-${element.dataset.viz}`;
    stage.innerHTML = figure.html;
    stage.querySelectorAll('.vz-cmd').forEach((command) => {
      command.style.setProperty('--n', command.textContent.length);
    });
    card.append(head, stage, ...element.querySelectorAll(':scope > figcaption'));
    element.append(card);
    figure.setup?.(stage);

    let stop = () => {};
    const start = (animate) => {
      stop();
      stop = play(figure, stage, animate && !still());
    };
    head.querySelector('.viz-replay').onclick = () => start(true);
    items.push({ element, card, start, fresh: true });
    cleanups.push(() => stop());
  }

  const stopAll = () => cleanups.forEach((cleanup) => cleanup());
  if (items.length === 0) return stopAll;
  if (typeof IntersectionObserver !== 'function' || typeof ResizeObserver !== 'function') {
    items.forEach((item) => item.start(false));
    return stopAll;
  }

  // A figure plays the first time it is reached.
  const reach = (item) => {
    if (!item.fresh) return;
    item.fresh = false;
    item.start(true);
  };

  let beside = false;

  // In the column: a figure is reached when its middle comes into the middle
  // of the screen, and its title is lit for as long as it stays there.
  const byElement = new Map(items.map((item) => [item.element, item]));
  const observer = new IntersectionObserver((entries) => {
    if (beside) return;
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('viz-on', isIntersecting);
      if (isIntersecting) reach(byElement.get(target));
    }
  }, { rootMargin: '-25% 0px -25% 0px' });
  items.forEach((item) => observer.observe(item.element));
  cleanups.push(() => observer.disconnect());

  // ---- Beside the column ----

  const isFigure = (node) => node.matches('figure[data-viz], .viz-links');

  // The paragraph a figure belongs to: the block before it, or the one after
  // when it opens the essay.
  const anchorOf = (element) => {
    let node = element.previousElementSibling;
    while (node && isFigure(node)) node = node.previousElementSibling;
    if (node) return node;
    node = element.nextElementSibling;
    while (node && isFigure(node)) node = node.nextElementSibling;
    return node;
  };

  // The last block of text about a figure: a few blocks after it, or fewer
  // when a heading or the next figure comes first.
  const lastAbout = (element) => {
    let last = null;
    let count = 0;
    for (let node = element.nextElementSibling; node && count < FOLLOWING; node = node.nextElementSibling) {
      if (/^H\d$/.test(node.tagName) || node.matches('figure[data-viz]')) break;
      if (isFigure(node)) continue;
      last = node;
      count += 1;
    }
    return last;
  };

  let links = null;
  let frame = 0;

  // Redraws what depends on the scroll position: which figure is on stage,
  // and the line from its paragraph. The figure itself is held in the middle
  // of the screen by CSS (position: sticky), so nothing here moves it.
  const draw = () => {
    frame = 0;
    if (!beside) return;
    const view = window.innerHeight;
    const box = container.getBoundingClientRect();

    // On stage: the last figure whose paragraph has come up past the lower
    // part of the screen, until the text about it has gone up past the top part.
    let current = null;
    for (const item of items) {
      item.at = item.anchor.getBoundingClientRect();
      if (item.at.top < view * 0.62) current = item;
    }
    if (current && current.last.getBoundingClientRect().bottom < view * 0.2) current = null;

    for (const item of items) {
      const on = item === current;
      item.element.classList.toggle('viz-on', on);
      item.link.classList.toggle('on', on);
      if (!on) continue;

      // The pen goes on from the end of the last underline: along that line
      // to the edge of the column, then over to the figure in one loose
      // curve, waving a little, and ends in an arrowhead. It meets the
      // figure at its own height where it can, or near the closest corner.
      // The figure's edge is read from its slot, which does not move as the
      // box comes in.
      const rect = item.card.getBoundingClientRect();
      const { left, right, y } = item.line;
      const tipX = item.element.getBoundingClientRect().left - box.left - 6;
      const tipY = clamp(y, rect.top - box.top + 22, rect.bottom - box.top - 22);
      const endX = tipX - 3;
      const fromX = Math.max(right, box.width + 6);
      const pull = (endX - fromX) * 0.6;
      const points = [];
      for (let x = left; x < fromX; x += STEP) points.push([x, y]);
      const under = points.length;
      for (let i = 0; i <= 28; i += 1) {
        const t = i / 28;
        const u = 1 - t;
        points.push([
          u * u * u * fromX + 3 * u * u * t * (fromX + pull) + 3 * u * t * t * (endX - pull) + t * t * t * endX,
          u * u * (u + 3 * t) * y + t * t * (3 * u + t) * tipY,
        ]);
      }
      // The line waves from where the text ends to just before the arrowhead.
      const start = Math.max(0, right - left);
      const total = start + Math.max(0, fromX - right) + Math.hypot(endX - fromX, tipY - y);
      const pen = penned(points, (along, i) => {
        const wave = along > start
          // Uneven, like a hand's: the waves differ a little in length and height.
          ? WAVE * (1 + 0.25 * drift(along, item.seed + 1))
            * Math.sin((along - start) / 14 + item.seed + 0.9 * Math.sin(along / 37 + item.seed))
            * Math.min(1, (along - start) / 44) * (i < under ? 1 : clamp((total - along) / 36, 0, 1))
          : 0;
        return SWAY * drift(along, item.seed) + wave;
      });
      const d = item.under + pen.d;
      item.stroke.setAttribute('d', d);
      item.pen.setAttribute('d', d);
      item.link.style.setProperty('--pen', Math.ceil(Math.max(item.longest, pen.length) + 24));
      // The arrowhead points the way the line comes in.
      const [nearX, nearY] = points[points.length - 4];
      const turn = clamp(Math.atan2(tipY - nearY, endX - nearX) * (180 / Math.PI), -55, 55);
      item.arrow.setAttribute('d', 'M-9 -6.5Q-3.5 -2.5 0 0Q-5 1.5 -10.5 5');
      item.arrow.setAttribute('transform', `translate(${tipX} ${tipY}) rotate(${Math.round(turn)})`);
      // The part of the page the line is in, for the mask that draws it.
      const top = Math.min(item.top, tipY) - 16;
      const bottom = Math.max(y, tipY) + 16;
      for (const [name, value] of [['x', -16], ['y', top], ['width', tipX + 32], ['height', bottom - top]]) {
        item.cover.setAttribute(name, value);
      }
    }
    if (current) reach(current);
  };
  const redraw = () => { frame ||= requestAnimationFrame(draw); };

  // The lines of text in a paragraph, top to bottom: where each one starts
  // and ends, and the height its underline runs at, measured from the
  // paragraph's top left corner.
  const linesOf = (anchor) => {
    const box = anchor.getBoundingClientRect();
    const range = document.createRange();
    const texts = document.createTreeWalker(anchor, NodeFilter.SHOW_TEXT);
    const lines = [];
    for (let node = texts.nextNode(); node; node = texts.nextNode()) {
      if (!node.data.trim()) continue;
      range.selectNodeContents(node);
      for (const { left, right, top, bottom } of range.getClientRects()) {
        if (right - left < 1) continue;
        // Pieces of text that overlap in height are on the same line.
        const line = lines.find((other) => Math.min(bottom, other.bottom) - Math.max(top, other.top)
          > Math.min(bottom - top, other.bottom - other.top) / 2);
        if (line) {
          line.left = Math.min(line.left, left);
          line.right = Math.max(line.right, right);
          line.top = Math.min(line.top, top);
          line.bottom = Math.max(line.bottom, bottom);
        } else {
          lines.push({ left, right, top, bottom });
        }
      }
    }
    if (lines.length === 0) lines.push(box);
    // An underline runs a little under the letters.
    return lines
      .sort((one, other) => one.bottom - other.bottom)
      .map((line) => ({ left: line.left - box.left, right: line.right - box.left, y: line.bottom - box.top + 2.5 }));
  };

  // Every figure is held in the middle of the screen, whatever its height.
  // The underlines of its paragraph stay where they are on the page, so they
  // are drawn here, once: all but the last, which the line to the figure
  // goes on from (see `draw`).
  const arrange = () => {
    if (!beside) return;
    const view = window.innerHeight;
    const box = container.getBoundingClientRect();
    for (const item of items) {
      item.card.style.top = `${Math.max(16, (view - item.card.offsetHeight) / 2)}px`;
      const at = item.anchor.getBoundingClientRect();
      const lines = linesOf(item.anchor).map((line) => ({
        left: at.left - box.left + line.left,
        right: at.left - box.left + line.right,
        y: at.top - box.top + line.y,
      }));
      item.line = lines.pop();
      item.top = lines[0]?.y ?? item.line.y;
      item.under = '';
      item.longest = 0;
      lines.forEach(({ left, right, y }, index) => {
        const points = [];
        for (let x = left; x < right; x += STEP) points.push([x, y]);
        points.push([right, y]);
        const pen = penned(points, (along) => SWAY * drift(along, item.seed + 2 * index + 2));
        item.under += pen.d;
        item.longest = Math.max(item.longest, pen.length);
      });
    }
    redraw();
  };

  const sizes = new ResizeObserver(arrange);

  const setBeside = (next) => {
    if (next === beside) return;
    beside = next;
    container.classList.toggle('railed', beside);
    items.forEach((item) => item.element.classList.remove('viz-on'));

    if (beside) {
      links = document.createElementNS(SVG, 'svg');
      links.setAttribute('class', 'viz-links');
      links.setAttribute('aria-hidden', 'true');
      for (const item of items) {
        item.anchor = anchorOf(item.element);
        item.last = lastAbout(item.element) || item.anchor;
        item.seed = 1 + 1.7 * links.childElementCount;
        item.link = document.createElementNS(SVG, 'g');
        item.link.setAttribute('class', 'viz-link');
        // The line is seen through a mask, a solid copy of itself that is
        // drawn from its start to its end like a pen stroke (site.css).
        const id = `viz-pen-${masks += 1}`;
        item.link.innerHTML = `<mask id="${id}" maskUnits="userSpaceOnUse"><path class="viz-pen"/></mask>`
          + `<path class="viz-stroke" mask="url(#${id})"/><path class="viz-arrow"/>`;
        [item.cover, item.stroke, item.arrow] = item.link.children;
        item.pen = item.cover.firstChild;
        links.append(item.link);
      }
      container.append(links);
      sizes.observe(container);
      items.forEach((item) => sizes.observe(item.card));
      window.addEventListener('scroll', redraw, { passive: true });
      window.addEventListener('resize', arrange);
      arrange();
    } else {
      sizes.disconnect();
      window.removeEventListener('scroll', redraw);
      window.removeEventListener('resize', arrange);
      cancelAnimationFrame(frame);
      frame = 0;
      links.remove();
      for (const item of items) {
        item.card.style.top = '';
      }
    }
  };

  const wide = window.matchMedia(BESIDE);
  const onWidth = () => setBeside(wide.matches && items.every((item) => anchorOf(item.element)));
  wide.addEventListener('change', onWidth);
  onWidth();
  cleanups.push(() => {
    wide.removeEventListener('change', onWidth);
    setBeside(false);
  });

  return stopAll;
}

export { mountVisuals };
