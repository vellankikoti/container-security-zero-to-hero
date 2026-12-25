// A small "living map": one SVG world, a camera that frames the current step, packets that show cause and effect.
const $ = (s) => document.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent?.appendChild(n); return n; };
const map = $('#map');
const state = { lesson: 0, step: -1, playing: false, speed: 1, run: 0, lab: { call: 'unshare', seccomp: true } };
const nodes = {};
const answered = new Set();
let layerLinks, layerFx, view = { x: 0, y: 0, w: 1600, h: 1000 };

function build() {
  const zones = el('g', {}, map);
  for (const z of ZONES) {
    const g = el('g', { class: 'zone ' + (z.kernel ? 'kz' : ''), 'data-z': z.id }, zones);
    el('rect', { x: z.x, y: z.y, width: z.w, height: z.h, rx: 26 }, g);
    el('text', { x: z.x + 20, y: z.y + 32 }, g).textContent = z.label;
  }
  layerLinks = el('g', {}, map);
  for (const [id, a] of Object.entries(ACTORS)) {
    const g = el('g', { class: 'actor', transform: `translate(${a.x},${a.y})` }, map);
    el('circle', { class: 'ring', r: 48 }, g);
    if (a.icon) el('image', { href: `icons/${a.icon}.svg`, x: -34, y: -34, width: 68, height: 68 }, g);
    else { el('rect', { class: 'shape', x: -36, y: -30, width: 72, height: 60, rx: 14 }, g); el('text', { class: 'glyph', y: 6 }, g).textContent = a.glyph; }
    el('text', { y: 60 }, g).textContent = a.label;
    if (a.sub) el('text', { class: 'sub', y: 78 }, g).textContent = a.sub;
    const b = el('g', { class: 'badge', transform: 'translate(0,-56)' }, g);
    el('rect', { x: -52, y: -13, width: 104, height: 24 }, b); el('text', { y: 4 }, b);
    nodes[id] = g;
  }
  layerFx = el('g', {}, map);
}

// ---------- camera ----------
function frame(ids) {
  const pts = ids.map((i) => ACTORS[i]);
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  let x = Math.min(...xs) - 130, y = Math.min(...ys) - 150, w = Math.max(...xs) - Math.min(...xs) + 260, h = Math.max(...ys) - Math.min(...ys) + 290;
  const min = map.clientWidth < 600 ? 420 : 760;
  if (w < min) { x -= (min - w) / 2; w = min; }
  return { x, y, w, h };
}
function fly(to) {
  const from = { ...view }, t0 = performance.now(), dur = reduced ? 1 : 750, run = state.run;
  const tick = (now) => {
    if (run !== state.run) return;
    const t = Math.min(1, (now - t0) / dur), k = 1 - Math.pow(1 - t, 3);
    for (const key of ['x', 'y', 'w', 'h']) view[key] = from[key] + (to[key] - from[key]) * k;
    map.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ---------- packets ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function send(ev, run) {
  const a = ACTORS[ev.from], b = ACTORS[ev.to], bad = ev.bad ? ' bad' : '';
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - Math.max(40, Math.abs(a.x - b.x) * 0.16);
  const path = el('path', { class: 'link-line' + bad, d: `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}` }, layerLinks);
  const dot = el('circle', { class: 'packet' + bad, r: 10 }, layerFx);
  nodes[ev.from].classList.add('live');
  const len = path.getTotalLength(), dur = reduced ? 1 : 850 / state.speed, t0 = performance.now();
  await new Promise((done) => {
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur), p = path.getPointAtLength(len * (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2));
      dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
      if (t < 1 && run === state.run) requestAnimationFrame(tick); else done();
    };
    requestAnimationFrame(tick);
  });
  dot.remove();
  if (run !== state.run) return;
  nodes[ev.from].classList.remove('live'); nodes[ev.to].classList.add('live');
  layerFx.querySelector('.callout')?.remove();
  const c = el('g', { class: 'callout', transform: `translate(${b.x},${b.y + (b.sub ? 108 : 94)})` }, layerFx);
  const w = ev.label.length * 7.9 + 24;
  el('rect', { x: -w / 2, y: -17, width: w, height: 28, rx: 14 }, c); el('text', { y: 2 }, c).textContent = ev.label;
  await sleep(reduced ? 300 : 650 / state.speed);
  nodes[ev.to].classList.remove('live');
}

function badge(id, saw, text) {
  nodes[id].classList.remove('saw', 'blind'); nodes[id].classList.add(saw ? 'saw' : 'blind');
  nodes[id].querySelector('.badge text').textContent = text;
}
function reset() {
  layerLinks.replaceChildren(); layerFx.replaceChildren();
  for (const n of Object.values(nodes)) n.classList.remove('live', 'refuse', 'skipped', 'saw', 'blind', 'dim');
}

