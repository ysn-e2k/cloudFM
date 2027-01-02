/* cloudFM — Service Worker (relais inter-onglets + recherche de paroles multi-sources rapide avec Genius) */
'use strict';

const SEARCH_CACHE = new Map();
const GENIUS_CACHE = new Map();
const IN_FLIGHT = new Map();
const CACHE_MAX = 150;
const CACHE_TTL_OK = 15 * 60 * 1000;
const CACHE_TTL_EMPTY = 90 * 1000;
const GENIUS_TTL = 30 * 60 * 1000;

function cacheSet(map, key, val, max = CACHE_MAX) {
  if (map.has(key)) map.delete(key);
  map.set(key, val);
  if (map.size > max) map.delete(map.keys().next().value);
}

function makeSignal(parentSignal, ms) {
  const c = new AbortController();
  const onAbort = () => c.abort();
  if (parentSignal) {
    if (parentSignal.aborted) c.abort();
    else parentSignal.addEventListener('abort', onAbort, { once: true });
  }
  const to = setTimeout(() => c.abort(), ms);
  return {
    signal: c.signal,
    done() {
      clearTimeout(to);
      if (parentSignal) parentSignal.removeEventListener('abort', onAbort);
    },
  };
}

async function fetchJson(url, opts = {}) {
  const s = makeSignal(opts.signal, opts.timeout || 2200);
  try {
    const r = await fetch(url, { signal: s.signal, headers: opts.headers });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally {
    s.done();
  }
}

async function fetchText(url, opts = {}) {
  const s = makeSignal(opts.signal, opts.timeout || 3000);
  try {
    const r = await fetch(url, { signal: s.signal, headers: opts.headers });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.text();
  } finally {
    s.done();
  }
}

/* ---------- Recherche YouTube : comprendre ce qu'on voulait dire ---------- */
async function ytFind(req) {
  const q = String(req.q || '').replace(/\s+/g, ' ').trim().slice(0, 160);
  if (!q) return { list: [], corr: '' };
  const html = await fetchText('https://www.youtube.com/results?hl=en&sp=EgIQAQ%3D%3D&search_query=' + encodeURIComponent(q), { timeout: 7000 });
  const m = /var ytInitialData\s*=\s*(\{.*?\});<\/script>/s.exec(html);
  if (!m) return { list: [], corr: '' };
  let corr = '';
  const out = [], todo = [JSON.parse(m[1])];
  while (todo.length && out.length < 20) {
    const n = todo.pop();
    if (!n || typeof n !== 'object') continue;
    const fix = n.showingResultsForRenderer || n.didYouMeanRenderer;
    if (fix && fix.correctedQuery && !corr) corr = (fix.correctedQuery.runs || []).map(r => r.text).join('').replace(/\s+/g, ' ').trim();
    const v = n.videoRenderer;
    if (v && v.videoId) {
      out.push({
        id: String(v.videoId),
        title: ((v.title && v.title.runs) || []).map(r => r.text).join(''),
        ch: (v.ownerText && v.ownerText.runs && v.ownerText.runs[0] && v.ownerText.runs[0].text) || '',
        dur: String((v.lengthText && v.lengthText.simpleText) || '').split(':').reduce((a, b) => a * 60 + (+b || 0), 0),
        ver: JSON.stringify(v.ownerBadges || '').includes('VERIFIED_ARTIST'),
      });
      continue;
    }
    const kids = Object.values(n);
    for (let i = kids.length - 1; i >= 0; i--) todo.push(kids[i]);
  }
  return { list: out, corr };
}

/* ---------- Extraction propre des paroles Genius (HTML pur sans DOMParser) ---------- */
const HTML_ENT = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201d', ldquo: '\u201c',
  mdash: '\u2014', ndash: '\u2013', hellip: '\u2026',
};
function decodeHtmlEntities(s) {
  return String(s || '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code) => {
    const lo = code.toLowerCase();
    if (lo[0] === '#') {
      const cp = lo[1] === 'x' ? parseInt(lo.slice(2), 16) : parseInt(lo.slice(1), 10);
      if (cp > 0 && cp <= 0x10ffff) {
        try { return String.fromCodePoint(cp); } catch (e) { return m; }
      }
      return m;
    }
    return HTML_ENT[lo] != null ? HTML_ENT[lo] : m;
  });
}

function stripExcludedElements(html) {
  const re = /<([a-z][a-z0-9]*)\b[^>]*\bdata-exclude-from-selection=(?:"true"|'true'|true)[^>]*>/gi;
  let out = '', last = 0, m;
  while ((m = re.exec(html)) !== null) {
    out += html.slice(last, m.index);
    const tag = m[1].toLowerCase();
    if (m[0].endsWith('/>')) { last = re.lastIndex; continue; }
    const oc = new RegExp('<\\/?' + tag + '\\b[^>]*>', 'gi');
    oc.lastIndex = re.lastIndex;
    let depth = 1, n;
    while ((n = oc.exec(html)) !== null) {
      if (n[0][1] === '/') {
        if (--depth === 0) { re.lastIndex = oc.lastIndex; break; }
      } else if (!n[0].endsWith('/>')) {
        depth++;
      }
    }
    if (depth > 0) re.lastIndex = html.length;
    last = re.lastIndex;
  }
  return out + html.slice(last);
}

function extractBalancedDivs(html, openRe) {
  const blocks = [];
  let m;
  while ((m = openRe.exec(html)) !== null) {
    const start = openRe.lastIndex;
    const divRe = /<\/?div\b[^>]*>/gi;
    divRe.lastIndex = start;
    let depth = 1, n, end = -1;
    while ((n = divRe.exec(html)) !== null) {
      if (n[0][1] === '/') {
        if (--depth === 0) { end = n.index; openRe.lastIndex = divRe.lastIndex; break; }
      } else if (!n[0].endsWith('/>')) {
        depth++;
      }
    }
    if (end >= start) blocks.push(html.slice(start, end));
    else break;
  }
  return blocks;
}

function extractGeniusLyrics(html) {
  if (!html || typeof html !== 'string') return '';
  let blocks = extractBalancedDivs(
    html,
    /<div\b[^>]*\bdata-lyrics-container=(?:"true"|'true'|true)[^>]*>/gi
  );
  if (!blocks.length) {
    blocks = extractBalancedDivs(
      html,
      /<div\b[^>]*\bclass=(?:"[^"]*\blyrics\b[^"]*"|'[^']*\blyrics\b[^']*')[^>]*>/gi
    );
  }
  if (!blocks.length) return '';
  const parts = [];
  for (let b of blocks) {
    b = stripExcludedElements(b);
    b = b
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style|svg|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|li|h[1-6])>/gi, '\n')
      .replace(/<[^>]+>/g, '');
    b = decodeHtmlEntities(b)
      .replace(/[ ]{2,}/g, ' ')
      .replace(/[ ]*\n[ ]*/g, '\n')
      .trim();
    if (b) parts.push(b);
  }
  return parts.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function isGeniusUrl(url) {
  if (typeof url !== 'string' || !url.startsWith('https://')) return false;
  try {
    const u = new URL(url);
    return u.hostname === 'genius.com' || u.hostname === 'www.genius.com';
  } catch (e) {
    return false;
  }
}

async function fetchGeniusPage(url, signal) {
  if (!isGeniusUrl(url)) return '';
  const cleanUrl = url.split('#')[0];
  const hit = GENIUS_CACHE.get(cleanUrl);
  if (hit && Date.now() - hit.ts < GENIUS_TTL) return hit.text;
  try {
    const html = await fetchText(cleanUrl, {
      signal,
      timeout: 3200,
      headers: { Accept: 'text/html,application/xhtml+xml' },
    });
    const text = extractGeniusLyrics(html);
    if (text) cacheSet(GENIUS_CACHE, cleanUrl, { text, ts: Date.now() }, 100);
    return text;
  } catch (e) {
    return '';
  }
}

function quickScoreHit(item, artist, title) {
  const tok = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean);
  const ov = (a, b) => {
    const A = new Set(tok(a)), B = new Set(tok(b));
    if (!A.size || !B.size) return 0;
    let n = 0; for (const x of A) if (B.has(x)) n++;
    return (2 * n) / (A.size + B.size);
  };
  return ov(item.trackName, title) * 2 + (artist ? ov(item.artistName, artist) : 0);
}

/* ---------- Paroles multi-sources : LRCLIB + Genius + NetEase + KuGou + Lyrics.ovh ---------- */
async function srcGenius(query, opts = {}) {
  if (!query) return [];
  const { signal, fetchTop = 0, artist = '', title = '' } = opts;
  let res = null;
  try {
    res = await fetchJson(
      'https://genius.com/api/search/song?per_page=5&q=' + encodeURIComponent(query),
      { signal, timeout: 2000, headers: { Accept: 'application/json' } }
    );
  } catch (e) {
    try {
      res = await fetchJson(
        'https://genius.com/api/search/multi?per_page=5&q=' + encodeURIComponent(query),
        { signal, timeout: 1800, headers: { Accept: 'application/json' } }
      );
    } catch (e2) {
      return [];
    }
  }
  const resp = res && res.response;
  if (!resp) return [];
  const rawHits = [];
  if (Array.isArray(resp.sections)) {
    for (const sec of resp.sections) {
      if (!sec || !Array.isArray(sec.hits)) continue;
      for (const h of sec.hits) {
        if (h && (h.type === 'song' || !h.type) && h.result) rawHits.push(h.result);
      }
    }
  } else if (Array.isArray(resp.hits)) {
    for (const h of resp.hits) {
      if (h && (h.type === 'song' || !h.type) && h.result) rawHits.push(h.result);
    }
  }
  const seen = new Set(), items = [];
  for (const s of rawHits) {
    if (!s || !s.id || s.instrumental || !isGeniusUrl(s.url)) continue;
    const id = 'gn-' + s.id;
    if (seen.has(id)) continue;
    seen.add(id);
    items.push({
      id,
      trackName: s.title || s.title_with_featured || '',
      artistName: s.artist_names || (s.primary_artist && s.primary_artist.name) || '',
      albumName: '',
      duration: 0,
      syncedLyrics: '',
      plainLyrics: '',
      geniusUrl: s.url,
      source: 'Genius',
    });
    if (items.length >= 5) break;
  }
  if (fetchTop > 0 && items.length) {
    let pickIdx = 0;
    if (title || artist) {
      let bestSc = -1;
      for (let i = 0; i < items.length; i++) {
        const sc = quickScoreHit(items[i], artist, title);
        if (sc > bestSc) { bestSc = sc; pickIdx = i; }
      }
    }
    const target = items[pickIdx];
    const txt = await fetchGeniusPage(target.geniusUrl, signal);
    if (txt) target.plainLyrics = txt;
  }
  return items;
}

