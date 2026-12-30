/* ---------- réglages ---------- */
const DEF = {
  speed: 3.8, bass: 1.8, treble: 1.0, comp: 80, voice: 86, reverb: 0, reverbSize: 0, muffle: 0, deep: true,
  lowmid: -0.4, mid: 0.3, presence: 0.0, air: 6.0, deess: 45, agc: 55, width: 100, ceiling: -1.0
};
const PREF_DEF = {
  mode: 'radio', pro: true, tab: 'f', open: false, side: 'right', vside: 'bottom', panelW: 0, panelH: 0, lang: 'fr', theme: 'auto', rPreset: 'Radio FM',
  reduceMotion: false, noSpin: false, smoothLyrics: true, showLevel: true, showGR: true,
  lowOpacity: false, idleOpacity: 30, noScratch: false, fade: false, fadeSec: 3.0,
  knobs: true, mouseScroll: true, showBpm: false, showFriends: true,
  ultraLyrics: false, ultraLyricsSide: 'right'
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
Object.assign(S, load(KEY, {}, LEGACY_KEY));
S.speed = clamp(+S.speed || 0, -15, 15);
S.reverb = clamp(+S.reverb || 0, 0, 100);
S.reverbSize = clamp(isFinite(+S.reverbSize) ? +S.reverbSize : DEF.reverbSize, 0, 100);
S.muffle = clamp(+S.muffle || 0, 0, 100);
S.idleOpacity = clamp(isFinite(+S.idleOpacity) ? +S.idleOpacity : 30, 0, 90);
S.fadeSec = clamp(isFinite(+S.fadeSec) ? +S.fadeSec : 3.0, 0.5, 12);
S.side = S.side === 'left' ? 'left' : 'right';
S.vside = S.vside === 'top' ? 'top' : 'bottom';
S.panelW = S.panelW ? clamp(Math.round(+S.panelW) || 0, 320, 540) : 0;
S.panelH = S.panelH ? clamp(Math.round(+S.panelH) || 0, 300, 900) : 0;
S.ultraLyricsSide = S.ultraLyricsSide === 'left' ? 'left' : 'right';
if (!CF_I18N[S.lang]) S.lang = 'fr';
const CUSTOM_THEMES = ['y2k', 'fleur', 'win95', 'cyber', 'matrix', 'glass', 'holo'];
const ALL_THEME_CLS = ['light', ...CUSTOM_THEMES];
const setThemeCls = (el, th) => { if (!el) return; for (const c of ALL_THEME_CLS) el.classList.toggle(c, th === c); };
const TH_PAL = {
  dark:   { eq: '#ff5500', eqA: 'rgba(255,85,0,.30)', eqB: 'rgba(255,85,0,.02)', grid: 'rgba(255,255,255,.07)', g2: 'rgba(255,255,255,.06)', tgt: 'rgba(255,255,255,.55)', cw0: '#2a2a2a', cwOn: '#ff5500', cwOff: '#404040', gr: '#ff5500', grL: '#ff3b30', grBg: 'rgba(255,255,255,.08)', vu: [[240, 52, 48], [255, 85, 0], [255, 110, 26], [235, 138, 60]], vuA: 0.11, ubg: '#121212' },
  light:  { eq: '#ff5500', eqA: 'rgba(255,116,38,.30)', eqB: 'rgba(255,116,38,.02)', grid: 'rgba(0,0,0,.09)', g2: 'rgba(0,0,0,.08)', tgt: 'rgba(0,0,0,.45)', cw0: '#e2e2e2', cwOn: '#ff5500', cwOff: '#cccccc', gr: '#ff5500', grL: '#ff3b30', grBg: 'rgba(0,0,0,.10)', vu: [[240, 52, 48], [255, 86, 26], [255, 118, 36], [235, 144, 68]], vuA: 0.11, ubg: '#ffffff' },
  y2k:    { eq: '#e2ff72', eqA: 'rgba(210,255,95,.38)', eqB: 'rgba(210,255,95,.03)', grid: 'rgba(215,255,140,.16)', g2: 'rgba(215,255,140,.14)', tgt: 'rgba(255,255,255,.72)', cw0: '#234a11', cwOn: '#d8ff66', cwOff: '#2c5a17', gr: '#c8ff52', grL: '#ff2e93', grBg: 'rgba(185,255,120,.14)', vu: [[255, 46, 147], [255, 224, 72], [204, 255, 74], [116, 232, 62]], vuA: 0.15, ubg: '#cfd7cc' },
  fleur:  { eq: '#d5e858', eqA: 'rgba(213,232,88,.34)', eqB: 'rgba(213,232,88,.03)', grid: 'rgba(244,239,230,.12)', g2: 'rgba(244,239,230,.10)', tgt: 'rgba(242,158,192,.82)', cw0: '#2b3228', cwOn: '#d5e858', cwOff: '#3f473b', gr: '#d5e858', grL: '#f29ec0', grBg: 'rgba(244,239,230,.12)', vu: [[242, 158, 192], [213, 232, 88], [142, 197, 230], [162, 216, 136]], vuA: 0.16, ubg: '#f4efe6' },
  win95:  { eq: '#8cc4ff', eqA: 'rgba(110,180,255,0)', eqB: 'rgba(110,180,255,0)', eqLinear: true, eqDash: true, grid: 'rgba(140,196,255,.22)', g2: 'rgba(140,196,255,.16)', tgt: 'rgba(255,255,255,.78)', cw0: '#102454', cwOn: '#8cc4ff', cwOff: '#1c3a7a', gr: '#7cb8ff', grL: '#ff4848', grBg: 'rgba(140,196,255,.16)', vu: [[255, 64, 64], [255, 212, 64], [88, 180, 255], [64, 224, 140]], vuA: 0.16, ubg: '#c0c0c0' },
  cyber:  { eq: '#ff4818', eqA: 'rgba(255,62,16,.38)', eqB: 'rgba(255,62,16,.03)', grid: 'rgba(155,172,255,.16)', g2: 'rgba(155,172,255,.12)', tgt: 'rgba(128,148,255,.88)', cw0: '#1a1d26', cwOn: '#ff4818', cwOff: '#2e3446', gr: '#ff4818', grL: '#6e82ff', grBg: 'rgba(155,172,255,.16)', vu: [[255, 42, 14], [255, 102, 28], [255, 152, 54], [110, 130, 255]], vuA: 0.16, ubg: '#9ea5b4' },
  matrix: { eq: '#34ff6e', eqA: 'rgba(42,255,102,.42)', eqB: 'rgba(18,120,42,.04)', grid: 'rgba(52,255,110,.20)', g2: 'rgba(52,255,110,.14)', tgt: 'rgba(228,116,44,.90)', cw0: '#08120a', cwOn: '#34ff6e', cwOff: '#1c2b1c', gr: '#34ff6e', grL: '#e86824', grBg: 'rgba(52,255,110,.15)', vu: [[232, 92, 32], [228, 184, 58], [62, 255, 118], [22, 188, 72]], vuA: 0.16, ubg: '#000000' },
  glass:  { eq: '#3898ff', eqA: 'rgba(56,152,255,.26)', eqB: 'rgba(56,152,255,.02)', grid: 'rgba(255,255,255,.11)', g2: 'rgba(255,255,255,.08)', tgt: 'rgba(255,255,255,.78)', cw0: 'rgba(255,255,255,.14)', cwOn: '#3898ff', cwOff: 'rgba(255,255,255,.26)', gr: '#3898ff', grL: '#ff453a', grBg: 'rgba(255,255,255,.12)', vu: [[255, 69, 58], [255, 159, 10], [52, 199, 89], [56, 152, 255]], vuA: 0.14, ubg: '#101216' },
  holo:   { eq: '#9ae6ff', eqA: 'rgba(105,200,255,.32)', eqB: 'rgba(105,200,255,.02)', grid: 'rgba(110,205,255,.22)', g2: 'rgba(110,205,255,.14)', tgt: 'rgba(230,248,255,.90)', cw0: '#071424', cwOn: '#8be2ff', cwOff: '#12304d', gr: '#8be2ff', grL: '#ffffff', grBg: 'rgba(110,205,255,.16)', vu: [[235, 250, 255], [148, 228, 255], [96, 196, 255], [52, 144, 215]], vuA: 0.16, ubg: '#04080f' },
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
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => store(KEY, S), 250); };
const dspParams = () => ({ bass: S.bass, treble: S.treble, comp: S.comp / 100, voice: S.voice / 100, reverb: S.reverb / 100, reverbSize: S.reverbSize / 100, muffle: S.muffle / 100, deep: S.deep ? 1 : 0, lowmid: S.lowmid, mid: S.mid, presence: S.presence, air: S.air, deess: S.deess / 100, agc: S.agc / 100, width: S.width, ceiling: S.ceiling });
const wantRate = () => (S.mode === 'radio' ? 1 + clamp(S.speed, -15, 15) / 100 : 1);

