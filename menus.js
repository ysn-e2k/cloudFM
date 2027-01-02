/* ---------- Menus ••• de SoundCloud : « Trouver une alternative » et « Marquer comme Non-IA » ----------
   Le menu connaît son titre exact (contentView.model) : on n'a rien à deviner, et rien n'expire tant qu'il est ouvert. */
const MENU = { Drop: null, Dialog: null, cur: null };
const menuOpen = () => !!(MENU.cur && MENU.cur.isOpened && !MENU.cur.disposed);
const MI_AI = '<path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M8 1.8 3 3.9v3.8c0 3.2 2.1 5.4 5 6.5 2.9-1.1 5-3.3 5-6.5V3.9L8 1.8ZM5.8 8l1.6 1.6 3-3.2"/>';
/* @@GO_START@@ */
const MI_ALT = '<path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M2.7 5h10.6M10 1.7 13.3 5 10 8.3M13.3 11H2.7M6 7.7 2.7 11 6 14.3"/>';
const MI_DL = '<path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M8 2.2v7.6M4.9 6.9 8 10l3.1-3.1M2.8 11.4v2.4h10.4v-2.4"/>';
const MI_REAL = '<path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M9.2 2.6h4.2v4.2M13.2 2.8 7.4 8.6M11.6 9.4v3.8H2.8V4.4h3.8"/>';
/* titre GO+ remplacé par un titre gratuit de SoundCloud : adresse du titre que l'on entend vraiment */
const realUrl = id => { const g = goGood.get(String(id)); return (g && g.kind === 'sc' && g.raw && g.raw.permalink_url) || ''; };
/* @@GO_END@@ */
function hookMenus() {
  if (MENU.Drop || !X.R) return;
  for (const id in X.R.c) {
    let e; try { e = X.R.c[id].exports; } catch (x) { continue; }
    for (const v of [e, e && e.default]) {
      const P = typeof v === 'function' && v.prototype;
      if (!P || typeof P.className !== 'string' || typeof P.onOverlayOpen !== 'function') continue;
      if (P.className === 'dropdownMenu') MENU.Drop = v;
      else if (/^dialog(\s|$)/.test(P.className)) MENU.Dialog = v;
    }
  }
  if (!MENU.Drop) return;
  const P = MENU.Drop.prototype, open0 = P.open, other0 = P.onOverlayOpen;
  P.open = function () {
    const r = open0.apply(this, arguments);
    if (this.isOpened) { MENU.cur = this; try { fillMenu(this); } catch (e) { console.warn('[cloudFM] menu', e); } }
    return r;
  };
  /* Un nom d'artiste survolé en quittant le menu ouvrait sa fiche, et SoundCloud fermait alors le menu. */
  P.onOverlayOpen = function (o) {
    if (MENU.Dialog && o instanceof MENU.Dialog) return;
    return other0.apply(this, arguments);
  };
  if (MENU.Dialog) {
    const D = MENU.Dialog.prototype, can0 = D.canBeOpened;
    D.canBeOpened = function () { return menuOpen() ? false : can0.apply(this, arguments); };
  }
}
function menuSound(ov) {
  const v = typeof ov.getContentView === 'function' ? ov.getContentView() : null, m = v && v.model;
  const s = m && m.resource_type === 'queue-item' ? m.sound : m;
  return s && s.resource_type === 'sound' && idOf(s) != null ? s : null;
}
function menuItem(ref, cls, icon, label, run) {
  const b = ref.cloneNode(true);
  b.className = [...ref.classList].filter(c => /^(?:sc-button|sc-button-(?:small|medium|large|primary|secondary|tertiary)|moreActions__button)$/.test(c)).join(' ') + ' ' + cls;
  for (const a of [...b.attributes]) if (/^(?:id|aria-(?!label$)|data-)/.test(a.name)) b.removeAttribute(a.name);
  b.disabled = false;
  b.innerHTML = `<div><svg viewBox="0 0 16 16" aria-hidden="true">${icon}</svg></div><span class="sc-button-label"></span>`;
  b.lastChild.textContent = b.title = label;
  b.setAttribute('aria-label', label);
  b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); run(); });
  return b;
}
function toggleNotAi(id, a) {
  a = a || {}; const next = !isAiPersonalAllowed(id), cur = String(A.id) === String(id);
  setAiNotAiLabel(id, next, { title: a.title || '', artist: (a.publisher_metadata && a.publisher_metadata.artist) || (a.user && a.user.username) || '' });
  toast(next ? tr('notAiSaved') : tr('notAiRemoved'), 2600);
  if (next && cur && !A.playing) play();
  else if (!next && cur && S.aiSkip) startAiCheck(snd(), A.id);
}
function fillMenu(ov) {
  const box = ov.el || (ov.$el && ov.$el[0]), s = menuSound(ov);
  if (!box || !s) return;
  const add = () => {
    const grp = box.querySelector('.moreActions__group') || box.querySelector('.moreActions');
    const ref = grp && grp.querySelector('button.moreActions__button:not(.cf-mi)');
    if (!ref || grp.querySelector('.cf-mi')) return;
    const id = idOf(s), done = f => () => { ov.close(true); f(); }, list = [];
    /* @@GO_START@@ */
    if (goSnip(s)) {
      list.push(menuItem(ref, 'cf-mi', MI_ALT, altLabel(id, true), done(() => findAlternativeExternal(Object.assign({}, s.attributes, { id })))));
      const real = realUrl(id); if (real) list.push(menuItem(ref, 'cf-mi', MI_REAL, tr('realTrk'), done(() => navigateSc(real))));
    }
    /* @@GO_END@@ */
    if (S.aiSkip) list.push(menuItem(ref, 'cf-mi', MI_AI, isAiPersonalAllowed(id) ? tr('notAiMarked') : tr('notAiLbl'), done(() => toggleNotAi(id, s.attributes))));
    /* @@GO_START@@ */if (dlOn() && !goPaid(s) && !grp.querySelector('.sc-button-download')) list.push(menuItem(ref, 'cf-mi', MI_DL, tr('dlGet'), done(() => dlTrack(Object.assign({}, s.attributes, { id })))));/* @@GO_END@@ */
    if (!list.length) return;
    grp.append(...list);
    ov.position();
  };
  add();
  const obs = new MutationObserver(() => { if (ov.isOpened) add(); });
  obs.observe(box, { childList: true, subtree: true });
  ov.once('overlay:closed', () => { obs.disconnect(); for (const b of box.querySelectorAll('.cf-mi')) b.remove(); if (MENU.cur === ov) MENU.cur = null; });
}

