/* ---------- Go- : un titre GO+ se lance comme les autres, avec le son d'une source gratuite ----------
   SoundCloud refuse de créer un lecteur pour un titre « SNIP » (il ouvre la page de paiement) ou « BLOCK » (bloqué dans ce pays).
   On lui fournit un lecteur de remplacement (même interface que le sien) : sa file, ses boutons,
   sa barre de lecture et son historique marchent donc sans rien savoir. Le flux GO+ n'est jamais touché.
   Ordre des sources : même titre gratuit sur SoundCloud, puis Audius, puis le lecteur officiel YouTube (son seul). */
const goForced = new Set(), goGood = new Map(), goLive = new Set();
/* versions refusées avec « Trouver une nouvelle alternative » : retenues titre par titre */
const goNo = load('cloudfm.altnon.v1', {});
function goReject(id, key) {
  const l = goNo[id] || []; if (!l.includes(key)) l.push(key);
  delete goNo[id]; goNo[id] = l.slice(-30);
  const k = Object.keys(goNo); if (k.length > 400) delete goNo[k[0]];
  if (goGood.has(id) && goGood.get(id).key === key) goGood.delete(id);
  goSaveNo();
}
const goSaveNo = () => store('cloudfm.altnon.v1', goNo);
/* ce titre GO+ a-t-il déjà une version de remplacement ? */
const goHasAlt = id => goGood.has(String(id)) || !!goNo[String(id)];
const altLabel = (id, snip) => (snip && goHasAlt(id) ? tr('findAltNew') : tr('findAlt'));
let goYt = null, goCtx = null, goFails = 0;
const goOn = s => goSnip(s) && ((S.goMinus && S.goAlt) || goForced.has(String(idOf(s))));
const goReleaseAudio = () => { if (goCtx && goCtx.state === 'running' && !goLive.size) goCtx.suspend().catch(() => {}); };

