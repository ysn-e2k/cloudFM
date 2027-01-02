function buildPanel() {
const $ = id => root.getElementById(id), all = s => root.querySelectorAll(s);
if (!document.getElementById('cf-fonts')) { const l = h('link'); l.id = 'cf-fonts'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Archivo:ital,wght@1,800;1,900&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap'; document.head.append(l); }
for (const stale of root.querySelectorAll('#box, #eqm, #exm, #amHost, #loMod, #loMenu, #starBubble')) stale.remove();
const tpl = document.createElement('template'); tpl.innerHTML = HTML_; root.insertBefore(tpl.content, $('toast'));
const box = $('box'), fmtT = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const effRM = () => !!S.reduceMotion;
const effSpin = () => !S.reduceMotion && !S.noSpin;
const effSmoothLy = () => !S.reduceMotion && S.smoothLyrics;
const effLvl = () => !S.reduceMotion && S.showLevel;
const effGR = () => !S.reduceMotion && S.showGR;

const VOL_ON = '<path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>';
const VOL_LO = '<path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>';
const VOL_OFF = '<path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="m16 9 6 6M22 9l-6 6"/>';
const REP_ICO = '<path d="M17 2.5 21 6.5 17 10.5"/><path d="M3 11.5v-1a4 4 0 0 1 4-4h14"/><path d="M7 21.5 3 17.5 7 13.5"/><path d="M21 12.5v1a4 4 0 0 1-4 4H3"/>';
const REP_ONE_ICO = REP_ICO + '<text x="12" y="14.7" text-anchor="middle" font-size="7.5" font-weight="800" font-family="Inter,system-ui,sans-serif" fill="currentColor" stroke="none">1</text>';

let settingsOpen = false, lyFull = false, amOpen = false, amWrap = null, amHost = null, uWrap = null, loPending = null, loMenuCtx = null, loMenuBtn = null, starOpen = false, starTmr = 0;
function closeLoMenu() {
  const m = $('loMenu'); if (m) m.hidden = true;
  if (loMenuBtn) { loMenuBtn.classList.remove('open'); loMenuBtn.blur(); loMenuBtn = null; }
  loMenuCtx = null;
}
function closeLoMod() { const m = $('loMod'); if (m) m.classList.remove('open'); loPending = null; updateIdleDim(); }
function positionStarBubble() {
  const b = $('starBubble');
  if (!b || b.hidden || !box) return;
  const r = box.getBoundingClientRect();
  if (!(r.width > 40 && r.height > 40)) return;
  const bw = 252, gap = 22, onLeft = S.side === 'left';
  b.classList.toggle('from-left', onLeft);
  const top = clamp(Math.round(r.top + 18), 14, Math.max(14, window.innerHeight - 180));
  let left = onLeft ? Math.round(r.right + gap) : Math.round(r.left - bw - gap);
  if (!onLeft && left < 12) { left = Math.round(r.right + gap); b.classList.add('from-left'); }
  else if (onLeft && left + bw > window.innerWidth - 12) { left = Math.round(r.left - bw - gap); b.classList.remove('from-left'); }
  b.style.top = top + 'px';
  b.style.left = clamp(left, 10, Math.max(10, window.innerWidth - bw - 10)) + 'px';
}
function hideStarBubble(permanent) {
  clearTimeout(starTmr); starTmr = 0;
  starOpen = false;
  const b = $('starBubble');
  if (b) { b.classList.remove('open'); b.hidden = true; }
  if (permanent) markStarPromptShown();
}
function showStarBubble(force) {
  if (ultraOn || amOpen || isScQueueBlocking() || (!force && (!S.open || !shouldShowStarPrompt()))) return;
  const b = $('starBubble'); if (!b) return;
  if (!force) markStarPromptShown();
  starOpen = true;
  b.hidden = false;
  positionStarBubble();
  requestAnimationFrame(() => { if (starOpen) { positionStarBubble(); b.classList.add('open'); } });
}
function maybeScheduleStarBubble() {
  if (starOpen || starTmr || !S.open || ultraOn || amOpen || isScQueueBlocking() || !shouldShowStarPrompt()) return;
  starTmr = setTimeout(() => { starTmr = 0; showStarBubble(false); }, 1800);
}
CF.previewStarBubble = v => { if (v === false) hideStarBubble(false); else showStarBubble(true); };
function setLyFull(v) {
  lyFull = !!v;
  box.classList.toggle('ly-full', lyFull);
  if ($('lyExp')) $('lyExp').setAttribute('aria-expanded', lyFull);
}
const handleEsc = () => {
  if (amOpen) { closeAmFs(); return; }
  if ($('loMenu') && !$('loMenu').hidden) { closeLoMenu(); return; }
  if ($('loMod') && $('loMod').classList.contains('open')) { closeLoMod(); return; }
  if (starOpen) { hideStarBubble(true); return; }
  if (root.activeElement && root.activeElement.classList && root.activeElement.classList.contains('val-in')) { root.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); return; }
  if (!$('rPreName').hidden) { rPreNaming(false); return; }
  if ($('eqName1') && !$('eqName1').hidden) { eqNaming1(false); return; }
  if ($('exm') && $('exm').classList.contains('open')) exClose();
  else if ($('eqm').classList.contains('open')) eqClose();
  else if (settingsOpen) openSettings(false);
  else if (!$('lyBar').hidden) closeFind();
  else if (lyFull) setLyFull(false);
  else togglePanel(false);
};
CF.onEsc = handleEsc;
root.addEventListener('keydown', e => {
  if (e.key === 'Escape') { handleEsc(); e.stopPropagation(); return; }
  if (e.target.matches('input,select,textarea,[role=slider],button') && (e.key === 'Enter' || /^(Arrow|Page|Home|End)/.test(e.key) || e.target.matches('input:not([type=range]),select'))) e.stopPropagation();
});
for (const n of ['keyup', 'keypress']) root.addEventListener(n, e => { if (e.target.matches('input,select')) e.stopPropagation(); });

/* ---------- Opacité réduite hors survol ---------- */
let hovered = false;
function updateIdleDim() {
  box.style.setProperty('--idle-op', (clamp(S.idleOpacity, 0, 90) / 100).toFixed(2));
  const focusedIn = !!root.activeElement && root.activeElement.matches && root.activeElement.matches('input:not([type=range]),select');
  const modalOn = $('eqm').classList.contains('open') || ($('exm') && $('exm').classList.contains('open')) || ($('loMod') && $('loMod').classList.contains('open'));
  box.classList.toggle('idle-dim', !!(S.lowOpacity && S.open && !hovered && !focusedIn && !modalOn && !starOpen && !box.classList.contains('dragging') && !box.classList.contains('resizing')));
}
box.addEventListener('pointerenter', () => { hovered = true; updateIdleDim(); });
box.addEventListener('pointerleave', () => { hovered = false; updateIdleDim(); });
box.addEventListener('focusin', updateIdleDim);
box.addEventListener('focusout', () => setTimeout(updateIdleDim, 0));

/* ---------- Capsule coulissante & goutte élastique Apple Liquid Glass ---------- */
function syncLgInd(el, animate) {
  if (!el) return;
  let ind = el.querySelector(':scope > .lg-ind');
  if (curTheme !== 'glass') {
    if (ind) { ind.style.opacity = '0'; ind._init = false; }
    return;
  }
  const btn = el.querySelector('button.on');
  if (!ind) { ind = h('span', 'lg-ind'); ind.setAttribute('aria-hidden', 'true'); el.insertBefore(ind, el.firstChild); }
  if (!btn || el.hidden || !btn.offsetWidth) { ind.style.opacity = '0'; ind._init = false; return; }
  const x = btn.offsetLeft, y = btn.offsetTop, w = btn.offsetWidth, hr = btn.offsetHeight;
  const moved = ind._init && (Math.abs(ind._lx - x) > 1 || Math.abs(ind._lw - w) > 1);
  if (!ind._init || !animate || effRM()) {
    ind.classList.add('no-tr');
    ind.classList.remove('moving');
    ind.style.setProperty('--lx', x + 'px');
    ind.style.setProperty('--ly', y + 'px');
    ind.style.setProperty('--lw', w + 'px');
    ind.style.setProperty('--lh', hr + 'px');
    ind.style.opacity = '1';
    void ind.offsetWidth;
    ind.classList.remove('no-tr');
  } else {
    ind.style.setProperty('--lx', x + 'px');
    ind.style.setProperty('--ly', y + 'px');
    ind.style.setProperty('--lw', w + 'px');
    ind.style.setProperty('--lh', hr + 'px');
    ind.style.opacity = '1';
    if (moved) {
      ind.classList.add('moving');
      clearTimeout(ind._tmr);
      ind._tmr = setTimeout(() => ind.classList.remove('moving'), 340);
    }
  }
  ind._lx = x; ind._lw = w; ind._init = true;
}
function syncAllLgInd(animate) {
  syncLgInd($('tabBar'), animate);
  syncLgInd($('deckMd'), animate);
}
root.addEventListener('click', e => {
  const sw = e.target && e.target.closest && e.target.closest('.sw');
  if (!sw || curTheme !== 'glass' || effRM()) return;
  sw.classList.add('lg-pop');
  clearTimeout(sw._lgT);
  sw._lgT = setTimeout(() => sw.classList.remove('lg-pop'), 280);
}, true);

/* ---------- Redimensionnement (bouton coin style PiP) + Aimantage 4 coins / gauche-droite ---------- */
const WIN_MIN_W = 320, WIN_MAX_W = 540, WIN_MIN_H = 300, WIN_TOP = 56, WIN_BOT = 62, WIN_PAD = 14;
const getAvailW = () => Math.max(WIN_MIN_W, window.innerWidth - WIN_PAD * 2);
const getAvailH = () => Math.max(WIN_MIN_H, Math.min(900, window.innerHeight - WIN_TOP - WIN_BOT));
/* tirée au plus haut, la fenêtre passe par-dessus l'en-tête et garde la même marge en haut que sur les côtés */
const getMaxH = () => Math.max(WIN_MIN_H, window.innerHeight - WIN_PAD - WIN_BOT), WIN_FULL = 1600;
const isCompactCornerH = (h, avH) => h > 0 && h <= avH * 0.78;
function applyPanelGeom() {
  const avW = getAvailW(), avH = getAvailH();
  const w = S.panelW ? clamp(S.panelW, WIN_MIN_W, Math.min(WIN_MAX_W, avW)) : Math.min(404, avW);
  let h = S.panelH ? clamp(S.panelH, WIN_MIN_H, getMaxH()) : 0;
  if (Math.abs(h - avH) <= 14) h = 0;
  const cornerOk = isCompactCornerH(h, avH);
  box.style.width = w + 'px';
  box.style.maxHeight = h > avH ? 'none' : '';
  if (h > 0) {
    box.style.height = h + 'px';
    if (cornerOk && S.vside === 'top') { box.style.top = WIN_TOP + 'px'; box.style.bottom = 'auto'; }
    else { box.style.top = 'auto'; box.style.bottom = WIN_BOT + 'px'; }
  } else {
    box.style.height = '';
    box.style.top = '';
    box.style.bottom = '';
  }
  const compactW = w < 372;
  box.classList.toggle('left', S.side === 'left');
  if (amWrap) amWrap.classList.toggle('side-left', S.side === 'left');
  box.classList.toggle('vtop', cornerOk && S.vside === 'top');
  box.classList.toggle('corner-ok', cornerOk);
  box.classList.toggle('compact-w', compactW);
  box.classList.toggle('compact-h', h > 0 && h < 450);
  const vw = $('dVolWrap'), tb = $('deckTbar'), db = $('deckBar'), md = $('deckMd');
  if (vw && tb && db && md) {
    if (compactW && vw.parentNode !== db) db.insertBefore(vw, md);
    else if (!compactW && vw.parentNode !== tb) tb.appendChild(vw);
  }
  syncAllLgInd(false);
  if (starOpen) requestAnimationFrame(positionStarBubble);
}
applyPanelGeom();
window.addEventListener('resize', () => {
  if (box.classList.contains('dragging') || box.classList.contains('resizing')) return;
  applyPanelGeom();
  if (amOpen && amWrap && L.synced) {
    const bx = amWrap.querySelector('#amLyBox'), inn = amWrap.querySelector('#amLyIn');
    const H = bx ? bx.clientHeight : 0;
    if (H && inn) { inn.style.paddingTop = Math.round(H * 0.36) + 'px'; inn.style.paddingBottom = Math.round(H * 0.46) + 'px'; amTick(true); }
  }
  if (S.open && !ultraOn && !amOpen) { if (S.tab === 'e') eqDraw(); else if (S.tab === 'c') { full = null; cropW = cropCv.clientWidth; drawCrop(); } }
}, { passive: true });
{
  const grip = $('dragHandle');
  let dg = null;
  grip.addEventListener('pointerdown', e => {
    if (e.button) return; e.preventDefault(); grip.setPointerCapture(e.pointerId);
    const r = box.getBoundingClientRect(), avH = getAvailH();
    const cornerMode = isCompactCornerH(r.height, avH);
    dg = { x0: e.clientX, y0: e.clientY, left0: r.left, top0: r.top, w: r.width, h: r.height, dx: 0, dy: 0, cornerMode, pts: [{ x: e.clientX, y: e.clientY, t: performance.now() }] };
    box.classList.remove('snapping'); box.style.transitionDuration = ''; box.classList.add('dragging'); updateIdleDim();
  });
  grip.addEventListener('pointermove', e => {
    if (!dg) return;
    const now = performance.now();
    const minDx = WIN_PAD - dg.left0, maxDx = (window.innerWidth - dg.w - WIN_PAD) - dg.left0;
    dg.dx = clamp(e.clientX - dg.x0, Math.min(minDx, maxDx), Math.max(minDx, maxDx));
    if (dg.cornerMode) {
      const minDy = WIN_TOP - dg.top0, maxDy = (window.innerHeight - WIN_BOT - dg.h) - dg.top0;
      dg.dy = clamp(e.clientY - dg.y0, Math.min(minDy, maxDy), Math.max(minDy, maxDy));
    } else {
      dg.dy = 0;
    }
    dg.pts.push({ x: e.clientX, y: e.clientY, t: now });
    while (dg.pts.length > 2 && now - dg.pts[0].t > 110) dg.pts.shift();
    box.style.transform = `translate3d(${dg.dx.toFixed(1)}px,${dg.dy.toFixed(1)}px,0)`;
  });
  const finishDrag = () => {
    if (!dg) return;
    const d = dg; dg = null;
    const now = performance.now();
    const recent = d.pts.filter(p => now - p.t <= 110);
    let vx = 0, vy = 0;
    if (recent.length >= 2) {
      const p0 = recent[0], p1 = recent[recent.length - 1], dt = p1.t - p0.t;
      if (dt > 4) { vx = (p1.x - p0.x) / dt; vy = (p1.y - p0.y) / dt; }
    }
    let newSide;
    if (Math.abs(vx) >= 0.42 && Math.abs(d.dx) >= 22 && Math.abs(vx) >= Math.abs(vy) * 0.4) newSide = vx < 0 ? 'left' : 'right';
    else newSide = (d.left0 + d.dx + d.w / 2) < window.innerWidth / 2 ? 'left' : 'right';
    let newVSide = S.vside;
    if (d.cornerMode) {
      const midY = WIN_TOP + (window.innerHeight - WIN_TOP - WIN_BOT) / 2;
      if (Math.abs(vy) >= 0.48 && Math.abs(d.dy) >= 28 && Math.abs(vy) >= Math.abs(vx) * 0.45) newVSide = vy < 0 ? 'top' : 'bottom';
      else newVSide = (d.top0 + d.dy + d.h / 2) < midY ? 'top' : 'bottom';
    }
    const targetLeft = newSide === 'left' ? WIN_PAD : Math.max(WIN_PAD, window.innerWidth - d.w - WIN_PAD);
    const targetTop = d.cornerMode ? (newVSide === 'top' ? WIN_TOP : Math.max(WIN_TOP, window.innerHeight - WIN_BOT - d.h)) : d.top0;
    const finalDx = targetLeft - d.left0, finalDy = d.cornerMode ? targetTop - d.top0 : 0;
    box.classList.remove('dragging'); S.side = newSide; if (d.cornerMode) S.vside = newVSide; save();
    const settle = () => { box.classList.remove('snapping'); box.style.transitionDuration = ''; box.style.transform = ''; applyPanelGeom(); syncScQueueHide(); updateIdleDim(); };
    if (effRM() || (Math.abs(finalDx - d.dx) < 1 && Math.abs(finalDy - d.dy) < 1)) { settle(); return; }
    const speed = Math.hypot(vx, vy);
    const snapMs = Math.round(clamp(300 - speed * 55, 175, 300));
    box.classList.add('snapping'); box.style.transitionDuration = snapMs + 'ms'; box.style.transform = `translate3d(${finalDx.toFixed(1)}px,${finalDy.toFixed(1)}px,0)`;
    let done = false;
    const onEnd = () => { if (done) return; done = true; box.removeEventListener('transitionend', onEnd); settle(); };
    box.addEventListener('transitionend', onEnd); setTimeout(onEnd, snapMs + 60);
  };
  grip.addEventListener('pointerup', finishDrag); grip.addEventListener('pointercancel', finishDrag);
}
{
  const rsz = $('resizeHandle');
  let rz = null;
  if (rsz) {
    rsz.addEventListener('pointerdown', e => {
      if (e.button) return; e.preventDefault(); e.stopPropagation(); rsz.setPointerCapture(e.pointerId);
      const r = box.getBoundingClientRect(), avH = getAvailH();
      const isLeft = S.side === 'left';
      const isTop = isCompactCornerH(r.height, avH) && S.vside === 'top';
      rz = { mx0: e.clientX, my0: e.clientY, w0: r.width, h0: r.height, isLeft, isTop };
      box.classList.remove('snapping'); box.classList.add('resizing'); updateIdleDim();
    });
    rsz.addEventListener('pointermove', e => {
      if (!rz) return;
      const avW = getAvailW(), avH = getAvailH();
      const dx = e.clientX - rz.mx0, dy = e.clientY - rz.my0;
      const nw = Math.round(clamp(rz.w0 + (rz.isLeft ? dx : -dx), WIN_MIN_W, Math.min(WIN_MAX_W, avW)));
      const mxH = rz.isTop ? avH : getMaxH(), nh = Math.round(clamp(rz.h0 + (rz.isTop ? dy : -dy), WIN_MIN_H, mxH));
      S.panelW = nw;
      S.panelH = Math.abs(nh - avH) <= 14 ? 0 : nh >= mxH - 6 ? WIN_FULL : nh;
      if (S.panelH && !rz.isTop) S.vside = 'bottom';
      applyPanelGeom();
      if (S.tab === 'e') eqDraw();
      else if (S.tab === 'c') { full = null; cropW = cropCv.clientWidth; drawCrop(); }
    });
    const endResize = () => {
      if (!rz) return;
      rz = null;
      box.classList.remove('resizing');
      save();
      applyPanelGeom();
      updateIdleDim();
      if (S.tab === 'e') eqDraw();
      else if (S.tab === 'c') { full = null; cropW = cropCv.clientWidth; drawCrop(); }
    };
    rsz.addEventListener('pointerup', endResize); rsz.addEventListener('pointercancel', endResize);
    rsz.addEventListener('dblclick', e => {
      e.preventDefault();
      S.panelW = 0; S.panelH = 0; S.vside = 'bottom';
      save(); applyPanelGeom();
      if (S.tab === 'e') eqDraw();
      else if (S.tab === 'c') { full = null; cropW = cropCv.clientWidth; drawCrop(); }
    });
  }
}

/* ---------- Liens cliquables titre / artiste + défilement fluide GPU au survol ---------- */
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
    const rtl = S.lang === 'ar';
    const dx = rtl ? dist : -dist;
    const scrollMs = clamp(Math.round((dist / 46) * 1000), 900, 9000);
    const total = scrollMs + 1400; // 500ms fin + 180ms fade-out + 220ms fade-in début + 500ms pause début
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
const stopTitleMarquee = bindTitleMarquee($('title'), $('titleIn'), effRM);
for (const a of [$('title'), $('art')]) {
  a.addEventListener('click', e => {
    const u = a.dataset.url;
    if (!u) { e.preventDefault(); return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    navigateSc(u);
  });
}

/* ---------- Timeline & Volume vertical dans le deck ---------- */
let dSeekBusy = false, dVolDrag = false, dLastVol = 0.8, dLastVolPct = -1, dLastCur = '', dLastDur = '', dLastSv = -1;
const dSeek = $('dSeek');
function syncDeckTimeline() {
  const p = pos(), d = dur();
  if (!dSeekBusy) {
    const cStr = fmtT(p), dStr = fmtT(d), sv = d > 0 ? Math.round(clamp(p / d, 0, 1) * 1000) : 0;
    if (cStr !== dLastCur) { dLastCur = cStr; $('dCur').textContent = cStr; }
    if (dStr !== dLastDur) { dLastDur = dStr; $('dDur').textContent = dStr; }
    if (sv !== dLastSv) { dLastSv = sv; dSeek.value = sv; paint(dSeek, false); }
  }
}
function syncDeckVol(v) {
  v = clamp(v == null ? getVol() : v, 0, 1);
  const pct = Math.round(v * 100);
  if (pct === dLastVolPct) return;
  dLastVolPct = pct;
  $('dVolFill').style.height = pct + '%';
  $('dVolKnob').style.bottom = pct + '%';
  $('dVolPop').setAttribute('aria-valuenow', pct);
  $('dVolIco').innerHTML = v <= 0.001 ? VOL_OFF : v < 0.5 ? VOL_LO : VOL_ON;
  if (v > 0.02) dLastVol = v;
}
dSeek.addEventListener('pointerdown', () => { dSeekBusy = true; });
dSeek.addEventListener('input', () => { paint(dSeek, false); $('dCur').textContent = fmtT((+dSeek.value / 1000) * dur()); });
const commitDeckSeek = () => { if (!dSeekBusy) return; dSeekBusy = false; seek((+dSeek.value / 1000) * dur()); };
dSeek.addEventListener('change', commitDeckSeek);
window.addEventListener('pointerup', commitDeckSeek);
let dVolHover = false, dVolOutTmr = 0;
function openDeckVol() { clearTimeout(dVolOutTmr); dVolOutTmr = 0; $('dVolWrap').classList.add('open'); }
function schedCloseDeckVol() { clearTimeout(dVolOutTmr); dVolOutTmr = setTimeout(() => { dVolOutTmr = 0; if (!dVolHover && !dVolDrag) $('dVolWrap').classList.remove('open'); }, 75); }
$('dVolWrap').addEventListener('pointerenter', () => { dVolHover = true; openDeckVol(); });
$('dVolWrap').addEventListener('pointerleave', () => { dVolHover = false; schedCloseDeckVol(); });
function setDeckVolFromY(cy) {
  const r = $('dVolRail').getBoundingClientRect();
  if (!(r.height > 0)) return;
  const v = Math.round(clamp(1 - (cy - r.top) / r.height, 0, 1) * 100) / 100;
  syncDeckVol(v); setVol(v);
}
$('dVolPop').addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); dVolDrag = true; openDeckVol(); $('dVolPop').setPointerCapture(e.pointerId); setDeckVolFromY(e.clientY); });
$('dVolPop').addEventListener('pointermove', e => { if (dVolDrag) setDeckVolFromY(e.clientY); });
const stopDeckVol = () => { if (!dVolDrag) return; dVolDrag = false; if (!dVolHover) schedCloseDeckVol(); };
$('dVolPop').addEventListener('pointerup', stopDeckVol); $('dVolPop').addEventListener('pointercancel', stopDeckVol);
$('dVolBtn').addEventListener('click', () => { toggleMute(); syncDeckVol(); });
$('dVolWrap').addEventListener('wheel', e => {
  if (!S.mouseScroll) return;
  e.preventDefault(); e.stopPropagation();
  const step = e.shiftKey ? 0.02 : 0.05;
  const v = clamp(getVol() + (e.deltaY < 0 ? step : -step), 0, 1);
  syncDeckVol(v); setVol(v);
}, { passive: false });