async function animate(events, step) {
  const run = state.run;
  for (const id of step.refuse || []) nodes[id].classList.add('refuse');
  for (const id of step.skip || []) nodes[id].classList.add('skipped');
  await sleep(reduced ? 0 : 500);
  for (const ev of events) { if (run !== state.run) return; await send(ev, run); }
  if (run !== state.run) return;
  showBadges(step);
}
// A quiz step keeps its answer (badges and output) hidden until the learner guesses.
const sealed = (s) => s.quiz && !answered.has(s);
function showBadges(step) { if (!sealed(step)) for (const [id, [saw, text]] of Object.entries(step.badges || {})) badge(id, saw, text); }
function terminal() {
  const term = lesson().steps.slice(0, state.step + 1).flatMap((x) => (sealed(x) ? (x.term || []).filter((t) => t.startsWith('$')) : x.term || []));
  $('#termBody').replaceChildren(...(term.length ? term : ['$ ']).map((t) => { const d = document.createElement('div'); d.textContent = t; if (t.startsWith('$')) d.className = 'cmd'; return d; }));
  $('#termBody').scrollTop = 1e6;
}

// ---------- the blind spot playground ----------
function labStep() {
  const { call, seccomp } = state.lab, refused = seccomp || call !== 'unshare';
  const events = [{ from: 'app', to: 'gate', label: `${call}()` }];
  if (seccomp) events.push({ from: 'gate', to: 'exit', label: 'refused: EPERM', bad: true });
  else events.push({ from: 'gate', to: 'enter', label: 'allowed in' }, { from: 'enter', to: 'fn', label: 'kernel function' },
    { from: 'fn', to: 'exit', label: refused ? 'EPERM (no capability)' : 'success', bad: refused });
  events.push({ from: 'exit', to: 'falco', label: 'syscall exit' });
  return { events, refuse: seccomp ? ['gate'] : [], skip: seccomp ? ['enter', 'fn'] : [],
    badges: { falco: [true, 'saw 10/10'], tetra: [!seccomp, seccomp ? 'saw 0/10' : 'saw 10/10'], exitpol: [refused, refused ? 'saw 10/10' : 'silent 0'] } };
}

