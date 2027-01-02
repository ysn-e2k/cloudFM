/* ---------- réglages ---------- */
const DEF = {
  speed: 3.8, bass: 1.8, treble: 1.0, comp: 80, voice: 86, reverb: 0, reverbSize: 0, muffle: 0, deep: true,
  lowmid: -0.4, mid: 0.3, presence: 0.0, air: 6.0, deess: 45, agc: 55, width: 100, ceiling: -1.0
};
const PREF_DEF = {
  mode: 'original', pro: true, tab: 'f', open: false, side: 'right', vside: 'bottom', panelW: 0, panelH: 0, lang: 'en', langPref: 'auto', theme: 'auto', rPreset: 'Radio FM',
  reduceMotion: false, noSpin: false, smoothLyrics: true, showLevel: true, showGR: true,
  lowOpacity: false, idleOpacity: 30, noScratch: false, fade: false, fadeSec: 3.0, autoTrim: false, aiSkip: false, /* @@GO_START@@ */goMinus: false, goAlt: true, goAds: true, goDl: true,/* @@GO_END@@ */
  knobs: true, mouseScroll: true, showBpm: false, showFriends: true, smartSearch: true,
  ultraLyrics: false, ultraLyricsSide: 'right',
  lessOftenPreset: '30', lessOftenDays: 30
};
const KEY = 'cloudfm.reglages.v1', LEGACY_KEY = 'radiopro.reglages.v1';
const S = Object.assign({}, DEF, PREF_DEF);
const load = (k, d, fb) => {
  try {
    let raw = localStorage.getItem(k);
    if (raw == null && fb) raw = localStorage.getItem(fb);
    const v = raw == null ? null : JSON.parse(raw);
    return v == null ? d : v;
  } catch (e) { return d; }
};
const store = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('[cloudFM] stockage', e); } };
{
  const old = load(KEY, {}, LEGACY_KEY);
  Object.assign(S, old);
  /* anciens réglages : une langue que SoundCloud ne propose pas a forcément été choisie à la main, on la garde */
  if (old.langPref === undefined && ['ar', 'zh', 'ja', 'hi', 'ru', 'tr', 'ko', 'th'].includes(old.lang)) S.langPref = old.lang;
}
S.speed = clamp(+S.speed || 0, -15, 15);
S.reverb = clamp(+S.reverb || 0, 0, 100);
S.reverbSize = clamp(isFinite(+S.reverbSize) ? +S.reverbSize : DEF.reverbSize, 0, 100);
S.muffle = clamp(+S.muffle || 0, 0, 100);
S.idleOpacity = clamp(isFinite(+S.idleOpacity) ? +S.idleOpacity : 30, 0, 90);
S.fadeSec = clamp(isFinite(+S.fadeSec) ? +S.fadeSec : 3.0, 0.5, 12);
S.side = S.side === 'left' ? 'left' : 'right';
S.vside = S.vside === 'top' ? 'top' : 'bottom';
S.panelW = S.panelW ? clamp(Math.round(+S.panelW) || 0, 320, 540) : 0;
S.panelH = S.panelH ? clamp(Math.round(+S.panelH) || 0, 300, 1600) : 0;
S.ultraLyricsSide = S.ultraLyricsSide === 'left' ? 'left' : 'right';
S.lessOftenDays = clamp(Math.round(+S.lessOftenDays) || 30, 1, 3650);
if (typeof S.lessOftenPreset !== 'string') S.lessOftenPreset = String(S.lessOftenDays);
/* langue : celle de la page SoundCloud, sauf choix fait à la main ; inconnue chez nous, c'est l'anglais */
function resolveLang() {
  const page = String(document.documentElement.lang || '').toLowerCase().split(/[-_]/)[0];
  S.lang = CF_I18N[S.langPref] ? S.langPref : CF_I18N[page] ? page : 'en';
  if (!CF_I18N[S.langPref]) S.langPref = 'auto';
}
resolveLang();
const CUSTOM_THEMES = ['y2k', 'fleur', 'win95', 'cyber', 'matrix', 'glass', 'holo', 'persona5', 'lace'];
const ALL_THEME_CLS = ['light', ...CUSTOM_THEMES];
const setThemeCls = (el, th) => { if (!el) return; for (const c of ALL_THEME_CLS) el.classList.toggle(c, th === c); };
const TH_PAL = {
  dark:     { eq: '#ff5500', eqA: 'rgba(255,85,0,.30)', eqB: 'rgba(255,85,0,.02)', grid: 'rgba(255,255,255,.07)', g2: 'rgba(255,255,255,.06)', tgt: 'rgba(255,255,255,.55)', cw0: '#2a2a2a', cwOn: '#ff5500', cwOff: '#404040', gr: '#ff5500', grL: '#ff3b30', grBg: 'rgba(255,255,255,.08)', vu: [[240, 52, 48], [255, 85, 0], [255, 110, 26], [235, 138, 60]], vuA: 0.11, ubg: '#121212' },
  light:    { eq: '#ff5500', eqA: 'rgba(255,116,38,.30)', eqB: 'rgba(255,116,38,.02)', grid: 'rgba(0,0,0,.09)', g2: 'rgba(0,0,0,.08)', tgt: 'rgba(0,0,0,.45)', cw0: '#e2e2e2', cwOn: '#ff5500', cwOff: '#cccccc', gr: '#ff5500', grL: '#ff3b30', grBg: 'rgba(0,0,0,.10)', vu: [[240, 52, 48], [255, 86, 26], [255, 118, 36], [235, 144, 68]], vuA: 0.11, ubg: '#ffffff' },
  y2k:      { eq: '#e2ff72', eqA: 'rgba(210,255,95,.38)', eqB: 'rgba(210,255,95,.03)', grid: 'rgba(215,255,140,.16)', g2: 'rgba(215,255,140,.14)', tgt: 'rgba(255,255,255,.72)', cw0: '#234a11', cwOn: '#d8ff66', cwOff: '#2c5a17', gr: '#c8ff52', grL: '#ff2e93', grBg: 'rgba(185,255,120,.14)', vu: [[255, 46, 147], [255, 224, 72], [204, 255, 74], [116, 232, 62]], vuA: 0.15, ubg: '#cfd7cc' },
  fleur:    { eq: '#d5e858', eqA: 'rgba(213,232,88,.34)', eqB: 'rgba(213,232,88,.03)', grid: 'rgba(244,239,230,.12)', g2: 'rgba(244,239,230,.10)', tgt: 'rgba(242,158,192,.82)', cw0: '#2b3228', cwOn: '#d5e858', cwOff: '#3f473b', gr: '#d5e858', grL: '#f29ec0', grBg: 'rgba(244,239,230,.12)', vu: [[242, 158, 192], [213, 232, 88], [142, 197, 230], [162, 216, 136]], vuA: 0.16, ubg: '#f4efe6' },
  win95:    { eq: '#8cc4ff', eqA: 'rgba(110,180,255,0)', eqB: 'rgba(110,180,255,0)', eqLinear: true, eqDash: true, grid: 'rgba(140,196,255,.22)', g2: 'rgba(140,196,255,.16)', tgt: 'rgba(255,255,255,.78)', cw0: '#102454', cwOn: '#8cc4ff', cwOff: '#1c3a7a', gr: '#7cb8ff', grL: '#ff4848', grBg: 'rgba(140,196,255,.16)', vu: [[255, 64, 64], [255, 212, 64], [88, 180, 255], [64, 224, 140]], vuA: 0.16, ubg: '#c0c0c0' },
  cyber:    { eq: '#ff4818', eqA: 'rgba(255,62,16,.38)', eqB: 'rgba(255,62,16,.03)', grid: 'rgba(155,172,255,.16)', g2: 'rgba(155,172,255,.12)', tgt: 'rgba(128,148,255,.88)', cw0: '#1a1d26', cwOn: '#ff4818', cwOff: '#2e3446', gr: '#ff4818', grL: '#6e82ff', grBg: 'rgba(155,172,255,.16)', vu: [[255, 42, 14], [255, 102, 28], [255, 152, 54], [110, 130, 255]], vuA: 0.16, ubg: '#9ea5b4' },
  matrix:   { eq: '#34ff6e', eqA: 'rgba(42,255,102,.42)', eqB: 'rgba(18,120,42,.04)', grid: 'rgba(52,255,110,.20)', g2: 'rgba(52,255,110,.14)', tgt: 'rgba(228,116,44,.90)', cw0: '#08120a', cwOn: '#34ff6e', cwOff: '#1c2b1c', gr: '#34ff6e', grL: '#e86824', grBg: 'rgba(52,255,110,.15)', vu: [[232, 92, 32], [228, 184, 58], [62, 255, 118], [22, 188, 72]], vuA: 0.16, ubg: '#000000' },
  glass:    { eq: '#3898ff', eqA: 'rgba(56,152,255,.26)', eqB: 'rgba(56,152,255,.02)', grid: 'rgba(255,255,255,.11)', g2: 'rgba(255,255,255,.08)', tgt: 'rgba(255,255,255,.78)', cw0: 'rgba(255,255,255,.14)', cwOn: '#3898ff', cwOff: 'rgba(255,255,255,.26)', gr: '#3898ff', grL: '#ff453a', grBg: 'rgba(255,255,255,.12)', vu: [[255, 69, 58], [255, 159, 10], [52, 199, 89], [56, 152, 255]], vuA: 0.14, ubg: '#101216' },
  holo:     { eq: '#9ae6ff', eqA: 'rgba(105,200,255,.32)', eqB: 'rgba(105,200,255,.02)', grid: 'rgba(110,205,255,.22)', g2: 'rgba(110,205,255,.14)', tgt: 'rgba(230,248,255,.90)', cw0: '#071424', cwOn: '#8be2ff', cwOff: '#12304d', gr: '#8be2ff', grL: '#ffffff', grBg: 'rgba(110,205,255,.16)', vu: [[235, 250, 255], [148, 228, 255], [96, 196, 255], [52, 144, 215]], vuA: 0.16, ubg: '#04080f' },
  lace:     { eq: '#ff9cc0', eqA: 'rgba(255,156,192,.46)', eqB: 'rgba(255,156,192,.05)', grid: 'rgba(255,220,232,.16)', g2: 'rgba(255,220,232,.12)', tgt: 'rgba(255,241,216,.9)', cw0: '#3b2127', cwOn: '#ff9cc0', cwOff: '#7a4b57', gr: '#ff9cc0', grL: '#fff1d8', grBg: 'rgba(255,220,232,.16)', vu: [[214, 69, 127], [255, 143, 182], [255, 183, 208], [255, 220, 232]], vuA: 0.16, ubg: '#ffeaf2' },
  persona5: { eq: '#ff1226', eqA: 'rgba(230,0,18,.62)', eqB: 'rgba(230,0,18,.10)', grid: 'rgba(255,255,255,.16)', g2: 'rgba(255,255,255,.10)', tgt: '#ffffff', cw0: '#1a1a1a', cwOn: '#e60012', cwOff: '#5a5a5a', gr: '#e60012', grL: '#ffffff', grBg: 'rgba(255,255,255,.16)', vu: [[0, 225, 255], [255, 255, 255], [230, 0, 18], [230, 0, 18]], vuA: 0.16, ubg: '#0a0a0a' },
};
const thPal = () => TH_PAL[curTheme] || TH_PAL.dark;
if (S.theme !== 'auto' && !CUSTOM_THEMES.includes(S.theme)) S.theme = 'auto';
const tr = k => cfT(S.lang, k);
let ultraOn = false, saveT = 0, curTheme = 'dark';
function detectScTheme() {
  const b = document.body;
  if (b) {
    if (b.classList.contains('theme-light')) return 'light';
    if (b.classList.contains('theme-dark')) return 'dark';
    try {
      const bg = getComputedStyle(b).backgroundColor;
      const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(bg || '');
      if (m) {
        const lum = (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) / 255;
        if (lum > 0.55) return 'light';
        if (lum < 0.45) return 'dark';
      }
    } catch (e) {}
  }
  if (document.querySelector('.mui-theme-light')) return 'light';
  if (document.querySelector('.mui-theme-dark')) return 'dark';
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}
const isLight = () => curTheme === 'light';
const isY2k = () => curTheme === 'y2k';
function syncTheme(force) {
  if (ultraOn && !force) return;
  const nxt = CUSTOM_THEMES.includes(S.theme) ? S.theme : detectScTheme();
  if (!force && nxt === curTheme) return;
  curTheme = nxt;
  setThemeCls(host, curTheme);
  if (CF.onTheme) CF.onTheme(curTheme);
}
const flushSave = () => { if (!saveT) return; clearTimeout(saveT); saveT = 0; store(KEY, S); };
const save = () => { clearTimeout(saveT); saveT = setTimeout(flushSave, 250); };
addEventListener('pagehide', flushSave); // un réglage changé juste avant de recharger la page n'est pas perdu
const dspParams = () => ({ bass: S.bass, treble: S.treble, comp: S.comp / 100, voice: S.voice / 100, reverb: S.reverb / 100, reverbSize: S.reverbSize / 100, muffle: S.muffle / 100, deep: S.deep ? 1 : 0, lowmid: S.lowmid, mid: S.mid, presence: S.presence, air: S.air, deess: S.deess / 100, agc: S.agc / 100, width: S.width, ceiling: S.ceiling });
const wantRate = () => (S.mode === 'radio' ? 1 + clamp(S.speed, -15, 15) / 100 : 1);

/* ---------- branchement du son ---------- */
const A = { ctx: null, el: null, node: null, eq: null, live: null, dry: null, wet: null, mix: null, scIn: null, vol: null, plat: null, anL: null, anR: null, scr: null, rate: wantRate(), playing: false, id: null, a: 0, b: 0, len: 0, autoCut: false };
const chains = new WeakMap(), allChains = new Set(), mine = new WeakSet(), mesGain = new WeakMap(), elGains = new WeakMap(), gTargets = new WeakMap(), rerouted = new WeakSet(), allGains = new Set(), ctxHold = new Map(), connect0 = AudioNode.prototype.connect, disconnect0 = AudioNode.prototype.disconnect;
const link = (a, b, o) => { mine.add(a); return o == null ? connect0.call(a, b) : connect0.call(a, b, o); };
let onGr = null;
function chain(ctx) {
  let c = chains.get(ctx); if (c) return c;
  c = { ctx, scIn: ctx.createGain(), in: ctx.createGain(), live: ctx.createGain(), dry: ctx.createGain(), wet: ctx.createGain(), mix: ctx.createGain(), vol: ctx.createGain(), node: null, eq: null, plat: null, tap: null, anL: null, anR: null, hasVol: false, volVal: 1, ready: false, bypTmr: 0, meterOn: false };
  chains.set(ctx, c); allChains.add(c); c.mix.channelCount = 2; c.mix.channelCountMode = 'explicit'; c.wet.gain.value = 0; c.scIn.gain.value = 1;
  const sv0 = scVolLevel();
  if (sv0 != null) { c.hasVol = true; c.volVal = sv0; c.vol.gain.value = sv0; }
  link(c.scIn, c.in); link(c.in, c.live); link(c.live, c.dry); link(c.dry, c.mix); link(c.wet, c.mix); link(c.mix, c.vol); link(c.vol, ctx.destination);
  c.load = (async () => {
    const b64 = s => { const u = new TextEncoder().encode(s); let b = ''; for (let i = 0; i < u.length; i += 0x8000) b += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(b); };
    const blob = URL.createObjectURL(new Blob([DSP], { type: 'text/javascript' }));
    try { await ctx.audioWorklet.addModule(blob); } catch (e) { await ctx.audioWorklet.addModule('data:text/javascript;base64,' + b64(DSP)); } finally { URL.revokeObjectURL(blob); }
    c.node = new AudioWorkletNode(ctx, 'cloudfm-radio', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: { params: dspParams(), bypass: S.mode !== 'radio', meter: false } });
    c.node.port.onmessage = e => { if (onGr && e.data && e.data.type === 'gr') onGr(e.data.v); };
    c.eq = new AudioWorkletNode(ctx, 'cloudfm-eq', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: eqMsg(ctx.sampleRate) });
    link(c.live, c.node); link(c.node, c.wet); link(c.mix, c.eq); link(c.eq, c.vol); disconnect0.call(c.mix, c.vol);
    c.ready = true; if (A.ctx === ctx) bind(c); mix(c, false); if (CF.onReady) CF.onReady();
  })();
  c.load.catch(e => { console.warn('[cloudFM] moteur audio', e); toast(tr('errDsp')); });
  return c;
}
function bind(c) { for (const k of ['ctx', 'node', 'eq', 'live', 'dry', 'wet', 'mix', 'scIn', 'vol', 'plat', 'anL', 'anR']) A[k] = c[k]; A.in = c.in; }
function setGrMeter(on) {
  on = !!on;
  for (const c of allChains) {
    if (c.ctx.state === 'closed') { allChains.delete(c); continue; }
    if (c.node && c.meterOn !== on) { c.meterOn = on; c.node.port.postMessage({ type: 'meter', v: on }); }
  }
}
function mix(c, instant) {
  const r = S.mode === 'radio' && c.ready ? 1 : 0, t = c.ctx.currentTime;
  clearTimeout(c.bypTmr); c.bypTmr = 0;
  if (r && c.node) c.node.port.postMessage({ type: 'bypass', v: false });
  for (const [g, v] of [[c.dry.gain, 1 - r], [c.wet.gain, r]]) { g.cancelScheduledValues(t); if (instant) g.value = v; else g.setTargetAtTime(v, t, 0.012); }
  if (!r && c.node) {
    if (instant) c.node.port.postMessage({ type: 'bypass', v: true });
    else c.bypTmr = setTimeout(() => {
      c.bypTmr = 0;
      if (S.mode !== 'radio' && c.node && c.ctx.state !== 'closed') {
        try { c.wet.gain.setValueAtTime(0, c.ctx.currentTime); } catch (e) {}
        c.node.port.postMessage({ type: 'bypass', v: true });
      }
    }, 85);
  }
}
AudioNode.prototype.connect = function (d) {
  const mg = mesGain.get(this);
  if (mg) {
    const args = [].slice.call(arguments);
    if (d instanceof AudioDestinationNode && this.context instanceof AudioContext) args[0] = chain(this.context).scIn; // source branchée droit sur la sortie (Audius) : elle passe aussi par le volume, l'EQ et la radio
    let t = gTargets.get(mg); if (!t) gTargets.set(mg, t = []);
    t.push(args);
    if (!rerouted.has(mg)) connect0.apply(mg, args);
    return d instanceof AudioNode ? d : undefined;
  }
  if (d instanceof AudioDestinationNode && !mine.has(this) && this.context instanceof AudioContext) { const a = [].slice.call(arguments); a[0] = chain(this.context).scIn; connect0.apply(this, a); return d; }
  return connect0.apply(this, arguments);
};
AudioNode.prototype.disconnect = function (d) {
  const mg = mesGain.get(this);
  if (mg) {
    const args = [].slice.call(arguments), t = gTargets.get(mg) || [];
    if (d instanceof AudioDestinationNode && chains.has(this.context)) args[0] = chain(this.context).scIn;
    gTargets.set(mg, !args.length || typeof args[0] === 'number' ? [] : t.filter(a => a[0] !== args[0]));
    if (rerouted.has(mg)) return;
    try { return disconnect0.apply(mg, args); } catch (e) { return; }
  }
  if (d instanceof AudioDestinationNode && !mine.has(this) && chains.has(this.context)) { const a = [].slice.call(arguments); a[0] = chain(this.context).scIn; return disconnect0.apply(this, a); }
  return disconnect0.apply(this, arguments);
};

const volD = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'volume'), els = new WeakSet();
function applyMasterGain(v, instant) {
  v = clamp(+v, 0, 1);/* @@GO_START@@ */ goVol(v);/* @@GO_END@@ */
  for (const c of allChains) {
    if (c.ctx.state === 'closed') { allChains.delete(c); continue; }
    c.hasVol = true; c.volVal = v;
    const t = c.ctx.currentTime;
    try {
      clearParam(c.vol.gain, t);
      if (instant) c.vol.gain.setValueAtTime(v, t);
      else c.vol.gain.setTargetAtTime(v, t, 0.015);
    } catch (e) { c.vol.gain.value = v; }
  }
}
function syncMasterVol(instant) {
  const sv = scVolLevel();
  if (sv != null) applyMasterGain(sv, instant);
}
function applyRate(el) { const r = wantRate(); el.preservesPitch = false; el.mozPreservesPitch = false; el.webkitPreservesPitch = false; if (el.defaultPlaybackRate !== r) el.defaultPlaybackRate = r; if (Math.abs(el.playbackRate - r) > 1e-4) el.playbackRate = r; }
function adopt(el, ctx) {
  if (els.has(el)) return; els.add(el); const c = chain(ctx);
  const sv0 = scVolLevel(), initV = sv0 != null ? sv0 : volD.get.call(el);
  let v = initV;
  if (!c.hasVol || sv0 != null) { c.hasVol = true; c.volVal = initV; c.vol.gain.value = initV; }
  volD.set.call(el, 1);
  Object.defineProperty(el, 'volume', {
    configurable: true, enumerable: true,
    get: () => v,
    set(x) {
      x = +x;
      if (!(x >= 0 && x <= 1)) { volD.set.call(el, x); return; }
      v = x;
      // Quand le contrôleur de volume SoundCloud (X.vol) est connu, ne jamais laisser un fondu interne _pauseFade écraser le volume maître
      if (X.vol) {
        const sv = scVolLevel();
        if (sv != null && Math.abs(c.volVal - sv) > 0.002) applyMasterGain(sv, false);
        return;
      }
      if (A.el && el !== A.el) return;
      applyMasterGain(x, false);
      queueMicrotask(() => el.dispatchEvent(new Event('volumechange')));
      if (CF.onVol) CF.onVol(x);
    }
  });
  const focus = ev => {
    if (xf && el === xf.elA) return;
    if (A.el !== el) { A.el = el; A.ctx = ctx; bind(c); if (CF.onReady && c.ready) CF.onReady(); }
    syncMasterVol(false);
    applyRate(el);
    if (snd() && idOf(snd()) !== A.id) onTrack();
    if (S.aiSkip && A.id && isAiRegistered(A.id)) {
      try { pause0.call(el); } catch (e) {}
      blockRegisteredAi(A.id, snd());
      return;
    }
    if (!el.paused) onIncomingAudio(el, !!(ev && ev.type === 'playing'));
  };
  for (const n of ['ratechange', 'loadedmetadata', 'loadeddata']) el.addEventListener(n, () => applyRate(el));
  el.addEventListener('play', focus);
  el.addEventListener('playing', focus);
  const st = ev => {
    if (A.el !== el || (xf && el === xf.elA)) return;
    if (snd() && idOf(snd()) !== A.id && !el.paused) onTrack();
    const p = !el.paused && !el.ended;
    if (p) { syncMasterVol(false); onIncomingAudio(el, !!(ev && ev.type === 'playing')); }
    else if (ev && ev.type === 'pause' && xf) finishLiveXf(xf, 0.06);
    if (p !== A.playing) { A.playing = p; if (CF.onPlay) CF.onPlay(); }
  };
  for (const n of ['play', 'playing', 'pause', 'ended', 'emptied']) el.addEventListener(n, st);
  el.addEventListener('timeupdate', () => { if (A.el !== el || (xf && el === xf.elA)) return; cutTick(); fadeTick(); if (CF.onTime) CF.onTime(); if (ultraOn && CF.onUltraTick) CF.onUltraTick(); });
  el.addEventListener('seeking', () => {
    if (A.el !== el || (xf && el === xf.elA)) return;
    if (xf) {
      const t = el.currentTime, initial = !xf.fading || t < 0.6 || (A.a > 0.4 && Math.abs(t - A.a) < 0.5);
      if (!initial) finishLiveXf(xf, 0.08);
    } else if (fadeOutId === A.id) fadeReset(0.12);
    if (CF.onSeek) CF.onSeek();
  });
  el.addEventListener('seeked', () => { if (A.el !== el || (xf && el === xf.elA)) return; fadeTick(); });
  if (!A.el || (!el.paused && !(xf && el === xf.elA))) focus(); else applyRate(el);
}
const close0 = AudioContext.prototype.close, susp0 = AudioContext.prototype.suspend;
AudioContext.prototype.close = function () {
  const hd = ctxHold.get(this);
  if (hd) { hd.close = true; return Promise.resolve(); }
  return close0.apply(this, arguments);
};
AudioContext.prototype.suspend = function () {
  if (ctxHold.has(this)) return Promise.resolve();
  return susp0.apply(this, arguments);
};
function pruneGains() {
  for (const gi of allGains) {
    if (gi.ctx.state === 'closed') { allGains.delete(gi); continue; }
    if (allGains.size > 4 && gi.el !== A.el && (!xf || gi.el !== xf.elA) && gi.el.paused && !gi.el.isConnected) {
      allGains.delete(gi);
    }
  }
}
const mes0 = AudioContext.prototype.createMediaElementSource;
AudioContext.prototype.createMediaElementSource = function (el) {
  const n = mes0.apply(this, arguments);
  try {
    pruneGains();
    const g = this.createGain(), gi = { el, gain: g, ctx: this };
    if (xf || pendIn) g.gain.value = 0.0001;
    mine.add(n);
    connect0.call(n, g);
    mesGain.set(n, g);
    elGains.set(el, gi);
    allGains.add(gi);
    adopt(el, this);
  } catch (e) { console.warn('[cloudFM]', e); }
  return n;
};
let volScanT = 0;
function ensureVol() {
  if (X.vol || !X.R || Date.now() - volScanT < 1000) return X.vol;
  volScanT = Date.now();
  for (const id in X.R.c) {
    let e; try { e = X.R.c[id].exports; } catch (x) { continue; }
    for (const v of [e, e && e.default]) {
      if (!v || typeof v !== 'object') continue;
      try {
        if (typeof v.setVolumeAndMuted === 'function' && typeof v.getVolume === 'function' && typeof v.getMuted === 'function') {
          X.vol = v; bindVolEvents(); return X.vol;
        }
      } catch (x) {}
    }
  }
  return null;
}
function scVolLevel() { ensureVol(); return X.vol ? (X.vol.getMuted() ? 0 : clamp(+X.vol.getVolume(), 0, 1)) : null; }
function onExtVol() {
  const v = scVolLevel();
  if (v == null) return;
  applyMasterGain(v, false);
  if (CF.onVol) CF.onVol(v);
}
function bindVolEvents() {
  if (!X.vol || X.vBound === X.vol || typeof X.vol.on !== 'function') return;
  X.vBound = X.vol;
  X.vol.on('change', onExtVol);
  onExtVol();
}
function getVol() { const sv = scVolLevel(); return sv != null ? sv : (A.el ? A.el.volume : (A.ctx ? chain(A.ctx).volVal : 1)); }
function setVol(v) {
  v = clamp(+v, 0, 1);
  const sv = Math.round(v * 100) / 100;
  ensureVol();
  if (X.vol) {
    try {
      if (sv <= 0) X.vol.setMuted(true);
      else X.vol.setVolumeAndMuted({ volume: sv, muted: false });
    } catch (e) {}
  } else if (A.el) {
    A.el.volume = v;
  }
  applyMasterGain(v, false);
  if (CF.onVol) CF.onVol(v);
}
function toggleMute() {
  ensureVol();
  if (X.vol) {
    try {
      if (X.vol.getMuted()) {
        const prev = clamp(+X.vol.getVolume(), 0, 1);
        X.vol.setVolumeAndMuted({ volume: prev > 0.01 ? prev : 0.8, muted: false });
      } else {
        X.vol.setMuted(true);
      }
      onExtVol();
      return;
    } catch (e) {}
  }
  setVol(getVol() > 0.01 ? 0 : 0.8);
}
function applyMode() {
  A.rate = wantRate();
  if (A.ctx) mix(chain(A.ctx), false);
  if (A.el) applyRate(A.el);
  if (xf && xf.elA && xf.elA !== A.el) applyRate(xf.elA);
  if (CF.onMode) CF.onMode();
}
function setMode(m) { if (S.mode === m) return; S.mode = m; applyMode(); save(); }
let pushT = 0;
function onParam(k) { save(); if (k === 'speed') { applyMode(); return; } if (A.node && !pushT) pushT = requestAnimationFrame(() => { pushT = 0; A.node.port.postMessage({ type: 'params', params: dspParams() }); }); }

/* ---------- le lecteur de SoundCloud ---------- */
const X = { ok: false, R: null, pm: null, vol: null, router: null, mems: [], Sound: null, Playlist: null, SystemPlaylist: null, Item: null, bus: null, acts: null, Callout: null, $: null, auth: null, lingua: null, qBound: null, vBound: null }, API = 'https://api-v2.soundcloud.com/';
function addMem(m) {
  if (m && typeof m === 'object' && typeof m.registerPlayer === 'function' && typeof m.getWebAudioContext === 'function' && X.mems.indexOf(m) < 0) X.mems.push(m);
}
function ensureMem() {
  if (X.mems.length || !X.R) return X.mems;
  for (const id in X.R.c) {
    let e; try { e = X.R.c[id].exports; } catch (x) { continue; }
    for (const v of [e, e && e.default]) {
      if (!v || typeof v !== 'object') continue;
      try { addMem(v); addMem(v.fading); addMem(v.general); } catch (x) {}
    }
  }
  return X.mems;
}
function findMemFor(el) {
  if (!el) return null;
  for (const m of X.mems) if (m._element === el) return m;
  X.mems.length = 0;
  ensureMem();
  for (const m of X.mems) if (m._element === el) return m;
  return null;
}
function findX() {
  const wp = window.webpackJsonp; if (!wp || wp.push === Array.prototype.push) return false;
  if (!X.R) { try { wp.push([['cloudfm'], { cloudfm: (m, e, r) => { X.R = r; } }, [['cloudfm']]]); } catch (e) { return false; } if (!X.R) return false; }
  for (const id in X.R.c) {
    let e; try { e = X.R.c[id].exports; } catch (x) { continue; }
    for (const v of [e, e && e.default]) {
      if (!v || (typeof v !== 'object' && typeof v !== 'function')) continue;
      try {
        if (typeof v.getCurrentQueueItem === 'function' && typeof v.replaceQueue === 'function') X.pm = v;
        else if (typeof v.setVolumeAndMuted === 'function' && typeof v.getVolume === 'function' && typeof v.getMuted === 'function') X.vol = v;
        else if (typeof v.ajaxPrefilter === 'function' && v.fn && v.fn.jquery) X.$ = v;
        else if (typeof v === 'function' && v.prototype && v.prototype.resource_type === 'sound') X.Sound = v;
        else if (typeof v === 'function' && v.prototype && v.prototype.resource_type === 'playlist') X.Playlist = v;
        else if (typeof v === 'function' && v.prototype && v.prototype.resource_type === 'system-playlist') X.SystemPlaylist = v;
        else if (typeof v === 'function' && v.prototype && v.prototype.resource_type === 'queue-item') X.Item = v;
        else if (typeof v.isLoggedIn === 'function') X.auth = v;
        else if (!X.lingua && v.Lingua && typeof v.Lingua.t === 'function') X.lingua = v.Lingua;
        else if (typeof v.notify === 'function' && typeof v.clearPlayHistory === 'function') X.acts = v;
        else if (typeof v.broadcast === 'function' && typeof v.trigger === 'function' && typeof v.on === 'function') { if (typeof v.mixin !== 'function' && (!X.bus || (v._events && v._events['audio:play']))) X.bus = v; } // un 2e module lui ressemble (synchro entre onglets) : ce n'est pas lui
        else if (typeof v.navigate === 'function' && typeof v.navigateToRoute === 'function') X.router = v;
        if (!X.router && typeof v.get === 'function') {
          try { const rt = v.get('router'); if (rt && typeof rt.navigate === 'function') X.router = rt; } catch (y) {}
        }
        if (typeof v === 'object') { addMem(v); addMem(v.fading); addMem(v.general); }
      } catch (x) {}
    }
  }
  return X.ok = !!(X.pm && X.$ && X.Sound && X.Item);
}
/* SoundCloud enregistre parfois son routeur un instant après le lecteur : on le recherche tant qu'il manque */
function ensureRouter() {
  if (X.router || !X.R) return X.router;
  for (const id in X.R.c) {
    let e; try { e = X.R.c[id].exports; } catch (x) { continue; }
    for (const v of [e, e && e.default]) {
      if (!v || typeof v !== 'object') continue;
      try {
        if (typeof v.navigate === 'function' && typeof v.navigateToRoute === 'function') { X.router = v; break; }
        if (typeof v.get === 'function') { const rt = v.get('router'); if (rt && typeof rt.navigate === 'function') { X.router = rt; break; } }
      } catch (x) {}
    }
    if (X.router) break;
  }
  return X.router;
}
function navigateSc(url) {
  if (!url) return;
  let path = '';
  try {
    const u = new URL(url, 'https://soundcloud.com');
    if (u.origin !== 'https://soundcloud.com') return;
    path = u.pathname + u.search;
  } catch (e) { return; }
  if (!path || path === '/') return;
  ensureRouter();
  if (X.router) {
    try { X.router.navigate(path, { trigger: true }); return; } catch (e) {}
  }
  const a = document.createElement('a');
  a.href = path;
  a.style.display = 'none';
  (document.body || document.documentElement).appendChild(a);
  a.click();
  a.remove();
}
function bindQueueEvents() {
  if (!X.pm || typeof X.pm.getQueue !== 'function') return;
  const q = X.pm.getQueue();
  if (!q || X.qBound === q || typeof q.on !== 'function') return;
  if (X.qBound && typeof X.qBound.off === 'function') try { X.qBound.off('add remove reset sort', onExtQueue); } catch (e) {}
  X.qBound = q;
  q.on('add remove reset sort', onExtQueue);
}
let qVer = 1;
function onExtQueue() { qVer++; if (CF.onQueue) CF.onQueue(); }
const snd = () => (X.pm ? X.pm.getCurrentSound() : null) || null;
const idOf = s => (s ? s.id || (s.resource_id && typeof s.resource_id === 'object' ? s.resource_id.sound_id : s.resource_id) : null);
const pos = () => (A.scr ? A.scr.p : A.el && A.id && !(xf && A.el === xf.elA) ? A.el.currentTime : 0), dur = () => A.len;
function seek(t) { if (!snd()) return; t = clamp(t, A.a, Math.max(A.a, A.b - 0.05)); X.pm.seekCurrentTo(() => t * 1000); }
const play = () => X.pm && X.pm.playCurrent({ userInitiated: true });
const pause = () => { if (xf || pendIn || fadeOutId) fadeReset(0.05); return X.pm && X.pm.pauseCurrent({ userInitiated: true }); };

