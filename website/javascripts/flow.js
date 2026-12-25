// Click-through diagrams in the site's visual language. Data: diagrams.js (720 wide).
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const base = document.body.dataset.base.replace(/\/?$/, '/');
  const make = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.appendChild(n); return n; };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // a gentle curve that leaves and arrives at the edge of each tile, never through a label
  const curve = (a, b) => {
    const [x1, y1, x2, y2] = [a[2], a[3], b[2], b[3]];
    if (Math.abs(y1 - y2) < 10) { const s = x2 > x1 ? 1 : -1; return `M${x1 + 44 * s} ${y1}L${x2 - 44 * s} ${y2}`; }
    if (Math.abs(x1 - x2) < 10) { const s = y2 > y1 ? 1 : -1; return `M${x1} ${s > 0 ? y1 + 76 : y1 - 44}L${x2} ${s > 0 ? y2 - 44 : y2 + 76}`; }
    const s = y2 > y1 ? 1 : -1, sy = s > 0 ? y1 + 76 : y1 - 44, ey = s > 0 ? y2 - 44 : y2 + 76, m = (sy + ey) / 2;
    return `M${x1} ${sy}C${x1} ${m} ${x2} ${m} ${x2} ${ey}`;
  };
  document.querySelectorAll('.flow[data-flow]').forEach((box) => {
    const d = FLOWS[box.dataset.flow], auto = box.hasAttribute('data-auto');
    const svg = make('svg', { viewBox: `0 0 720 ${d.height}`, role: 'img', 'aria-label': d.title }, box);
    for (const [label, x, y, w, h, top] of d.zones || []) { const g = make('g', { class: 'zone' }, svg); make('rect', { x, y, width: w, height: h, rx: 18 }, g); make('text', { x: x + 16, y: top || h > 300 ? y + 27 : y + h - 12 }, g).textContent = label; }
    const rails = make('g', {}, svg), seen = new Set();
    for (const [f, t] of d.steps) { const k = [f, t].sort().join(); if (f !== t && !seen.has(k)) { seen.add(k); make('path', { class: 'rail', d: curve(d.nodes[f], d.nodes[t]) }, rails); } }
    const line = make('path', { class: 'act' }, svg), nodes = {};
    for (const [id, [icon, label, x, y]] of Object.entries(d.nodes)) {
      const g = make('g', { class: 'node', transform: `translate(${x},${y})` }, svg);
      make('rect', { x: -40, y: -40, width: 80, height: 80, rx: 18 }, g);
      make('image', { href: `${base}assets/icons/${icon}.svg`, x: -25, y: -25, width: 50, height: 50 }, g);
      make('text', { y: 66 }, g).textContent = label;
      nodes[id] = g;
    }
    const dot = make('circle', { class: 'packet', r: 9 }, svg);
    const say = document.createElement('div'); say.className = 'say'; if (!auto) say.setAttribute('aria-live', 'polite');
    const ctl = document.createElement('div'); ctl.className = 'ctl';
    ctl.innerHTML = `<button data-a="prev">Back</button><button class="go" data-a="next">Next</button><button data-a="play">Play</button><span class="ticks">${d.steps.map(() => '<i></i>').join('')}</span>`;
    box.append(say, ctl);
    let i = 0, run = 0, timer = null;
    const show = () => {
      const [from, to, title, text, bad] = d.steps[i], mine = ++run, self = from === to;
      for (const [id, g] of Object.entries(nodes)) g.setAttribute('class', 'node ' + (id === to && bad ? 'bad' : id === from || id === to ? 'on' : 'off'));
      line.setAttribute('d', self ? '' : curve(d.nodes[from], d.nodes[to]));
      line.setAttribute('class', 'act' + (bad ? ' bad' : '')); dot.setAttribute('class', 'packet' + (bad ? ' bad' : ''));
      dot.style.display = self ? 'none' : '';
      if (!self) {
        const len = line.getTotalLength(), t0 = performance.now(), dur = still ? 1 : 900;
        const tick = (now) => { if (mine !== run) return; const t = Math.min(1, (now - t0) / dur), p = line.getPointAtLength(len * (1 - Math.pow(1 - t, 3))); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); if (t < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      }
      say.innerHTML = `<b>${i + 1}. ${title}</b>${text}`;
      ctl.querySelector('[data-a=prev]').disabled = i === 0; ctl.querySelector('[data-a=next]').disabled = i === d.steps.length - 1;
      ctl.querySelectorAll('.ticks i').forEach((t, n) => t.classList.toggle('on', n <= i));
    };
    const halt = () => { clearInterval(timer); timer = null; ctl.querySelector('[data-a=play]').textContent = 'Play'; };
    const play = () => { ctl.querySelector('[data-a=play]').textContent = 'Pause'; timer = setInterval(() => { if (i === d.steps.length - 1) { if (!auto) return halt(); i = -1; } i++; show(); }, 3200); };
    ctl.onclick = (e) => {
      const a = e.target.dataset.a; if (!a) return;
      if (a === 'play') { if (timer) return halt(); if (i === d.steps.length - 1) i = 0; show(); return play(); }
      halt(); i += a === 'next' ? 1 : -1; show();
    };
    show(); if (auto && !still) play();
  });
})();
