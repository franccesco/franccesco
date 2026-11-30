// visuals.js — small animated figures inside an essay.
//
// An essay places one with `<figure data-viz="name"><figcaption>…</figcaption></figure>`.
// Each figure is drawn as a pane, like the ones on the homepage, and plays once
// when the reader scrolls to it. The pane's replay button plays it again.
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

// Draws every figure in the essay and plays each one when it is scrolled to.
// Returns a function that stops them all.
function mountVisuals(container) {
  const cleanups = [];
  const starters = new Map();

  for (const element of container.querySelectorAll('figure[data-viz]')) {
    const figure = FIGURES[element.dataset.viz];
    if (!figure) continue;

    element.querySelectorAll(':scope > .pane-head, :scope > .viz-stage').forEach((old) => old.remove());
    element.classList.add('viz');
    const head = document.createElement('div');
    head.className = 'pane-head';
    head.innerHTML = `<span class="pane-name">${figure.title}</span><button type="button" class="viz-replay">replay</button>`;
    const stage = document.createElement('div');
    stage.className = `viz-stage vz-${element.dataset.viz}`;
    stage.innerHTML = figure.html;
    stage.querySelectorAll('.vz-cmd').forEach((command) => {
      command.style.setProperty('--n', command.textContent.length);
    });
    element.prepend(head, stage);
    figure.setup?.(stage);

    let stop = () => {};
    const start = (animate) => {
      stop();
      stop = play(figure, stage, animate && !still());
    };
    head.querySelector('.viz-replay').onclick = () => start(true);
    starters.set(element, start);
    cleanups.push(() => stop());
  }

  if (typeof IntersectionObserver !== 'function') {
    starters.forEach((start) => start(false));
    return () => cleanups.forEach((cleanup) => cleanup());
  }

  // A figure plays the first time its middle comes into the middle of the
  // screen, and is the lit pane for as long as it stays there.
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('pane-on', isIntersecting);
      if (isIntersecting && starters.has(target)) {
        starters.get(target)(true);
        starters.delete(target);
      }
    }
  }, { rootMargin: '-25% 0px -25% 0px' });
  starters.forEach((_, element) => observer.observe(element));
  cleanups.push(() => observer.disconnect());

  return () => cleanups.forEach((cleanup) => cleanup());
}

export { mountVisuals };