/* --- sources --- */
async function goAudius(orig) {
  try {
    const u = 'https://api.audius.co/v1/tracks/search?app_name=cloudFM&query=' + encodeURIComponent(`${orig.artist} ${orig.title}`.slice(0, 140));
    const r = await fetch(u, { credentials: 'omit', signal: AbortSignal.timeout ? AbortSignal.timeout(4500) : undefined });
    if (!r.ok) return [];
    const list = ((await r.json()).data || []).filter(t => t && t.is_streamable !== false && !t.is_stream_gated).map(t => ({
      id: 'audius:' + t.id, title: t.title, duration: t.duration * 1000, full_duration: t.duration * 1000, tag_list: t.tags || '', genre: t.genre || '',
      description: t.description || '', permalink: t.permalink || '', playback_count: t.play_count || 0, likes_count: t.favorite_count || 0,
      user: { username: (t.user && t.user.name) || '', permalink: (t.user && t.user.handle) || '' }, aid: t.id,
    }));
    return rankScAlternatives(orig, list, null).filter(x => !x.long && !x.loose).slice(0, 2).map(h_ => ({ kind: 'au', key: h_.cand.id, title: h_.cand.title, url: `https://api.audius.co/v1/tracks/${encodeURIComponent(h_.cand.aid)}/stream?app_name=cloudFM` }));
  } catch (e) { return []; }
}
const YT_MUST = ['remix', 'mashup', 'spedup', 'slowed', 'nightcore', '8d', 'instrumental', 'acapella', 'cover', 'live', 'acoustic', 'bassboosted', 'lofi', 'chopped', 'pitched'];
const YT_OTHER = /\b(?:vevo presents|performance|sessions?|unplugged|concert|tour|karaoke|reaction|tutorial|lesson|teaser|trailer|snippet|preview|extended|\d+\s*(?:hours?|h)|loop(?:ed)?|en vivo|ao vivo|en concert|medley|parody|dance practice|behind the scenes|making of)\b/i; // autre enregistrement que celui de l'album
function rankYt(orig, list) {
  const squash = s => normAltBase(s).replace(/[\s&]+/g, ''), full = orig.fullDur / 1000, out = [];
  const main = String(orig.artist || '').split(/\s*(?:,|&|\+|\bfeat\.?|\bft\.?|\bx\b|\bwith\b|;|\/)\s*/i)[0] || orig.artist;
  const names = [...new Set([squash(orig.artist), squash(main)])].filter(n => n.length > 1), want = squash(orig.core), guests = orig.feats.map(squash).filter(n => n.length > 2);
  if (!want) return out;
  for (const v of list || []) {
    if (!v || !v.id || !v.dur) continue;
    const mods = extractAltMods(v.title, false), title = squash(v.title), ch = squash(String(v.ch || '').replace(/\s*-\s*topic$/i, '').replace(/vevo$/i, ''));
    if ([...mods].some(m => !orig.mods.has(m)) || YT_MUST.some(m => orig.mods.has(m) && !mods.has(m))) continue;
    if (!title.includes(want) || (YT_OTHER.test(v.title) && !YT_OTHER.test(orig.title || ''))) continue;
    const ownCh = names.includes(ch), named = names.some(n => title.includes(n)), diff = full ? Math.abs(v.dur - full) : 0;
    const guest = guests.some(n => ch === n || title.includes(n)), cf = splitAltFeat(v.title).feats.map(squash);
    if (guests.length && cf.length && !cf.some(n => guests.includes(n) || names.includes(n))) continue; // même titre avec un autre invité
    if (diff > Math.max(75, full * 0.3) || (!ownCh && !named && !(guest && full && diff <= 8))) continue; // chez l'invité : la durée doit coller
    let pts = (ownCh ? 30 : 0) + (guest ? 15 : 0) + (diff <= 4 ? 30 : 0) - diff;
    if (/official\s*audio|- topic$/i.test(v.title + ' ' + v.ch)) pts += 8;
    if (v.ver) pts += 5;
    out.push({ pts, v, exact: diff <= 6 || (ownCh && diff <= 15) }); // même enregistrement à coup sûr
  }
  return out.sort((a, b) => b.pts - a.pts).slice(0, 5).map(x => ({ kind: 'yt', key: 'yt:' + x.v.id, vid: x.v.id, title: x.v.title, unsure: !x.exact }));
}
const goYouTube = async orig => rankYt(orig, (await ytAsk(`${orig.artist} ${orig.title}`.trim())).list);
async function* goCandidates(s) {
  const id = String(idOf(s)), ok = c => !(goNo[id] || []).includes(c.key), good = goGood.get(id);
  if (good && ok(good)) yield good;
  let orig, hits = [];
  try { ({ orig, hits } = await searchScAlternatives(s, null)); } catch (e) { orig = parseOrigAltMeta(s); }
  const list = hits.map(x => ({ kind: 'sc', key: 'sc:' + x.cand.id, raw: x.cand, title: x.cand.title, cut: x.cut || 0, unsure: !!x.unsure }));
  /* une version sûre a déjà été refusée : on ne descend jamais vers des versions approximatives, on refait le tour des sûres (voir none) */
  const sure = [], rest = [], add = l => { for (const c of l) (c.unsure ? rest : sure).push(c); return l.filter(c => !c.unsure && ok(c)); };
  yield* add(list).slice(0, 6);
  if (orig.nTitle) {
    const au = goAudius(orig), yt = goYouTube(orig);
    yield* add(await au);
    yield* add(await yt);
  }
  if (sure.every(ok)) yield* rest.filter(ok).slice(0, 6); // rien de sûr : versions proches, en dernier recours
}