/* ---------- Molette immédiate sur préréglages (au survol) & curseurs (sur le cercle) ---------- */
function bindWheelSelect(sel, onPick) {
  if (!sel) return;
  let lastTs = -1e9;
  sel.addEventListener('pointerenter', () => { if (S.mouseScroll) sel.classList.add('wheel-ready'); });
  sel.addEventListener('pointerleave', () => sel.classList.remove('wheel-ready'));
  sel.addEventListener('wheel', e => {
    if (!S.mouseScroll) return;
    e.preventDefault(); e.stopPropagation();
    const now = performance.now();
    if (now - lastTs < 65) return;
    lastTs = now;
    const opts = [...sel.options].filter(o => o.value !== '');
    if (!opts.length) return;
    const idx = opts.findIndex(o => o.value === sel.value);
    const dir = e.deltaY > 0 ? 1 : -1;
    const nextIdx = idx < 0 ? (dir > 0 ? 0 : opts.length - 1) : clamp(idx + dir, 0, opts.length - 1);
    const nextVal = opts[nextIdx].value;
    if (nextVal !== sel.value) { sel.value = nextVal; onPick(nextVal); }
  }, { passive: false });
}
function isOverSliderThumb(inp, cx, cy, isRtl) {
  const r = inp.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return false;
  const mn = inp.min !== '' ? +inp.min : 0, mx = inp.max !== '' ? +inp.max : 100, span = mx - mn;
  const t = span > 0 ? clamp((+inp.value - mn) / span, 0, 1) : 0;
  const rtl = isRtl != null ? isRtl : getComputedStyle(inp).direction === 'rtl';
  const frac = rtl ? (1 - t) : t;
  const tr = inp.closest('.vrow') ? 6.5 : 6;
  const tx = r.left + tr + frac * Math.max(0, r.width - tr * 2);
  const ty = r.top + r.height / 2;
  return Math.hypot(cx - tx, cy - ty) <= tr + 5;
}
function enableSliderWheel(inp, applyVal, customStep) {
  if (!inp) return;
  const hit = inp.closest('.rng-w, .dt-rng') || inp;
  let latched = false, latchTmr = 0, ax = 0, ay = 0, overThumb = false, cachedRtl = null;
  const getRtl = () => (cachedRtl != null ? cachedRtl : (cachedRtl = getComputedStyle(inp).direction === 'rtl'));
  const syncCls = () => inp.classList.toggle('thumb-on', S.mouseScroll && (overThumb || latched));
  const dropLatch = () => { clearTimeout(latchTmr); latchTmr = 0; latched = false; syncCls(); };
  hit.addEventListener('pointerenter', () => { cachedRtl = getComputedStyle(inp).direction === 'rtl'; });
  hit.addEventListener('pointermove', e => {
    if (!S.mouseScroll) { overThumb = false; dropLatch(); return; }
    overThumb = isOverSliderThumb(inp, e.clientX, e.clientY, getRtl());
    if (latched && !overThumb && Math.hypot(e.clientX - ax, e.clientY - ay) > 8) dropLatch();
    else syncCls();
  });
  hit.addEventListener('pointerleave', () => { cachedRtl = null; overThumb = false; dropLatch(); });
  hit.addEventListener('wheel', e => {
    if (!S.mouseScroll) return;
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
enableSliderWheel(dSeek, v => {
  dSeek.value = v; paint(dSeek, false);
  const t = (v / 1000) * dur();
  $('dCur').textContent = fmtT(t);
  seek(t);
}, e => (dur() > 0 ? clamp(Math.round(((e.shiftKey ? 2 : 5) / dur()) * 1000), 1, 100) : 15));

/* ---------- Valeurs cliquables et éditables au clavier ---------- */
function makeEditable(el, cfg, applyVal) {
  el.classList.add('val-ed');
  el.addEventListener('click', e => {
    e.stopPropagation();
    if (el.classList.contains('editing')) return;
    el.classList.add('editing');
    const prev = S[cfg.k];
    const inp = document.createElement('input');
    inp.type = 'text'; inp.className = 'val-in'; inp.setAttribute('inputmode', 'decimal');
    inp.value = cfg.step < 1 ? fr(prev) : String(Math.round(prev));
    el.textContent = ''; el.append(inp); inp.focus(); inp.select();
    let closed = false;
    const close = commit => {
      if (closed) return; closed = true; el.classList.remove('editing');
      if (commit) {
        const parsed = parseFloat(inp.value.trim().replace(',', '.').replace(/[^\d.+\-]/g, ''));
        if (isFinite(parsed)) { applyVal(+clamp(Math.round(parsed / cfg.step) * cfg.step, cfg.min, cfg.max).toFixed(3)); return; }
      }
      el.textContent = cfg.f(S[cfg.k]);
    };
    inp.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); close(true); } else if (ev.key === 'Escape') { ev.preventDefault(); close(false); } });
    inp.addEventListener('blur', () => close(true));
  });
}

/* ---------- Préréglages Radio (intégrés + personnalisés nommés) ---------- */
const R_BUILTINS = {
  'Radio FM': Object.assign({}, DEF, { speed: 3.8, bass: 1.8, treble: 1.0, comp: 80, reverb: 0, voice: 86, deep: true, lowmid: -0.4, mid: 0.3, presence: 0.0, air: 6.0, reverbSize: 0, muffle: 0, deess: 45, agc: 55, width: 100, ceiling: -1.0 }),
  'Slowed + Reverb': Object.assign({}, DEF, { speed: -11.0, bass: 2.4, treble: -0.5, comp: 60, reverb: 12, voice: 70, deep: true, lowmid: -0.4, mid: 0.3, presence: 0.0, air: 0.0, reverbSize: 82, muffle: 0, deess: 45, agc: 55, width: 100, ceiling: -1.0 }),
  'Nightcore': Object.assign({}, DEF, { speed: 12.0, bass: 0.0, treble: 0.0, comp: 0, reverb: 12, voice: 0, deep: false, lowmid: 0.0, mid: 0.0, presence: 0.0, air: 0.0, reverbSize: 45, muffle: 0, deess: 0, agc: 0, width: 100, ceiling: 0.0 }),
  'Party Bathroom': Object.assign({}, DEF, { speed: -11.0, bass: 6.0, treble: -6.0, comp: 0, reverb: 55, voice: 0, deep: false, lowmid: 0.0, mid: 0.0, presence: 0.0, air: 0.0, reverbSize: 100, muffle: 68, deess: 100, agc: 100, width: 100, ceiling: -6.0 }),
  'Studio Clean': Object.assign({}, DEF, { speed: 0.0, bass: 0.8, treble: 0.6, comp: 45, reverb: 8, voice: 65, deep: false, lowmid: -0.4, mid: 0.3, presence: 0.0, air: 0.0, reverbSize: 35, muffle: 0, deess: 45, agc: 55, width: 100, ceiling: -1.0 }),
  'Club Bass': Object.assign({}, DEF, { speed: 2.0, bass: 4.5, treble: 1.5, comp: 88, reverb: 18, voice: 75, deep: true, lowmid: -0.4, mid: 0.3, presence: 0.0, air: 0.0, reverbSize: 55, muffle: 0, deess: 45, agc: 55, width: 100, ceiling: -1.0 }),
};
let rMine = load('cloudfm.rpresets.v1', []);
if (!Array.isArray(rMine)) rMine = [];
const saveRMine = () => store('cloudfm.rpresets.v1', rMine);
function rPreUI() {
  const sel = $('rPreSel'); sel.textContent = '';
  const add = (p, v, t) => { const o = h('option', '', t || v); o.value = v; p.append(o); };
  if (!S.rPreset) add(sel, '', tr('custom'));
  const g1 = h('optgroup'); g1.label = tr('builtIn');
  Object.keys(R_BUILTINS).forEach(n => add(g1, n, n));
  sel.append(g1);
  if (rMine.length) {
    const g2 = h('optgroup'); g2.label = tr('myPresets');
    rMine.forEach(p => add(g2, p.name, p.name));
    sel.append(g2);
  }
  sel.value = S.rPreset || '';
  $('rPreDel').disabled = !rMine.some(p => p.name === S.rPreset);
  $('rPreName').placeholder = tr('presetPh');
}
function rPrePick(name) {
  const m = rMine.find(p => p.name === name);
  const srcP = m ? m.p : R_BUILTINS[name];
  if (!srcP) return;
  Object.assign(S, DEF, srcP);
  S.rPreset = name;
  Object.values(knobEls).forEach(f => f());
  Object.values(sliderEls).forEach(f => f());
  uiDeep(); onParam('speed'); onParam('all'); rPreUI(); renderBpm();
}
function rPreNaming(v) {
  $('rPreName').hidden = !v; $('rPreSel').hidden = v;
  if (v) {
    let n = 1; while (rMine.some(p => p.name === `Radio ${n}`)) n++;
    $('rPreName').value = rMine.some(p => p.name === S.rPreset) ? S.rPreset : `Radio ${n}`;
    $('rPreName').focus(); $('rPreName').select();
  }
}
function rPreKeep() {
  const name = $('rPreName').value.trim(); if (!name) return;
  if (R_BUILTINS[name]) { toast(name); return; }
  const snap = {}; for (const k in DEF) snap[k] = S[k];
  rMine = rMine.filter(p => p.name !== name).concat({ name, p: snap });
  saveRMine(); S.rPreset = name; save(); rPreNaming(false); rPreUI(); toast(tr('saved'));
}
$('rPreSel').addEventListener('change', e => rPrePick(e.target.value));
bindWheelSelect($('rPreSel'), rPrePick);
$('rPreSave').addEventListener('click', () => ($('rPreName').hidden ? rPreNaming(true) : rPreKeep()));
$('rPreName').addEventListener('keydown', e => { if (e.key === 'Enter') rPreKeep(); else if (e.key === 'Escape') { e.stopPropagation(); rPreNaming(false); } });
$('rPreDel').addEventListener('click', e => sure(e.currentTarget, () => { rMine = rMine.filter(p => p.name !== S.rPreset); saveRMine(); S.rPreset = ''; save(); rPreUI(); toast(tr('deleted')); }));
function markRadioCustom() { if (S.rPreset) { S.rPreset = ''; rPreUI(); } }

/* ---------- contrôles Radio ---------- */
const KNOBS = [
  { k: 'bass', ik: 'bass', min: -6, max: 6, step: 0.1, bi: true, f: v => sgn(v) + ' dB' },
  { k: 'treble', ik: 'treble', min: -6, max: 6, step: 0.1, bi: true, f: v => sgn(v) + ' dB' },
  { k: 'comp', ik: 'comp', min: 0, max: 100, step: 1, bi: false, f: v => Math.round(v) + ' %' },
];
const COLOR = [
  { k: 'lowmid', ik: 'lowmid', min: -6, max: 6, step: 0.1, bi: true, f: v => sgn(v) + ' dB' },
  { k: 'mid', ik: 'mid', min: -6, max: 6, step: 0.1, bi: true, f: v => sgn(v) + ' dB' },
  { k: 'presence', ik: 'presence', min: -6, max: 6, step: 0.1, bi: true, f: v => sgn(v) + ' dB' },
  { k: 'air', ik: 'air', min: -6, max: 6, step: 0.1, bi: true, f: v => sgn(v) + ' dB' },
  { k: 'reverbSize', ik: 'reverbSize', min: 0, max: 100, step: 1, bi: false, f: v => Math.round(v) + ' %' },
];
const DYN = [
  { k: 'deess', ik: 'deess', min: 0, max: 100, step: 1, bi: false, f: v => Math.round(v) + ' %' },
  { k: 'agc', ik: 'agc', min: 0, max: 100, step: 1, bi: false, f: v => Math.round(v) + ' %' },
  { k: 'width', ik: 'width', min: 50, max: 150, step: 1, bi: true, z: 100, f: v => Math.round(v) + ' %' },
  { k: 'ceiling', ik: 'ceiling', min: -6, max: 0, step: 0.1, bi: false, f: v => fr(v) + ' dB' },
];

