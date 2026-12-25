// Lifetime listening stats, precomputed from my Spotify export into data/stats.json.
// If the file does not exist yet, the section simply stays hidden.
(async () => {
  let d;
  try {
    const r = await fetch('data/stats.json', { cache: 'no-cache' });
    if (!r.ok) return;
    d = await r.json();
  } catch (e) { return; }

  const fmt = n => Math.round(n).toLocaleString('en-US');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  const row = document.getElementById('stat-row');
  [[fmt(d.minutes), 'minutes listened'], [fmt(d.artists), 'artists'], [fmt(d.tracks), 'different songs']].forEach(([n, l]) => {
    const c = el('div', 'stat'); c.append(el('div', 'n', n), el('div', 'l', l)); row.append(c);
  });

  const bars = (id, items, valueOf, labelOf) => {
    const max = Math.max(...items.map(valueOf));
    document.getElementById(id).replaceChildren(...items.map(it => {
      const li = el('li', 'bar');
      const top = el('div', 'top'); top.append(el('span', null, it.name), el('span', 'v', labelOf(it)));
      const track = el('div', 'track-bar'); const fill = el('div', 'fill'); fill.style.width = (valueOf(it) / max * 100) + '%';
      track.append(fill); li.append(top, track); return li;
    }));
  };
  bars('genres', d.genres || [], g => g.pct, g => g.pct + '%');

  if (d.since) document.getElementById('stats-note').textContent = 'Since ' + d.since + '.';
  document.getElementById('stats').hidden = false;
})();
