/* ---------- Recherche intelligente ----------
   La page de recherche reste celle de SoundCloud : mêmes lignes, mêmes menus, même lecture. On se place juste avant l'arrivée
   de ses résultats. S'ils correspondent bien à ce qui est tapé, on remonte seulement le meilleur en tête (rien ne sort de SoundCloud).
   Sinon, on demande à YouTube ce que la personne voulait dire, puis on relance la recherche SoundCloud avec le vrai artiste et le vrai titre. */
const SQ = { hooked: false, plans: new Map(), shown: new Map(), raw: new Set(), col: null };
const SQ_SOFT = new Set('the a an of by feat ft and in on to de la le les el official audio video lyrics lyric song music hq hd full prod'.split(' '));
const SQ_JUNK = /\s*[\(\[【][^\)\]】]*(?:official|offici[ae]l|lyric|paroles|letra|video|vídeo|vidéo|audio|visuali[sz]er|remaster|explicit|clip|hd|hq|4k|m\/?v|prod\.?|feat\.?|ft\.?|with |wshh)[^\)\]】]*[\)\]】]/gi;
const sqTok = s => normAltBase(s).replace(/&/g, ' ').split(' ').filter(Boolean);
const sqGlue = s => sqTok(s).join('');
/* ressemblance de deux mots ou phrases, de 0 à 1 (nombre de lettres à changer) */
function sqLev(a, b) {
  if (a === b) return 1;
  const n = a.length, m = b.length; if (!n || !m) return 0;
  let p = new Uint16Array(m + 1), q = new Uint16Array(m + 1);
  for (let j = 0; j <= m; j++) p[j] = j;
  for (let i = 1; i <= n; i++) {
    q[0] = i;
    for (let j = 1; j <= m; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    [p, q] = [q, p];
  }
  return 1 - p[m] / Math.max(n, m);
}
/* part des mots de `want` retrouvés dans `have` ; `strict` : sans faute de frappe */
function sqCover(want, have, strict) {
  if (!want.length) return 0;
  const set = new Set(have), glued = have.join(''); let sum = 0, tot = 0;
  for (const w of want) {
    const k = SQ_SOFT.has(w) ? 0.25 : Math.min(8, w.length) / 4 + 0.5; tot += k;
    let best = set.has(w) ? 1 : w.length >= 4 && glued.includes(w) ? 0.97 : 0;
    if (!best && w.length >= 3) for (const h_ of have) {
      if (h_.length >= 3 && (h_.startsWith(w) || w.startsWith(h_))) best = Math.max(best, Math.min(h_.length, w.length) / Math.max(h_.length, w.length) > 0.6 ? 0.95 : 0.6);
      else if (!strict) { const s = sqLev(w, h_); if (s >= 0.6) best = Math.max(best, s); }
    }
    sum += k * best;
  }
  return sum / tot;
}
const sqUser = t => (t.user && t.user.username) || '', sqPub = t => (t.publisher_metadata && t.publisher_metadata.artist) || '';
/* note d'un titre pour une recherche donnée : mots retrouvés, titre sans rien en trop, écoutes, compte officiel */
function sqNote(qTok, qMods, t) {
  const all = [...sqTok(t.title), ...sqTok(sqUser(t)), ...sqTok(sqPub(t))], who = new Set([...sqTok(sqUser(t)), ...sqTok(sqPub(t))]);
  const own = sqTok(t.title).filter(w => !who.has(w)), strict = sqCover(qTok, all, true);
  const extra = [...extractAltMods(t.title, false)].filter(m => !qMods.has(m)).length > 0;
  const rev = own.length ? sqCover(own, qTok) : 1, pop = Math.min(1, Math.log10((+t.playback_count || 0) + 10) / 8);
  const real = !!(t.user && (t.user.verified || (t.user.badges && t.user.badges.verified)));
  return { t, strict, rev, extra, plays: +t.playback_count || 0, v: sqCover(qTok, all) * 0.55 + rev * 0.2 + pop * 0.2 + (real ? 0.06 : 0) - (extra ? 0.25 : 0) };
}
function sqJudge(q, list) {
  const qTok = sqTok(q), qMods = extractAltMods(q, false), g = sqGlue(q);
  const notes = (list || []).filter(t => t && t.kind === 'track' && t.title).map(t => sqNote(qTok, qMods, t)).sort((a, b) => b.v - a.v);
  const best = notes[0] || null, who = (list || []).find(t => t && t.kind === 'user' && (sqGlue(t.username) === g || sqGlue(t.full_name) === g) && (t.followers_count || 0) >= 200);
  const exact = !!best && best.strict >= 0.97 && !best.extra;
  return { best, who, exact, sure: !!who || (exact && (best.plays >= 3000 || (best.rev >= 0.8 && qTok.length >= 4))) };
}
/* le meilleur titre passe en tête, le reste garde l'ordre de SoundCloud */
function sqLift(r, j) {
  const l = r.collection || [], b = j && j.best; if (!b || j.who || l[0] === b.t) return r;
  const first = l[0]; if (first && first.kind === 'track' && sqNote(sqTok(j.q || ''), extractAltMods(j.q || '', false), first).v >= b.v - 0.03) return r;
  return Object.assign({}, r, { collection: [b.t, ...l.filter(x => x !== b.t)] });
}
function sqYtSong(v) {
  let t = String(v.title || '').replace(SQ_JUNK, ' ').replace(/\s*[|｜•].*$/, '').replace(/\s+/g, ' ').trim();
  const ch = String(v.ch || '').replace(/\s*-\s*topic$/i, '').replace(/\s*vevo$/i, '').replace(/([a-z])([A-Z])/g, '$1 $2').trim(), topic = /-\s*topic$/i.test(v.ch || '');
  const quoted = /^(.{2,60}?)\s*["“«'‘]\s*(.{2,80}?)\s*["”»'’](?:\s|$)/.exec(t);
  let artist = '', title = t;
  const pair = splitAltCandidates(t)[0];
  if (pair) [artist, title] = pair; else if (quoted) [artist, title] = [quoted[1], quoted[2]]; else if (v.ver || topic) artist = ch;
  title = title.replace(/\s+(?:feat\.?|ft\.?|featuring)\s.*$/i, '').replace(/^["“«]|["”»]$/g, '').replace(/\s+(?:official|lyrics?|audio|video|music video|hd|hq|4k)\s*$/gi, '').trim();
  if (artist && sameAltArtist(title, ch) && !sameAltArtist(artist, ch)) [artist, title] = [title, artist]; // « Titre - Artiste »
  return title ? { artist: artist.trim(), title } : null;
}
/* résultats YouTube, avec la correction que YouTube propose lui-même */
function ytAsk(q, ms = 9000) {
  return new Promise(ok => {
    const id = ++lyrSeq, to = setTimeout(() => { lyrWait.delete(id); ok({ list: [], corr: '' }); }, ms);
    lyrWait.set(id, d => { clearTimeout(to); ok({ list: (d && d.list) || [], corr: (d && d.corr) || '' }); });
    window.postMessage({ __cfBridge: 'main->iso', kind: 'ytFind', id, req: { q } }, location.origin);
  });
}
/* que voulait-on dire ? → { q, artist, title } ou null */
async function sqPlan(q, loose) {
  if (SQ.plans.has(q)) return SQ.plans.get(q);
  const { list, corr } = await ytAsk(q, 4500), g = sqGlue(q), qTok = sqTok(q), mods = extractAltMods(q, false);
  let best = null;
  list.slice(0, 8).forEach((v, i) => {
    if (v.dur > 1500 || [...extractAltMods(v.title, false)].some(m => !mods.has(m))) return;
    const o = sqYtSong(v); if (!o) return;
    const a = sqGlue(o.artist), t = sqGlue(o.title); if (!t) return;
    const song = Math.max(a ? sqLev(g, a + t) : 0, a ? sqLev(g, t + a) : 0, sqLev(g, t), sqCover(qTok, sqTok(`${o.artist} ${o.title}`)) * 0.95 * (0.6 + 0.4 * sqCover(sqTok(o.title), qTok)));
    const who = a ? sqLev(g, a) : 0, s = Math.max(song, who) - i * 0.015 + (v.ver ? 0.03 : 0);
    if (!best || s > best.s) best = { s, artist: o.artist, title: who > song ? '' : o.title };
  });
  let plan = null;
  if (best && best.s >= (loose ? 0.4 : 0.52)) plan = { artist: best.artist, title: best.title, q: `${best.artist} ${best.title}`.trim() };
  else if (corr && sqLev(sqGlue(corr), g) >= 0.6) plan = { artist: '', title: '', q: corr };
  if (plan) plan.typo = !!corr;
  if (list.length) { SQ.plans.set(q, plan); if (SQ.plans.size > 60) SQ.plans.delete(SQ.plans.keys().next().value); }
  return plan;
}
async function sqRun(url, q, cat) {
  const first = await api(url, null, 1);
  if (SQ.raw.has(q)) return first;
  const again = async t => { const u = new URL(url); u.searchParams.set('q', t); u.searchParams.delete('query_urn'); return api(u.href, null, 1); };
  const some = r => !!(r && Array.isArray(r.collection) && r.collection.length);
  if (cat && cat !== 'sounds') {
    /* personnes, albums, playlists : on n'aide que si SoundCloud n'a rien trouvé */
    if (some(first)) return first;
    const p = await sqPlan(q, true), r = p && await again(cat === 'people' ? p.artist || p.q : p.q);
    if (!some(r)) return first;
    SQ.shown.set(q, cat === 'people' ? p.artist || p.q : p.q);
    return r;
  }
  const j = Object.assign(sqJudge(q, first.collection), { q });
  if (j.sure) return sqLift(first, j);
  const p = await sqPlan(q, !some(first));
  if (!p || (j.exact && !p.typo)) return j.exact ? sqLift(first, j) : first;
  if (sqGlue(p.q) === sqGlue(q)) return sqLift(first, j);
  const r = await again(p.q); if (!some(r)) return first;
  const k = Object.assign(sqJudge(p.q, r.collection), { q: p.q });
  if (some(first) && !k.who && !(k.best && k.best.v > (j.best ? j.best.v : 0))) return first;
  SQ.shown.set(q, p.q);
  return sqLift(r, k);
}
/* la collection de SoundCloud demande ses résultats : on lui remet les nôtres, par son propre circuit */
function sqFetch(col, fetch0, args) {
  const p = (col.options && col.options.params) || {}, q = String(p.q || '').trim();
  const ready = col.cfReady; col.cfReady = null;
  if (!S.smartSearch || q.length < 3 || col.next_href !== null || col.isPopulated() || /^https?:/i.test(q)) return fetch0.apply(col, args);
  SQ.col = col;
  if (col.cfWait) { const o = args[0]; if (o && o.success) col.cfWait.done(o.success); return col.cfWait; }
  const d = X.$.Deferred(); col.cfWait = d.promise();
  const go = res => {
    col.cfWait = null;
    if (res) col.sync = (m, c, o) => {
      delete col.sync;
      const z = X.$.Deferred();
      setTimeout(() => { try { o.success(res, 'success', { status: 200 }); } catch (e) { console.warn('[cloudFM] recherche', e); } z.resolve(res, 'success', { status: 200 }); });
      return z.promise();
    };
    try { fetch0.apply(col, args).then(d.resolve, d.reject); } catch (e) { d.reject(e); }
    paintSearch();
  };
  if (ready) go(ready); else sqRun(col.url(), q, col.options.category || '').then(go, () => go(null));
  return col.cfWait;
}
function hookSearch() {
  if (SQ.hooked || !X.R) return;
  for (const id in X.R.c) {
    let e; try { e = X.R.c[id].exports; } catch (x) { continue; }
    for (const v of [e, e && e.default]) {
      let P = typeof v === 'function' && v.prototype;
      if (!P || typeof P.fetch !== 'function' || typeof P.fetchUntilResults !== 'function' || typeof P.bulkFetch !== 'function') continue;
      while (P && !Object.prototype.hasOwnProperty.call(P, 'fetch')) P = Object.getPrototypeOf(P); // la classe de base, commune à toutes les listes
      if (!P) continue;
      const fetch0 = P.fetch;
      P.fetch = function () {
        return typeof this.getCurrentQueryUrn === 'function' && typeof this.getTotalPremiumResults === 'function' ? sqFetch(this, fetch0, arguments) : fetch0.apply(this, arguments);
      };
      SQ.hooked = true; sqCatchUp(0);
      return;
    }
  }
}
function sqView() {
  const L = ensureRouter() && X.router.currentLayout, views = L && L.views ? Object.values(L.views) : [];
  for (let i = 0; i < views.length && i < 80; i++) {
    const v = views[i]; if (!v) continue;
    if (v.collection && typeof v.collection.getCurrentQueryUrn === 'function' && v._listElement !== undefined) return v;
    if (Array.isArray(v.subviews)) views.push(...v.subviews);
  }
  return null;
}
/* page de recherche ouverte directement : SoundCloud a demandé ses résultats avant nous, on corrige la liste déjà là */
function sqCatchUp(n) {
  if (!S.smartSearch || !/^\/search/.test(location.pathname)) return;
  const v = sqView(), c = v && v.collection;
  if (!c) { if (n < 60) setTimeout(() => sqCatchUp(n + 1), 80); return; }
  const q = String((c.options.params || {}).q || '').trim(); if (c.cfWait || SQ.col === c || q.length < 3) return;
  SQ.col = c;
  const box = document.querySelector('.search__listWrapper'), next = c.next_href; if (box) box.classList.add('cf-sq-w');
  c.next_href = null; const url = c.url(); c.next_href = next;
  const end = () => { if (box) box.classList.remove('cf-sq-w'); paintSearch(); };
  sqRun(url, q, c.options.category || '').then(async r => {
    for (let i = 0; i < 50 && !c.isPopulated(); i++) await new Promise(k => setTimeout(k, 60));
    const was = c.at(0), top = r && r.collection && r.collection[0], old = was && was.get && was.get('origin');
    if (!top || (!SQ.shown.has(q) && old && old.id === top.id)) return end();
    if (!v.disposed) { c.empty(); c.cfReady = r; v.rerender(); } // comme un premier chargement
    setTimeout(end, 60);
  }).catch(end);
}
/* « Résultats pour … · Chercher plutôt … », dans le style de la page */
function paintSearch() {
  const box = /^\/search/.test(location.pathname) && document.querySelector('.search__listWrapper');
  if (!box) return;
  const q = (new URLSearchParams(location.search).get('q') || '').trim(), to = S.smartSearch && !SQ.raw.has(q) ? SQ.shown.get(q) : '', key = to ? `${S.lang}|${q}|${to}` : '';
  const old = box.querySelector(':scope > .cf-sq');
  if (old ? old.dataset.k === key : !key) return;
  if (old) old.remove();
  if (!key) return;
  const el = h('div', 'cf-sq sc-type-h3 sc-text-h4 sc-type-light sc-text-secondary'), a = h('b', 'sc-text-primary', to), b = h('a', 'sc-link-light sc-link-secondary', q);
  el.dataset.k = key; b.href = '#';
  b.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation(); SQ.raw.add(q); el.remove();
    const v = sqView(), c = v && v.collection; if (!c) return;
    try { c.empty(); v.rerender(); } catch (x) { console.warn('[cloudFM] recherche', x); }
  });
  const one = h('span'), two = h('span'); one.append(tr('srchFor') + ' ', a); two.append(tr('srchInstead') + ' ', b);
  el.append(one, two); box.prepend(el);
}