/* ---------- branchement du son ---------- */
const A = { ctx: null, el: null, node: null, eq: null, live: null, dry: null, wet: null, mix: null, scIn: null, vol: null, plat: null, anL: null, anR: null, scr: null, rate: wantRate(), playing: false, id: null, a: 0, b: 0, len: 0 };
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
  c.load.catch(e => { console.warn('[cloudFM] moteur audio', e); toast('DSP indisponible'); });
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
    gTargets.set(mg, !args.length || typeof args[0] === 'number' ? [] : t.filter(a => a[0] !== args[0]));
    if (rerouted.has(mg)) return;
    try { return disconnect0.apply(mg, args); } catch (e) { return; }
  }
  if (d instanceof AudioDestinationNode && !mine.has(this) && chains.has(this.context)) { const a = [].slice.call(arguments); a[0] = chain(this.context).scIn; return disconnect0.apply(this, a); }
  return disconnect0.apply(this, arguments);
};

const volD = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'volume'), els = new WeakSet();
function applyMasterGain(v, instant) {
  v = clamp(+v, 0, 1);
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
function applyRate(el) { const r = wantRate(); el.preservesPitch = false; if (el.defaultPlaybackRate !== r) el.defaultPlaybackRate = r; if (Math.abs(el.playbackRate - r) > 1e-4) el.playbackRate = r; }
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
const X = { ok: false, R: null, pm: null, vol: null, router: null, mems: [], Sound: null, Item: null, $: null, auth: null, qBound: null, vBound: null }, API = 'https://api-v2.soundcloud.com/';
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
        else if (typeof v === 'function' && v.prototype && v.prototype.resource_type === 'queue-item') X.Item = v;
        else if (typeof v.isLoggedIn === 'function') X.auth = v;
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
function navigateSc(url) {
  if (!url) return;
  let path = '';
  try {
    const u = new URL(url, 'https://soundcloud.com');
    if (u.origin !== 'https://soundcloud.com') return;
    path = u.pathname + u.search;
  } catch (e) { return; }
  if (!path || path === '/') return;
  if (!X.router && X.R) {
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
  }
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
const idOf = s => (s ? s.id || s.resource_id : null);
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
    if (typeof X.pm.getRepeat === 'function' && X.pm.getRepeat() === 'all' && q.length > 1) {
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
  const origSet = X.pm.setCurrentItem;
  if (typeof origSet === 'function') {
    X.pm.setCurrentItem = function (item) {
      if (!xfDirect) {
        const targetId = item && item.sound ? idOf(item.sound) : null;
        if (!targetId || targetId !== A.id) cancelActiveFadeForSkip(targetId);
      }
      return origSet.apply(this, arguments);
    };
  }
  for (const fnName of ['playNext', 'playPrev']) {
    const orig = X.pm[fnName];
    if (typeof orig !== 'function') continue;
    X.pm[fnName] = function () {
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

/* ---------- coupes ---------- */
const CUTS = load('cloudfm.coupes.v1', {}, 'radiopro.coupes.v1'); let cutLock = 0;
function cutTick() {
  if (!A.id || A.scr || !CUTS[A.id] || !A.el || A.el.paused || A.el.seeking) return;
  if (xf && A.el === xf.elA) return;
  const t = A.el.currentTime, now = performance.now(); if (now < cutLock) return;
  if (t < A.a - 0.4) { cutLock = now + 700; seek(A.a); } else if (t >= A.b) { cutLock = now + 1500; X.pm.playNext({ userInitiated: false }); }
}
function onTrack() {
  bindQueueEvents();
  const s = snd(), id = idOf(s); if (id === A.id) return;
  qVer++; pruneGains();
  const hadPrev = A.id != null, wasFadingOut = fadeOutId != null;
  A.id = id; A.len = s ? s.duration() / 1000 : 0; const c = id && CUTS[id]; A.a = c ? c[0] : 0; A.b = c && c[1] != null ? Math.min(c[1], A.len) : A.len;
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
const J = { tok: 0, key: '', label: '', path: '', busy: false, end: false, more: false, order: [], at: -1, known: new Map(), extra: null, secMap: null, count: 0, fed: 0, skip: 0, n: 0, total: 0 };
const SC_RESERVED = new Set(['discover', 'feed', 'stream', 'search', 'upload', 'stations', 'charts', 'messages', 'notifications', 'settings', 'pro', 'jobs', 'pages', 'terms-of-use', 'imprint', 'artists', 'you', 'people', 'tags', 'groups', 'logout', 'signin', 'signup', 'mobile', 'for-artists', 'checkout', 'help', 'community-guidelines', 'cookies', 'privacy']);
function source(loc = location) {
  const p = loc.pathname.replace(/\/+$/, ''), q = new URLSearchParams(loc.search).get('in'); let m;
  if (p === '/you/likes') return { kind: 'me', key: 'me', path: p };
  if (p === '/you/sets') return { kind: 'meSets', key: 'meSets', path: p };
  if (/^\/discover\/sets\/[^/]+$/.test(p) || /^\/(?!you\/|discover\/)[^/]+\/sets\/[^/]+(\/s-[\w-]+)?$/.test(p)) return { kind: 'set', key: p, path: p };
  if ((m = /^\/([^/]+)\/sets$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'userSets', key: p, path: p, user: m[1] };
  if ((m = /^\/([^/]+)\/likes$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'user', key: p, path: p, user: m[1] };
  if ((m = /^\/([^/]+)\/reposts$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'userReposts', key: p, path: p, user: m[1] };
  if ((m = /^\/([^/]+)\/tracks$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'userTracks', key: p, path: p, user: m[1] };
  if ((m = /^\/([^/]+)\/popular-tracks$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'userPop', key: p, path: p, user: m[1] };
  if ((m = /^\/([^/]+)$/.exec(p)) && !SC_RESERVED.has(m[1].toLowerCase())) return { kind: 'userAll', key: p, path: p, user: m[1] };
  if (q && /^[^/]+\/sets\/[^/]+(\/s-[\w-]+)?$/.test(q)) return { kind: 'set', key: '/' + q, path: '/' + q };
  return null;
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
async function fetchAll(src, step, alive) {
  const known = new Map(), secMap = new Map(), ids = [];
  const pages = async (uid, total) => { let u = `users/${uid}/track_likes`, q = { limit: 200, linked_partitioning: 1 }; while (u && alive()) { const r = await api(u, q); for (const c of r.collection || []) if (c.track) { ids.push(c.track.id); known.set(c.track.id, c.track); } step(ids.length, total); u = r.next_href; q = undefined; } };
  if (src.kind === 'set') {
    const pl = await api('resolve', { url: 'https://soundcloud.com' + src.path }); for (const t of pl.tracks || []) { ids.push(t.id); if (t.title && t.media) known.set(t.id, t); }
    return { ids, known, label: pl.title || 'playlist', extra: pl.secret_token ? { playlistId: pl.id, playlistSecretToken: pl.secret_token } : null };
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
  if (src.kind === 'user') { const u = await api('resolve', { url: 'https://soundcloud.com/' + src.user }); await pages(u.id, u.likes_count); return { ids, known, label: u.username }; }
  const me = await api('me');
  try { let u = 'me/track_likes/ids', q = { limit: 5000, linked_partitioning: 1 }; while (u && alive()) { const r = await api(u, q); ids.push(...(r.collection || [])); step(ids.length, me.likes_count); u = r.next_href; q = undefined; } } catch (e) { console.warn('[cloudFM] likes', e); ids.length = 0; }
  if (!ids.length && alive()) await pages(me.id, me.likes_count);
  return { ids, known, label: tr('myLikes') };
}
const playable = s => !s.isSnippetized() && !s.isBlocked();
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
function mkItems(tracks, order, from) {
  const out = [], free = [];
  tracks.forEach((t, k) => {
    if (!t) { J.skip++; return; } let s = t.s; if (!s) { s = new X.Sound(t, { parse: true }); if (!playable(s)) { J.skip++; s.release(); return; } J.known.set(t.id, { id: t.id, s }); }
    const it = new X.Item({}, { contextSnapshot: { restoreUrl: J.path }, originalModel: s, queryPosition: from + k, sound: s, sourceInfo: {}, index: J.fed++ }); it.cf = { tok: J.tok, order, i: from + k }; out.push(it); free.push(it);
  });
  return { out, free: () => free.forEach(x => x.release()) };
}
function dropJob() { for (const t of J.known.values()) if (t.s) t.s.release(); Object.assign(J, { known: new Map(), secMap: null, key: '', busy: false, end: false, more: false, count: 0, order: [], at: -1 }); }
let own = false, savedJobCache = undefined;
const nap = ms => new Promise(r => setTimeout(r, ms));
function getSavedJob() {
  if (savedJobCache === undefined) savedJobCache = load('cloudfm.melange.v1', null, 'radiopro.melange.v1');
  return savedJobCache;
}
function clearSavedJobCache() { savedJobCache = null; }
function saveJob() {
  if (J.key && J.order.length) {
    savedJobCache = { key: J.key, path: J.path, label: J.label, order: J.order.map(x => x.toString(36)).join(' '), at: J.at };
    store('cloudfm.melange.v1', savedJobCache);
  }
}
async function playShuffle(src, resume) {
  if (!X.ok && !findX()) { toast('SoundCloud non prêt'); return; }
  if ((src.kind === 'me' || src.kind === 'meSets') && X.auth && !X.auth.isLoggedIn()) { toast('Connecte-toi'); return; }
  const tok = ++J.tok, alive = () => tok === J.tok; dropJob(); Object.assign(J, { busy: true, key: src.key, path: src.path, n: 0, total: 0 }); jobUI(); let started = false;
  try {
    const step = (n, t) => { J.n = n; J.total = Math.max(n, t || 0); if (alive()) jobUI(); };
    const all = resume ? { ids: resume.order, known: new Map(), label: resume.label, extra: null } : await fetchAll(src, step, alive); if (!alive()) return;
    const ids = resume ? all.ids : shuffle([...new Set(all.ids)]); if (!ids.length) { J.key = ''; toast('Liste vide'); return; }
    Object.assign(J, { label: all.label, order: ids, known: all.known, extra: all.extra, secMap: all.secMap || null, fed: 0, skip: 0, total: ids.length });
    await feed(ids, resume ? clamp(resume.at, 0, ids.length - 1) : 0, alive, out => {
      if (started) { X.pm.getQueue().add(out); return; } started = true; own = true; try { X.pm.replaceQueue(out, 0, { userInitiated: true }); } finally { own = false; } bindQueueEvents(); J.busy = false; onTrack(); jobUI();
    });
    if (!alive()) return; J.end = true; if (!started) { toast('Aucun titre lisible'); dropJob(); return; }
    toast(`${num(J.count)} ✓` + (J.skip ? ` · ${num(J.skip)} ✕` : ''), 3200); topUp();
  } catch (e) {
    if (!alive()) return; console.warn('[cloudFM] mélange', e); if (!started) dropJob(); else J.end = true;
    toast(e.status === 401 || e.status === 403 ? 'Accès refusé' : 'Erreur réseau', 3200);
  } finally { if (alive()) { J.busy = false; jobUI(); if (CF.onQueue) CF.onQueue(); } }
}
async function feed(ids, from, alive, give) {
  let wide = 1; while (from < ids.length && alive()) {
    const at = from, part = []; for (let k = 0; k < wide && from < ids.length; k++, from += 50) part.push(batch(ids.slice(from, from + 50), J.extra));
    const tr_ = (await Promise.all(part)).flat();
    for (let i = 0; i < tr_.length && alive(); i += 50) { const { out, free } = mkItems(tr_.slice(i, i + 50), ids, at + i); if (out.length) { J.count += out.length; give(out); free(); wide = 2; } await nap(35); }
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
    s: { mode: S.mode, lang: S.lang, speed: S.speed, reverb: S.reverb, reverbSize: S.reverbSize, muffle: S.muffle, bass: S.bass, treble: S.treble, comp: S.comp, voice: S.voice, deep: S.deep, reduceMotion: S.reduceMotion, mouseScroll: S.mouseScroll },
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
  if ((d.kind === 'lyricsRes' || d.kind === 'geniusRes' || d.kind === 'bpmRes' || d.kind === 'translateRes' || d.kind === 'romanizeRes' || d.kind === 'onboardRes') && lyrWait.has(d.id)) {
    const fn = lyrWait.get(d.id); lyrWait.delete(d.id); fn(d.data);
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
    if (u && u.id && u.permalink) { ME.user = u; paintSoon(); }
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

/* ---------- boutons dans les pages de SoundCloud ---------- */
const IC_SHUF = '<path d="M3 6.5h3.2c1.6 0 3 .8 3.9 2.1l3.8 6.8c.9 1.3 2.3 2.1 3.9 2.1H21"/><path d="M3 17.5h3.2c1.6 0 3-.8 3.9-2.1M13.9 8.6c.9-1.3 2.3-2.1 3.9-2.1H21"/><path d="m18.3 3.8 2.7 2.7-2.7 2.7M18.3 14.8l2.7 2.7-2.7 2.7"/>';
const h = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const svg = d => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
let shufB = null, radB = null, paintQ = 0, paintDomTmr = 0, domObs = null, paintInt = 0, lastNavHref = '';
function spot(src) {
  const q = s => document.querySelector(s); let e;
  if (src.kind === 'set') { if ((e = q('.systemPlaylistDetails__controls'))) return [e, e.firstElementChild]; if ((e = q('.listenEngagement__actions .sc-button-group'))) return [e, e.firstElementChild]; return null; }
  if (src.kind === 'user') { if ((e = q('.userNetwork__likeActions'))) return [e, e.firstElementChild]; return null; }
  if (src.kind === 'userSets' || src.kind === 'userReposts' || src.kind === 'userTracks' || src.kind === 'userPop' || src.kind === 'userAll') {
    if ((e = q('.userInfoBar__buttons .sc-button-group'))) return [e, e.firstElementChild];
    if ((e = q('.userInfoBar__buttons'))) return [e, e.firstElementChild];
    return null;
  }
  if ((e = q('.collectionSection__top'))) { const f = e.querySelector('.collectionSection__flexFill'); return [e, f || e.children[1] || null]; }
  return null;
}
function paintPage() {
  if (ultraOn) return;
  const src = source(), at = src && !(src.kind === 'set' && src.path !== location.pathname.replace(/\/+$/, '')) ? spot(src) : null;
  if (!at) { if (shufB && shufB.isConnected) shufB.remove(); }
  else {
    if (!shufB) { shufB = h('button', 'cf-shuf'); shufB.type = 'button'; shufB.innerHTML = svg(IC_SHUF) + '<span></span>'; shufB.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const s = source(); if (s && !(J.busy && J.key === s.key)) playShuffle(s); }); }
    if (at[1] !== shufB && (shufB.parentElement !== at[0] || (at[1] && shufB.nextElementSibling !== at[1]))) at[0].insertBefore(shufB, at[1]);
    const t = jobText(src), s = shufB.lastChild; if (s.textContent !== t) s.textContent = t; shufB.classList.toggle('busy', J.busy && J.key === src.key);
  }
  if (!radB || !radB.isConnected) {
    const hd = document.querySelector('.header__right');
    if (hd) {
      if (!radB) {
        radB = h('button', 'cf-open header__link'); radB.type = 'button';
        radB.textContent = 'cloudFM';
        radB.title = 'cloudFM';
        radB.addEventListener('click', () => togglePanel());
      }
      hd.insertBefore(radB, hd.firstChild);
    }
  }
  if (radB) {
    radB.classList.toggle('on', S.mode === 'radio');
    radB.classList.toggle('open', S.open);
    radB.setAttribute('aria-expanded', S.open);
    maybeStartOnboard();
  }
  paintFriends();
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
.listenEngagement__actions .cf-shuf .i,.userInfoBar__buttons .cf-shuf .i{width:15px;height:15px}
/* Bouton cloudFM natif SoundCloud : espacé comme les autres, gris fermé, blanc ouvert (hors Radio), orange si Radio active */
.header__right .cf-open{display:flex;align-items:flex-start;height:46px;padding:13px 8px;margin:0 4px 0 0;box-sizing:border-box;background:transparent;border:0;border-radius:0;font:inherit;color:var(--secondary-color,#999);cursor:pointer;text-decoration:none;white-space:nowrap;flex:none;transition:color 100ms ease-in-out}
.header__right .cf-open:hover,.header__right .cf-open:focus-visible{color:var(--primary-color,#fff);text-decoration:none;outline:0}
.header__right .cf-open.open{color:var(--primary-color,#fff);border-bottom:2px solid var(--primary-color,#fff);padding-bottom:11px}
.header__right .cf-open.on,.header__right .cf-open.on.open{color:var(--special-color,#f50)}
.header__right .cf-open.on.open{border-bottom-color:var(--special-color,#f50)}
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
.cf-fr-fbtn{cursor:pointer}`;

/* ---------- Mode Ultra Performance ---------- */
function enterUltraPerf() {
  if (ultraOn) return;
  dismissOnboard(true);
  ultraOn = true;
  if (domObs) { domObs.disconnect(); domObs = null; }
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
let host = null, root = null, toastT = 0, themeObs = null;
function ensureHost() {
  if (host) return; host = document.createElement('cloud-fm'); host.style.cssText = 'all:initial'; setThemeCls(host, curTheme); root = host.attachShadow({ mode: 'open' }); const st = h('style'); st.textContent = CSS_; root.append(st); const t = h('div', 'toast'); t.id = 'toast'; t.setAttribute('role', 'status'); root.append(t); document.documentElement.append(host);
}
function toast(msg, ms = 2200) { if (!document.body) return; ensureHost(); const t = root.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
function togglePanel(v = !S.open) { if (ultraOn) return; if (v) dismissOnboard(); S.open = v; save(); if (v) { ensureHost(); if (!CF.show) { try { buildPanel(); } catch (e) { console.error('[cloudFM] panneau', e); CF.show = null; for (const stale of root.querySelectorAll('#box, #eqm, #exm, #amFs')) stale.remove(); S.open = false; save(); toast('Erreur panneau'); return; } } } if (CF.show) CF.show(v); paintPage(); }

/* ---------- Tutoriel premier lancement : assombrit la page et entoure le bouton cloudFM (15 s) ---------- */
const ONBOARD_CSS = `
:host{all:initial}
.ob{position:fixed;inset:0;z-index:2147483645;pointer-events:none;opacity:0;transition:opacity .45s cubic-bezier(.22,1,.36,1)}
.ob.in{opacity:1}
.ob.out{opacity:0;transition:opacity .45s ease}
.ob-hole{
  position:fixed;left:0;top:0;width:0;height:0;border-radius:10px;
  background:transparent;
  box-shadow:0 0 24px 2px rgba(255,85,0,.28),0 0 0 200vmax rgba(0,0,0,.78);
  transform:scale(1.16);
  transition:transform .52s cubic-bezier(.22,1,.36,1);
  will-change:transform;
}
.ob.in .ob-hole{transform:scale(1)}
.ob-svg{position:fixed;left:0;top:0;overflow:visible;pointer-events:none}
.ob-base{
  fill:none;stroke:rgba(255,116,38,.44);stroke-width:1.6;
  stroke-dasharray:100;stroke-dashoffset:100;
  transition:stroke-dashoffset .72s cubic-bezier(.22,1,.36,1) .08s;
}
.ob.in .ob-base{stroke-dashoffset:0}
.ob-comet{
  fill:none;stroke:#ff7a29;stroke-width:2.2;stroke-linecap:round;
  stroke-dasharray:26 74;stroke-dashoffset:100;
  filter:drop-shadow(0 0 6px rgba(255,85,0,.9));
  animation:cfObOrbit 2.3s linear infinite;
}
.ob-pulse{
  fill:none;stroke:#ff6a1a;stroke-width:1.6;opacity:0;
  transform-box:fill-box;transform-origin:center;
  animation:cfObPulse 1.9s cubic-bezier(.22,1,.36,1) .3s infinite;
}
.ob.rm .ob-hole{transform:none;transition:none}
.ob.rm .ob-base{stroke:#ff6a1a;stroke-dashoffset:0;transition:none}
.ob.rm .ob-comet,.ob.rm .ob-pulse{display:none}
@keyframes cfObOrbit{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes cfObPulse{
  0%{opacity:.72;transform:scale(1,1)}
  100%{opacity:0;transform:scale(1.22,1.42)}
}
`;
let obState = 'idle', obEl = null, obTmr = 0, obRaf = 0, obCleanup = null;
function dismissOnboard(instant) {
  clearTimeout(obTmr); obTmr = 0;
  if (obRaf) { cancelAnimationFrame(obRaf); obRaf = 0; }
  if (obCleanup) { obCleanup(); obCleanup = null; }
  if (!obEl) return;
  const el = obEl; obEl = null;
  if (obState === 'active') obState = 'done';
  const wrap = el.shadowRoot && el.shadowRoot.querySelector('.ob');
  if (instant || !wrap) { el.remove(); return; }
  wrap.classList.remove('in');
  wrap.classList.add('out');
  setTimeout(() => el.remove(), 480);
}
function startOnboardSpotlight(force) {
  if (!radB || !radB.isConnected || ultraOn || (!force && S.open)) return false;
  const r0 = radB.getBoundingClientRect();
  if (!(r0.width > 8 && r0.height > 8)) return false;
  dismissOnboard(true);
  obState = 'active';
  if (!force) window.postMessage({ __cfBridge: 'main->iso', kind: 'onboardClear' }, location.origin);

  const el = document.createElement('cloudfm-onboard');
  el.style.cssText = 'all:initial';
  const sr = el.attachShadow({ mode: 'open' });
  const st = document.createElement('style');
  st.textContent = ONBOARD_CSS;
  const wrap = document.createElement('div');
  const rm = !!(S.reduceMotion || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches));
  wrap.className = 'ob' + (rm ? ' rm' : '');
  const hole = document.createElement('div');
  hole.className = 'ob-hole';
  const NS = 'http://www.w3.org/2000/svg';
  const sv = document.createElementNS(NS, 'svg');
  sv.setAttribute('class', 'ob-svg');
  const mkRect = cls => {
    const rc = document.createElementNS(NS, 'rect');
    rc.setAttribute('class', cls);
    rc.setAttribute('rx', '10');
    rc.setAttribute('ry', '10');
    if (cls !== 'ob-pulse') rc.setAttribute('pathLength', '100');
    return rc;
  };
  const rPulse = mkRect('ob-pulse'), rBase = mkRect('ob-base'), rComet = mkRect('ob-comet');
  sv.append(rPulse, rBase, rComet);
  wrap.append(hole, sv);
  sr.append(st, wrap);
  document.documentElement.append(el);
  obEl = el;

  const PAD_X = 3, INSET_Y = 5, BLEED = 14;
  const syncPos = () => {
    if (!obEl || !radB || !radB.isConnected) return;
    const rc = radB.getBoundingClientRect();
    if (!(rc.width > 8 && rc.height > 8)) return;
    const x = Math.round(rc.left - PAD_X);
    const y = Math.max(2, Math.round(rc.top + INSET_Y));
    const w = Math.round(rc.width + PAD_X * 2);
    const h_ = Math.max(26, Math.round(rc.height - INSET_Y * 2));
    hole.style.left = x + 'px';
    hole.style.top = y + 'px';
    hole.style.width = w + 'px';
    hole.style.height = h_ + 'px';
    sv.style.left = (x - BLEED) + 'px';
    sv.style.top = (y - BLEED) + 'px';
    sv.setAttribute('width', String(w + BLEED * 2));
    sv.setAttribute('height', String(h_ + BLEED * 2));
    for (const r of [rPulse, rBase, rComet]) {
      r.setAttribute('x', String(BLEED));
      r.setAttribute('y', String(BLEED));
      r.setAttribute('width', String(w));
      r.setAttribute('height', String(h_));
    }
  };
  syncPos();
  const onMove = () => { if (!obRaf) obRaf = requestAnimationFrame(() => { obRaf = 0; syncPos(); }); };
  window.addEventListener('resize', onMove, { passive: true });
  window.addEventListener('scroll', onMove, { passive: true });
  let ro = null;
  if (typeof ResizeObserver === 'function') {
    ro = new ResizeObserver(onMove);
    ro.observe(radB);
    const hdr = radB.closest('.header');
    if (hdr) ro.observe(hdr);
  }
  obCleanup = () => {
    window.removeEventListener('resize', onMove);
    window.removeEventListener('scroll', onMove);
    if (ro) { ro.disconnect(); ro = null; }
  };
  requestAnimationFrame(() => requestAnimationFrame(() => { if (obEl === el) wrap.classList.add('in'); }));
  obTmr = setTimeout(() => dismissOnboard(false), 15000);
  return true;
}
function maybeStartOnboard() {
  if (obState !== 'idle' || ultraOn || S.open || !radB || !radB.isConnected) return;
  const r = radB.getBoundingClientRect();
  if (!(r.width > 8 && r.height > 8)) return;
  obState = 'checking';
  const id = ++lyrSeq;
  const to = setTimeout(() => { if (lyrWait.has(id)) { lyrWait.delete(id); obState = 'done'; } }, 2500);
  lyrWait.set(id, data => {
    clearTimeout(to);
    if (!data || !data.show) { obState = 'done'; return; }
    if (S.open || ultraOn) {
      obState = 'done';
      window.postMessage({ __cfBridge: 'main->iso', kind: 'onboardClear' }, location.origin);
      return;
    }
    const launch = () => {
      if (obState === 'done' || S.open || ultraOn) return;
      if (!startOnboardSpotlight(false)) obState = 'done';
    };
    if (document.hidden) {
      obState = 'waiting';
      const onVis = () => {
        if (document.hidden) return;
        document.removeEventListener('visibilitychange', onVis);
        setTimeout(launch, 120);
      };
      document.addEventListener('visibilitychange', onVis);
    } else {
      setTimeout(launch, 180);
    }
  });
  window.postMessage({ __cfBridge: 'main->iso', kind: 'onboardCheck', id }, location.origin);
}
CF.replayTutorial = () => startOnboardSpotlight(true);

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
  const st = h('style'); st.textContent = PAGE_CSS; document.head.append(st); let tries = 0;
  const go = () => {
    if (!findX()) { if (++tries < 150) setTimeout(go, 400); else if (document.querySelector('.playControls, .header__right')) console.warn('[cloudFM] SoundCloud non détecté'); return; }
    hookPm();
    X.pm.on('change:currentSound', () => setTimeout(onTrack)); X.pm.on('queueReset', onReset);
    X.pm.on('change:repeat', () => { if (CF.onRepeat) CF.onRepeat(getRepeat()); });
    bindQueueEvents(); bindVolEvents(); onTrack(); if (CF.onReadyX) CF.onReadyX();
  };
  go(); paintPage();
  document.addEventListener('click', e => {
    if (e.target && e.target.closest && e.target.closest('button.repeatControl')) {
      setTimeout(() => { if (CF.onRepeat) CF.onRepeat(getRepeat()); }, 25);
    }
  }, true);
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
    if (e.key === 'Escape' && obEl) { dismissOnboard(); return; }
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