const A0 = -135, A1 = 135, R_ARC = 29, C = 32;
const pt = (a, r) => [C + r * Math.sin(a * Math.PI / 180), C - r * Math.cos(a * Math.PI / 180)];
const arc = (a0, a1, r) => {
  if (a1 < a0) [a0, a1] = [a1, a0];
  const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
const knobEls = {};
function buildKnob(cfg) {
  const kc = document.createElement('div'); kc.className = 'kc';
  kc.innerHTML = `<div class="knob" tabindex="0" role="slider" aria-valuemin="${cfg.min}" aria-valuemax="${cfg.max}">
    <svg viewBox="0 0 64 64">
      <defs><radialGradient id="kb-${cfg.k}" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#4a4c4f"/><stop offset=".55" stop-color="#2a2b2e"/><stop offset="1" stop-color="#18191b"/></radialGradient></defs>
      <line class="k-tick" x1="32" y1="0.6" x2="32" y2="3.2" stroke="#55585a" stroke-width="1.4" stroke-linecap="round"/>
      <path class="k-trk" d="${arc(A0, A1, R_ARC)}" fill="none" stroke="#2a2c2e" stroke-width="2.6"/>
      <path class="va" fill="none" stroke="#ff7426" stroke-width="2.6"/>
      <circle class="k-ring" cx="32" cy="32" r="25.5" fill="#111213"/>
      <circle class="k-sh" cx="32" cy="33.5" r="23" fill="rgba(0,0,0,.55)"/>
      <circle class="k-cap" cx="32" cy="32" r="23" fill="url(#kb-${cfg.k})" stroke="#0b0c0d" stroke-width="1"/>
      <circle class="k-rim" cx="32" cy="32" r="22.3" fill="none" stroke="rgba(255,255,255,.07)" stroke-width=".8"/>
      <line class="ptr" x1="32" y1="22" x2="32" y2="14" stroke="#ff7426" stroke-width="2.6" stroke-linecap="round"/>
    </svg></div>
    <div><div class="kl" data-i="${cfg.ik}">${tr(cfg.ik)}</div><div class="kv mono"></div></div>`;
  const knob = kc.querySelector('.knob'), va = kc.querySelector('.va'), ptr = kc.querySelector('.ptr'), kv = kc.querySelector('.kv');
  const render = () => {
    const v = S[cfg.k], t = (v - cfg.min) / (cfg.max - cfg.min), a = A0 + t * (A1 - A0);
    if (cfg.bi) { const z = (0 - cfg.min) / (cfg.max - cfg.min), az = A0 + z * (A1 - A0); va.setAttribute('d', Math.abs(a - az) > 0.6 ? arc(az, a, R_ARC) : ''); }
    else va.setAttribute('d', t > 0.002 ? arc(A0, a, R_ARC) : '');
    ptr.setAttribute('transform', `rotate(${a.toFixed(2)} 32 32)`);
    if (!kv.classList.contains('editing')) kv.textContent = cfg.f(v);
    knob.setAttribute('aria-valuenow', v); knob.setAttribute('aria-valuetext', cfg.f(v));
  };
  const set = v => { v = clamp(Math.round(v / cfg.step) * cfg.step, cfg.min, cfg.max); v = +v.toFixed(3); if (v !== S[cfg.k]) { S[cfg.k] = v; markRadioCustom(); render(); if (sliderEls[cfg.k]) sliderEls[cfg.k](); onParam(cfg.k); } else render(); };
  makeEditable(kv, cfg, set);
  let drag = null;
  knob.addEventListener('pointerdown', e => { knob.setPointerCapture(e.pointerId); drag = { y: e.clientY, v: S[cfg.k] }; knob.focus(); e.preventDefault(); });
  knob.addEventListener('pointermove', e => { if (!drag) return; const k = e.shiftKey ? 0.2 : 1; set(drag.v + (drag.y - e.clientY) / 170 * (cfg.max - cfg.min) * k); });
  const end = () => { drag = null; }; knob.addEventListener('pointerup', end); knob.addEventListener('pointercancel', end);
  knob.addEventListener('dblclick', () => set(DEF[cfg.k]));
  knob.addEventListener('wheel', e => { if (!S.mouseScroll) return; e.preventDefault(); e.stopPropagation(); set(S[cfg.k] - Math.sign(e.deltaY) * cfg.step * (e.shiftKey ? 1 : 2)); }, { passive: false });
  knob.addEventListener('keydown', e => {
    const big = (cfg.max - cfg.min) / 10, st = e.shiftKey ? cfg.step : cfg.step * (cfg.step < 1 ? 2 : 1);
    const m = { ArrowUp: st, ArrowRight: st, ArrowDown: -st, ArrowLeft: -st, PageUp: big, PageDown: -big };
    if (e.key in m) { set(S[cfg.k] + m[e.key]); e.preventDefault(); e.stopPropagation(); }
    else if (e.key === 'Home') { set(cfg.min); e.preventDefault(); } else if (e.key === 'End') { set(cfg.max); e.preventDefault(); }
  });
  knobEls[cfg.k] = render; render();
  return kc;
}
KNOBS.forEach(c => $('knobs').appendChild(buildKnob(c)));

const sliderEls = {};
function paint(inp, bi, zero) {
  const mn = +inp.min, mx = +inp.max, v = +inp.value, f = mx > mn ? clamp((v - mn) / (mx - mn), 0, 1) : 0, p = f * 100;
  if (bi) {
    const zf = mx > mn ? clamp(((zero != null ? zero : 0) - mn) / (mx - mn), 0, 1) : 0.5, z = zf * 100;
    const f0 = Math.min(zf, f), f1 = Math.max(zf, f);
    inp.style.setProperty('--p0', Math.min(z, p) + '%');
    inp.style.setProperty('--p1', Math.max(z, p) + '%');
    inp.style.setProperty('--lg-s0', `calc(var(--lg-r,11px) + (100% - var(--lg-w,22px)) * ${f0})`);
    inp.style.setProperty('--lg-s1', `calc(var(--lg-r,11px) + (100% - var(--lg-w,22px)) * ${f1})`);
    inp.style.setProperty('--lg-end', Math.abs(f - zf) > 0.002 ? `calc(var(--lg-r,11px) + (100% - var(--lg-w,22px)) * ${f})` : '-10px');
  } else {
    inp.style.setProperty('--p0', '0%');
    inp.style.setProperty('--p1', p + '%');
    inp.style.setProperty('--lg-s0', '0px');
    const c = f > 0.001 ? `calc(var(--lg-r,11px) + (100% - var(--lg-w,22px)) * ${f})` : '0px';
    inp.style.setProperty('--lg-s1', c);
    inp.style.setProperty('--lg-end', f > 0.001 ? c : '-10px');
  }
}
function bindSlider(inp, cfg, valEl) {
  inp.min = cfg.min; inp.max = cfg.max; inp.step = cfg.step;
  const render = () => { inp.value = S[cfg.k]; paint(inp, cfg.bi, cfg.z); if (!valEl.classList.contains('editing')) valEl.textContent = cfg.f(S[cfg.k]); };
  const set = v => { S[cfg.k] = v; markRadioCustom(); render(); if (knobEls[cfg.k]) knobEls[cfg.k](); onParam(cfg.k); if (cfg.k === 'speed') renderBpm(); };
  inp.addEventListener('input', () => set(+inp.value));
  inp.addEventListener('dblclick', () => set(DEF[cfg.k]));
  enableSliderWheel(inp, set);
  makeEditable(valEl, cfg, set);
  sliderEls[cfg.k] = render; render();
}
function buildVRow(cfg, parent) {
  const row = document.createElement('div'); row.className = 'vrow' + (cfg.bi ? ' bi' : '');
  row.innerHTML = `<div class="lab" data-i="${cfg.ik}">${tr(cfg.ik)}</div><div class="rng-w"><input type="range" aria-label="${tr(cfg.ik)}"></div><div class="val"></div>`;
  parent.appendChild(row);
  bindSlider(row.querySelector('input'), cfg, row.querySelector('.val'));
}
KNOBS.forEach(c => buildVRow(c, $('knobSliders')));
function buildRow(cfg, parent) {
  const row = document.createElement('div'); row.className = 'srow' + (cfg.bi ? ' bi' : '');
  row.innerHTML = `<label data-i="${cfg.ik}">${tr(cfg.ik)}</label><div class="rng-w"><input type="range"></div><span class="val"></span>`;
  parent.appendChild(row);
  bindSlider(row.querySelector('input'), cfg, row.querySelector('.val'));
}
COLOR.forEach(c => buildRow(c, $('colColor')));
DYN.forEach(c => buildRow(c, $('colDyn')));
bindSlider($('speed'), { k: 'speed', min: -15, max: 15, step: 0.1, bi: true, z: 0, f: v => sgn(v) + ' %' }, $('speedVal'));
bindSlider($('reverb'), { k: 'reverb', min: 0, max: 100, step: 1, bi: false, f: v => Math.round(v) + ' %' }, $('reverbVal'));
bindSlider($('muffle'), { k: 'muffle', min: 0, max: 100, step: 1, bi: false, f: v => Math.round(v) + ' %' }, $('muffleVal'));
bindSlider($('voice'), { k: 'voice', min: 0, max: 100, step: 1, bi: false, f: v => Math.round(v) + ' %' }, $('voiceVal'));

const GR_KEYS = ['gLow', 'gLm', 'gMid', 'gPr', 'gHi', 'gLim'];
const grEls = GR_KEYS.map(ik => {
  const d = document.createElement('div');
  d.innerHTML = `<div class="t"><span data-i="${ik}">${tr(ik)}</span><b>0,0</b></div><canvas></canvas>`;
  $('grWrap').appendChild(d); return { v: d.querySelector('b'), cv: d.querySelector('canvas') };
});
@@LVLSCALE@@

/* ---------- titres ---------- */
@@NAMES@@
const trs = new Map(), cur = () => (X.ok ? X.pm.getCurrentQueueItem() : null);
function trOf(s) {
  const id = idOf(s); if (!id) return null; let t = trs.get(id); if (t) return t;
  const a = s.attributes, u = (a.user && a.user.username) || '', pa = (a.publisher_metadata && a.publisher_metadata.artist) || '', g = guessNames(a.title || '', { title: a.title || '', artist: pa });
  const uPerm = a.user && a.user.permalink;
  const url = a.permalink_url || (uPerm && a.permalink ? `https://soundcloud.com/${uPerm}/${a.permalink}` : '');
  const artistUrl = (a.user && a.user.permalink_url) || (uPerm ? `https://soundcloud.com/${uPerm}` : '');
  t = { id, artistId: (a.user && a.user.id) || '', show: a.title || tr('noTrack'), by: pa || u, title: g.title, artist: g.artist || u, alt: g.artist ? (norm(u) !== norm(g.artist) ? u : g.alt) : '', dur: s.duration() / 1000, full: s.duration() / 1000, k: 1, o0: 0, off: 0, lyr: null, img: a.artwork_url || (a.user && a.user.avatar_url) || '', wave: a.waveform_url || '', url, artistUrl };
  trs.set(id, t);
  if (trs.size > 600) {
    for (const k of trs.keys()) {
      if (k === A.id || k === titled || k === L.id) continue;
      trs.delete(k);
      if (trs.size <= 500) break;
    }
  }
  return t;
}
CF.trackInfo = s => { const t = trOf(s); return t ? { id: t.id, title: t.show, artist: t.by, cleanTitle: t.title, cleanArtist: t.artist, img: img(t, 120), dur: t.dur, url: t.url, artistUrl: t.artistUrl } : null; };
const T = { get: id => trs.get(id) }, img = (t, n) => (t.img ? t.img.replace(/-large(\.\w+)/, `-t${n}x${n}$1`) : '');
const btn = (c, ic, title, f) => { const b = h('button', c); b.type = 'button'; b.innerHTML = svg(ic); b.title = title; b.setAttribute('aria-label', title); b.addEventListener('click', f); return b; };
const names = (t, a) => { const r = h('span', 'rt'); r.append(h('b', '', t), h('i', '', a || '—')); return r; };
const cover = t => { const c = h('span', 'cov'), u = img(t, 120); if (u) { const m = new Image(); m.loading = 'lazy'; m.decoding = 'async'; m.alt = ''; m.draggable = false; m.onerror = () => { m.remove(); c.classList.add('no'); }; m.src = u; c.append(m); } else c.classList.add('no'); return c; };

/* ---------- file d'attente (passés gris + actuel avec 4 barres animées + suivants blancs, défilement GPU fluide comme les paroles) ---------- */
const PLAY = '<path d="M7 4.5v15l12.5-7.5z"/>', PAUSE = '<path d="M7 4.5h3.6v15H7zM13.4 4.5H17v15h-3.6z"/>';
let dragging = false, dirty = false, soonT = 0, soonScroll = false, shownN = 60, pastN = 40;
let lastQCur = null, lastQStart = 0, lastQMoreTop = false, lastQSig = '';
let qAnchorTop = 0, qCurEl = null, qAnim = null, qJumpLock = false;
const qY = () => (qAnim && $('qIn') ? new DOMMatrixReadOnly(getComputedStyle($('qIn')).transform).m42 : 0);
function detachQAnim() {
  qJumpLock = false;
  if (!qAnim) return;
  const L_ = $('qList'), y = qY();
  qAnim.cancel(); qAnim = null;
  if (L_) L_.scrollTop -= y;
}
function updateQJump() {
  const jb = $('qJump'), L_ = $('qList');
  if (!jb || !L_) return;
  if (qAnim || qJumpLock || !qCurEl || !qCurEl.isConnected) {
    jb.classList.remove('show'); jb.tabIndex = -1; return;
  }
  const st = L_.scrollTop, H = L_.clientHeight, diff = st - qAnchorTop;
  const outTop = qCurEl.offsetTop + qCurEl.offsetHeight < st + 10;
  const outBot = qCurEl.offsetTop > st + H - 10;
  const show = outTop || outBot || Math.abs(diff) > 130;
  jb.classList.toggle('show', show);
  jb.classList.toggle('down', diff < 0);
  jb.tabIndex = show ? 0 : -1;
}
function smoothScrollQ(el, from, to, ms = 420, lockJump = false) {
  const qIn = $('qIn');
  if (qAnim) { qAnim.cancel(); qAnim = null; }
  const maxSt = Math.max(0, el.scrollHeight - el.clientHeight);
  from = clamp(from, 0, maxSt);
  to = clamp(to, 0, maxSt);
  el.scrollTop = to;
  const d = to - from;
  if (!qIn || effRM() || !ms || Math.abs(d) < 0.5 || document.hidden) { qJumpLock = false; updateQJump(); return; }
  qJumpLock = !!lockJump;
  if ($('qJump')) { $('qJump').classList.remove('show'); $('qJump').tabIndex = -1; }
  const a = qAnim = qIn.animate(
    [{ transform: `translate3d(0,${d.toFixed(1)}px,0)` }, { transform: 'translate3d(0,0,0)' }],
    { duration: ms, easing: 'cubic-bezier(.22,.65,.2,1)' }
  );
  a.onfinish = () => { if (qAnim === a) { qAnim = null; qJumpLock = false; updateQJump(); } };
}
$('qList').addEventListener('scroll', () => { if (!qAnim) updateQJump(); closeLoMenu(); }, { passive: true });
for (const ev of ['wheel', 'pointerdown', 'touchstart']) $('qList').addEventListener(ev, () => { if (qAnim || qJumpLock) { detachQAnim(); updateQJump(); } }, { passive: true });
if ($('qJump')) $('qJump').addEventListener('click', () => {
  const L_ = $('qList');
  if (!L_) return;
  if (qCurEl && qCurEl.isConnected) {
    const prev = qCurEl.previousElementSibling;
    qAnchorTop = prev && prev.classList.contains('row') ? prev.offsetTop : Math.max(0, qCurEl.offsetTop - 4);
  }
  smoothScrollQ(L_, L_.scrollTop - qY(), qAnchorTop, 360, true);
});

function openLoMenu(btnEl, trackObj, itemObj, isCur) {
  const m = $('loMenu'); if (!m || !btnEl || !trackObj) return;
  if (!m.hidden && loMenuBtn === btnEl) { closeLoMenu(); return; }
  if (loMenuBtn && loMenuBtn !== btnEl) loMenuBtn.classList.remove('open');
  loMenuBtn = btnEl;
  btnEl.classList.add('open');
  const sc = getActiveLessOftenScope();
  loMenuCtx = { track: trackObj, item: itemObj || null, isCur: !!isCur, scope: sc.scope, scopeTitle: sc.title };
  $('loMenuHd').textContent = sc.title;
  $('loTrackSub').textContent = trackObj.show || '';
  $('loArtistSub').textContent = trackObj.by || trackObj.artist || '—';
  const naBtn = $('loNotAi'), naLbl = $('loNotAiLbl'), naSub = $('loNotAiSub');
  if (naBtn && naLbl && naSub) {
    const allowed = isAiPersonalAllowed(trackObj.id);
    const flagged = isAiRegistered(trackObj.id);
    naBtn.classList.toggle('ai-on', allowed);
    naBtn.classList.toggle('ai-warn', flagged);
    naLbl.textContent = allowed ? tr('notAiMarked') : tr('notAiLbl');
    naSub.textContent = allowed ? tr('notAiUnmark') : (flagged ? tr('notAiFlagSub') : tr('notAiSub'));
  }
  if (naBtn) naBtn.hidden = !S.aiSkip;
  /* @@GO_START@@ */
  const altSnd = (itemObj && itemObj.sound) || (isCur ? snd() : null), snip = !!altSnd && goSnip(altSnd), again = snip && goHasAlt(trackObj.id), real = snip ? realUrl(trackObj.id) : '';
  $('loFindAlt').hidden = !snip; $('loReal').hidden = !real; $('loDl').hidden = !dlOn() || snip || (!!altSnd && goPaid(altSnd));
  if (real) $('loRealSub').textContent = goGood.get(String(trackObj.id)).title || '';
  $('loFindAlt').querySelector('b').textContent = tr(again ? 'findAltNew' : 'findAlt');
  $('loFindAlt').querySelector('i').textContent = tr(again ? 'findAltNewSub' : 'findAltSub');
  /* @@GO_END@@ */
  { const sep = m.querySelector('.lo-pop-sep'); if (sep) { let n = sep.nextElementSibling; while (n && n.hidden) n = n.nextElementSibling; sep.hidden = !n; } }
  m.hidden = false;
  const br = btnEl.getBoundingClientRect();
  const mw = m.offsetWidth || 226, mh = m.offsetHeight || 168;
  const left = clamp(Math.round(br.right - mw), 10, Math.max(10, window.innerWidth - mw - 10));
  const top = br.bottom + 6 + mh <= window.innerHeight - 10 ? Math.round(br.bottom + 6) : Math.max(10, Math.round(br.top - mh - 6));
  m.style.left = left + 'px';
  m.style.top = top + 'px';
}
function openLoConfirm(kind) {
  if (!loMenuCtx) return;
  const ctx = loMenuCtx;
  closeLoMenu();
  const isArt = kind === 'artist';
  const name = isArt ? (ctx.track.by || ctx.track.artist || '—') : ctx.track.show;
  const id = isArt ? (ctx.track.artistId || '') : ctx.track.id;
  loPending = { kind, id, name, sub: isArt ? '' : ctx.track.by, scope: ctx.scope, scopeTitle: ctx.scopeTitle };
  $('loModT').textContent = ctx.scopeTitle;
  $('loModTarget').textContent = name;
  $('loModDesc').textContent = `${tr('loDesc')} ${formatLessOftenDur()}`;
  $('loMod').classList.add('open');
  updateIdleDim();
}
if ($('loPickTrack')) $('loPickTrack').addEventListener('click', () => openLoConfirm('track'));
if ($('loPickArtist')) $('loPickArtist').addEventListener('click', () => openLoConfirm('artist'));
/* @@GO_START@@ */
$('loFindAlt').addEventListener('click', () => {
  const ctx = loMenuCtx;
  closeLoMenu();
  findAlternativeManual((ctx && ctx.item && ctx.item.sound) || snd(), ctx && ctx.item);
});
$('loReal').addEventListener('click', () => { const ctx = loMenuCtx; closeLoMenu(); const u = ctx && ctx.track && realUrl(ctx.track.id); if (u) navigateSc(u); });
$('loDl').addEventListener('click', () => { const ctx = loMenuCtx; closeLoMenu(); if (ctx && ctx.track && ctx.track.id != null) dlTrack(ctx.item && ctx.item.sound ? Object.assign({}, ctx.item.sound.attributes, { id: ctx.track.id }) : { id: ctx.track.id }); });
/* @@GO_END@@ */
if ($('loNotAi')) $('loNotAi').addEventListener('click', () => {
  const ctx = loMenuCtx;
  closeLoMenu();
  if (!ctx || !ctx.track || ctx.track.id == null) return;
  const next = !isAiPersonalAllowed(ctx.track.id);
  setAiNotAiLabel(ctx.track.id, next, { title: ctx.track.show, artist: ctx.track.by });
  lastQSig = ''; renderSide(false);
  toast(next ? tr('notAiSaved') : tr('notAiRemoved'), 2600);
  if (next && ctx.isCur && String(A.id) === String(ctx.track.id) && !A.playing) play();
  else if (!next && ctx.isCur && S.aiSkip && String(A.id) === String(ctx.track.id)) startAiCheck(snd(), A.id);
});
if ($('loCancelBtn')) $('loCancelBtn').addEventListener('click', closeLoMod);
if ($('loMod')) $('loMod').addEventListener('pointerdown', e => { if (e.target === $('loMod')) closeLoMod(); });
if ($('loOkBtn')) $('loOkBtn').addEventListener('click', () => {
  if (!loPending) return;
  addLessOftenRule(loPending);
  closeLoMod();
  syncLoManageUI();
  toast(`${tr('loHidden')} (${formatLessOftenDur()})`);
});
root.addEventListener('pointerdown', e => {
  const m = $('loMenu');
  if (m && !m.hidden && !m.contains(e.target) && !(e.target && e.target.closest && e.target.closest('.q-more'))) closeLoMenu();
});
document.addEventListener('pointerdown', e => {
  const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
  const m = $('loMenu');
  if (m && !m.hidden && !path.includes(m) && !(loMenuBtn && path.includes(loMenuBtn))) closeLoMenu();
  const mod = $('loMod');
  const mbox = mod && mod.querySelector('.lobox');
  if (mod && mod.classList.contains('open') && (!mbox || !path.includes(mbox))) closeLoMod();
}, true);
if ($('sbClose')) $('sbClose').addEventListener('click', () => hideStarBubble(true));
if ($('sbGh')) $('sbGh').addEventListener('click', () => hideStarBubble(true));
if ($('sbX')) $('sbX').addEventListener('click', () => hideStarBubble(true));

const renderSoon = (autoScroll = false) => {
  if (autoScroll) soonScroll = true;
  if (!soonT) soonT = setTimeout(() => { const sc = soonScroll; soonT = 0; soonScroll = false; renderSide(sc); }, J.busy ? 110 : 45);
};
function renderSide(forceScroll = false) {
  if (dragging) { dirty = true; return; }
  if (S.tab !== 'f' || !S.open || settingsOpen) return;
  const L_ = $('qList'), qIn = $('qIn'); if (!L_ || !qIn) return;
  if (!X.ok) { qIn.textContent = ''; qCurEl = null; updateQJump(); return; }
  const q = X.pm.getQueue(), curIt = cur(), ci = q.indexOf(curIt);
  const start = ci > 0 ? Math.max(0, ci - pastN) : 0;
  const upStart = ci >= 0 ? ci + 1 : 0;
  const nUp = Math.max(0, q.length - upStart);
  const visIds = [];
  for (let i = start; i < Math.min(q.length, upStart + Math.min(nUp, shownN)); i++) {
    const it = q.at(i); visIds.push(it && it.sound ? idOf(it.sound) : 0);
  }
  const curId = curIt && curIt.sound ? idOf(curIt.sound) : null;
  const hasMoreBot = nUp > shownN ? 1 : 0;
  const sig = `${start}:${ci}:${shownN}:${hasMoreBot}:${S.lang}:${aiRegVer}:${visIds.join(',')}`;
  $('nextInfo').textContent = nUp > 0 ? `${num(nUp)} ${tr('nextCount')}` : '';
  if (sig === lastQSig) {
    const mb = qIn.querySelector('.more-bot');
    if (mb && nUp > shownN) mb.textContent = `${tr('showMore')} (+${num(nUp - shownN)})`;
    if ((forceScroll || qJumpLock) && qCurEl) smoothScrollQ(L_, L_.scrollTop - qY(), qAnchorTop, qJumpLock ? 280 : 420, qJumpLock);
    return;
  }
  lastQSig = sig;

  const wasJump = qJumpLock;
  const prevEq4 = curId != null && curId === lastQCur && qCurEl ? qCurEl.querySelector('.eq4') : null;
  const visScroll = L_.scrollTop - qY();
  if (qAnim) { qAnim.cancel(); qAnim = null; }
  const prevStart = lastQStart, prevMoreTop = lastQMoreTop;
  const f = document.createDocumentFragment();

  let moreTopEl = null;
  if (start > 0) {
    const b = h('button', 'more lk', `${tr('moreHist')} (${num(start)})`);
    b.style.width = '100%'; b.addEventListener('click', () => { pastN += 60; lastQSig = ''; renderSide(false); });
    moreTopEl = b; f.append(b);
  }
  const mkMoreBtn = (t, it, isCur) => {
    const mb = h('button', 'ib q-more'); mb.type = 'button'; mb.title = tr('loTitle'); mb.setAttribute('aria-label', tr('loTitle'));
    mb.innerHTML = '<svg class="i" viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>';
    mb.addEventListener('click', e => { e.stopPropagation(); openLoMenu(mb, t, it, isCur); });
    return mb;
  };
  let curRowEl = null, prevRowEl = null;
  if (ci > 0) {
    for (let i = start; i < ci; i++) {
      const it = q.at(i), t = trOf(it.sound); if (!t) continue;
      const aiF = isAiRegistered(t.id);
      const r = h('div', 'row past' + (aiF ? ' ai-reg' : '')), m = h('button', 'rm'); m.type = 'button'; m.append(cover(t), names(t.show, t.by));
      m.addEventListener('click', () => X.pm.setCurrentItem(it, { userInitiated: true }));
      if (aiF) r.append(m, h('span', 'ai-tag', 'AI'), mkMoreBtn(t, it, false), h('span', 'rd', fmtT(t.dur)));
      else r.append(m, mkMoreBtn(t, it, false), h('span', 'rd', fmtT(t.dur)));
      f.append(r);
      if (i === ci - 1) prevRowEl = r;
    }
  }
  if (ci >= 0 && curIt) {
    const t = trOf(curIt.sound);
    if (t) {
      const aiF = isAiRegistered(t.id);
      const r = h('div', 'row cur' + (aiF ? ' ai-reg' : '')), m = h('button', 'rm'); m.type = 'button';
      const cov = cover(t), cp = h('span', 'cplay'); cp.innerHTML = `<svg viewBox="0 0 24 24">${A.playing ? PAUSE : PLAY}</svg>`; cov.append(cp);
      m.append(cov, names(t.show, t.by));
      m.addEventListener('click', () => (A.playing ? pause() : play()));
      const eq4 = prevEq4 || (() => { const e = h('span', 'eq4'); e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i></i><i></i><i></i><i></i>'; return e; })();
      const mb = mkMoreBtn(t, curIt, true);
      if (aiF) r.append(m, h('span', 'ai-tag', 'AI'), eq4, mb, h('span', 'rd', fmtT(t.dur)));
      else r.append(m, eq4, mb, h('span', 'rd', fmtT(t.dur)));
      curRowEl = r; f.append(r);
    }
  }
  for (let k = 0; k < Math.min(nUp, shownN); k++) {
    const it = q.at(upStart + k), t = trOf(it.sound); if (!t) continue;
    const aiF = isAiRegistered(t.id);
    const r = h('div', 'row sort' + (aiF ? ' ai-reg' : '')), m = h('button', 'rm'); m.type = 'button'; m.append(cover(t), names(t.show, t.by));
    m.addEventListener('click', () => X.pm.setCurrentItem(it, { userInitiated: true }));
    const ra = h('span', 'ra');
    ra.append(mkMoreBtn(t, it, false), btn('ib', '<path d="m6 6 12 12M18 6 6 18"/>', tr('del'), () => { X.pm.removeItem(it); lastQSig = ''; renderSide(false); }));
    if (aiF) r.append(m, h('span', 'ai-tag', 'AI'), h('span', 'rd', fmtT(t.dur)), ra);
    else r.append(m, h('span', 'rd', fmtT(t.dur)), ra);
    f.append(r);
  }
  if (q.length === 0) f.append(h('div', 'empty', J.busy ? tr('loading') : tr('emptyQueue')));
  else if (nUp > shownN) { const b = h('button', 'more more-bot lk', `${tr('showMore')} (+${num(nUp - shownN)})`); b.style.width = '100%'; b.addEventListener('click', () => { shownN += 120; lastQSig = ''; renderSide(false); }); f.append(b); }

  qIn.textContent = ''; qIn.append(f);
  if (loMenuBtn && !loMenuBtn.isConnected) closeLoMenu();
  qCurEl = curRowEl;
  const rowH = prevRowEl ? prevRowEl.offsetHeight : (curRowEl ? curRowEl.offsetHeight : 52);
  let fromScroll = visScroll;
  if (lastQCur != null && start !== prevStart) {
    fromScroll -= (start - prevStart) * rowH;
    if (!prevMoreTop && moreTopEl) fromScroll += moreTopEl.offsetHeight;
    else if (prevMoreTop && !moreTopEl) fromScroll -= 34;
    fromScroll = Math.max(0, fromScroll);
  }
  const changed = curId != null && curId !== lastQCur;
  const hadPrevCur = lastQCur != null;
  if (curId != null) lastQCur = curId;
  lastQStart = start;
  lastQMoreTop = !!moreTopEl;

  qAnchorTop = prevRowEl ? prevRowEl.offsetTop : (curRowEl ? Math.max(0, curRowEl.offsetTop - 4) : 0);
  if (wasJump && curRowEl) {
    L_.scrollTop = qAnchorTop;
    qJumpLock = false;
    updateQJump();
  } else if ((changed || forceScroll) && curRowEl) {
    if (hadPrevCur) smoothScrollQ(L_, fromScroll, qAnchorTop, 420);
    else { L_.scrollTop = qAnchorTop; updateQJump(); }
  } else {
    L_.scrollTop = fromScroll;
    updateQJump();
  }
}
@@SORTABLE@@
sortable($('qList'), (a, b) => {
  const q = X.pm.getQueue(), o = q.indexOf(cur()) + 1, it = q.at(o + a);
  if (!it) return; it.hold(); q.remove(it); q.add(it, { at: o + b }); it.release();
});
function jobPaint() {
  const src = source(), big = $('shBig'), run = !!J.key, tx = $('shTxt'), info = $('shInfo'), save_ = getSavedJob(), res = $('shRes');
  big.disabled = !src || J.busy; big.classList.toggle('busy', J.busy); tx.textContent = J.busy ? (J.total ? `${num(J.n || 0)} / ${num(J.total)}` : tr('loading')) : tr('shuffle');
  const map = { me: tr('shMe'), meSets: tr('shMeSets'), meAlbums: tr('shMeAlbums'), meStations: tr('shMeStations'), meFollowing: tr('shMeFollowing'), user: tr('shUser'), userSets: tr('shUserSets'), userAlbums: tr('shUserAlbums'), userFollowing: tr('shUserFollowing'), userReposts: tr('shReposts'), userTracks: tr('shTracks'), userPop: tr('shTracks'), userAll: tr('shAll'), set: tr('shSet'), station: tr('shStation') };
  info.textContent = run && !J.busy ? `${J.label} · ${num(Math.max(1, J.at + 1))}/${num(J.order.length)}` : J.busy ? tr('loading') : src ? (map[src.kind] || tr('shSet')) : tr('shNone');
  res.hidden = run || J.busy || !save_ || !save_.order || save_.at < 0;
  if (!res.hidden) res.textContent = `${tr('resume')} (${num(save_.at + 1)})`;
  $('shBar').firstChild.style.transform = `scaleX(${J.busy && J.total ? Math.min(1, (J.n || 0) / J.total).toFixed(3) : 0})`;
}
$('shBig').addEventListener('click', () => { const s = source(); if (s) playShuffle(s); });
$('shRes').addEventListener('click', () => { const s = getSavedJob(); if (s) playShuffle({ kind: s.kind || 'resume', key: s.key, path: s.path }, { kind: s.kind || '', order: s.order.split(' ').map(x => parseInt(x, 36)), at: s.at, label: s.label, part: s.part }); });

/* ---------- Langues & RTL (Arabe) ---------- */
{
  const sel = $('langSel');
  for (const [code, label] of CF_LANGS) { const o = h('option', '', label); o.value = code; sel.append(o); }
  const au = h('option', '', tr('langAuto')); au.value = 'auto'; au.dataset.i = 'langAuto'; sel.prepend(au);
  sel.value = S.langPref;
  sel.addEventListener('change', () => { S.langPref = sel.value; resolveLang(); save(); applyLang(); });
}
/* @@GO_START@@ */
/* un compte Go+ n'a besoin que des titres bloqués dans son pays : le réglage le dit */
function applyGoTexts() {
  const p = goPlus(); for (const k of ['goAlt', 'goAltSub', 'goMinusSub']) for (const el of all(`[data-i="${k}"]`)) { const t = tr(p ? k + 'P' : k); if (el.textContent !== t) el.textContent = t; }
}
/* @@GO_END@@ */
function applyLang() {
  const rtl = S.lang === 'ar';
  box.dir = rtl ? 'rtl' : 'ltr';
  box.classList.toggle('rtl', rtl);
  $('eqm').dir = rtl ? 'rtl' : 'ltr';
  if ($('exm')) $('exm').dir = rtl ? 'rtl' : 'ltr';
  if (uWrap) { uWrap.dir = rtl ? 'rtl' : 'ltr'; uWrap.classList.toggle('rtl', rtl); }
  for (const el of all('[data-i]')) el.textContent = tr(el.dataset.i);
  /* @@GO_START@@ */applyGoTexts();/* @@GO_END@@ */
  /* @@STD_START@@ */if (!$('v-s').hidden) moreFont();/* @@STD_END@@ */
  for (const el of all('[data-ia]')) el.setAttribute('aria-label', tr(el.dataset.ia));
  for (const el of all('[data-it]')) { const t = tr(el.dataset.it); el.title = t; el.setAttribute('aria-label', t); }
  if ($('lyQ')) $('lyQ').placeholder = tr('searchPh');
  if ($('eqName1')) $('eqName1').placeholder = tr('presetPh');
  if ($('eqName')) $('eqName').placeholder = tr('presetPh');
  if (!A.id) { $('titleIn').textContent = tr('noTrack'); $('art').textContent = tr('startHint'); }
  $('tagTxt').textContent = A.playing ? tr('playing') : A.id ? tr('paused') : tr('stopped');
  if (lyMode === 'tr' && lyTrLang !== S.lang) runLyricsTranslate(true);
  else if (lyMode === 'ph' && lyTrLang !== S.lang) runLyricsPhonetic(true);
  rPreUI(); eqUI(); jobPaint(); renderSide(false); paintPage(); uiRepeat();
  if (amWrap) {
    amWrap.dir = rtl ? 'rtl' : 'ltr'; amWrap.classList.toggle('rtl', rtl);
    const fl = amWrap.querySelector('#amFollow'); if (fl) fl.textContent = tr('follow');
    const st = amWrap.querySelector('#amShufTxt'); if (st) st.textContent = tr('shuffle');
    const tt = amWrap.querySelector('#amTrTxt'); if (tt) tt.textContent = tr('translate');
    const pt = amWrap.querySelector('#amPhTxt'); if (pt) pt.textContent = tr('phonetic');
  }
  requestAnimationFrame(() => syncAllLgInd(false));
}

/* ---------- transport & paramètres ---------- */
function uiRepeat(r) {
  const m = (r != null ? r : getRepeat());
  const mode = m === 'one' || m === 'all' ? m : 'none';
  const lbl = tr(mode === 'one' ? 'repOne' : mode === 'all' ? 'repAll' : 'repOff');
  const html = mode === 'one' ? REP_ONE_ICO : REP_ICO;
  for (const [bid, iid] of [['repBtn', 'repIco'], ['amRep', 'amRepIco']]) {
    const b = bid === 'amRep' ? (amWrap && amWrap.querySelector('#' + bid)) : $(bid);
    const ic = iid === 'amRepIco' ? (amWrap && amWrap.querySelector('#' + iid)) : $(iid);
    if (!b || !ic) continue;
    b.dataset.rep = mode;
    b.classList.toggle('on', mode !== 'none');
    b.setAttribute('aria-pressed', mode !== 'none' ? 'true' : 'false');
    b.title = lbl; b.setAttribute('aria-label', lbl);
    ic.innerHTML = html;
  }
  if (amWrap) { const rt = amWrap.querySelector('#amRepTxt'); if (rt) rt.textContent = lbl; }
}
function uiPlay() {
  box.classList.toggle('playing', !!A.playing);
  $('playIco').innerHTML = A.playing ? PAUSE : PLAY;
  $('tagTxt').textContent = A.playing ? tr('playing') : A.id ? tr('paused') : tr('stopped');
  const cp = $('qList').querySelector('.row.cur .cplay');
  if (cp) cp.innerHTML = `<svg viewBox="0 0 24 24">${A.playing ? PAUSE : PLAY}</svg>`;
  if (amOpen) syncAmPlay();
  plRec(); kick();
  if (ultraOn && CF.onUltraState) CF.onUltraState();
}
$('playBtn').addEventListener('click', () => (A.playing ? pause() : play())); $('prevBtn').addEventListener('click', prevTrack); $('nextBtn').addEventListener('click', nextTrack); $('closeBtn').addEventListener('click', () => togglePanel(false));
if ($('repBtn')) $('repBtn').addEventListener('click', () => cycleRepeat());
$('mOrig').addEventListener('click', () => setMode('original')); $('mRadio').addEventListener('click', () => setMode('radio')); $('radioOnBtn').addEventListener('click', () => setMode('radio'));
function uiMode() {
  const r = S.mode === 'radio';
  $('mRadio').classList.toggle('on', r); $('mOrig').classList.toggle('on', !r);
  $('mRadio').setAttribute('aria-checked', r); $('mOrig').setAttribute('aria-checked', !r);
  $('radioOffBar').hidden = r; $('radioBody').classList.toggle('off-radio', !r);
  syncLgInd($('deckMd'), true);
  syncMeters();
  paintPage();
}
function uiDeep() { $('deepBtn').classList.toggle('on', S.deep); $('deepBtn').setAttribute('aria-pressed', S.deep); }
$('deepBtn').addEventListener('click', () => { S.deep = !S.deep; markRadioCustom(); uiDeep(); onParam('deep'); });
$('resetBtn').addEventListener('click', () => { Object.assign(S, DEF); S.rPreset = 'Radio FM'; Object.values(knobEls).forEach(f => f()); Object.values(sliderEls).forEach(f => f()); uiDeep(); rPreUI(); onParam('speed'); onParam('all'); renderBpm(); toast(tr('resetDone')); });

function syncPrefsUI() {
  const rm = effRM();
  box.classList.toggle('rm', rm);
  $('vinyl').classList.toggle('no-scratch', !!S.noScratch);
  $('langSel').value = S.langPref;
  if ($('themeSel')) $('themeSel').value = S.theme || 'auto';
  $('setRM').setAttribute('aria-checked', rm);
  $('rmGroup').classList.toggle('locked', rm);
  /* quatre options « Désactiver » : allumé = coupé (les réglages enregistrés, eux, gardent leur sens) */
  $('setNoSpin').setAttribute('aria-checked', rm ? true : !!S.noSpin);
  $('setSmoothLy').setAttribute('aria-checked', rm || !S.smoothLyrics);
  $('setShowLvl').setAttribute('aria-checked', rm || !S.showLevel);
  $('setShowGR').setAttribute('aria-checked', rm || !S.showGR);
  $('setLowOp').setAttribute('aria-checked', !!S.lowOpacity);
  $('idleOpRow').hidden = !S.lowOpacity;
  $('idleOpRng').value = S.idleOpacity;
  paint($('idleOpRng'), false);
  $('idleOpVal').textContent = Math.round(S.idleOpacity) + ' %';
  $('setNoScratch').setAttribute('aria-checked', !!S.noScratch);
  $('setKnobs').setAttribute('aria-checked', !!S.knobs);
  $('knobs').hidden = !S.knobs;
  $('knobSliders').hidden = !!S.knobs;
  $('setWheel').setAttribute('aria-checked', !!S.mouseScroll);
  $('setBpm').setAttribute('aria-checked', !!S.showBpm);
  $('setFriends').setAttribute('aria-checked', !!S.showFriends);
  if ($('loDurSel')) {
    $('loDurSel').value = S.lessOftenPreset || '30';
    if ($('loCustomRow')) $('loCustomRow').hidden = $('loDurSel').value !== 'custom';
    if ($('loCustomDays')) $('loCustomDays').value = String(S.lessOftenDays || 30);
  }
  syncLoManageUI();
  $('setFade').setAttribute('aria-checked', !!S.fade);
  $('fadeSecRow').hidden = !S.fade;
  $('fadeSecRng').value = S.fadeSec;
  paint($('fadeSecRng'), false);
  if (!$('fadeSecVal').classList.contains('editing')) $('fadeSecVal').textContent = fr(S.fadeSec) + ' s';
  if ($('setAutoTrim')) $('setAutoTrim').setAttribute('aria-checked', !!S.autoTrim);
  if ($('setAiSkip')) $('setAiSkip').setAttribute('aria-checked', !!S.aiSkip);
  /* @@GO_START@@ */
  $('setGoMinus').setAttribute('aria-checked', !!S.goMinus); $('goSubs').hidden = !S.goMinus;
  for (const [id, k] of GO_SW) $(id).setAttribute('aria-checked', !!S[k]);
  /* @@GO_END@@ */
  if ($('setSmart')) $('setSmart').setAttribute('aria-checked', !!S.smartSearch);
  $('lvlBlock').hidden = !effLvl();
  $('grBlock').hidden = !effGR();
  syncMeters();
  renderBpm();
  plRec(); updateIdleDim(); kick();
}
/* @@STD_START@@ */
/* mot manuscrit près de GitHub : une écriture douce par alphabet, chargée à l'ouverture des réglages et réduite aux lettres du texte */
function moreFont() {
  const f = { ja: 'Klee One', zh: 'LXGW WenKai TC', ko: 'Gaegu', hi: 'Kalam', th: 'Mali', ar: 'Playpen Sans Arabic' }[S.lang] || 'Shantell Sans', e = $('moreTxt'), id = 'cf-fonts-more-' + S.lang;
  e.style.cssText = { ko: 'font-size:19px;word-break:keep-all', ar: 'display:block;max-width:84px' }[S.lang] || '';
  e.style.fontFamily = `'${f}','Shantell Sans','Segoe Print','Comic Sans MS',cursive`;
  if (document.getElementById(id)) return;
  const l = h('link'); l.id = id; l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${f.replace(/ /g, '+')}&text=${encodeURIComponent(e.textContent)}&display=swap`; document.head.append(l);
}
/* @@STD_END@@ */
function openSettings(v) {
  if (v && lyFull) setLyFull(false);
  settingsOpen = v;
  $('settingsBtn').classList.toggle('on', v);
  $('settingsBtn').setAttribute('aria-expanded', v);
  $('tabBar').hidden = v;
  $('v-s').hidden = !v;
  for (const k of ['f', 'l', 'r', 'e', 'c']) $('v-' + k).hidden = v || S.tab !== k;
  if (v) syncPrefsUI(); else setTab(S.tab);
  /* @@STD_START@@ */ if (v) moreFont(); /* @@STD_END@@ */
}
$('settingsBtn').addEventListener('click', () => openSettings(!settingsOpen));
$('setBack').addEventListener('click', () => openSettings(false));
if ($('themeSel')) {
  const applyThSel = v => { S.theme = CUSTOM_THEMES.includes(v) ? v : 'auto'; save(); syncTheme(true); };
  $('themeSel').addEventListener('change', e => applyThSel(e.target.value));
}
$('setRM').addEventListener('click', () => { S.reduceMotion = !S.reduceMotion; save(); syncPrefsUI(); });
$('setNoSpin').addEventListener('click', () => { if (S.reduceMotion) return; S.noSpin = !S.noSpin; save(); syncPrefsUI(); });
$('setSmoothLy').addEventListener('click', () => { if (S.reduceMotion) return; S.smoothLyrics = !S.smoothLyrics; save(); syncPrefsUI(); });
$('setShowLvl').addEventListener('click', () => { if (S.reduceMotion) return; S.showLevel = !S.showLevel; save(); syncPrefsUI(); });
$('setShowGR').addEventListener('click', () => { if (S.reduceMotion) return; S.showGR = !S.showGR; save(); syncPrefsUI(); });
$('setLowOp').addEventListener('click', () => { S.lowOpacity = !S.lowOpacity; save(); syncPrefsUI(); });
const setIdleOp = v => { S.idleOpacity = Math.round(clamp(v, 0, 90)); save(); $('idleOpRng').value = S.idleOpacity; paint($('idleOpRng'), false); $('idleOpVal').textContent = S.idleOpacity + ' %'; updateIdleDim(); };
$('idleOpRng').addEventListener('input', e => setIdleOp(+e.target.value));
enableSliderWheel($('idleOpRng'), setIdleOp);
makeEditable($('idleOpVal'), { k: 'idleOpacity', min: 0, max: 90, step: 1, f: v => Math.round(v) + ' %' }, setIdleOp);
$('setFade').addEventListener('click', () => { S.fade = !S.fade; if (CF.onFadePref) CF.onFadePref(); save(); syncPrefsUI(); });
const setFadeSec = v => { S.fadeSec = +clamp(v, 0.5, 12).toFixed(1); save(); $('fadeSecRng').value = S.fadeSec; paint($('fadeSecRng'), false); $('fadeSecVal').textContent = fr(S.fadeSec) + ' s'; };
$('fadeSecRng').addEventListener('input', e => setFadeSec(+e.target.value));
enableSliderWheel($('fadeSecRng'), setFadeSec);
makeEditable($('fadeSecVal'), { k: 'fadeSec', min: 0.5, max: 12, step: 0.1, f: v => fr(v) + ' s' }, setFadeSec);
if ($('setAutoTrim')) $('setAutoTrim').addEventListener('click', () => { S.autoTrim = !S.autoTrim; if (CF.onAutoTrimPref) CF.onAutoTrimPref(); save(); syncPrefsUI(); });
if ($('setAiSkip')) $('setAiSkip').addEventListener('click', () => { S.aiSkip = !S.aiSkip; if (CF.onAiSkipPref) CF.onAiSkipPref(); save(); syncPrefsUI(); });
if ($('setSmart')) $('setSmart').addEventListener('click', () => { S.smartSearch = !S.smartSearch; save(); syncPrefsUI(); });
/* @@GO_START@@ */
const GO_SW = [['setGoAlt', 'goAlt'], ['setGoAds', 'goAds'], ['setGoDl', 'goDl']];
for (const [id, k] of [['setGoMinus', 'goMinus'], ...GO_SW]) $(id).addEventListener('click', () => { S[k] = !S[k]; CF.onGoMinusPref(); save(); syncPrefsUI(); });
/* @@GO_END@@ */
$('setNoScratch').addEventListener('click', () => { S.noScratch = !S.noScratch; if (S.noScratch) { if (A.scr) endScr(); plRelease(); } save(); syncPrefsUI(); });
$('setKnobs').addEventListener('click', () => { S.knobs = !S.knobs; save(); syncPrefsUI(); });
$('setWheel').addEventListener('click', () => { S.mouseScroll = !S.mouseScroll; save(); syncPrefsUI(); });
$('setBpm').addEventListener('click', () => { S.showBpm = !S.showBpm; save(); syncPrefsUI(); if (S.showBpm) syncBpm(snd(), snd() && trOf(snd())); });
$('setFriends').addEventListener('click', () => { S.showFriends = !S.showFriends; save(); syncPrefsUI(); paintPage(); });
function syncLoManageUI() {
  const row = $('loManageRow'), list = $('loList'), cnt = $('loCountTxt');
  if (!row || !list || !cnt) return;
  const rules = pruneLessOften();
  row.hidden = !rules.length;
  cnt.textContent = `${rules.length} ${tr('loManage').toLowerCase()}`;
  if (list.hidden) return;
  list.textContent = '';
  const now = Date.now();
  rules.forEach((r, idx) => {
    const it = h('div', 'lo-item');
    const rem = Math.max(1, Math.ceil((r.until - now) / 86400000));
    const tx = h('span', 'lo-itx');
    tx.append(h('b', '', r.name || '—'), h('i', '', `${r.scopeTitle || tr('loTitle')} · ${rem} ${tr('loDays')}`));
    const rm = h('button', 'ib lo-rm'); rm.type = 'button'; rm.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>';
    rm.addEventListener('click', () => { removeLessOftenRule(idx); syncLoManageUI(); });
    it.append(tx, rm);
    list.append(it);
  });
}
if ($('loDurSel')) {
  const applyLoDur = v => {
    S.lessOftenPreset = v;
    if (v !== 'custom') S.lessOftenDays = clamp(Math.round(+v) || 30, 1, 3650);
    save(); syncPrefsUI();
  };
  $('loDurSel').addEventListener('change', e => applyLoDur(e.target.value));
  bindWheelSelect($('loDurSel'), applyLoDur);
}
if ($('loCustomDays')) {
  $('loCustomDays').addEventListener('change', e => {
    S.lessOftenPreset = 'custom';
    S.lessOftenDays = clamp(Math.round(+e.target.value) || 30, 1, 3650);
    e.target.value = String(S.lessOftenDays);
    save();
  });
}
if ($('loToggleList')) $('loToggleList').addEventListener('click', () => { const l = $('loList'); if (!l) return; l.hidden = !l.hidden; if (!l.hidden) syncLoManageUI(); });
if ($('loClearAll')) $('loClearAll').addEventListener('click', () => { clearLessOftenRules(); if ($('loList')) $('loList').hidden = true; syncLoManageUI(); toast(tr('resetDone')); });
$('btnUltraPerf').addEventListener('click', () => enterUltraPerf());

/* ---------- BPM (détection multi-sources SoundCloud / Deezer / SongBPM) ---------- */
const bpmCache = new Map();
let curBpm = 0, bpmSeq = 0;
function renderBpm() {
  const pill = $('bpmPill'); if (!pill) return;
  const show = !!(S.showBpm && curBpm);
  if (!show) { pill.hidden = true; return; }
  const rate = wantRate();
  const shown = Math.round(curBpm * rate);
  $('bpmVal').textContent = shown + ' BPM';
  pill.title = Math.abs(rate - 1) > 0.005 ? `${shown} BPM (${curBpm} BPM)` : `${curBpm} BPM`;
  pill.hidden = false;
}
async function syncBpm(s, t) {
  if (!S.showBpm || !s || !t) { curBpm = 0; renderBpm(); return; }
  const id = t.id, seq = ++bpmSeq;
  if (bpmCache.has(id)) { curBpm = bpmCache.get(id); renderBpm(); return; }
  curBpm = 0; renderBpm();
  const scBpm = s.attributes && +s.attributes.bpm || 0;
  const r = await fetchTrackBpm({ title: t.title || t.show, rawTitle: t.show, artist: t.artist || t.by, altArtist: t.alt || '', dur: Math.round(t.dur || 0), scBpm });
  const val = (r && r.bpm >= 40 && r.bpm <= 240) ? Math.round(r.bpm) : 0;
  bpmCache.set(id, val);
  if (seq === bpmSeq && (A.id === id || titled === id)) { curBpm = val; renderBpm(); }
}

function setTab(t) {
  S.tab = t; save();
  if (t !== 'l' && lyFull) setLyFull(false);
  if (settingsOpen) openSettings(false);
  for (const b of all('.tabs button')) { const on = b.dataset.t === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); $('v-' + b.dataset.t).hidden = !on; }
  syncLgInd($('tabBar'), true);
  syncMeters();
  if (t === 'f') { renderSide(true); jobPaint(); } else if (t === 'l') needLyrics(); else if (t === 'e') eqDraw(); else if (t === 'c') { full = null; cropW = cropCv.clientWidth; cropUI(); loadWave(); } kick();
}
for (const b of all('.tabs button')) b.addEventListener('click', () => setTab(b.dataset.t));
if ($('lyExp')) $('lyExp').addEventListener('click', () => setLyFull(!lyFull));
if ($('lyFsBtn')) $('lyFsBtn').addEventListener('click', () => openAmFs());

/* ---------- paroles multi-sources (synchronisées avec popup & PiP) ---------- */
const saveTrack = t => {
  CF.bumpLyr(t.id, t.off || 0);
  DB.run('readwrite', s => s.put({ lyr: t.lyr, off: t.off }, t.id)).catch(e => console.warn('[cloudFM] paroles', e));
};
async function needLyrics() {
  const t = trs.get(A.id); if (!t) { L.id = null; lyMsg(tr('tLyrics'), tr('lyEmpty')); if (amOpen) syncAmLyrics(true); return; } if (L.id === t.id) { lySize(); lyTick(true); if (amOpen) syncAmLyrics(true); return; }
  if (!t.lyr) { try { const r = await DB.run('readonly', s => s.get(t.id)); if (r) { t.lyr = r.lyr; t.off = r.off || 0; CF.bumpLyr(t.id, t.off); } } catch (e) {} if (A.id !== t.id || (S.tab !== 'l' && !amOpen)) return; } lyLoad(t);
}
@@LYRICS_JS@@
/* ---------- Traduction & Phonétique des paroles dans la langue sélectionnée ---------- */
let lyMode = '', lyTrLang = '', lyTrId = null, lyTrOrig = null, lyTrBusy = false;
CF.getLyricsSnapshot = id => {
  const t = trs.get(id);
  if (!t || !t.lyr) return null;
  const snap = { lyr: t.lyr, off: +t.off || 0 };
  if (lyMode && lyTrId === id && L.id === id && L.els && L.els.length) {
    snap.trLines = L.els.map(e => e.textContent);
    snap.trLang = lyTrLang;
  }
  return snap;
};
function syncLyModeBtns() {
  const bt = $('lyTrans'), bp = $('lyPhon');
  if (bt) { bt.classList.toggle('on', lyMode === 'tr'); bt.setAttribute('aria-pressed', lyMode === 'tr' ? 'true' : 'false'); }
  if (bp) { bp.classList.toggle('on', lyMode === 'ph'); bp.setAttribute('aria-pressed', lyMode === 'ph' ? 'true' : 'false'); }
  syncAmModeBtns();
}
function resetLyTransUI() {
  lyMode = ''; lyTrLang = ''; lyTrId = null; lyTrOrig = null; lyTrBusy = false;
  for (const id of ['lyTrans', 'lyPhon']) {
    const b = $(id);
    if (b) { b.classList.remove('on', 'busy'); b.setAttribute('aria-pressed', 'false'); }
  }
  syncAmModeBtns();
}
{
  const origLyShow = lyShow;
  lyShow = function () { resetLyTransUI(); const r = origLyShow.apply(this, arguments); if (amOpen) syncAmLyrics(true); return r; };
  const origLyClear = lyClear;
  lyClear = function () { resetLyTransUI(); const r = origLyClear.apply(this, arguments); if (amOpen) syncAmLyrics(true); return r; };
}
async function runLyricsTransform(mode, force) {
  const b = $(mode === 'ph' ? 'lyPhon' : 'lyTrans');
  if (!b || lyTrBusy || !L.id || !L.els || !L.els.length) return;
  if (!force && lyMode === mode && lyTrId === L.id && lyTrLang === S.lang && lyTrOrig) {
    for (let i = 0; i < L.els.length; i++) if (lyTrOrig[i] != null) L.els[i].textContent = lyTrOrig[i];
    resetLyTransUI();
    CF.bumpLyr(L.id);
    lySize(); lyTick(true);
    if (amOpen) syncAmLyrics(true);
    return;
  }
  const origLines = (lyTrId === L.id && lyTrOrig) ? lyTrOrig : L.els.map(e => e.textContent);
  const id = L.id, target = S.lang;
  lyTrOrig = origLines; lyTrId = id; lyTrBusy = true;
  b.classList.add('busy'); syncAmModeBtns();
  try {
    const res = mode === 'ph'
      ? await phoneticizeLyricsLines(origLines, target, romanizeLyricsLines)
      : await translateLyricsLines(origLines, target);
    if (L.id !== id) return;
    if (res && res.length) {
      for (let i = 0; i < L.els.length && i < res.length; i++) {
        if (res[i] != null && res[i] !== '') L.els[i].textContent = res[i];
      }
      lyMode = mode; lyTrLang = target;
      syncLyModeBtns();
      CF.bumpLyr(id);
      lySize(); lyTick(true);
      if (amOpen) syncAmLyrics(true);
    } else {
      toast(tr('lyRetry'));
    }
  } finally {
    lyTrBusy = false;
    b.classList.remove('busy'); syncAmModeBtns();
  }
}
const runLyricsTranslate = force => runLyricsTransform('tr', force);
const runLyricsPhonetic = force => runLyricsTransform('ph', force);
if ($('lyTrans')) $('lyTrans').addEventListener('click', () => runLyricsTranslate(false));
if ($('lyPhon')) $('lyPhon').addEventListener('click', () => runLyricsPhonetic(false));
@@CROP_JS@@
async function loadWave() { const t = trs.get(A.id); if (!t || t.peaks || !t.wave || t.wl) return; t.wl = true; try { const j = await fetchWaveformJson(t.wave); if (!j || !Array.isArray(j.samples)) { t.wl = false; return; } t.peaks = j.samples.map(x => x / (j.height || 140)); full = null; if (S.autoTrim && A.id && !CUTS[A.id] && !A.autoCut && !autoCutSkip.has(A.id)) runAutoTrim(snd(), A.id); if (S.tab === 'c') drawCrop(); } catch (e) { t.wl = false; } }
function calcPeaks(n) { const t = trs.get(A.id), p = t && t.peaks, o = new Float32Array(n).fill(0.12); if (p) for (let i = 0; i < n; i++) { let m = 0; for (let k = Math.floor(i / n * p.length); k < Math.ceil((i + 1) / n * p.length); k++) m = Math.max(m, p[k]); o[i] = Math.max(0.07, Math.pow(m, 1.6)); } return o; }

@@EQ_JS@@

/* ---------- Préréglages nommés directement dans l'onglet Égaliseur ---------- */
function eqNaming1(v) {
  const nm = $('eqName1'), sl_ = $('eqSel1'); if (!nm || !sl_) return;
  nm.hidden = !v; sl_.hidden = v;
  if (v) {
    let n = 1; while (E.mine.some(p => p.name === 'EQ ' + n)) n++;
    nm.value = E.mine.some(p => p.name === E.name) ? E.name : 'EQ ' + n;
    nm.focus(); nm.select();
  }
}
function eqKeep1() {
  const nm = $('eqName1'); if (!nm) return;
  const n = nm.value.trim(); if (!n) return;
  if (PRESETS[n] || n === 'Voiture rock') { toast(n); return; }
  E.mine = E.mine.filter(p => p.name !== n).concat({ name: n, g: E.g.slice(), pre: E.pre });
  E.name = n; eqNaming1(false); eqUI(); toast(tr('saved'));
}
if ($('eqSave1')) $('eqSave1').addEventListener('click', () => ($('eqName1').hidden ? eqNaming1(true) : eqKeep1()));
if ($('eqName1')) $('eqName1').addEventListener('keydown', e => { if (e.key === 'Enter') eqKeep1(); else if (e.key === 'Escape') { e.stopPropagation(); eqNaming1(false); } });
if ($('eqDel1')) $('eqDel1').addEventListener('click', e => sure(e.currentTarget, () => { E.mine = E.mine.filter(p => p.name !== E.name); E.name = ''; eqEdit(); toast(tr('deleted')); }));
bindWheelSelect($('eqSel1'), eqPick);
bindWheelSelect($('eqSel2'), eqPick);
dots.forEach(({ d }, i) => d.addEventListener('wheel', e => { if (!S.mouseScroll) return; e.preventDefault(); e.stopPropagation(); setDot(i, dotVals()[i] - Math.sign(e.deltaY) * (e.shiftKey ? 0.5 : 1)); }, { passive: false }));
enableSliderWheel($('eqSt'), v => { E.st = Math.round(v); E.rg = Math.min(E.rg, E.n - E.st + 1); eqUI(); });
enableSliderWheel($('eqRg'), v => { E.rg = Math.round(v); eqUI(); });

/* ---------- Vider le cache + Importer / Exporter ---------- */
async function dbGetAll() {
  try {
    const d = await DB.open();
    return await new Promise((ok, ko) => {
      const tx = d.transaction('paroles', 'readonly'), st = tx.objectStore('paroles'), out = {};
      const req = st.openCursor();
      req.onsuccess = e => { const c = e.target.result; if (c) { out[String(c.key)] = c.value; c.continue(); } else ok(out); };
      req.onerror = () => ko(req.error);
    });
  } catch (e) { return {}; }
}
async function dbPutAll(map) {
  if (!map || typeof map !== 'object') return;
  const d = await DB.open();
  await new Promise((ok, ko) => {
    const tx = d.transaction('paroles', 'readwrite'), st = tx.objectStore('paroles');
    for (const [k, v] of Object.entries(map)) {
      if (v && v.lyr) st.put({ lyr: v.lyr, off: +v.off || 0 }, /^\d+$/.test(k) ? +k : k);
    }
    tx.oncomplete = () => ok();
    tx.onerror = () => ko(tx.error);
  });
}
function applyAllStateRefresh() {
  Object.values(knobEls).forEach(f => f());
  Object.values(sliderEls).forEach(f => f());
  uiDeep(); uiMode(); rPreUI(); eqUI(); syncPrefsUI(); applyLang(); syncTheme(true);
  onParam('speed'); onParam('all'); eqSync();
  if (CF.onAutoTrimPref) CF.onAutoTrimPref();
  if (CF.onAiSkipPref) CF.onAiSkipPref();
  if (CF.onGoMinusPref) CF.onGoMinusPref();
  cropLoad();
  if (S.tab === 'l') { L.id = null; needLyrics(); }
  applyPanelGeom();
  paintPage();
}
{
  let clrT = 0;
  const b = $('btnClearCache');
  b.addEventListener('click', async () => {
    const sp = b.querySelector('span');
    if (!b.classList.contains('sure')) {
      b.classList.add('sure');
      if (sp) sp.textContent = tr('confirmDel');
      clearTimeout(clrT);
      clrT = setTimeout(() => { b.classList.remove('sure'); if (sp) sp.textContent = tr('clearCache'); }, 2600);
      return;
    }
    clearTimeout(clrT); b.classList.remove('sure');
    for (const k of ['cloudfm.reglages.v1', 'radiopro.reglages.v1', 'cloudfm.rpresets.v1', 'cloudfm.eq.v1', 'radiopro.eq.v1', 'faderfm.eq.v1', 'cloudfm.coupes.v1', 'radiopro.coupes.v1', 'cloudfm.melange.v1', 'radiopro.melange.v1', 'cloudfm.lessoften.v1', 'cloudfm.aireg.v1', 'cloudfm.theme']) {
      try { localStorage.removeItem(k); } catch (er) {}
    }
    clearLessOftenRules();
    clearAiRegistry();
    if (CF.clearLikesCache) CF.clearLikesCache();
    await DB.run('readwrite', s => s.clear()).catch(() => {});
    clearSavedJobCache();
    Object.assign(S, DEF, PREF_DEF, { open: true });
    rMine = [];
    for (const k of Object.keys(CUTS)) delete CUTS[k];
    E.on = false; E.name = 'Plat'; E.g = EQ_F.map(() => 0); E.pre = 0; E.mine = []; E.w = 1; E.n = 10; E.st = 1; E.rg = 10;
    for (const t of trs.values()) { t.lyr = null; t.off = 0; }
    CF.bumpLyr(null);
    bpmCache.clear(); curBpm = 0; A.a = 0; A.b = A.len; L.id = null;
    applyAllStateRefresh();
    toast(tr('cacheCleared'));
  });
}

function exFilename() {
  const raw = ($('exName').value || '').trim().replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, '_').replace(/_+$/, '');
  const clean = raw.replace(/_?cloudFM_settings(\.json)?$/i, '').replace(/\.json$/i, '');
  return (clean ? clean + '_' : '') + 'cloudFM_settings.json';
}
function exSyncPrev() { if ($('exPrev')) $('exPrev').textContent = exFilename(); }
function exOpen() {
  $('exName').value = '';
  exSyncPrev();
  $('exm').classList.add('open');
  updateIdleDim();
  $('exName').focus();
}
function exClose() { $('exm').classList.remove('open'); updateIdleDim(); }
$('btnExport').addEventListener('click', exOpen);
$('exClose').addEventListener('click', exClose);
$('exCancel').addEventListener('click', exClose);
$('exm').addEventListener('click', e => { if (e.target === $('exm')) exClose(); });
$('exName').addEventListener('input', exSyncPrev);
$('exName').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); $('exGo').click(); } else if (e.key === 'Escape') { e.preventDefault(); exClose(); } });
$('exGo').addEventListener('click', async () => {
  const data = {};
  if ($('exSets').checked) { data.settings = Object.assign({}, S); data.lessOften = pruneLessOften(); }
  if ($('exRPre').checked) data.radioPresets = rMine;
  if ($('exEq').checked) data.eq = { on: E.on, name: E.name, g: E.g.slice(), pre: E.pre, mine: E.mine, w: E.w, n: E.n, st: E.st, rg: E.rg, safe: E.safe };
  if ($('exCuts').checked) data.cuts = Object.assign({}, CUTS);
  if ($('exLyr').checked) data.lyrics = await dbGetAll();
  const payload = { app: 'cloudFM', version: 1, exportedAt: new Date().toISOString(), data };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = exFilename();
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  exClose();
  toast(tr('exported'));
});
$('btnImport').addEventListener('click', () => { $('impFile').value = ''; $('impFile').click(); });
$('impFile').addEventListener('change', async () => {
  const f = $('impFile').files && $('impFile').files[0];
  if (!f) return;
  try {
    const parsed = JSON.parse(await f.text());
    const d = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
    if (!d || typeof d !== 'object') throw new Error('Invalid');
    let ok = false;
    if (d.settings && typeof d.settings === 'object') {
      const keepOpen = S.open;
      for (const k in DEF) if (k in d.settings) S[k] = d.settings[k];
      for (const k in PREF_DEF) if (k in d.settings) S[k] = d.settings[k];
      S.open = keepOpen;
      if (!('langPref' in d.settings)) S.langPref = 'auto';
      resolveLang(); $('langSel').value = S.langPref;
      save(); ok = true;
    }
    if (Array.isArray(d.radioPresets)) {
      rMine = d.radioPresets.filter(p => p && typeof p.name === 'string' && p.p);
      saveRMine(); ok = true;
    }
    if (d.eq && typeof d.eq === 'object') {
      if (Array.isArray(d.eq.g) && d.eq.g.length === EQ_F.length) E.g = d.eq.g.map(x => clG(+x || 0));
      if (typeof d.eq.on === 'boolean') E.on = d.eq.on;
      if (typeof d.eq.name === 'string') E.name = d.eq.name;
      if (isFinite(+d.eq.pre)) E.pre = +d.eq.pre;
      if (Array.isArray(d.eq.mine)) E.mine = d.eq.mine.filter(p => p && typeof p.name === 'string' && Array.isArray(p.g));
      if (isFinite(+d.eq.w)) E.w = +d.eq.w;
      if (d.eq.n === 10 || d.eq.n === 20) E.n = d.eq.n;
      ok = true;
    }
    if (d.cuts && typeof d.cuts === 'object') {
      for (const k of Object.keys(CUTS)) delete CUTS[k];
      Object.assign(CUTS, d.cuts);
      store('cloudfm.coupes.v1', CUTS);
      const curCut = A.id && CUTS[A.id];
      A.a = curCut ? curCut[0] : 0; A.b = curCut && curCut[1] != null ? Math.min(curCut[1], A.len) : A.len;
      ok = true;
    }
    if (d.lyrics && typeof d.lyrics === 'object') {
      await dbPutAll(d.lyrics);
      for (const t of trs.values()) { t.lyr = null; t.off = 0; }
      CF.bumpLyr(null);
      ok = true;
    }
    if (Array.isArray(d.lessOften)) {
      loRules = d.lessOften.filter(r => r && r.until > Date.now());
      saveLessOften(); ok = true;
    }
    if (!ok) throw new Error('Empty');
    applyAllStateRefresh();
    toast(tr('imported'));
  } catch (e) {
    console.warn('[cloudFM] import', e);
    toast(tr('badFile'));
  }
});

/* ---------- scratch ---------- */
const TURN = 1.8; let scrN = 0;
function plReady() {
  if (S.noScratch || ultraOn) return false;
  if (!A.ctx || !A.live || !A.node) return false;
  const c = chain(A.ctx); if (!c.ready) return false;
  if (c.plat) { A.plat = c.plat; return true; }
  c.plat = A.plat = new AudioWorkletNode(A.ctx, 'platter-live', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2] });
  link(c.in, c.plat); link(c.plat, c.dry); link(c.plat, c.node);
  c.plat.port.onmessage = e => platMsg(e.data);
  plRec(); return true;
}
function plRelease() {
  for (const c of allChains) {
    if (!c.plat) continue;
    try { c.plat.port.postMessage({ t: 'rec', v: false }); disconnect0.call(c.in, c.plat); disconnect0.call(c.plat); } catch (e) {}
    c.plat = null;
  }
  A.plat = null;
}
const plSend = m => { if (A.plat) A.plat.port.postMessage(m); }, plRec = () => plSend({ t: 'rec', v: !document.hidden && !ultraOn && !amOpen && !S.noScratch && S.open && A.playing && !(A.scr && A.scr.end) });
const liveTo = v => { const g = A.live.gain, t = A.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + (v ? 0.05 : 0.012)); };
function endScr() { const s = A.scr; if (!s) return; A.scr = null; plSend({ t: 'off' }); liveTo(1); $('vinyl').classList.remove('grab'); setTimeout(() => { if (!A.scr) { plRec(); if (!A.playing && A.el && A.el.paused && A.ctx.state === 'running') A.ctx.suspend(); } }, 120); kick(); }
function platMsg(m) {
  const s = A.scr; if (!s || m.n !== s.n) return; s.p = clamp(s.base + m.d * A.rate, 0, A.len); if (m.v != null) s.v = m.v; if (!m.lock || s.end) return;
  if (!s.was) { X.pm.seekCurrentTo(() => s.p * 1000); endScr(); return; }
  if (m.room < 0.12) { endScr(); return; }
  s.end = true; plRec(); const el = A.el, fin = () => { el.removeEventListener('seeked', fin); clearTimeout(to); if (A.scr === s) endScr(); }, to = setTimeout(fin, 1800); el.addEventListener('seeked', fin); X.pm.seekCurrentTo(() => (s.p + 0.12 * A.rate) * 1000);
}
{
  const v = $('vinyl'); let d = null; const angle = e => { const r = v.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  v.addEventListener('pointerdown', e => {
    if (e.button || S.noScratch || (A.el && A.el.cfYt)) return; e.preventDefault(); if (!A.id || !A.el) { play(); return; } if (!plReady()) return; if (CF.stopCrossfade) CF.stopCrossfade(); if (A.ctx.state !== 'running') A.ctx.resume(); v.setPointerCapture(e.pointerId); v.classList.add('grab');
    const o = A.scr, again = !!o && !o.end, was = again ? o.was : A.playing, base = again ? o.p : A.el.currentTime; if (o && !again) endScr();
    A.scr = { n: ++scrN, base, p: base, v: again ? o.v : was ? 1 : 0, was, held: true }; plSend({ t: 'on', n: scrN, v: was ? 1 : 0, again }); liveTo(0); L.hold = null; d = { a: angle(e) }; spinStop(); kick();
  });
  v.addEventListener('pointermove', e => { const s = A.scr; if (!d || !s || !s.held) return; const a = angle(e); let k = a - d.a; if (k > 180) k -= 360; else if (k < -180) k += 360; d.a = a; ang += k; plSend({ t: 'by', d: k / 360 * TURN }); });
  const up = () => { if (!d) return; d = null; v.classList.remove('grab'); const s = A.scr; if (!s || !s.held) return; s.held = false; plSend({ t: 'free', rate: s.was ? 1 : 0 }); }; v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
}

/* ---------- vumètres & boucle ---------- */
@@DRAW1@@
@@DRAW2@@
function meters(on) {
  if (!A.ctx || !A.eq) return;
  const c = chain(A.ctx);
  if (on && !c.tap) {
    const sp = A.ctx.createChannelSplitter(2);
    c.anL = A.ctx.createAnalyser(); c.anR = A.ctx.createAnalyser();
    c.anL.fftSize = c.anR.fftSize = 1024;
    link(sp, c.anL, 0); link(sp, c.anR, 1);
    c.tap = { sp, from: null };
  }
  A.anL = c.anL; A.anR = c.anR;
  if (!c.tap) return;
  if (on && c.tap.from !== A.eq) { link(A.eq, c.tap.sp); c.tap.from = A.eq; }
  else if (!on && c.tap.from) { disconnect0.call(c.tap.from, c.tap.sp); c.tap.from = null; }
}
const wantLvlNow = () => !document.hidden && S.open && !ultraOn && !amOpen && S.tab === 'r' && !settingsOpen && effLvl();
const wantGRNow = () => !document.hidden && S.open && !ultraOn && !amOpen && S.tab === 'r' && !settingsOpen && effGR() && S.mode === 'radio';
function syncMeters() {
  meters(wantLvlNow());
  setGrMeter(wantGRNow());
}
let last = 0, drawT = 0, txtT = 0, ang = 0, vel = 0, raf = 0, tmr = 0, gap = 11, idle = false, spun = '', seen = 0; const spinEl = $('spin'), peakEl = $('peakTxt');
/* disque à vitesse stable : le compositeur le fait tourner seul (60 pas/s, 30 sans le focus), sans JavaScript à chaque image */
let spA = null, spN = 0;
function spinStop() { if (!spA) return; ang = ((+spA.currentTime || 0) / 1800 * 360) % 360; const t = `rotate(${ang.toFixed(2)}deg)`; spinEl.style.transform = spun = t; spA.cancel(); spA = null; }
function spinGo() {
  const n = document.hasFocus() ? 108 : 54, v = A.rate || 1;
  if (!spA) { spN = n; spA = spinEl.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 1800, iterations: Infinity, easing: `steps(${n})` }); spA.currentTime = ang / 360 * 1800; spA.playbackRate = v; return; }
  if (n !== spN) { spN = n; spA.effect.updateTiming({ easing: `steps(${n})` }); }
  if (Math.abs(spA.playbackRate - v) > 0.001) spA.updatePlaybackRate(v);
}
function kick() { if ((!S.open && !amOpen) || ultraOn || document.hidden) return; if (tmr) { clearTimeout(tmr); tmr = 0; } if (!raf) raf = requestAnimationFrame(frame); }
document.addEventListener('visibilitychange', () => {
  box.classList.toggle('doc-hidden', document.hidden);
  if (amWrap) amWrap.classList.toggle('doc-hidden', document.hidden);
  if (document.hidden) {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (tmr) { clearTimeout(tmr); tmr = 0; }
    idle = true; spinStop();
    syncMeters(); plRec();
  } else {
    syncMeters(); plRec();
    if ((S.open || amOpen) && !ultraOn) { syncDeckTimeline(); if (amOpen) { syncAmTimes(); amTick(true); } kick(); }
  }
});
function frame(now) {
  raf = 0; if ((!S.open && !amOpen) || ultraOn || document.hidden) { idle = true; spinStop(); return; }
  if (amOpen) {
    spinStop();
    if (A.el && !A.el.seeking && !A.scr) seen = A.el.currentTime;
    amTick(false);
    if (now - txtT > 110) { txtT = now; syncAmTimes(); }
    idle = !A.playing;
    if (idle) return;
    tmr = setTimeout(() => { tmr = 0; if (!document.hidden && amOpen) raf = requestAnimationFrame(frame); }, 65);
    return;
  }
  if (idle) { idle = false; last = now - 16; } if (now - last < 13 && !A.scr) { gap = 16.9; raf = requestAnimationFrame(frame); return; }
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (A.el && !A.el.seeking && !A.scr) seen = A.el.currentTime; if (S.tab === 'l' && !settingsOpen) lyTick();
  const wantLvl = S.tab === 'r' && !settingsOpen && effLvl();
  const wantGR = S.tab === 'r' && !settingsOpen && effGR();
  if (now - drawT > 26) { const d = Math.min(0.1, (now - drawT) / 1000); drawT = now; if (S.tab === 'c' && !settingsOpen) cropTick(); if (wantLvl) drawLevel(d); if (wantGR) drawGR(d); }
  const spin = effSpin() && !lyFull;
  if (A.scr) { spinStop(); vel = A.scr.held ? 0 : A.scr.v * 200 * A.rate; ang = (ang + vel * dt) % 360; }
  else if (spin && A.playing && (spA || Math.abs(200 * A.rate - vel) < 2)) { vel = 200 * A.rate; spinGo(); }
  else if (spin) { const d = spA ? 0.004 : dt, target = A.playing ? 200 * A.rate : 0; spinStop(); vel += (target - vel) * Math.min(1, d * (A.playing ? 2.6 : 1.8)); if (!A.playing && Math.abs(vel) < 0.4) vel = 0; ang = (ang + vel * d) % 360; }
  else { spinStop(); vel = 0; }
  if (!spA) { const r = `rotate(${ang.toFixed(2)}deg)`; if (r !== spun) spinEl.style.transform = spun = r; }
  if (now - txtT > 120) {
    txtT = now;
    syncDeckTimeline();
    if (S.tab === 'r' && !settingsOpen) {
      if (wantLvl) txt(peakEl, lvl.peakTxt > -90 ? fr(lvl.peakTxt) + ' dBFS' : '-∞ dBFS');
      if (wantGR) for (let i = 0; i < 6; i++) txt(grEls[i].v, fr(gr.d[i]));
    }
  }
  if (A.scr) { raf = requestAnimationFrame(frame); return; }
  const needLoop = A.playing && (effSpin() || S.tab === 'l' || S.tab === 'c' || wantLvl || wantGR || S.open);
  const metersSettling = wantLvl && (lvl.peakTxt > -90 || lvl.hold[0] > -48 || lvl.hold[1] > -48);
  idle = !needLoop && !vel && !metersSettling;
  if (idle) return;
  const stepMs = spin && !spA ? (document.hasFocus() ? gap : 33) : wantLvl || wantGR ? 28 : (S.tab === 'l' || S.tab === 'c') && !settingsOpen ? 65 : 250;
  tmr = setTimeout(() => { tmr = 0; if (!document.hidden) raf = requestAnimationFrame(frame); }, Math.max(0, stepMs - (performance.now() - now)));
}

/* ---------- Paroles Plein Écran (style Apple Music, montage paresseux zéro coût fermé) ---------- */
let amEls = [], amAct = -1, amFollow = true, amAnim = null, amProg = 0, amSeekBusy = false, amVolDrag = false;
let amLastCur = '', amLastRem = '', amLastSv = -1, amLastVol = -1, amArtUrl = '';
const AM_PLAY = '<path d="M8 5.2v13.6c0 .8.9 1.3 1.6.9l11.2-6.8a1 1 0 0 0 0-1.8L9.6 4.3A1 1 0 0 0 8 5.2Z"/>';
const AM_PAUSE = '<rect x="6.5" y="4.8" width="4.2" height="14.4" rx="1.4"/><rect x="13.3" y="4.8" width="4.2" height="14.4" rx="1.4"/>';
const AM_PREV = '<path d="M12.2 12 20.5 6.8v10.4L12.2 12ZM3.5 12 11.8 6.8v10.4L3.5 12Z" fill="currentColor" stroke="none"/>';
const AM_NEXT = '<path d="M11.8 12 3.5 6.8v10.4L11.8 12ZM20.5 12 12.2 6.8v10.4L20.5 12Z" fill="currentColor" stroke="none"/>';
const AM_MIC = '<g transform="rotate(45 12 12)" fill="currentColor" stroke="none"><path d="M7.3 7a4.7 4.7 0 0 1 9.4 0Z"/><path d="M7.45 8.4h9.1a4.7 4.7 0 0 1-9.1 0Z"/><path d="M9.6 13.1h4.8l-1.15 9.1h-2.5Z"/></g>';
const AM_TR = '<path d="M4 5.5h11M9.5 3.5v2M6.5 5.5c.4 3.4 2.3 6.2 5.5 8M12.5 5.5c-.8 3.2-3 6-6.5 7.8"/><path d="M13.5 19.5 17 11l3.5 8.5M14.7 16.8h4.6"/>';
function setAmBg(artUrl) {
  if (!amWrap) return;
  const smallUrl = artUrl ? artUrl.replace(/-t\d+x\d+(\.\w+)/, '-t200x200$1') : '';
  for (const id of ['amBg1', 'amBg2', 'amBg3', 'amBg4', 'amBg5']) {
    const im = amWrap.querySelector('#' + id);
    if (!im) continue;
    if (smallUrl) { im.src = smallUrl; im.classList.add('on'); }
    else { im.removeAttribute('src'); im.classList.remove('on'); }
  }
}
function syncAmModeBtns() {
  if (!amWrap) return;
  const bt = amWrap.querySelector('#amTr'), bp = amWrap.querySelector('#amPh'), bm = amWrap.querySelector('#amMic');
  if (bt) { bt.classList.toggle('on', lyMode === 'tr'); bt.classList.toggle('busy', lyTrBusy && lyMode !== 'ph'); }
  if (bp) { bp.classList.toggle('on', lyMode === 'ph'); bp.classList.toggle('busy', lyTrBusy && lyMode !== 'tr'); }
  if (bm) bm.classList.toggle('on', !!lyMode || amWrap.querySelector('#amMicW').classList.contains('open'));
}
function syncAmPlay() {
  if (!amWrap) return;
  amWrap.classList.toggle('playing', !!A.playing);
  const ic = amWrap.querySelector('#amPlayIco');
  if (ic) ic.innerHTML = A.playing ? AM_PAUSE : AM_PLAY;
}
function syncAmVol(v) {
  if (!amWrap) return;
  v = clamp(v == null ? getVol() : v, 0, 1);
  const pct = Math.round(v * 100);
  if (pct === amLastVol) return;
  amLastVol = pct;
  const fl = amWrap.querySelector('#amVFill'), kn = amWrap.querySelector('#amVKnob');
  if (fl) fl.style.height = pct + '%';
  if (kn) kn.style.bottom = pct + '%';
  const ic = amWrap.querySelector('#amVolIco');
  if (ic) ic.innerHTML = v <= 0.001 ? VOL_OFF : v < 0.5 ? VOL_LO : VOL_ON;
}
function syncAmTimes() {
  if (!amWrap || amSeekBusy) return;
  const p = pos(), d = dur();
  const cStr = fmtT(p), rStr = d > 0 ? '-' + fmtT(Math.max(0, d - p)) : '-0:00';
  const sv = d > 0 ? Math.round(clamp(p / d, 0, 1) * 1000) : 0;
  if (cStr !== amLastCur) { amLastCur = cStr; amWrap.querySelector('#amCur').textContent = cStr; }
  if (rStr !== amLastRem) { amLastRem = rStr; amWrap.querySelector('#amRem').textContent = rStr; }
  if (sv !== amLastSv) { amLastSv = sv; const rng = amWrap.querySelector('#amSeek'); rng.value = sv; paint(rng, false); }
}
/* fondu en haut et en bas des paroles : il suit le défilement, donc rien tout en haut ni tout en bas ; la barre de défilement reste toujours nette */
function edgeFade(bx, inn, el, top, bot) {
  let a = -1, b = -1;
  const go = () => {
    const H = bx.clientHeight; if (!H) return;
    const y = bx.scrollTop, m = bx.scrollHeight - H - y, t = Math.round(Math.max(0, Math.min(top(H), y))), k = Math.round(Math.max(0, Math.min(bot(H), m)));
    if (t !== a) el.style.setProperty('--ft', a = t);
    if (k !== b) el.style.setProperty('--fb', b = k);
  };
  bx.addEventListener('scroll', go, { passive: true });
  const ro = new ResizeObserver(go); ro.observe(bx); ro.observe(inn);
  return go;
}
edgeFade(lyBox, lyIn, lyBox.parentElement, () => 64, () => 64);
/* --- la pochette glisse au milieu quand il n'y a pas de paroles à montrer ---
   amUser : l'utilisateur a masqué les paroles ; amNone : ce titre n'en a pas */
let amUser = false, amNone = false, amNoneTmr = 0, amNoneId = null;
const amHid = () => amUser || amNone;
function amLayout(jump) {
  if (!amWrap) return;
  const f = amHid(), was = amWrap.classList.contains('focus-art'), lt = amWrap.querySelector('#amLyTog');
  lt.classList.toggle('on', !f); lt.setAttribute('aria-pressed', String(!f));
  if (f === was) return;
  if (jump) amWrap.classList.add('still');
  amWrap.classList.toggle('focus-art', f);
  if (jump) { void amWrap.offsetWidth; amWrap.classList.remove('still'); }
  if (!f && L.synced) amTick(true);
}
/* « paroles introuvables » reste trois secondes au milieu de la place des paroles, puis s'efface et la pochette se centre */
function amNoLyrics(on) {
  if (on && amNoneTmr && amNoneId === A.id) return;
  amNoneId = A.id; clearTimeout(amNoneTmr); amNoneTmr = 0;
  if (!on) { if (amNone) { amNone = false; amLayout(); } return; }
  if (amHid()) return;
  amNoneTmr = setTimeout(() => { amNoneTmr = 0; if (!amOpen || !amWrap || (L.els && L.els.length)) return; amNone = true; amLayout(); }, 3000);
}
function amSetFollow(v) {
  amFollow = !!v;
  if (!amWrap) return;
  const b = amWrap.querySelector('#amFollow');
  if (b) b.classList.toggle('show', !amFollow && L.synced && amEls.length > 0);
}
function amY() {
  if (!amAnim || !amWrap) return 0;
  return new DOMMatrixReadOnly(getComputedStyle(amWrap.querySelector('#amLyIn')).transform).m42;
}
function amScroll(i, ms) {
  if (!amWrap) return;
  const bx = amWrap.querySelector('#amLyBox'), inn = amWrap.querySelector('#amLyIn');
  const e = amEls[i], from = bx.scrollTop - amY();
  if (amAnim) { amAnim.cancel(); amAnim = null; }
  bx.scrollTop = e ? Math.max(0, Math.round(e.offsetTop + e.offsetHeight / 2 - bx.clientHeight * 0.40)) : 0;
  amProg = bx.scrollTop;
  const d = Math.round(amProg - from);
  if (!ms || !effSmoothLy() || Math.abs(d) < 0.5 || document.hidden) return;
  const a = amAnim = inn.animate([{ transform: `translate3d(0,${d}px,0)` }, { transform: 'translate3d(0,0,0)' }], { duration: ms, easing: 'cubic-bezier(.28,.55,.15,1)' });
  a.onfinish = () => { if (amAnim === a) amAnim = null; };
}
function amTick(jump) {
  if (!amOpen || !amWrap || !L.synced || !amEls.length || amHid()) return;
  const tr_ = lyTr();
  const lat = A.playing && A.ctx ? A.ctx.outputLatency || 0 : 0;
  const t = pos() - lat * A.rate + 0.12;
  let lo = 0, hi = L.lines.length - 1, i = -1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    const mt = tr_ ? lineT(m, tr_) : L.lines[m].t;
    if (mt <= t) { i = m; lo = m + 1; } else hi = m - 1;
  }
  if (i === amAct && !jump) return;
  const prev = amAct; amAct = i;
  const fromK = jump || prev < 0 ? 0 : Math.max(0, Math.min(prev, i));
  const toK = jump || prev < 0 ? amEls.length - 1 : Math.min(amEls.length - 1, Math.max(prev, i));
  for (let k = fromK; k <= toK; k++) {
    amEls[k].classList.toggle('past', k < i);
    amEls[k].classList.toggle('on', k === i);
  }
  if (!amFollow) return;
  const nx = i + 1 < L.lines.length && i >= 0 && tr_ ? (lineT(i + 1, tr_) - lineT(i, tr_)) / A.rate * 1000 : 9999;
  amScroll(Math.max(i, 0), jump ? 0 : clamp(nx * 0.85, 320, 740));
}
function syncAmLyrics(jump) {
  if (!amWrap) return;
  const bx = amWrap.querySelector('#amLyBox'), inn = amWrap.querySelector('#amLyIn');
  if (amAnim) { amAnim.cancel(); amAnim = null; }
  amEls = []; amAct = -1; inn.textContent = '';
  const hasLines = L.els && L.els.length > 0;
  const sy = !!(L.synced && hasLines);
  inn.className = 'am-lyin ' + (sy ? 'sy' : 'plain');
  if (!hasLines) {
    const busy = !$('lySk').hidden || (A.id && L.id !== A.id && trs.has(A.id));
    inn.className = 'am-lyin none'; inn.style.paddingTop = inn.style.paddingBottom = '0'; bx.scrollTop = amProg = 0;
    inn.append(h('div', 'am-empty', busy ? tr('loading') : (A.id ? tr('lyNone') : tr('lyEmpty'))));
    amSetFollow(true);
    if (!busy && A.id) amNoLyrics(true); else { clearTimeout(amNoneTmr); amNoneTmr = 0; }
    return;
  }
  amNoLyrics(false);
  const H = bx.clientHeight || Math.round(window.innerHeight * 0.76);
  inn.style.paddingTop = Math.round(sy ? H * 0.36 : 36) + 'px';
  inn.style.paddingBottom = Math.round(sy ? H * 0.46 : 64) + 'px';
  const frag = document.createDocumentFragment();
  for (let i = 0; i < L.els.length; i++) {
    const txt_ = L.els[i].textContent;
    const e = h(sy ? 'button' : 'div', 'am-ln', txt_ || (sy ? '♪' : '\u00a0'));
    if (sy) {
      e.type = 'button';
      e.addEventListener('click', () => {
        const tr_ = lyTr();
        if (tr_) seek(Math.max(A.a, lineT(i, tr_)));
        amSetFollow(true);
        amTick(false);
      });
    }
    frag.append(e);
    amEls.push(e);
  }
  inn.append(frag);
  amSetFollow(true);
  if (sy) amTick(!!jump);
  else bx.scrollTop = 0;
}
function syncAmTrack() {
  if (!amWrap) return;
  const s = snd(), t = s && trOf(s);
  const titleTxt = t ? t.show : ($('titleIn') ? $('titleIn').textContent : tr('noTrack'));
  const artTxt = t ? t.by : ($('art') ? $('art').textContent : '');
  amWrap.querySelector('#amTitle').textContent = titleTxt;
  amWrap.querySelector('#amArt').textContent = artTxt;
  const artU = t ? img(t, 500) : ($('labImg') && $('labImg').getAttribute('href')) || '';
  const artW = amWrap.querySelector('#amArtWrap'), artImg = amWrap.querySelector('#amArtImg');
  if (artU !== amArtUrl) {
    amArtUrl = artU;
    if (artU) {
      artW.classList.remove('no');
      artImg.onload = () => artW.classList.remove('no');
      artImg.onerror = () => artW.classList.add('no');
      artImg.src = artU;
    } else {
      artImg.removeAttribute('src');
      artW.classList.add('no');
    }
    setAmBg(artU);
  }
  syncAmPlay(); syncAmVol(); syncAmTimes(); uiRepeat(); syncAmModeBtns();
}
function mountAmFs() {
  if (amWrap) return;
  amWrap = h('div', 'am-fs' + (S.lang === 'ar' ? ' rtl' : ''));
  amWrap.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  amWrap.hidden = true;
  amWrap.innerHTML = `
    <div class="am-bg">
      <img class="am-bg-img b1" id="amBg1" alt="" aria-hidden="true">
      <img class="am-bg-img b2" id="amBg2" alt="" aria-hidden="true">
      <img class="am-bg-img b3" id="amBg3" alt="" aria-hidden="true">
      <img class="am-bg-img b4" id="amBg4" alt="" aria-hidden="true">
      <img class="am-bg-img b5" id="amBg5" alt="" aria-hidden="true">
    </div>
    <div class="am-top-bar">
      <button class="am-top-btn" id="amNat" type="button" aria-label="Fullscreen"><svg class="i" viewBox="0 0 24 24"><path d="M15 3.5h5.5V9M9 20.5H3.5V15M20.5 3.5 14 10M3.5 20.5 10 14"/></svg></button>
      <button class="am-top-btn" id="amClose" type="button" aria-label="Close"><svg class="i" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
    </div>
    <div class="am-grid">
      <div class="am-left">
        <div class="am-art-wrap no" id="amArtWrap">
          <img id="amArtImg" alt="">
          <div class="am-art-ph"><svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></div>
        </div>
        <div class="am-meta">
          <div class="am-title" id="amTitle"></div>
          <div class="am-art" id="amArt"></div>
        </div>
        <div class="am-prog">
          <span class="am-tm l" id="amCur">0:00</span>
          <div class="am-prog-in"><input type="range" id="amSeek" min="0" max="1000" step="1" value="0" aria-label="Timeline"></div>
          <span class="am-tm r" id="amRem">-0:00</span>
        </div>
        <div class="am-bar">
          <div class="am-bar-l">
            <div class="am-pop-w" id="amVolW">
              <button class="am-ib" id="amVolBtn" type="button" aria-label="Volume"><svg class="i" id="amVolIco" viewBox="0 0 24 24">${VOL_ON}</svg></button>
              <div class="am-vpop" id="amVPop" role="slider" tabindex="0" aria-label="Volume">
                <div class="am-vrail" id="amVRail"><div class="am-vfill" id="amVFill"></div><div class="am-vknob" id="amVKnob"></div></div>
              </div>
            </div>
            <div class="am-pop-w" id="amMoreW">
              <button class="am-ib" id="amMoreBtn" type="button" aria-label="More"><svg class="i" viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg></button>
              <div class="am-mpop" id="amMPop">
                <button class="am-mitem" id="amRep" type="button" data-rep="none"><svg class="i" id="amRepIco" viewBox="0 0 24 24">${REP_ICO}</svg><span id="amRepTxt">${tr('repOff')}</span></button>
                <button class="am-mitem" id="amShuf" type="button"><svg class="i" viewBox="0 0 24 24"><path d="M3 6.5h3.2c1.6 0 3 .8 3.9 2.1l3.8 6.8c.9 1.3 2.3 2.1 3.9 2.1H21"/><path d="M3 17.5h3.2c1.6 0 3-.8 3.9-2.1M13.9 8.6c.9-1.3 2.3-2.1 3.9-2.1H21"/><path d="m18.3 3.8 2.7 2.7-2.7 2.7M18.3 14.8l2.7 2.7-2.7 2.7"/></svg><span id="amShufTxt">${tr('shuffle')}</span></button>
              </div>
            </div>
          </div>
          <div class="am-bar-c">
            <button class="am-cbtn" id="amPrev" type="button" aria-label="Prev"><svg class="i" viewBox="0 0 24 24">${AM_PREV}</svg></button>
            <button class="am-cbtn am-play" id="amPlay" type="button" aria-label="Play"><svg viewBox="0 0 24 24" id="amPlayIco">${AM_PLAY}</svg></button>
            <button class="am-cbtn" id="amNext" type="button" aria-label="Next"><svg class="i" viewBox="0 0 24 24">${AM_NEXT}</svg></button>
          </div>
          <div class="am-bar-r">
            <button class="am-lytog on" id="amLyTog" type="button" aria-label="Toggle lyrics"><svg class="i" viewBox="0 0 24 24">${AM_MIC}</svg></button>
          </div>
        </div>
      </div>
      <div class="am-right">
        <div class="am-lybox" id="amLyBox"><div class="am-lyin" id="amLyIn"></div></div>
        <button class="am-follow" id="amFollow" type="button">${tr('follow')}</button>
      </div>
    </div>
    <div class="am-mic-wrap" id="amMicW">
      <div class="am-mic-tray">
        <button class="am-tray-btn" id="amTr" type="button"><svg class="i" viewBox="0 0 24 24">${AM_TR}</svg><span id="amTrTxt">${tr('translate')}</span></button>
        <button class="am-tray-btn" id="amPh" type="button"><svg class="i" viewBox="0 0 24 24"><path d="M4 17.5V7a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 7v7a2.5 2.5 0 0 1-2.5 2.5H9l-5 3.5Z"/><path d="M8.5 10.5v1M12 8.2v5.4M15.5 9.5v3"/></svg><span id="amPhTxt">${tr('phonetic')}</span></button>
      </div>
      <button class="am-bot-btn" id="amMic" type="button" aria-label="Translate & Phonetic"><svg class="i" viewBox="0 0 24 24">${AM_TR}</svg></button>
    </div>`;
  /* boîte isolée, toujours en Liquid Glass : le thème de la fenêtre n'y entre pas */
  amHost = h('div', 'glass'); amHost.id = 'amHost'; amHost.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483646;display:none';
  const amRoot = amHost.attachShadow({ mode: 'open' }), sheet = new CSSStyleSheet(); sheet.replaceSync(CSS_); amRoot.adoptedStyleSheets = [sheet]; amRoot.append(amWrap);
  root.insertBefore(amHost, $('toast'));
  const a$ = id => amWrap.querySelector('#' + id);
  a$('amClose').addEventListener('click', closeAmFs);
  a$('amNat').addEventListener('click', () => {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (host.requestFullscreen) host.requestFullscreen();
    } catch (e) {}
  });
  a$('amPlay').addEventListener('click', () => (A.playing ? pause() : play()));
  a$('amPrev').addEventListener('click', prevTrack);
  a$('amNext').addEventListener('click', nextTrack);
  a$('amRep').addEventListener('click', () => cycleRepeat());
  a$('amShuf').addEventListener('click', () => { const s = source(); if (s) playShuffle(s); else if ($('shBig') && !$('shBig').disabled) $('shBig').click(); a$('amMoreW').classList.remove('open'); });
  a$('amTr').addEventListener('click', () => runLyricsTranslate(false));
  a$('amPh').addEventListener('click', () => runLyricsPhonetic(false));
  a$('amMic').addEventListener('click', e => { e.stopPropagation(); a$('amMicW').classList.toggle('open'); syncAmModeBtns(); });
  a$('amMoreBtn').addEventListener('click', e => { e.stopPropagation(); a$('amMoreW').classList.toggle('open'); });
  amWrap.addEventListener('pointerdown', e => {
    if (!a$('amMoreW').contains(e.target)) a$('amMoreW').classList.remove('open');
    if (!a$('amMicW').contains(e.target)) { a$('amMicW').classList.remove('open'); syncAmModeBtns(); }
  });
  a$('amLyTog').addEventListener('click', () => {
    clearTimeout(amNoneTmr); amNoneTmr = 0;
    if (amHid()) { amUser = amNone = false; amLayout(); if (A.id && !(L.els && L.els.length) && $('lySk').hidden) amNoLyrics(true); }
    else { amUser = true; amLayout(); }
  });
  const amSeek = a$('amSeek');
  amSeek.addEventListener('pointerdown', () => { amSeekBusy = true; });
  amSeek.addEventListener('input', () => {
    paint(amSeek, false);
    const d = dur(), t = (+amSeek.value / 1000) * d;
    a$('amCur').textContent = fmtT(t);
    a$('amRem').textContent = d > 0 ? '-' + fmtT(Math.max(0, d - t)) : '-0:00';
  });
  const commitAmSeek = () => { if (!amSeekBusy) return; amSeekBusy = false; seek((+amSeek.value / 1000) * dur()); };
  amSeek.addEventListener('change', commitAmSeek);
  window.addEventListener('pointerup', commitAmSeek);
  enableSliderWheel(amSeek, v => { amSeek.value = v; paint(amSeek, false); const t = (v / 1000) * dur(); seek(t); syncAmTimes(); }, e => (dur() > 0 ? clamp(Math.round(((e.shiftKey ? 2 : 5) / dur()) * 1000), 1, 100) : 15));
  let amVolHov = false, amVolTmr = 0;
  const openAmVol = () => { clearTimeout(amVolTmr); amVolTmr = 0; a$('amVolW').classList.add('open'); };
  const closeAmVol = () => { clearTimeout(amVolTmr); amVolTmr = setTimeout(() => { amVolTmr = 0; if (!amVolHov && !amVolDrag) a$('amVolW').classList.remove('open'); }, 90); };
  a$('amVolW').addEventListener('pointerenter', () => { amVolHov = true; openAmVol(); });
  a$('amVolW').addEventListener('pointerleave', () => { amVolHov = false; closeAmVol(); });
  a$('amVolBtn').addEventListener('click', () => { toggleMute(); syncAmVol(); syncDeckVol(); });
  const setAmVolY = cy => {
    const r = a$('amVRail').getBoundingClientRect();
    if (!(r.height > 0)) return;
    const v = Math.round(clamp(1 - (cy - r.top) / r.height, 0, 1) * 100) / 100;
    syncAmVol(v); setVol(v); syncDeckVol(v);
  };
  a$('amVPop').addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); amVolDrag = true; openAmVol(); a$('amVPop').setPointerCapture(e.pointerId); setAmVolY(e.clientY); });
  a$('amVPop').addEventListener('pointermove', e => { if (amVolDrag) setAmVolY(e.clientY); });
  const stopAmVol = () => { if (!amVolDrag) return; amVolDrag = false; if (!amVolHov) closeAmVol(); };
  a$('amVPop').addEventListener('pointerup', stopAmVol); a$('amVPop').addEventListener('pointercancel', stopAmVol);
  a$('amVolW').addEventListener('wheel', e => {
    e.preventDefault(); e.stopPropagation();
    const nxt = clamp(getVol() + (e.deltaY < 0 ? 0.05 : -0.05), 0, 1);
    syncAmVol(nxt); setVol(nxt); syncDeckVol(nxt);
  }, { passive: false });
  const amBox = a$('amLyBox');
  edgeFade(amBox, a$('amLyIn'), amBox, H => H * 0.13, H => H * 0.16);
  const amDetach = () => {
    if (!L.synced || !amFollow) return;
    if (amAnim) { const y = amY(); amAnim.cancel(); amAnim = null; amBox.scrollTop -= y; }
    amSetFollow(false);
  };
  amBox.addEventListener('wheel', e => { if (e.deltaY && !e.ctrlKey) amDetach(); }, { passive: true });
  amBox.addEventListener('touchmove', amDetach, { passive: true });
  amBox.addEventListener('scroll', () => { if (amFollow && L.synced && Math.abs(amBox.scrollTop - amProg) > 4) amDetach(); }, { passive: true });
  a$('amFollow').addEventListener('click', () => { amSetFollow(true); amScroll(Math.max(0, amAct), 620); });
}
/* les messages s'affichent dans la vue visible, avec son style */
function toastHome() { if (toastEl) (amOpen ? amHost.shadowRoot : root).append(toastEl); }
function openAmFs() {
  mountAmFs();
  amOpen = true;
  amLastVol = -1; amLastSv = -1; amLastCur = ''; amLastRem = '';
  amWrap.classList.toggle('side-left', S.side === 'left');
  amWrap.classList.toggle('rm', effRM());
  amWrap.classList.toggle('doc-hidden', document.hidden);
  amWrap.hidden = false; amHost.style.display = 'block';
  box.classList.add('am-open'); toastHome();
  syncMeters(); plRec();
  amNone = false; amLayout(true);
  syncAmTrack();
  if (A.id && L.id !== A.id) needLyrics();
  else syncAmLyrics(true);
  requestAnimationFrame(() => { if (amWrap && amOpen) amWrap.classList.add('open'); });
  kick();
}
function closeAmFs() {
  if (!amOpen) return;
  amOpen = false; clearTimeout(amNoneTmr); amNoneTmr = 0;
  try { if (document.fullscreenElement === host) document.exitFullscreen(); } catch (e) {}
  box.classList.remove('am-open');
  if (amWrap) {
    amWrap.classList.remove('open');
    setTimeout(() => { if (!amOpen && amWrap) { amWrap.hidden = true; amHost.style.display = 'none'; toastHome(); } }, effRM() ? 0 : 240);
  }
  syncMeters(); plRec();
  if (S.open && !ultraOn) { syncDeckTimeline(); if (S.tab === 'l') lyTick(true); kick(); }
}

/* ---------- Ultra Performance ---------- */
let uLyrId = null, uLyrData = null, uAct = -1, uSeekBusy = false;
/* rien ne bouge en Ultra Performance, quel que soit le thème : aucune animation ni transition, curseurs plats (feuille ajoutée en dernier, seulement dans ce mode) */
const ULTRA_CSS = `
*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.u-root input[type=range]::-webkit-slider-runnable-track{height:4px!important;border:0!important;border-radius:4px!important;outline:0!important;box-shadow:none!important;background:linear-gradient(90deg,var(--accent) 0 var(--p1,0%),var(--trk,rgba(128,128,128,.35)) var(--p1,0%) 100%)!important}
.u-root input[type=range]::-moz-range-track{height:4px!important;border:0!important;border-radius:4px!important;outline:0!important;box-shadow:none!important;background:linear-gradient(90deg,var(--accent) 0 var(--p1,0%),var(--trk,rgba(128,128,128,.35)) var(--p1,0%) 100%)!important}
.u-root input[type=range]::-webkit-slider-thumb{margin-top:-4px!important;width:12px!important;height:12px!important;border:0!important;border-radius:50%!important;background:var(--accent)!important;box-shadow:none!important;transform:none!important;clip-path:none!important;transition:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.u-root input[type=range]::-moz-range-thumb{width:12px!important;height:12px!important;border:0!important;border-radius:50%!important;background:var(--accent)!important;box-shadow:none!important;transform:none!important;clip-path:none!important;transition:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}`;
function mountUltra() {
  if (uWrap) return;
  root.append(h('style', '', ULTRA_CSS));
  uWrap = h('div', 'u-root' + (S.lang === 'ar' ? ' rtl' : ''));
  uWrap.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  uWrap.innerHTML = `
    <div class="u-top">
      <button class="u-btn off" id="uOff" type="button">${tr('ultraOff')}</button>
      <button class="u-btn" id="uLyBtn" type="button">${tr('tLyrics')}</button>
      <div class="u-side" id="uLySide" hidden>
        <button type="button" data-s="left">← ${tr('left')}</button>
        <button type="button" data-s="right">${tr('right')} →</button>
      </div>
    </div>
    <div class="u-lyr" id="uLyr" hidden></div>
    <div class="u-bot">
      <div class="u-title" id="uTitle">${tr('noTrack')}</div>
      <div class="u-art" id="uArt">cloudFM</div>
      <div class="u-row">
        <span class="u-tm" id="uCur">0:00</span>
        <input type="range" id="uSeek" min="0" max="1000" step="1" value="0">
        <span class="u-tm" id="uDur">0:00</span>
      </div>
      <div class="u-ctrls">
        <button class="ib" id="uPrev" type="button"><svg class="i" viewBox="0 0 24 24"><path d="M19 5.5v13L8.5 12z" fill="currentColor"/><path d="M5.5 5.5v13"/></svg></button>
        <button class="u-play" id="uPlay" type="button"><svg viewBox="0 0 24 24" id="uPlayIco">${PLAY}</svg></button>
        <button class="ib" id="uNext" type="button"><svg class="i" viewBox="0 0 24 24"><path d="M5 5.5v13L15.5 12z" fill="currentColor"/><path d="M18.5 5.5v13"/></svg></button>
        <div class="u-vol">
          <button class="ib" id="uMute" type="button"><svg class="i" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg></button>
          <input type="range" id="uVol" min="0" max="100" step="1">
        </div>
      </div>
    </div>`;
  root.insertBefore(uWrap, $('toast'));
  const u$ = id => uWrap.querySelector('#' + id);
  u$('uOff').addEventListener('click', exitUltraPerf);
  u$('uPlay').addEventListener('click', () => (A.playing ? pause() : play()));
  u$('uPrev').addEventListener('click', prevTrack);
  u$('uNext').addEventListener('click', nextTrack);
  u$('uMute').addEventListener('click', () => { toggleMute(); syncUltraVol(); });
  u$('uVol').addEventListener('input', e => { setVol(+e.target.value / 100); paint(e.target, false); });
  enableSliderWheel(u$('uVol'), v => { u$('uVol').value = v; paint(u$('uVol'), false); setVol(v / 100); }, e => (e.shiftKey ? 1 : 5));
  u$('uSeek').addEventListener('pointerdown', () => { uSeekBusy = true; });
  u$('uSeek').addEventListener('input', e => { paint(e.target, false); u$('uCur').textContent = fmtT((+e.target.value / 1000) * dur()); });
  enableSliderWheel(u$('uSeek'), v => { u$('uSeek').value = v; paint(u$('uSeek'), false); const t = (v / 1000) * dur(); u$('uCur').textContent = fmtT(t); seek(t); }, e => (dur() > 0 ? clamp(Math.round(((e.shiftKey ? 2 : 5) / dur()) * 1000), 1, 100) : 15));
  const commitU = () => { if (!uSeekBusy) return; uSeekBusy = false; seek((+u$('uSeek').value / 1000) * dur()); };
  u$('uSeek').addEventListener('change', commitU); window.addEventListener('pointerup', commitU);

  const syncULyUI = () => {
    u$('uLyBtn').classList.toggle('on', !!S.ultraLyrics);
    u$('uLySide').hidden = !S.ultraLyrics; u$('uLyr').hidden = !S.ultraLyrics;
    u$('uLyr').classList.toggle('left', S.ultraLyricsSide === 'left'); u$('uLyr').classList.toggle('right', S.ultraLyricsSide !== 'left');
    u$('uLySide').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.s === S.ultraLyricsSide));
    if (S.ultraLyrics) loadUltraLyrics();
  };
  u$('uLyBtn').addEventListener('click', () => { S.ultraLyrics = !S.ultraLyrics; save(); syncULyUI(); });
  u$('uLySide').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.ultraLyricsSide = b.dataset.s; save(); syncULyUI(); }));

  function syncUltraVol() { const v = Math.round(getVol() * 100); u$('uVol').value = v; paint(u$('uVol'), false); }
  function syncUltraState() {
    const s = snd(), t = s && trOf(s);
    u$('uTitle').textContent = t ? t.show : tr('noTrack');
    u$('uArt').textContent = t ? t.by : 'cloudFM';
    u$('uPlayIco').innerHTML = A.playing ? PAUSE : PLAY;
    syncUltraVol(); syncUltraTick();
    if (S.ultraLyrics) loadUltraLyrics();
  }
  let uLastCur = '', uLastDur = '', uLastSv = -1;
  function syncUltraTick() {
    if (!uWrap) return;
    const p = pos(), d = dur();
    if (!uSeekBusy) {
      const cStr = fmtT(p), dStr = fmtT(d), sv = d > 0 ? Math.round(clamp(p / d, 0, 1) * 1000) : 0;
      if (cStr !== uLastCur) { uLastCur = cStr; u$('uCur').textContent = cStr; }
      if (dStr !== uLastDur) { uLastDur = dStr; u$('uDur').textContent = dStr; }
      if (sv !== uLastSv) { uLastSv = sv; u$('uSeek').value = sv; paint(u$('uSeek'), false); }
    }
    if (S.ultraLyrics && uLyrData && uLyrData.synced) {
      let i = -1;
      for (let k = 0; k < uLyrData.lines.length; k++) if (uLyrData.lines[k].t <= p + 0.12) i = k; else break;
      if (i !== uAct) { uAct = i; uLyrData.els.forEach((el, k) => el.classList.toggle('on', k === i)); if (i >= 0 && uLyrData.els[i]) u$('uLyr').scrollTop = Math.max(0, uLyrData.els[i].offsetTop - u$('uLyr').clientHeight * 0.4); }
    }
  }
  async function loadUltraLyrics() {
    const s = snd(), t = s && trOf(s), boxL = u$('uLyr');
    if (!t) { uLyrId = null; boxL.innerHTML = `<div class="umsg">${tr('lyEmpty')}</div>`; return; }
    if (uLyrId === t.id && uLyrData) { syncUltraTick(); return; }
    uLyrId = t.id; uLyrData = null; uAct = -1;
    boxL.innerHTML = `<div class="umsg">${tr('loading')}</div>`;
    if (!t.lyr) {
      try { const cached = await DB.run('readonly', st => st.get(t.id)); if (cached) { t.lyr = cached.lyr; t.off = cached.off || 0; } } catch (e) {}
      if (!t.lyr) { try { const r = await autoFind(t, null); if (r) useLyrics(t, r); } catch (e) {} }
    }
    if (!ultraOn || uLyrId !== t.id) return;
    if (!t.lyr) { boxL.innerHTML = `<div class="umsg">${tr('lyNotFound')}</div>`; return; }
    const ls = t.lyr.synced ? parseLrc(t.lyr.synced) : [], synced = ls.length > 0;
    const lines = synced ? ls.map(x => ({ t: x.t + (t.off || 0), x: x.x })) : t.lyr.plain.split(/\r?\n/).map(x => ({ t: 0, x }));
    const frag = document.createDocumentFragment();
    const els = lines.map(l => { const e = h(synced ? 'button' : 'div', 'uln' + (synced ? '' : ' plain'), l.x || (synced ? '♪' : '\u00a0')); if (synced) { e.type = 'button'; e.addEventListener('click', () => seek(l.t)); } frag.append(e); return e; });
    boxL.textContent = ''; boxL.append(frag); uLyrData = { synced, lines, els }; syncUltraTick();
  }
  CF.onUltraState = syncUltraState; CF.onUltraTick = syncUltraTick;
  syncULyUI(); syncUltraState();
}
CF.mountUltra = mountUltra;

/* ---------- liaison moteur ---------- */
let titled = null;
function setArtwork(u) {
  const im = $('labImg'), vin = $('vinyl');
  if (!u) { im.removeAttribute('href'); vin.classList.remove('has-art'); return; }
  const probe = new Image();
  probe.onload = () => { if (titled && img(trs.get(titled) || {}, 300) === u) { im.setAttribute('href', u); vin.classList.add('has-art'); } };
  probe.onerror = () => { im.removeAttribute('href'); vin.classList.remove('has-art'); };
  probe.src = u;
}
function setDeckLink(el, url) {
  if (url) { el.href = url; el.dataset.url = url; el.classList.remove('nolink'); }
  else { el.href = '#'; delete el.dataset.url; el.classList.add('nolink'); }
}
function uiTrack() {
  const s = snd(), t = s && trOf(s);
  if (t && titled !== t.id) {
    const prevT = titled != null ? trs.get(titled) : null;
    if (prevT && prevT.peaks) { prevT.peaks = null; prevT.wl = false; }
    titled = t.id;
    stopTitleMarquee();
    $('titleIn').textContent = t.show; $('title').setAttribute('aria-label', t.show);
    $('art').textContent = t.by; $('art').setAttribute('aria-label', t.by);
    setDeckLink($('title'), t.url);
    setDeckLink($('art'), t.artistUrl);
    setArtwork(img(t, 300));
    syncBpm(s, t);
  }
  if (t && !A.len) A.len = A.b = t.dur;
  syncDeckTimeline(); syncDeckVol();
  if (amOpen) syncAmTrack();
  if (ultraOn) { if (CF.onUltraState) CF.onUltraState(); return; }
  cropLoad(); if (S.tab === 'c') loadWave(); if ((S.tab === 'l' && S.open && !settingsOpen) || amOpen) needLyrics(); renderSoon(true); jobPaint(); kick();
}
CF.onTrack = () => { if (A.scr) endScr(); plSend({ t: 'cut' }); shownN = 60; uiTrack(); };
CF.onAutoCut = () => { cropLoad(); lyBounds(); kick(); };
CF.onPlay = uiPlay; CF.onRepeat = uiRepeat; CF.onMode = () => { uiMode(); lyBounds(); renderBpm(); };
CF.onSeek = () => { if (!A.scr && Math.abs(A.el.currentTime - seen) > 0.5) plSend({ t: 'cut' }); syncDeckTimeline(); if (amOpen) { syncAmTimes(); amTick(false); } kick(); if (S.tab === 'l' && !amOpen) lyTick(); if (ultraOn && CF.onUltraTick) CF.onUltraTick(); };
CF.onTime = () => { if (S.open && !ultraOn && !amOpen) syncDeckTimeline(); if (amOpen) syncAmTimes(); };
CF.onVol = v => { if (!dVolDrag) syncDeckVol(v); if (amOpen) syncAmVol(v); if (ultraOn && CF.onUltraState) CF.onUltraState(); };
CF.onReady = () => { if (S.open && !ultraOn) { plReady(); syncMeters(); } eqSync(); };
CF.onReadyX = () => { uiTrack(); uiRepeat(); }; CF.onJob = () => { if (S.open && S.tab === 'f') jobPaint(); };
CF.onQueue = () => renderSoon(false); CF.onNav = () => { if (S.open && S.tab === 'f') jobPaint(); };
onGr = v => { if (S.open && !amOpen && S.tab === 'r' && !settingsOpen && effGR()) grIn(v); };
CF.onRemoteSync = k => {
  if (k === 'all') { Object.values(knobEls).forEach(f => f()); Object.values(sliderEls).forEach(f => f()); uiDeep(); uiMode(); rPreUI(); renderBpm(); }
  else if (k === 'deep') { uiDeep(); rPreUI(); }
  else { if (knobEls[k]) knobEls[k](); if (sliderEls[k]) sliderEls[k](); rPreUI(); if (k === 'speed') renderBpm(); }
};
/* Persona 5 : titres en lettres découpées (cfLetters, partagé avec le popup) */
cfPas(root);
const p5Letters = cfLetters(root, '.tabs button, .set-cat > span, .set-hd h3, .sub h3, .lytop h3, .eqh2 h3, .crh h3, .mh h3, .sh h3, .lo-mhd h2, .ex-hd h2, .eqbox .bar h2 > span, #shTxt, .brand .word');
CF.onTheme = th => {
  p5Letters(th === 'persona5');
  setThemeCls(host, th);
  setThemeCls(box, th);
  setThemeCls($('eqm'), th);
  setThemeCls($('exm'), th);
  setThemeCls($('loMod'), th);
  setThemeCls($('loMenu'), th);
  setThemeCls($('starBubble'), th);
  setThemeCls(uWrap, th);
  SF.forEach(s => { s.k = null; });
  requestAnimationFrame(() => { syncAllLgInd(false); if (starOpen) positionStarBubble(); });
  if (S.open) { eqDraw(); drawCrop(); kick(); }
};
CF.onScQueue = hidden => {
  box.classList.toggle('sc-q-hide', !!hidden);
  if (hidden) { closeLoMenu(); hideStarBubble(false); }
  else if (S.open) maybeScheduleStarBubble();
};
CF.onTheme(curTheme);
uiDeep(); uiMode(); uiRepeat(); syncPrefsUI(); applyLang(); cropUI(); lyMsg(tr('tLyrics'), tr('lyEmpty'));
box.addEventListener('click', () => recordActiveUse(), true);
CF.show = v => {
  box.classList.toggle('shut', !v);
  box.classList.toggle('sc-q-hide', !!(v && isScQueueBlocking()));
  if (v) { applyPanelGeom(); syncTheme(true); plReady(); plRec(); uiTrack(); syncPrefsUI(); applyLang(); if (!settingsOpen) setTab(S.tab); else syncMeters(); uiPlay(); uiRepeat(); maybeScheduleStarBubble(); }
  else { closeAmFs(); closeLoMenu(); closeLoMod(); hideStarBubble(false); stopTitleMarquee(); if (A.scr) endScr(); syncMeters(); plRec(); if (raf) cancelAnimationFrame(raf); clearTimeout(tmr); raf = tmr = 0; spinStop(); $('eqm').classList.remove('open'); if ($('exm')) $('exm').classList.remove('open'); }
};
}