/* --- un vrai titre SoundCloud gratuit : on emprunte son lecteur natif (EQ, radio et fondu compris) --- */
async function goSrcSc(vp, c) {
  let raw = c.raw;
  if (!raw.media || !Array.isArray(raw.media.transcodings) || !raw.media.transcodings.length) {
    const arr = await api('tracks', { ids: String(raw.id) }, 1);
    if (Array.isArray(arr) && arr[0]) raw = arr[0];
  }
  if (!isFreePlayableRaw(raw)) throw new Error('extrait');
  const alt = new X.Sound(raw, { parse: true });
  if (alt.player) alt.disposePlayer();
  if (!alt.createPlayer() || !alt.player) { alt.release(); throw new Error('lecteur refusé'); }
  const p = alt.player, subs = [];
  for (const l of alt.playerListeners || []) l.remove();
  alt.playerListeners = [];
  const on = (n, f) => subs.push(p.addEventListener(n, f));
  const src = {
    kind: 'sc', play: () => p.play(), pause: () => p.pause(), seek: ms => p.seek(ms), pos: () => p.getPosition(), dur: () => (c.cut ? vp.full() : p.getDuration()),
    active: () => p.isActuallyPlaying(), buffered: () => p.getCurrentBufferedTimeRange(), native: p,
    kill() { for (const l of subs) try { l.remove(); } catch (e) {} try { alt.disposePlayer(); } catch (e) {} try { alt.release(); } catch (e) {} },
  };
  on('play', () => vp.outside(true)); on('pause', () => vp.outside(false));
  const live = () => vp.setLoading(!!p.isLoading() && !p.isActuallyPlaying()); // l'évènement « fini de charger » n'arrive pas toujours : on lit l'état réel
  on('playStart', () => { vp.onStart(src); live(); }); on('time', () => { live(); vp.emit('time'); if (c.cut && p.getPosition() >= c.cut && vp.src === src) { vp.finish(); if (vp.ended) try { p.pause(); } catch (e) {} } }); on('seeked', () => vp.emit('seeked')); on('qualityChanged', () => vp.emit('qualityChanged'));
  on('buffering:start', () => { live(); setTimeout(() => { if (vp.src === src) live(); }, 300); }); on('buffering:end', () => vp.setLoading(false)); // « chargement » annoncé alors que le son sort : ignoré
  on('finish', () => vp.finish()); on('dead', () => vp.fail(src)); on('playerError', () => vp.fail(src));
  return src;
}
/* --- un fichier audio libre : notre propre balise <audio>, branchée sur le même moteur que SoundCloud --- */
function goSrcEl(vp, c) {
  if (!goCtx || goCtx.state === 'closed') goCtx = new AudioContext();
  const el = new Audio(); el.crossOrigin = 'anonymous'; el.preload = 'auto'; el.src = c.url;
  const node = goCtx.createMediaElementSource(el); node.connect(goCtx.destination);
  let dead = false;
  const src = {
    kind: 'au', play() { goCtx.resume().catch(() => {}); el.play().catch(e => { if (!dead && e && e.name !== 'AbortError') vp.fail(src); }); },
    pause: () => el.pause(), seek: ms => { el.currentTime = ms / 1000; }, pos: () => el.currentTime * 1000, dur: () => (isFinite(el.duration) && el.duration > 0 ? el.duration * 1000 : null),
    active: () => !el.paused && el.readyState > 2,
    buffered: () => { const b = el.buffered; return b.length ? { start: b.start(0) * 1000, end: b.end(b.length - 1) * 1000 } : { start: 0, end: 0 }; },
    kill() { dead = true; try { el.pause(); node.disconnect(); el.removeAttribute('src'); el.load(); } catch (e) {} },
  };
  const on = (n, f) => el.addEventListener(n, () => { if (!dead) f(); });
  on('playing', () => { vp.onStart(src); vp.setLoading(false); }); on('waiting', () => vp.setLoading(true));
  on('play', () => vp.outside(true)); on('pause', () => { if (!el.ended) vp.outside(false); });
  on('timeupdate', () => { if (src.active()) vp.setLoading(false); vp.emit('time'); }); on('seeked', () => vp.emit('seeked')); on('ended', () => vp.finish()); on('error', () => vp.fail(src));
  return src;
}
/* --- lecteur officiel YouTube, gardé invisible : on n'entend que le son (hors du moteur audio : ni radio ni égaliseur) ---
   Il reste dans la page, à une petite taille : YouTube choisit alors son image la plus légère, et le navigateur ne le met pas en veille. */
