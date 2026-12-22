// visuals.js — small animated figures inside an essay.
//
// An essay places one with `<figure data-viz="name"><figcaption>…</figcaption></figure>`.
// Each figure is drawn as a framed box with a title and a replay button. On a
// phone the box sits in the column and plays once when the reader gets to it.
// On a wide screen the column reads without the figures: the paragraph a
// figure belongs to carries a small pulsing dot, and a click on it brings the
// figure in beside the text (see "Placing the figures").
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

// A figure with a switch in it. The figure starts with the switch off, and
// flips it by itself after `wait` milliseconds unless the reader gets to it
// first. `name` is the class the stage carries while the switch is on.
const switched = (name, wait) => (stage, { animate }) => {
  const input = stage.querySelector('input');
  const set = (on) => {
    input.checked = on;
    stage.classList.toggle(name, on);
  };
  input.onchange = () => set(input.checked);
  set(false);
  if (!animate) return () => {};
  const timer = setTimeout(() => set(true), wait);
  input.addEventListener('pointerdown', () => clearTimeout(timer), { once: true });
  return () => clearTimeout(timer);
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
  run: switched('broken', 5200),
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

// Three jobs that were split by craft, and the one role that is left of them.
const crafts = [['analyst', 'SQL, dashboards'], ['ML engineer', 'training models'], ['data engineer', 'pipelines']];

const flat = {
  title: 'what sets a job apart',
  html: `
    <div class="vz-three">
      ${crafts.map(([name, craft], n) => `<span class="vz-role" data-at="${300 + n * 300}"><b>${name}</b><span class="vz-craft" data-at="${2300 + n * 350}">${craft}</span></span>`).join('')}
    </div>
    <div class="vz-took" data-at="3500">↓ the AI can do all three</div>
    <div class="vz-left" data-at="4500"><b>one broader role</b><small>knows what the numbers mean here, steers the AI, checks the answer</small></div>
    <div class="vz-stats" data-at="5600">The craft used to set these jobs apart. Now it’s what each person knows about the business.</div>`,
};

// One question asked by three teams. `extra` is the part of an answer that
// the company's own definition leaves out. The bars share a scale of $480k.
const SCALE = 480;
const answers = [
  ['finance', 0, 'left out trials and paused accounts'],
  ['leadership', 40, 'counted trial accounts'],
  ['sales', 70, 'counted trials and paused accounts'],
];
const share = (thousands) => `${((thousands / SCALE) * 100).toFixed(1)}%`;

const mrr = {
  title: '“what was our MRR last month?”',
  html: `
    <label class="vz-switch"><input type="checkbox"><span>MRR is written down once, in a skill every AI loads</span></label>
    ${answers.map(([team, extra, how], n) => `
      <div class="vz-ask" data-at="${300 + n * 700}">
        <span class="vz-ask-name"><b>${team}</b></span>
        <span class="vz-sum"><i style="--w:${share(400)}"></i>${extra ? `<i class="extra" style="--w:${share(extra)}"></i>` : ''}</span>
        <span class="vz-ask-value"><b class="if-loose">$${400 + extra}k</b><b class="if-defined">$400k</b></span>
        <small class="if-loose">${how}</small><small class="if-defined">the written definition</small>
      </div>`).join('')}
    <div class="vz-legend" data-at="2400"><span><i class="vz-key plain"></i>MRR the way the company defines it</span><span><i class="vz-key fresh"></i>accounts that should have been left out</span></div>
    <div class="vz-stats" data-at="2400"><span class="if-loose">Three answers, and nothing looks wrong with any of them.</span><span class="if-defined">The same number, whoever asks.</span></div>`,
  // Shows the three answers first, then writes the definition down.
  run: switched('defined', 5000),
};

// What a skill for one metric holds: a part a query could give you, and a
// part that only comes from having been there.
const lived = [
  ['what stays out', 'trials, paused accounts, our own test accounts'],
  ['the history', 'the pricing change, and what it did to old plans'],
  ['the agenda', 'what the company wants to grow this year'],
  ['the hidden agenda', 'what the number is really used for'],
];

const skill = {
  title: 'inside the MRR skill',
  html: `
    <small class="vz-part" data-at="300">anyone can write this</small>
    <div class="vz-layers">
      <div class="vz-layer" data-at="300"><b>the formula</b><span>active subscriptions, added up per month</span></div>
    </div>
    <small class="vz-part mine" data-at="1300">only someone who was there can write this</small>
    <div class="vz-layers mine">
      ${lived.map(([name, note], n) => `<div class="vz-layer" data-at="${1700 + n * 500}"><b>${name}</b><span>${note}</span></div>`).join('')}
    </div>
    <div class="vz-stats" data-at="4100">One line of formula, and four of things you only know by working there.</div>`,
};

// Two runs of the same questions, with the skill fixed in between.
const check = (at, text, note = '', miss = false) => `
  <div${miss ? ' class="miss"' : ''} data-at="${at}"><span>${miss ? '✗' : '✓'}</span><span>${text}${note && `<em>${note}</em>`}</span></div>`;

const evals = {
  title: 'running the evals',
  html: `
    <div class="vz-run" data-at="200"><b>run 1</b><small>the skill as I first wrote it</small></div>
    <div class="vz-log vz-checks">
      ${check(700, 'MRR for October', '$400k, the number I signed off on')}
      ${check(1400, 'MRR by plan adds up to the total')}
      ${check(2100, 'MRR when customers pause', 'got $430k, expected $400k', true)}
    </div>
    <div class="vz-patch" data-at="3300"><small>added to the skill</small>+ paused accounts are not MRR</div>
    <div class="vz-run" data-at="4500"><b>run 2</b><small>after the fix</small></div>
    <div class="vz-log vz-checks">
      ${check(5000, 'the same three questions')}
      ${check(5700, 'a new one, from a question finance asked')}
    </div>
    <div class="vz-stats" data-at="6600">The miss was something I knew and never wrote down.</div>`,
};

// Five messages from the site monitor, and who writes each one down. The
// switch raises the logger's own level, which is checked before any handler's.
const sent = (at, level, text, terminal, file, lost = false) => `
  <div class="vz-line${lost ? ' lost' : ''}" data-at="${at}">
    <b>${level}</b><span>${text}</span><i>${terminal ? '✓' : '·'}</i>
    <i>${lost ? '<span class="if-loose">✓</span><span class="if-raised">·</span>' : file ? '✓' : '·'}</i>
  </div>`;

const levels = {
  title: 'where each line goes',
  html: `
    <label class="vz-switch"><input type="checkbox"><span>raise the logger to WARNING</span></label>
    <div class="vz-line head"><span></span><span></span><small>terminal</small><small>file</small></div>
    ${sent(300, 'DEBUG', 'answered in 0.31s', false, false)}
    ${sent(800, 'INFO', 'status OK', false, true, true)}
    ${sent(1300, 'WARNING', 'status code 500', true, true)}
    ${sent(1800, 'ERROR', 'no answer', true, true)}
    ${sent(2300, 'CRITICAL', 'monitor stopped', true, true)}
    <div class="vz-stats" data-at="3000"><span class="if-loose">The file keeps the whole run. The terminal only gets the bad news.</span><span class="if-raised">Now the file has no record of anything going right.</span></div>`,
  run: switched('raised', 5200),
};

const FIGURES = { loop, wait, transport, context, shared, room, tools, trace, price, arch, cache, flat, mrr, skill, evals, levels };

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

// From this width the figures leave the column, and each one is opened from
// its paragraph; site.css ("Figures beside the text") makes the room for it.
const BESIDE = '(min-width: 1180px)';

// How many blocks of text after a figure still talk about it. An open figure
// stays until they have been scrolled off the screen.
const FOLLOWING = 2;

// The blocks a figure can be opened from. One that follows anything else
// (a table, a picture) stays in the column, and so does the rest of its essay.
const TEXT = 'p, ul, ol, blockquote, h2, h3, h4';

// How long a box takes to fade out (site.css), after which it is taken away.
const LEAVE = 340;

// The end of a line on its figure is on a spring: how hard it pulls toward
// its place, and how much it is slowed, so that it settles without swinging.
const SPRING = 300;
const DAMPING = 27;

// How far, in pixels, a line may lean toward its figure while it is still
// in the column. More would run it into the text above or below.
const LEAN = 11;

// Numbers the figures and the masks of their lines, whose ids have to be
// different on a page.
let ids = 0;

const SVG = 'http://www.w3.org/2000/svg';
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

// Draws every figure in the essay. Returns a function that stops them all.
//
// In the column, a figure is a box between two paragraphs and plays when it
// is scrolled to. On a wide screen the figures are out of the column, and the
// essay is read in the middle of the screen with its contents beside it. Each
// figure is tied to the paragraph before it (its "anchor"), which ends in a
// pulsing dot. A click on the paragraph or the dot opens the figure: the
// column moves left, the contents step aside, the figure comes in on the
// right and plays, and a line runs from the paragraph to it. Another click,
// the figure's own "hide" or Escape puts everything back, and so does
// scrolling the paragraph and the text about it off the screen. One figure is
// open at a time.
function mountVisuals(container) {
  const cleanups = [];
  const items = [];
  let open = null;    // beside the column: the figure that is showing, if any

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
    element.id ||= `viz-${ids += 1}`;
    const card = document.createElement('div');
    card.className = 'viz-card';
    const head = document.createElement('div');
    head.className = 'viz-head';
    head.innerHTML = `<span class="viz-name">${figure.title}</span><button type="button" class="viz-replay">replay</button>`
      + '<button type="button" class="viz-hide">hide</button>';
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
    const item = { element, card, start, halt: () => stop(), title: figure.title, fresh: true };
    head.querySelector('.viz-replay').onclick = () => start(true);
    head.querySelector('.viz-hide').onclick = () => { if (open === item) setOpen(null); };
    items.push(item);
    cleanups.push(() => stop());
  }

  const stopAll = () => cleanups.forEach((cleanup) => cleanup());
  if (items.length === 0) return stopAll;
  if (typeof IntersectionObserver !== 'function' || typeof ResizeObserver !== 'function') {
    items.forEach((item) => item.start(false));
    return stopAll;
  }

  let beside = false;

  // In the column: a figure plays the first time its middle comes into the
  // middle of the screen, and its title is lit for as long as it stays there.
  const byElement = new Map(items.map((item) => [item.element, item]));
  const observer = new IntersectionObserver((entries) => {
    if (beside) return;
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('viz-on', isIntersecting);
      const item = byElement.get(target);
      if (isIntersecting && item.fresh) {
        item.fresh = false;
        item.start(true);
      }
    }
  }, { rootMargin: '-25% 0px -25% 0px' });
  items.forEach((item) => observer.observe(item.element));
  cleanups.push(() => observer.disconnect());

  // ---- Beside the column ----

  const page = document.documentElement;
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

  // Where a paragraph's dot goes: after its last words. In a list or a quote
  // that is inside its last item or paragraph.
  const lastLine = (anchor) => {
    let node = anchor;
    while (node.lastElementChild?.matches('p, li, ul, ol, blockquote')) node = node.lastElementChild;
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
  let drawn = 0;

  // A box is held in the middle of the screen, whatever its height, by CSS
  // (position: sticky), so nothing moves it as the page scrolls.
  const place = (item) => {
    item.card.style.top = `${Math.max(16, (window.innerHeight - item.card.offsetHeight) / 2)}px`;
    item.tail = tailOf(item.anchor);
  };

  // Opens a figure, or with null closes the one that is open.
  function setOpen(next) {
    if (next === open) return;
    const last = open;
    open = next;
    if (last) {
      // Focus goes back to the paragraph's dot before the box is hidden.
      if (last.element.contains(document.activeElement)) last.cue.focus({ preventScroll: true });
      last.element.classList.remove('viz-on');
      last.anchor.classList.remove('viz-anchor-on');
      last.link.classList.remove('on');
      last.cue.setAttribute('aria-expanded', 'false');
      last.halt();
      // The box is taken away once it has faded.
      last.leaving = setTimeout(() => last.element.classList.remove('viz-shown'), still() ? 0 : LEAVE);
    }
    if (next) {
      clearTimeout(next.leaving);
      next.element.classList.add('viz-shown');
      place(next);
      void next.card.offsetWidth;   // the box is in its place, unseen, before it comes in
      next.element.classList.add('viz-on');
      next.anchor.classList.add('viz-anchor-on');
      next.cue.setAttribute('aria-expanded', 'true');
      // A dot stops pulsing once its figure has been seen.
      next.cue.classList.add('viz-cue-seen');
      next.start(true);
    }
    // site.css moves the column and hides the contents while this is set.
    page.toggleAttribute('data-figure', !!next);
    redraw();
  }
  const toggle = (item) => setOpen(open === item ? null : item);

  // Redraws what depends on the scroll position: the line from the open
  // figure's paragraph, and whether the figure should still be there.
  const draw = (now) => {
    frame = 0;
    const item = open;
    if (!beside || !item) return;
    // Time since the last frame, for the spring below.
    const step = Math.min(0.032, Math.max(0.001, (now - drawn) / 1000)) || 0.016;
    drawn = now;
    const view = window.innerHeight;
    const box = container.getBoundingClientRect();
    item.at = item.anchor.getBoundingClientRect();

    // A figure closes by itself once its paragraph and the text about it
    // have been scrolled off the screen.
    if (item.at.top > view || item.last.getBoundingClientRect().bottom < 0) {
      setOpen(null);
      return;
    }

    // The line holds on to the figure for as long as the end of its
    // paragraph is on the screen, and lets go once that has scrolled away.
    const end = item.at.top + item.tail.y;
    const linked = end > 0 && end < view;
    const fresh = linked && !item.link.classList.contains('on');
    item.link.classList.toggle('on', linked);

    // The line carries on from where the paragraph's underline ends and
    // meets the figure's edge at its own height where it can, or at the
    // nearest corner. That end is on a spring: as the page scrolls it
    // trails a little behind and then settles, so the line bends like a
    // thread, not a rod. The edge is read from the figure's slot, which
    // does not move as the box comes in.
    const rect = item.card.getBoundingClientRect();
    const target = clamp(end, rect.top + 17, rect.bottom - 17);
    if (fresh || still()) {
      item.end = target;
      item.speed = 0;
    } else {
      item.speed += (SPRING * (target - item.end) - DAMPING * item.speed) * step;
      item.end += item.speed * step;
      if (Math.abs(target - item.end) < 0.3 && Math.abs(item.speed) < 3) item.end = target;
      else redraw();
    }

    // Its path: along under the rest of the last line, leaning toward the
    // figure, then across the gap between the column and the figure in one
    // curve that arrives level.
    const fromX = item.at.left - box.left + item.tail.x + 8;
    const fromY = end - box.top;
    const toX = item.element.getBoundingClientRect().left - box.left;
    const toY = item.end - box.top;
    const run = Math.max(0, box.width + 2 - fromX);
    const bendX = fromX + run;
    const lean = clamp((toY - fromY) * 0.2, -LEAN, LEAN) * Math.min(1, run / 140);
    const bendY = fromY + lean;
    const pull = (toX - bendX) * (0.5 + 0.3 * Math.min(1, Math.abs(toY - bendY) / 220));
    // The curve leaves the bend the way the first part came into it.
    const slope = run ? (lean * 0.5) / (run * 0.3) : 0;
    const d = (run ? `M${fromX} ${fromY}C${fromX + run * 0.45} ${fromY} ${bendX - run * 0.3} ${bendY - lean * 0.5} ${bendX} ${bendY}` : `M${fromX} ${fromY}`)
      + `C${bendX + pull} ${bendY + pull * slope} ${toX - pull} ${toY} ${toX} ${toY}`;
    item.line.setAttribute('d', d);
    item.pen.setAttribute('d', d);
    // The line is seen through a mask that is drawn from the paragraph to
    // the figure (site.css). The mask needs to know where the line is, and
    // a length no shorter than the line's.
    const top = Math.min(fromY, toY) - 24;
    for (const [name, value] of [['x', fromX - 12], ['y', top], ['width', toX - fromX + 24], ['height', Math.max(fromY, toY) + 24 - top]]) {
      item.cover.setAttribute(name, value);
    }
    item.link.style.setProperty('--pen', Math.ceil(toX - fromX + Math.abs(toY - fromY) + 24));
    item.dot.setAttribute('cx', toX);
    item.dot.setAttribute('cy', toY);
  };
  const redraw = () => { frame ||= requestAnimationFrame(draw); };

  // Where a paragraph's underline ends: the end of its last line of text,
  // measured from the paragraph's top left corner.
  const tailOf = (anchor) => {
    const texts = document.createTreeWalker(anchor, NodeFilter.SHOW_TEXT);
    let last = null;
    for (let node = texts.nextNode(); node; node = texts.nextNode()) {
      if (node.data.trim()) last = node;
    }
    const box = anchor.getBoundingClientRect();
    if (!last) return { x: box.width, y: box.height };
    const range = document.createRange();
    range.selectNodeContents(last);
    const end = [...range.getClientRects()].at(-1) || box;
    // The underline runs a little under the letters.
    return { x: end.right - box.left, y: end.bottom - box.top + 2 };
  };

  // The open figure is measured again when the screen or the essay changes size.
  const arrange = () => {
    if (!beside || !open) return;
    place(open);
    redraw();
  };
  const sizes = new ResizeObserver(arrange);

  // A click anywhere on a figure's paragraph opens or closes the figure,
  // unless it lands on a link or ends a selection of its text.
  const onAnchor = (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target.closest('a, button, input, video')) return;
    if (String(window.getSelection?.() ?? '')) return;
    const item = items.find((each) => each.anchor === event.currentTarget);
    if (item) toggle(item);
  };

  const onKey = (event) => {
    if (event.key === 'Escape' && open) setOpen(null);
  };

  const setBeside = (next) => {
    if (next === beside) return;
    beside = next;
    container.classList.toggle('railed', beside);
    items.forEach((item) => item.element.classList.remove('viz-on'));

    if (beside) {
      // `railing` holds the paragraphs' transitions back while they are set
      // up (site.css): without it their underlines would be seen for a
      // moment when the page loads, fading out.
      container.classList.add('railing');
      links = document.createElementNS(SVG, 'svg');
      links.setAttribute('class', 'viz-links');
      links.setAttribute('aria-hidden', 'true');
      for (const item of items) {
        item.anchor = anchorOf(item.element);
        item.last = lastAbout(item.element) || item.anchor;
        // Two figures can share a paragraph; a click on it opens the first.
        if (!item.anchor.classList.contains('viz-anchor')) item.anchor.addEventListener('click', onAnchor);
        item.anchor.classList.add('viz-anchor');

        // The dot: a real button at the end of the paragraph, kept on the
        // last line with the last word, so the keyboard and screen readers
        // can open the figure too. Its label (site.css shows it when the
        // paragraph is pointed at) is the figure's title.
        item.cue = document.createElement('button');
        item.cue.type = 'button';
        item.cue.className = 'viz-cue';
        item.cue.dataset.name = item.title;
        item.cue.setAttribute('aria-label', `Figure: ${item.title}`);
        item.cue.setAttribute('aria-expanded', 'false');
        item.cue.setAttribute('aria-controls', item.element.id);
        item.cue.innerHTML = '<i></i>';
        item.cue.onclick = () => toggle(item);
        item.glue = document.createTextNode('\u00A0');
        lastLine(item.anchor).append(item.glue, item.cue);

        item.link = document.createElementNS(SVG, 'g');
        item.link.setAttribute('class', 'viz-link');
        const id = `viz-pen-${ids += 1}`;
        item.link.innerHTML = `<mask id="${id}" maskUnits="userSpaceOnUse"><path class="viz-pen"/></mask>`
          + `<path class="viz-line" mask="url(#${id})"/><circle r="3"/>`;
        [item.cover, item.line, item.dot] = item.link.children;
        item.pen = item.cover.firstChild;
        links.append(item.link);
      }
      container.append(links);
      sizes.observe(container);
      items.forEach((item) => sizes.observe(item.card));
      window.addEventListener('scroll', redraw, { passive: true });
      window.addEventListener('resize', arrange);
      document.addEventListener('keydown', onKey);
      void container.offsetWidth;   // the paragraphs are styled before their transitions are given back
      container.classList.remove('railing');
    } else {
      setOpen(null);
      sizes.disconnect();
      window.removeEventListener('scroll', redraw);
      window.removeEventListener('resize', arrange);
      document.removeEventListener('keydown', onKey);
      cancelAnimationFrame(frame);
      frame = 0;
      links.remove();
      for (const item of items) {
        clearTimeout(item.leaving);
        item.element.classList.remove('viz-shown');
        item.anchor.classList.remove('viz-anchor', 'viz-anchor-on');
        item.anchor.removeEventListener('click', onAnchor);
        item.cue.remove();
        item.glue.remove();
        item.card.style.top = '';
      }
    }
  };

  const wide = window.matchMedia(BESIDE);
  const onWidth = () => setBeside(wide.matches && items.every((item) => anchorOf(item.element)?.matches(TEXT)));
  wide.addEventListener('change', onWidth);
  onWidth();
  cleanups.push(() => {
    wide.removeEventListener('change', onWidth);
    setBeside(false);
  });

  return stopAll;
}

export { mountVisuals };
