(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fr = (v, d = 1) => v.toFixed(d).replace('.', ',').replace(/^-(0,0+)$/, '$1');
  const sgn = (v, d = 1) => (v > 0.0001 ? '+' : '') + fr(v, d);
  const fmtT = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  const PLAY_ICO = '<path d="M7 4.5v15l12.5-7.5z"/>';
  const PAUSE_ICO = '<path d="M7 4.5h3.6v15H7zM13.4 4.5H17v15h-3.6z"/>';
  const VOL_ON = '<path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>';
  const VOL_LO = '<path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>';
  const VOL_OFF = '<path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="m16 9 6 6M22 9l-6 6"/>';

  const isPip = new URLSearchParams(location.search).get('pip') === '1';
  if (isPip) document.documentElement.classList.add('pip');
  const loadPop = (k, d) => { try { const v = localStorage.getItem(k); return v != null ? v : d; } catch (e) { return d; } };
  const savePop = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const initTab = loadPop('cloudfm.popup.tab', 'f');
  let state = null, tab = (initTab === 'l' || initTab === 'r') ? initTab : 'f', lang = loadPop('cloudfm.popup.lang', 'fr'), curTheme = 'dark', lyFull = false, seeking = false, draggingVol = false, lastVol = 0.8;
  const setLyFull = v => { lyFull = !!v; savePop('cloudfm.popup.lyFull', lyFull ? '1' : '0'); $('app').classList.toggle('ly-full', lyFull); $('lyExp').setAttribute('aria-expanded', lyFull); };
  let lastTrackId = null, lastQueueSig = '', lastQVer = -1, cachedQueue = null, lyrTrackId = undefined, lyrData = null, lyrAct = -1, lyrFollow = true;
  let lastTagTxt = '', lastTitleTxt = '', lastArtistTxt = '', lastPlayFlag = null, lastVolPct = -1, lastSeekV = -1, lastCurStr = '', lastDurStr = '', pipOn = false, toastT = 0;
  const lastSliderVal = {};
  const tr = k => cfT(lang, k);

  function postPip(msg) {
    if (!isPip || window.parent === window) return;
    try { window.parent.postMessage(msg, '*'); } catch (e) {}
  }
  function showToast(msg) {
    const el = $('popToast'); if (!el) return;
    el.textContent = msg; el.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2200);
  }
  function applyTheme(th) {
    const t = th === 'light' ? 'light' : 'dark';
    curTheme = t;
    document.documentElement.classList.toggle('light', t === 'light');
    try { localStorage.setItem('cloudfm.theme', t); } catch (e) {}
    postPip({ __cfPip: 'meta', theme: t, rtl: lang === 'ar' });
  }
  {
    let initTh = 'dark';
    try { initTh = localStorage.getItem('cloudfm.theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'); } catch (e) {}
    applyTheme(initTh);
  }
  function applyLang(l) {
    if (!CF_I18N[l]) l = 'fr';
    if (lang === l && document.documentElement.dataset.l === l) return;
    lang = l;
    savePop('cloudfm.popup.lang', l);
    document.documentElement.dataset.l = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    for (const el of document.querySelectorAll('[data-i]')) el.textContent = tr(el.dataset.i);
    postPip({ __cfPip: 'meta', theme: curTheme, rtl: l === 'ar' });
  }
  applyLang(lang);

  function send(payload) {
    const p = Object.assign({ wantQueue: tab === 'f', qVer: lastQVer }, payload);
    return new Promise(ok => chrome.runtime.sendMessage({ __cf: 'popupCmd', payload: p }, r => ok(r || { ok: false })));
  }
  function paint(inp, bi) {
    const mn = +inp.min, mx = +inp.max, v = +inp.value, p = (v - mn) / (mx - mn) * 100;
    if (bi) {
      const z = (0 - mn) / (mx - mn) * 100;
      inp.style.setProperty('--p0', Math.min(z, p) + '%');
      inp.style.setProperty('--p1', Math.max(z, p) + '%');
    } else {
      inp.style.setProperty('--p0', '0%');
      inp.style.setProperty('--p1', p + '%');
    }
  }

  function activateTab(t, fromUser) {
    if (t !== 'f' && t !== 'l' && t !== 'r') t = 'f';
    tab = t;
    savePop('cloudfm.popup.tab', tab);
    if (tab !== 'l' && lyFull) setLyFull(false);
    for (const x of document.querySelectorAll('.tabs button')) {
      const on = x.dataset.t === tab;
      x.classList.toggle('on', on);
      x.setAttribute('aria-selected', on);
    }
    for (const k of ['f', 'l', 'r']) $('v-' + k).hidden = k !== tab;
    if (fromUser) {
      if (tab === 'l') ensureLyrics();
      if (tab === 'f') {
        if (!cachedQueue || (state && state.qVer !== lastQVer)) { lastQVer = -1; poll(); }
        else renderQueue(true);
      }
    }
  }
  for (const b of document.querySelectorAll('.tabs button')) {
    b.addEventListener('click', () => activateTab(b.dataset.t, true));
  }
  activateTab(tab, false);
  if (tab === 'l' && loadPop('cloudfm.popup.lyFull', '0') === '1') setLyFull(true);
  $('lyExp').addEventListener('click', () => setLyFull(!lyFull));

  function bindTitleMarquee(el, inner, isRM) {
    let anim = null;
    const stop = () => {
      if (anim) { anim.cancel(); anim = null; }
      el.classList.remove('scrolling');
    };
    el.addEventListener('pointerenter', () => {
      stop();
      if (isRM()) return;
      el.classList.add('scrolling');
      const dist = Math.ceil(inner.scrollWidth - el.clientWidth);
      if (dist <= 2) { el.classList.remove('scrolling'); return; }
      const rtl = document.documentElement.dir === 'rtl';
      const dx = rtl ? dist : -dist;
      const scrollMs = clamp(Math.round((dist / 46) * 1000), 900, 9000);
      const total = scrollMs + 1400;
      anim = inner.animate([
        { offset: 0, transform: 'translate3d(0,0,0)', opacity: 1 },
        { offset: scrollMs / total, transform: `translate3d(${dx}px,0,0)`, opacity: 1 },
        { offset: (scrollMs + 500) / total, transform: `translate3d(${dx}px,0,0)`, opacity: 1 },
        { offset: (scrollMs + 680) / total, transform: `translate3d(${dx}px,0,0)`, opacity: 0 },
        { offset: (scrollMs + 681) / total, transform: 'translate3d(0,0,0)', opacity: 0 },
        { offset: (scrollMs + 900) / total, transform: 'translate3d(0,0,0)', opacity: 1 },
        { offset: 1, transform: 'translate3d(0,0,0)', opacity: 1 },
      ], { duration: total, iterations: Infinity, easing: 'linear' });
    });
    el.addEventListener('pointerleave', stop);
    return stop;
  }
  const stopTitleMarquee = bindTitleMarquee($('title'), $('titleIn'), () => !!(state && state.s && state.s.reduceMotion));
  function setPopLink(el, url) {
    const u = url || '';
    if (el._u === u) return;
    el._u = u;
    if (u) { el.href = u; el.dataset.url = u; el.classList.remove('nolink'); }
    else { el.href = '#'; delete el.dataset.url; el.classList.add('nolink'); }
  }
  for (const a of [$('title'), $('artist')]) {
    a.addEventListener('click', e => {
      e.preventDefault();
      const u = a.dataset.url; if (!u) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) { chrome.tabs.create({ url: u }); return; }
      send({ type: 'navigate', url: u }).then(() => chrome.runtime.sendMessage({ __cf: 'focusSC', url: u }));
    });
  }

  if (isPip) {
    if ($('pipBtn')) $('pipBtn').hidden = true;
    if ($('pipClose')) {
      $('pipClose').hidden = false;
      $('pipClose').addEventListener('click', () => postPip({ __cfPip: 'close' }));
    }
  } else if ($('pipBtn')) {
    chrome.runtime.sendMessage({ __cf: 'pipGet' }, res => {
      if (chrome.runtime.lastError || !res) return;
      pipOn = !!res.on;
      $('pipBtn').classList.toggle('on', pipOn);
    });
    $('pipBtn').addEventListener('click', () => {
      const next = !pipOn;
      chrome.runtime.sendMessage({ __cf: 'togglePip', on: next }, res => {
        if (chrome.runtime.lastError || !res || !res.ok) {
          showToast('PiP: open any website tab');
          return;
        }
        pipOn = !!res.on;
        $('pipBtn').classList.toggle('on', pipOn);
        if (pipOn) window.close();
      });
    });
  }
  $('openSc').addEventListener('click', () => chrome.runtime.sendMessage({ __cf: 'focusSC' }));
  $('launchSc').addEventListener('click', () => chrome.runtime.sendMessage({ __cf: 'focusSC' }));
  $('playBtn').addEventListener('click', () => send({ type: 'toggle' }).then(poll));
  $('prevBtn').addEventListener('click', () => send({ type: 'prev' }).then(poll));
  $('nextBtn').addEventListener('click', () => send({ type: 'next' }).then(poll));
  $('mOrig').addEventListener('click', () => send({ type: 'setMode', mode: 'original' }).then(poll));
  $('mRadio').addEventListener('click', () => send({ type: 'setMode', mode: 'radio' }).then(poll));
  $('rOn').addEventListener('click', () => send({ type: 'setMode', mode: 'radio' }).then(poll));
  $('pDeep').addEventListener('click', () => { if (state) send({ type: 'setParam', k: 'deep', v: !state.s.deep }).then(poll); });
  $('pReset').addEventListener('click', () => send({ type: 'reset' }).then(poll));

  const seekRng = $('seekRng');
  seekRng.addEventListener('pointerdown', () => { seeking = true; });
  seekRng.addEventListener('input', () => { paint(seekRng, false); if (state && state.dur) $('tCur').textContent = fmtT((+seekRng.value / 1000) * state.dur); });
  const commitSeek = () => { if (!seeking) return; seeking = false; if (state && state.dur) send({ type: 'seek', t: (+seekRng.value / 1000) * state.dur }); };
  seekRng.addEventListener('change', commitSeek);
  window.addEventListener('pointerup', commitSeek);

  function renderVol(v) {
    v = clamp(v == null ? 1 : v, 0, 1);
    const pct = Math.round(v * 100);
    if (pct === lastVolPct) return;
    lastVolPct = pct;
    $('volFill').style.height = pct + '%';
    $('volKnob').style.bottom = pct + '%';
    $('volPop').setAttribute('aria-valuenow', pct);
    $('volIco').innerHTML = v <= 0.001 ? VOL_OFF : v < 0.5 ? VOL_LO : VOL_ON;
    if (v > 0.02) lastVol = v;
  }
  let volHover = false, volOutTmr = 0;
  function openVolPop() { clearTimeout(volOutTmr); volOutTmr = 0; $('volWrap').classList.add('open'); }
  function schedCloseVolPop() { clearTimeout(volOutTmr); volOutTmr = setTimeout(() => { volOutTmr = 0; if (!volHover && !draggingVol) $('volWrap').classList.remove('open'); }, 75); }
  $('volWrap').addEventListener('pointerenter', () => { volHover = true; openVolPop(); });
  $('volWrap').addEventListener('pointerleave', () => { volHover = false; schedCloseVolPop(); });
  function setVolFromY(cy) {
    const r = $('volRail').getBoundingClientRect();
    if (!(r.height > 0)) return;
    const v = Math.round(clamp(1 - (cy - r.top) / r.height, 0, 1) * 100) / 100;
    renderVol(v); send({ type: 'setVolume', v });
  }
  $('volPop').addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); draggingVol = true; openVolPop(); $('volPop').setPointerCapture(e.pointerId); setVolFromY(e.clientY); });
  $('volPop').addEventListener('pointermove', e => { if (draggingVol) setVolFromY(e.clientY); });
  const stopVol = () => { if (!draggingVol) return; draggingVol = false; if (!volHover) schedCloseVolPop(); };
  $('volPop').addEventListener('pointerup', stopVol); $('volPop').addEventListener('pointercancel', stopVol);
  $('volBtn').addEventListener('click', () => { send({ type: 'toggleMute' }).then(st => { if (st && st.ok) renderVol(st.vol); poll(); }); });
  $('volWrap').addEventListener('wheel', e => {
    e.preventDefault(); e.stopPropagation();
    const curV = state ? state.vol : 1, step = e.shiftKey ? 0.02 : 0.05;
    const nxt = clamp(curV + (e.deltaY < 0 ? step : -step), 0, 1);
    renderVol(nxt); send({ type: 'setVolume', v: +nxt.toFixed(3) });
  }, { passive: false });

  function isOverSliderThumb(inp, cx, cy, isRtl) {
    const r = inp.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    const mn = inp.min !== '' ? +inp.min : 0, mx = inp.max !== '' ? +inp.max : 100, span = mx - mn;
    const t = span > 0 ? clamp((+inp.value - mn) / span, 0, 1) : 0;
    const rtl = isRtl != null ? isRtl : getComputedStyle(inp).direction === 'rtl';
    const frac = rtl ? (1 - t) : t;
    const tr = 6;
    const tx = r.left + tr + frac * Math.max(0, r.width - tr * 2);
    const ty = r.top + r.height / 2;
    return Math.hypot(cx - tx, cy - ty) <= tr + 5;
  }
  function enableSliderWheel(inp, applyVal, customStep) {
    if (!inp) return;
    const hit = inp.closest('.rng-w, .ttrack') || inp;
    let latched = false, latchTmr = 0, ax = 0, ay = 0, overThumb = false, cachedRtl = null;
    const getRtl = () => (cachedRtl != null ? cachedRtl : (cachedRtl = getComputedStyle(inp).direction === 'rtl'));
    const syncCls = () => inp.classList.toggle('thumb-on', overThumb || latched);
    const dropLatch = () => { clearTimeout(latchTmr); latchTmr = 0; latched = false; syncCls(); };
    hit.addEventListener('pointerenter', () => { cachedRtl = getComputedStyle(inp).direction === 'rtl'; });
    hit.addEventListener('pointermove', e => {
      if (state && state.s && state.s.mouseScroll === false) { overThumb = false; dropLatch(); return; }
      overThumb = isOverSliderThumb(inp, e.clientX, e.clientY, getRtl());
      if (latched && !overThumb && Math.hypot(e.clientX - ax, e.clientY - ay) > 8) dropLatch();
      else syncCls();
    });
    hit.addEventListener('pointerleave', () => { cachedRtl = null; overThumb = false; dropLatch(); });
    hit.addEventListener('wheel', e => {
      if (state && state.s && state.s.mouseScroll === false) return;
      const onThumb = isOverSliderThumb(inp, e.clientX, e.clientY, getRtl());
      const keepLatch = latched && Math.hypot(e.clientX - ax, e.clientY - ay) <= 10;
      if (!onThumb && !keepLatch) return;
      e.preventDefault(); e.stopPropagation();
      latched = true;
      if (onThumb) { ax = e.clientX; ay = e.clientY; overThumb = true; }
      clearTimeout(latchTmr);
      latchTmr = setTimeout(() => { latched = false; overThumb = false; syncCls(); }, 700);
      syncCls();
      const mn = inp.min !== '' ? +inp.min : 0, mx = inp.max !== '' ? +inp.max : 100, base = +inp.step || 1, span = mx - mn;
      const step = customStep ? customStep(e) : (e.shiftKey ? base : base < 1 ? (span >= 20 ? 0.5 : 0.2) : (span >= 50 ? 2 : base));
      const dir = e.deltaY < 0 ? 1 : -1;
      const next = +clamp(Math.round((+inp.value + dir * step) / base) * base, mn, mx).toFixed(3);
      if (next !== +inp.value) applyVal(next);
    }, { passive: false });
  }
  enableSliderWheel(seekRng, v => {
    seekRng.value = v; paint(seekRng, false);
    if (state && state.dur) { const t = (v / 1000) * state.dur; $('tCur').textContent = fmtT(t); send({ type: 'seek', t }); }
  }, e => (state && state.dur > 0 ? clamp(Math.round(((e.shiftKey ? 2 : 5) / state.dur) * 1000), 1, 100) : 15));

  const SLIDERS = [
    ['pSpeed', 'vSpeed', 'speed', true, v => sgn(v) + ' %'],
    ['pReverb', 'vReverb', 'reverb', false, v => Math.round(v) + ' %'],
    ['pMuffle', 'vMuffle', 'muffle', false, v => Math.round(v) + ' %'],
    ['pBass', 'vBass', 'bass', true, v => sgn(v) + ' dB'],
    ['pTreble', 'vTreble', 'treble', true, v => sgn(v) + ' dB'],
    ['pComp', 'vComp', 'comp', false, v => Math.round(v) + ' %'],
    ['pVoice', 'vVoice', 'voice', false, v => Math.round(v) + ' %'],
    ['pRevSz', 'vRevSz', 'reverbSize', false, v => Math.round(v) + ' %'],
  ];
  let draggingKey = null;
  for (const [id, vid, k, bi, fmt] of SLIDERS) {
    const inp = $(id);
    const apply = v => { lastSliderVal[k] = v; inp.value = v; paint(inp, bi); $(vid).textContent = fmt(v); send({ type: 'setParam', k, v }); };
    inp.addEventListener('pointerdown', () => { draggingKey = k; });
    inp.addEventListener('input', () => apply(+inp.value));
    enableSliderWheel(inp, apply);
    const end = () => { if (draggingKey === k) draggingKey = null; };
    inp.addEventListener('pointerup', end); inp.addEventListener('pointercancel', end);
  }

  let qAnchorTop = 0, qCurEl = null, qAnim = null, lastQFirstIdx = 0, hadInitQ = false;
  const qY = () => (qAnim && $('qIn') ? new DOMMatrixReadOnly(getComputedStyle($('qIn')).transform).m42 : 0);
  function detachQAnim() {
    if (!qAnim) return;
    const box = $('qList'), y = qY();
    qAnim.cancel(); qAnim = null;
    if (box) box.scrollTop -= y;
  }
  function updateQJump() {
    const jb = $('qJump'), box = $('qList');
    if (!jb || !box) return;
    if (qAnim || !qCurEl || !qCurEl.isConnected) { jb.classList.remove('show'); jb.tabIndex = -1; return; }
    const st = box.scrollTop, H = box.clientHeight, diff = st - qAnchorTop;
    const out = qCurEl.offsetTop + qCurEl.offsetHeight < st + 10 || qCurEl.offsetTop > st + H - 10 || Math.abs(diff) > 120;
    jb.classList.toggle('show', out); jb.classList.toggle('down', diff < 0); jb.tabIndex = out ? 0 : -1;
  }
  function smoothScrollQ(el, from, to, ms = 520) {
    const qIn = $('qIn');
    if (qAnim) { qAnim.cancel(); qAnim = null; }
    const maxSt = Math.max(0, el.scrollHeight - el.clientHeight);
    from = clamp(from, 0, maxSt); to = clamp(to, 0, maxSt);
    el.scrollTop = to;
    const d = to - from;
    if (!qIn || (state && state.s && state.s.reduceMotion) || !ms || Math.abs(d) < 0.5 || document.hidden) { updateQJump(); return; }
    if ($('qJump')) { $('qJump').classList.remove('show'); $('qJump').tabIndex = -1; }
    const a = qAnim = qIn.animate(
      [{ transform: `translate3d(0,${d.toFixed(1)}px,0)` }, { transform: 'translate3d(0,0,0)' }],
      { duration: ms, easing: 'cubic-bezier(.3,.55,.15,1)' }
    );
    a.onfinish = () => { if (qAnim === a) { qAnim = null; updateQJump(); } };
  }
  $('qList').addEventListener('scroll', () => { if (!qAnim) updateQJump(); }, { passive: true });
  for (const ev of ['wheel', 'pointerdown', 'touchstart']) $('qList').addEventListener(ev, () => { if (qAnim) { detachQAnim(); updateQJump(); } }, { passive: true });
  if ($('qJump')) $('qJump').addEventListener('click', () => { const box = $('qList'); smoothScrollQ(box, box.scrollTop - qY(), qAnchorTop, 520); });

  function renderQueue(scrollToCur) {
    if (!state || tab !== 'f') return;
    const q = cachedQueue || [];
    const sig = q.map(x => `${x.idx}:${x.id}:${x.cur ? 1 : 0}:${x.past ? 1 : 0}`).join('|') + ':' + (state.playing ? 1 : 0) + ':' + lang;
    if (sig === lastQueueSig) {
      if (scrollToCur && qCurEl) { const box = $('qList'); smoothScrollQ(box, box.scrollTop - qY(), qAnchorTop, 480); }
      return;
    }
    lastQueueSig = sig;
    const box = $('qList'), qIn = $('qIn');
    const visScroll = box.scrollTop - qY();
    if (qAnim) { qAnim.cancel(); qAnim = null; }
    const prevFirst = lastQFirstIdx;
    const frag = document.createDocumentFragment();
    let curEl = null, prevEl = null, lastBtn = null;
    for (const item of q) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'qrow' + (item.cur ? ' cur' : item.past ? ' past' : '');
      const cov = document.createElement('span');
      cov.className = 'cov' + (item.img ? '' : ' no');
      if (item.img) { const im = document.createElement('img'); im.src = item.img; im.alt = ''; im.loading = 'lazy'; im.onerror = () => { im.remove(); cov.classList.add('no'); }; cov.append(im); }
      if (item.cur) { const cp = document.createElement('span'); cp.className = 'cplay'; cp.innerHTML = `<svg viewBox="0 0 24 24">${state.playing ? PAUSE_ICO : PLAY_ICO}</svg>`; cov.append(cp); }
      const rt = document.createElement('span'); rt.className = 'rt';
      const b = document.createElement('b'); b.textContent = item.title;
      const it = document.createElement('i'); it.textContent = item.artist || '—';
      rt.append(b, it);
      const rd = document.createElement('span'); rd.className = 'rd'; rd.textContent = fmtT(item.dur);
      btn.append(cov, rt);
      if (item.cur) { const eq4 = document.createElement('span'); eq4.className = 'eq4'; eq4.innerHTML = '<i></i><i></i><i></i><i></i>'; btn.append(eq4); }
      btn.append(rd);
      btn.addEventListener('click', () => { if (item.cur) send({ type: 'toggle' }).then(poll); else send({ type: 'playQueueIdx', idx: item.idx }).then(poll); });
      if (item.cur) { curEl = btn; prevEl = lastBtn; }
      lastBtn = btn;
      frag.append(btn);
    }
    if (!q.length) { const e = document.createElement('div'); e.className = 'empty'; e.textContent = tr('emptyQueue'); frag.append(e); }
    qIn.textContent = ''; qIn.append(frag);
    qCurEl = curEl;
    const firstIdx = q.length ? q[0].idx : 0;
    const rowH = prevEl ? prevEl.offsetHeight : (curEl ? curEl.offsetHeight : 50);
    const fromScroll = hadInitQ ? Math.max(0, visScroll - (firstIdx - prevFirst) * rowH) : 0;
    lastQFirstIdx = firstIdx;
    qAnchorTop = prevEl ? prevEl.offsetTop : 0;
    if (scrollToCur && curEl) {
      if (hadInitQ) smoothScrollQ(box, fromScroll, qAnchorTop, 520);
      else { box.scrollTop = qAnchorTop; updateQJump(); }
    } else { box.scrollTop = fromScroll; updateQJump(); }
    hadInitQ = true;
  }

  function parseLrc(s) {
    const out = []; let shift = 0;
    for (const raw of String(s).split(/\r?\n/)) {
      const o = /^\s*\[offset:\s*([+-]?\d+)\s*\]/i.exec(raw); if (o) { shift = +o[1] / 1000; continue; }
      const st = [...raw.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)]; if (!st.length) continue;
      const x = raw.replace(/\[\d+:\d+(?:[.:]\d+)?\]/g, '').replace(/<\d+:\d+(?:\.\d+)?>/g, '').replace(/\s+/g, ' ').trim();
      for (const m of st) out.push({ t: Math.max(0, +m[1] * 60 + parseFloat(m[2].replace(':', '.')) - shift), x });
    }
    out.sort((a, b) => a.t - b.t);
    return out.filter((l, i) => l.x || (i > 0 && out[i - 1].x));
  }
  function showLyMsg(h, p) {
    $('lyIn').textContent = ''; const m = $('lyMsg'); m.textContent = '';
    const b = document.createElement('b'); b.textContent = h;
    const sp = document.createElement('span'); sp.textContent = p || '';
    m.append(b, sp); m.hidden = false;
  }
  async function ensureLyrics() {
    if (!state || !state.track) { lyrTrackId = null; showLyMsg(tr('tLyrics'), tr('lyEmpty')); return; }
    if (lyrTrackId === state.track.id && lyrData) { tickLyrics(true); return; }
    lyrTrackId = state.track.id; lyrData = null; lyrAct = -1; lyrFollow = true;
    showLyMsg(tr('loading'), `${state.track.artist} — ${state.track.title}`);
    const res = await new Promise(ok => chrome.runtime.sendMessage({
      __cf: 'lyrics',
      req: { track_name: state.track.cleanTitle || state.track.title, artist_name: state.track.cleanArtist || state.track.artist, duration: state.dur, mode: 'auto' }
    }, r => ok(r || { list: [] })));
    if (!state || !state.track || state.track.id !== lyrTrackId) return;
    const list = (res.list || []).filter(r => r.syncedLyrics || r.plainLyrics || r.geniusUrl);
    if (!list.length) { showLyMsg(tr('lyNotFound'), state.track.title); return; }
    const dd = r => (r.duration ? Math.abs(r.duration - state.dur) : 10);
    list.sort((a, b) => (!!b.syncedLyrics - !!a.syncedLyrics) || ((b.source === 'Genius' ? 1 : 0) - (a.source === 'Genius' ? 1 : 0)) || dd(a) - dd(b));
    let best = list[0];
    if (!best.syncedLyrics && !best.plainLyrics && best.geniusUrl) {
      const gp = await new Promise(ok => chrome.runtime.sendMessage({ __cf: 'geniusPage', url: best.geniusUrl }, r => ok(r || {})));
      if (!state || !state.track || state.track.id !== lyrTrackId) return;
      if (gp && gp.text) best.plainLyrics = gp.text;
      else best = list.find(r => r.syncedLyrics || r.plainLyrics) || null;
      if (!best) { showLyMsg(tr('lyNotFound'), state.track.title); return; }
    }
    const lines = best.syncedLyrics ? parseLrc(best.syncedLyrics) : best.plainLyrics.split(/\r?\n/).map(x => ({ t: 0, x }));
    lyrData = { synced: !!best.syncedLyrics && lines.length > 0, lines, best, els: [] };
    $('lyMsg').hidden = true;
    const box = $('lyIn'); box.textContent = ''; box.className = 'lyin' + (lyrData.synced ? '' : ' plain');
    const frag = document.createDocumentFragment();
    lyrData.els = lines.map(l => {
      const e = document.createElement(lyrData.synced ? 'button' : 'div');
      e.className = 'ln'; e.textContent = l.x || (lyrData.synced ? '♪' : '\u00a0');
      if (lyrData.synced) { e.type = 'button'; e.addEventListener('click', () => { lyrFollow = true; send({ type: 'seek', t: l.t }); }); }
      frag.append(e); return e;
    });
    const cred = document.createElement('div'); cred.className = 'lycred'; cred.textContent = `${best.source || 'LRCLIB'} · ${best.artistName} - ${best.trackName}`;
    frag.append(cred); box.append(frag); tickLyrics(true);
  }
  function tickLyrics(jump) {
    if (tab !== 'l' || !lyrData || !lyrData.synced || !state) return;
    const t = (state.pos || 0) + 0.15;
    let i = -1;
    for (let k = 0; k < lyrData.lines.length; k++) if (lyrData.lines[k].t <= t) i = k; else break;
    if (i === lyrAct && !jump) return;
    lyrAct = i;
    lyrData.els.forEach((e, k) => { e.classList.toggle('past', k < i); e.classList.toggle('on', k === i); });
    if (lyrFollow && i >= 0 && lyrData.els[i]) {
      const el = lyrData.els[i], box = $('lyBox');
      box.scrollTo({ top: Math.max(0, el.offsetTop - box.clientHeight * 0.42), behavior: jump || (state.s && state.s.reduceMotion) ? 'auto' : 'smooth' });
    }
  }
  $('lyBox').addEventListener('wheel', () => { lyrFollow = false; }, { passive: true });

  function applyState(st) {
    if (!st || !st.ok || st.noTab) { $('emptySc').hidden = false; $('main').hidden = true; return; }
    $('emptySc').hidden = true; $('main').hidden = false;
    if (Array.isArray(st.queue)) { cachedQueue = st.queue; lastQVer = st.qVer != null ? st.qVer : -1; }
    state = st;
    if (st.theme) applyTheme(st.theme);
    if (st.s && st.s.lang) applyLang(st.s.lang);
    const isPlay = !!st.playing;
    if (isPlay !== lastPlayFlag) {
      lastPlayFlag = isPlay;
      $('app').classList.toggle('playing', isPlay);
      $('playIco').innerHTML = isPlay ? PAUSE_ICO : PLAY_ICO;
    }
    $('app').classList.toggle('rm', !!(st.s && st.s.reduceMotion));
    const trk = st.track, trackChanged = !!(trk && trk.id !== lastTrackId);
    if (trackChanged) lastTrackId = trk.id;
    const tagT = isPlay ? tr('playing') : trk ? tr('paused') : tr('stopped');
    if (tagT !== lastTagTxt) { lastTagTxt = tagT; $('tagTxt').textContent = tagT; }
    const ttlT = trk ? trk.title : tr('noTrack');
    if (ttlT !== lastTitleTxt) { lastTitleTxt = ttlT; stopTitleMarquee(); $('titleIn').textContent = ttlT; $('title').setAttribute('aria-label', ttlT); }
    const artT = trk ? trk.artist : tr('startHint');
    if (artT !== lastArtistTxt) { lastArtistTxt = artT; $('artist').textContent = artT; $('artist').setAttribute('aria-label', artT); }
    setPopLink($('title'), trk && trk.url);
    setPopLink($('artist'), trk && trk.artistUrl);
    const ab = $('artBox'), im = $('artImg');
    if (trk && trk.img) { if (im.src !== trk.img) im.src = trk.img; ab.classList.remove('no'); } else ab.classList.add('no');

    const r = st.s && st.s.mode === 'radio';
    $('mRadio').classList.toggle('on', r); $('mOrig').classList.toggle('on', !r);
    $('rOff').hidden = r; $('rBody').classList.toggle('off', !r);
    if (st.s) {
      $('pDeep').classList.toggle('on', !!st.s.deep);
      for (const [id, vid, k, bi, fmt] of SLIDERS) {
        if (draggingKey === k) continue;
        const val = st.s[k];
        if (lastSliderVal[k] !== val) {
          lastSliderVal[k] = val;
          const inp = $(id); inp.value = val; paint(inp, bi); $(vid).textContent = fmt(val);
        }
      }
    }
    if (!seeking) {
      const sv = Math.round((st.dur > 0 ? clamp(st.pos / st.dur, 0, 1) : 0) * 1000);
      if (sv !== lastSeekV) { lastSeekV = sv; seekRng.value = sv; paint(seekRng, false); }
      const cs = fmtT(st.pos), ds = fmtT(st.dur);
      if (cs !== lastCurStr) { lastCurStr = cs; $('tCur').textContent = cs; }
      if (ds !== lastDurStr) { lastDurStr = ds; $('tDur').textContent = ds; }
    }
    if (!draggingVol) renderVol(st.vol);
    if (Array.isArray(st.queue) || trackChanged) renderQueue(trackChanged);
    if (tab === 'l') { if (trackChanged || lyrTrackId !== (trk ? trk.id : null)) ensureLyrics(); else tickLyrics(false); }
  }

  let pollBusy = false, pollTmr = 0;
  async function poll() {
    if (pollBusy || document.hidden) return;
    pollBusy = true;
    clearTimeout(pollTmr);
    try { applyState(await send({ type: 'getState' })); }
    finally {
      pollBusy = false;
      if (!document.hidden) {
        const delay = state && state.playing ? 500 : 1200;
        pollTmr = setTimeout(poll, delay);
      }
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearTimeout(pollTmr); pollTmr = 0; }
    else poll();
  });
  poll();
  document.addEventListener('keydown', e => {
    if (isPip && e.key === 'Escape') {
      if (lyFull) setLyFull(false);
      else postPip({ __cfPip: 'close' });
      return;
    }
    if ((e.code === 'Space' || e.key === ' ') && !e.target.matches('input:not([type=range]),textarea')) {
      e.preventDefault(); send({ type: 'toggle' }).then(poll);
    }
  });
})();