/* ---------- Nouvelle page de titre (cadre /n/…) : mêmes options dans son menu •••, clonées sur ses propres lignes ---------- */
const frDocs = new WeakSet();
function hookFrames() {
  for (const f of document.querySelectorAll('iframe[src*="/n/"]')) {
    let d = null; try { d = f.contentDocument; } catch (e) {}
    if (!f.__cfLoad) { f.__cfLoad = true; f.addEventListener('load', hookFrames); }
    if (!d || !d.body || frDocs.has(d) || !d.location || !/^\/n\//.test(d.location.pathname)) continue;
    frDocs.add(d);
    /* @@GO_START@@ */dlWatch(d);/* @@GO_END@@ */
    /* un menu ouvert est ajouté directement dans <body> : inutile de surveiller le reste */
    new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) try { fillFrameMenu(d, n); } catch (e) { console.warn('[cloudFM] menu', e); } }).observe(d.body, { childList: true });
  }
}
/* le composant du menu connaît son titre : on remonte jusqu'à lui */
function frameMenuTrack(el) {
  const k = Object.keys(el).find(n => n.startsWith('__reactFiber$'));
  for (let f = k && el[k], n = 0; f && n < 80; f = f.return, n++) {
    const p = f.memoizedProps;
    if (p && p.track && p.button && /^soundcloud:tracks:\d+$/.test(p.track.urn || '')) return p.track;
  }
  return null;
}
function frameTrackRaw(t) {
  const u = t.user || {}, art = typeof t.artist === 'string' ? t.artist : (t.artist && t.artist.name) || '';
  return {
    id: +t.urn.split(':').pop(), urn: t.urn, title: t.title || '', full_duration: t.fullDuration || 0, duration: t.fullDuration || 0,
    permalink_url: t.permalinkUrl || '', artwork_url: t.artworkUrl || null, policy: (t.authorization && t.authorization.policy) || '',
    publisher_metadata: art ? { artist: art } : {}, user: { id: +String(u.urn || '').split(':').pop() || 0, username: u.username || '', permalink: u.permalink || '' },
  };
}
/* @@GO_START@@ */
/* Go- allumé, frame.js a changé l'étiquette GO+ de la page : les extraits (« snipped »), eux, la trahissent encore */
const frameSound = id => { try { return X.Sound.instances.find(x => String(idOf(x)) === String(id) && x.get('policy')); } catch (e) { return null; } };
const frameSnip = t => {
  const id = +t.urn.split(':').pop(), own = frameSound(id), pol = (t.authorization && t.authorization.policy) || '', tc = t.transcodings; if (own && goLock(own)) return goSnip(own);
  return pol === 'BLOCK' || (Array.isArray(tc) && !tc.length) || (!goPlus() && (pol === 'SNIP' || !!(tc && tc.length && tc.every(x => x && x.snipped)) || goHasAlt(id)));
};
/* @@GO_END@@ */
function fillFrameMenu(d, pop) {
  const rows = [...pop.querySelectorAll('.MuiMenuItem-root')]; if (!rows.length || pop.querySelector('.cf-mi')) return;
  const last = rows[rows.length - 1], t = frameMenuTrack(last); if (!t) return;
  const ref = rows.find(r => !r.classList.contains('Mui-disabled') && r.querySelector('.MuiListItemIcon-root > svg') && r.querySelector('.MuiListItemText-primary')); if (!ref) return;
  const raw = frameTrackRaw(t), id = raw.id;
  const item = (icon, label, run) => {
    const b = ref.cloneNode(true); b.classList.remove('Mui-focusVisible', 'Mui-selected'); b.classList.add('cf-mi');
    for (const a of ['href', 'target', 'rel', 'id', 'autofocus', 'aria-disabled']) b.removeAttribute(a);
    b.tabIndex = -1; b.setAttribute('aria-label', label);
    for (const x of b.querySelectorAll('.MuiTouchRipple-root')) x.remove();
    b.querySelector('.MuiListItemIcon-root').innerHTML = `<svg width="24" height="24" viewBox="0 0 16 16" aria-hidden="true">${icon.replace('stroke-width="1.5"', 'stroke-width="1"')}</svg>`;
    b.querySelector('.MuiListItemText-primary').textContent = label;
    const go = e => { e.preventDefault(); e.stopPropagation(); const bk = pop.querySelector('.MuiBackdrop-root'); if (bk) bk.click(); run(); };
    b.addEventListener('click', go);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') go(e); });
    return b;
  };
  const list = [];
  /* @@GO_START@@ */
  const snip = frameSnip(t);
  if (snip) {
    list.push(item(MI_ALT, altLabel(id, true), async () => { let full = null; try { full = (await api('tracks', { ids: String(id) }, 1))[0]; } catch (e) {} findAlternativeExternal(full || Object.assign(raw, { policy: goPlus() ? 'BLOCK' : 'SNIP' })); }));
    const real = realUrl(id); if (real) list.push(item(MI_REAL, tr('realTrk'), () => navigateSc(real)));
  }
  /* @@GO_END@@ */
  if (S.aiSkip) list.push(item(MI_AI, isAiPersonalAllowed(id) ? tr('notAiMarked') : tr('notAiLbl'), () => toggleNotAi(id, raw)));
  /* @@GO_START@@ */if (dlOn() && !snip && !goPaid(frameSound(id) || raw)) list.push(item(MI_DL, tr('dlGet'), () => dlTrack(raw)));/* @@GO_END@@ */
  if (!list.length) return;
  last.after(...list);
  /* deux lignes de plus : le menu ne doit pas dépasser en bas */
  const paper = last.closest('.MuiPaper-root'), w = d.defaultView;
  const fit = () => { if (!paper || !paper.isConnected || !paper.style.top) return; const max = w.innerHeight - 16 - paper.offsetHeight; if (parseFloat(paper.style.top) > max) paper.style.top = Math.max(16, max) + 'px'; };
  fit(); w.requestAnimationFrame(fit);
}
