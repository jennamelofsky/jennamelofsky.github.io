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
  const nums = {};
  [['minutes', d.minutes, 'minutes listened'], ['artists', d.artists, 'artists'], ['tracks', d.tracks, 'different songs']].forEach(([k, n, l]) => {
    const c = el('div', 'stat'); nums[k] = el('div', 'n', fmt(n)); c.append(nums[k], el('div', 'l', l)); row.append(c);
  });

  // Top the snapshot up with everything played since it was built (live from ListenBrainz).
  // Plays without a stored length count as 3.5 minutes. Artists/songs only change at the next rebuild.
  if (d.asOf) (async () => {
    try {
      let ms = 0, min_ts = d.asOf, guard = 0;
      while (guard++ < 10) {
        const r = await fetch('https://api.listenbrainz.org/1/user/jspotify/listens?count=1000&min_ts=' + min_ts);
        if (!r.ok) break;
        const ls = ((await r.json()).payload || {}).listens || [];
        if (!ls.length) break;
        ls.forEach(l => { const a = l.track_metadata.additional_info || {}; ms += a.ms_played || a.duration_ms || (a.duration ? a.duration * 1000 : 210000); });
        if (ls.length < 1000) break;
        min_ts = Math.max(...ls.map(l => l.listened_at));
      }
      nums.minutes.textContent = fmt(d.minutes + ms / 60000);
    } catch (e) { /* keep the snapshot number */ }
  })();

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

  document.getElementById('stats').hidden = false;
})();