// ---------- page ----------
const lesson = () => LESSONS[state.lesson];
function render() {
  state.run++;
  const L = lesson(), i = state.step, s = i < 0 ? null : L.steps[i];
  reset();
  for (const [id, n] of Object.entries(nodes)) n.classList.toggle('gone', !L.show.includes(id));
  map.querySelectorAll('.zone').forEach((z) => (z.style.display = L.zones.includes(z.dataset.z) ? '' : 'none'));
  const focus = s?.focus || L.show;
  fly(frame(focus));
  if (s) for (const id of L.show) if (!focus.includes(id)) nodes[id].classList.add('dim');

  terminal();

  const story = $('#story');
  if (!s) story.innerHTML = `<div class="count">Lesson ${state.lesson + 1} of ${LESSONS.length} &middot; ${L.steps.length} steps</div><h1>${L.title}</h1><p>${L.hook}</p><p class="soft">${L.intro}</p><button class="go" id="start">Start</button>`;
  else {
    const last = i === L.steps.length - 1;
    story.innerHTML = `<div class="count">${i + 1} of ${L.steps.length}</div><h1>${s.title}</h1><h2>${s.sub}</h2><p class="soft">${s.text}</p>
      ${s.lab ? `<div class="chips">${['unshare', 'mount', 'bpf'].map((c) => `<button data-call="${c}" class="${c === state.lab.call ? 'on' : ''}">${c}</button>`).join('')}<button id="sec" class="${state.lab.seccomp ? 'on' : ''}" aria-pressed="${state.lab.seccomp}">seccomp ${state.lab.seccomp ? 'on' : 'off'}</button><button id="run">Run it</button></div>` : ''}
      ${s.quiz ? `<div><p><b>${s.quiz.q}</b></p>${s.quiz.options.map((o, n) => `<button class="choice" data-n="${n}">${o}</button>`).join('')}<p id="answer"></p></div>` : ''}
      ${s.evidence ? '<button class="link" id="see">See the real thing</button>' : ''}<button class="link" id="whyBtn">Why?</button>
      <div class="why" id="why" hidden>${s.why}${s.source ? ` <a class="link" target="_blank" rel="noopener" href="${s.source}">Primary source</a>` : ''}</div>
      ${last ? `<p><button class="go" id="after">${state.lesson < LESSONS.length - 1 ? 'Next lesson' : 'Back to the start'}</button></p>` : ''}`;
  }
  story.scrollTop = 0;
  $('#start') && ($('#start').onclick = () => go(state.lesson, 0));
  $('#after') && ($('#after').onclick = () => go((state.lesson + 1) % LESSONS.length, -1));
  $('#whyBtn') && ($('#whyBtn').onclick = () => ($('#why').hidden = !$('#why').hidden));
  $('#see') && ($('#see').onclick = () => { $('#sheetTitle').textContent = s.evidence.title; $('#sheetBody').textContent = s.evidence.text; $('#sheet').hidden = false; });
  story.querySelectorAll('.choice').forEach((b) => (b.onclick = () => {
    const n = +b.dataset.n; story.querySelectorAll('.choice').forEach((x) => x.classList.toggle('right', +x.dataset.n === s.quiz.answer));
    if (n !== s.quiz.answer) b.classList.add('wrong');
    answered.add(s); showBadges(s); terminal();
    $('#answer').innerHTML = `${n === s.quiz.answer ? '<b>You called it.</b>' : '<b>Not this time.</b>'} ${s.quiz.explain}`;
  }));
  story.querySelectorAll('[data-call]').forEach((b) => (b.onclick = () => { state.lab.call = b.dataset.call; state.playing = false; render(); }));
  $('#sec') && ($('#sec').onclick = () => { state.lab.seccomp = !state.lab.seccomp; state.playing = false; render(); });
  $('#run') && ($('#run').onclick = () => { render(); const l = labStep(); animate(l.events, l); });

  $('#track').replaceChildren(...L.steps.map((x, n) => { const b = document.createElement('button'); b.className = n <= i ? 'on' : ''; b.title = x.title; b.setAttribute('aria-label', `Step ${n + 1}: ${x.title}`); b.onclick = () => go(state.lesson, n); return b; }));
  $('#prev').disabled = i < 0; $('#next').disabled = i >= L.steps.length - 1;
  $('#play').innerHTML = state.playing ? '&#10074;&#10074;' : '&#9654;';
  if (s && !s.lab) { const run = state.run; animate(s.events || [], s).then(async () => { if (!state.playing || run !== state.run) return; await sleep(1800 / state.speed); if (run !== state.run) return; if (state.step < L.steps.length - 1) go(state.lesson, state.step + 1); else { state.playing = false; $('#play').innerHTML = '&#9654;'; } }); }
  else if (s?.lab) state.playing = false;
}
function go(l, s) {
  state.lesson = l; state.step = s; $('#menu').hidden = true; $('#sheet').hidden = true;
  history.replaceState(null, '', `#${LESSONS[l].id}${s < 0 ? '' : '/' + (s + 1)}`);
  scrollTo(0, 0);
  render();
}
function fromHash() {
  const [id, n] = location.hash.slice(1).split('/');
  const l = Math.max(0, LESSONS.findIndex((x) => x.id === id));
  go(l, n ? Math.min(Math.max(+n - 1, 0), LESSONS[l].steps.length - 1) || 0 : -1);
}
const move = (d) => { state.playing = false; const n = state.step + d; if (n >= -1 && n < lesson().steps.length) go(state.lesson, n); };
build();
$('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1);
$('#play').onclick = () => { if (state.playing) { state.playing = false; $('#play').innerHTML = '&#9654;'; return; } state.playing = true; go(state.lesson, state.step < 0 || state.step === lesson().steps.length - 1 ? 0 : state.step); };
$('#speed').onclick = () => { state.speed = { 1: 2, 2: 0.5, 0.5: 1 }[state.speed]; $('#speed').textContent = state.speed + '×'; };
$('#theme').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? '' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('theme', t); } catch {} };
try { document.documentElement.dataset.theme = localStorage.getItem('theme') || ''; } catch {}
$('#lessonsBtn').onclick = () => {
  const m = $('#menu'); m.hidden = !m.hidden;
  m.replaceChildren(...LESSONS.map((l, n) => { const b = document.createElement('button'); b.className = n === state.lesson ? 'on' : ''; b.innerHTML = `${n + 1}. ${l.title}<small>${l.hook}</small>`; b.onclick = () => { state.playing = false; go(n, -1); }; return b; }));
};
$('#closeSheet').onclick = () => ($('#sheet').hidden = true);
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); if (e.key === 'Escape') { $('#sheet').hidden = true; $('#menu').hidden = true; } });
addEventListener('hashchange', fromHash);
let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(render, 200); });
fromHash();