function mapLrclibItem(r, fbTrack, fbArtist, fbDur) {
  return {
    id: 'lrc-' + r.id,
    trackName: r.trackName || fbTrack || '',
    artistName: r.artistName || fbArtist || '',
    albumName: r.albumName || '',
    duration: r.duration || fbDur || 0,
    syncedLyrics: r.syncedLyrics || '',
    plainLyrics: r.plainLyrics || '',
    source: 'LRCLIB',
  };
}

async function srcLrclib(params, signal) {
  const jobs = [];
  if (params.track_name && params.artist_name && params.duration) {
    const q = new URLSearchParams({
      track_name: params.track_name,
      artist_name: params.artist_name,
      duration: String(Math.round(params.duration)),
    });
    jobs.push(
      fetchJson('https://lrclib.net/api/get?' + q, { signal, timeout: 2000 })
        .then(r => (r && (r.syncedLyrics || r.plainLyrics) && !r.instrumental ? [mapLrclibItem(r, params.track_name, params.artist_name, params.duration)] : []))
        .catch(() => [])
    );
  }
  if (params.track_name && params.artist_name) {
    const q = new URLSearchParams({ track_name: params.track_name, artist_name: params.artist_name });
    jobs.push(
      fetchJson('https://lrclib.net/api/search?' + q, { signal, timeout: 2200 })
        .then(list => (Array.isArray(list) ? list.filter(r => r && !r.instrumental && (r.syncedLyrics || r.plainLyrics)).map(r => mapLrclibItem(r)) : []))
        .catch(() => [])
    );
  }
  const freeQ = (params.q || (!params.artist_name && params.track_name ? params.track_name : '')).trim();
  if (freeQ) {
    const q = new URLSearchParams({ q: freeQ });
    jobs.push(
      fetchJson('https://lrclib.net/api/search?' + q, { signal, timeout: 2200 })
        .then(list => (Array.isArray(list) ? list.filter(r => r && !r.instrumental && (r.syncedLyrics || r.plainLyrics)).map(r => mapLrclibItem(r)) : []))
        .catch(() => [])
    );
  }
  if (!jobs.length) return [];
  const settled = await Promise.all(jobs);
  const seen = new Set(), out = [];
  for (const arr of settled) {
    for (const r of arr) {
      if (seen.has(r.id)) continue;
      seen.add(r.id);
      out.push(r);
    }
  }
  out.sort((a, b) => (!!b.syncedLyrics - !!a.syncedLyrics));
  return out.slice(0, 12);
}

async function srcNetease(query, signal, limit = 2) {
  if (!query) return [];
  try {
    const res = await fetchJson(
      'https://music.163.com/api/cloudsearch/pc?type=1&limit=4&s=' + encodeURIComponent(query),
      { signal, timeout: 1400, headers: { Referer: 'https://music.163.com/' } }
    );
    const songs = ((res && res.result && res.result.songs) || []).slice(0, limit);
    if (!songs.length) return [];
    const results = await Promise.all(
      songs.map(async s => {
        try {
          const ly = await fetchJson(
            'https://music.163.com/api/song/lyric?id=' + s.id + '&lv=1&tv=-1',
            { signal, timeout: 1200, headers: { Referer: 'https://music.163.com/' } }
          );
          const raw = (ly && ly.lrc && ly.lrc.lyric) || '';
          if (!raw || !raw.trim()) return null;
          const hasTs = /\[\d+:\d+(?:[.:]\d+)?\]/.test(raw);
          const artist = (s.ar || []).map(a => a.name).filter(Boolean).join(', ');
          return {
            id: 'ne-' + s.id,
            trackName: s.name || '',
            artistName: artist,
            albumName: (s.al && s.al.name) || '',
            duration: Math.round((s.dt || 0) / 1000),
            syncedLyrics: hasTs ? raw : '',
            plainLyrics: hasTs ? '' : raw,
            source: 'NetEase',
          };
        } catch (e) {
          return null;
        }
      })
    );
    return results.filter(Boolean);
  } catch (e) {
    return [];
  }
}

function decodeBase64Utf8(b64) {
  try {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
  } catch (e) {
    return '';
  }
}

async function srcKugou(query, durationSec, signal, limit = 2) {
  if (!query) return [];
  try {
    const ms = Math.max(1000, Math.round((durationSec || 210) * 1000));
    const res = await fetchJson(
      `https://lyrics.kugou.com/search?ver=1&man=yes&client=pc&keyword=${encodeURIComponent(query)}&duration=${ms}`,
      { signal, timeout: 1400 }
    );
    const cands = ((res && res.candidates) || []).slice(0, limit);
    if (!cands.length) return [];
    const results = await Promise.all(
      cands.map(async c => {
        try {
          const dl = await fetchJson(
            `https://lyrics.kugou.com/download?ver=1&client=pc&id=${encodeURIComponent(c.id)}&accesskey=${encodeURIComponent(c.accesskey)}&fmt=lrc&charset=utf8`,
            { signal, timeout: 1200 }
          );
          const lrc = decodeBase64Utf8((dl && dl.content) || '');
          if (!lrc || !lrc.trim()) return null;
          const hasTs = /\[\d+:\d+(?:[.:]\d+)?\]/.test(lrc);
          return {
            id: 'kg-' + c.id,
            trackName: c.song || '',
            artistName: c.singer || '',
            albumName: '',
            duration: Math.round((c.duration || 0) / 1000),
            syncedLyrics: hasTs ? lrc : '',
            plainLyrics: hasTs ? '' : lrc,
            source: 'KuGou',
          };
        } catch (e) {
          return null;
        }
      })
    );
    return results.filter(Boolean);
  } catch (e) {
    return [];
  }
}

async function srcLyricsOvh(artist, title, query, signal) {
  const pairs = [];
  if (artist && title) pairs.push({ artist, title, dur: 0 });
  else if (query) {
    try {
      const sg = await fetchJson('https://api.lyrics.ovh/suggest/' + encodeURIComponent(query), { signal, timeout: 1200 });
      const d = ((sg && sg.data) || [])[0];
      if (d && d.artist && d.artist.name && d.title) pairs.push({ artist: d.artist.name, title: d.title, dur: d.duration || 0 });
    } catch (e) {}
  }
  if (!pairs.length) return [];
  const p = pairs[0];
  try {
    const r = await fetchJson(
      `https://api.lyrics.ovh/v1/${encodeURIComponent(p.artist)}/${encodeURIComponent(p.title)}`,
      { signal, timeout: 1400 }
    );
    const txt = (r && r.lyrics && r.lyrics.trim()) || '';
    if (!txt) return [];
    return [{
      id: 'ovh-' + p.artist + '-' + p.title,
      trackName: p.title,
      artistName: p.artist,
      albumName: '',
      duration: p.dur || 0,
      syncedLyrics: '',
      plainLyrics: txt,
      source: 'Lyrics.ovh',
    }];
  } catch (e) {
    return [];
  }
}

/* Orchestrateur avec délai souple/strict : les sources rapides (LRCLIB + Genius) ne sont jamais bloquées par un serveur lent */
function collectFast(tasks, { softMs = 1150, hardMs = 2400 } = {}) {
  return new Promise(resolve => {
    if (!tasks.length) { resolve([]); return; }
    const ac = new AbortController();
    const t0 = Date.now();
    const out = [];
    const seen = new Set();
    let left = tasks.length;
    let fastLeft = tasks.filter(t => t.fast).length;
    let done = false, softTo = 0;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(hardTo);
      clearTimeout(softTo);
      ac.abort();
      resolve(out);
    };
    const maybeSoft = () => {
      if (done || softTo || fastLeft > 0 || !out.length) return;
      const rem = Math.max(0, softMs - (Date.now() - t0));
      if (rem === 0) finish();
      else softTo = setTimeout(finish, rem);
    };
    const hardTo = setTimeout(finish, hardMs);
    for (const t of tasks) {
      Promise.resolve()
        .then(() => t.run(ac.signal))
        .then(res => {
          if (!done && Array.isArray(res)) {
            for (const r of res) {
              if (!r || seen.has(r.id)) continue;
              seen.add(r.id);
              out.push(r);
            }
          }
        })
        .catch(() => {})
        .finally(() => {
          if (t.fast) fastLeft--;
          if (--left === 0) finish();
          else maybeSoft();
        });
    }
  });
}

function searchCacheKey(req) {
  const mode = req.mode || 'all';
  const norm = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return [mode, norm(req.q), norm(req.artist_name), norm(req.track_name), Math.round((+req.duration || 0) / 5)].join('|');
}