function goSrcYt(vp, c) {
  const fr = document.createElement('iframe'), chan = 'cf' + Math.random().toString(36).slice(2), YT = 'https://www.youtube-nocookie.com';
  fr.className = 'cloudfm-yt'; fr.tabIndex = -1; fr.setAttribute('aria-hidden', 'true');
  fr.style.cssText = 'all:initial;position:fixed;left:0;bottom:0;width:200px;height:200px;border:0;opacity:0;pointer-events:none;z-index:-1';
  fr.allow = 'autoplay; encrypted-media'; fr.referrerPolicy = 'strict-origin-when-cross-origin'; fr.title = 'YouTube';
  fr.src = `${YT}/embed/${encodeURIComponent(c.vid)}?enablejsapi=1&playsinline=1&rel=0&controls=0&disablekb=1&fs=0&iv_load_policy=3&autoplay=${vp.want ? 1 : 0}&start=${Math.floor(vp.startMs / 1000)}&origin=${encodeURIComponent(location.origin)}`;
  document.documentElement.append(fr);
  let state = -1, t = vp.startMs / 1000, at = 0, len = 0, dead = false, seen = false, begun = false, seekTo = null, stall = 0;
  const send = m => { try { fr.contentWindow.postMessage(JSON.stringify(Object.assign({ id: chan, channel: 'widget' }, m)), YT); } catch (e) {} };
  const cmd = (func, ...args) => send({ event: 'command', func, args });
  const now = () => (state === 1 ? Math.min(len || 1e9, t + (performance.now() - at) / 1000) : t);
  /* remplaçant de <audio> : le panneau (paroles, barre, vinyle) lit A.el sans se soucier de la source */
  const el = {
    cfYt: true, playbackRate: 1, defaultPlaybackRate: 1, volume: 1, seeking: false, error: null, readyState: 4, isConnected: true,
    get currentTime() { return now(); }, set currentTime(v) { src.seek(v * 1000); }, get duration() { return len || vp.full() / 1000; },
    get paused() { return !(state === 1 || state === 3); }, get ended() { return state === 0; },
    play() { src.play(); return Promise.resolve(); }, pause() { src.pause(); }, addEventListener() {}, removeEventListener() {},
  };
  const ui = () => { const p = state === 1; if (A.el === el && A.playing !== p) { A.playing = p; if (CF.onPlay) CF.onPlay(); } };
  const src = {
    kind: 'yt', el,
    play() { A.el = el; if (state === 0) cmd('seekTo', 0, true); cmd('playVideo'); },
    pause() { cmd('pauseVideo'); },
    seek(ms) { t = ms / 1000; at = performance.now(); seekTo = t; cmd('seekTo', t, true); setTimeout(() => { if (!dead) { vp.emit('seeked'); if (CF.onTime) CF.onTime(); } }, 60); },
    pos: () => now() * 1000, dur: () => (len ? len * 1000 : null), active: () => state === 1, buffered: () => ({ start: 0, end: now() * 1000 }),
    vol(v) { cmd(v > 0 ? 'unMute' : 'mute'); cmd('setVolume', Math.round(clamp(v, 0, 1) * 100)); },
    kill() {
      dead = true; clearInterval(hello); clearInterval(tick); clearTimeout(slow); clearTimeout(stall); window.removeEventListener('message', onMsg); fr.remove(); if (goYt === src) goYt = null;
      if (A.el === el) { state = 2; if (A.playing) { A.playing = false; if (CF.onPlay) CF.onPlay(); } }
    },
  };
  function onMsg(e) {
    if (dead || e.source !== fr.contentWindow || e.origin !== YT) return;
    let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; }
    if (!d) return;
    if (!seen) { seen = true; clearInterval(hello); for (const n of ['onError', 'onStateChange']) cmd('addEventListener', n); src.vol(getVol()); if (vp.want) src.play(); }
    if (d.event === 'onError') { vp.fail(src); return; }
    const inf = d.info && typeof d.info === 'object' ? d.info : null;
    if (inf && inf.duration > 0) len = inf.duration;
    if (inf && typeof inf.currentTime === 'number' && !(seekTo != null && Math.abs(inf.currentTime - seekTo) > 2.5)) { seekTo = null; t = inf.currentTime; at = performance.now(); }
    const ns = d.event === 'onStateChange' && typeof d.info === 'number' ? d.info : inf && typeof inf.playerState === 'number' ? inf.playerState : null;
    if (ns == null || ns === state) return;
    if (state === 1) t = now();
    state = ns; at = performance.now();
    clearTimeout(stall); if (ns === 3 && begun) stall = setTimeout(() => { if (!dead && state === 3 && vp.want) vp.fail(src); }, 9000); // chargement bloqué : source suivante, au même endroit
    if (ns === 1) {
      clearTimeout(slow); A.el = el;
      if (!vp.want && !begun) { src.pause(); return; }
      begun = true; vp.outside(true);
      if (xf || pendIn || fadeOutId) fadeReset(0.3);
      vp.onStart(src); vp.setLoading(false);
    } else if (ns === 3) vp.setLoading(true);
    else if (ns === 2 && begun) { vp.setLoading(false); vp.outside(false); }
    else if (ns === 0) { ui(); vp.finish(); return; }
    ui();
  }
  window.addEventListener('message', onMsg);
  const hello = setInterval(() => send({ event: 'listening' }), 250);
  const tick = setInterval(() => { if (state === 1) { vp.emit('time'); fadeTick(); if (A.el === el) { if (CF.onTime) CF.onTime(); if (ultraOn && CF.onUltraTick) CF.onUltraTick(); } } }, 250);
  const slow = setTimeout(() => { if (!begun && vp.want) vp.fail(src); }, 14000);
  for (const o of [...goLive]) if (o !== vp && o.src === goYt) o.drop();
  if (goYt) goYt.kill();
  goYt = src;
  return src;
}

