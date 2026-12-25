// Click-through diagrams. Data lives in diagrams.js: nodes [icon, label, x, y] on a 720-wide canvas,
// steps [from, to, title, text, refused?].
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const base = (document.querySelector('script[src$="flow.js"]').getAttribute('src') || '').replace('javascripts/flow.js', '');
  const make = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.appendChild(n); return n; };
  document.querySelectorAll('.flow[data-flow]').forEach((box) => {
    const d = FLOWS[box.dataset.flow];
    const svg = make('svg', { viewBox: `0 0 720 ${d.height}`, role: 'img', 'aria-label': d.title }, box);
    const links = make('g', {}, svg), nodes = {};
    for (const [id, [icon, label, x, y]] of Object.entries(d.nodes)) {
      const g = make('g', { class: 'node', transform: `translate(${x},${y})` }, svg);
      make('circle', { r: 50 }, g);
      make('image', { href: `${base}assets/icons/${icon}.svg`, x: -30, y: -30, width: 60, height: 60 }, g);
      make('text', { y: 76, 'font-size': 26, 'font-weight': 600 }, g).textContent = label;
      nodes[id] = g;
    }
    const line = make('path', { fill: 'none', 'stroke-width': 5, 'stroke-linecap': 'round' }, links);
    const dot = make('circle', { r: 13 }, svg);
    const say = document.createElement('div'); say.className = 'say'; say.setAttribute('aria-live', 'polite');
    const bar = document.createElement('div'); bar.className = 'bar';
    bar.innerHTML = '<button data-a="prev">Back</button><button class="go" data-a="next">Next</button><button data-a="play">Play</button><span class="dots"></span>';
    box.append(say, bar);
    let i = 0, run = 0, timer = null;
    const show = () => {
      const [from, to, title, text, bad] = d.steps[i], a = d.nodes[from], b = d.nodes[to], mine = ++run;
      for (const [id, g] of Object.entries(nodes)) g.setAttribute('class', 'node ' + (id === to && bad ? 'bad' : id === from || id === to ? 'on' : 'off'));
      const self = from === to, mx = (a[2] + b[2]) / 2, my = (a[3] + b[3]) / 2 - (a[3] === b[3] ? 90 : 20);
      line.setAttribute('d', self ? `M${a[2]} ${a[3]}l0 0` : `M${a[2]} ${a[3]} Q${mx} ${my} ${b[2]} ${b[3]}`);
      line.setAttribute('stroke', bad ? '#dc2626' : '#93b4f8'); dot.setAttribute('fill', bad ? '#dc2626' : '#2563eb');
      links.parentNode.insertBefore(links, links.parentNode.firstChild);
      const len = line.getTotalLength(), t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 900;
      const tick = (now) => {
        if (mine !== run) return;
        const t = Math.min(1, (now - t0) / dur), p = line.getPointAtLength(len * t), end = self ? 0 : 1;
        dot.setAttribute('cx', p.x + (t === 1 && end ? 38 : 0)); dot.setAttribute('cy', p.y - (t === 1 ? 38 : 0));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      say.innerHTML = `<b>${i + 1}. ${title}</b>${text}`;
      bar.querySelector('[data-a=prev]').disabled = i === 0; bar.querySelector('[data-a=next]').disabled = i === d.steps.length - 1;
      bar.querySelector('.dots').textContent = `${i + 1} of ${d.steps.length}`;
    };
    const halt = () => { clearInterval(timer); timer = null; bar.querySelector('[data-a=play]').textContent = 'Play'; };
    bar.onclick = (e) => {
      const a = e.target.dataset.a; if (!a) return;
      if (a === 'play') {
        if (timer) return halt();
        if (i === d.steps.length - 1) i = 0;
        e.target.textContent = 'Pause'; show();
        timer = setInterval(() => { if (i === d.steps.length - 1) return halt(); i++; show(); }, 3200);
        return;
      }
      halt(); i += a === 'next' ? 1 : -1; show();
    };
    show();
  });
})();