async function runLyricsSearch(req) {
  const q = (req.q || [req.artist_name, req.track_name].filter(Boolean).join(' ')).trim();
  const mode = req.mode || 'all';
  if (mode === 'lrclib') {
    const ac = new AbortController();
    const to = setTimeout(() => ac.abort(), 2400);
    try { return await srcLrclib(req, ac.signal); } finally { clearTimeout(to); }
  }
  if (mode === 'auto') {
    const lrc = await runLyricsSearch(Object.assign({}, req, { mode: 'lrclib' }));
    if (lrc.some(r => r.syncedLyrics)) return lrc;
    const fb = await runLyricsSearch(Object.assign({}, req, { mode: 'fallback' }));
    const seen = new Set(lrc.map(x => x.id));
    return lrc.concat(fb.filter(x => !seen.has(x.id)));
  }
  if (mode === 'fallback') {
    return await collectFast([
      { fast: true, run: sig => srcGenius(q, { signal: sig, fetchTop: 1, artist: req.artist_name, title: req.track_name }) },
      { fast: false, run: sig => srcNetease(q, sig, 2) },
      { fast: false, run: sig => srcKugou(q, req.duration, sig, 2) },
      { fast: false, run: sig => srcLyricsOvh(req.artist_name, req.track_name, q, sig) },
    ], { softMs: 1300, hardMs: 2400 });
  }
  if (mode === 'manual') {
    return await collectFast([
      { fast: true, run: sig => srcLrclib(req, sig) },
      { fast: true, run: sig => srcGenius(q, { signal: sig, fetchTop: 0 }) },
      { fast: false, run: sig => srcNetease(q, sig, 2) },
      { fast: false, run: sig => srcKugou(q, req.duration, sig, 2) },
      { fast: false, run: sig => srcLyricsOvh(req.artist_name, req.track_name, q, sig) },
    ], { softMs: 750, hardMs: 2400 });
  }
  return await collectFast([
    { fast: true, run: sig => srcLrclib(req, sig) },
    { fast: true, run: sig => srcGenius(q, { signal: sig, fetchTop: 1, artist: req.artist_name, title: req.track_name }) },
    { fast: false, run: sig => srcNetease(q, sig, 2) },
    { fast: false, run: sig => srcKugou(q, req.duration, sig, 2) },
    { fast: false, run: sig => srcLyricsOvh(req.artist_name, req.track_name, q, sig) },
  ], { softMs: 1200, hardMs: 2400 });
}

async function searchAllLyrics(req) {
  const key = searchCacheKey(req || {});
  if (!req || !req.fresh) {
    const cached = SEARCH_CACHE.get(key);
    if (cached && Date.now() - cached.ts < (cached.list.length ? CACHE_TTL_OK : CACHE_TTL_EMPTY)) {
      return cached.list;
    }
    if (IN_FLIGHT.has(key)) return await IN_FLIGHT.get(key);
  }
  const p = runLyricsSearch(req || {}).then(list => {
    cacheSet(SEARCH_CACHE, key, { list, ts: Date.now() });
    return list;
  }).finally(() => IN_FLIGHT.delete(key));
  IN_FLIGHT.set(key, p);
  return await p;
}

/* ---------- Détection BPM multi-sources fiable (SoundCloud / Deezer / SongBPM) & Traduction ---------- */
const BPM_CACHE = new Map();
const BPM_IN_FLIGHT = new Map();
const BPM_TTL_OK = 24 * 60 * 60 * 1000;
const BPM_TTL_EMPTY = 5 * 60 * 1000;
const TR_CACHE = new Map();
const TL_MAP = { zh: 'zh-CN' };

function cleanBpmTitle(s) {
  const raw = String(s || '');
  let t = raw
    .replace(/\([^)]*\)|\[[^\]]*\]|\{[^}]*\}/g, ' ')
    .replace(/\s+(?:w\/|feat\.?|ft\.?|featuring|prod\.?(?:\s+by)?|p\.)\s+.*$/i, ' ')
    .replace(/\b(official|audio|video|lyrics?|visualizer|hq|hd|explicit|clean|snippet|leak)\b/gi, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
  if (!t) t = raw.replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return t;
}
function cleanBpmArtist(s) {
  return String(s || '')
    .replace(/\s*-\s*Topic$/i, '')
    .replace(/\b(official|vevo)\b/gi, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}
function slugifyBpm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
function simWords(a, b) {
  const wa = new Set(cleanBpmTitle(a).toLowerCase().split(/\s+/).filter(Boolean));
  const wb = new Set(cleanBpmTitle(b).toLowerCase().split(/\s+/).filter(Boolean));
  if (!wa.size || !wb.size) return 0;
  let hit = 0;
  for (const w of wa) if (wb.has(w)) hit++;
  return (2 * hit) / (wa.size + wb.size);
}
function simArtist(a, b) {
  const na = cleanBpmArtist(a).toLowerCase(), nb = cleanBpmArtist(b).toLowerCase();
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) return 0.85;
  const wa = new Set(na.split(/\s+/).filter(Boolean));
  const wb = new Set(nb.split(/\s+/).filter(Boolean));
  if (!wa.size || !wb.size) return 0;
  let hit = 0;
  for (const w of wa) if (wb.has(w)) hit++;
  return (2 * hit) / (wa.size + wb.size);
}
function parseDurSec(s) {
  const m = String(s || '').match(/(\d+):(\d{2})/);
  return m ? (+m[1]) * 60 + (+m[2]) : 0;
}

async function fetchBpmDeezer(title, artists, dur) {
  try {
    const q = [artists[0] || '', title].filter(Boolean).join(' ').trim();
    if (!q) return null;
    const res = await fetchJson('https://api.deezer.com/search?q=' + encodeURIComponent(q) + '&limit=6', { timeout: 2800 });
    const list = (res && Array.isArray(res.data)) ? res.data : [];
    const scored = list.map(d => {
      const st = simWords(d.title || d.title_short || '', title);
      const sa = artists.length ? Math.max(...artists.map(ar => simArtist((d.artist && d.artist.name) || '', ar))) : 0.6;
      const dDur = +d.duration || 0;
      const dBonus = (dur > 0 && dDur > 0) ? (Math.abs(dDur - dur) <= 8 ? 0.12 : Math.abs(dDur - dur) > 45 ? -0.18 : 0) : 0;
      return { d, sc: st * 0.6 + sa * 0.35 + dBonus, st, sa, durOk: dur > 0 && dDur > 0 && Math.abs(dDur - dur) <= 6 };
    }).filter(x => x.st >= 0.45 && (x.sa >= 0.4 || !artists.length || (x.st >= 0.85 && x.durOk)) && x.sc >= 0.5)
      .sort((a, b) => b.sc - a.sc);
    for (const item of scored.slice(0, 2)) {
      try {
        const trk = await fetchJson('https://api.deezer.com/track/' + item.d.id, { timeout: 2400 });
        if (trk && trk.bpm >= 40 && trk.bpm <= 240) return { bpm: Math.round(trk.bpm), source: 'Deezer' };
      } catch (e) {}
    }
  } catch (e) {}
  return null;
}

async function fetchBpmSongBpmDirect(title, artists) {
  const tSlug = slugifyBpm(title);
  if (!tSlug || !artists.length) return null;
  const aSlug = slugifyBpm(artists[0]);
  if (!aSlug) return null;
  try {
    const html = await fetchText(`https://songbpm.com/@${aSlug}/${tSlug}`, { timeout: 2800 });
    const tm = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const pageTitle = tm ? decodeHtmlEntities(tm[1]) : '';
    if (pageTitle && simWords(pageTitle, title) <= 0) return null;
    const m = html.match(/Tempo\s*\(BPM\)\s*<\/dt>\s*<dd[^>]*>\s*(\d{2,3})\s*<\/dd>/i)
      || html.match(/tempo of\s*<[^>]+>\s*(\d{2,3})\s*BPM\s*<\/[^>]+>/i);
    const bpm = m ? +m[1] : 0;
    if (bpm >= 40 && bpm <= 240) return { bpm, source: 'SongBPM' };
  } catch (e) {}
  return null;
}