/* ---------- transition en fondu enchaîné simultané (double lecteur live à puissance constante, comme Spotify) ---------- */
let fadeOutId = null, pendIn = false, fadeManual = false, skipTmr = 0, unmuteGuardTmr = 0, xfArmTmr = 0, xfFailId = null, xf = null, xfDirect = false, xfHoldPause = false;
const pause0 = HTMLMediaElement.prototype.pause, ctD = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'currentTime');

function clearParam(g, now) {
  try { if (typeof g.cancelAndHoldAtTime === 'function') { g.cancelAndHoldAtTime(now); return; } } catch (e) {}
  try { g.cancelScheduledValues(now); } catch (e) {}
}
function setGainInstant(g, val, ctx = A.ctx) {
  if (!g || !ctx) return;
  const now = ctx.currentTime;
  clearParam(g, now);
  try { g.setValueAtTime(Math.max(0.0001, val), now); } catch (e) { g.value = Math.max(0.0001, val); }
}
function rampGain(g, from, to, sec, mode = 's', ctx = A.ctx) {
  if (!g || !ctx) return;
  const now = ctx.currentTime, d = Math.max(0.015, sec);
  clearParam(g, now);
  const curG = from != null ? Math.max(0.0001, from) : clamp(g.value, 0.0001, 1);
  const tgt = Math.max(0.0001, to);
  try {
    g.setValueAtTime(curG, now);
    const steps = d > 0.08 ? 24 : 6;
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      let e;
      if (mode === 'out') e = 1 - Math.cos(u * Math.PI * 0.5);
      else if (mode === 'in') e = Math.sin(u * Math.PI * 0.5);
      else e = 0.5 - 0.5 * Math.cos(Math.PI * u);
      g.linearRampToValueAtTime(Math.max(0.0001, curG + (tgt - curG) * e), now + d * u);
    }
  } catch (e) {
    try { g.value = tgt; } catch (e2) {}
  }
}
const gainOf = el => (el && elGains.get(el)) || null;
function setAllGains(v, except) { for (const x of allGains) if (x.el !== except) setGainInstant(x.gain.gain, v, x.ctx); }
function armUnmuteGuard(ms = 2400) {
  clearTimeout(unmuteGuardTmr);
  unmuteGuardTmr = setTimeout(() => {
    unmuteGuardTmr = 0;
    if (!pendIn) return;
    pendIn = false;
    for (const x of allGains) if (!xf || x.el !== xf.elA) rampGain(x.gain.gain, null, 1, 0.2, 'in', x.ctx);
  }, ms);
}
function holdCtx(ctx) { if (ctx && !ctxHold.has(ctx)) ctxHold.set(ctx, { close: false }); }
function releaseCtx(ctx) {
  const hd = ctxHold.get(ctx); if (!hd) return;
  ctxHold.delete(ctx);
  if (hd.close) try { close0.call(ctx).catch(() => {}); } catch (e) {}
}
function rerouteDirect(gi) {
  const g = gi.gain; if (rerouted.has(g)) return;
  rerouted.add(g);
  try { disconnect0.call(g); } catch (e) {}
  connect0.call(g, chain(gi.ctx).scIn);
}
function restoreRoute(gi) {
  const g = gi.gain; if (!rerouted.has(g)) return;
  rerouted.delete(g);
  try { disconnect0.call(g); } catch (e) {}
  for (const a of gTargets.get(g) || []) try { connect0.apply(g, a); } catch (e) {}
}
function shieldEl(el) {
  const vol = Object.getOwnPropertyDescriptor(el, 'volume');
  el.pause = function () {};
  el.load = function () {};
  el.fastSeek = function () {};
  Object.defineProperty(el, 'currentTime', { configurable: true, get() { return ctD.get.call(el); }, set() {} });
  if (vol) Object.defineProperty(el, 'volume', { configurable: true, enumerable: true, get: vol.get, set() {} });
  return vol;
}
function unshieldEl(el, vol) {
  delete el.pause; delete el.load; delete el.fastSeek; delete el.currentTime;
  if (vol) Object.defineProperty(el, 'volume', vol);
}

function trackEndSec() {
  const elD = A.el && isFinite(A.el.duration) && A.el.duration > 1 ? A.el.duration : 0;
  const metaD = A.len > 1 ? A.len : elD;
  const fullD = elD && metaD ? Math.min(elD, metaD) : (elD || metaD);
  return A.b > 0.5 && A.b < fullD ? A.b : fullD;
}
function hasNextTrack() {
  if (!X.ok || !X.pm) return false;
  const q = X.pm.getQueue(), it = X.pm.getCurrentQueueItem();
  if (!q || !it) return false;
  const ci = q.indexOf(it);
  if (ci >= 0 && ci + 1 < q.length) {
    const nxt = q.at(ci + 1);
    return !!(nxt && nxt.sound && idOf(nxt.sound) !== A.id);
  }
  try {
    if (getRepeat() === 'all' && q.length > 1) {
      const first = q.at(0);
      return !!(first && first.sound && idOf(first.sound) !== A.id);
    }
  } catch (e) {}
  return false;
}

function beginLiveXf(fn, dur, manual) {
  const elA = A.el, giA = gainOf(elA), soundA = snd();
  if (!giA || !A.ctx || !elA || elA.paused || elA.ended) return false;
  let mems = ensureMem().filter(m => m && m._element === elA);
  if (!mems.length) { X.mems.length = 0; mems = ensureMem().filter(m => m && m._element === elA); }
  if (!mems.length) return false;
  let playerA = null;
  try {
    for (const m of mems) {
      const p = m._playerWithElement;
      if (p && typeof p.getMediaElement === 'function' && p.getMediaElement() === elA) playerA = p;
      m._playerWithElement = null;
      m._element = document.createElement(m._type || 'audio');
    }
  } catch (e) { return false; }
  const rateA = elA.playbackRate || 1, endA = trackEndSec() || (isFinite(elA.duration) ? elA.duration : 0);
  const remA = endA > elA.currentTime ? Math.max(0.3, (endA - elA.currentTime) / rateA) : Math.max(dur, 1);
  const x = xf = { elA, giA, ctxA: giA.ctx, soundA, playerA, vol: null, fromId: A.id, endA, rateA, dur, manual, fading: false, giB: null, waitTmr: 0, doneTmr: 0, onEnd: null, done: false };
  holdCtx(giA.ctx);
  setAllGains(0.0001, elA);
  rerouteDirect(giA);
  x.vol = shieldEl(elA);
  x.onEnd = () => { if (xf === x) finishLiveXf(x, 0.03); };
  elA.addEventListener('ended', x.onEnd);
  const waitMs = manual ? Math.min(4000, Math.max(500, (remA - 0.5) * 1000)) : Math.max(200, (remA - Math.min(1.2, remA * 0.5)) * 1000);
  x.waitTmr = setTimeout(() => {
    if (xf !== x || x.fading) return;
    const left = manual ? 0.4 : Math.max(0.15, (endA - ctD.get.call(elA)) / rateA - 0.05);
    rampGain(giA.gain.gain, null, 0.0001, left, 'out', giA.ctx);
    x.doneTmr = setTimeout(() => { if (xf === x) finishLiveXf(x, 0); }, left * 1000 + 60);
  }, waitMs);
  const origP = soundA && soundA.pause, origS = soundA && soundA.seek;
  xfDirect = true; xfHoldPause = true;
  if (soundA) { soundA.pause = function () {}; soundA.seek = function () {}; }
  try { fn(); } catch (e) { console.warn('[cloudFM] fondu', e); }
  finally {
    if (soundA) { if (origP) soundA.pause = origP; else delete soundA.pause; if (origS) soundA.seek = origS; else delete soundA.seek; }
    xfHoldPause = false; xfDirect = false;
  }
  return true;
}
function startLiveFade(x, elB) {
  if (x.fading || x.done) return;
  if (A.a > 0.4 && elB.currentTime < A.a - 0.25) return;
  const giB = gainOf(elB);
  if (!giB) { finishLiveXf(x, 0.05); return; }
  x.giB = giB; x.fading = true;
  clearTimeout(x.waitTmr); x.waitTmr = 0;
  const remA = x.endA > 0 ? (x.endA - ctD.get.call(x.elA)) / x.rateA : x.dur;
  const bMax = A.len > 0 ? Math.max(0.4, (A.b - A.a) * 0.45 / (A.rate || 1)) : x.dur;
  const d = clamp(Math.min(x.dur, Math.max(0.25, remA - 0.04), bMax), 0.25, Math.max(0.25, x.dur));
  rampGain(x.giA.gain.gain, null, 0.0001, d, 'out', x.ctxA);
  rampGain(giB.gain.gain, 0.0001, 1, d, 'in', giB.ctx);
  clearTimeout(x.doneTmr);
  x.doneTmr = setTimeout(() => { if (xf === x) finishLiveXf(x, 0); }, d * 1000 + 80);
}
function finishLiveXf(x, sec = 0) {
  if (!x || x.done) return;
  x.done = true;
  if (xf === x) xf = null;
  clearTimeout(x.waitTmr); clearTimeout(x.doneTmr);
  const elA = x.elA, giA = x.giA;
  elA.removeEventListener('ended', x.onEnd);
  if (sec > 0) rampGain(giA.gain.gain, null, 0.0001, sec, 'out', x.ctxA);
  if (x.fading && x.giB) rampGain(x.giB.gain.gain, null, 1, Math.max(0.03, sec), 'in', x.giB.ctx);
  else if (!x.fading) { pendIn = true; armUnmuteGuard(2600); }
  const cleanup = () => {
    try { pause0.call(elA); } catch (e) {}
    unshieldEl(elA, x.vol);
    restoreRoute(giA);
    if (x.soundA) {
      try { x.soundA.pause(); } catch (e) {}
      try { x.soundA.seek(0); } catch (e) {}
    }
    setGainInstant(giA.gain.gain, 1, x.ctxA);
    allGains.delete(giA);
    if (!pendIn) for (const g of allGains) if (g !== x.giB && g.gain.gain.value < 0.99) setGainInstant(g.gain.gain, 1, g.ctx);
    try { if (x.playerA && typeof x.playerA.getMediaElement === 'function' && x.playerA.getMediaElement() === elA) x.playerA.revokeMediaElement(); } catch (e) {}
    releaseCtx(x.ctxA);
    syncMasterVol(false);
  };
  if (sec > 0) setTimeout(cleanup, Math.round(sec * 1000) + 40); else cleanup();
}
function triggerPendingFadeIn() {
  if (!pendIn || !A.el || A.el.paused || (xf && A.el === xf.elA)) return;
  pendIn = false;
  clearTimeout(unmuteGuardTmr); unmuteGuardTmr = 0;
  const manual = fadeManual; fadeManual = false;
  const g = gainOf(A.el);
  const maxD = A.len > 0 ? Math.max(0.4, (A.b - A.a) * 0.35 / (A.rate || 1)) : S.fadeSec;
  const d = Math.max(0.25, Math.min(manual ? Math.min(S.fadeSec, 1.2) : Math.min(S.fadeSec, 2), maxD));
  if (g) rampGain(g.gain.gain, 0.0001, 1, d, 'in', g.ctx);
  for (const x of allGains) if (x !== g) setGainInstant(x.gain.gain, 1, x.ctx);
}
function onIncomingAudio(el, isPlayingEv) {
  if (xf) {
    if (el !== xf.elA && !xf.fading && !el.paused && (isPlayingEv || el.readyState >= 3 || el.currentTime > 0.02)) startLiveFade(xf, el);
    return;
  }
  triggerPendingFadeIn();
}
function fadeReset(sec = 0.08) {
  clearTimeout(skipTmr); skipTmr = 0;
  clearTimeout(unmuteGuardTmr); unmuteGuardTmr = 0;
  clearTimeout(xfArmTmr); xfArmTmr = 0;
  fadeOutId = null; fadeManual = false;
  const old = xf;
  if (old) finishLiveXf(old, Math.min(sec, 0.06));
  pendIn = false;
  for (const x of allGains) if (!old || x.el !== old.elA) rampGain(x.gain.gain, null, 1, sec, 'in', x.ctx);
}
CF.stopCrossfade = () => fadeReset(0.05);
CF.onFadePref = () => { if (!S.fade) fadeReset(0.08); else fadeTick(); };

function fadeTick() {
  clearTimeout(xfArmTmr); xfArmTmr = 0;
  if (xf) {
    if (!xf.fading && A.el && A.el !== xf.elA && !A.el.paused && A.el.currentTime > 0.02) startLiveFade(xf, A.el);
    return;
  }
  if (!S.fade || !A.id || !A.el || A.el.paused || A.el.seeking || A.scr || skipTmr) return;
  const endT = trackEndSec();
  if (!(endT > 2)) return;
  const rate = A.rate || 1, rem = (endT - A.el.currentTime) / rate;
  const fDur = Math.min(S.fadeSec, Math.max(0.5, (endT - A.a) * 0.42 / rate));
  if (xfFailId !== A.id && hasNextTrack()) {
    if (rem <= fDur + 0.65 && rem > 0.35) {
      if (beginLiveXf(() => X.pm && X.pm.playNext({ userInitiated: false }), fDur, false)) return;
      xfFailId = A.id;
    } else if (rem > fDur + 0.65 && rem <= fDur + 2.5) {
      xfArmTmr = setTimeout(fadeTick, Math.max(30, Math.round((rem - fDur - 0.6) * 1000)));
    }
  }
  if (rem <= fDur && rem > 0.06) {
    if (fadeOutId !== A.id) {
      fadeOutId = A.id;
      const g = gainOf(A.el);
      if (g) rampGain(g.gain.gain, null, 0.0001, Math.max(0.1, rem - 0.04), 'out', g.ctx);
    }
  } else if (fadeOutId === A.id && rem > fDur + 0.4) {
    fadeReset(0.15);
  }
}

function cancelActiveFadeForSkip(targetId) {
  clearTimeout(skipTmr); skipTmr = 0;
  clearTimeout(xfArmTmr); xfArmTmr = 0;
  if (xf) {
    const syncClean = !!(targetId && xf.fromId === targetId);
    finishLiveXf(xf, syncClean ? 0 : 0.02);
  }
  if (pendIn || fadeOutId) fadeReset(0.02);
  else {
    for (const x of allGains) if (x.gain.gain.value < 0.99) setGainInstant(x.gain.gain, 1, x.ctx);
  }
}
function hookPm() {
  if (!X.pm || X.pm.__cfHooked) return;
  X.pm.__cfHooked = true;
  const origPause = X.pm.pauseCurrent;
  if (typeof origPause === 'function') {
    X.pm.pauseCurrent = function () {
      if (xfHoldPause) return;
      if (xf) finishLiveXf(xf, 0.06);
      return origPause.apply(this, arguments);
    };
  }
  const origPlay = X.pm.playCurrent;
  if (typeof origPlay === 'function') {
    X.pm.playCurrent = function () {
      const cs = snd(), cid = idOf(cs);
      if (S.aiSkip && cid && isAiRegistered(cid)) {
        blockRegisteredAi(cid, cs);
        return;
      }
      return origPlay.apply(this, arguments);
    };
  }
  const origSet = X.pm.setCurrentItem;
  if (typeof origSet === 'function') {
    X.pm.setCurrentItem = function (item, opts) {
      if (!xfDirect) {
        const targetId = item && item.sound ? idOf(item.sound) : null;
        if (S.aiSkip && targetId && isAiRegistered(targetId)) {
          /* la suite de la file continue avec le premier titre qui n'est pas noté IA */
          toast(tr('aiBlocked'), 2800);
          const nx = aiNextItem(item);
          if (nx) { cancelActiveFadeForSkip(idOf(nx.sound)); return origSet.call(this, nx, opts); }
          const r = origSet.apply(this, arguments); setTimeout(() => { if (snd() && idOf(snd()) === targetId) { onTrack(); blockRegisteredAi(targetId, snd()); } }, 30);
          return r;
        }
        if (!targetId || targetId !== A.id) cancelActiveFadeForSkip(targetId);
      }
      return origSet.apply(this, arguments);
    };
  }
  for (const fnName of ['playNext', 'playPrev']) {
    const orig = X.pm[fnName];
    if (typeof orig !== 'function') continue;
    X.pm[fnName] = function (opts) {
      if (fnName === 'playPrev' && S.aiSkip) {
        try {
          const q = X.pm.getQueue(), ci = q.indexOf(X.pm.getCurrentQueueItem());
          if (ci > 0) {
            const p0 = q.at(ci - 1), pid0 = p0 && p0.sound ? idOf(p0.sound) : null;
            if (pid0 && isAiRegistered(pid0)) {
              let target = null;
              for (let k = ci - 2; k >= 0; k--) {
                const cand = q.at(k), cid = cand && cand.sound ? idOf(cand.sound) : null;
                if (cid && !isAiRegistered(cid)) { target = cand; break; }
              }
              if (target && typeof origSet === 'function') {
                if (!xfDirect) cancelActiveFadeForSkip(idOf(target.sound));
                return origSet.call(this, target, opts || { userInitiated: true });
              }
              toast(tr('aiBlocked'), 2800);
              return;
            }
          }
        } catch (e) {}
      }
      if (!xfDirect) cancelActiveFadeForSkip(null);
      return orig.apply(this, arguments);
    };
  }
}
const nextTrack = () => X.pm && X.pm.playNext({ userInitiated: true });
const prevTrack = () => X.pm && X.pm.playPrev({ userInitiated: true });
let _repLocal = 'none';
function getRepeat() {
  if (X.pm && typeof X.pm.getRepeat === 'function') {
    const r = X.pm.getRepeat();
    return r === 'one' || r === 'all' ? r : 'none';
  }
  if (X.pm && typeof X.pm.getQueueState === 'function') { const r = (X.pm.getQueueState() || {}).repeatMode; if (/^(?:none|one|all)$/.test(r)) return r; }
  const b = document.querySelector('.playControls button.repeatControl, button.repeatControl');
  if (b) return b.classList.contains('m-one') ? 'one' : b.classList.contains('m-all') ? 'all' : 'none';
  return _repLocal;
}
function cycleRepeat() {
  const cur = getRepeat();
  const next = cur === 'none' ? 'one' : cur === 'one' ? 'all' : 'none';
  if (X.pm && typeof X.pm.toggleRepeat === 'function') X.pm.toggleRepeat();
  else if (X.pm && typeof X.pm.setRepeat === 'function') X.pm.setRepeat(next);
  else {
    const b = document.querySelector('.playControls button.repeatControl, button.repeatControl');
    if (b) b.click();
    else _repLocal = next;
  }
  const after = getRepeat();
  if (CF.onRepeat) CF.onRepeat(after);
  return after;
}
function api(p, data, tries = 2) {
  const url = /^https:/.test(p) ? p : API + p; if (!url.startsWith(API)) return Promise.reject(new Error('URL invalide'));
  return new Promise((ok, ko) => X.$.ajax({ url, data, dataType: 'json', timeout: 20000 }).then(ok, x => {
    const s = x ? x.status : 0; if (tries && (!s || s === 429 || s >= 500)) setTimeout(() => api(p, data, tries - 1).then(ok, ko), s === 429 ? 4000 : 700 + rnd(900)); else ko(Object.assign(new Error('HTTP ' + s), { status: s }));
  }));
}

/* ---------- coupes & découpe auto des silences ---------- */
const CUTS = load('cloudfm.coupes.v1', {}, 'radiopro.coupes.v1'); let cutLock = 0;
const autoCuts = new Map(), autoCutSkip = new Set(), waveJsonCache = new Map(), waveInFlight = new Map();
function fetchWaveformJson(url) {
  if (!url || !/\.json(\?|$)/i.test(url)) return Promise.resolve(null);
  if (waveJsonCache.has(url)) return Promise.resolve(waveJsonCache.get(url));
  if (waveInFlight.has(url)) return waveInFlight.get(url);
  const p = fetch(url).then(r => (r.ok ? r.json() : null)).then(j => {
    if (j && Array.isArray(j.samples) && j.samples.length) {
      waveJsonCache.set(url, j);
      if (waveJsonCache.size > 48) {
        const firstK = waveJsonCache.keys().next().value;
        if (firstK != null) waveJsonCache.delete(firstK);
      }
      return j;
    }
    return null;
  }).catch(() => null).finally(() => { waveInFlight.delete(url); });
  waveInFlight.set(url, p);
  return p;
}
function detectSilenceBounds(samples, duration) {
  if (!Array.isArray(samples) || samples.length < 30 || !isFinite(duration) || duration < 10) return null;
  const n = samples.length;
  let peak = 0;
  for (let i = 0; i < n; i++) { const v = +samples[i] || 0; if (v > peak) peak = v; }
  if (peak < 12) return null;
  // L'échelle wave.sndcdn.com (0..140) est non-linéaire : le silence/souffle numérique est entre 0 et 9 (<= 6.6 % du pic ≈ -38 dBFS)
  const thr = Math.max(9.2, peak * 0.066);
  const secPer = duration / n;
  const win = clamp(Math.round(1.5 / secPer), 6, 16);
  const need = Math.ceil(win * 0.55);
  // Scan strictement depuis le début (jamais au milieu) — ignore les clics isolés à 0:00
  let startIdx = -1;
  for (let i = 0; i <= n - win; i++) {
    let hits = 0;
    for (let k = 0; k < win; k++) if ((+samples[i + k] || 0) > thr) hits++;
    if (hits >= need) { startIdx = i; break; }
  }
  if (startIdx < 0) return null;
  while (startIdx < n - 1 && (+samples[startIdx] || 0) <= thr) startIdx++;
  // Scan strictement depuis la fin (jamais au milieu) — ignore les clics isolés de fin
  let endIdx = -1;
  for (let i = n - 1; i >= Math.max(startIdx, win - 1); i--) {
    let hits = 0;
    for (let k = 0; k < win; k++) if ((+samples[i - k] || 0) > thr) hits++;
    if (hits >= need) { endIdx = i; break; }
  }
  if (endIdx < startIdx) return null;
  while (endIdx > startIdx && (+samples[endIdx] || 0) <= thr) endIdx--;
  const rawA = startIdx * secPer;
  const rawB = (endIdx + 1) * secPer;
  const a = rawA >= 2.5 ? Math.max(0, rawA - 0.35) : 0;
  const b = (duration - rawB) >= 2.5 ? Math.min(duration, rawB + 0.75) : duration;
  const effA = a >= 2.0 ? +a.toFixed(2) : 0;
  const effB = (duration - b) >= 2.0 ? +b.toFixed(2) : null;
  if (effA === 0 && effB == null) return null;
  if (((effB == null ? duration : effB) - effA) < 5.0) return null;
  return [effA, effB];
}
function applyAutoCutFor(id, bounds) {
  if (!bounds || A.id !== id || !S.autoTrim || CUTS[id] || autoCutSkip.has(id)) return;
  const len = A.len || (A.el && isFinite(A.el.duration) ? A.el.duration : 0);
  if (!len || len < 10) return;
  const a = bounds[0] || 0;
  const b = bounds[1] != null ? Math.min(bounds[1], len) : len;
  if (b - a < 5.0) return;
  A.a = a; A.b = b; A.autoCut = true;
  if (A.a > 0.4 && A.el && !A.scr && A.el.currentTime < A.a - 0.35) {
    cutLock = performance.now() + 700;
    seek(A.a);
  }
  if (CF.onAutoCut) CF.onAutoCut();
}
async function runAutoTrim(s, id) {
  if (!S.autoTrim || !s || !id || CUTS[id] || autoCutSkip.has(id)) return;
  if (autoCuts.has(id)) {
    const cached = autoCuts.get(id);
    if (cached) applyAutoCutFor(id, cached);
    return;
  }
  const url = s.attributes && s.attributes.waveform_url;
  if (!url) return;
  const j = await fetchWaveformJson(url);
  if (!j || !Array.isArray(j.samples)) return;
  const len = (A.id === id && A.len) || (typeof s.duration === 'function' ? s.duration() / 1000 : 0) || (A.id === id && A.el && isFinite(A.el.duration) ? A.el.duration : 0);
  if (!len || len < 10) return;
  const res = detectSilenceBounds(j.samples, len);
  autoCuts.set(id, res);
  if (autoCuts.size > 300) {
    const fk = autoCuts.keys().next().value;
    if (fk != null) autoCuts.delete(fk);
  }
  if (res) applyAutoCutFor(id, res);
}
CF.onAutoTrimPref = () => {
  if (S.autoTrim) {
    autoCutSkip.clear();
    if (A.id && !CUTS[A.id]) runAutoTrim(snd(), A.id);
  } else if (A.id && !CUTS[A.id] && A.autoCut) {
    A.a = 0; A.b = A.len; A.autoCut = false;
    if (CF.onAutoCut) CF.onAutoCut();
  }
};
function cutTick() {
  if (!A.id || A.scr || !(CUTS[A.id] || A.autoCut) || !A.el || A.el.paused || A.el.seeking) return;
  if (xf && A.el === xf.elA) return;
  const t = A.el.currentTime, now = performance.now(); if (now < cutLock) return;
  if (t < A.a - 0.4) { cutLock = now + 700; seek(A.a); } else if (t >= A.b) { cutLock = now + 1500; X.pm.playNext({ userInitiated: false }); }
}
/* ---------- Détection IA (bêta, OFF par défaut · registre local persistant + override personnel Non-IA) ---------- */
const AI_REG_KEY = 'cloudfm.aireg.v1';
let aiReg = (() => {
  const raw = load(AI_REG_KEY, null);
  return {
    // v2 : les titres notés par les anciennes règles (mot « AI » du titre, étiquettes trop larges) sont revérifiés
    ai: raw && raw.ai && typeof raw.ai === 'object' ? (raw.v >= 2 ? raw.ai : Object.fromEntries(Object.entries(raw.ai).filter(([, x]) => x && (x.reason === 'flag' || (x.reason === 'fakeprint' && x.prob >= 0.9))))) : {},
    v: 2,
    allow: raw && raw.allow && typeof raw.allow === 'object' ? raw.allow : {},
  };
})();
let aiRegVer = 1, aiBlockTs = 0, aiBlockId = null;
function saveAiReg() {
  for (const bucket of [aiReg.ai, aiReg.allow]) {
    const keys = Object.keys(bucket);
    if (keys.length > 4000) {
      keys.sort((a, b) => ((bucket[a] && bucket[a].ts) || 0) - ((bucket[b] && bucket[b].ts) || 0));
      for (let i = 0; i < keys.length - 3500; i++) delete bucket[keys[i]];
    }
  }
  store(AI_REG_KEY, aiReg);
}
function isAiPersonalAllowed(id) { return id != null && !!aiReg.allow[String(id)]; }
function isAiRegistered(id) { if (id == null) return false; const k = String(id); return !!aiReg.ai[k] && !aiReg.allow[k]; }
function registerAiTrack(id, reason, prob, sound) {
  if (id == null) return;
  const k = String(id);
  if (aiReg.allow[k]) return;
  const a = (sound && sound.attributes) || {};
  aiReg.ai[k] = {
    ts: Date.now(),
    reason: reason || 'ai',
    prob: typeof prob === 'number' ? +prob.toFixed(3) : 1,
    title: a.title || '',
    artist: (a.publisher_metadata && a.publisher_metadata.artist) || (a.user && a.user.username) || '',
  };
  aiRegVer++;
  saveAiReg();
  if (CF.onQueue) CF.onQueue();
}
function setAiNotAiLabel(id, isNotAi, meta) {
  if (id == null) return false;
  const k = String(id);
  if (isNotAi) {
    delete aiReg.ai[k];
    aiReg.allow[k] = { ts: Date.now(), title: (meta && meta.title) || '', artist: (meta && meta.artist) || '' };
    aiCache.delete(id); aiCache.delete(k);
    if (String(A.id) === k) stopAiScan();
  } else {
    delete aiReg.allow[k];
    aiCache.delete(id); aiCache.delete(k);
  }
  aiRegVer++;
  saveAiReg();
  if (CF.onQueue) CF.onQueue();
  return true;
}
function clearAiRegistry() {
  aiReg = { ai: {}, allow: {}, v: 2 };
  aiCache.clear();
  aiRegVer++;
  store(AI_REG_KEY, aiReg);
  if (CF.onQueue) CF.onQueue();
}
const aiCache = new Map(), aiUserCache = new Map();
let aiScanTmr = 0, aiScanTok = 0, aiConsecSkips = 0, aiResetOkTmr = 0, aiActiveSpy = null, aiLastDiag = null, aiVotes = null;
CF.aiLast = () => aiLastDiag; CF.aiVotes = () => aiVotes;
CF.isAiRegistered = isAiRegistered;
CF.isAiPersonalAllowed = isAiPersonalAllowed;
CF.setAiNotAiLabel = setAiNotAiLabel;
CF.clearAiRegistry = clearAiRegistry;
/* Le titre ne compte JAMAIS : « ai » est un mot en portugais, vietnamien, japonais ou français, « suno » en hindi, et Ai Otsuka ou SunO sont de vrais artistes.
   Seules preuves : ce que déclare celui qui publie (description, étiquettes), ce que disent plusieurs auditeurs, ou l'analyse du son. */