/* --- le lecteur vu par SoundCloud --- */
class GoPlayer {
  constructor(s) { Object.assign(this, { s, id: String(idOf(s)), subs: new Map(), src: null, want: false, dead: false, ended: false, loading: false, startMs: 0, heard: 0, beat: 0, run: 0, busy: false, bad: new Set(), gen: null, peek: null }); }
  addEventListener(n, f) { let l = this.subs.get(n); if (!l) this.subs.set(n, l = new Set()); l.add(f); return { remove: () => l.delete(f) }; }
  emit(n, p) {
    if (this.dead) return;
    if (n === 'time') { const t = performance.now(); if (this.beat && t - this.beat < 2000 && this.isActuallyPlaying()) this.heard += t - this.beat; this.beat = t; }
    for (const f of [...(this.subs.get(n) || [])]) try { f(p); } catch (e) { console.warn('[cloudFM] Go-', n, e); }
  }
  setLoading(v) { if (this.loading === v) return; this.loading = v; this.emit(v ? 'buffering:start' : 'buffering:end'); }
  full() { return this.s.duration() || 0; }
  play() {
    if (this.dead) return;
    if (this.ended) { this.ended = false; this.startMs = 0; if (this.src) this.src.seek(0); }
    this.want = true; this.emit('play');
    setTimeout(() => { if (snd() === this.s) onTrack(); });
    if (this.src) this.src.play(); else { this.setLoading(true); this.open(); }
  }
  pause() {
    const was = this.want; this.want = false; this.beat = 0;
    if (this.src) this.src.pause();
    if (was) { this.setLoading(false); this.emit('pause'); }
  }
  /* lecture ou pause venue d'ailleurs (touche média, clic dans la vidéo) */
  outside(on) { if (this.dead || this.ended || this.want === on) return; this.want = on; this.emit(on ? 'play' : 'pause'); }
  seek(ms) { ms = Math.max(0, +ms || 0); this.ended = false; if (this.src) this.src.seek(ms); else { this.startMs = ms; this.emit('seeked'); } }
  finish() { if (this.ended || this.dead) return; this.ended = true; this.want = false; this.beat = 0; this.setLoading(false); this.emit('playEnd'); this.emit('finish'); }
  onStart(src) { if (this.src !== src && this.src) return; goFails = 0; this.asked = false; goGood.set(this.id, this.cand); if (goGood.size > 300) goGood.delete(goGood.keys().next().value); this.setLoading(false); this.emit('playStart'); setTimeout(() => { if (this.src === src && !this.loading && this.isActuallyPlaying()) this.emit('buffering:end'); }, 400); }
  next() { if (!this.gen) this.gen = goCandidates(this.s); const p = this.peek || this.gen.next(); this.peek = null; return p; }
  async open() {
    if (this.busy) return;
    this.busy = true; const run = this.run;
    try {
      while (!this.dead && run === this.run && !this.src) {
        const r = await this.next();
        if (this.dead || run !== this.run) return;
        if (r.done) { this.none(); return; }
        const c = r.value; if (this.bad.has(c.key)) continue;
        if (c.kind === 'yt' && !this.want) { this.peek = Promise.resolve(r); return; }
        try {
          const src = c.kind === 'sc' ? await goSrcSc(this, c) : c.kind === 'au' ? goSrcEl(this, c) : goSrcYt(this, c);
          if (this.dead || run !== this.run) { src.kill(); return; }
          this.cand = c; this.src = src; goLive.add(this);
          if (c.kind !== 'yt') { if (this.startMs) src.seek(this.startMs); if (this.want) src.play(); }
          if (this.want) toast(`Go- · ${{ sc: 'SoundCloud', au: 'Audius', yt: 'YouTube' }[c.kind]} · ${String(c.title || '').slice(0, 40)}`, 2600);
        } catch (e) { console.warn('[cloudFM] Go- source', c.key, e); this.bad.add(c.key); }
      }
    } finally { this.busy = false; }
  }
  /* byUser : « pas la bonne version », on reprend la suivante depuis le début */
  fail(src, byUser) {
    if (this.dead || this.src !== src) { if (src && this.src !== src) src.kill(); return; }
    if (this.cand) { this.bad.add(this.cand.key); if (goGood.get(this.id) === this.cand) goGood.delete(this.id); }
    this.asked = !!byUser; this.ended = false;
    this.startMs = byUser ? 0 : src.pos() || this.startMs; this.src = null; goLive.delete(this); src.kill();
    if (this.want) { this.setLoading(true); setTimeout(() => this.open()); }
  }
  none() {
    /* enchaînement automatique : SoundCloud dit « userInitiated: false », ou « seek » depuis playNext. La page en cadre ne dit rien du tout quand on clique. */
    const m = this.s._lastActionMetadata || {}, byUser = m.userInitiated === undefined ? !('seek' in m) : !!m.userInitiated, want = this.want;
    this.gen = null; this.bad.clear();
    if (goNo[this.id]) {
      /* tout a été refusé : on repart de la première version plutôt que de laisser le titre muet */
      delete goNo[this.id]; goSaveNo();
      if (want && this.asked) { this.asked = false; toast(tr('altNoMore'), 3200); setTimeout(() => this.open()); return; }
      if (want) { setTimeout(() => this.open()); return; }
    }
    this.pause();
    if (!want || snd() !== this.s) return;
    toast(tr('goNone'), 3200);
    if (!byUser && ++goFails < 6 && hasNextTrack()) X.pm.playNext({ userInitiated: false });
  }
  /* oublie la version en cours : la prochaine lecture en cherche une autre */
  restart() { this.drop(); this.startMs = 0; this.bad.clear(); }
  /* rend la source et repart de zéro au prochain clic */
  drop() { this.run++; this.startMs = this.getPosition(); const s = this.src; this.src = null; this.gen = null; this.peek = null; goLive.delete(this); if (s) s.kill(); goReleaseAudio(); }
  kill() { if (this.dead) return; this.drop(); this.emit('dead'); this.dead = true; }
  release() { this.kill(); this.subs.clear(); }
  pauseAfterFade(ms) { setTimeout(() => this.pause(), Math.min(+ms || 0, 3000)); }
  enablePreloading() { if (!this.src && !this.peek && !this.busy) { this.peek = this.next(); this.peek.catch(() => {}); } }
  disablePreloading() {}
  isDead() { return this.dead; }
  isEnded() { return this.ended; }
  isPlaying() { return this.want && !this.ended; }
  isActuallyPlaying() { return !!this.src && this.want && !!this.src.active(); }
  isLoading() { return this.loading; }
  getPosition() { return this.src ? this.src.pos() || 0 : this.startMs; }
  getDuration() { return (this.src && this.src.dur()) || this.full(); }
  getListenTime() { return this.heard; }
  getQuality() { return null; }
  getCurrentBufferedTimeRange() { return this.src ? this.src.buffered() : { start: 0, end: 0 }; }
  getMaxBufferLength() { return 0; }
  registerMediaSessionActionHandlers() {
    if (this.src && this.src.native) { this.src.native.registerMediaSessionActionHandlers(); return; }
    if (!navigator.mediaSession) return;
    for (const [n, f] of [['play', () => play()], ['pause', () => pause()]]) try { navigator.mediaSession.setActionHandler(n, f); } catch (e) {}
  }
  unregisterMediaSessionActionHandlers() {
    if (this.src && this.src.native) { this.src.native.unregisterMediaSessionActionHandlers(); return; }
    if (navigator.mediaSession) for (const n of ['play', 'pause']) try { navigator.mediaSession.setActionHandler(n, null); } catch (e) {}
  }
}

