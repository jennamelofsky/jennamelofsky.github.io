// Recently played tracks from ListenBrainz (public, read-only data, no key needed).
const LB_USER = 'jspotify';
const COUNT = 1; // just the current or most recent song
// Anything containing one of these (case-insensitive) in the artist, track or album is never shown.
const BLOCKLIST = [];
const API = 'https://api.listenbrainz.org/1/user/' + encodeURIComponent(LB_USER);

const list = document.getElementById('recent');
const note = document.getElementById('music-note');

function ago(uts) {
  const m = Math.round((Date.now() / 1000 - uts) / 60);
  if (m < 1) return 'just now';
  if (m < 60) return m + ' min ago';
  const h = Math.round(m / 60);
  if (h < 24) return h + ' hr ago';
  const d = Math.round(h / 24);
  return d + (d === 1 ? ' day ago' : ' days ago');
}

function norm(l, now) {
  const m = l.track_metadata || {};
  const map = m.mbid_mapping || {};
  return {
    name: m.track_name || '', artist: m.artist_name || '', album: m.release_name || '',
    art: map.caa_id && map.caa_release_mbid ? 'https://coverartarchive.org/release/' + map.caa_release_mbid + '/' + map.caa_id + '-500.jpg' : '',
    now, uts: l.listened_at
  };
}

function blocked(t) {
  const s = (t.name + ' ' + t.artist + ' ' + t.album).toLowerCase();
  return BLOCKLIST.some(w => s.includes(w.toLowerCase()));
}

function row(t) {
  const li = document.createElement('li');
  li.className = 'np' + (t.now ? ' now' : '');
  const placeholder = () => { const d = document.createElement('div'); d.className = 'cover'; return d; };
  let art;
  if (t.art) {
    art = document.createElement('img');
    art.className = 'cover'; art.src = t.art; art.alt = 'Album art for ' + t.album;
    art.onerror = () => art.replaceWith(placeholder());
  } else {
    art = placeholder();
  }
  const plaque = document.createElement('div'); plaque.className = 'plaque';
  const when = document.createElement('div'); when.className = 'when';
  when.textContent = t.now ? 'Now playing' : t.uts ? 'Last played ' + ago(t.uts) : '';
  const title = document.createElement('div'); title.className = 't'; title.textContent = t.name;
  const artist = document.createElement('div'); artist.className = 'a'; artist.textContent = t.artist;
  plaque.append(when, title, artist);
  if (t.album) { const album = document.createElement('div'); album.className = 'al'; album.textContent = t.album; plaque.append(album); }
  li.append(art, plaque);
  return li;
}

let lastKey = '';

// Lines that are too wide scroll across like the iPhone Now Playing screen; short ones stay put.
function marquee() {
  list.querySelectorAll('.plaque .t, .plaque .a, .plaque .al').forEach((line) => {
    const text = line.dataset.text || (line.dataset.text = line.textContent);
    line.classList.remove('mq');
    line.style.removeProperty('--mq-dist'); line.style.removeProperty('--mq-time');
    line.textContent = text;
    if (line.scrollWidth <= line.clientWidth + 1) return;
    const gap = 48;
    const one = document.createElement('span'); one.textContent = text;
    const track = document.createElement('span'); track.className = 'mq-track';
    const copy = one.cloneNode(true); copy.setAttribute('aria-hidden', 'true');
    track.append(one, copy);
    line.replaceChildren(track);
    const dist = one.offsetWidth + gap;
    line.style.setProperty('--mq-dist', dist + 'px');
    line.style.setProperty('--mq-time', Math.max(6, dist / 38 + 2) + 's');
    line.classList.add('mq');
    line.setAttribute('aria-label', text);
  });
}
let mqTimer;
window.addEventListener('resize', () => { clearTimeout(mqTimer); mqTimer = setTimeout(marquee, 200); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(marquee);

async function get(path) {
  const r = await fetch(API + path);
  if (!r.ok) throw new Error(r.status);
  return (await r.json()).payload;
}

async function load() {
  try {
    const [playing, recent] = await Promise.all([get('/playing-now'), get('/listens?count=20')]);
    const now = (playing.listens || []).map(l => norm(l, true));
    const past = (recent.listens || []).map(l => norm(l, false));
    const tracks = [...now, ...past].filter(t => !blocked(t)).slice(0, COUNT);
    const key = tracks.map(t => t.name + '|' + t.artist + '|' + (t.now ? 'now' : t.uts)).join(',');
    if (key !== lastKey) { lastKey = key; list.replaceChildren(...tracks.map(row)); marquee(); }
    else list.querySelectorAll('.when').forEach((w, i) => { const t = tracks[i]; if (t) w.textContent = t.now ? 'Now playing' : t.uts ? 'Last played ' + ago(t.uts) : ''; });
    note.textContent = tracks.length ? '' : 'Nothing to show yet. Check back soon.';
  } catch (e) {
    note.textContent = "Couldn't load my listening right now.";
  }
}
load();
setInterval(load, 30000);