async function fetchBpmSongBpmSearch(title, artists, dur) {
  const q = [artists[0] || '', title].filter(Boolean).join(' ').trim();
  if (!q) return null;
  const s = makeSignal(null, 8500);
  try {
    const r = await fetch('https://songbpm.com/searches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'query=' + encodeURIComponent(q),
      signal: s.signal,
    });
    if (!r.ok) return null;
    const html = await r.text();
    const cardRe = /<a\b[^>]*href="(\/@[^"/]+\/[^"/]+)"[^>]*>([\s\S]*?)<\/a>/gi;
    const cands = [];
    let m;
    while ((m = cardRe.exec(html)) !== null) {
      const inner = m[2];
      const ps = [];
      const pRe = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
      let pm;
      while ((pm = pRe.exec(inner)) !== null && ps.length < 2) {
        ps.push(decodeHtmlEntities(pm[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()));
      }
      if (ps.length < 2) continue;
      const [cArtist, cTitle] = ps;
      const plain = decodeHtmlEntities(inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
      const bm = inner.match(/>\s*BPM\s*<\/span>\s*<span[^>]*>\s*(\d{2,3})\s*<\/span>/i)
        || plain.match(/\bBPM\s+(\d{2,3})\b/i);
      const bpm = bm ? +bm[1] : 0;
      if (bpm < 40 || bpm > 240) continue;
      const dm = plain.match(/\bDuration\s+(\d+:\d{2})\b/i);
      const cDur = dm ? parseDurSec(dm[1]) : 0;
      const st = simWords(cTitle, title);
      const sa = artists.length ? Math.max(...artists.map(ar => simArtist(cArtist, ar))) : 0.6;
      const durOk = dur > 0 && cDur > 0 && Math.abs(cDur - dur) <= 8;
      const dBonus = (dur > 0 && cDur > 0) ? (durOk ? 0.15 : Math.abs(cDur - dur) > 45 ? -0.2 : 0) : 0;
      const sc = st * 0.58 + sa * 0.35 + dBonus;
      if (st >= 0.5 && (sa >= 0.45 || !artists.length || (st >= 0.85 && durOk)) && sc >= 0.55) {
        cands.push({ bpm, sc });
      }
    }
    cands.sort((a, b) => b.sc - a.sc);
    if (cands.length) return { bpm: cands[0].bpm, source: 'SongBPM' };
  } catch (e) {
  } finally {
    s.done();
  }
  return null;
}

function firstValid(promises) {
  return new Promise(resolve => {
    let left = promises.length, settled = false;
    if (!left) { resolve(null); return; }
    for (const p of promises) {
      Promise.resolve(p).then(v => {
        if (!settled && v && v.bpm) { settled = true; resolve(v); return; }
        if (--left === 0 && !settled) resolve(null);
      }, () => {
        if (--left === 0 && !settled) resolve(null);
      });
    }
  });
}

async function runFetchTrackBpm(req) {
  const rawTitle = String((req && (req.title || req.rawTitle)) || '').trim();
  const cleanTitle = cleanBpmTitle(rawTitle);
  const artists = [req && req.artist, req && req.altArtist]
    .map(cleanBpmArtist)
    .filter((v, i, arr) => v && arr.indexOf(v) === i);
  const dur = +(req && req.dur) || 0;
  if (!cleanTitle) return { bpm: 0 };

  // Étape 1 (ultra-rapide ~200ms) : Deezer API + SongBPM URL directe en parallèle
  const fast = await firstValid([
    fetchBpmDeezer(cleanTitle, artists, dur),
    fetchBpmSongBpmDirect(cleanTitle, artists),
  ]);
  if (fast && fast.bpm) return fast;

  // Étape 2 : Recherche SongBPM (couvre les artistes SoundCloud / indie / hyperpop absents de Deezer BPM)
  const slow = await fetchBpmSongBpmSearch(cleanTitle, artists, dur);
  if (slow && slow.bpm) return slow;

  return { bpm: 0 };
}

async function fetchTrackBpm(req) {
  const scBpm = +(req && req.scBpm) || 0;
  if (scBpm >= 40 && scBpm <= 240) return { bpm: Math.round(scBpm), source: 'SoundCloud' };
  const cTitle = cleanBpmTitle((req && (req.title || req.rawTitle)) || '');
  const cArt = cleanBpmArtist((req && req.artist) || '');
  if (!cTitle) return { bpm: 0 };
  const key = (cArt.toLowerCase() + '|' + cTitle.toLowerCase()).slice(0, 120);
  const cached = BPM_CACHE.get(key);
  if (cached && Date.now() - cached.ts < (cached.val.bpm ? BPM_TTL_OK : BPM_TTL_EMPTY)) {
    return cached.val;
  }
  if (BPM_IN_FLIGHT.has(key)) return await BPM_IN_FLIGHT.get(key);
  const p = runFetchTrackBpm(req).then(val => {
    cacheSet(BPM_CACHE, key, { val, ts: Date.now() }, 300);
    return val;
  }).finally(() => BPM_IN_FLIGHT.delete(key));
  BPM_IN_FLIGHT.set(key, p);
  return await p;
}

function detectScriptLang(text, tl) {
  const jp = (text.match(/[\u3040-\u30ff]/g) || []).length;
  if (jp >= 4 && tl !== 'ja') return 'ja';
  const ko = (text.match(/[\uac00-\ud7af]/g) || []).length;
  if (ko >= 4 && tl !== 'ko') return 'ko';
  const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  if (cjk >= 4 && jp === 0 && !String(tl).startsWith('zh')) return 'zh-CN';
  const cyr = (text.match(/[\u0400-\u04ff]/g) || []).length;
  if (cyr >= 6 && tl !== 'ru') return 'ru';
  const ar = (text.match(/[\u0600-\u06ff]/g) || []).length;
  if (ar >= 6 && tl !== 'ar') return 'ar';
  const hi = (text.match(/[\u0900-\u097f]/g) || []).length;
  if (hi >= 6 && tl !== 'hi') return 'hi';
  const th = (text.match(/[\u0e00-\u0e7f]/g) || []).length;
  if (th >= 6 && tl !== 'th') return 'th';
  return 'auto';
}

async function fetchTranslateRaw(joined, sl, tl) {
  const body = 'q=' + encodeURIComponent(joined);
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' };
  const s1 = makeSignal(null, 6500);
  try {
    const r = await fetch(
      'https://translate.googleapis.com/translate_a/single?client=gtx&sl=' + encodeURIComponent(sl) + '&tl=' + encodeURIComponent(tl) + '&dt=t',
      { method: 'POST', headers, body, signal: s1.signal }
    );
    if (r.ok) {
      const data = await r.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const text = data[0].map(seg => (seg && seg[0]) || '').join('');
        if (text) return text;
      }
    }
  } catch (e) {} finally { s1.done(); }

  const s2 = makeSignal(null, 6500);
  try {
    const r = await fetch(
      'https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=' + encodeURIComponent(sl) + '&tl=' + encodeURIComponent(tl),
      { method: 'POST', headers, body, signal: s2.signal }
    );
    if (r.ok) {
      const data = await r.json();
      const first = Array.isArray(data) ? data[0] : null;
      const text = Array.isArray(first) ? first[0] : (typeof first === 'string' ? first : '');
      if (text) return text;
    }
  } catch (e) {} finally { s2.done(); }
  return null;
}

async function translateBatch(arr, sl, tl, depth = 0) {
  const full = await fetchTranslateRaw(arr.join('\n'), sl, tl);
  if (full == null) return null;
  const parts = full.split(/\r?\n/);
  if (parts.length === arr.length) return parts;
  // Découpage séquentiel borné si Google fusionne/coupe une ligne (évite tout pic 429)
  if (arr.length > 1 && depth < 3) {
    const mid = Math.ceil(arr.length / 2);
    const a = await translateBatch(arr.slice(0, mid), sl, tl, depth + 1);
    const b = await translateBatch(arr.slice(mid), sl, tl, depth + 1);
    if (a && b) return a.concat(b);
  }
  return arr.map((_, i) => (parts[i] != null && parts[i] !== '' ? parts[i] : arr[i]));
}

async function translateLines(req) {
  const lines = Array.isArray(req && req.lines) ? req.lines : [];
  const rawLang = String((req && req.targetLang) || 'en');
  const tl = TL_MAP[rawLang] || rawLang;
  if (!lines.length) return { ok: false, lines: [] };
  const key = tl + '|' + lines.length + '|' + lines.slice(0, 6).join('¦').slice(0, 140) + '|' + lines.slice(-3).join('¦').slice(0, 80);
  if (TR_CACHE.has(key)) return { ok: true, lines: TR_CACHE.get(key) };

  const out = lines.slice();
  const idxs = [], texts = [];
  for (let i = 0; i < lines.length; i++) {
    const s = String(lines[i] || '').trim();
    if (!s || /^[♪♫•·…\-\s]+$/.test(s)) continue;
    idxs.push(i); texts.push(s);
  }
  if (!texts.length) return { ok: true, lines: out };

  const sl = detectScriptLang(texts.join('\n'), tl);
  const batches = [];
  let cur = [], curLen = 0;
  for (let i = 0; i < texts.length; i++) {
    const addLen = texts[i].length + 1;
    if (cur.length && (curLen + addLen > 3200 || cur.length >= 75)) {
      batches.push(cur); cur = []; curLen = 0;
    }
    cur.push(i); curLen += addLen;
  }
  if (cur.length) batches.push(cur);

  let okCount = 0;
  for (let bi = 0; bi < batches.length; bi++) {
    const b = batches[bi];
    const trs = await translateBatch(b.map(k => texts[k]), sl, tl, 0);
    if (!trs) continue;
    okCount++;
    for (let j = 0; j < b.length; j++) out[idxs[b[j]]] = trs[j];
  }
  if (!okCount) return { ok: false, lines: [] };
  cacheSet(TR_CACHE, key, out, 60);
  return { ok: true, lines: out };
}

/* ---------- Romanisation contextuelle (dt=rm avec séparateur §) pour Phonétique ---------- */
const RM_CACHE = new Map();
async function fetchRomanizeRaw(joined, sl) {
  const body = 'q=' + encodeURIComponent(joined);
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' };
  const s1 = makeSignal(null, 6500);
  try {
    const r = await fetch(
      'https://translate.googleapis.com/translate_a/single?client=gtx&sl=' + encodeURIComponent(sl) + '&tl=en&dt=t&dt=rm',
      { method: 'POST', headers, body, signal: s1.signal }
    );
    if (r.ok) {
      const data = await r.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const rm = data[0].map(seg => (Array.isArray(seg) && seg[3]) || '').join('');
        if (rm) return rm;
      }
    }
  } catch (e) {} finally { s1.done(); }
  return null;
}

