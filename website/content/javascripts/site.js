(() => {
  const base = document.body.dataset.base.replace(/\/?$/, '/');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  $('[data-theme-toggle]').onclick = () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'; store.set('theme', dark ? 'dark' : 'light');
  };
  $('[data-side]')?.addEventListener('click', () => $('.side').classList.toggle('open'));

  // "Step 3. Title" becomes a numbered badge and a title
  $$('.prose h2').forEach((h) => {
    const t = h.firstChild; const m = t?.textContent.match(/^Step (\d+)\.\s*/);
    if (!m) return;
    t.textContent = t.textContent.slice(m[0].length);
    const b = document.createElement('span'); b.className = 'stepno'; b.textContent = m[1]; h.prepend(b);
  });
  $$('.toc a').forEach((a) => (a.textContent = a.textContent.replace(/^Step (\d+)\.\s*/, '$1. ')));

  // code blocks: say whether you run it or read it
  $$('.prose pre > code').forEach((code) => {
    const pre = code.parentElement, kind = `${code.className} ${pre.className}`, output = /language-text/.test(kind);
    const box = document.createElement('div'); box.className = 'code' + (output ? ' output' : '');
    box.innerHTML = `<div class="head"><span>${output ? 'Output' : /language-yaml/.test(kind) ? 'YAML' : 'Run'}</span>${output ? '' : '<button type="button">Copy</button>'}</div>`;
    pre.replaceWith(box); box.append(pre);
    const btn = $('button', box);
    if (btn) btn.onclick = () => navigator.clipboard.writeText(code.textContent).then(() => { btn.textContent = 'Copied'; setTimeout(() => (btn.textContent = 'Copy'), 1500); });
  });

  // checklists remember; a lesson with every box ticked is marked done
  const page = location.pathname.replace(/index\.html$/, '');
  const boxes = $$('.task-list input');
  boxes.forEach((b, n) => {
    b.disabled = false; b.checked = store.get(`${page}#${n}`) === '1';
    b.onchange = () => { store.set(`${page}#${n}`, b.checked ? '1' : ''); store.set(`done:${page}`, boxes.every((x) => x.checked) ? '1' : ''); mark(); };
  });
  const mark = () => $$('[data-lesson]').forEach((a) => a.toggleAttribute('data-done', store.get(`done:${new URL(a.href).pathname}`) === '1'));
  mark();

  const links = $$('.toc a');
  if (links.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((l) => l.classList.toggle('on', l.hash === '#' + e.target.id)); }), { rootMargin: '-80px 0px -70% 0px' });
    $$('.prose h2').forEach((h) => io.observe(h));
  }

  // search over the index MkDocs builds
  const scrim = $('[data-palette]'), input = $('input', scrim), list = $('ul', scrim);
  let docs = null;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const find = () => {
    const q = input.value.trim().toLowerCase();
    const hits = !q || !docs ? [] : docs.filter((d) => (d.title + ' ' + d.text).toLowerCase().includes(q)).sort((a, b) => b.title.toLowerCase().includes(q) - a.title.toLowerCase().includes(q)).slice(0, 8);
    list.innerHTML = hits.map((d) => `<li><a href="${base}${d.location}">${esc(d.title)}<small>${esc(d.text.replace(/<[^>]+>/g, '').slice(0, 90))}</small></a></li>`).join('');
  };
  const open = async () => { scrim.hidden = false; input.value = ''; list.innerHTML = ''; input.focus(); docs ??= (await (await fetch(`${base}search/search_index.json`)).json()).docs; find(); };
  $('[data-search]').onclick = open; input.oninput = find;
  scrim.onclick = (e) => { if (e.target === scrim) scrim.hidden = true; };
  addEventListener('keydown', (e) => { if (e.key === '/' && scrim.hidden && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); open(); } if (e.key === 'Escape') scrim.hidden = true; });
})();