/* --- branchement --- */
const GO_EV = ['play', 'pause', 'playStart', 'playEnd', 'buffering:start', 'buffering:end', 'seeked', 'time', 'finish', 'qualityChanged'];
function hookGo() {
  if (!X.Sound || X.Sound.__cfGo) return;
  let P = X.Sound.prototype;
  while (P && !Object.prototype.hasOwnProperty.call(P, 'createPlayer')) P = Object.getPrototypeOf(P);
  if (!P || typeof P.isSnippetized !== 'function') return;
  X.Sound.__cfGo = true;
  const snip0 = P.isSnippetized, blk0 = P.isBlocked, make0 = P.createPlayer;
  P.isSnippetized = function () { return goOn(this) ? false : snip0.call(this); };
  if (typeof blk0 === 'function') P.isBlocked = function () { return goOn(this) ? false : blk0.call(this); }; // titre indisponible dans ce pays
  /* l'onde et la durée s'affichent en entier, pas en extrait de 30 s */
  const med0 = P.getMediaDuration;
  if (typeof med0 === 'function') P.getMediaDuration = function () { return !this.player && goOn(this) ? this.duration() : med0.call(this); };
  /* SoundCloud prépare le titre suivant avant de savoir s'il est GO+ : son lecteur ne donnerait que l'extrait de 30 s, on le remplace */
  const native = s => !!s.player && !(s.player instanceof GoPlayer);
  P.createPlayer = function () {
    if (native(this) && goOn(this) && !this.isPlaying()) this.disposePlayer();
    if (this.player || !goOn(this)) {
      const had = !!this.player, ok = make0.apply(this, arguments);
      if (!had && this.player && !this.get('policy') && typeof this.once === 'function') this.once('change:policy change:media', () => {
        if (!native(this) || !goOn(this) || this.isActuallyPlaying()) return;
        const asked = this.isPlaying(); this.disposePlayer();
        if (asked) this.play(this._lastActionMetadata); else if (this._preloadingCounter > 0) this.createPlayer();
      });
      return ok;
    }
    if (!this.isPlayable()) return false;
    const s = this, vp = s.player = new GoPlayer(s);
    s.playerListeners = GO_EV.map(type => vp.addEventListener(type, p => {
      const n = Object.assign({ type, sound: s, model: s }, p);
      s.trigger(type, n); if (X.bus) X.bus.trigger('audio:' + type, n);
    }));
    if (s._preloadingCounter > 0) vp.enablePreloading();
    return true;
  };
  goRefresh();
  for (const t of [0, 1500, 6000, 20000]) setTimeout(goPlus, t); // formule du compte : connue dès le départ (la page de titre en dépend), puis revérifiée une fois le compte chargé
}
function goRefresh() {
  let all = []; try { all = X.Sound.instances.filter(goLock); } catch (e) {}
  for (const s of all) try {
    if (!goOn(s) && s.player instanceof GoPlayer) s.disposePlayer();
    const p = s.isInteractive() && !s.isSnippetized();
    if (p !== s._playable) { s._playable = p; s.trigger('change:playable', p); }
  } catch (e) {}
}
/* les sources des titres quittés sont rendues (sauf celle qui finit son fondu) */
function goSweep() {
  for (const vp of [...goLive]) if (vp.s !== snd() && !(xf && xf.soundA === vp.s)) vp.drop();
}
/* --- « Trouver une alternative » sur un titre GO+ --- */
/* titre GO+ : on garde le titre à l'écran et on change seulement la source du son */
async function goAlternative(s, isCur) {
  const id = String(idOf(s)), vp = s.player instanceof GoPlayer ? s.player : null, used = (vp && vp.src && vp.cand) || goGood.get(id);
  goForced.add(id); goRefresh();
  if (used) { goReject(id, used.key); toast(tr('altSearching'), 1800); }
  if (isCur) {
    if (vp && vp.src) { vp.want = true; vp.fail(vp.src, true); } else { if (vp && used) vp.restart(); play(); }
    return true;
  }
  if (vp) vp.restart();
  if (!used) return true;
  const first = () => goCandidates(s).next().catch(() => null); // pas en lecture : on annonce la prochaine version
  let r = await first();
  if ((!r || r.done) && goNo[id]) { delete goNo[id]; goSaveNo(); r = await first(); if (r && !r.done) { toast(tr('altNoMore'), 3200); return true; } } // plus rien de neuf : retour à la première
  toast(r && !r.done ? `${tr('altSwapped')} · ${String(r.value.title || '').slice(0, 32)}` : tr('altNotFound'), 3000);
  return true;
}
const goVol = v => { if (goYt) goYt.vol(v); };
/* compte Go+ : le réglage ne parle plus que des titres bloqués dans le pays */
const goTexts = () => { if (typeof applyGoTexts === 'function') applyGoTexts(); };
CF.onGoMinusPref = () => { goFails = 0; goRefresh(); adSync(); dlRefresh(); setTimeout(frameRefresh, 500); };
/* Go- allumé ou coupé : la page du cadre relit ses données */
function frameRefresh() {
  for (const f of document.querySelectorAll('iframe[src*="/n/"]')) try { if (/^\/n\//.test(f.contentWindow.location.pathname)) f.contentWindow.postMessage({ kind: 'refresh' }, location.origin); } catch (e) {}
}