async function romanizeBatch(arr, sl, depth = 0) {
  const full = await fetchRomanizeRaw(arr.join('\n§\n'), sl);
  if (full == null) return null;
  const parts = full.split(/\s*§\s*/).map(x => x.trim());
  if (parts.length === arr.length) return parts;
  if (arr.length > 1 && depth < 3) {
    const mid = Math.ceil(arr.length / 2);
    const a = await romanizeBatch(arr.slice(0, mid), sl, depth + 1);
    const b = await romanizeBatch(arr.slice(mid), sl, depth + 1);
    if (a && b) return a.concat(b);
  }
  return arr.map((_, i) => (parts[i] != null && parts[i] !== '' ? parts[i] : arr[i]));
}

async function romanizeLines(req) {
  const lines = Array.isArray(req && req.lines) ? req.lines : [];
  const sl = String((req && req.sl) || 'auto');
  if (!lines.length) return { ok: false, lines: [] };
  const key = sl + '|' + lines.length + '|' + lines.slice(0, 6).join('¦').slice(0, 140) + '|' + lines.slice(-3).join('¦').slice(0, 80);
  if (RM_CACHE.has(key)) return { ok: true, lines: RM_CACHE.get(key) };

  const out = lines.slice();
  const batches = [];
  let cur = [], curLen = 0;
  for (let i = 0; i < lines.length; i++) {
    const s = String(lines[i] || '').trim();
    const addLen = s.length + 3;
    if (cur.length && (curLen + addLen > 2400 || cur.length >= 45)) {
      batches.push(cur); cur = []; curLen = 0;
    }
    cur.push(i); curLen += addLen;
  }
  if (cur.length) batches.push(cur);

  let okCount = 0;
  for (let bi = 0; bi < batches.length; bi++) {
    const b = batches[bi];
    const res = await romanizeBatch(b.map(k => String(lines[k] || '').trim()), sl, 0);
    if (!res) continue;
    okCount++;
    for (let j = 0; j < b.length; j++) out[b[j]] = res[j];
  }
  if (!okCount) return { ok: false, lines: [] };
  cacheSet(RM_CACHE, key, out, 80);
  return { ok: true, lines: out };
}

/* ---------- Trouver l'onglet SoundCloud actif (avec cache rapide de l'onglet audible) ---------- */
let lastScTabId = null, lastScScanTs = 0;
async function findSoundCloudTab() {
  const now = Date.now();
  if (lastScTabId != null) {
    try {
      const t = await chrome.tabs.get(lastScTabId);
      if (t && typeof t.url === 'string' && t.url.startsWith('https://soundcloud.com/') && (t.audible || now - lastScScanTs < 3000)) {
        return t;
      }
    } catch (e) {
      lastScTabId = null;
    }
  }
  lastScScanTs = now;
  const tabs = await chrome.tabs.query({ url: 'https://soundcloud.com/*' });
  if (!tabs.length) { lastScTabId = null; return null; }
  const pick = tabs.find(t => t.audible) || tabs.find(t => t.active) || tabs[tabs.length - 1];
  lastScTabId = pick ? pick.id : null;
  return pick;
}

async function relayToSoundCloud(payload) {
  const tab = await findSoundCloudTab();
  if (!tab) return { ok: false, noTab: true };
  try {
    const res = await chrome.tabs.sendMessage(tab.id, { __cf: 'cmd', payload });
    return Object.assign({ ok: true, tabId: tab.id, windowId: tab.windowId }, res || {});
  } catch (e) {
    lastScTabId = null;
    return { ok: false, tabId: tab.id, error: String(e && e.message || e) };
  }
}

/* ---------- Mode Picture-in-Picture sans bordures sur tous les onglets ---------- */
const PIP_DEF = { on: false, rect: { x: null, y: null, w: 400, h: 560 } };
let pipState = { on: false, rect: Object.assign({}, PIP_DEF.rect) };
let pipLoaded = false, pipLoadP = null, pipTabId = null;

function ensurePipLoaded() {
  if (pipLoaded) return Promise.resolve(pipState);
  if (pipLoadP) return pipLoadP;
  pipLoadP = new Promise(resolve => {
    if (!chrome.storage || !chrome.storage.local) { pipLoaded = true; resolve(pipState); return; }
    chrome.storage.local.get('cf_pip', res => {
      const saved = res && res.cf_pip;
      if (saved && typeof saved === 'object') {
        pipState.on = !!saved.on;
        if (saved.rect && typeof saved.rect === 'object') {
          pipState.rect = Object.assign({}, PIP_DEF.rect, saved.rect);
        }
      }
      pipLoaded = true;
      resolve(pipState);
    });
  });
  return pipLoadP;
}
function savePipState() {
  try { if (chrome.storage && chrome.storage.local) chrome.storage.local.set({ cf_pip: pipState }); } catch (e) {}
}
function isInjectableUrl(url) {
  if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) return false;
  if (/^https?:\/\/(?:chrome\.google\.com\/webstore|chromewebstore\.google\.com|microsoftedge\.microsoft\.com\/addons|addons\.mozilla\.org|accounts\.firefox\.com|accounts-static\.cdn\.mozilla\.net|addons\.cdn\.mozilla\.net|discovery\.addons\.mozilla\.org|install\.mozilla\.org|oauth\.accounts\.firefox\.com|profile\.accounts\.firefox\.com|support\.mozilla\.org|sync\.services\.mozilla\.com)/i.test(url)) return false;
  return true;
}
async function unmountPipTab(tabId) {
  if (tabId == null) return;
  try { await chrome.tabs.sendMessage(tabId, { __cf: 'pipUnmount' }); } catch (e) {}
}
async function mountPipTab(tabId, url) {
  if (tabId == null || !isInjectableUrl(url)) return false;
  if (pipTabId != null && pipTabId !== tabId) await unmountPipTab(pipTabId);
  pipTabId = tabId;
  try {
    // sur SoundCloud, bridge.js reçoit aussi ce message sans y répondre : seule la réponse de pip.js compte
    const r = await chrome.tabs.sendMessage(tabId, { __cf: 'pipMount', rect: pipState.rect });
    if (r && r.ok) return true;
  } catch (e) {}
  try {
    await chrome.scripting.executeScript({ target: { tabId }, files: ['pip.js'] });
    return true;
  } catch (e) {
    if (pipTabId === tabId) pipTabId = null;
    return false;
  }
}
async function getActiveTab(winId) {
  const q = winId != null && winId !== chrome.windows.WINDOW_ID_NONE ? { active: true, windowId: winId } : { active: true, lastFocusedWindow: true };
  const tabs = await chrome.tabs.query(q);
  return tabs[0] || null;
}

if (chrome.runtime && chrome.runtime.onInstalled) {
  chrome.runtime.onInstalled.addListener(details => {
    if (details && details.reason === 'install') {
      try {
        if (chrome.storage && chrome.storage.local) chrome.storage.local.set({ cf_onboard: true, cf_fresh: true });
      } catch (e) {}
    }
  });
}

if (chrome.tabs && chrome.tabs.onActivated) {
  chrome.tabs.onActivated.addListener(async info => {
    await ensurePipLoaded();
    if (!pipState.on) return;
    try {
      const t = await chrome.tabs.get(info.tabId);
      if (t && isInjectableUrl(t.url)) await mountPipTab(t.id, t.url);
      else if (pipTabId != null && pipTabId !== info.tabId) { await unmountPipTab(pipTabId); pipTabId = null; }
    } catch (e) {}
  });
}
if (chrome.tabs && chrome.tabs.onUpdated) {
  chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.status !== 'complete' || !tab || !tab.active) return;
    await ensurePipLoaded();
    if (!pipState.on) return;
    if (isInjectableUrl(tab.url)) await mountPipTab(tabId, tab.url);
  });
}
if (chrome.tabs && chrome.tabs.onRemoved) {
  chrome.tabs.onRemoved.addListener(tabId => { if (pipTabId === tabId) pipTabId = null; });
}
if (chrome.windows && chrome.windows.onFocusChanged) {
  chrome.windows.onFocusChanged.addListener(async winId => {
    if (winId === chrome.windows.WINDOW_ID_NONE) return;
    await ensurePipLoaded();
    if (!pipState.on) return;
    const t = await getActiveTab(winId);
    if (t && isInjectableUrl(t.url)) await mountPipTab(t.id, t.url);
  });
}

/* @@ACC_MGR_START@@ */
/* ---------- SoundCloud Account Manager (local-only, full multi-cookie + storage swap) ---------- */
const ACC_KEY = 'cf_accounts_v1';
const ACC_PEND_KEY = 'cf_acc_pending_add';
const ACC_INVIS_RE = /^[\s\u200B-\u200F\u202A-\u202E\u2060-\u206F\u2800\u3164\uFEFF]*$/;
const ACC_IS_FIREFOX = (typeof browser !== 'undefined' && browser && browser.runtime && typeof browser.runtime.getBrowserInfo === 'function')
  || (typeof chrome !== 'undefined' && chrome && chrome.runtime && typeof chrome.runtime.getBrowserInfo === 'function');