const AI_ERA = Date.UTC(2023, 0, 1); // avant : ni Suno, ni Udio, ni reprises par IA
const AI_NEG_RE = /\b(?:no|not|non|isn['’]?t|wasn['’]?t|never|anti|without|zero|fuck|ban|against|sans|pas\s+d['’e])(?:\s+(?:actually|really|an?|any|at\s+all|made|created|generated|produced|composed|using|with|by|use\s+of)){0,3}\s*[-–—]?\s*(?:ai[\s-]+(?:generated|music|song|track|cover|vocals?)|suno(?:\.(?:ai|com)|\s*(?:ai|v\d))?|udio(?:\.com|\s*(?:ai|v\d))?|ai|a\.i\.|ia|generated)\b|\b(?:ai|a\.i\.)[\s-]*free\b/gi;
/* pochette, clip ou paroles faits par IA : la musique, elle, peut être vraie */
const AI_PIC = '(?:art\\s?works?|cover\\s*art|art|images?|visuals?|videos?|pictures?|photos?|pics?|thumbnails?|clip|animation)';
const AI_PIC_RE = new RegExp(`\\b${AI_PIC}\\b[^.,;|\\n!]{0,25}\\b(?:ai|a\\.i\\.|artificial\\s+intelligence)\\b(?:[\\s-]+generated)?|\\b(?:ai|a\\.i\\.)[\\s-]+(?:generated\\s+)?${AI_PIC}\\b`, 'gi');
const AI_URL_RE = /\b(?:suno\.ai|suno\.com|udio\.com|riffusion\.com|boomy\.com|mubert\.com|soundraw\.io|aiva\.ai|stableaudio\.com|sonauto\.ai|beatoven\.ai|producer\.ai|aimusic\.so|makemusic\.ai|splashpro\.com|tuneflow\.com)\b/i;
const AI_MADE_RE = /\b(?:made|created|generated|produced|composed|written|built|synthesized)\s+(?:with|using|via|in|on)\s+(?:the\s+(?:(?:help|power)\s+of\s+)?)?(?:suno|udio|riffusion|boomy|mubert|soundraw|aiva|musicgen|audiocraft|stable\s*audio|sonauto|ace-step|heartmula|songbloom|ai|a\.i\.|artificial\s+intelligence)(?![\w'’])|\b(?:made|created|generated)\s+by\s+(?:suno|udio|ai|a\.i\.|artificial\s+intelligence)(?![\w'’])|\b(?:avec|mit|con|com)\s+(?:suno|udio)\b|\b(?:générée?s?|creada?|generad[oa]s?|gerad[oa]s?|generat[oaei]|erstellt|generiert)\s+(?:par|avec|con|por|com|mit|da|von)\s+(?:l['’]|une\s+|una\s+|uma\s+)?(?:IA|KI|intelligence\s+artificielle|inteligencia\s+artificial|inteligência\s+artificial|intelligenza\s+artificiale)\b|\bKI[\s-]generiert/i;
const AI_TOOL_RE = /\b(?:suno\s*(?:ai\b|ia\b|v\d(?:\.\d)?\b)|udio\s*(?:ai\b|v\d(?:\.\d)?\b)|riffusion\b|stable\s*audio\b|musicgen\b|audiocraft\b|ace-step\b|heartmula\b|songbloom\b|sonauto\b)/i;
const AI_HASH_RE = /(?:^|[\s,])#(?:suno_?(?:ai|music|v\d)|udio(?:_?ai|_?music)?|ai_?music|ai_?song|ai_?generated(?:music)?|ai_?cover|ai_?vocals?|ai_?voice|generative_?ai|riffusion|musicgen|stable_?audio|boomy|mubert)\b/i;
const AI_PHRASE_RE = /\b(?:ai|a\.i\.)[\s-]+generated\b|\b(?:100\s*%|fully|entirely)\s*(?:ai|a\.i\.)(?![\w'’])|\bartificial\s+intelligence\s+(?:music|song|track|cover|vocals?)\b/i;
const AI_NAME_RE = /(?:^|[^\w@])(?:AI|A\.I\.)[\s-]+(?:[Mm]usic|MUSIC|[Cc]over|COVER|[Vv]ocals?|VOCALS?|[Vv]oice|VOICE|[Ss]ong|SONG|[Vv]ersion|VERSION)\b(?!\s*(?:remov|separat|isolat|extract|co[\s-]?(?:produc|writ)|about|by\s+AI\b|maker|generator|app\b))/; // majuscules exigées : « yêu ai cover », « Otsuka Ai cover » n'en sont pas
const AI_TAG_RE = /^(?:(?:ai|a\.i\.)[\s_-]*(?:music|covers?|songs?|generated(?:\s+music)?|vocals?|voice|rap|pop|beats?|artist)|(?:suno|udio)[\s_-]*(?:ai|music|v\d(?:\.\d)?)|udio|generative\s*ai|artificial\s+intelligence(?:\s+music)?|made\s+with\s+(?:ai|suno|udio)|riffusion)$/i;
const AI_BIO_RE = /\b(?:(?:ai|a\.i\.)[\s-]+generated\s+(?:music|songs?|tracks?)|ai\s+music\s+(?:channel|project|creator|artist|lab|radio|studio|producer)|all\s+(?:my\s+|our\s+|the\s+)?(?:songs?|tracks?|music)\s+(?:(?:is|are)\s+)?(?:made|created|generated)\s+(?:with|by|using)\s+(?:ai|suno|udio))\b/i;
const AI_HINT_RE = /\b(?:suno|udio)\b|\bai[\s-]+(?:artist|producer|music|generated)\b/i;
function stripAiNeg(txt) {
  return String(txt || '').replace(AI_PIC_RE, ' ').replace(AI_NEG_RE, ' ');
}
const aiTags = l => (String(l || '').match(/"[^"]+"|\S+/g) || []).map(x => x.replace(/^"|"$/g, '').replace(/^#/, '').trim());
/* mis en ligne avant 2023 : ne peut pas venir d'un générateur (l'année du code ISRC, elle, est souvent fausse : on ne s'y fie pas) */
function aiCanBe(a) { const d = Date.parse(a.created_at || ''); return !d || d >= AI_ERA; }
function detectKnownAiMeta(s) {
  if (!s) return null;
  const a = s.attributes || s || {};
  const pm = a.publisher_metadata || {};
  if (a.ai_generated === true || a.is_ai_generated === true || pm.ai_generated === true || pm.is_ai_generated === true) {
    return { sure: true, reason: 'flag' };
  }
  if (!aiCanBe(a)) return null;
  const tags = aiTags(a.tag_list), own = stripAiNeg(a.description), full = String(a.description || '').replace(AI_PIC_RE, ' ');
  if (AI_URL_RE.test(own) || AI_URL_RE.test(String(a.purchase_url || ''))) return { sure: true, reason: 'platform' };
  const said = [own, stripAiNeg(a.genre), stripAiNeg(a.label_name)].join(' \n ');
  if (AI_MADE_RE.test(own) || AI_TOOL_RE.test(said) || AI_HASH_RE.test(own) || AI_PHRASE_RE.test(own) || AI_NAME_RE.test(own)
    || AI_TAG_RE.test(String(a.genre || '').trim()) || /^(?:AI|A\.I\.)$/.test(String(a.genre || '').trim()) || tags.some(t => AI_TAG_RE.test(t))) {
    return own !== full ? { sure: false, reason: 'hint' } : { sure: true, reason: 'meta' }; // « not actually AI generated » : on laisse l'analyse du son décider
  }
  return AI_HINT_RE.test(said + ' ' + tags.join(' ')) ? { sure: false, reason: 'hint' } : null;
}
/* ---------- ce que disent les auditeurs : « AI slop », « it's AI »… ----------
   Seules comptent les affirmations : ni les questions, ni « not AI », ni les mots français, portugais ou japonais « ai ».
   Mesuré sur 555 titres ordinaires (75 000 commentaires) : jamais plus d'une voix par titre. */
const AIC = '(?:a\\.\\s?i\\.?|ai)(?![\\w\'’])', AIC_L = '(?<![\\w\'’.@#-])';
const AIC_NO = new RegExp(`\\b(?:no|not|non|isn'?t|isn’t|ain'?t|ain’t|ain|aint|never|without|nothing|wasn'?t|don'?t|doesn'?t|can'?t|better than|beats?|if|whether|maybe|says?|said|saying|sayin|think(?:s|ing)?|thought|cry(?:ing|in)?|calling|called|complaining|accus\\w+)\\b[^.!\\n]{0,34}${AIC_L}${AIC}|${AIC_L}${AIC}\\s+(?:or|could(?:n.?t)?|can(?:.?t|not)?|will|would|won.?t|is\\s+(?:taking|gonna|going|coming)|take\\s*over|overview|mastering)\\b`, 'i');
const AIC_YES = new RegExp([
  `^[^\\p{L}]*${AIC}[^\\p{L}]*$`,
  `${AIC_L}${AIC}[\\s-]+(?:slop|garbage|trash|generated|gen|music|song|vocals?|voices?|sh[iy]+t?|ahh?|asf?|made|beat|cover|track|crap|bull\\w*|rap|artist|bs|detected|lyrics|flow)\\b`,
  `\\b(?:is|it'?s|it’s|its|this|that'?s|that’s|dats|ts|all|pure|fully|full|100%|definitely|obviously|clearly|literally|just|straight|made (?:with|by|in|using)|us(?:ed|es|ing)|sounds? like|even with|even tho(?:ugh)?|f[u*]ck (?:the|this|ur|your)?)\\s+(?:(?:so|all|an?|the|100%?|fully|full|definitely|obviously|clearly|literally|just|shit|sh[iy]+|fuckin\\w*|fucking|song|track|made (?:with|by)|his|her|some)\\s+){0,3}${AIC}`,
  `\\b(?:made (?:with|by|in|on)|from|used|using|it'?s|is|pure)\\s+(?:suno|udio)\\b|\\bsuno\\s+(?:ai|slop|ahh?|type|v\\d)\\b`,
].join('|'), 'iu');
function aiCommentVotes(list) {
  const yes = new Set(), no = new Set(), who = new Set();
  for (const c of list) {
    const t = String((c && c.body) || '').normalize('NFKC').slice(0, 300), u = c.user_id || (c.user && c.user.id) || t; who.add(u);
    if (!/\bai\b|a\.\s?i\b|suno|udio/i.test(t)) continue;
    if (AIC_NO.test(t)) { if (/\b(?:not|isn.?t|ain.?t|never|no)\b/i.test(t)) no.add(u); continue; }
    if (/\?/.test(t) || !AIC_YES.test(t)) continue;
    yes.add(u);
  }
  return { yes: yes.size, no: no.size, n: who.size };
}
function aiListenersSure(v) { return v.yes >= 2 * v.no && ((v.yes >= 4 && v.yes >= v.n * 0.03) || (v.yes >= 3 && v.yes >= v.n * 0.08)); }
async function aiListeners(id, count) {
  const q = offset => api(`tracks/${id}/comments`, { threaded: 0, filter_replies: 0, limit: 200, offset }, 1);
  try {
    const r = await q(0), l = (r && r.collection) || []; let v = aiCommentVotes(l);
    if (!aiListenersSure(v) && v.yes >= 2 && count > 200 && r.next_href) { const m = /[?&]offset=([^&]+)/.exec(r.next_href), p = m && await q(decodeURIComponent(m[1])); if (p && p.collection) v = aiCommentVotes(l.concat(p.collection)); }
    return v;
  } catch (e) { return null; }
}
/* profil du créateur : 2 = il dit ne publier que de l'IA, 1 = il a un compte Suno/Udio (simple indice), 0 = rien */
async function checkCreatorAi(uid) {
  if (!uid || !X.ok) return 0;
  if (aiUserCache.has(uid)) return aiUserCache.get(uid);
  try {
    const [u, wps] = await Promise.all([
      api('users/' + uid, undefined, 1).catch(() => null),
      api('users/' + uid + '/web-profiles', undefined, 1).catch(() => null),
    ]);
    let isAi = 0;
    if (u && u.description) {
      const bc = stripAiNeg(u.description);
      if (AI_BIO_RE.test(bc) || AI_MADE_RE.test(bc)) isAi = 2; else if (AI_URL_RE.test(bc) || AI_TOOL_RE.test(bc)) isAi = 1;
    }
    if (!isAi && Array.isArray(wps)) {
      for (const wp of wps) {
        if (wp && wp.url && AI_URL_RE.test(String(wp.url))) { isAi = 1; break; }
      }
    }
    aiUserCache.set(uid, isAi);
    if (aiUserCache.size > 400) { const fk = aiUserCache.keys().next().value; if (fk != null) aiUserCache.delete(fk); }
    return isAi;
  } catch (e) {
    return 0;
  }
}
function stopAiScan() {
  clearTimeout(aiScanTmr); aiScanTmr = 0;
  clearTimeout(aiResetOkTmr); aiResetOkTmr = 0;
  aiScanTok++;
  if (aiActiveSpy) {
    try { aiActiveSpy.port.onmessage = null; aiActiveSpy.port.postMessage({ on: false }); } catch (e) {}
    aiActiveSpy = null;
  }
}
function getAiSpy(ctx) {
  if (!ctx || ctx.state === 'closed') return null;
  const c = chain(ctx);
  if (!c.ready) return null;
  if (!c.aiSpy) {
    try {
      const spy = new AudioWorkletNode(ctx, 'cloudfm-aispy', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
      const sink = ctx.createGain();
      sink.gain.value = 0;
      link(c.scIn, spy);
      link(spy, sink);
      link(sink, ctx.destination);
      c.aiSpy = spy;
      c.aiSink = sink;
    } catch (e) { return null; }
  }
  return c.aiSpy;
}
async function resamplePcmTo16k(chunks, totalSamples, srcRate, captureRate) {
  const rate = clamp(isFinite(captureRate) && captureRate > 0.2 ? captureRate : 1, 0.5, 2.0);
  const outLen = Math.floor((totalSamples / srcRate) * rate * 16000);
  if (outLen < AI_FP_N + 4096) return null;
  const OffCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OffCtx) return null;
  const off = new OffCtx(1, outLen, 16000);
  const buf = off.createBuffer(1, totalSamples, srcRate);
  const ch = buf.getChannelData(0);
  let p = 0;
  for (const ck of chunks) { ch.set(ck, p); p += ck.length; }
  const src = off.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = 1 / rate;
  src.connect(off.destination);
  src.start(0);
  const rendered = await off.startRendering();
  return rendered.getChannelData(0);
}
/* prochain titre de la file qui n'est pas noté IA (la file reprend au début si elle tourne en boucle) */
function aiNextItem(from) {
  const q = X.pm.getQueue(); if (!q || !q.length) return null;
  const n = q.length, i = q.indexOf(from), loop = getRepeat() === 'all', ok = it => { const x = it && it.sound ? idOf(it.sound) : null; return x != null && !isAiRegistered(x); };
  for (let k = i + 1; k < n; k++) if (ok(q.at(k))) return q.at(k);
  if (loop) for (let k = 0; k < i; k++) if (ok(q.at(k))) return q.at(k);
  return null;
}
/* un titre IA ne s'arrête jamais sur une pause : titre suivant de la file, sinon un titre proche proposé par SoundCloud */
let aiGoTok = 0;
async function aiGoOn(id) {
  const tok = ++aiGoTok, still = () => tok === aiGoTok && S.aiSkip && String(A.id) === String(id);
  let nx = aiNextItem(X.pm.getCurrentQueueItem());
  /* la file de SoundCloud se remplit au fur et à mesure : on lui demande la suite avant de chercher ailleurs */
  for (let k = 0; !nx && k < 30 && typeof X.pm.hasMoreAhead === 'function' && X.pm.hasMoreAhead(); k++) {
    try { X.pm.pullNext(10); } catch (e) { break; }
    await new Promise(r => setTimeout(r, 120)); if (!still()) return;
    nx = aiNextItem(X.pm.getCurrentQueueItem());
  }
  if (nx) { X.pm.setCurrentItem(nx, { userInitiated: false }); X.pm.playCurrent({ userInitiated: false }); return; }
  let r = null, list = [];
  if (++aiConsecSkips <= 10) try { r = await api(`tracks/${id}/related`, { limit: 40 }, 2); } catch (e) {}
  if (!still()) return;
  list = ((r && r.collection) || []).filter(t => isFreePlayableRaw(t) && !isAiRegistered(t.id) && !(detectKnownAiMeta(t) || {}).sure);
  for (const raw of list) if (playSolo(raw)) return;
  aiConsecSkips = 0; toast(tr('aiSkipLimit'), 3200); pause();
}
function aiLeave(id, s, key) {
  stopAiScan();
  if (A.el && !A.el.paused) try { pause0.call(A.el); } catch (e) {}
  const now = Date.now();
  if (aiBlockId === String(id) && now - aiBlockTs < 350) return;
  aiBlockId = String(id); aiBlockTs = now;
  const ttl = (s && s.attributes && s.attributes.title) || (aiReg.ai[String(id)] && aiReg.ai[String(id)].title) || '';
  toast(ttl ? `${tr(key)} · ${ttl.slice(0, 36)}` : tr(key), 2800);
  aiGoOn(id);
}
function blockRegisteredAi(id, s) { if (S.aiSkip && id != null && isAiRegistered(id)) aiLeave(id, s, 'aiBlocked'); }
function skipAiTrack(id, reason, prob) {
  if (!S.aiSkip || A.id !== id || isAiPersonalAllowed(id)) return;
  const s = snd();
  registerAiTrack(id, reason, prob, s);
  aiCache.set(id, { isAi: true, reason, prob: prob || 1 });
  aiLastDiag = { id, isAi: true, reason, prob: prob || 1 };
  if (aiCache.size > 400) { const fk = aiCache.keys().next().value; if (fk != null) aiCache.delete(fk); }
  aiLeave(id, s, 'aiSkipped');
}
function startAiCheck(s, id) {
  stopAiScan();
  if (!S.aiSkip || !s || !id || isAiPersonalAllowed(id)) return;
  if (isAiRegistered(id)) {
    const rec = aiReg.ai[String(id)] || {};
    aiLastDiag = { id, isAi: true, reason: rec.reason || 'registered', prob: rec.prob || 1 };
    blockRegisteredAi(id, s);
    return;
  }
  const cached = aiCache.get(id);
  if (cached) {
    aiLastDiag = Object.assign({ id }, cached);
    if (cached.isAi) { registerAiTrack(id, cached.reason, cached.prob, s); blockRegisteredAi(id, s); }
    else aiResetOkTmr = setTimeout(() => { if (A.id === id) aiConsecSkips = 0; }, 10000);
    return;
  }
  const known = detectKnownAiMeta(s);
  if (known && known.sure) {
    registerAiTrack(id, known.reason, 1, s);
    aiCache.set(id, { isAi: true, reason: known.reason, prob: 1 });
    setTimeout(() => skipAiTrack(id, known.reason, 1), 20);
    return;
  }
  const at = s.attributes || {};
  if (!aiCanBe(at)) { // trop ancien pour être de l'IA : rien à analyser
    aiCache.set(id, { isAi: false, reason: 'old', prob: 0 }); aiLastDiag = { id, isAi: false, reason: 'old', prob: 0 };
    aiResetOkTmr = setTimeout(() => { if (A.id === id) aiConsecSkips = 0; }, 10000);
    return;
  }
  const tok = ++aiScanTok, live = () => tok === aiScanTok && S.aiSkip && A.id === id && !isAiPersonalAllowed(id);
  let hint = !!known; // un indice ne suffit jamais : il rend seulement l'analyse du son un peu moins exigeante
  // Couche 1B : profil du créateur (en cache par artiste)
  const uid = at.user && at.user.id;
  if (uid) checkCreatorAi(uid).then(k => { if (!k || !live()) return; if (k === 2) skipAiTrack(id, 'creator', 1); else hint = true; });
  // Couche 1C : les auditeurs (lus une seconde plus tard : zapper vite ne demande rien à SoundCloud)
  if (at.commentable !== false && !(at.comment_count < 3)) setTimeout(() => {
    if (live()) aiListeners(id, at.comment_count || 0).then(v => { if (!v || !live()) return; aiVotes = v; if (aiListenersSure(v)) skipAiTrack(id, 'listeners', 1); else if (v.yes >= 2 && v.yes > v.no) hint = true; });
  }, 1000);
  // Couche 2 : capture PCM pré-DSP + Fakeprint ISMIR 2025 (compensé vitesse/pitch, 3 paliers)
  const beginAudioTap = () => {
    if (tok !== aiScanTok || !S.aiSkip || A.id !== id || isAiPersonalAllowed(id)) return;
    if (!A.ctx || A.ctx.state === 'closed') { aiScanTmr = setTimeout(beginAudioTap, 450); return; }
    const c = chain(A.ctx);
    if (!c.ready) {
      if (c.load) c.load.then(() => { if (tok === aiScanTok) beginAudioTap(); }, () => {});
      else aiScanTmr = setTimeout(beginAudioTap, 450);
      return;
    }
    const spy = getAiSpy(A.ctx);
    if (!spy) return;
    const srcRate = A.ctx.sampleRate || 44100;
    const stage1Need = Math.round(srcRate * 6.0);
    const stage2Need = Math.round(srcRate * 13.0);
    const stage3Need = Math.round(srcRate * 24.0);
    let chunks = [], total = 0, captureRate = (A.el && A.el.playbackRate) || 1, stageDone = 0, busyEval = false;
    const evalStage = async (stageIdx, thr, isFinal) => {
      if (busyEval || tok !== aiScanTok) return;
      busyEval = true;
      const snapChunks = chunks.slice(), snapTotal = total, snapRate = captureRate;
      try {
        const pcm16k = await resamplePcmTo16k(snapChunks, snapTotal, srcRate, snapRate);
        if (tok !== aiScanTok || !S.aiSkip || A.id !== id || isAiPersonalAllowed(id)) return;
        const res = pcm16k ? aiFakeprintScore(pcm16k) : null;
        const need = hint ? thr[1] : thr[0];
        if (res) aiLastDiag = { id, isAi: false, stage: stageIdx, prob: res.prob, logit: res.logit, frames: res.frames, hint };
        if (res && res.prob >= need) {
          skipAiTrack(id, 'fakeprint', res.prob);
          return;
        }
        if (isFinal) {
          stopAiScan();
          aiCache.set(id, { isAi: false, reason: 'clean', prob: res ? res.prob : 0 });
          if (aiCache.size > 400) { const fk = aiCache.keys().next().value; if (fk != null) aiCache.delete(fk); }
          aiConsecSkips = 0;
        }
      } catch (e) {
        if (isFinal) stopAiScan();
      } finally {
        busyEval = false;
      }
    };
    aiActiveSpy = spy;
    spy.port.onmessage = ({ data: d }) => {
      if (!d || d.tok !== tok || tok !== aiScanTok || !S.aiSkip || A.id !== id || !d.pcm) return;
      if (!A.playing || !A.el || A.el.paused || A.scr) return;
      const curRate = A.el.playbackRate || 1;
      if (Math.abs(curRate - captureRate) > 0.002) {
        chunks = []; total = 0; captureRate = curRate; stageDone = 0;
        return;
      }
      // Ignore les trames quasi silencieuses (intro vide, pause)
      const pcm = d.pcm;
      let sq = 0;
      for (let i = 0; i < pcm.length; i += 8) sq += pcm[i] * pcm[i];
      if (sq / (pcm.length / 8) < 0.00003) return;
      chunks.push(pcm);
      total += pcm.length;
      if (stageDone < 1 && total >= stage1Need) {
        stageDone = 1;
        evalStage(1, [0.97, 0.9], false);
      } else if (stageDone < 2 && total >= stage2Need) {
        stageDone = 2;
        evalStage(2, [0.93, 0.8], false);
      } else if (stageDone < 3 && total >= stage3Need) {
        stageDone = 3;
        try { spy.port.postMessage({ on: false }); } catch (e) {}
        evalStage(3, [0.9, 0.7], true);
      }
    };
    try { spy.port.postMessage({ on: true, tok }); } catch (e) {}
  };
  aiScanTmr = setTimeout(beginAudioTap, 700);
}
CF.onAiSkipPref = () => {
  if (S.aiSkip) {
    aiConsecSkips = 0;
    if (A.id) startAiCheck(snd(), A.id);
  } else {
    stopAiScan();
  }
};

/* ---------- Go- & Trouver une alternative gratuite exacte (100 % strict SoundCloud) ---------- */
const ALT_MOD_RULES = [
  ['remix', /\b(?:re[\s-]?mix(?:ed)?|rmx)\b/i],
  ['edit', /\b(?:edit(?:ed)?|re[\s-]?edit)\b/i],
  ['mashup', /\b(?:mash[\s-]?up|megamix|medley)\b/i],
  ['spedup', /\b(?:sp(?:eed|ed)[\s-]?up|fast(?:er)?\s*ver(?:sion)?|accelerated|1\.25x|1\.5x|2x)\b/i],
  ['slowed', /\b(?:slowed(?:\s*(?:down|&|\+|and)?\s*reverb(?:ed)?)?|slowedreverb|slowedandreverb|slw|super[\s-]?slowed)\b/i],
  ['reverb', /\b(?:reverb(?:ed)?)\b/i],
  ['nightcore', /\b(?:night[\s-]?core|day[\s-]?core|anti[\s-]?nightcore)\b/i],
  ['8d', /\b(?:[348]d|16d|32d|360d)[\s-]*(?:audio|sound|music|version|mix)?\b/i],
  ['instrumental', /\b(?:instrumental|inst\.?|karaoke|minus\s*one|backing\s*track|type\s*beat|beat\s*only|no\s*vocals?)\b/i],
  ['acapella', /\b(?:a[\s-]?c+ap+el+a|vocals?\s*only)\b/i],
  ['cover', /\b(?:covers?|covered|covering|tribute|rendition|reprise|sung\s+by|performed\s+by|fingerstyle|music\s*box|lullaby|string\s+quartet|8[\s-]?bit|chiptune|midi|(?:piano|guitar|violin|cello|ukulele|harp|flute|sax(?:ophone)?|drum|bass|vocal|acoustic|orchestral|symphonic|metal|rock|jazz)\s+(?:ver(?:sion)?|covers?|rendition))\b/i],
  ['live', /\b(?:live(?:\s+(?:at|in|from|on|session|performance|version|recording))?|unplugged|concert|tiny\s*desk|colors\s*show|boiler\s*room)\b/i],
  ['bootleg', /\b(?:bootleg|flip|rework|remake|refix|vip(?:\s*mix)?|dub\s*(?:mix|ver(?:sion)?)|club\s*mix|extended(?:\s*mix|\s*ver(?:sion)?)?|dj\s*(?:mix|set)|blend)\b/i],
  ['bassboosted', /\b(?:bass[\s-]?boost(?:ed)?|earrape|distorted)\b/i],
  ['chopped', /\b(?:chopped|screwed|slopped)\b/i],
  ['pitched', /\b(?:pitched(?:\s*(?:up|down))?|high\s*pitch|low\s*pitch|deep\s*voice|chipmunk|432\s*hz|528\s*hz)\b/i],
  ['lofi', /\b(?:lo[\s-]?fi|vaporwave|synthwave|(?:phonk|drill|jersey\s*club|hardstyle|techno|house|dnb|trap|dubstep|drum\s*and\s*bass)\s*(?:remix|edit|ver(?:sion)?|flip|bootleg))\b/i],
  ['acoustic', /\b(?:acoustic|stripped|demo|rough\s*mix|alternate\s*(?:take|version|mix)|alt\s*ver(?:sion)?)\b/i],
  ['clean', /\b(?:clean\s*ver(?:sion)?|censored|radio\s*edit|kidz\s*bop|\(clean\)|\[clean\])\b/i],
  ['muffled', /\b(?:muffled|underwater|bathroom|car\s*test|in\s*another\s*room|rain\s*sounds)\b/i],
  ['ai', /\b(?:ai[\s-]*(?:cover|voice|version|remake)|suno|udio)\b/i],
  ['snippet', /\b(?:snippet|preview|teaser|intro\s*only|loop(?:ed)?|1\s*hour|10\s*hours?)\b/i],
];
const ALT_TAG_MOD_KEYS = new Set(['remix', 'mashup', 'spedup', 'slowed', 'reverb', 'nightcore', '8d', 'instrumental', 'acapella', 'cover', 'bootleg', 'bassboosted', 'chopped', 'pitched', 'ai', 'snippet']);
const ALT_COVER_NEG_RE = /\b(?:no|not|non|never|pas)\s+(?:a\s+|an\s+|un\s+|une\s+)?(?:covers?|remix|edit|mashup|bootleg|tribute)\b/gi;
const ALT_COVER_DESC_RE = /\b(?:my\s+cover|a\s+cover|this\s+cover|full\s+cover|cover\s+(?:of|by|version|song)|covered\s+by|i\s+covered|we\s+covered|i\s+sang|my\s+rendition|rendition\s+of|reprise\s+(?:de|du|d['’]|par)|tribute\s+to|performed\s+by\s+me|sung\s+by\s+me|recorded\s+my\s+own|karaoke\s+version|#covers?\b|(?:vocal|piano|guitar|acoustic|drum|bass|violin|cello|ukulele|flute|sax|metal|rock|jazz|pop|rap|ai|english|french|spanish|korean|japanese)\s+cover)\b/i;
const ALT_COVER_SLUG_RE = /(?:^|[-_])(?:covers?|covered|tribute|rendition|reprise|karaoke|fingerstyle)(?:$|[-_])/i;
const ALT_COVER_USER_RE = /(?:^|[\s._-])(?:covers?|tribute|karaoke|instrumentals?|remixes?|nightcore|slowed|spedup|speedup|reverb|mashups?|bootlegs?|8d)(?:$|[\s._-])/i;
const ALT_BENIGN_PARENS = /\s*[\(\[]\s*(?:official(?:\s+(?:audio|video|music\s*video|lyric\s*video|visualizer|track|release))?|audio|music\s*video|lyric\s*video|lyrics|visualizer|hq|hd|4k|cdq|explicit|original(?:\s+(?:mix|version))?|album\s*version|single\s*version|full(?:\s+(?:song|version|track))?|free\s*download|out\s*now|mastered|(?:19|20)\d{2}\s+remaster(?:ed)?|remaster(?:ed)?(?:\s+(?:19|20)\d{2})?)\s*[\)\]]/gi;
const ALT_BENIGN_TAIL = /\s*[-–—]\s*(?:official(?:\s+(?:audio|video|music\s*video|lyric\s*video))?|remaster(?:ed)?(?:\s+(?:19|20)\d{2})?|(?:19|20)\d{2}\s+remaster(?:ed)?|album\s*version|single\s*version)\s*$/i;

function normAltBase(str) {
  return String(str || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’‘`]/g, '')
    .replace(/\b(?:featuring|feat\.?|ft\.?)\b/g, 'feat')
    .replace(/\s*(?:&|\+)\s*/g, ' & ')
    .replace(/\band\b/g, '&')
    .replace(/[^\p{L}\p{N}&]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function normAltTitle(str) {
  let s = String(str || '');
  let prev;
  do {
    prev = s;
    s = s.replace(ALT_BENIGN_PARENS, ' ').replace(ALT_BENIGN_TAIL, '');
  } while (s !== prev);
  return normAltBase(s);
}
function normAltArtist(str) {
  return normAltBase(String(str || '').replace(/\s*-\s*Topic$/i, ''));
}
function sameAltArtist(a, b) {
  const na = normAltArtist(a), nb = normAltArtist(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const ca = na.replace(/\s+/g, ''), cb = nb.replace(/\s+/g, '');
  return ca.length >= 4 && ca === cb;
}
function extractAltMods(str, tagsOnly) {
  const out = new Set();
  const text = String(str || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  if (!text) return out;
  for (let i = 0; i < ALT_MOD_RULES.length; i++) {
    const [k, re] = ALT_MOD_RULES[i];
    if (tagsOnly && !ALT_TAG_MOD_KEYS.has(k)) continue;
    if (re.test(text)) out.add(k);
  }
  return out;
}
function splitAltCandidates(rawTitle) {
  const t = String(rawTitle || '').trim();
  const pairs = [];
  const seps = [/\s+[-–—|]\s+/g, /\s*[–—]\s*/g, /:\s+/g, /\s+by\s+/gi];
  for (const re of seps) {
    re.lastIndex = 0;
    const idxs = [];
    let m;
    while ((m = re.exec(t))) idxs.push([m.index, m.index + m[0].length]);
    if (!idxs.length) continue;
    const pick = idxs.length === 1 ? [idxs[0]] : [idxs[0], idxs[idxs.length - 1]];
    for (const [s, e] of pick) {
      const l = t.slice(0, s).trim(), r = t.slice(e).trim();
      if (l && r) pairs.push([l, r]);
    }
  }
  return pairs;
}
function isGoPlusSnippet(s) {
  if (!s) return false;
  try { if (typeof s.isSnippetized === 'function' && s.isSnippetized()) return true; } catch (e) {}
  const a = s.attributes || s;
  if (!a) return false;
  if (String(a.policy || '').toUpperCase() === 'SNIP') return true;
  const d = Number(a.duration) || 0, fd = Number(a.full_duration) || 0;
  return fd > 45000 && d > 0 && d <= 31500 && d < fd * 0.5;
}
function isFreePlayableRaw(c) {
  if (!c || !c.id) return false;
  if (c.streamable === false) return false;
  const pol = String(c.policy || '').toUpperCase();
  if (pol === 'SNIP' || pol === 'BLOCK') return false;
  const d = Number(c.duration) || 0, fd = Number(c.full_duration) || 0;
  if (fd > 45000 && d > 0 && d < fd * 0.85) return false;
  if (d > 0 && d <= 31500 && (!fd || fd > 45000)) return false;
  return true;
}
/* « Titre (feat. X) » : le titre seul, et les invités à part */
function playSolo(raw) {
  if (!X.ok || !X.pm || !X.Sound || !X.Item) return false;
  const s = new X.Sound(raw, { parse: true });
  /* @@GO_START@@ */goRefresh();/* @@GO_END@@ */
  if (!playable(s)) { try { s.release(); } catch (e) {} return false; }
  const it = new X.Item({}, { contextSnapshot: { restoreUrl: location.pathname }, originalModel: s, queryPosition: 0, sound: s, sourceInfo: {}, index: 0 });
  own = true;
  try { X.pm.replaceQueue([it], 0, { userInitiated: true }); } finally { own = false; }
  for (const x of [it, s]) try { x.release(); } catch (e) {}
  try { X.pm.playCurrent({ userInitiated: true }); } catch (e) {}
  onTrack();
  if (CF.onQueue) CF.onQueue();
  return true;
}
/* @@GO_START@@ */
const ALT_FEAT = /\s*[\(\[]\s*(?:featuring|feat\.?|ft\.?|with(?![^\)\]]*\b(?:re)?mix\b))\s+([^\)\]]+)[\)\]]|\s+(?:featuring|feat\.?|ft\.?)\s+([^\(\)\[\]]+?)(?=\s*(?:[\(\[]|\s[-–—|]\s|$))/gi;
const altNames = str => String(str || '').split(/\s*(?:,|&|\+|;|\/|\bx\b|\band\b|\bfeat\.?|\bft\.?)\s*/i).map(normAltArtist).filter(n => n.length > 1);
function splitAltFeat(str) {
  const feats = [], title = String(str || '').replace(ALT_FEAT, (m, a, b) => { feats.push(...altNames(a || b)); return ' '; }).replace(/\s+/g, ' ').trim();
  return { title, feats };
}
function parseOrigAltMeta(src) {
  const a = (src && src.attributes) || src || {};
  const rawTitle = String(a.title || '').trim();
  const uploader = String((a.user && a.user.username) || '').trim();
  const pubArtist = String((a.publisher_metadata && a.publisher_metadata.artist) || '').trim();
  const pairs = splitAltCandidates(rawTitle);
  let artist = '', title = rawTitle;
  if (pubArtist) {
    artist = pubArtist;
    for (const [l, r] of pairs) {
      if (sameAltArtist(l, pubArtist)) { title = r; break; }
      if (sameAltArtist(r, pubArtist)) { title = l; break; }
    }
  } else if (pairs.length) {
    const [l, r] = pairs[0];
    if (sameAltArtist(r, uploader)) { artist = r; title = l; }
    else { artist = l; title = r; }
  } else {
    artist = uploader;
  }
  const nTitle = normAltTitle(title), nArtist = normAltArtist(artist), ft = splitAltFeat(title);
  return {
    core: normAltTitle(ft.title) || nTitle,
    feats: ft.feats,
    id: a.id != null ? String(a.id) : '',
    rawTitle,
    title,
    artist,
    nTitle,
    nArtist,
    mods: extractAltMods(rawTitle, false),
    fullDur: Number(a.full_duration || a.duration || 0),
    nAT: normAltTitle(artist + ' ' + title),
    nTA: normAltTitle(title + ' ' + artist),
  };
}
function matchScAlternativeCandidate(orig, cand, excludeIds) {
  if (!orig || !orig.nTitle || !orig.nArtist || !cand || !cand.id) return null;
  const cid = String(cand.id);
  if (cid === orig.id || (excludeIds && excludeIds.has(cid))) return null;
  if (!isFreePlayableRaw(cand)) return null;
  const cDur = Number(cand.full_duration || cand.duration || 0);
  if (orig.fullDur >= 45000 && cDur > 0) {
    if (cDur < Math.max(35000, orig.fullDur * 0.72)) return null;
    if (cDur > orig.fullDur * 8) return null;
  }
  const long = orig.fullDur >= 45000 && cDur > orig.fullDur * 1.45 + 30000; // le titre suivi d'un long blanc ou d'autre chose : accepté seulement si l'onde confirme
  const cTitleRaw = String(cand.title || '').trim();
  if (!cTitleRaw) return null;
  const cModsTitle = extractAltMods(cTitleRaw, false);
  for (const m of cModsTitle) if (!orig.mods.has(m)) return null;
  const cModsTags = extractAltMods([cand.tag_list || '', cand.genre || ''].join(' '), true);
  for (const m of cModsTags) if (!orig.mods.has(m)) return null;
  const cUploader = String((cand.user && cand.user.username) || '').trim();
  const cUserPerm = String((cand.user && cand.user.permalink) || '').trim();
  const cPubArtist = String((cand.publisher_metadata && cand.publisher_metadata.artist) || '').trim();
  if (!orig.mods.has('cover')) {
    if (ALT_COVER_SLUG_RE.test(String(cand.permalink || ''))) return null;
    const descClean = String(cand.description || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(ALT_COVER_NEG_RE, ' ');
    if (descClean && ALT_COVER_DESC_RE.test(descClean)) return null;
    if (!sameAltArtist(cUploader, orig.artist) && ALT_COVER_USER_RE.test(cUploader + ' ' + cUserPerm)) return null;
  }
  const related = a => altNames(a).some(n => n === orig.nArtist || orig.feats.includes(n));
  if (cPubArtist && !sameAltArtist(cPubArtist, orig.artist) && !related(cPubArtist)) return null;
  const pubMatch = !!cPubArtist && sameAltArtist(cPubArtist, orig.artist);
  const uploaderMatch = !!cUploader && sameAltArtist(cUploader, orig.artist);
  const nCTitle = normAltTitle(cTitleRaw);
  let matched = false;
  if (nCTitle === orig.nTitle && (pubMatch || uploaderMatch)) {
    matched = true;
  }
  if (!matched) {
    const pairs = splitAltCandidates(cTitleRaw);
    for (const [l, r] of pairs) {
      if ((sameAltArtist(l, orig.artist) && normAltTitle(r) === orig.nTitle) ||
          (normAltTitle(l) === orig.nTitle && sameAltArtist(r, orig.artist))) {
        matched = true;
        break;
      }
    }
  }
  if (!matched && (nCTitle === orig.nAT || nCTitle === orig.nTA)) {
    matched = true;
  }
  if (cPubArtist && !pubMatch) matched = false;
  /* même titre aux invités près (« Titre » / « Titre (feat. X) », ou mis en ligne par l'invité) : accepté seulement si l'onde le confirme */
  let loose = false;
  if (!matched) {
    const fits = t => { const f = splitAltFeat(t); return normAltTitle(f.title) === orig.core && (!f.feats.length || !orig.feats.length || f.feats.some(n => n === orig.nArtist || orig.feats.includes(n))); };
    matched = loose = (fits(cTitleRaw) && (related(cPubArtist) || related(cUploader))) || splitAltCandidates(cTitleRaw).some(([l, r]) => (related(l) && fits(r)) || (related(r) && fits(l)));
  }
  if (!matched) return null;
  return {
    cand,
    plays: Number(cand.playback_count) || 0,
    likes: Number(cand.likes_count) || 0,
    artistMeta: pubMatch ? 2 : uploaderMatch ? 1 : 0,
    long, loose, dur: cDur,
  };
}
function rankScAlternatives(orig, list, excludeIds) {
  const seen = new Set(), hits = [];
  for (const c of list || []) {
    if (!c || !c.id || seen.has(c.id)) continue;
    seen.add(c.id);
    const m = matchScAlternativeCandidate(orig, c, excludeIds);
    if (m) hits.push(m);
  }
  hits.sort((a, b) => (a.loose - b.loose) || (b.plays - a.plays) || (b.likes - a.likes) || (b.artistMeta - a.artistMeta));
  return hits;
}

/* Même enregistrement ? On compare les formes d'onde publiques des deux titres, 2 points par seconde, en les faisant glisser :
   une reprise ou un autre morceau au même nom ne colle pas, le même son mis en ligne deux fois colle dès le début. */
function altWaveAt2Hz(j, ms) {
  const s = j && j.samples, n = Math.round(ms / 500); if (!s || s.length < 200 || n < 60) return null;
  const o = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = Math.max(0, (i + 0.5) / n * s.length - 0.5), k = Math.floor(x), f = x - k; o[i] = s[k] * (1 - f) + s[Math.min(s.length - 1, k + 1)] * f; }
  return o;
}
function altWaveScore(a, b) {
  let best = { score: -1, off: 0 };
  for (let off = -60; off <= 60; off++) {
    const i0 = Math.max(0, -off), i1 = Math.min(a.length, b.length - off), n = i1 - i0; if (n < a.length * 0.7) continue;
    let sa = 0, sb = 0, aa = 0, bb = 0, ab = 0;
    for (let i = i0; i < i1; i++) { const x = a[i], y = b[i + off]; sa += x; sb += y; aa += x * x; bb += y * y; ab += x * y; }
    const d = Math.sqrt((aa - sa * sa / n) * (bb - sb * sb / n)), r = d > 0 ? (ab - sa * sb / n) / d : 0;
    if (r > best.score) best = { score: r, off: off / 2 };
  }
  return best;
}
async function verifyAlternatives(s, orig, hits) {
  const own = s && (s.attributes || s).waveform_url, maybe = []; let ref = null;
  try { ref = altWaveAt2Hz(await fetchWaveformJson(own), orig.fullDur); } catch (e) {}
  if (!ref) return hits.filter(x => !x.long && !x.loose);
  const top = hits.slice(0, 14);
  await Promise.all(top.map(async x => {
    try { const w = altWaveAt2Hz(await fetchWaveformJson(x.cand.waveform_url), x.dur); if (w) x.wave = altWaveScore(ref, w); } catch (e) {}
  }));
  const sure = top.filter(x => {
    const w = x.wave; if (!w) { if (!x.long && !x.loose) maybe.push(x); return false; }
    const start = Math.abs(w.off) <= 3;
    if ((start && w.score >= (x.loose ? 0.8 : 0.66)) || (!x.long && !x.loose && w.score >= 0.8)) {
      if (start && x.dur > orig.fullDur + 8000) x.cut = orig.fullDur + Math.max(0, w.off) * 1000 + 400; // la suite n'est pas le titre
      return true;
    }
    if (!x.long && !x.loose && w.score >= 0.42) maybe.push(x);
    return false;
  });
  for (const x of maybe) x.unsure = !x.wave || x.wave.score < 0.55;
  return [...sure, ...maybe.sort((a, b) => (a.unsure - b.unsure) || ((b.wave ? b.wave.score : 0) - (a.wave ? a.wave.score : 0)))];
}

const altCache = new Map();
const altManualSeen = new Map();
let altTok = 0;
/* formule du compte : lue dans SoundCloud lui-même (« consumer-high-tier » = Go+) */
let goMe = null, goMeWas = null;
function goPlus() {
  let plan = '';
  try {
    if (!goMe && X.R) for (const id in X.R.c) { const e = X.R.c[id].exports; for (const v of [e, e && e.default]) try { if (v && typeof v === 'object' && !v.attributes && typeof v.get === 'function' && typeof v.set === 'function') { const m = v.get('me'); if (m && typeof m.hasHighTier === 'function') goMe = v; } } catch (x) {} if (goMe) break; }
    const m = goMe && goMe.get('me'); if (m && m.id) plan = typeof m.getConsumerPlan === 'function' ? m.getConsumerPlan() : ((m.get('consumer_subscription') || {}).product || {}).id;
  } catch (e) {}
  if (!plan) { const h_ = (window.__sc_hydration || []).find(x => x && x.hydratable === 'meUser'); plan = h_ && h_.data && h_.data.consumer_subscription && h_.data.consumer_subscription.product && h_.data.consumer_subscription.product.id; }
  const on = /high/i.test(String(plan || ''));
  if (on !== goMeWas) { const first = goMeWas === null; goMeWas = on; try { on ? localStorage.setItem('cloudfm.goplus.v1', '1') : localStorage.removeItem('cloudfm.goplus.v1'); } catch (e) {} if (!first || on) setTimeout(() => { try { goRefresh(); goTexts(); } catch (e) {} }); }
  return on;
}
/* verrou d'un titre : « pays » (indisponible ici) ou « go » (SoundCloud n'en donne qu'un extrait).
   Un compte Go+ écoute les titres GO+ pour de vrai : pour lui, seul le verrou du pays se contourne. */
const goLock = s => {
  try {
    const pol = String((s.get ? s.get('policy') : s.policy) || '').toUpperCase(); if (pol === 'BLOCK') return 'pays';
    if (pol === 'SNIP') return 'go';
    const m = s.get ? s.get('media') : s.media, l = m && m.transcodings; // titre reçu de la nouvelle page de titre : tout ce qu'il propose est un extrait
    return l && l.length > 0 && l.every(t => t.snipped) ? 'go' : '';
  } catch (e) { return ''; }
};
const goSnip = s => { const l = goLock(s); return l === 'pays' || (l === 'go' && !goPlus()); };
/* titre payant ou bloqué : jamais téléchargé, quel que soit le compte */
const goPaid = a => !!goLock(a) || /HIGH_TIER/i.test(String((a && (a.get ? a.get('monetization_model') : a.monetization_model)) || ''));

async function searchScAlternatives(s, excludeIds) {
  const orig = parseOrigAltMeta(s);
  if (!orig.nTitle || !orig.nArtist) return { orig, hits: [] };
  const cacheKey = orig.nArtist + '||' + orig.nTitle;
  let pool = altCache.get(cacheKey);
  if (!pool) {
    pool = [];
    const seen = new Set();
    const addList = res => {
      const col = Array.isArray(res) ? res : (res && Array.isArray(res.collection) ? res.collection : []);
      for (const t of col) {
        if (t && t.id && !seen.has(t.id)) { seen.add(t.id); pool.push(t); }
      }
    };
    const qTitle = orig.title.replace(ALT_BENIGN_PARENS, ' ').replace(ALT_BENIGN_TAIL, '').replace(/\s+/g, ' ').trim() || orig.title;
    const q1 = `${orig.artist} ${qTitle}`.trim();
    try { addList(await api('search/tracks', { q: q1, limit: 40 }, 1)); } catch (e) {}
    if (!rankScAlternatives(orig, pool, null).length && qTitle.length >= 3) {
      try { addList(await api('search/tracks', { q: qTitle, limit: 40 }, 1)); } catch (e) {}
    }
    altCache.set(cacheKey, pool);
    if (altCache.size > 120) altCache.delete(altCache.keys().next().value);
  }
  return { orig, hits: await verifyAlternatives(s, orig, rankScAlternatives(orig, pool, excludeIds)) };
}
/* hors GO+, le titre trouvé remplace vraiment l'autre dans la file : une version à couper n'y a pas sa place */
const wholeAlternatives = async (s, seen) => (await searchScAlternatives(s, seen)).hits.filter(x => !x.long);
async function swapQueueItemWithAlternative(targetItem, origId, bestCand, isCur, forcePlay) {
  if (!X.ok || !X.pm || !X.Sound || !X.Item || !bestCand || !bestCand.id) return false;
  let raw = bestCand;
  if (!raw.media || !Array.isArray(raw.media.transcodings) || !raw.media.transcodings.length) {
    try {
      const arr = await api('tracks', { ids: String(raw.id) }, 1);
      if (Array.isArray(arr) && arr[0]) raw = arr[0];
    } catch (e) {}
  }
  if (!isFreePlayableRaw(raw)) return false;
  const newSound = new X.Sound(raw, { parse: true });
  if (!playable(newSound)) { try { newSound.release(); } catch (e) {} return false; }
  const q = X.pm.getQueue(), curIt = X.pm.getCurrentQueueItem();
  const baseIt = targetItem || curIt;
  if (isCur && origId != null && curIt && curIt.sound && String(idOf(curIt.sound)) !== String(origId)) {
    try { newSound.release(); } catch (e) {}
    return false;
  }
  const ci = baseIt ? q.indexOf(baseIt) : -1;
  const wasPlaying = !!A.playing;
  const newIt = new X.Item({}, {
    contextSnapshot: (baseIt && baseIt.contextSnapshot) || { restoreUrl: location.pathname },
    originalModel: newSound,
    queryPosition: ci >= 0 ? ci : 0,
    sound: newSound,
    sourceInfo: (baseIt && baseIt.sourceInfo) || {},
    index: ci >= 0 ? ci : 0,
  });
  if (baseIt && baseIt.cf) newIt.cf = baseIt.cf;
  if (baseIt && ci >= 0) {
    q.add(newIt, { at: ci + 1 });
    if (isCur) X.pm.setCurrentItem(newIt, { userInitiated: true });
    try { X.pm.removeItem(baseIt); } catch (e) { try { q.remove(baseIt); } catch (e2) {} }
    try { newIt.release(); } catch (e) {}
  } else if (isCur) {
    own = true;
    try { X.pm.replaceQueue([newIt], 0, { userInitiated: true }); } finally { own = false; }
    try { newIt.release(); } catch (e) {}
  } else {
    try { newIt.release(); } catch (e) {}
    return false;
  }
  if (isCur) {
    if (wasPlaying || forcePlay) try { X.pm.playCurrent({ userInitiated: true }); } catch (e) {}
    onTrack();
  }
  if (CF.onQueue) CF.onQueue();
  return true;
}
async function swapCurrentWithAlternative(origId, bestCand, forcePlay) {
  return swapQueueItemWithAlternative(X.pm && X.pm.getCurrentQueueItem(), origId, bestCand, true, forcePlay);
}
function fmtCompactPlays(n) {
  n = Number(n) || 0;
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
}
async function findAlternativeManual(s, targetItem) {
  const curS = s || (targetItem && targetItem.sound) || snd();
  const id = idOf(curS);
  if (!curS || !id) return false;
  const curIt = X.ok && X.pm ? X.pm.getCurrentQueueItem() : null;
  const isCur = !targetItem || targetItem === curIt || String(id) === String(A.id);
  if (goSnip(curS)) return goAlternative(curS, isCur);
  const tok = ++altTok;
  toast(tr('altSearching'), 1800);
  try {
    const orig = parseOrigAltMeta(curS);
    const skey = orig.nArtist + '||' + orig.nTitle;
    let seen = altManualSeen.get(skey);
    if (!seen) { seen = new Set(); altManualSeen.set(skey, seen); }
    seen.add(String(id));
    let hits = await wholeAlternatives(curS, seen);
    if (!hits.length && seen.size > 1) {
      seen.clear();
      seen.add(String(id));
      hits = await wholeAlternatives(curS, seen);
    }
    if (tok !== altTok || (isCur && String(A.id) !== String(id))) return false;
    for (const h of hits) {
      if (tok !== altTok || (isCur && String(A.id) !== String(id))) return false;
      const ok = await swapQueueItemWithAlternative(targetItem || curIt, id, h.cand, isCur, false);
      if (ok) {
        seen.add(String(h.cand.id));
        const pl = h.plays ? ` · ${fmtCompactPlays(h.plays)}` : '';
        toast(`${tr('altSwapped')} · ${(h.cand.title || '').slice(0, 32)}${pl}`, 3000);
        return true;
      }
    }
    toast(tr('altNotFound'), 2800);
    return false;
  } catch (e) {
    console.warn('[cloudFM] alternative', e);
    toast(tr('altNotFound'), 2800);
    return false;
  }
}
async function findAlternativeExternal(rawTrack) {
  if (!rawTrack || !rawTrack.id) { toast(tr('altNotFound'), 2800); return false; }
  if (X.ok && X.pm) {
    const curIt = X.pm.getCurrentQueueItem();
    if (curIt && curIt.sound && String(idOf(curIt.sound)) === String(rawTrack.id)) {
      return findAlternativeManual(curIt.sound, curIt);
    }
    const q = X.pm.getQueue();
    if (q) {
      for (let i = 0; i < q.length; i++) {
        const it = q.at(i);
        if (it && it.sound && String(idOf(it.sound)) === String(rawTrack.id)) {
          return findAlternativeManual(it.sound, it);
        }
      }
    }
  }
  
  if (goSnip(rawTrack)) {
    const id = String(rawTrack.id), used = goGood.get(id);
    goForced.add(id); if (used) goReject(id, used.key);
    return playSolo(rawTrack);
  }
  
  const tok = ++altTok;
  toast(tr('altSearching'), 1800);
  try {
    const orig = parseOrigAltMeta(rawTrack);
    const skey = orig.nArtist + '||' + orig.nTitle;
    let seen = altManualSeen.get(skey);
    if (!seen) { seen = new Set(); altManualSeen.set(skey, seen); }
    seen.add(String(rawTrack.id));
    let hits = await wholeAlternatives(rawTrack, seen);
    if (!hits.length && seen.size > 1) {
      seen.clear(); seen.add(String(rawTrack.id));
      hits = await wholeAlternatives(rawTrack, seen);
    }
    if (tok !== altTok) return false;
    for (const h of hits) {
      if (tok !== altTok) return false;
      let raw = h.cand;
      if (!raw.media || !Array.isArray(raw.media.transcodings) || !raw.media.transcodings.length) {
        try {
          const arr = await api('tracks', { ids: String(raw.id) }, 1);
          if (Array.isArray(arr) && arr[0]) raw = arr[0];
        } catch (e) {}
      }
      if (!isFreePlayableRaw(raw)) continue;
      if (!playSolo(raw)) continue;
      seen.add(String(raw.id));
      const pl = h.plays ? ` · ${fmtCompactPlays(h.plays)}` : '';
      toast(`${tr('altSwapped')} · ${(raw.title || '').slice(0, 32)}${pl}`, 3000);
      return true;
    }
    toast(tr('altNotFound'), 2800);
    return false;
  } catch (e) {
    console.warn('[cloudFM] ext alternative', e);
    toast(tr('altNotFound'), 2800);
    return false;
  }
}
CF.findAlternative = findAlternativeManual;
/* @@GO_END@@ */
function onTrack() {
  bindQueueEvents();
  const s = snd(), id = idOf(s); if (id === A.id) return;
  qVer++; pruneGains();
  const hadPrev = A.id != null, wasFadingOut = fadeOutId != null;
  A.id = id; A.len = s ? s.duration() / 1000 : 0; const c = id && CUTS[id]; A.autoCut = false; A.a = c ? c[0] : 0; A.b = c && c[1] != null ? Math.min(c[1], A.len) : A.len;
  if (S.autoTrim && id && !c && !autoCutSkip.has(id)) runAutoTrim(s, id);
  /* @@GO_START@@ */goSweep();/* @@GO_END@@ */
  if (S.aiSkip && id) startAiCheck(s, id); else stopAiScan();
  clearTimeout(skipTmr); skipTmr = 0; clearTimeout(xfArmTmr); xfArmTmr = 0; fadeOutId = null; xfFailId = null;
  syncMasterVol(false);
  if (xf) {
    /* le fondu simultané démarrera dès que le nouveau titre produit du son */
  } else if (S.fade && hadPrev && id && (wasFadingOut || pendIn)) {
    setAllGains(0.0001);
    pendIn = true;
    armUnmuteGuard(2400);
    triggerPendingFadeIn();
  } else if (!pendIn) {
    for (const x of allGains) if (x.gain.gain.value < 0.99) rampGain(x.gain.gain, null, 1, 0.06, 'in', x.ctx);
  }
  topUp(); if (CF.onTrack) CF.onTrack();
}

/* ---------- mélange intégral ---------- */
function rnd(n) { const u = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n; do crypto.getRandomValues(u); while (u[0] >= lim); return u[0] % n; }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const J = { tok: 0, kind: '', key: '', label: '', path: '', busy: false, end: false, more: false, order: [], at: -1, known: new Map(), extra: null, secMap: null, plModel: null, count: 0, fed: 0, skip: 0, n: 0, total: 0 };
const SC_RESERVED = new Set(['discover', 'feed', 'stream', 'search', 'upload', 'stations', 'charts', 'messages', 'notifications', 'settings', 'pro', 'jobs', 'pages', 'terms-of-use', 'imprint', 'artists', 'you', 'people', 'tags', 'groups', 'logout', 'signin', 'signup', 'mobile', 'for-artists', 'checkout', 'help', 'community-guidelines', 'cookies', 'privacy']);
function source(loc = location) {
  const p = loc.pathname.replace(/\/+$/, ''), q = new URLSearchParams(loc.search).get('in'); let m;
  if (p === '/you/likes') return { kind: 'me', key: 'me', path: p };
  if (p === '/you/sets') return { kind: 'meSets', key: 'meSets', path: p };
  if (p === '/you/albums') return { kind: 'meAlbums', key: 'meAlbums', path: p };
  if (p === '/you/stations') return { kind: 'meStations', key: 'meStations', path: p };
  if (p === '/you/following') return { kind: 'meFollowing', key: 'meFollowing', path: p };
  if (/^\/stations\/.+/.test(p)) return { kind: 'station', key: p, path: p };
  if (/^\/discover\/sets\/[^/]+$/.test(p) || /^\/(?!you\/|discover\/)[^/]+\/sets\/[^/]+(\/s-[\w-]+)?$/.test(p)) return { kind: 'set', key: p, path: p };
  if ((m = /^\/([^/]+)\/sets$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'userSets', key: p, path: p, user: m[1] };
  if ((m = /^\/([^/]+)\/albums$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'userAlbums', key: p, path: p, user: m[1] };
  if ((m = /^\/([^/]+)\/following$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'userFollowing', key: p, path: p, user: m[1] };
  if ((m = /^\/([^/]+)\/likes$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'user', key: p, path: p, user: m[1] };
  if ((m = /^\/([^/]+)\/reposts$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'userReposts', key: p, path: p, user: m[1] };
  if ((m = /^\/([^/]+)\/tracks$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'userTracks', key: p, path: p, user: m[1] };
  if ((m = /^\/([^/]+)\/popular-tracks$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'userPop', key: p, path: p, user: m[1] };
  if ((m = /^\/([^/]+)$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'userAll', key: p, path: p, user: m[1] };
  if (q && /^[^/]+\/sets\/[^/]+(\/s-[\w-]+)?$/.test(q)) return { kind: 'set', key: '/' + q, path: '/' + q };
  return null;
}

/* ---------- « Moins souvent » (masque titres / artistes par source pendant N jours) ---------- */
const LO_KEY = 'cloudfm.lessoften.v1';
let loRules = load(LO_KEY, []);
if (!Array.isArray(loRules)) loRules = [];
function pruneLessOften() {
  const now = Date.now(), prev = loRules.length;
  loRules = loRules.filter(r => r && r.until > now);
  if (loRules.length !== prev) store(LO_KEY, loRules);
  return loRules;
}
function saveLessOften() { pruneLessOften(); store(LO_KEY, loRules); }
function getLessOftenDays() {
  const p = S.lessOftenPreset || '30';
  if (p === 'custom') return clamp(Math.round(+S.lessOftenDays) || 30, 1, 3650);
  return clamp(Math.round(+p) || 30, 1, 3650);
}
function formatLessOftenDur() {
  const p = S.lessOftenPreset || '30';
  const m = { '1': 'loD1', '3': 'loD3', '7': 'loW1', '14': 'loW2', '21': 'loW3', '30': 'loM1', '60': 'loM2', '90': 'loM3', '120': 'loM4', '150': 'loM5', '180': 'loM6', '365': 'loY1' };
  if (m[p]) return tr(m[p]);
  return `${getLessOftenDays()} ${tr('loDays')}`;
}
function scopeFromJobOrSrc(kind, key, label) {
  if (kind === 'me' || kind === 'user') return { scope: 'likes', title: tr('loFromLikes') };
  if (kind === 'userReposts') return { scope: 'reposts', title: tr('loFromReposts') };
  if (kind === 'meAlbums' || kind === 'userAlbums' || kind === 'album') return { scope: 'albums', title: tr('loFromAlbums') };
  if (kind === 'meStations' || kind === 'station') return { scope: 'stations', title: tr('loFromStations') };
  if (kind === 'set') return { scope: 'playlist:' + (key || ''), title: `${tr('loFromPlaylist')} (${label || 'playlist'})` };
  if (kind === 'meSets' || kind === 'userSets') return { scope: 'playlists', title: tr('loFromPlaylists') };
  if (kind === 'meFollowing' || kind === 'userFollowing') return { scope: 'following', title: tr('loFromFollowing') };
  return { scope: 'all', title: tr('loTitle') };
}
function getActiveLessOftenScope() {
  if (J.key && J.kind) return scopeFromJobOrSrc(J.kind, J.key, J.label);
  const src = source();
  if (src) return scopeFromJobOrSrc(src.kind, src.key, src.user || src.path);
  return { scope: 'all', title: tr('loTitle') };
}
function normArtistKey(name) { return String(name || '').trim().toLowerCase(); }
function isLessOftenBlocked(trackId, artistId, artistName, scope) {
  if (!loRules.length) return false;
  const now = Date.now(), tid = trackId != null ? String(trackId) : '', aid = artistId != null ? String(artistId) : '', an = normArtistKey(artistName);
  for (let i = 0; i < loRules.length; i++) {
    const r = loRules[i];
    if (!r || r.until <= now) continue;
    const scopeOk = r.scope === 'all' || !scope || r.scope === scope || (r.scope === 'playlists' && scope.startsWith('playlist:'));
    if (!scopeOk) continue;
    if (r.kind === 'track' && tid && r.id === tid) return true;
    if (r.kind === 'artist') {
      if (aid && r.id === aid) return true;
      if (an && r.artistKey && r.artistKey === an) return true;
    }
  }
  return false;
}
function addLessOftenRule(entry) {
  pruneLessOften();
  const days = getLessOftenDays(), until = Date.now() + days * 86400000;
  const item = {
    kind: entry.kind === 'artist' ? 'artist' : 'track',
    id: String(entry.id || ''),
    artistKey: entry.kind === 'artist' ? normArtistKey(entry.name) : '',
    scope: entry.scope || 'all',
    scopeTitle: entry.scopeTitle || tr('loTitle'),
    name: String(entry.name || ''),
    sub: String(entry.sub || ''),
    until
  };
  loRules = loRules.filter(r => !(r.kind === item.kind && r.scope === item.scope && ((item.id && r.id === item.id) || (item.artistKey && r.artistKey === item.artistKey))));
  loRules.unshift(item);
  saveLessOften();
  // Retirer immédiatement les titres correspondants encore à venir dans la file active
  if (X.ok && X.pm) {
    try {
      const q = X.pm.getQueue(), curIt = X.pm.getCurrentQueueItem(), ci = q.indexOf(curIt);
      const toRem = [];
      for (let i = Math.max(0, ci + 1); i < q.length; i++) {
        const it = q.at(i), s = it && it.sound, a = (s && s.attributes) || {};
        const tid = idOf(s), aid = a.user && a.user.id, an = (a.publisher_metadata && a.publisher_metadata.artist) || (a.user && a.user.username) || '';
        if (isLessOftenBlocked(tid, aid, an, item.scope)) toRem.push(it);
      }
      for (const it of toRem) try { X.pm.removeItem(it); } catch (e) {}
    } catch (e) {}
  }
  if (J.key && J.order.length) {
    const scope = scopeFromJobOrSrc(J.kind, J.key, J.label).scope;
    J.order = J.order.filter((id, idx) => idx <= J.at || !isLessOftenBlocked(id, null, '', scope));
    saveJob();
  }
  if (CF.onQueue) CF.onQueue();
  return item;
}
function removeLessOftenRule(idx) {
  pruneLessOften();
  if (idx >= 0 && idx < loRules.length) { loRules.splice(idx, 1); saveLessOften(); }
}
function clearLessOftenRules() { loRules = []; store(LO_KEY, []); }

/* ---------- Suivi d'utilisation active (dialogue discret 1 seule fois après 1 mois d'usage actif) ---------- */
const USAGE_KEY = 'cloudfm.usage.v1';
let usageData = load(USAGE_KEY, null);
if (!usageData || typeof usageData !== 'object') usageData = { firstTs: 0, days: [], shown: false };
if (!Array.isArray(usageData.days)) usageData.days = [];
function todayKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function recordActiveUse() {
  if (usageData.shown) return;
  const now = Date.now(), tk = todayKey();
  let dirtyU = false;
  if (!usageData.firstTs) { usageData.firstTs = now; dirtyU = true; }
  if (!usageData.days.includes(tk)) {
    usageData.days.push(tk);
    if (usageData.days.length > 90) usageData.days = usageData.days.slice(-90);
    dirtyU = true;
  }
  if (dirtyU) store(USAGE_KEY, usageData);
}
function shouldShowStarPrompt() {
  if (usageData.shown || !usageData.firstTs) return false;
  const elapsedDays = (Date.now() - usageData.firstTs) / 86400000;
  return elapsedDays >= 30 && usageData.days.length >= 10;
}
function markStarPromptShown() {
  if (usageData.shown) return;
  usageData.shown = true;
  store(USAGE_KEY, usageData);
}
async function collectPlaylistsTracks(pls, sysPls, known, secMap, step, alive) {
  const ids = [];
  const estTotal = pls.reduce((s, p) => s + (p.track_count || (p.tracks ? p.tracks.length : 0)), 0)
                 + sysPls.reduce((s, p) => s + (p.track_count || (p.tracks ? p.tracks.length : 0)), 0);
  const addTracks = (tracks, pl) => {
    const sec = pl && pl.secret_token ? { playlistId: pl.id, playlistSecretToken: pl.secret_token } : null;
    for (const t of tracks || []) {
      if (!t || !t.id) continue;
      ids.push(t.id);
      if (t.title && t.media) known.set(t.id, t);
      else if (sec && !secMap.has(t.id)) secMap.set(t.id, sec);
    }
    step(ids.length, estTotal);
  };
  // Hydrate les playlists tronquées (4 requêtes en parallèle)
  const queue = [];
  for (const pl of pls) {
    const needFull = !Array.isArray(pl.tracks) || pl.tracks.length < (pl.track_count || 1);
    if (!needFull) addTracks(pl.tracks, pl);
    else queue.push({ kind: 'pl', pl });
  }
  for (const sp of sysPls) {
    const needFull = !Array.isArray(sp.tracks) || sp.tracks.length < (sp.track_count || 1);
    if (!needFull) addTracks(sp.tracks, null);
    else queue.push({ kind: 'sys', sp });
  }
  let qi = 0;
  const worker = async () => {
    while (qi < queue.length && alive()) {
      const job = queue[qi++];
      try {
        if (job.kind === 'pl') {
          const pl = job.pl;
          const q = Object.assign({ representation: 'full' }, pl.secret_token ? { secret_token: pl.secret_token } : null);
          const full = await api('playlists/' + pl.id, q, 3);
          if (alive() && full && Array.isArray(full.tracks)) addTracks(full.tracks, pl);
        } else {
          const sp = job.sp;
          let full = null;
          if (sp.urn) full = await api('system-playlists/' + encodeURIComponent(sp.urn), undefined, 2).catch(() => null);
          if (!full && sp.permalink_url) full = await api('resolve', { url: sp.permalink_url }, 2).catch(() => null);
          if (alive()) addTracks((full && full.tracks) || sp.tracks || [], null);
        }
      } catch (e) {
        if (job.kind === 'pl' && job.pl && job.pl.tracks) addTracks(job.pl.tracks, job.pl);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, queue.length) }, worker));
  return ids;
}
/* ---------- likes d'un profil ----------
   SoundCloud les donne par pages de 200, rangées par date. Le repère de page contient cette date : on peut donc lire plusieurs époques à la fois,
   et sauter une page qu'il refuse au lieu de tout abandonner. */
const LK_ZERO = Date.UTC(2007, 0, 1), LK_BIG = 1500;
const lkCur = (uid, t) => `${new Date(t).toISOString()},user-track-likes,000-${String(uid).padStart(20, '0')}-${'9'.repeat(20)}`;
const scClientId = () => { const a = (window.__sc_hydration || []).find(x => x && x.hydratable === 'apiClient'); return a && a.data && a.data.id; };
/* une page : avec le compte, puis sans (ces listes sont publiques), puis en plus petit */
async function lkPage(uid, cur, alive) {
  let err = null;
  for (const limit of [200, 100, 25]) {
    const q = Object.assign({ limit, linked_partitioning: 1 }, cur ? { offset: cur } : {});
    try { return await api(`users/${uid}/track_likes`, q, limit === 200 ? 1 : 0); } catch (e) { err = e; }
    if (!alive()) return null;
    const cid = scClientId();
    if (cid) try {
      const r = await fetch(`${API}users/${uid}/track_likes?${new URLSearchParams(Object.assign({ client_id: cid }, q))}`, { credentials: 'omit' });
      if (r.ok) return await r.json(); if (!err.status) err = Object.assign(new Error('HTTP ' + r.status), { status: r.status });
    } catch (e) {}
    if (err.status === 401 || err.status === 403 || err.status === 404) throw err;
    if (err.status === 429) await nap(6000);
    if (!alive()) return null;
  }
  throw err;
}
async function likesLoad(uid, total, give, alive, wide = 4) {
  const seen = new Set(), segs = [{ cur: '', t: Date.now(), lo: LK_ZERO, bad: 0 }]; let err = null, holes = 0;
  const work = async () => {
    while (alive()) {
      let s = segs.find(x => !x.on && !x.end);
      if (!s) { // plus d'époque libre : on coupe en deux la plus longue
        if (total <= 600) return;
        const b = segs.filter(x => !x.end && x.cur).sort((a, c) => (c.t - c.lo) - (a.t - a.lo))[0];
        if (!b) { if (segs.every(x => x.end)) return; await nap(60); continue; }
        if (b.t - b.lo < 6048e5) return;
        const mid = b.lo === LK_ZERO && b.t - b.lo > 4e10 ? b.t - (b.t - b.lo) / 6 : (b.t + b.lo) / 2; // le début d'un compte est souvent vide : on coupe plutôt vers le récent
        s = { cur: lkCur(uid, mid), t: mid, lo: b.lo, bad: 0 }; b.lo = mid; segs.push(s);
      }
      s.on = true;
      while (alive() && !s.end) {
        let r; try { r = await lkPage(uid, s.cur, alive); } catch (e) {
          err = e; if (e.status === 401 || e.status === 403 || e.status === 404 || ++s.bad > 4 || ++holes > (seen.size ? 12 : 1)) { s.end = true; break; }
          s.t -= [36e5, 864e5, 6048e5, 2592e6, 7776e6][s.bad - 1]; s.cur = lkCur(uid, s.t); if (s.t <= s.lo) s.end = true; continue; // page refusée : on reprend un peu plus loin
        }
        if (!r || !alive()) return;
        const got = [];
        for (const c of r.collection || []) { const t = c && c.track; if (t && t.id && !seen.has(t.id)) { seen.add(t.id); got.push(t); } }
        const m = /[?&]offset=([^&]+)/.exec(r.next_href || ''), cur = m && decodeURIComponent(m[1]), d = cur && Date.parse(cur.split(',')[0]);
        if (!cur || !(d > s.lo)) s.end = true; else { s.cur = cur; s.t = d; }
        if (got.length) give(got);
      }
      s.on = false;
    }
  };
  await Promise.all(Array.from({ length: total > 600 ? wide : 1 }, work));
  if (err && !seen.size && alive()) throw err;
}
async function fetchAll(src, step, alive) {
  const known = new Map(), secMap = new Map(), ids = [];
  const pages = async (uid, total) => { await likesLoad(uid, total, raws => { for (const t of raws) { ids.push(t.id); known.set(t.id, t); } step(ids.length, total); }, alive); };
  if (src.kind === 'set') {
    const pl = await api('resolve', { url: 'https://soundcloud.com' + src.path }); for (const t of pl.tracks || []) { ids.push(t.id); if (t.title && t.media) known.set(t.id, t); }
    return { ids, known, label: pl.title || 'playlist', kind: pl.is_album ? 'album' : 'set', plRaw: pl, extra: pl.secret_token ? { playlistId: pl.id, playlistSecretToken: pl.secret_token } : null };
  }
  if (src.kind === 'meAlbums' || src.kind === 'userAlbums') {
    const pls = [], seenPl = new Set();
    const pushAlb = pl => { if (pl && pl.id && !seenPl.has(pl.id)) { seenPl.add(pl.id); pls.push(pl); } };
    let label = tr('myAlbums');
    if (src.kind === 'meAlbums') {
      try {
        let u = 'me/library/all', q = { limit: 50, linked_partitioning: 1 };
        while (u && alive()) {
          const r = await api(u, q);
          for (const c of r.collection || []) {
            if (!c) continue;
            const pl = c.playlist || (c.kind === 'playlist' ? c : null);
            if (pl && (pl.is_album || /album/i.test(c.type || ''))) pushAlb(pl);
          }
          u = r.next_href; q = undefined;
        }
      } catch (e) {}
      if (!pls.length && alive()) {
        const me = await api('me');
        for (const ep of [`users/${me.id}/albums`, `users/${me.id}/playlist_likes`]) {
          try {
            let u = ep, q = { limit: 50, linked_partitioning: 1 };
            while (u && alive()) {
              const r = await api(u, q);
              for (const c of r.collection || []) {
                const pl = (c && c.playlist) || c;
                if (pl && pl.id && (ep.endsWith('/albums') || pl.is_album)) pushAlb(pl);
              }
              u = r.next_href; q = undefined;
            }
          } catch (e) {}
        }
      }
    } else {
      const uObj = await api('resolve', { url: 'https://soundcloud.com/' + src.user });
      label = uObj.username || src.user;
      let u = `users/${uObj.id}/albums`, q = { limit: 50, linked_partitioning: 1 };
      while (u && alive()) {
        const r = await api(u, q);
        for (const c of r.collection || []) {
          const pl = (c && c.playlist) || c;
          if (pl && pl.id) pushAlb(pl);
        }
        u = r.next_href; q = undefined;
      }
    }
    const allIds = await collectPlaylistsTracks(pls, [], known, secMap, step, alive);
    return { ids: allIds, known, secMap, label, extra: null };
  }
  if (src.kind === 'station') {
    let st = null;
    try { st = await api('resolve', { url: 'https://soundcloud.com' + src.path }); } catch (e) {}
    if ((!st || !st.tracks) && alive()) {
      const m = /^\/stations\/(track|artist)\/([^/]+)\/([^/]+)/.exec(src.path);
      if (m) {
        const urn = m[1] === 'track' ? `soundcloud:system-playlists:track-stations:${m[3]}` : `soundcloud:system-playlists:artist-stations:${m[3]}`;
        st = await api('system-playlists/' + encodeURIComponent(urn), undefined, 2).catch(() => null);
      }
    }
    for (const t of (st && st.tracks) || []) if (t && t.id) { ids.push(t.id); if (t.title && t.media) known.set(t.id, t); }
    return { ids, known, label: (st && st.title) || tr('myStations'), plRaw: st || null, extra: null };
  }
  if (src.kind === 'meStations') {
    const sysPls = [], pls = [], seenSys = new Set(), seenPl = new Set();
    const pushSys = sp => { const k = sp && (sp.urn || sp.id || sp.permalink_url); if (k && !seenSys.has(k)) { seenSys.add(k); sysPls.push(sp); } };
    const pushPl = pl => { if (pl && pl.id && !seenPl.has(pl.id)) { seenPl.add(pl.id); pls.push(pl); } };
    for (const ep of ['me/stations', 'me/library/all']) {
      try {
        let u = ep, q = { limit: 50, linked_partitioning: 1 };
        while (u && alive()) {
          const r = await api(u, q);
          for (const c of r.collection || []) {
            if (!c) continue;
            if (ep === 'me/stations') {
              if (c.system_playlist) pushSys(c.system_playlist);
              else if (c.playlist) pushPl(c.playlist);
              else if (c.urn || c.tracks) pushSys(c);
            } else if (c.system_playlist && (/station/i.test(c.type || '') || /station/i.test(c.system_playlist.urn || '') || /\/stations\//i.test(c.system_playlist.permalink_url || ''))) {
              pushSys(c.system_playlist);
            }
          }
          u = r.next_href; q = undefined;
        }
      } catch (e) {}
      if (sysPls.length || pls.length) break;
    }
    const allIds = await collectPlaylistsTracks(pls, sysPls, known, secMap, step, alive);
    return { ids: allIds, known, secMap, label: tr('myStations'), extra: null };
  }
  if (src.kind === 'meFollowing' || src.kind === 'userFollowing') {
    const baseU = src.kind === 'meFollowing' ? await api('me') : await api('resolve', { url: 'https://soundcloud.com/' + src.user });
    const users = [];
    let u = `users/${baseU.id}/followings`, q = { limit: 200, linked_partitioning: 1 };
    while (u && alive()) {
      const r = await api(u, q);
      for (const usr of r.collection || []) if (usr && usr.id && (usr.track_count == null || usr.track_count > 0)) users.push(usr);
      u = r.next_href; q = undefined;
    }
    const estTotal = users.reduce((s, usr) => s + (usr.track_count || 0), 0);
    let ui = 0;
    const worker = async () => {
      while (ui < users.length && alive()) {
        const usr = users[ui++];
        try {
          let tu = `users/${usr.id}/tracks`, tq = { limit: 200, linked_partitioning: 1 };
          while (tu && alive()) {
            const r = await api(tu, tq, 2);
            for (const t of r.collection || []) if (t && t.id) { ids.push(t.id); known.set(t.id, t); }
            step(ids.length, estTotal);
            tu = r.next_href; tq = undefined;
          }
        } catch (e) {}
      }
    };
    await Promise.all(Array.from({ length: Math.min(4, users.length) }, worker));
    return { ids, known, label: src.kind === 'meFollowing' ? tr('myFollowing') : (baseU.username || src.user), extra: null };
  }
  if (src.kind === 'meSets') {
    const pls = [], sysPls = [], seenPl = new Set(), seenSys = new Set();
    const pushPl = pl => { if (pl && pl.id && !pl.is_album && !seenPl.has(pl.id)) { seenPl.add(pl.id); pls.push(pl); } };
    const pushSys = sp => { const k = sp && (sp.urn || sp.id || sp.permalink_url); if (k && !seenSys.has(k)) { seenSys.add(k); sysPls.push(sp); } };
    try {
      let u = 'me/library/all', q = { limit: 50, linked_partitioning: 1 };
      while (u && alive()) {
        const r = await api(u, q);
        for (const c of r.collection || []) {
          if (!c) continue;
          if (/album/i.test(c.type || '')) continue;
          if (c.playlist) pushPl(c.playlist);
          else if (c.system_playlist) pushSys(c.system_playlist);
          else if (c.kind === 'playlist') pushPl(c);
        }
        u = r.next_href; q = undefined;
      }
    } catch (e) { console.warn('[cloudFM] library/all', e); }
    if (!pls.length && !sysPls.length && alive()) {
      const me = await api('me');
      for (const ep of [`users/${me.id}/playlists_without_albums`, `users/${me.id}/playlist_likes`]) {
        try {
          let u = ep, q = { limit: 50, linked_partitioning: 1 };
          while (u && alive()) {
            const r = await api(u, q);
            for (const c of r.collection || []) {
              if (!c) continue;
              if (c.playlist) pushPl(c.playlist);
              else if (c.system_playlist) pushSys(c.system_playlist);
              else if (c.id) pushPl(c);
            }
            u = r.next_href; q = undefined;
          }
        } catch (e) {}
      }
    }
    const allIds = await collectPlaylistsTracks(pls, sysPls, known, secMap, step, alive);
    return { ids: allIds, known, secMap, label: tr('mySets'), extra: null };
  }
  if (src.kind === 'userSets') {
    const uObj = await api('resolve', { url: 'https://soundcloud.com/' + src.user });
    const pls = [], seenPl = new Set();
    let u = `users/${uObj.id}/playlists_without_albums`, q = { limit: 50, linked_partitioning: 1 };
    while (u && alive()) {
      const r = await api(u, q);
      for (const c of r.collection || []) {
        const pl = (c && c.playlist) || c;
        if (pl && pl.id && !pl.is_album && !seenPl.has(pl.id)) { seenPl.add(pl.id); pls.push(pl); }
      }
      u = r.next_href; q = undefined;
    }
    const allIds = await collectPlaylistsTracks(pls, [], known, secMap, step, alive);
    return { ids: allIds, known, secMap, label: uObj.username || src.user, extra: null };
  }
  if (src.kind === 'userReposts') {
    const uObj = await api('resolve', { url: 'https://soundcloud.com/' + src.user });
    const pls = [], seenPl = new Set();
    let u = `stream/users/${uObj.id}/reposts`, q = { limit: 200, linked_partitioning: 1 };
    while (u && alive()) {
      const r = await api(u, q);
      for (const c of r.collection || []) {
        if (!c) continue;
        if (c.track && c.track.id) { ids.push(c.track.id); known.set(c.track.id, c.track); }
        else if (c.playlist && c.playlist.id && !seenPl.has(c.playlist.id)) { seenPl.add(c.playlist.id); pls.push(c.playlist); }
      }
      step(ids.length, 0);
      u = r.next_href; q = undefined;
    }
    if (pls.length && alive()) {
      const plIds = await collectPlaylistsTracks(pls, [], known, secMap, (n, t) => step(ids.length + n, ids.length + t), alive);
      ids.push(...plIds);
    }
    return { ids, known, secMap, label: uObj.username || src.user, extra: null };
  }
  if (src.kind === 'userTracks' || src.kind === 'userPop') {
    const uObj = await api('resolve', { url: 'https://soundcloud.com/' + src.user });
    let u = `users/${uObj.id}/${src.kind === 'userPop' ? 'toptracks' : 'tracks'}`, q = { limit: 200, linked_partitioning: 1 };
    while (u && alive()) {
      const r = await api(u, q);
      for (const t of r.collection || []) if (t && t.id) { ids.push(t.id); known.set(t.id, t); }
      step(ids.length, uObj.track_count || 0);
      u = r.next_href; q = undefined;
    }
    return { ids, known, label: uObj.username || src.user, extra: null };
  }
  if (src.kind === 'userAll') {
    const uObj = await api('resolve', { url: 'https://soundcloud.com/' + src.user });
    let u = `stream/users/${uObj.id}`, q = { limit: 200, linked_partitioning: 1 };
    const pls = [], seenPl = new Set();
    while (u && alive()) {
      const r = await api(u, q);
      for (const c of r.collection || []) {
        if (!c) continue;
        if (c.track && c.track.id) { ids.push(c.track.id); known.set(c.track.id, c.track); }
        else if (c.playlist && c.playlist.id && !seenPl.has(c.playlist.id)) { seenPl.add(c.playlist.id); pls.push(c.playlist); }
      }
      step(ids.length, uObj.track_count || 0);
      u = r.next_href; q = undefined;
    }
    if (pls.length && alive()) {
      const plIds = await collectPlaylistsTracks(pls, [], known, secMap, (n, t) => step(ids.length + n, ids.length + t), alive);
      ids.push(...plIds);
    }
    if (!ids.length && alive()) {
      let u2 = `users/${uObj.id}/tracks`, q2 = { limit: 200, linked_partitioning: 1 };
      while (u2 && alive()) {
        const r = await api(u2, q2);
        for (const t of r.collection || []) if (t && t.id) { ids.push(t.id); known.set(t.id, t); }
        step(ids.length, uObj.track_count || 0);
        u2 = r.next_href; q2 = undefined;
      }
    }
    return { ids, known, secMap, label: uObj.username || src.user, extra: null };
  }
  if (src.kind === 'user') {
    const u = await api('resolve', { url: 'https://soundcloud.com/' + src.user });
    if (u.likes_count <= LK_BIG) { await pages(u.id, u.likes_count); return { ids, known, label: u.username }; }
    const grow = lkGrow(u.id, u.likes_count, alive); let n = 0; // très longue liste : on lance dès les premiers titres, la suite arrive pendant l'écoute
    while (alive() && !grow.done && grow.buf.length < 1000) { await nap(80); if (grow.buf.length !== n) step(n = grow.buf.length, u.likes_count); }
    if (!grow.buf.length && grow.err) throw grow.err;
    return { ids, known, label: u.username, grow };
  }
  const me = await api('me');
  try { let u = 'me/track_likes/ids', q = { limit: 5000, linked_partitioning: 1 }; while (u && alive()) { const r = await api(u, q); ids.push(...(r.collection || [])); step(ids.length, me.likes_count); u = r.next_href; q = undefined; } } catch (e) { console.warn('[cloudFM] likes', e); ids.length = 0; }
  if (!ids.length && alive()) await pages(me.id, me.likes_count);
  return { ids, known, label: tr('myLikes') };
}
const playable = s => !s.isSnippetized() && !s.isBlocked();
/* mélange qui grandit : chaque nouveau titre tombe au hasard parmi ceux qui restent à jouer (à la fin, l'ordre est celui d'un vrai mélange) */
function lkGrow(uid, total, alive, had) {
  const g = { buf: [], ids: null, ok: null, from: 0, done: false, err: null, seen: new Set(had || []), t: 0,
    put(raws) {
      for (const t of raws) {
        if (g.seen.has(t.id)) continue; g.seen.add(t.id);
        if (!g.ids) { g.buf.push(t); continue; }
        if (!g.ok(t.id, t)) continue;
        const k = g.ids.push(t.id) - 1, j = g.from + rnd(k - g.from + 1); [g.ids[k], g.ids[j]] = [g.ids[j], g.ids[k]];
      }
      if (g.ids && performance.now() - g.t > 900) { g.t = performance.now(); if (CF.onQueue) CF.onQueue(); }
    },
    start(ids, ok) { const b = g.buf; g.buf = []; g.ids = ids; g.ok = ok; for (const t of b) if (ok(t.id, t)) ids.push(t.id); const m = shuffle(ids); for (let i = 0; i < m.length; i++) ids[i] = m[i]; },
  };
  likesLoad(uid, total, g.put, alive, 4).catch(e => { g.err = e; }).finally(() => {
    g.done = true; if (!alive() || !g.ids) return;
    saveJob(); jobUI(); if (CF.onQueue) CF.onQueue(); toast(`${num(g.ids.length)} ✓`, 3200);
  });
  return g;
}
async function batch(ids, extra) {
  const need = ids.filter(id => !J.known.has(id)), get = []; for (let i = 0; i < need.length; i += 50) get.push(api('tracks', Object.assign({ ids: need.slice(i, i + 50).join(',') }, extra), 5));
  for (const l of await Promise.all(get)) for (const t of l) J.known.set(t.id, t);
  if (!extra && J.secMap && J.secMap.size) {
    const missByPl = new Map();
    for (const id of need) {
      if (J.known.has(id)) continue;
      const sec = J.secMap.get(id);
      if (!sec) continue;
      if (!missByPl.has(sec.playlistId)) missByPl.set(sec.playlistId, { extra: sec, ids: [] });
      missByPl.get(sec.playlistId).ids.push(id);
    }
    const secCalls = [];
    for (const { extra: ex, ids: mids } of missByPl.values()) {
      for (let i = 0; i < mids.length; i += 50) secCalls.push(api('tracks', Object.assign({ ids: mids.slice(i, i + 50).join(',') }, ex), 3).catch(() => []));
    }
    if (secCalls.length) for (const l of await Promise.all(secCalls)) for (const t of l) J.known.set(t.id, t);
  }
  return ids.map(id => J.known.get(id) || null);
}
function acquirePlaylistModel(plRaw, srcKind) {
  if (!plRaw) return null;
  const isSys = plRaw.kind === 'system-playlist' || srcKind === 'station' || (typeof plRaw.id === 'string' && plRaw.id.startsWith('soundcloud:'));
  let Ctor = isSys ? X.SystemPlaylist : X.Playlist;
  if (!Ctor) { findX(); Ctor = isSys ? X.SystemPlaylist : X.Playlist; }
  if (!Ctor) return null;
  const keyId = isSys ? (plRaw.urn || plRaw.id) : plRaw.id;
  if (keyId == null) return null;
  let plModel = null;
  try {
    if (typeof Ctor.getInstance === 'function') plModel = Ctor.getInstance({ id: keyId });
    if (plModel) {
      if (typeof plModel.hold === 'function') plModel.hold();
    } else {
      const initData = isSys ? Object.assign({ id: keyId }, plRaw) : plRaw;
      plModel = new Ctor(initData, { parse: true });
    }
    const wantTracks = Array.isArray(plRaw.tracks) ? plRaw.tracks : [];
    const scCol = plModel.soundsCollection;
    if (wantTracks.length && (!scCol || scCol.length < wantTracks.length)) {
      const rawCopy = Object.assign(isSys ? { id: keyId } : {}, plRaw);
      const parsedPl = typeof plModel.parse === 'function' ? plModel.parse(rawCopy) : rawCopy;
      if (Array.isArray(parsedPl.tracks) && scCol && scCol.length) {
        parsedPl.tracks = parsedPl.tracks.map(tr_ => {
          const ex = typeof plModel.findSoundById === 'function' ? plModel.findSoundById(tr_.id) : null;
          return (ex && ex.get('media') && (!tr_.media || !tr_.title)) ? Object.assign({}, ex.attributes, tr_) : tr_;
        });
      }
      plModel.set(parsedPl);
      if (typeof plModel.prepareSounds === 'function' && (!plModel.soundsCollection || plModel.soundsCollection.length < wantTracks.length)) {
        plModel.prepareSounds();
      }
    }
  } catch (e) {
    console.warn('[cloudFM] playlist model', e);
    if (plModel && typeof plModel.release === 'function') try { plModel.release(); } catch (e2) {}
    return null;
  }
  return plModel;
}
function mkItems(tracks, order, from) {
  const out = [], free = [];
  const scope = J.key && J.kind ? scopeFromJobOrSrc(J.kind, J.key, J.label).scope : 'all';
  let plMeta = null;
  if (J.plModel) {
    try {
      if (typeof J.plModel.getQueueMetadataAt === 'function') plMeta = J.plModel.getQueueMetadataAt(0);
      else if (typeof J.plModel.getSourceInfo === 'function') plMeta = { sourceInfo: J.plModel.getSourceInfo(), queryPosition: 0, originalModel: J.plModel };
    } catch (e) { plMeta = null; }
  }
  tracks.forEach((t, k) => { try {
    if (!t) { J.skip++; return; }
    const rawA = t.s ? (t.s.attributes || {}) : t;
    const tid = t.id != null ? t.id : (rawA.id != null ? rawA.id : null);
    const aid = rawA.user && rawA.user.id;
    const an = (rawA.publisher_metadata && rawA.publisher_metadata.artist) || (rawA.user && rawA.user.username) || '';
    if (isLessOftenBlocked(tid, aid, an, scope)) { J.skip++; return; }
    if (S.aiSkip && tid != null && isAiRegistered(tid)) { J.skip++; return; }
    let s = t.s;
    if (!s) {
      if (J.plModel && tid != null) {
        try {
          let ps = typeof J.plModel.findSoundById === 'function' ? J.plModel.findSoundById(tid) : null;
          if (!ps && J.plModel.soundsCollection && typeof J.plModel.soundsCollection.get === 'function') ps = J.plModel.soundsCollection.get(tid);
          if (ps) {
            if (!ps.get('media') || !ps.get('title') || !ps.get('waveform_url')) {
              const parsed = typeof ps.parse === 'function' ? ps.parse(Object.assign({}, t)) : Object.assign({}, t);
              delete parsed.resource_id;
              const secTok = typeof J.plModel.get === 'function' && J.plModel.get('secret_token');
              if (secTok && parsed.sharing !== 'public' && !parsed.secret_token) parsed.secret_token = secTok;
              ps.set(parsed);
            }
            if (typeof ps.hold === 'function') ps.hold();
            s = ps;
          }
        } catch (e) { s = null; }
      }
      if (!s) s = new X.Sound(t, { parse: true });
      if (!playable(s)) { J.skip++; s.release(); return; }
      J.known.set(t.id, { id: t.id, s });
    }
    const usePl = !!(plMeta && J.plModel && (s.playlist === J.plModel || s.systemPlaylist === J.plModel));
    const it = new X.Item({}, {
      contextSnapshot: { restoreUrl: J.path },
      originalModel: usePl ? (plMeta.originalModel || J.plModel) : s,
      queryPosition: usePl ? (plMeta.queryPosition || 0) : (from + k),
      sound: s,
      sourceInfo: usePl ? (plMeta.sourceInfo || {}) : {},
      index: J.fed++
    });
    it.cf = { tok: J.tok, order, i: from + k }; out.push(it); free.push(it);
  } catch (e) { J.skip++; console.warn('[cloudFM] titre ignoré', e); } }); // un titre abîmé n'arrête pas le mélange
  return { out, free: () => free.forEach(x => x.release()) };
}
function dropJob() {
  for (const t of J.known.values()) if (t.s) t.s.release();
  if (J.plModel && typeof J.plModel.release === 'function') try { J.plModel.release(); } catch (e) {}
  Object.assign(J, { known: new Map(), secMap: null, plModel: null, grow: null, kind: '', key: '', busy: false, end: false, more: false, count: 0, order: [], at: -1 });
}
let own = false, savedJobCache = undefined;
const nap = ms => new Promise(r => setTimeout(r, ms));
function getSavedJob() {
  if (savedJobCache === undefined) savedJobCache = load('cloudfm.melange.v1', null, 'radiopro.melange.v1');
  return savedJobCache;
}
function clearSavedJobCache() { savedJobCache = null; }
function saveJob() {
  if (J.key && J.order.length) {
    savedJobCache = { kind: J.kind || '', key: J.key, path: J.path, label: J.label, order: J.order.map(x => x.toString(36)).join(' '), at: J.at, part: !!(J.grow && !J.grow.done) };
    store('cloudfm.melange.v1', savedJobCache);
  }
}
async function playShuffle(src, resume) {
  if (!X.ok && !findX()) { toast(tr('errReady')); return; }
  if ((src.kind === 'me' || src.kind === 'meSets' || src.kind === 'meAlbums' || src.kind === 'meStations' || src.kind === 'meFollowing') && X.auth && !X.auth.isLoggedIn()) { toast(tr('errLogin')); return; }
  recordActiveUse();
  pruneLessOften();
  const tok = ++J.tok, alive = () => tok === J.tok; dropJob(); Object.assign(J, { busy: true, kind: (resume && resume.kind) || src.kind || '', key: src.key, path: src.path, n: 0, total: 0 }); jobUI(); let started = false;
  try {
    const step = (n, t) => { J.n = n; J.total = Math.max(n, t || 0); if (alive()) jobUI(); };
    const all = resume ? { ids: resume.order, known: new Map(), label: resume.label, kind: resume.kind || '', plRaw: null, extra: null } : await fetchAll(src, step, alive); if (!alive()) return;
    const effKind = all.kind || J.kind || src.kind || '';
    if (resume && !all.plRaw && src.path && (/^\/stations\/.+/.test(src.path) || /^\/discover\/sets\/[^/]+$/.test(src.path) || /^\/(?!you\/|discover\/)[^/]+\/sets\/[^/]+(\/s-[\w-]+)?$/.test(src.path))) {
      try {
        const pl = await api('resolve', { url: 'https://soundcloud.com' + src.path }, 1);
        if (!alive()) return;
        if (pl) {
          all.plRaw = pl;
          if (pl.secret_token) all.extra = { playlistId: pl.id, playlistSecretToken: pl.secret_token };
        }
      } catch (e) {}
    }
    const scope = scopeFromJobOrSrc(effKind, src.key, all.label).scope;
    const rawIds = resume ? all.ids : shuffle([...new Set(all.ids)]);
    const keep = (id, kt) => {
      const aid = kt && kt.user && kt.user.id;
      const an = kt && ((kt.publisher_metadata && kt.publisher_metadata.artist) || (kt.user && kt.user.username) || '');
      return !isLessOftenBlocked(id, aid, an, scope) && !(S.aiSkip && isAiRegistered(id));
    };
    const ids = rawIds.filter(id => keep(id, all.known && all.known.get(id)));
    let grow = all.grow || null; const at0 = resume ? clamp(resume.at, 0, Math.max(0, ids.length - 1)) : 0;
    if (grow) grow.start(ids, keep);
    else if (resume && resume.part && effKind === 'user') { // reprise d'une longue liste qui n'avait pas fini de se charger
      const u = await api('resolve', { url: 'https://soundcloud.com' + src.path.replace(/\/likes$/, '') }, 1).catch(() => null); if (!alive()) return;
      if (u && u.id) { grow = lkGrow(u.id, u.likes_count, alive, ids); Object.assign(grow, { from: at0 + 1, ids, ok: keep }); }
    }
    if (!ids.length) { J.key = ''; J.kind = ''; toast(tr('errEmpty')); return; }
    const plModel = all.plRaw ? acquirePlaylistModel(all.plRaw, effKind) : null;
    Object.assign(J, { kind: effKind, label: all.label, order: ids, known: all.known, extra: all.extra, secMap: all.secMap || null, plModel, fed: 0, skip: 0, total: ids.length, grow });
    await feed(ids, at0, alive, out => {
      if (started) { X.pm.getQueue().add(out); return; } started = true; own = true; try { X.pm.replaceQueue(out, 0, { userInitiated: true }); } finally { own = false; } bindQueueEvents(); J.busy = false; onTrack(); jobUI();
    }, grow);
    if (!alive()) return; J.end = true; if (!started) { toast(tr('errNone')); dropJob(); return; }
    if (!grow) toast(`${num(J.count)} ✓` + (J.skip ? ` · ${num(J.skip)} ✕` : ''), 3200); topUp();
  } catch (e) {
    if (!alive()) return; console.warn('[cloudFM] mélange', e); if (!started) dropJob(); else J.end = true;
    toast(tr(e.status === 401 || e.status === 403 ? 'errPriv' : 'errNet'), 3200);
  } finally { if (alive()) { J.busy = false; jobUI(); if (CF.onQueue) CF.onQueue(); } }
}
/* g : longue liste qui grandit. La file garde une avance courte : le reste du mélange peut encore bouger, et la mémoire reste légère. */
async function feed(ids, from, alive, give, g) {
  let wide = 1, on = false; const first = from;
  while (alive() && (from < ids.length || (g && !g.done))) {
    if (g) {
      const it = X.pm.getCurrentQueueItem(), r = it && it.cf, cur = r && r.tok === J.tok ? r.i : first;
      if (from >= ids.length || (on && from - cur > (g.done ? 250 : 60))) { await nap(500); continue; }
    }
    const at = from, part = []; for (let k = 0; k < wide && from < ids.length; k++) { const to = Math.min(from + 50, ids.length); part.push(batch(ids.slice(from, to), J.extra)); from = to; }
    if (g) g.from = Math.max(g.from, from);
    const tr_ = (await Promise.all(part)).flat();
    for (let i = 0; i < tr_.length && alive(); i += 50) { const { out, free } = mkItems(tr_.slice(i, i + 50), ids, at + i); if (out.length) { J.count += out.length; give(out); free(); on = true; wide = g ? 1 : 2; } await nap(35); }
    if (alive()) { J.n = Math.min(from, ids.length); if (CF.onQueue) CF.onQueue(); if (J.busy) jobUI(); }
  }
}
async function topUp() {
  if (!J.key || !X.pm) return; const q = X.pm.getQueue(), it = X.pm.getCurrentQueueItem(), r = it && it.cf;
  if (r && r.tok === J.tok) { J.at = r.i; J.order = r.order; saveJob(); }
  if (!J.end || J.more || J.count < 2 || q.indexOf(it) < q.length - 2) return;
  const tok = J.tok, l = shuffle(J.order), lastId = idOf((q.at(q.length - 1) || {}).sound); if (l[0] === lastId) { const k = 1 + rnd(l.length - 1); [l[0], l[k]] = [l[k], l[0]]; }
  J.more = true; J.count = 0; try { await feed(l, 0, () => tok === J.tok, out => q.add(out)); } catch (e) { console.warn('[cloudFM] suite', e); } finally { if (tok === J.tok) J.more = false; }
}
function onReset() { qVer++; bindQueueEvents(); if (own || !J.key) return; J.tok++; dropJob(); jobUI(); if (CF.onQueue) CF.onQueue(); }
const jobText = src => { if (!src || J.key !== src.key) return tr('shuffle'); if (J.busy) return J.total ? `${num(J.n)} / ${num(J.total)}` : tr('loading'); return tr('shuffle'); };

/* ---------- Pont bridge.js / background.js ---------- */
const lyrWait = new Map();
let lyrSeq = 0;
function fetchMultiLyrics(req, signal) {
  return new Promise((ok, ko) => {
    if (signal && signal.aborted) { ko(Object.assign(new Error('Aborted'), { name: 'AbortError' })); return; }
    const id = ++lyrSeq;
    const onAbort = () => { lyrWait.delete(id); ko(Object.assign(new Error('Aborted'), { name: 'AbortError' })); };
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
    const directFallback = async () => {
      try {
        const q = new URLSearchParams();
        if (req.q) q.set('q', req.q);
        else { if (req.track_name) q.set('track_name', req.track_name); if (req.artist_name) q.set('artist_name', req.artist_name); }
        const r = await fetch('https://lrclib.net/api/search?' + q, { signal });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const d = await r.json();
        ok((Array.isArray(d) ? d : []).map(x => Object.assign({}, x, { source: 'LRCLIB' })));
      } catch (e) { ko(e); }
    };
    if (location.origin !== 'https://soundcloud.com') { directFallback(); return; }
    const fb = setTimeout(() => {
      if (!lyrWait.has(id)) return;
      lyrWait.delete(id);
      if (signal) signal.removeEventListener('abort', onAbort);
      directFallback();
    }, 4000);
    lyrWait.set(id, resp => {
      clearTimeout(fb);
      if (signal) signal.removeEventListener('abort', onAbort);
      if (resp && Array.isArray(resp.list)) ok(resp.list);
      else ok([]);
    });
    window.postMessage({ __cfBridge: 'main->iso', kind: 'lyrics', id, req }, location.origin);
  });
}
function fetchGeniusLyrics(url, signal) {
  return new Promise(ok => {
    if (!url || location.origin !== 'https://soundcloud.com' || (signal && signal.aborted)) { ok(''); return; }
    const id = ++lyrSeq;
    const onAbort = () => { lyrWait.delete(id); ok(''); };
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
    const to = setTimeout(() => {
      if (!lyrWait.has(id)) return;
      lyrWait.delete(id);
      if (signal) signal.removeEventListener('abort', onAbort);
      ok('');
    }, 4500);
    lyrWait.set(id, resp => {
      clearTimeout(to);
      if (signal) signal.removeEventListener('abort', onAbort);
      ok((resp && resp.text) || '');
    });
    window.postMessage({ __cfBridge: 'main->iso', kind: 'geniusPage', id, url }, location.origin);
  });
}
function fetchTrackBpm(req) {
  return new Promise(ok => {
    if (location.origin !== 'https://soundcloud.com') { ok({ bpm: 0 }); return; }
    const id = ++lyrSeq;
    const to = setTimeout(() => { if (lyrWait.has(id)) { lyrWait.delete(id); ok({ bpm: 0 }); } }, 10500);
    lyrWait.set(id, resp => { clearTimeout(to); ok(resp || { bpm: 0 }); });
    window.postMessage({ __cfBridge: 'main->iso', kind: 'bpm', id, req }, location.origin);
  });
}
async function translateDirectFallback(lines, targetLang) {
  const tl = targetLang === 'zh' ? 'zh-CN' : String(targetLang || 'en');
  const out = lines.slice(), idxs = [], texts = [];
  for (let i = 0; i < lines.length; i++) {
    const s = String(lines[i] || '').trim();
    if (!s || /^[♪♫•·…\-\s]+$/.test(s)) continue;
    idxs.push(i); texts.push(s);
  }
  if (!texts.length) return out;
  const joinedAll = texts.join('\n');
  let sl = 'auto';
  if ((joinedAll.match(/[\u3040-\u30ff]/g) || []).length >= 4 && tl !== 'ja') sl = 'ja';
  else if ((joinedAll.match(/[\uac00-\ud7af]/g) || []).length >= 4 && tl !== 'ko') sl = 'ko';
  else if ((joinedAll.match(/[\u4e00-\u9fff]/g) || []).length >= 4 && !tl.startsWith('zh')) sl = 'zh-CN';
  else if ((joinedAll.match(/[\u0400-\u04ff]/g) || []).length >= 6 && tl !== 'ru') sl = 'ru';
  else if ((joinedAll.match(/[\u0600-\u06ff]/g) || []).length >= 6 && tl !== 'ar') sl = 'ar';
  else if ((joinedAll.match(/[\u0900-\u097f]/g) || []).length >= 6 && tl !== 'hi') sl = 'hi';
  else if ((joinedAll.match(/[\u0e00-\u0e7f]/g) || []).length >= 6 && tl !== 'th') sl = 'th';
  const hdrs = { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' };
  const callApi = async chunk => {
    const body = 'q=' + encodeURIComponent(chunk);
    try {
      const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t`, { method: 'POST', headers: hdrs, body });
      if (r.ok) { const d = await r.json(); if (Array.isArray(d) && Array.isArray(d[0])) { const t = d[0].map(x => (x && x[0]) || '').join(''); if (t) return t; } }
    } catch (e) {}
    try {
      const r = await fetch(`https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}`, { method: 'POST', headers: hdrs, body });
      if (r.ok) { const d = await r.json(); const f = Array.isArray(d) ? d[0] : null; const t = Array.isArray(f) ? f[0] : (typeof f === 'string' ? f : ''); if (t) return t; }
    } catch (e) {}
    return null;
  };
  let ok = 0;
  for (let s = 0; s < texts.length; s += 70) {
    const sub = texts.slice(s, s + 70);
    const full = await callApi(sub.join('\n'));
    if (!full) continue;
    ok++;
    const parts = full.split(/\r?\n/);
    for (let j = 0; j < sub.length; j++) if (parts[j]) out[idxs[s + j]] = parts[j];
  }
  return ok ? out : null;
}
function translateLyricsLines(lines, targetLang) {
  return new Promise(ok => {
    if (!lines || !lines.length) { ok(null); return; }
    if (location.origin !== 'https://soundcloud.com') { translateDirectFallback(lines, targetLang).then(ok); return; }
    const id = ++lyrSeq;
    const fb = () => translateDirectFallback(lines, targetLang).then(ok);
    const to = setTimeout(() => { if (lyrWait.has(id)) { lyrWait.delete(id); fb(); } }, 5500);
    lyrWait.set(id, resp => {
      clearTimeout(to);
      if (resp && resp.ok && Array.isArray(resp.lines) && resp.lines.length) ok(resp.lines);
      else fb();
    });
    window.postMessage({ __cfBridge: 'main->iso', kind: 'translate', id, req: { lines, targetLang } }, location.origin);
  });
}
async function romanizeDirectFallback(lines, sl) {
  const out = lines.slice();
  const hdrs = { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' };
  let ok = 0;
  for (let s = 0; s < lines.length; s += 45) {
    const sub = lines.slice(s, s + 45);
    const body = 'q=' + encodeURIComponent(sub.join('\n§\n'));
    try {
      const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=en&dt=t&dt=rm`, { method: 'POST', headers: hdrs, body });
      if (r.ok) {
        const d = await r.json();
        const rm = Array.isArray(d) && Array.isArray(d[0]) ? d[0].map(x => (Array.isArray(x) && x[3]) || '').join('') : '';
        if (rm) {
          ok++;
          const parts = rm.split(/\s*§\s*/).map(x => x.trim());
          for (let j = 0; j < sub.length; j++) if (parts[j]) out[s + j] = parts[j];
        }
      }
    } catch (e) {}
  }
  return ok ? out : null;
}
function romanizeLyricsLines(lines, sl) {
  return new Promise(ok => {
    if (!lines || !lines.length) { ok(null); return; }
    if (location.origin !== 'https://soundcloud.com') { romanizeDirectFallback(lines, sl).then(ok); return; }
    const id = ++lyrSeq;
    const fb = () => romanizeDirectFallback(lines, sl).then(ok);
    const to = setTimeout(() => { if (lyrWait.has(id)) { lyrWait.delete(id); fb(); } }, 5500);
    lyrWait.set(id, resp => {
      clearTimeout(to);
      if (resp && resp.ok && Array.isArray(resp.lines) && resp.lines.length) ok(resp.lines);
      else fb();
    });
    window.postMessage({ __cfBridge: 'main->iso', kind: 'romanize', id, req: { lines, sl } }, location.origin);
  });
}

/* ---------- IndexedDB paroles (partagé panneau + popup/PiP) ---------- */
const DB = {
  p: null,
  open() {
    return this.p || (this.p = new Promise((ok, ko) => {
      const r = indexedDB.open('cloudfm', 1);
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('paroles')) r.result.createObjectStore('paroles'); };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ko(r.error);
    }));
  },
  async run(m, f) {
    const d = await this.open();
    return new Promise((ok, ko) => {
      const r = f(d.transaction('paroles', m).objectStore('paroles'));
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ko(r.error);
    });
  },
};
let lyrVer = 1;
const savedOffMap = new Map();
CF.bumpLyr = (id, off) => {
  lyrVer++;
  if (id != null && isFinite(+off)) savedOffMap.set(id, +off);
  else if (id == null) savedOffMap.clear();
};

function buildStateSnapshot(opts) {
  const s = snd(), curIt = X.ok ? X.pm.getCurrentQueueItem() : null;
  let track = null, queue = null;
  if (s && CF.trackInfo) track = CF.trackInfo(s);
  else if (s) {
    const a = s.attributes || {};
    const uPerm = a.user && a.user.permalink;
    const tUrl = a.permalink_url || (uPerm && a.permalink ? `https://soundcloud.com/${uPerm}/${a.permalink}` : '');
    const aUrl = (a.user && a.user.permalink_url) || (uPerm ? `https://soundcloud.com/${uPerm}` : '');
    track = { id: idOf(s), title: a.title || tr('noTrack'), artist: (a.publisher_metadata && a.publisher_metadata.artist) || (a.user && a.user.username) || '', cleanTitle: a.title || '', cleanArtist: (a.user && a.user.username) || '', img: (a.artwork_url || (a.user && a.user.avatar_url) || '').replace(/-large(\.\w+)/, '-t120x120$1'), dur: s.duration() / 1000, url: tUrl, artistUrl: aUrl };
  }
  const wantQ = !opts || (opts.wantQueue !== false && (opts.qVer == null || opts.qVer !== qVer));
  if (wantQ && X.ok) {
    queue = [];
    const q = X.pm.getQueue(), ci = q.indexOf(curIt);
    const start = ci >= 0 ? Math.max(0, ci - 30) : 0;
    const end = Math.min(q.length, (ci >= 0 ? ci : 0) + 45);
    for (let i = start; i < end; i++) {
      const it = q.at(i), ts = it && it.sound; if (!ts) continue;
      const a = ts.attributes || {}, imgU = (a.artwork_url || (a.user && a.user.avatar_url) || '').replace(/-large(\.\w+)/, '-t120x120$1');
      queue.push({ idx: i, id: idOf(ts), title: a.title || tr('noTrack'), artist: (a.publisher_metadata && a.publisher_metadata.artist) || (a.user && a.user.username) || '', img: imgU, dur: ts.duration() / 1000, past: ci >= 0 && i < ci, cur: i === ci });
    }
  }
  const tid = track ? track.id : null;
  const liveLyr = tid != null && CF.getLyricsSnapshot ? CF.getLyricsSnapshot(tid) : null;
  const lyrOff = liveLyr ? (+liveLyr.off || 0) : (tid != null && savedOffMap.has(tid) ? savedOffMap.get(tid) : 0);
  return {
    ok: true, qVer, lyrVer, lyrOff, rate: A.rate || 1, playing: A.playing, repeat: getRepeat(), pos: pos(), dur: dur(), vol: getVol(), theme: curTheme, track, queue,
    s: { mode: S.mode, lang: S.lang, speed: S.speed, reverb: S.reverb, reverbSize: S.reverbSize, muffle: S.muffle, bass: S.bass, treble: S.treble, comp: S.comp, voice: S.voice, deep: S.deep, reduceMotion: S.reduceMotion || ultraOn, ultra: ultraOn, mouseScroll: S.mouseScroll },
  };
}

async function handleBridgeCmd(p) {
  if (!p) return { ok: false };
  const snapOpts = { wantQueue: p.wantQueue !== false, qVer: p.qVer };
  switch (p.type) {
    case 'getState': return buildStateSnapshot(snapOpts);
    case 'getLyrics': {
      const tid = p.id != null ? p.id : A.id;
      if (tid == null) return { ok: true, lyr: null, off: 0, lyrVer };
      const live = CF.getLyricsSnapshot ? CF.getLyricsSnapshot(tid) : null;
      if (live && live.lyr) {
        savedOffMap.set(tid, +live.off || 0);
        return Object.assign({ ok: true, lyrVer }, live);
      }
      try {
        const rec = await DB.run('readonly', st => st.get(tid));
        if (rec && rec.lyr) {
          const off = +rec.off || 0;
          savedOffMap.set(tid, off);
          return { ok: true, lyr: rec.lyr, off, lyrVer };
        }
      } catch (e) {}
      return { ok: true, lyr: null, off: savedOffMap.get(tid) || 0, lyrVer };
    }
    case 'toggle': if (A.playing) pause(); else play(); return buildStateSnapshot(snapOpts);
    case 'play': play(); return buildStateSnapshot(snapOpts);
    case 'pause': pause(); return buildStateSnapshot(snapOpts);
    case 'next': nextTrack(); return buildStateSnapshot(snapOpts);
    case 'prev': prevTrack(); return buildStateSnapshot(snapOpts);
    case 'cycleRepeat': cycleRepeat(); return buildStateSnapshot(snapOpts);
    case 'seek': seek(+p.t || 0); return buildStateSnapshot(snapOpts);
    case 'setVolume': setVol(p.v); return buildStateSnapshot(snapOpts);
    case 'toggleMute': toggleMute(); return buildStateSnapshot(snapOpts);
    case 'setMode': setMode(p.mode === 'original' ? 'original' : 'radio'); return buildStateSnapshot(snapOpts);
    case 'setParam':
      if (p.k in DEF) {
        S[p.k] = p.k === 'deep' ? !!p.v : p.k === 'speed' ? clamp(+p.v, -15, 15) : +p.v;
        S.rPreset = '';
        onParam(p.k);
        if (CF.onRemoteSync) CF.onRemoteSync(p.k);
      }
      return buildStateSnapshot(snapOpts);
    case 'reset':
      Object.assign(S, DEF); S.rPreset = 'Radio FM'; onParam('speed'); onParam('all');
      if (CF.onRemoteSync) CF.onRemoteSync('all');
      return buildStateSnapshot(snapOpts);
    case 'playQueueIdx':
      if (X.ok) { const it = X.pm.getQueue().at(+p.idx); if (it) { qVer++; X.pm.setCurrentItem(it, { userInitiated: true }); } }
      return buildStateSnapshot({ wantQueue: true, qVer: -1 });
    case 'navigate':
      if (p.url) navigateSc(p.url);
      return { ok: true };
  }
  return { ok: true };
}

window.addEventListener('message', ev => {
  if (ev.source !== window || ev.origin !== location.origin) return;
  const d = ev.data;
  if (!d || d.__cfBridge !== 'iso->main') return;
  if ((d.kind === 'lyricsRes' || d.kind === 'geniusRes' || d.kind === 'bpmRes' || d.kind === 'translateRes' || d.kind === 'romanizeRes' || d.kind === 'onboardRes' || d.kind === 'accRes' || d.kind === 'ytFindRes') && lyrWait.has(d.id)) {
    const fn = lyrWait.get(d.id); lyrWait.delete(d.id); fn(d.data);
  } else if (d.kind === 'fresh') {
    setMode('original');
  } else if (d.kind === 'cmd') {
    Promise.resolve().then(() => handleBridgeCmd(d.payload)).then(
      res => window.postMessage({ __cfBridge: 'main->iso', kind: 'res', id: d.id, data: res }, location.origin),
      e => window.postMessage({ __cfBridge: 'main->iso', kind: 'res', id: d.id, data: { ok: false, error: String(e) } }, location.origin)
    );
  }
});

/* ---------- Amis (abonnements mutuels sur notre propre profil SoundCloud) ---------- */
const ME = { user: null, loading: false, friends: null, fLoading: false, failed: false };
const FR_GRADS = [
  'linear-gradient(135deg,#8d7d94,#c58e88)',
  'linear-gradient(135deg,#7f8fa6,#9c88ff)',
  'linear-gradient(135deg,#a38b7c,#d4a373)',
  'linear-gradient(135deg,#708d81,#b4c5b2)',
  'linear-gradient(135deg,#8e7c93,#5a6b82)',
  'linear-gradient(135deg,#b5838d,#e5989b)',
];
function fmtK(n) {
  n = +n || 0;
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'K';
  return String(n);
}
function ensureMe() {
  if (ME.user || ME.loading || ME.failed || !X.ok) return;
  if (X.auth && !X.auth.isLoggedIn()) return;
  ME.loading = true;
  api('me', undefined, 1).then(u => {
    ME.loading = false;
    if (u && u.id && u.permalink) {
      ME.user = u;
      paintSoon();
      /* @@ACC_MGR_START@@ */
      syncAccountOnLogin(u);
      /* @@ACC_MGR_END@@ */
    }
    else ME.failed = true;
  }).catch(() => { ME.loading = false; ME.failed = true; });
}
async function ensureFriends() {
  if (!ME.user || ME.friends || ME.fLoading) return ME.friends;
  ME.fLoading = true;
  try {
    const fetchUsers = async ep => {
      const out = [];
      let u = ep, q = { limit: 200, linked_partitioning: 1 }, guard = 0;
      while (u && guard++ < 40) {
        const r = await api(u, q, 2);
        for (const x of (r && r.collection) || []) if (x && x.id) out.push(x);
        u = r && r.next_href; q = undefined;
      }
      return out;
    };
    const [fings, fers] = await Promise.all([
      fetchUsers(`users/${ME.user.id}/followings`),
      fetchUsers(`users/${ME.user.id}/followers`),
    ]);
    const ferIds = new Set(fers.map(u => u.id));
    ME.friends = fings.filter(u => ferIds.has(u.id));
  } catch (e) {
    console.warn('[cloudFM] friends', e);
    ME.friends = [];
  } finally {
    ME.fLoading = false;
    paintSoon();
  }
  return ME.friends;
}
let frHeadingOrig = null, frHeadingEl = null, frOrigActiveTab = null, wantFriendsUntil = 0, frOverlayOn = false, frHasAnyDom = false;
function clearFriendsDOM() {
  wantFriendsUntil = 0;
  if (!frHasAnyDom && !frOverlayOn && !frHeadingEl && !frOrigActiveTab) return;
  frOverlayOn = false; frHasAnyDom = false;
  document.querySelectorAll('.cf-fr-stat, .cf-fr-tab, .cf-friends-wrap').forEach(el => el.remove());
  document.querySelectorAll('.l-main.cf-fr-active').forEach(el => el.classList.remove('cf-fr-active'));
  if (frHeadingEl && frHeadingEl.isConnected && frHeadingOrig != null) frHeadingEl.textContent = frHeadingOrig;
  frHeadingEl = null; frHeadingOrig = null;
  if (frOrigActiveTab && frOrigActiveTab.isConnected) frOrigActiveTab.classList.add('active');
  frOrigActiveTab = null;
}
function hideFriendsOverlayOnly(clickedTab) {
  if (!frOverlayOn && !clickedTab && !frHeadingEl && !frOrigActiveTab) return;
  frOverlayOn = false;
  document.querySelectorAll('.cf-friends-wrap').forEach(el => el.remove());
  document.querySelectorAll('.l-main.cf-fr-active').forEach(el => el.classList.remove('cf-fr-active'));
  if (frHeadingEl && frHeadingEl.isConnected && frHeadingOrig != null) frHeadingEl.textContent = frHeadingOrig;
  frHeadingEl = null; frHeadingOrig = null;
  const tabA = document.querySelector('.cf-fr-tab .g-tabs-link');
  if (tabA) tabA.classList.remove('active');
  if (clickedTab && clickedTab.isConnected) {
    if (frOrigActiveTab && frOrigActiveTab !== clickedTab && frOrigActiveTab.isConnected) frOrigActiveTab.classList.remove('active');
    clickedTab.classList.add('active');
  } else if (frOrigActiveTab && frOrigActiveTab.isConnected) {
    const tabsUl = frOrigActiveTab.closest('ul');
    if (!tabsUl || !tabsUl.querySelector('li:not(.cf-fr-tab) a.active')) frOrigActiveTab.classList.add('active');
  }
  frOrigActiveTab = null;
}
function buildFriendsGrid() {
  const wrap = h('div', 'cf-friends-wrap');
  if (!ME.friends) {
    wrap.append(h('div', 'cf-fr-empty', tr('loading')));
    return wrap;
  }
  if (!ME.friends.length) {
    wrap.append(h('div', 'cf-fr-empty', tr('noFriends')));
    return wrap;
  }
  const grid = h('div', 'cf-fr-grid');
  const VER = '<svg class="cf-fr-ver" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#3877ff"/><path d="M5 8.2 7.1 10.3 11.2 6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const USR = '<svg class="cf-fr-uico" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="5.2" r="2.7"/><path d="M3 13.5c0-2.6 2.2-4.3 5-4.3s5 1.7 5 4.3z"/></svg>';
  ME.friends.forEach((u, idx) => {
    const card = h('div', 'cf-fr-card');
    const av = h('a', 'cf-fr-av');
    av.href = '/' + u.permalink;
    av.addEventListener('click', () => { wantFriendsUntil = 0; });
    const rawAv = u.avatar_url || '';
    const isDef = !rawAv || /default_avatar/i.test(rawAv);
    if (isDef) {
      av.style.background = FR_GRADS[idx % FR_GRADS.length];
    } else {
      const im = new Image();
      im.loading = 'lazy'; im.alt = u.username || u.permalink;
      im.src = rawAv.replace(/-large(\.\w+)/, '-t200x200$1');
      im.onerror = () => { im.remove(); av.style.background = FR_GRADS[idx % FR_GRADS.length]; };
      av.append(im);
    }
    const nm = h('div', 'cf-fr-name');
    const nmLink = h('a', 'cf-fr-ntxt sc-link-dark sc-link-primary sc-truncate', u.username || u.permalink);
    nmLink.href = '/' + u.permalink;
    nmLink.addEventListener('click', () => { wantFriendsUntil = 0; });
    nm.append(nmLink);
    if (u.verified || (u.badges && u.badges.verified)) {
      const sp = h('span'); sp.innerHTML = VER; nm.append(sp.firstChild);
    }
    const fl = h('div', 'cf-fr-fol');
    const flLbl = (u.followers_count === 1 && tr('followersLbl') === 'followers') ? 'follower' : tr('followersLbl');
    fl.innerHTML = USR + `<span>${fmtK(u.followers_count)} ${flLbl}</span>`;
    const act = h('div', 'cf-fr-act');
    const fBtn = h('button', 'sc-button sc-button-medium sc-button-primary sc-button-selected cf-fr-fbtn', tr('friends'));
    fBtn.type = 'button';
    let isFol = true, busy = false;
    fBtn.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      if (busy || !X.$) return;
      busy = true; fBtn.disabled = true;
      const next = !isFol;
      X.$.ajax({ url: API + 'me/followings/' + u.id, type: next ? 'PUT' : 'DELETE' }).then(() => {
        isFol = next;
        fBtn.textContent = isFol ? tr('friends') : 'Follow back';
        fBtn.classList.toggle('sc-button-selected', isFol);
        fBtn.classList.toggle('sc-button-cta', !isFol);
      }).always(() => { busy = false; fBtn.disabled = false; });
    });
    act.append(fBtn);
    card.append(av, nm, fl, act);
    grid.append(card);
  });
  wrap.append(grid);
  return wrap;
}
function paintFriends() {
  if (!S.showFriends || ultraOn) { clearFriendsDOM(); return; }
  ensureMe();
  if (!ME.user || !ME.user.permalink) return;
  const mySlug = ME.user.permalink.toLowerCase();
  const p = location.pathname.replace(/\/+$/, '');
  const segs = p.split('/').filter(Boolean);
  if (!segs.length || segs[0].toLowerCase() !== mySlug) { clearFriendsDOM(); return; }

  ensureFriends();
  const frCount = ME.friends ? String(ME.friends.length) : '…';

  // 1. Statistique "Friends" sur notre page profil à côté de Followers / Following / Tracks
  const folLink = [...document.querySelectorAll(`a[href="/${ME.user.permalink}/following"], a[href="/${mySlug}/following"]`)]
    .find(a => !a.closest('.g-tabs') && a.closest('table, .infoStats, [class*="infoStats"]'));
  if (folLink) {
    const cell = folLink.closest('td, .infoStats__stat') || folLink.parentElement;
    const row = cell && cell.parentElement;
    if (row) {
      let stat = row.querySelector('.cf-fr-stat');
      if (!stat) {
        stat = document.createElement(cell.tagName);
        stat.className = (cell.className || '') + ' cf-fr-stat';
        const link = h('a', folLink.className || 'infoStats__statLink');
        link.href = `/${ME.user.permalink}/following#cf-friends`;
        const ttlSrc = cell.querySelector('.infoStats__title, h3, [class*="title"]');
        const valSrc = cell.querySelector('.infoStats__value, [class*="value"]');
        const ttl = document.createElement(ttlSrc ? ttlSrc.tagName : 'h3');
        ttl.className = (ttlSrc ? ttlSrc.className : 'infoStats__title') + ' cf-fr-ttl';
        const val = document.createElement(valSrc ? valSrc.tagName : 'div');
        val.className = (valSrc ? valSrc.className : 'infoStats__value') + ' cf-fr-val';
        link.append(ttl, val);
        stat.append(link);
        link.addEventListener('click', e => {
          e.preventDefault();
          if (location.pathname.toLowerCase() === `/${mySlug}/following`) {
            if (location.hash !== '#cf-friends') history.replaceState(null, '', location.pathname + '#cf-friends');
            window.scrollTo(0, 0);
            paintPage();
          } else {
            wantFriendsUntil = Date.now() + 3000;
            folLink.click();
          }
        });
        row.append(stat);
        frHasAnyDom = true;
      }
      const ttlEl = stat.querySelector('.cf-fr-ttl'), valEl = stat.querySelector('.cf-fr-val');
      if (ttlEl && ttlEl.textContent !== tr('friends')) ttlEl.textContent = tr('friends');
      if (valEl && valEl.textContent !== frCount) valEl.textContent = frCount;
    }
  }

  // 2. Onglet & grille "Friends" sur /<me>/likes, /<me>/following, /<me>/followers
  const sub = (segs[1] || '').toLowerCase();
  if (sub === 'likes' || sub === 'following' || sub === 'followers') {
    const tabsUl = [...document.querySelectorAll('ul.g-tabs, .userNetworkTabs ul, .g-tabs')]
      .find(ul => ul.querySelector(`a[href*="/followers"], a[href*="/following"]`));
    if (tabsUl) {
      if (wantFriendsUntil > Date.now()) {
        wantFriendsUntil = 0;
        if (location.hash !== '#cf-friends') history.replaceState(null, '', location.pathname + '#cf-friends');
        window.scrollTo(0, 0);
      }
      let li = tabsUl.querySelector('.cf-fr-tab');
      if (!li) {
        li = h('li', 'g-tabs-item cf-fr-tab');
        const a = h('a', 'g-tabs-link', tr('friends'));
        a.href = `/${ME.user.permalink}/following#cf-friends`;
        a.addEventListener('click', e => {
          e.preventDefault();
          wantFriendsUntil = 0;
          if (location.hash !== '#cf-friends') history.replaceState(null, '', location.pathname + '#cf-friends');
          window.scrollTo(0, 0);
          paintPage();
        });
        li.append(a);
        tabsUl.append(li);
        frHasAnyDom = true;
      }
      for (const other of tabsUl.querySelectorAll('li:not(.cf-fr-tab) a')) {
        if (!other.__cfFrB) {
          other.__cfFrB = true;
          other.addEventListener('click', () => {
            wantFriendsUntil = 0;
            if (location.hash === '#cf-friends') {
              history.replaceState(null, '', location.pathname);
              hideFriendsOverlayOnly(other);
              window.scrollTo(0, 0);
            }
          });
        }
      }
      const tabA = li.querySelector('a');
      const wantLbl = tr('friends');
      if (tabA && tabA.textContent !== wantLbl) tabA.textContent = wantLbl;

      const isFrView = location.hash === '#cf-friends';
      if (isFrView) {
        const curAct = tabsUl.querySelector('li:not(.cf-fr-tab) a.active');
        if (curAct) { frOrigActiveTab = curAct; curAct.classList.remove('active'); }
        tabA.classList.add('active');
        // Cibler le <a> interne de .userNetworkTop__title pour préserver le lien et le grid de .userNetworkInfo
        const hd = document.querySelector('.userNetworkTop__title a') || document.querySelector('.userNetworkTop__title, .userNetwork h1, h1.sc-text-h2');
        if (hd) {
          if (frHeadingEl !== hd) { frHeadingEl = hd; frHeadingOrig = hd.textContent; }
          const wantHd = tr('friends');
          if (hd.textContent !== wantHd) hd.textContent = wantHd;
        }
        // Monter dans .l-main (frère de .l-top qui est position:fixed!) et masquer tout le contenu Followers/Following/Likes via CSS
        const lTop = tabsUl.closest('.l-top');
        const lMain = (lTop && lTop.parentElement && lTop.parentElement.querySelector(':scope > .l-main'))
          || document.querySelector('.l-fixed-top-one-column > .l-main, .l-main');
        if (lMain) {
          frOverlayOn = true; frHasAnyDom = true;
          document.querySelectorAll('.l-main.cf-fr-active').forEach(el => { if (el !== lMain) el.classList.remove('cf-fr-active'); });
          lMain.classList.add('cf-fr-active');
          const sig = (ME.friends ? ME.friends.map(u => u.id).join(',') : 'loading') + '|' + S.lang;
          let wrap = lMain.querySelector(':scope > .cf-friends-wrap');
          if (!wrap || wrap.dataset.sig !== sig) {
            if (wrap) wrap.remove();
            wrap = buildFriendsGrid();
            wrap.dataset.sig = sig;
            lMain.append(wrap);
          }
        }
      } else {
        hideFriendsOverlayOnly();
      }
    }
  } else {
    hideFriendsOverlayOnly();
  }
}

/* ---------- cache local des likes (IndexedDB + chargement parallèle), affiché par pages.js ---------- */
const LK_DB_NAME = 'cloudfm_likes_v2';
const LK_TTL_MS = 45 * 60 * 1000;
const LK = {
  uid: null, order: [], rawMap: new Map(), missingIds: new Set(), old: new Set(),
  db: null, dbLoaded: false, syncing: false, done: false, stale: false, late: false,
  lastSync: 0, goneAt: 0, tok: 0, waiters: [], recent: new Map(),
};
function lkNotifyWaiters() {
  const ws = LK.waiters.splice(0);
  for (const fn of ws) try { fn(); } catch (e) {}
}
function lkWaitTick(ms = 4000) {
  return new Promise(ok => {
    let done = false;
    const t = setTimeout(() => { if (!done) { done = true; ok(); } }, ms);
    LK.waiters.push(() => { if (!done) { done = true; clearTimeout(t); ok(); } });
  });
}
function lkOpenDb() {
  if (LK.db) return Promise.resolve(LK.db);
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise(ok => {
    try {
      const req = indexedDB.open(LK_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('tracks')) db.createObjectStore('tracks', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('order')) db.createObjectStore('order', { keyPath: 'uid' });
      };
      req.onsuccess = () => { LK.db = req.result; ok(LK.db); };
      req.onerror = () => ok(null);
      req.onblocked = () => ok(null);
    } catch (e) { ok(null); }
  });
}
async function lkLoadFromDb(uid) {
  const db = await lkOpenDb();
  if (!db) return false;
  const now = Date.now();
  return new Promise(ok => {
    try {
      const tx = db.transaction(['order', 'tracks'], 'readonly');
      const rOrd = tx.objectStore('order').get(uid);
      // par paquets : 5 000 titres relus d'un coup figeaient la page
      const st = tx.objectStore('tracks'), N = 400;
      const lire = apres => {
        const rq = apres == null ? st.getAll(null, N) : st.getAll(IDBKeyRange.lowerBound(apres, true), N);
        rq.onsuccess = () => {
          const l = rq.result || []; if (l.length === N) lire(l[N - 1].id);
          for (const rec of l) {
            if (rec && rec.id && rec.raw && !LK.rawMap.has(rec.id)) {
              LK.rawMap.set(rec.id, rec.raw);
              if (!rec.ts || now - rec.ts >= LK_TTL_MS) LK.old.add(rec.id); // affiché tout de suite, rafraîchi ensuite
            }
          }
        };
      };
      lire();
      tx.oncomplete = () => {
        const ord = rOrd.result;
        if (ord && Array.isArray(ord.ids) && ord.ids.length && !LK.order.length) {
          LK.order = ord.ids;
        }
        if (ord && Array.isArray(ord.gone) && now - ord.goneAt < 864e5) { LK.goneAt = ord.goneAt; for (const id of ord.gone) if (!LK.rawMap.has(id)) LK.missingIds.add(id); }
        ok(true);
      };
      tx.onerror = () => ok(false);
    } catch (e) { ok(false); }
  });
}
/* enregistrement en tâche de fond, par petits paquets, quand la page n'a rien d'autre à faire */
const lkIdle = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 60));
let lkPutQ = [], lkPutOn = false;
function lkPutStep() {
  lkPutOn = false; if (!LK.db) { lkPutQ = []; return; }
  const l = lkPutQ.splice(0, 40); if (!l.length) return;
  try {
    const st = LK.db.transaction('tracks', 'readwrite').objectStore('tracks');
    for (const rec of l) st.put(rec);
  } catch (e) {}
  if (lkPutQ.length) { lkPutOn = true; lkIdle(lkPutStep); }
}
function lkPutTracksDb(raws) {
  if (!raws || !raws.length || !LK.db) return;
  const ts = Date.now();
  for (const raw of raws) if (raw && raw.id) lkPutQ.push({ id: raw.id, ts, raw });
  if (!lkPutOn && lkPutQ.length) { lkPutOn = true; lkIdle(lkPutStep); }
}
function lkPutOrderDb(uid, ids) {
  if (!uid || !LK.db) return;
  try {
    const tx = LK.db.transaction('order', 'readwrite');
    tx.objectStore('order').put({ uid, ids, ts: Date.now(), gone: [...LK.missingIds], goneAt: LK.goneAt });
  } catch (e) {}
}
function clearLikesSearchCache() {
  LK.tok++; lkPutQ = [];
  LK.order = []; LK.rawMap.clear(); LK.missingIds.clear(); LK.old.clear(); LK.goneAt = 0;
  LK.dbLoaded = false; LK.syncing = false; LK.done = false; LK.stale = true; LK.lastSync = 0;
  lkNotifyWaiters();
  try {
    if (LK.db) {
      const tx = LK.db.transaction(['tracks', 'order'], 'readwrite');
      tx.objectStore('tracks').clear();
      tx.objectStore('order').clear();
    } else if (typeof indexedDB !== 'undefined') {
      indexedDB.deleteDatabase(LK_DB_NAME);
      try { indexedDB.deleteDatabase('cloudfm_likes_v1'); } catch (e2) {}
    }
  } catch (e) {}
}
CF.clearLikesCache = clearLikesSearchCache;

/* un j'aime donné ou retiré à l'instant met un moment à apparaître dans la liste du serveur : le nôtre fait foi */
function lkRecent(ids) {
  for (const [id, r] of LK.recent) {
    if (Date.now() - r.t > 6e5) { LK.recent.delete(id); continue; }
    const i = ids.indexOf(id);
    if (r.on && i < 0) ids.unshift(id); else if (!r.on && i >= 0) ids.splice(i, 1);
  }
  return ids;
}
function lkKeep(raws) {
  const got = [];
  for (const raw of raws || []) if (raw && raw.id) {
    LK.rawMap.set(raw.id, raw); LK.missingIds.delete(raw.id); got.push(raw);
    if (LK.old.delete(raw.id) && X.Sound.instances.get(raw.id)) new X.Sound(raw, { parse: true }).release();
  }
  if (got.length) lkPutTracksDb(got);
  return got;
}
/* lit les fiches par lots de 50 ; rend les numéros des lots qui n'ont pas pu être lus */
async function lkFetchAll(ids, alive, conc) {
  const lots = [], fail = [];
  for (let k = 0; k < ids.length; k += 50) lots.push(ids.slice(k, k + 50));
  let cur = 0;
  await Promise.all(Array.from({ length: Math.min(conc, lots.length) }, async () => {
    while (cur < lots.length && alive()) {
      const ch = lots[cur++]; let res = null;
      try { res = await api('tracks', { ids: ch.join(',') }, 3); } catch (e) {}
      if (!alive()) return;
      if (Array.isArray(res)) lkKeep(res); else fail.push(...ch);
      for (const id of ch) if (!LK.rawMap.has(id)) LK.missingIds.add(id); // la suite de la liste n'attend pas
      lkNotifyWaiters();
    }
  }));
  return fail;
}
/* titres que la lecture par lots n'a pas rendus : on réessaie, puis on relit la liste des likes page par page */
async function lkRescue(uid, fail, alive) {
  const n = LK.rawMap.size;
  if (fail.length) { await new Promise(r => setTimeout(r, 1500)); if (!alive()) return false; await lkFetchAll(fail, alive, 2); }
  const left = LK.order.filter(id => !LK.rawMap.has(id));
  if (left.length && Date.now() - LK.goneAt > 864e5 && alive()) {
    const want = new Set(left); let u = `users/${uid}/track_likes`, q = { limit: 200, linked_partitioning: 1 }, guard = 0;
    try {
      while (u && want.size && alive() && guard++ < 80) {
        const r = await api(u, q, 2); if (!alive()) return false;
        for (const raw of lkKeep(((r && r.collection) || []).map(c => c && c.track).filter(t => t && want.has(t.id)))) want.delete(raw.id);
        u = r && r.next_href; q = undefined;
      }
      if (!u || !want.size) LK.goneAt = Date.now();
    } catch (e) {}
  }
  return LK.rawMap.size > n;
}
async function lkFetchOne(id) {
  try { const r = await api('tracks', { ids: String(id) }, 2); if (lkKeep(r).length) { LK.late = true; lkNotifyWaiters(); if (PG.s && PG.s.mine) pgFeed(PG.s); } } catch (e) {}
}
async function warmLikesRawCache(uid, force) {
  uid = String(uid || (ME.user && ME.user.id) || '');
  if (!uid || !X.ok) return;
  if (LK.uid !== uid) {
    LK.tok++;
    LK.uid = uid; LK.order = []; LK.recent.clear(); LK.rawMap.clear(); LK.missingIds.clear(); LK.old.clear(); LK.goneAt = 0;
    LK.dbLoaded = false; LK.syncing = false; LK.done = false; LK.stale = false; LK.lastSync = 0;
  }
  if (!LK.dbLoaded) {
    LK.dbLoaded = true;
    await lkLoadFromDb(uid);
    lkNotifyWaiters();
  }
  if (LK.syncing) return;
  if (!force && !LK.stale && LK.done && Date.now() - LK.lastSync < 60000) return;
  LK.syncing = true; LK.stale = false;
  const tok = ++LK.tok, alive = () => tok === LK.tok && LK.uid === uid;
  try {
    let ids = [];
    try {
      let u = 'me/track_likes/ids', q = { limit: 5000, linked_partitioning: 1 }, guard = 0;
      while (u && alive() && guard++ < 20) {
        const r = await api(u, q, 2);
        if (r && Array.isArray(r.collection)) ids.push(...r.collection);
        u = r && r.next_href; q = undefined;
      }
    } catch (e) { ids = []; }
    if (!alive()) return;
    if (ids.length) {
      const seen = new Set(), uniq = [];
      for (const id of ids) if (id && !seen.has(id)) { seen.add(id); uniq.push(id); }
      LK.order = lkRecent(uniq);
      lkNotifyWaiters();
      const need = uniq.filter(id => !LK.rawMap.has(id) && !LK.missingIds.has(id));
      let fail = [];
      if (need.length) {
        fail = await lkFetchAll(need, alive, 6);
        if (!alive()) return;
      }
      if (!alive()) return;
      LK.done = true; LK.lastSync = Date.now(); LK.syncing = false; lkNotifyWaiters();
      if (await lkRescue(uid, fail, alive)) { LK.late = true; lkNotifyWaiters(); if (PG.s && PG.s.mine) pgFeed(PG.s); }
      if (!alive()) return;
      lkPutOrderDb(uid, LK.order);
      /* fiches anciennes : déjà affichées, remises à jour doucement ensuite */
      const old = uniq.filter(id => LK.old.has(id));
      if (old.length) { await lkFetchAll(old, alive, 2); if (!alive()) return; }
    } else {
      const fbIds = [], seen = new Set();
      let u = `users/${uid}/track_likes`, q = { limit: 200, linked_partitioning: 1 }, guard = 0;
      while (u && alive() && guard++ < 80) {
        const r = await api(u, q, 2);
        if (!alive()) return;
        const got = [];
        for (const c of (r && r.collection) || []) {
          const raw = c && c.track;
          if (!raw || !raw.id || seen.has(raw.id)) continue;
          seen.add(raw.id); fbIds.push(raw.id);
          LK.rawMap.set(raw.id, raw); got.push(raw);
        }
        if (got.length) lkPutTracksDb(got);
        LK.order = fbIds.slice();
        lkNotifyWaiters();
        u = r && r.next_href; q = undefined;
      }
      if (!alive()) return;
      if (fbIds.length) lkPutOrderDb(uid, LK.order);
    }
    LK.done = true;
    LK.lastSync = Date.now();
  } catch (e) {
    console.warn('[cloudFM] likes accelerator', e);
  } finally {
    if (tok === LK.tok) { LK.syncing = false; lkNotifyWaiters(); }
  }
}
/* ---------- boutons dans les pages de SoundCloud ---------- */
const IC_SHUF = '<path d="M3 6.5h3.2c1.6 0 3 .8 3.9 2.1l3.8 6.8c.9 1.3 2.3 2.1 3.9 2.1H21"/><path d="M3 17.5h3.2c1.6 0 3-.8 3.9-2.1M13.9 8.6c.9-1.3 2.3-2.1 3.9-2.1H21"/><path d="m18.3 3.8 2.7 2.7-2.7 2.7M18.3 14.8l2.7 2.7-2.7 2.7"/>';
const h = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const svg = d => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
let shufB = null, radB = null, paintQ = 0, paintDomTmr = 0, domObs = null, paintInt = 0, lastNavHref = '';
function spot(src) {
  const q = s => document.querySelector(s); let e;
  if (src.kind === 'set' || src.kind === 'station') { if ((e = q('.systemPlaylistDetails__controls'))) return [e, e.firstElementChild]; if ((e = q('.listenEngagement__actions .sc-button-group'))) return [e, e.firstElementChild]; return null; }
  if (src.kind === 'user') { if ((e = q('.userNetwork__likeActions'))) return [e, e.firstElementChild]; return null; }
  if (src.kind === 'userFollowing') return null; // mélange des suivis : seulement dans la bibliothèque (/you/following)
  if (src.kind === 'userSets' || src.kind === 'userAlbums' || src.kind === 'userReposts' || src.kind === 'userTracks' || src.kind === 'userPop' || src.kind === 'userAll') {
    if ((e = q('.userInfoBar__buttons .sc-button-group'))) return [e, e.firstElementChild];
    if ((e = q('.userInfoBar__buttons'))) return [e, e.firstElementChild];
    return null;
  }
  if ((e = q('.collectionSection__top'))) { const f = e.querySelector('.collectionSection__flexFill'); return [e, f || e.children[1] || null]; }
  return null;
}
function paintPage() {
  if (ultraOn) return;
  const src = source(), onFriends = frOverlayOn || location.hash === '#cf-friends' || wantFriendsUntil > Date.now();
  const at = src && !onFriends && !(src.kind === 'set' && src.path !== location.pathname.replace(/\/+$/, '')) ? spot(src) : null;
  if (!at) { if (shufB && shufB.isConnected) shufB.remove(); }
  else {
    if (!shufB) { shufB = h('button', 'cf-shuf'); shufB.type = 'button'; shufB.innerHTML = svg(IC_SHUF) + '<span></span>'; shufB.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const s = source(); if (s && !(J.busy && J.key === s.key)) playShuffle(s); }); }
    let ref = at[1]; while (ref && (ref === shufB || ref === PG.box)) ref = ref.nextElementSibling; // jamais se prendre soi-même pour repère
    if (shufB.parentElement !== at[0] || shufB.nextElementSibling !== ref) at[0].insertBefore(shufB, ref);
    const t = jobText(src), s = shufB.lastChild; if (s.textContent !== t) s.textContent = t; shufB.classList.toggle('busy', J.busy && J.key === src.key);
  }
  if (!radB || !radB.isConnected) {
    const hd = document.querySelector('.header__right');
    if (hd) {
      if (!radB) {
        radB = h('button', 'cf-open header__link'); radB.type = 'button';
        radB.textContent = 'cloudFM';
        radB.title = 'cloudFM';
        radB.addEventListener('click', () => {
          if (detectScQueueOpen() && S.side === 'right') {
            closeScQueue();
            if (!S.open) togglePanel(true);
            else {
              scQueueOpen = false; scQueueBlocking = false;
              if (CF.onScQueue) CF.onScQueue(false);
              paintPage();
            }
            return;
          }
          togglePanel();
        });
      }
      hd.insertBefore(radB, hd.firstChild);
    }
  }
  const hdRight = (radB && radB.parentElement) || document.querySelector('.header__right');
  if (hdRight) {
    for (const el of hdRight.querySelectorAll('a, button')) {
      if (el === radB || el.classList.contains('header__creatorUpsell')) continue;
      const hr = (el.getAttribute('href') || '').toLowerCase();
      const tx = (el.textContent || '').trim();
      const isGoUpsell = el.classList.contains('header__goUpsell')
        || /(?:checkout\.soundcloud\.com\/go|^\/go(?:[/?#]|$)|soundcloud\.com\/go(?:[/?#]|$))/.test(hr)
        || (/\bgo\s*\+/i.test(tx) && tx.length <= 32);
      if (isGoUpsell) {
        if (el.style.display !== 'none') el.style.setProperty('display', 'none', 'important');
        const wrap = el.parentElement;
        if (wrap && wrap !== hdRight && wrap.classList.contains('header__upsellWrapper') && wrap.querySelectorAll('a, button').length === 1 && wrap.style.display !== 'none') {
          wrap.style.setProperty('display', 'none', 'important');
        }
      }
    }
  }
  if (radB) {
    const visOpen = !!(S.open && !isScQueueBlocking());
    radB.classList.toggle('on', S.mode === 'radio');
    radB.classList.toggle('open', visOpen);
    radB.setAttribute('aria-expanded', visOpen);
    maybeStartOnboard();
  }
  paintFriends();
  paintLists(src, at);
  hookMenus(); hookFrames(); /* @@GO_START@@ */dlRow(document);/* @@GO_END@@ */ paintSearch();
  /* @@ACC_MGR_START@@ */
  paintAccountMenu();
  /* @@ACC_MGR_END@@ */
  if (!scQueueTarget) syncScQueueHide();
}
function paintSoon() {
  if (ultraOn) return;
  if (!paintQ) paintQ = requestAnimationFrame(() => {
    paintQ = 0;
    paintPage();
    const curNav = location.pathname + location.search;
    if (curNav !== lastNavHref) { lastNavHref = curNav; if (CF.onNav) CF.onNav(); }
  });
}
function isNoisyMutation(muts) {
  for (let i = 0; i < muts.length; i++) {
    const t = muts[i].target;
    if (!t || t === document.body) return false;
    if (host && (t === host || host.contains(t))) continue;
    const cls = typeof t.className === 'string' ? t.className : '';
    if (cls && /playbackTimeline|playControls|playbackSoundBadge|waveform|commentPopover|sc-tooltip|soundActions__stats|announcements|header__soundInput/.test(cls)) continue;
    return false;
  }
  return true;
}
function paintSoonDom(muts) {
  if (ultraOn || document.hidden || paintDomTmr || isNoisyMutation(muts)) return;
  paintDomTmr = setTimeout(() => { paintDomTmr = 0; if (!ultraOn && !document.hidden) paintSoon(); }, 250);
}
function jobUI() { paintPage(); if (CF.onJob) CF.onJob(); }
const PAGE_CSS = `
.cf-shuf{display:inline-flex;align-items:center;gap:7px;height:32px;padding:0 14px 0 11px;margin:0 16px 0 0;border:0;border-radius:4px;background:#ff5500;color:#fff;font:600 13.5px/1 Inter,system-ui,"Segoe UI",sans-serif;cursor:pointer;vertical-align:middle;white-space:nowrap;font-variant-numeric:tabular-nums;float:none;flex:none;transition:background .14s,transform .1s}
.cf-shuf:hover{background:#ff6b1a}.cf-shuf:active{transform:scale(.98)}.cf-shuf:focus-visible,.cf-open:focus-visible{outline:2px solid #ff7426;outline-offset:2px}.cf-shuf .i{width:15px;height:15px;flex:none}
.cf-shuf.busy{background:#361d10;color:#ff8a47;box-shadow:inset 0 0 0 1px rgba(255,116,38,.4);cursor:progress}
.collectionSection__top .cf-shuf{margin:0 16px 0 6px}
.userNetwork__likeActions{display:inline-flex;align-items:center;gap:8px}
.userNetwork__likeActions .cf-shuf{margin:0}
.listenEngagement__actions .cf-shuf,.userInfoBar__buttons .cf-shuf{float:left;height:32px;padding:0 14px 0 11px;margin:0 16px 0 0;font-size:13.5px;border-radius:4px}
.soundActions--ownTrackPage .cf-shuf{margin-right:8px}
/* Recherche : le champ reprend la classe de SoundCloud (sc-input), donc ses couleurs, son contour et son focus */
.cf-sq{display:flex;flex-wrap:wrap;gap:2px 20px;padding:0 0 12px 16px;line-height:22px}
.cf-sq b{font-weight:600}
.cf-sq-w .searchList__empty{visibility:hidden}
.cf-find{position:relative;width:180px;height:32px;margin:0;padding:0;box-sizing:border-box}
.cf-find .textfield__inputWrapper{position:relative}
.cf-find .textfield__input.sc-input{display:block;width:100%;height:32px;margin:0;padding:6px 40px 6px 16px;box-sizing:border-box;border:1px solid transparent;border-radius:3px;font-size:14px;line-height:18px;transition:border-color .1s}
.cf-find .textfield__input:focus{border-color:var(--input-focus-border-color,var(--secondary-color,#999))}
.cf-find .textfield__clearContainer{position:absolute;right:12px;top:50%;width:24px;height:24px;margin-top:-12px;z-index:2;cursor:pointer}
.cf-find .textfield__clear{display:block;width:24px;height:24px;color:var(--secondary-color,#999)}
.cf-find .textfield__clearContainer:hover .textfield__clear{color:rgba(var(--secondary-rgb,153,153,153),.4)}
.cf-find .textfield__input:placeholder-shown+.textfield__clearContainer{display:none}
/* barre de l'artiste : une seule ligne quelle que soit la langue ; c'est le filtre qui cède la place */
.userInfoBar__buttons .sc-button-group.cf-bar{display:flex;flex-wrap:nowrap;align-items:center;justify-content:flex-end}
.cf-bar>*{flex:0 0 auto;float:none}
.cf-bar>.cf-find{flex:1 1 92px;width:92px;max-width:180px;margin:0 16px 0 0}
.userInfoBar__buttons.cf-bar-w{flex:1 1 auto}
.cf-none{margin:0;padding:48px 16px;text-align:center;color:var(--secondary-color,#999);font-size:14px;line-height:20px}
.listenEngagement__actions .cf-shuf .i,.userInfoBar__buttons .cf-shuf .i{width:15px;height:15px}
/* Bouton cloudFM natif SoundCloud : espacé comme les autres, gris fermé, blanc ouvert (hors Radio), orange si Radio active */
.header__right .cf-open{display:flex;align-items:flex-start;height:46px;padding:13px 8px;margin:0 4px 0 0;box-sizing:border-box;background:transparent;border:0;border-radius:0;font:inherit;color:var(--secondary-color,#999);cursor:pointer;text-decoration:none;white-space:nowrap;flex:none;transition:color 100ms ease-in-out}
.header__right .cf-open:hover,.header__right .cf-open:focus-visible{color:var(--primary-color,#fff);text-decoration:none;outline:0}
.header__right .cf-open.open{color:var(--primary-color,#fff);border-bottom:2px solid var(--primary-color,#fff);padding-bottom:11px}
.header__right .cf-open.on,.header__right .cf-open.on.open{color:var(--special-color,#f50)}
.header__right .cf-open.on.open{border-bottom-color:var(--special-color,#f50)}
/* Masquer "Try Go+" / "Essayer Go+" dans l'en-tête pour redonner sa largeur à la barre de recherche */
.header__right .header__goUpsell,
.header__right .header__upsellWrapper:has(> a[href*="checkout.soundcloud.com/go"]):not(:has(.header__creatorUpsell)),
.header__right .header__upsellWrapper:has(> a[href^="/go"]):not(:has(.header__creatorUpsell)),
.header__right a[href*="checkout.soundcloud.com/go"],
.header__right a[href^="/go"],
.header__right a[href^="https://soundcloud.com/go"]{display:none!important}
/* Grille Amis (même interface, espacement et survol que Following / Followers de SoundCloud) */
.cf-fr-stat a{cursor:pointer;text-decoration:none}
.l-main.cf-fr-active > :not(.cf-friends-wrap){display:none!important}
.cf-friends-wrap{margin:80px 0 24px;padding:0 16px 0 0;box-sizing:border-box}
.cf-fr-empty{padding:48px 16px;text-align:center;color:var(--secondary-color,#999);font-size:14px}
.cf-fr-grid{display:grid;grid-template-columns:repeat(6,180px);justify-content:space-between;margin:0 16px}
@media (max-width:1239px){.cf-fr-grid{grid-template-columns:repeat(6,160px)}}
@media (max-width:1079px){.cf-fr-grid{grid-template-columns:repeat(6,140px)}}
.cf-fr-card{display:flex;flex-direction:column;box-sizing:border-box;width:100%;margin-top:8px;min-width:0}
.cf-fr-av{width:100%;aspect-ratio:1;border-radius:50%;overflow:hidden;display:block;background:#262626;flex:none;text-decoration:none}
.cf-fr-av img{width:100%;height:100%;object-fit:cover;display:block}
.cf-fr-name{display:flex;flex-direction:row;align-items:center;justify-content:center;gap:4px;margin:16px 0 2px;min-height:18px;max-width:100%;font-size:14px;font-weight:700;line-height:1.3}
.cf-fr-ntxt{display:inline-block;max-width:85%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--primary-color,#fff);text-decoration:none}
.cf-fr-ntxt:hover{text-decoration:none}
.cf-fr-ver{width:14px;height:14px;flex:none}
.cf-fr-fol{display:flex;flex-direction:row;align-items:center;justify-content:center;gap:4px;margin-bottom:8px;color:var(--font-secondary-color,var(--secondary-color,#999));font-size:12px;line-height:1.3}
.cf-fr-uico{width:12px;height:12px;opacity:.75;flex:none}
.cf-fr-act{display:flex;flex-direction:row;justify-content:center;margin-bottom:12px;opacity:0;pointer-events:none}
.cf-fr-card:hover .cf-fr-act,.cf-fr-card:focus-within .cf-fr-act{opacity:1;pointer-events:auto}
.cf-fr-fbtn{cursor:pointer}
/* Grille /you/likes : suppression des cases grises vides + espacement uniforme (CSS Grid 1:1 avec SoundCloud, sans étirer la dernière ligne) */
.collectionSection .audibleTilePlaceholder,
.collectionSection .badgeList__item:has(.audibleTilePlaceholder),
.collectionSection .soundBadgeList__item:has(.audibleTilePlaceholder){display:none!important}
.collectionSection .badgeList > ul{display:grid!important;grid-template-columns:repeat(auto-fill,180px);column-gap:12px;justify-content:space-between!important;align-items:start}
.collectionSection .badgeList > ul::before,
.collectionSection .badgeList > ul::after{content:none!important;display:none!important}
.collectionSection .badgeList > ul > .badgeList__item{margin-left:0!important;margin-right:0!important}
@media (max-width:1239px){.collectionSection .badgeList > ul{grid-template-columns:repeat(auto-fill,160px)}}
@media (max-width:1079px){.collectionSection .badgeList > ul{grid-template-columns:repeat(auto-fill,140px)}}
/* @@ACC_MGR_START@@ */
.cf-acc-li{border-top:1px solid var(--highlight-color,rgba(255,255,255,.1));margin-top:4px;padding-top:4px}
.cf-acc-link{cursor:pointer}
.cf-acc-ico{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;margin-right:10px;flex:none}
/* @@ACC_MGR_END@@ */`;

/* ---------- Mode Ultra Performance ---------- */
function enterUltraPerf() {
  if (ultraOn) return;
  dismissOnboard();
  ultraOn = true;
  if (domObs) { domObs.disconnect(); domObs = null; }
  if (scQueueObs) { scQueueObs.disconnect(); scQueueObs = null; scQueueTarget = null; }
  if (themeObs) { themeObs.disconnect(); themeObs = null; }
  clearInterval(paintInt); paintInt = 0;
  clearTimeout(paintDomTmr); paintDomTmr = 0;
  if (paintQ) { cancelAnimationFrame(paintQ); paintQ = 0; }
  setGrMeter(false);
  for (const c of allChains) {
    if (c.tap && c.tap.from) { try { disconnect0.call(c.tap.from, c.tap.sp); } catch (e) {} c.tap.from = null; }
    if (c.plat) {
      try { c.plat.port.postMessage({ t: 'rec', v: false }); disconnect0.call(c.in, c.plat); disconnect0.call(c.plat); } catch (e) {}
      c.plat = null;
    }
  }
  A.plat = null;
  S.open = false; save();
  if (CF.show) CF.show(false);
  ensureHost();
  const keep = new Set([host]);
  document.querySelectorAll('audio,video').forEach(el => keep.add(el));
  for (const el of Array.from(document.body ? document.body.children : [])) {
    if (keep.has(el)) continue;
    let hasMedia = false;
    for (const k of keep) if (el.contains(k)) { hasMedia = true; break; }
    if (hasMedia) { for (const k of keep) if (k !== host && el.contains(k)) document.body.appendChild(k); }
    el.remove();
  }
  document.querySelectorAll('link[rel="stylesheet"], style').forEach(el => { if (!host.contains(el)) el.remove(); });
  const ubg = thPal().ubg;
  document.documentElement.style.cssText = `background:${ubg}!important;overflow:hidden!important;height:100%!important;margin:0!important;padding:0!important`;
  if (document.body) document.body.style.cssText = `background:${ubg}!important;overflow:hidden!important;height:100%!important;margin:0!important;padding:0!important`;
  if (CF.mountUltra) CF.mountUltra();
}
function exitUltraPerf() { ultraOn = false; saveJob(); location.reload(); }

/* ---------- panneau ---------- */
let host = null, root = null, toastEl = null, toastT = 0, themeObs = null;
function ensureHost() {
  if (host) return; host = document.createElement('cloud-fm'); host.style.cssText = 'all:initial'; setThemeCls(host, curTheme); root = host.attachShadow({ mode: 'open' }); const st = h('style'); st.textContent = CSS_; root.append(st); const t = toastEl = h('div', 'toast'); t.id = 'toast'; t.setAttribute('role', 'status'); root.append(t); document.documentElement.append(host);
}
function toast(msg, ms = 2200) { if (!document.body) return; ensureHost(); const t = toastEl; if (!t.isConnected) root.append(t); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
let scQueueOpen = false, scQueueBlocking = false, scQueueObs = null, scQueueTarget = null;
const isScQueueBlocking = () => !!(scQueueOpen && S.side === 'right');
function closeScQueue() {
  if (!detectScQueueOpen()) return;
  const hideBtn = document.querySelector('.queue__hide, .playbackSoundBadge__showQueue');
  if (hideBtn) hideBtn.click();
  setTimeout(syncScQueueHide, 20);
  setTimeout(syncScQueueHide, 140);
}
function detectScQueueOpen() {
  if (document.querySelector('.playControls.m-queueVisible, .playbackSoundBadge.m-queueVisible, .playControls__queue .queue.m-visible')) return true;
  const hostQ = document.querySelector('.playControls__queue');
  if (hostQ) {
    const cs = getComputedStyle(hostQ);
    if (cs.pointerEvents !== 'none' && cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '0') > 0.2) return true;
  }
  return false;
}
function syncScQueueHide() {
  const pc = document.querySelector('.playControls');
  if (pc && pc !== scQueueTarget) {
    if (scQueueObs) { scQueueObs.disconnect(); scQueueObs = null; }
    scQueueTarget = pc;
    scQueueObs = new MutationObserver(() => syncScQueueHide());
    scQueueObs.observe(pc, { attributes: true, attributeFilter: ['class'] });
  }
  const open = detectScQueueOpen();
  const blocking = !!(open && S.side === 'right');
  const changed = open !== scQueueOpen || blocking !== scQueueBlocking;
  scQueueOpen = open;
  scQueueBlocking = blocking;
  if (changed) {
    if (CF.onScQueue) CF.onScQueue(blocking);
    paintPage();
  }
}

/* @@ACC_MGR_START@@ */
/* ---------- SoundCloud Account Manager (dans le menu profil sous Distribute) ---------- */
const ACC_CSS = `
:host{all:initial}
*{box-sizing:border-box}
.ov{position:fixed;inset:0;z-index:2147483644;background:rgba(0,0,0,.62);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Inter,system-ui,"Segoe UI",sans-serif;opacity:0;transition:opacity .16s ease}
.ov.open{opacity:1}
.card{width:100%;max-width:380px;max-height:min(82vh,560px);display:flex;flex-direction:column;border-radius:16px;background:#16171a;border:1px solid #2e3035;color:#f1f2f0;box-shadow:0 24px 64px rgba(0,0,0,.78);overflow:hidden;transform:scale(.96);transition:transform .16s ease}
.ov.open .card{transform:scale(1)}
.hd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.08)}
.hd h2{margin:0;font-size:15px;font-weight:800;display:flex;align-items:center;gap:8px;color:#fff}
.hd h2 svg{width:17px;height:17px;color:#ff5500;flex:none}
.xb{width:28px;height:28px;border-radius:8px;border:0;background:transparent;color:#9ea2a6;display:grid;place-items:center;cursor:pointer;transition:background .12s,color .12s}
.xb:hover{background:rgba(255,255,255,.1);color:#fff}
.xb svg{width:16px;height:16px}
.body{padding:14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:10px}
.out-bar{padding:8px 11px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);font-size:12px;color:#b2b6ba;display:flex;align-items:center;gap:8px}
.out-bar[hidden]{display:none}
.av{width:38px;height:38px;border-radius:50%;overflow:hidden;flex:none;background:#26282c;display:grid;place-items:center;font-weight:800;font-size:14px;color:#fff}
.av img{width:100%;height:100%;object-fit:cover;display:block}
.meta{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.meta b{font-size:13.5px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.meta span{font-size:11.5px;color:#a0a4a8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.btn{height:28px;padding:0 11px;border-radius:8px;border:0;font:600 12px/1 Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:filter .12s,background .12s,transform .1s}
.btn:active{transform:scale(.97)}
.btn:disabled{opacity:.5;cursor:default}
.btn.pri{background:#ff5500;color:#fff}
.btn.pri:hover{filter:brightness(1.08)}
.btn.sec{background:#25272b;color:#f1f2f0;border:1px solid #383b40}
.btn.sec:hover{background:#2e3137}
.list{display:flex;flex-direction:column;gap:7px}
.row{display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:12px;background:#1e2024;border:1px solid rgba(255,255,255,.07);transition:background .12s,border-color .12s}
.row.click{cursor:pointer;outline:0}
.row.click:focus-visible{border-color:#f50}
.row.click:active{background:#2c3036}
.row.click:hover{background:#26292e;border-color:rgba(255,85,0,.42)}
.row.active{border-color:rgba(255,85,0,.5);background:rgba(255,85,0,.1)}
.badge{font-size:10px;font-weight:700;padding:4px 8px;border-radius:999px;background:rgba(255,85,0,.2);color:#ff7b3a;text-transform:uppercase;letter-spacing:.04em;flex:none}
.rm{width:26px;height:26px;border-radius:7px;border:0;background:transparent;color:#8c9094;display:grid;place-items:center;cursor:pointer;flex:none;transition:background .12s,color .12s}
.rm:hover{background:rgba(255,68,68,.16);color:#ff6b60}
.rm.sure{background:#e03838;color:#fff;width:auto;padding:0 8px;font-size:11px;font-weight:700}
.rm svg{width:14px;height:14px}
.empty{padding:18px 12px;text-align:center;font-size:12.5px;color:#8f9398;background:#1a1c1f;border-radius:10px;border:1px dashed rgba(255,255,255,.1)}
.ft{padding:12px 16px 14px;border-top:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;gap:8px}
.add{width:100%;height:36px;border-radius:10px;font-size:13px}
.note{font-size:11px;color:#7e8287;text-align:center;margin:0}
.ov.light .card{background:#fff;border-color:#dcdcdc;color:#141414;box-shadow:0 22px 54px rgba(0,0,0,.28)}
.ov.light .hd{border-bottom-color:#ececec}
.ov.light .hd h2,.ov.light .meta b{color:#121212}
.ov.light .meta span,.ov.light .note,.ov.light .empty,.ov.light .out-bar{color:#666}
.ov.light .out-bar{background:#f5f5f5;border-color:#e4e4e4}
.ov.light .xb{color:#666}
.ov.light .xb:hover{background:rgba(0,0,0,.06);color:#000}
.ov.light .row{background:#f7f7f7;border-color:#e6e6e6}
.ov.light .row.click:hover{background:#efefef;border-color:rgba(255,85,0,.4)}
.ov.light .row.active{background:rgba(255,85,0,.08);border-color:rgba(255,85,0,.38)}
.ov.light .empty{background:#f8f8f8;border-color:#dcdcdc}
.ov.light .btn.sec{background:#f0f0f0;color:#141414;border-color:#d4d4d4}
.ov.light .ft{border-top-color:#ececec}
`;
let accEl = null, accSyncedUid = null, accLoginAsked = false;
const ACC_INVIS_RE = /^[\s\u200B-\u200F\u202A-\u202E\u2060-\u206F\u2800\u3164\uFEFF]*$/;
const ACC_RESERVED_PATHS = new Set([
  'discover', 'stream', 'upload', 'you', 'feed', 'charts', 'search',
  'signin', 'login', 'logout', 'signup', 'forgot', 'password',
  'settings', 'messages', 'notifications', 'stations',
  'collection', 'library', 'history', 'likes', 'playlists',
  'popular', 'trending', 'people', 'pages', 'home',
  'legal', 'privacy', 'pro', 'premium',
  'soundcloud-scenes', 'hear-the-next', 'blog',
  'artists', 'for', 'company', 'creators', 'terms-of-use',
  'mobile', 'jobs', 'imprint', 'connect',
]);
function isPreservedScLsKey(k) {
  if (!k) return true;
  if (/datadome/i.test(k) || k === 'V2::local::theme' || k === 'V2::local::tcfv2') return true;
  if (/^(?:cloudfm\.|radiopro\.|faderfm\.|cf_)/i.test(k)) return true;
  return false;
}
function readScLocalStorage() {
  const snap = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || isPreservedScLsKey(k)) continue;
      const v = localStorage.getItem(k);
      if (v != null && v.length <= 65536) snap[k] = v;
    }
  } catch (e) {}
  return snap;
}
function extractScDomProfile() {
  try {
    const navBtn = document.querySelector('header [data-test-id="user-nav-btn"], header a.header__userNavUsernameButton');
    let profileUrl = (navBtn && navBtn.href) || '';
    if (!profileUrl) {
      const pLink = Array.from(document.querySelectorAll('.profileMenu a, .headerMenu a')).find(a => {
        const t = String(a.textContent || '').trim().toLowerCase();
        return t === 'profile' || t === 'profil' || t === 'perfil' || t === 'profilo';
      });
      if (pLink) profileUrl = pLink.href || '';
    }
    if (!profileUrl) return null;
    const u = new URL(profileUrl, location.origin);
    const seg = u.pathname.split('/').filter(Boolean)[0] || '';
    if (!seg || ACC_RESERVED_PATHS.has(seg.toLowerCase())) return null;
    let username = '';
    const ariaEl = navBtn && navBtn.querySelector('[aria-label]');
    const aria = (ariaEl && ariaEl.getAttribute('aria-label')) || '';
    const am = /^(.*?)[’']s avatar$/i.exec(aria.trim());
    if (am && am[1]) username = am[1].trim();
    if (!username && navBtn) {
      const t = String(navBtn.textContent || '').trim();
      if (t && !ACC_INVIS_RE.test(t)) username = t;
    }
    if (!username || ACC_INVIS_RE.test(username)) username = '@' + seg;
    let avatar = '';
    const scope = navBtn || document.querySelector('header .header__userNav');
    if (scope) {
      const bgEl = scope.querySelector('[style*="background-image"]');
      const bm = bgEl && /url\(["']?([^"')]+)["']?\)/.exec(bgEl.style.backgroundImage || '');
      if (bm) avatar = bm[1];
      else {
        const im = scope.querySelector('img');
        if (im) avatar = im.getAttribute('src') || '';
      }
    }
    return {
      id: 'sc:' + seg.toLowerCase(),
      username,
      permalink: seg,
      avatar: avatar.replace(/-large(\.\w+)/, '-t120x120$1'),
    };
  } catch (e) {
    return null;
  }
}
function accDisplayName(u) {
  const raw = String((u && u.username) || '').trim();
  if (raw && !ACC_INVIS_RE.test(raw)) return raw;
  return String((u && (u.permalink ? '@' + u.permalink : u.id)) || '?');
}
function accUserPayload(u) {
  if (!u || (!u.id && !u.permalink)) return null;
  return {
    id: u.id || ('sc:' + String(u.permalink).toLowerCase()),
    username: accDisplayName(u),
    permalink: u.permalink || '',
    avatar: (u.avatar_url || u.avatar || '').replace(/-large(\.\w+)/, '-t120x120$1'),
  };
}
function accSameUser(a, b) {
  if (!a || !b) return false;
  const aid = String(a.id || ''), bid = String(b.id || '');
  if (aid && bid && !aid.startsWith('sc:') && !bid.startsWith('sc:') && aid === bid) return true;
  const ap = String(a.permalink || '').toLowerCase(), bp = String(b.permalink || '').toLowerCase();
  if (ap && bp && ap === bp) return true;
  return !!(aid && bid && aid === bid);
}
function accCall(kind, extra) {
  return new Promise(ok => {
    if (location.origin !== 'https://soundcloud.com') { ok({ ok: false }); return; }
    const id = ++lyrSeq;
    const to = setTimeout(() => { if (lyrWait.has(id)) { lyrWait.delete(id); ok({ ok: false, timeout: true }); } }, 30000);
    lyrWait.set(id, data => { clearTimeout(to); ok(data || { ok: false }); });
    window.postMessage(Object.assign({ __cfBridge: 'main->iso', kind, id }, extra || null), location.origin);
  });
}
function syncAccountOnLogin(u) {
  const payload = accUserPayload(u);
  if (!payload) return;
  const key = payload.permalink ? payload.permalink.toLowerCase() : String(payload.id);
  if (accSyncedUid === key && String(payload.id).startsWith('sc:')) return;
  if (accSyncedUid === 'num:' + String(payload.id)) return;
  accSyncedUid = String(payload.id).startsWith('sc:') ? key : ('num:' + String(payload.id));
  accCall('accSync', { user: payload, localStorageSnapshot: readScLocalStorage() }).then(r => {
    if (r && r.ok && r.added) {
      const handle = payload.permalink ? '@' + payload.permalink : payload.username;
      toast(`${tr('accSavedToast')} · ${handle}`, 3000);
    }
  });
}
const accLoggedIn = () => !!(ME.user || (X.auth && X.auth.isLoggedIn && X.auth.isLoggedIn()));
/* Une connexion attend d'être finie : SoundCloud affiche sa propre page (mot de passe, code 2FA). On ne recharge et n'efface rien. */
function checkPendingAddSignedOut() {
  if (accLoginAsked || accLoggedIn()) return;
  accCall('accSync', { user: null }).then(r => {
    if (!r || !r.pendingAdd || accLoginAsked || accLoggedIn()) return;
    accLoginAsked = true;
    toast(tr('accFinish') + (r.name ? ` · ${r.name}` : ''), 6000);
    if (/^\/(?:signin|login)(?:\/|$)/i.test(location.pathname)) return;
    // SoundCloud tente d'abord une reconnexion silencieuse (4 s) : on n'ouvre sa fenêtre qu'ensuite
    setTimeout(() => { if (!accLoggedIn() && X.auth && typeof X.auth.login === 'function') try { X.auth.login({}); } catch (e) {} }, 4600);
  });
}
/* Connexion terminée sans rechargement de page : on relit le compte et on l'enregistre */
function onScLogin() {
  ME.user = null; ME.friends = null; ME.failed = false; ME.loading = false; accSyncedUid = null;
  for (const t of [700, 3000]) setTimeout(() => { ME.failed = false; ensureMe(); }, t);
}
/* Pendant l'échange des cookies, l'ancienne page ne doit pas « déconnecter » la session qu'on est en train de poser */
function freezeScAuth() {
  const undo = [];
  if (X.auth) for (const k of ['logout', 'updateAuthToken']) if (typeof X.auth[k] === 'function') { const f = X.auth[k]; X.auth[k] = () => {}; undo.push(() => { X.auth[k] = f; }); }
  try { pause(); } catch (e) {}
  return () => { for (const f of undo) f(); };
}
function closeAccountModal() {
  if (!accEl) return;
  const el = accEl; accEl = null;
  const ov = el.shadowRoot && el.shadowRoot.querySelector('.ov');
  if (ov) ov.classList.remove('open');
  setTimeout(() => el.remove(), 170);
}
async function openAccountModal() {
  closeAccountModal();
  const el = document.createElement('cloudfm-accounts');
  el.style.cssText = 'all:initial';
  const sr = el.attachShadow({ mode: 'open' });
  const st = document.createElement('style'); st.textContent = ACC_CSS;
  const ov = document.createElement('div');
  ov.className = 'ov' + (detectScTheme() === 'light' ? ' light' : '');
  if (S.lang === 'ar') ov.dir = 'rtl';
  ov.innerHTML = `<div class="card" role="dialog" aria-modal="true"><div class="hd"><h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg><span></span></h2><button class="xb" type="button" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div class="body"><div class="out-bar" id="outBar" hidden></div><div class="list" id="accList"></div></div><div class="ft"><button class="btn sec add" id="accAdd" type="button"></button><p class="note" id="accNote"></p></div></div>`;
  sr.append(st, ov);
  document.documentElement.append(el);
  accEl = el;
  sr.querySelector('.hd h2 span').textContent = tr('accTitle');
  sr.getElementById('accAdd').textContent = '+ ' + tr('accAdd');
  sr.getElementById('accNote').textContent = tr('accLocal');
  ov.addEventListener('pointerdown', e => { if (e.target === ov) closeAccountModal(); });
  sr.querySelector('.xb').addEventListener('click', closeAccountModal);
  requestAnimationFrame(() => ov.classList.add('open'));

  let curUser = ME.user ? accUserPayload(ME.user) : null;
  if (!curUser && X.ok && (!X.auth || X.auth.isLoggedIn())) {
    try {
      const me = await api('me', undefined, 1);
      if (me && me.id) {
        ME.user = me;
        curUser = accUserPayload(me);
      }
    } catch (e) {}
  }
  if (!curUser) curUser = extractScDomProfile();

  const mkAv = (u, idx) => {
    const d = document.createElement('div'); d.className = 'av';
    d.style.background = FR_GRADS[idx % FR_GRADS.length];
    const lbl = accDisplayName(u).replace(/^@/, '');
    if (u && u.avatar && !/default_avatar/i.test(u.avatar)) {
      const im = new Image(); im.src = u.avatar; im.alt = '';
      im.onerror = () => { im.remove(); d.textContent = (lbl || '?').slice(0, 1).toUpperCase(); };
      d.append(im);
    } else {
      d.textContent = (lbl || '?').slice(0, 1).toUpperCase();
    }
    return d;
  };
  let accounts = [];
  const render = () => {
    if (!accEl) return;
    const outBar = sr.getElementById('outBar');
    if (outBar) {
      outBar.hidden = !!curUser;
      if (!curUser) outBar.textContent = tr('accNotLogged');
    }
    const listEl = sr.getElementById('accList');
    listEl.textContent = '';
    // Liste unifiée sans doublon : le compte actif en haut, puis les autres comptes enregistrés
    const ordered = accounts.slice().sort((a, b) => {
      const aCur = accSameUser(a, curUser) ? 1 : 0;
      const bCur = accSameUser(b, curUser) ? 1 : 0;
      return bCur - aCur;
    });
    if (!ordered.length) {
      const em = document.createElement('div'); em.className = 'empty'; em.textContent = tr('accEmpty');
      listEl.append(em);
      return;
    }
    ordered.forEach((acc, i) => {
      const isCur = accSameUser(acc, curUser);
      const row = document.createElement('div');
      row.className = 'row' + (isCur ? ' active' : ' click');
      const m = document.createElement('div'); m.className = 'meta';
      const dispName = accDisplayName(acc);
      const handle = acc.permalink ? '@' + acc.permalink : '';
      const b = document.createElement('b'); b.textContent = dispName;
      m.append(b);
      if (handle && handle.toLowerCase() !== dispName.toLowerCase()) {
        const sp = document.createElement('span'); sp.textContent = handle;
        m.append(sp);
      }
      row.append(mkAv(acc, i), m);
      if (isCur) {
        const bd = document.createElement('span'); bd.className = 'badge'; bd.textContent = tr('accCurrent');
        row.append(bd);
      } else {
        /* toute la ligne sert de bouton */
        let going = false;
        row.tabIndex = 0; row.setAttribute('role', 'button'); row.setAttribute('aria-label', `${tr('accSwitch')} · ${dispName}`);
        const doSwitch = async e => {
          if (e) e.stopPropagation();
          if (going) return;
          going = true; row.style.opacity = '.55'; row.style.pointerEvents = 'none';
          const thaw = freezeScAuth();
          const r = await accCall('accSwitch', {
            accId: acc.id,
            saveCurrent: !!curUser,
            currentUser: curUser,
            localStorageSnapshot: curUser ? readScLocalStorage() : null,
          });
          if (!r || !r.ok) {
            going = false; row.style.opacity = ''; row.style.pointerEvents = '';
            thaw(); toast(tr('accFail'), 4500);
          }
        };
        row.addEventListener('click', doSwitch);
        row.addEventListener('keydown', e => { if (e.target === row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); doSwitch(e); } });
      }
      const rm = document.createElement('button'); rm.type = 'button'; rm.className = 'rm'; rm.title = tr('del'); rm.setAttribute('aria-label', tr('del'));
      rm.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>';
      let sureT = 0;
      rm.addEventListener('click', async e => {
        e.stopPropagation();
        if (!rm.classList.contains('sure')) {
          rm.classList.add('sure'); rm.textContent = tr('confirmDel');
          clearTimeout(sureT);
          sureT = setTimeout(() => { rm.classList.remove('sure'); rm.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>'; }, 2500);
          return;
        }
        clearTimeout(sureT);
        const r = await accCall('accRemove', { accId: acc.id });
        if (r && r.ok) { accounts = r.accounts || []; render(); toast(tr('accRemoved')); }
      });
      row.append(rm);
      listEl.append(row);
    });
  };
  sr.getElementById('accAdd').addEventListener('click', async () => {
    const btn_ = sr.getElementById('accAdd'); btn_.disabled = true;
    const thaw = freezeScAuth();
    const r = await accCall('accAddNew', {
      saveCurrent: !!curUser,
      currentUser: curUser,
      localStorageSnapshot: curUser ? readScLocalStorage() : null,
    });
    if (!r || !r.ok) { thaw(); btn_.disabled = false; toast(tr('accFail')); return; }
    closeAccountModal();
  });
  // Si connecté, enregistre/actualise automatiquement le compte courant (cookies complets + localStorage)
  const initRes = curUser
    ? await accCall('accSave', { user: curUser, localStorageSnapshot: readScLocalStorage() })
    : await accCall('accList');
  if (!accEl) return;
  if (initRes && Array.isArray(initRes.accounts)) {
    accounts = initRes.accounts;
  } else {
    const fb = await accCall('accList');
    accounts = (fb && Array.isArray(fb.accounts)) ? fb.accounts : [];
  }
  render();
}
function injectAccItemIntoHeaderMenu(menu) {
  if (!menu) return;
  const lists = menu.querySelectorAll('ul.headerMenu__list');
  const ul = lists.length ? lists[lists.length - 1] : menu.querySelector('ul');
  if (!ul) return;
  let li = ul.querySelector('.cf-acc-li');
  if (!li) {
    li = h('li', 'cf-acc-li');
    const a = h('a', 'headerMenu__link cf-acc-link');
    a.href = '#'; a.setAttribute('role', 'button');
    const isProfile = menu.classList.contains('profileMenu');
    a.innerHTML = (isProfile
      ? '<span class="profileMenu__icon cf-acc-ico"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></span>'
      : '') + '<span class="cf-acc-txt"></span>';
    a.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      try { document.body.click(); } catch (er) {}
      openAccountModal();
    });
    li.append(a);
    ul.append(li);
  }
  const sp = li.querySelector('.cf-acc-txt');
  const lbl = tr('accMenu');
  if (sp && sp.textContent !== lbl) sp.textContent = lbl;
}
function paintAccountMenu() {
  // 1. Menu profil (connecté, sous Distribute)
  const prof = document.querySelector('.headerMenu.profileMenu');
  if (prof) injectAccItemIntoHeaderMenu(prof);
  // 2. Menu ••• en haut à droite (déconnecté ou connecté, sous Keyboard shortcuts)
  for (const m of document.querySelectorAll('.headerMenu, .dropdownContent')) {
    if (m === prof || (prof && prof.contains(m))) continue;
    if (host && host.contains(m)) continue;
    if (m.querySelector('a[href*="/terms-of-use"], a[href*="/pages/contact"], a[href*="/mobile"], a[href*="help.soundcloud.com"], a[href*="/imprint"]')) {
      injectAccItemIntoHeaderMenu(m);
    }
  }
}
/* @@ACC_MGR_END@@ */

function togglePanel(v = !S.open) { if (ultraOn) return; if (v) { dismissOnboard(); recordActiveUse(); } S.open = v; save(); if (v) { ensureHost(); if (!CF.show) { try { buildPanel(); } catch (e) { console.error('[cloudFM] panneau', e); CF.show = null; for (const stale of root.querySelectorAll('#box, #eqm, #exm, #amFs, #loMod, #starBubble')) stale.remove(); S.open = false; save(); toast(tr('errPanel')); return; } } } if (CF.show) CF.show(v); syncScQueueHide(); paintPage(); }

/* ---------- Tutoriel du premier lancement : la bulle d'aide de SoundCloud lui-même ----------
   Même composant que « Vous aimez cette playlist ? » : page assombrie, anneau orange dessiné autour du bouton, bulle et « OK ». */
let obState = 'idle', obView = null, obTmr = 0;
const onboardClear = () => window.postMessage({ __cfBridge: 'main->iso', kind: 'onboardClear' }, location.origin);
function calloutClass() {
  if (X.Callout || !X.R) return X.Callout;
  const ok = v => typeof v === 'function' && v.prototype && /\bcallout\b/.test(v.prototype.className || '') && typeof v.prototype.dismiss === 'function';
  const look = id => { try { const e = X.R(id); for (const v of [e, e && e.default]) if (ok(v)) return X.Callout = v; } catch (x) {} return null; };
  for (const id in X.R.m) if (/className:\s*"callout[\s"]/.test(Function.prototype.toString.call(X.R.m[id])) && look(id)) break;
  return X.Callout;
}
/* le bouton cloudFM doit être là pour de vrai : connecté, visible, et rien par-dessus */
function radBSeen() {
  if (!radB || !radB.isConnected || ultraOn || document.hidden || !X.auth || !X.auth.isLoggedIn()) return false;
  const r = radB.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  if (r.width < 9 || r.height < 9 || r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) return false;
  const el = document.elementFromPoint(x, y);
  return !!el && (el === radB || radB.contains(el));
}
function dismissOnboard() {
  clearInterval(obTmr); obTmr = 0;
  const v = obView; obView = null;
  if (v && !v.disposed) try { v.dismiss(); } catch (e) {}
}
/* L'anneau d'origine déborde de 15 px en haut et 18 px sur les côtés : trop grand pour un bouton de l'en-tête (coupé en haut, posé sur le lien voisin).
   Même animation et mêmes couleurs, mais dessiné dans la hauteur de l'en-tête. */
function fitObRing(bg) {
  if (!bg || typeof bg.getNextAnimationState !== 'function' || typeof bg.queueFrame !== 'function') return;
  bg.draw = function () {
    const st = this._animState = this.getNextAnimationState(this._animState, this.getTVal()), c = this.context;
    if (c && radB && radB.isConnected) {
      const r = radB.getBoundingClientRect(), k = Math.min(st.holeSize, 1.08), w = (r.width + 4) * k, h = (r.height - 8) * k;
      const ring = () => { c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 10 * k); };
      c.save();
      c.clearRect(0, 0, c.canvas.width, c.canvas.height);
      c.globalAlpha = .5 * st.bgAlpha; c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
      c.globalAlpha = 1;
      if (k > 0) {
        c.translate(r.left + r.width / 2, r.top + r.height / 2);
        c.globalCompositeOperation = 'destination-out'; ring(); c.fill();
        c.globalCompositeOperation = 'source-over';
        if (st.arcAmount) {
          c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, w + h, -Math.PI / 2, Math.PI * (2 * st.arcAmount - .5)); c.clip();
          ring(); c.lineWidth = 2; c.strokeStyle = '#f50'; c.stroke();
        }
      }
      c.restore();
    }
    this.queueFrame(st);
    if (st.t >= 1 && st.deltaT > 0) this.trigger('animationDone');
  };
}
function startOnboard() {
  const C = calloutClass();
  if (!C || !radBSeen()) return false;
  dismissOnboard();
  /* la bulle ne se dessine pas si sa cible touche le haut de la page (y > défilement) : le bouton commence à 0, on descend d'un pixel */
  const $t = X.$(radB), off0 = $t.offset;
  $t.offset = function () { const o = off0.apply(this, arguments); return o && typeof o.top === 'number' ? { top: o.top + 1, left: o.left } : o; };
  const v = obView = new C({ $targetEl: $t, title: tr('obTitle'), body: tr('obBody'), fixed: true });
  const end = () => { if (obView === v) { obView = null; clearInterval(obTmr); obTmr = 0; } };
  v.once('dismissed', end).once('closed', end);
  document.body.appendChild(v.el);
  v.render();
  if (!v._hasRendered) { obView = null; try { v.close(); } catch (e) {} v.el.remove(); return false; } // rien d'affiché : on retentera, sans user le premier lancement
  fitObRing(v.subviews && v.subviews.background);
  obState = 'done'; onboardClear();
  obTmr = setInterval(() => { if (!radB || !radB.isConnected || !radB.getClientRects().length) dismissOnboard(); }, 400);
  return true;
}
function maybeStartOnboard() {
  if (obState === 'done' || obState === 'asking' || !X.ok) return;
  if (obState === 'yes') { if (S.open) { obState = 'done'; onboardClear(); } else if (!obTmr && radBSeen()) obTmr = setTimeout(() => { obTmr = 0; if (obState === 'yes' && !S.open) startOnboard(); }, 900); return; }
  obState = 'asking';
  const id = ++lyrSeq, to = setTimeout(() => { if (lyrWait.delete(id)) obState = 'done'; }, 2500);
  lyrWait.set(id, d => { clearTimeout(to); obState = d && d.show && calloutClass() ? 'yes' : 'done'; if (obState === 'yes') maybeStartOnboard(); });
  window.postMessage({ __cfBridge: 'main->iso', kind: 'onboardCheck', id }, location.origin);
}
CF.replayTutorial = () => startOnboard();

