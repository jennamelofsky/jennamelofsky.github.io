// Recently played tracks from Last.fm (public, read-only data).
// The API key is public by design: it can only read public profiles.
const LASTFM_USER = 'j_109';
const LASTFM_KEY = 'YOUR_LASTFM_API_KEY';
const COUNT = 5;
// Anything containing one of these (case-insensitive) in the artist, track or album is never shown.
const BLOCKLIST = [];

const list = document.getElementById('recent');
const note = document.getElementById('music-note');
const NO_ART = '2a96cbd8b46e442fc41c2b86b821562f';

function ago(uts) {
  const m = Math.round((Date.now() / 1000 - uts) / 60);
  if (m < 1) return 'just now';
  if (m < 60) return m + ' min ago';
  const h = Math.round(m / 60);
  if (h < 24) return h + ' hr ago';
  const d = Math.round(h / 24);
  return d + (d === 1 ? ' day ago' : ' days ago');
}

function blocked(t) {
  const s = (t.name + ' ' + t.artist['#text'] + ' ' + t.album['#text']).toLowerCase();
  return BLOCKLIST.some(w => s.includes(w.toLowerCase()));
}

function row(t) {
  const li = document.createElement('li');
  const now = t['@attr'] && t['@attr'].nowplaying === 'true';
  li.className = 'track' + (now ? ' now' : '');
  const src = (t.image || []).find(i => i.size === 'large');
  let art;
  if (src && src['#text'] && !src['#text'].includes(NO_ART)) {
    art = document.createElement('img');
    art.src = src['#text']; art.alt = ''; art.loading = 'lazy';
  } else {
    art = document.createElement('div'); art.className = 'art';
  }
  const meta = document.createElement('div'); meta.className = 'info';
  const title = document.createElement('div'); title.className = 't'; title.textContent = t.name;
  const artist = document.createElement('div'); artist.className = 'a'; artist.textContent = t.artist['#text'];
  meta.append(title, artist);
  const when = document.createElement('div'); when.className = 'when';
  when.textContent = now ? 'Now playing' : t.date ? ago(+t.date.uts) : '';
  li.append(art, meta, when);
  return li;
}

async function load() {
  if (LASTFM_KEY === 'YOUR_LASTFM_API_KEY') { note.textContent = 'Live listening is not connected yet.'; return; }
  try {
    const url = 'https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&format=json&limit=20' +
      '&user=' + encodeURIComponent(LASTFM_USER) + '&api_key=' + encodeURIComponent(LASTFM_KEY);
    const data = await (await fetch(url)).json();
    const tracks = (data.recenttracks && data.recenttracks.track || []).filter(t => !blocked(t)).slice(0, COUNT);
    list.replaceChildren(...tracks.map(row));
    note.textContent = tracks.length ? 'Updates automatically.' : 'Nothing to show right now.';
  } catch (e) {
    note.textContent = "Couldn't load my listening right now.";
  }
}
load();
setInterval(load, 30000);