// Cookies belonging to the browser/device (not a SoundCloud account):
// never read, cleared, or restored when logging out or switching accounts.
const ACC_DEVICE_COOKIES = new Set([
  'datadome',
  'OptanonConsent',
  'OptanonAlertBoxClosed',
  'eupubconsent-v2', // choix fait dans la bannière de cookies : sans lui, elle revient et couvre la page de connexion
  'OTAdditionalConsentString',
  'cookie_consent',
  'sc_theme',
]);
function isDeviceCookie(c) { return !c || ACC_DEVICE_COOKIES.has(c.name); }
function isHostOnlyCookie(c) {
  if (!c) return true;
  if (typeof c.name === 'string' && c.name.startsWith('__Host-')) return true;
  if (typeof c.hostOnly === 'boolean') return c.hostOnly;
  return !String(c.domain || '').startsWith('.');
}
function normalizeSameSite(ss) {
  const s = String(ss || '').toLowerCase();
  // Check no_restriction before strict ("no_restriction" contains "strict")
  if (s === 'no_restriction' || s === 'none') return 'no_restriction';
  if (s === 'strict') return 'strict';
  if (s === 'lax') return 'lax';
  return 'unspecified';
}
function cookieUrl(c) {
  const host = String((c && c.domain) || 'soundcloud.com').replace(/^\./, '') || 'soundcloud.com';
  const proto = c && c.secure ? 'https://' : 'http://';
  const p = (c && c.path && String(c.path).startsWith('/')) ? c.path : '/';
  return `${proto}${host}${p}`;
}
function cookieDedupKey(c) {
  const pk = c && c.partitionKey && c.partitionKey.topLevelSite ? c.partitionKey.topLevelSite : '';
  const fpd = (c && typeof c.firstPartyDomain === 'string') ? c.firstPartyDomain : '';
  return `${c.name}|${c.domain}|${c.path || '/'}|${fpd}|${pk}`;
}
function cleanAccUsername(name, permalink, id) {
  const s = String(name || '').trim();
  if (s && !ACC_INVIS_RE.test(s)) return s.slice(0, 80);
  return String(permalink || id || '').slice(0, 80);
}
function stGet(key) {
  return new Promise(ok => {
    if (!chrome.storage || !chrome.storage.local) { ok(undefined); return; }
    chrome.storage.local.get(key, res => ok(res ? res[key] : undefined));
  });
}
function stSet(obj) {
  return new Promise(ok => {
    if (!chrome.storage || !chrome.storage.local) { ok(); return; }
    chrome.storage.local.set(obj, () => ok());
  });
}
function stRemove(key) {
  return new Promise(ok => {
    if (!chrome.storage || !chrome.storage.local) { ok(); return; }
    chrome.storage.local.remove(key, () => ok());
  });
}
async function getAccPending() {
  const v = await stGet(ACC_PEND_KEY);
  if (!v) return null;
  if (typeof v === 'number') {
    return Date.now() - v < 20 * 60 * 1000 ? { tabId: null, ts: v } : null;
  }
  if (typeof v === 'object' && v.ts && Date.now() - Number(v.ts) < 20 * 60 * 1000) return v;
  return null;
}
async function setAccPending(val) {
  if (val) await stSet({ [ACC_PEND_KEY]: typeof val === 'number' ? { tabId: null, ts: val } : val });
  else await stRemove(ACC_PEND_KEY);
}
async function loadSavedAccounts() {
  const list = await stGet(ACC_KEY);
  return Array.isArray(list) ? list : [];
}
async function storeSavedAccounts(list) {
  await stSet({ [ACC_KEY]: list });
}
function pubAccounts(list) {
  return list.map(a => ({
    id: String(a.id),
    username: a.username || '',
    permalink: a.permalink || '',
    avatar: a.avatar || '',
    savedAt: a.savedAt || 0,
    legacy: !(Array.isArray(a.cookies) && a.cookies.length > 0),
  }));
}
function cookiesGetAllOnce(q) {
  return new Promise(ok => {
    if (!chrome.cookies || !chrome.cookies.getAll) { ok(null); return; }
    try {
      chrome.cookies.getAll(q, list => {
        if (chrome.runtime && chrome.runtime.lastError) { ok(null); return; }
        ok(Array.isArray(list) ? list : []);
      });
    } catch (e) {
      ok(null);
    }
  });
}
async function getAllSoundCloudCookies(storeId) {
  const base = { domain: 'soundcloud.com' };
  if (storeId) base.storeId = storeId;
  let primary = await cookiesGetAllOnce(base);
  if (primary === null) {
    // Firefox with First-Party Isolation requires firstPartyDomain: null
    primary = (await cookiesGetAllOnce(Object.assign({}, base, { firstPartyDomain: null }))) || [];
  }
  // Chrome 119+ / Firefox CHIPS: also fetch partitioned cookies (ignored safely if unsupported)
  const part = await cookiesGetAllOnce(Object.assign({}, base, { partitionKey: {} }));
  const merged = [];
  const seen = new Set();
  for (const arr of [primary, part || []]) {
    for (const c of arr) {
      if (!c || !c.name) continue;
      const k = cookieDedupKey(c) + '|' + (c.storeId || '');
      if (seen.has(k)) continue;
      seen.add(k);
      merged.push(c);
    }
  }
  return merged;
}
async function readSoundCloudCookies(storeId) {
  const all = await getAllSoundCloudCookies(storeId);
  return all.filter(c => !isDeviceCookie(c)).map(c => {
    const saved = {
      name: c.name,
      value: c.value,
      domain: c.domain,
      hostOnly: !!c.hostOnly,
      path: c.path || '/',
      secure: !!c.secure,
      httpOnly: !!c.httpOnly,
      sameSite: c.sameSite || 'unspecified',
    };
    if (typeof c.expirationDate === 'number') saved.expirationDate = c.expirationDate;
    if (typeof c.firstPartyDomain === 'string') saved.firstPartyDomain = c.firstPartyDomain;
    if (c.partitionKey && typeof c.partitionKey === 'object' && c.partitionKey.topLevelSite) {
      saved.partitionKey = c.partitionKey;
    }
    return saved;
  });
}
function removeOneCookie(c, storeId) {
  return new Promise(ok => {
    if (!chrome.cookies || !chrome.cookies.remove) { ok(false); return; }
    const det = { url: cookieUrl(c), name: c.name };
    const sid = c.storeId || storeId;
    if (sid) det.storeId = sid;
    if (typeof c.firstPartyDomain === 'string' && ACC_IS_FIREFOX) det.firstPartyDomain = c.firstPartyDomain;
    if (c.partitionKey && typeof c.partitionKey === 'object' && c.partitionKey.topLevelSite) {
      det.partitionKey = c.partitionKey;
    }
    try {
      chrome.cookies.remove(det, () => ok(!(chrome.runtime && chrome.runtime.lastError)));
    } catch (e) {
      ok(false);
    }
  });
}
async function clearSoundCloudCookies(storeId) {
  if (!chrome.cookies || !chrome.cookies.remove) return 0;
  let removed = 0;
  for (let pass = 0; pass < 2; pass++) {
    const cookies = (await getAllSoundCloudCookies(storeId)).filter(c => !isDeviceCookie(c));
    if (!cookies.length) break;
    await Promise.all(cookies.map(c => removeOneCookie(c, storeId).then(r => { if (r) removed++; })));
  }
  return removed;
}
function setOneCookie(c, storeId) {
  return new Promise(ok => {
    if (!chrome.cookies || !chrome.cookies.set) { ok(false); return; }
    const det = {
      url: cookieUrl(c),
      name: String(c.name),
      value: String(c.value != null ? c.value : ''),
      path: (c.path && String(c.path).startsWith('/')) ? c.path : '/',
      secure: !!c.secure,
      httpOnly: !!c.httpOnly,
    };
    // CRITICAL: never set `domain` on host-only or __Host- cookies, otherwise
    // Chrome converts them into domain cookies (.soundcloud.com) which SoundCloud
    // cannot overwrite or delete, causing login/logout loops.
    if (!isHostOnlyCookie(c) && c.domain) det.domain = c.domain;
    if (typeof c.expirationDate === 'number') det.expirationDate = c.expirationDate;
    if (storeId) det.storeId = storeId;
    if (typeof c.firstPartyDomain === 'string' && ACC_IS_FIREFOX) det.firstPartyDomain = c.firstPartyDomain;
    if (c.partitionKey && typeof c.partitionKey === 'object' && c.partitionKey.topLevelSite) {
      det.partitionKey = c.partitionKey;
    }
    const ss = normalizeSameSite(c.sameSite);
    if (ss !== 'unspecified' && !(ss === 'no_restriction' && !det.secure)) {
      det.sameSite = ss;
    }
    try {
      chrome.cookies.set(det, res => ok(!(chrome.runtime && chrome.runtime.lastError) && !!res));
    } catch (e) {
      ok(false);
    }
  });
}
async function applySoundCloudCookies(cookies, storeId) {
  const nowSec = Date.now() / 1000;
  const seen = new Set();
  const toApply = (Array.isArray(cookies) ? cookies : []).filter(c => {
    if (!c || !c.name || isDeviceCookie(c)) return false;
    if (typeof c.expirationDate === 'number' && c.expirationDate <= nowSec) return false;
    const k = cookieDedupKey(c);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  let okCount = 0;
  await Promise.all(toApply.map(c => setOneCookie(c, storeId).then(r => { if (r) okCount++; })));
  return { total: toApply.length, okCount, failedCount: toApply.length - okCount };
}
function extractTargetCookies(acc) {
  if (!acc) return [];
  if (Array.isArray(acc.cookies) && acc.cookies.length) return acc.cookies;
  if (acc.token) {
    const c = {
      name: 'oauth_token',
      value: String(acc.token),
      domain: acc.domain || '.soundcloud.com',
      hostOnly: !!acc.hostOnly,
      path: acc.path || '/',
      secure: acc.secure !== false,
      httpOnly: !!acc.httpOnly,
      sameSite: acc.sameSite || 'unspecified',
    };
    if (typeof acc.expirationDate === 'number' && acc.expirationDate > Date.now() / 1000) {
      c.expirationDate = acc.expirationDate;
    }
    return [c];
  }
  return [];
}
async function sendAccTabMsg(tabId, msg) {
  if (tabId == null) return null;
  try {
    return await chrome.tabs.sendMessage(tabId, msg);
  } catch (e) {
    return null;
  }
}
async function applyTabStorage(tabId, snapshot, clearSession) {
  if (tabId == null) return false;
  const r = await sendAccTabMsg(tabId, {
    __cf: 'accApplyStorage',
    snapshot: (snapshot && typeof snapshot === 'object') ? snapshot : {},
    clearSession: !!clearSession,
  });
  return !!(r && r.ok);
}
async function resolveAccTab(sender) {
  if (sender && sender.tab && sender.tab.id != null) return sender.tab;
  return await findSoundCloudTab();
}
/* À qui appartient ce jeton ? 200 = valide, 401 = expiré, 0 = impossible à savoir (réseau, filtre) */
const accWho = new Map();
async function accWhoAmI(token, fresh) {
  if (!token) return { status: 401 };
  const hit = accWho.get(token);
  if (hit && !fresh && Date.now() - hit.ts < 10 * 60 * 1000) return hit;
  const s = makeSignal(null, 7000);
  try {
    const res = await fetch('https://api-v2.soundcloud.com/me', { headers: { Authorization: 'OAuth ' + token }, credentials: 'omit', cache: 'no-store', signal: s.signal });
    if (res.status === 401) { accWho.delete(token); return { status: 401 }; }
    const u = res.ok ? await res.json() : null;
    if (!u || !u.id) return { status: 0 };
    const v = { status: 200, ts: Date.now(), user: { id: u.id, username: u.username || '', permalink: u.permalink || '', avatar: String(u.avatar_url || '').replace(/-large(\.\w+)/, '-t120x120$1') } };
    if (accWho.size > 20) accWho.clear();
    accWho.set(token, v);
    return v;
  } catch (e) {
    return { status: 0 };
  } finally {
    s.done();
  }
}
const accTokenOf = cookies => { const c = (cookies || []).find(x => x && x.name === 'oauth_token' && x.value); return c ? c.value : ''; };
async function saveCurrentAccount(user, storeId, localStorageSnapshot) {
  const cookies = await readSoundCloudCookies(storeId);
  const token = accTokenOf(cookies);
  if (!token) return { ok: false, error: 'no_cookie' };
  // Les cookies font foi, pas la page : un onglet resté sur l'ancien compte ne doit pas mélanger deux sessions
  const who = await accWhoAmI(token);
  if (who.status === 401) return { ok: false, error: 'stale' };
  if (who.status === 200) user = who.user;
  if (!user || (user.id == null && !user.permalink)) return { ok: false, error: 'no_user' };
  const list = await loadSavedAccounts();
  const rawId = user.id != null ? String(user.id).trim() : '';
  const perm = String(user.permalink || '').trim().slice(0, 80);
  const permLo = perm.toLowerCase();
  const existing = list.find(a =>
    (rawId && !rawId.startsWith('sc:') && String(a.id) === rawId)
    || (permLo && String(a.permalink || '').toLowerCase() === permLo)
    || (rawId && String(a.id) === rawId)
  );
  // Keep numeric SoundCloud ID whenever either existing or incoming has one
  const id = (rawId && !rawId.startsWith('sc:'))
    ? rawId
    : (existing && existing.id ? String(existing.id) : (rawId || (permLo ? 'sc:' + permLo : 'acc-' + Date.now())));
  const avatar = String(user.avatar || (existing && existing.avatar) || '').slice(0, 300);
  const hasSnap = localStorageSnapshot && typeof localStorageSnapshot === 'object';
  const rec = {
    id,
    username: cleanAccUsername(user.username || (existing && existing.username), perm || (existing && existing.permalink), id),
    permalink: perm || String((existing && existing.permalink) || '').slice(0, 80),
    avatar,
    cookies,
    localStorageSnapshot: hasSnap ? localStorageSnapshot : ((existing && existing.localStorageSnapshot) || {}),
    savedAt: Date.now(),
  };
  const next = list.filter(a => {
    if (String(a.id) === id) return false;
    if (rawId && String(a.id) === rawId) return false;
    if (permLo && String(a.permalink || '').toLowerCase() === permLo) return false;
    return true;
  });
  next.unshift(rec);
  const trimmed = next.slice(0, 20);
  await storeSavedAccounts(trimmed);
  return { ok: true, id, accounts: pubAccounts(trimmed) };
}
/* Prépare la session du compte choisi : 2 = valide, 1 = invérifiable (on tente), 0 = il faut se reconnecter.
   Un jeton mort est retiré avant de charger la page : avec lui, SoundCloud fermerait lui-même toute la session. */
async function reviveSession(tabId, storeId, target) {
  const read = async () => accTokenOf(await readSoundCloudCookies(storeId));
  const token = await read();
  const isTarget = w => /^sc:|^acc-/.test(String(target.id)) || String(w.user.id) === String(target.id);
  let who = await accWhoAmI(token, true);
  if (who.status === 0) return 1;
  if (who.status === 401) {
    // SoundCloud n'accepte le renouvellement que depuis sa propre page
    const rf = await sendAccTabMsg(tabId, { __cf: 'accRefresh' });
    if (rf && rf.ok) {
      // l'ancien jeton peut rester à côté du nouveau : on ne garde que le nouveau
      const all = (await getAllSoundCloudCookies(storeId)).filter(c => c.name === 'oauth_token' && c.value), nw = all.find(c => c.value !== token);
      if (nw) {
        const old = all.filter(c => c.value === token);
        // supprimer l'ancien par son nom emporte aussi le nouveau : on repose celui-ci
        if (old.length) { await Promise.all(old.map(c => removeOneCookie(c, storeId))); await setOneCookie(nw, storeId); }
        who = await accWhoAmI(nw.value, true);
      }
    }
    if (who.status === 0) return 1;
  }
  if (who.status === 200) {
    if (isTarget(who)) return 2;
    await clearSoundCloudCookies(storeId); // cookies d'un autre compte : on repart propre
    return 0;
  }
  // Jeton mort, mais la session SoundCloud peut encore reconnecter toute seule
  const dead = (await getAllSoundCloudCookies(storeId)).filter(c => c.name === 'oauth_token');
  await Promise.all(dead.map(c => removeOneCookie(c, storeId)));
  return 0;
}
async function reloadOtherScTabs(exceptId, storeId) {
  let tabs = [];
  try { tabs = await chrome.tabs.query({ url: 'https://soundcloud.com/*' }); } catch (e) {}
  for (const t of tabs) {
    if (t.id === exceptId || (storeId && t.cookieStoreId && t.cookieStoreId !== storeId)) continue;
    try { await chrome.tabs.reload(t.id); } catch (e) {}
  }
}

// Background post-login capture fallback (mirrors tabs.onUpdated so even if api('me')
// is slow/blocked right after sign-in, the new account's full cookies are still captured)
if (chrome.tabs && chrome.tabs.onUpdated) {
  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status !== 'complete' || !tab || typeof tab.url !== 'string') return;
    if (!tab.url.startsWith('https://soundcloud.com/')) return;
    if (/soundcloud\.com\/(?:signin|login|logout|signup|forgot|password)(?:[/?#]|$)/i.test(tab.url)) return;
    (async () => {
      const pend = await getAccPending();
      if (!pend) return;
      if (pend.tabId != null && pend.tabId !== tabId) return;
      for (const delay of [1600, 2600, 4200]) {
        await new Promise(r => setTimeout(r, delay));
        const still = await getAccPending();
        if (!still) return; // Already captured by core.js accSync
        const dom = await sendAccTabMsg(tabId, { __cf: 'accExtractDom' });
        const r = await saveCurrentAccount(dom && dom.ok ? dom.user : null, tab.cookieStoreId || undefined, (dom && dom.localStorageSnapshot) || {});
        if (r && r.ok) { await setAccPending(null); return; }
      }
    })().catch(() => {});
  });
}
/* @@ACC_MGR_END@@ */

/* @@GO_START@@ */
/* ---------- Go- : régies publicitaires refusées, uniquement pour les requêtes parties d'une page de SoundCloud ----------
   La règle est gardée par le navigateur : elle vaut dès l'ouverture de la page, sans rien réveiller. */
const AD_RULE = 7001, AD_HOSTS = ['doubleclick.net', 'googlesyndication.com', 'googleadservices.com', 'adservice.google.com', '2mdn.net', 'promoted.soundcloud.com', 'adswizz.com', 'exelator.com', 'adsafeprotected.com', 'moatads.com',
  'amazon-adsystem.com', 'rubiconproject.com', 'adnxs.com', 'criteo.com', 'criteo.net', 'pubmatic.com', 'openx.net', 'casalemedia.com', 'smartadserver.com', 'adsrvr.org', 'teads.tv', 'taboola.com', 'outbrain.com'];
async function setAdBlock(on) {
  const dnr = chrome.declarativeNetRequest; if (!dnr) return { ok: false };
  const cur = (await dnr.getDynamicRules()).find(r => r.id === AD_RULE), same = !!cur && AD_HOSTS.every(x => (cur.condition.requestDomains || []).includes(x));
  if (on ? same : !cur) return { ok: true, on };
  await dnr.updateDynamicRules({ removeRuleIds: [AD_RULE], addRules: on ? [{ id: AD_RULE, priority: 1, action: { type: 'block' }, condition: { requestDomains: AD_HOSTS, initiatorDomains: ['soundcloud.com'], resourceTypes: ['script', 'xmlhttprequest', 'image', 'media', 'sub_frame', 'stylesheet', 'font', 'ping', 'websocket', 'other'] } }] : [] });
  return { ok: true, on };
}
/* @@GO_END@@ */

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !msg.__cf) return;
  /* @@GO_START@@ */
  if (msg.__cf === 'adBlock') {
    setAdBlock(!!msg.on).then(sendResponse).catch(e => sendResponse({ ok: false, error: String(e && e.message || e) }));
    return true;
  }
  /* @@GO_END@@ */
  /* @@ACC_MGR_START@@ */
  if (msg.__cf === 'accList') {
    loadSavedAccounts().then(list => sendResponse({ ok: true, accounts: pubAccounts(list) })).catch(() => sendResponse({ ok: false, accounts: [] }));
    return true;
  }
  if (msg.__cf === 'accSave') {
    (async () => {
      const tab = await resolveAccTab(sender);
      const storeId = tab && tab.cookieStoreId ? tab.cookieStoreId : undefined;
      const r = await saveCurrentAccount(msg.user, storeId, msg.localStorageSnapshot);
      sendResponse(r);
    })().catch(e => sendResponse({ ok: false, error: String(e && e.message || e) }));
    return true;
  }
  if (msg.__cf === 'accRemove') {
    loadSavedAccounts().then(async list => {
      const next = list.filter(a => String(a.id) !== String(msg.id));
      await storeSavedAccounts(next);
      sendResponse({ ok: true, accounts: pubAccounts(next) });
    }).catch(() => sendResponse({ ok: false }));
    return true;
  }
  if (msg.__cf === 'accSwitch') {
    (async () => {
      const tab = await resolveAccTab(sender);
      const storeId = tab && tab.cookieStoreId ? tab.cookieStoreId : undefined;
      await setAccPending(null);
      const list = await loadSavedAccounts();
      const target = list.find(a => String(a.id) === String(msg.id));
      if (!target) { sendResponse({ ok: false, error: 'not_found' }); return; }

      // Le compte qu'on quitte est enregistré avec ses cookies du moment (SoundCloud les renouvelle souvent)
      try { await saveCurrentAccount(msg.currentUser || null, storeId, msg.localStorageSnapshot || {}); } catch (e) {}
      await clearSoundCloudCookies(storeId);
      await applySoundCloudCookies(extractTargetCookies(target), storeId);
      const ready = await reviveSession(tab && tab.id, storeId, target);
      // Session trop vieille : la page de connexion de SoundCloud prend le relais (mot de passe, code 2FA), sans limite de temps ni rechargement
      if (ready < 2) await setAccPending({ tabId: tab && tab.id != null ? tab.id : null, ts: Date.now(), name: target.permalink ? '@' + target.permalink : target.username || '' });
      sendResponse({ ok: true });
      if (tab && tab.id != null) {
        await applyTabStorage(tab.id, target.localStorageSnapshot || {}, true);
        const auth = /^https:\/\/secure\.soundcloud\.com|soundcloud\.com\/(?:logout|signin|signup|login|forgot|password)(?:[/?#]|$)/i.test(String(tab.url || ''));
        try {
          if (!ready) await chrome.tabs.update(tab.id, { url: 'https://soundcloud.com/signin' });
          else if (auth) await chrome.tabs.update(tab.id, { url: 'https://soundcloud.com/discover' });
          else await chrome.tabs.reload(tab.id);
        } catch (e) {}
      }
      await reloadOtherScTabs(tab && tab.id, storeId);
    })().catch(e => sendResponse({ ok: false, error: String(e && e.message || e) }));
    return true;
  }
  if (msg.__cf === 'accAddNew') {
    (async () => {
      const tab = await resolveAccTab(sender);
      const storeId = tab && tab.cookieStoreId ? tab.cookieStoreId : undefined;
      try { await saveCurrentAccount(msg.currentUser || null, storeId, msg.localStorageSnapshot || {}); } catch (e) {}
      await setAccPending({ tabId: tab && tab.id != null ? tab.id : null, ts: Date.now() });
      await clearSoundCloudCookies(storeId);
      if (tab && tab.id != null) {
        await applyTabStorage(tab.id, {}, true);
        try { await chrome.tabs.update(tab.id, { url: 'https://soundcloud.com/signin' }); } catch (e) {}
      }
      sendResponse({ ok: true });
    })().catch(e => sendResponse({ ok: false, error: String(e && e.message || e) }));
    return true;
  }
  if (msg.__cf === 'accSync') {
    (async () => {
      const tab = await resolveAccTab(sender);
      const storeId = tab && tab.cookieStoreId ? tab.cookieStoreId : undefined;
      const pend = await getAccPending();
      const list = await loadSavedAccounts();
      if (msg.user && (msg.user.id != null || msg.user.permalink)) {
        const uid = msg.user.id != null ? String(msg.user.id) : '';
        const permLo = String(msg.user.permalink || '').toLowerCase();
        const exists = list.some(a =>
          (uid && String(a.id) === uid)
          || (permLo && String(a.permalink || '').toLowerCase() === permLo)
        );
        if (pend) {
          const r = await saveCurrentAccount(msg.user, storeId, msg.localStorageSnapshot);
          if (r && r.ok) await setAccPending(null);
          sendResponse({ ok: !!(r && r.ok), added: !!(r && r.ok), accounts: (r && r.accounts) || pubAccounts(list) });
          return;
        }
        if (exists) {
          const r = await saveCurrentAccount(msg.user, storeId, msg.localStorageSnapshot);
          sendResponse({ ok: !!(r && r.ok), added: false, accounts: (r && r.accounts) || pubAccounts(list) });
          return;
        }
        sendResponse({ ok: true, added: false, accounts: pubAccounts(list) });
        return;
      }
      sendResponse({ ok: true, pendingAdd: !!pend, name: (pend && pend.name) || '', accounts: pubAccounts(list) });
    })().catch(e => sendResponse({ ok: false, error: String(e && e.message || e) }));
    return true;
  }
  /* @@ACC_MGR_END@@ */
  if (msg.__cf === 'pipGet') {
    ensurePipLoaded().then(st => sendResponse({ on: st.on, rect: st.rect }));
    return true;
  }
  if (msg.__cf === 'pipBounds') {
    ensurePipLoaded().then(() => {
      if (msg.rect && typeof msg.rect === 'object') {
        pipState.rect = Object.assign({}, pipState.rect, msg.rect);
        savePipState();
      }
      sendResponse({ ok: true });
    });
    return true;
  }
  if (msg.__cf === 'togglePip') {
    (async () => {
      await ensurePipLoaded();
      const want = !!msg.on;
      if (!want) {
        pipState.on = false;
        savePipState();
        const prev = pipTabId;
        pipTabId = null;
        if (prev != null) await unmountPipTab(prev);
        if (sender && sender.tab && sender.tab.id != null && sender.tab.id !== prev) await unmountPipTab(sender.tab.id);
        sendResponse({ ok: true, on: false });
        return;
      }
      const tab = (sender && sender.tab && isInjectableUrl(sender.tab.url)) ? sender.tab : await getActiveTab();
      if (!tab || !isInjectableUrl(tab.url)) {
        sendResponse({ ok: false, on: false, restricted: true });
        return;
      }
      pipState.on = true;
      savePipState();
      const ok = await mountPipTab(tab.id, tab.url);
      if (!ok) { pipState.on = false; savePipState(); }
      sendResponse({ ok, on: pipState.on });
    })();
    return true;
  }
  if (msg.__cf === 'lyrics') {
    searchAllLyrics(msg.req || {})
      .then(list => sendResponse({ ok: true, list }))
      .catch(e => sendResponse({ ok: false, error: String(e && e.message || e), list: [] }));
    return true;
  }
  if (msg.__cf === 'geniusPage') {
    fetchGeniusPage(msg.url)
      .then(text => sendResponse({ ok: !!text, text }))
      .catch(e => sendResponse({ ok: false, text: '', error: String(e && e.message || e) }));
    return true;
  }
  if (msg.__cf === 'bpm') {
    fetchTrackBpm(msg.req || {})
      .then(r => sendResponse(Object.assign({ ok: !!(r && r.bpm) }, r || { bpm: 0 })))
      .catch(e => sendResponse({ ok: false, bpm: 0, error: String(e && e.message || e) }));
    return true;
  }
  if (msg.__cf === 'translate') {
    translateLines(msg.req || {})
      .then(r => sendResponse(Object.assign({ ok: true }, r)))
      .catch(e => sendResponse({ ok: false, lines: [], error: String(e && e.message || e) }));
    return true;
  }
  if (msg.__cf === 'romanize') {
    romanizeLines(msg.req || {})
      .then(r => sendResponse(Object.assign({ ok: true }, r)))
      .catch(e => sendResponse({ ok: false, lines: [], error: String(e && e.message || e) }));
    return true;
  }
  if (msg.__cf === 'ytFind') {
    ytFind(msg.req || {})
      .then(r => sendResponse({ ok: r.list.length > 0, list: r.list, corr: r.corr }))
      .catch(e => sendResponse({ ok: false, list: [], error: String(e && e.message || e) }));
    return true;
  }
  if (msg.__cf === 'popupCmd') {
    relayToSoundCloud(msg.payload || {})
      .then(sendResponse)
      .catch(e => sendResponse({ ok: false, error: String(e && e.message || e) }));
    return true;
  }
  if (msg.__cf === 'focusSC') {
    (async () => {
      const tab = await findSoundCloudTab();
      if (tab) {
        await chrome.tabs.update(tab.id, { active: true });
        if (tab.windowId != null) await chrome.windows.update(tab.windowId, { focused: true });
        sendResponse({ ok: true });
      } else {
        await chrome.tabs.create({ url: (msg.url && String(msg.url).startsWith('https://soundcloud.com/')) ? msg.url : 'https://soundcloud.com/discover' });
        sendResponse({ ok: true, created: true });
      }
    })();
    return true;
  }
});