function isTextTypingTarget(ev) {
  const path = typeof ev.composedPath === 'function' ? ev.composedPath() : [ev.target];
  for (const el of path) {
    if (!el || el.nodeType !== 1) continue;
    const tag = el.tagName;
    if (tag === 'TEXTAREA' || el.isContentEditable) return true;
    if (tag === 'INPUT') {
      const ty = (el.type || 'text').toLowerCase();
      if (!/^(range|button|checkbox|radio|submit|reset|color|file)$/.test(ty)) return true;
    }
  }
  return false;
}

function start() {
  { const was = S.lang; resolveLang(); if (S.lang !== was && CF.show) try { applyLang(); } catch (e) {} }
  const st = h('style'); st.textContent = PAGE_CSS; document.head.append(st); let tries = 0;
  const go = () => {
    if (!findX()) { if (++tries < 150) setTimeout(go, 400); else if (document.querySelector('.playControls, .header__right')) console.warn('[cloudFM] SoundCloud non détecté'); return; }
    hookPm(); /* @@GO_START@@ */hookGo(); hookAds();/* @@GO_END@@ */ hookMenus(); hookSearch();
    X.pm.on('change:currentSound', () => setTimeout(onTrack)); X.pm.on('queueReset', onReset);
    X.pm.on('change:repeat', () => { if (CF.onRepeat) CF.onRepeat(getRepeat()); });
    bindQueueEvents(); bindVolEvents(); onTrack(); if (CF.onReadyX) CF.onReadyX();
    if (X.acts) X.acts.on('like', pgOnLike);
    paintPage();
    /* @@ACC_MGR_START@@ */
    if (X.bus) X.bus.on('connect:login', onScLogin);
    if (X.auth && typeof X.auth.isLoggedIn === 'function' && !X.auth.isLoggedIn()) checkPendingAddSignedOut();
    else ensureMe();
    /* @@ACC_MGR_END@@ */
  };
  go(); paintPage();
  document.addEventListener('click', e => {
    const t = e.target;
    if (t && t.closest && t.closest('.sc-button-like')) {
      LK.stale = true;
    }
    if (t && t.closest && t.closest('button.repeatControl')) {
      setTimeout(() => { if (CF.onRepeat) CF.onRepeat(getRepeat()); }, 25);
    }
    if (t && t.closest && (t.closest('.playbackSoundBadge__showQueue, .queue__hide, .queue .sc-button-close') || scQueueOpen)) {
      setTimeout(syncScQueueHide, 20);
      setTimeout(syncScQueueHide, 140);
    }
    /* @@ACC_MGR_START@@ */
    if (t && t.closest && t.closest('.header__userNav, .header__userNavButton, .header__userNavUsernameButton, .header__moreButton, .header__moreMenu, .header__right .header__link')) {
      setTimeout(paintAccountMenu, 16);
      setTimeout(paintAccountMenu, 90);
      setTimeout(paintAccountMenu, 220);
    }
    /* @@ACC_MGR_END@@ */
  }, true);
  syncScQueueHide();
  for (const fn of ['pushState', 'replaceState']) {
    const orig = history[fn];
    if (typeof orig === 'function') history[fn] = function () { const r = orig.apply(this, arguments); paintSoon(); return r; };
  }
  window.addEventListener('popstate', paintSoon);
  window.addEventListener('hashchange', paintSoon);
  syncTheme(true);
  if (document.body) {
    domObs = new MutationObserver(paintSoonDom); domObs.observe(document.body, { childList: true, subtree: true });
    themeObs = new MutationObserver(() => syncTheme(false)); themeObs.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
  }
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    if (mq.addEventListener) mq.addEventListener('change', () => setTimeout(() => syncTheme(false), 60));
  }
  window.addEventListener('keydown', e => {
    /* @@ACC_MGR_START@@ */
    if (e.key === 'Escape' && accEl) { e.preventDefault(); closeAccountModal(); return; }
    /* @@ACC_MGR_END@@ */
    if (e.key === 'Escape' && scQueueOpen) { setTimeout(syncScQueueHide, 30); setTimeout(syncScQueueHide, 140); return; }
    if (e.key === 'Escape' && S.open && CF.onEsc) { CF.onEsc(); return; }
    if ((e.code === 'Space' || e.key === ' ') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (isTextTypingTarget(e)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) { if (A.playing) pause(); else play(); }
    }
  }, true);
  paintInt = setInterval(() => {
    if (document.hidden || ultraOn) return;
    if (radB && radB.isConnected && location.pathname + location.search === lastNavHref && !frOverlayOn) return;
    paintPage();
  }, 15000);
  if (S.open) togglePanel(true);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
