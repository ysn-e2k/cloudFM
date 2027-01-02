/* ---------- Pages : recherche chez les autres, et tous mes likes d'un coup ----------
   Les listes affichées sont celles de SoundCloud (même classe de vue, mêmes lignes, mêmes menus, même file
   de lecture) : on leur donne seulement notre propre collection, déjà remplie. */
const PG = { s: null, box: null, mine: null, tmr: 0, rt: 0, rtT: 0, typed: null, fw: 0 };
const PG_FIND = new Set(['user', 'userTracks', 'userAlbums']);
const pgNorm = t => String(t || '').normalize('NFKD').replace(/[\u0300-\u036f\u200b-\u200f\u2060\ufeff'\u2018\u2019`\u00b4]/g, '').toLowerCase();
const pgHays = new WeakMap();
function pgHay(m) {
  let t = pgHays.get(m);
  if (t == null) {
    let a = m.get('track') || m.get('playlist') || m.attributes || {};
    if (!a.title && a.id != null) { const v = X.Sound.instances.get(a.id); a = LK.rawMap.get(a.id) || (v && v.attributes) || a; }
    const u = a.user || {}, p = a.publisher_metadata || {};
    t = pgNorm([a.title, u.username, u.full_name, u.permalink, p.artist, p.album_title, a.genre, a.tag_list].filter(Boolean).join(' '));
    if (a.title) pgHays.set(m, t);
  }
  return t;
}
const pgWords = q => pgNorm(q).split(/\s+/).filter(Boolean);
const pgFits = (m, words) => { const t = pgHay(m); return words.every(w => t.includes(w)); };

/* la liste principale de la page, trouvée dans l'arbre des vues de SoundCloud */
function pgNative() {
  const L = X.router && X.router.currentLayout;
  if (!L || !L.views) return null;
  const q = Object.values(L.views), seen = new Set();
  for (let i = 0; i < q.length && i < 600; i++) {
    const v = q[i];
    if (!v || seen.has(v) || v.disposed || !v.el || v.cfOwn) continue;
    seen.add(v);
    if (typeof v.addPage === 'function' && v.collection && v._parentView && v._listElement && v.el.matches('.soundList, .badgeList')) return v.el.closest('.l-sidebar-right') ? null : v;
    if (Array.isArray(v.subviews)) q.push(...v.subviews);
  }
  return null;
}
function pgCol(s, full) {
  const c = s.C.getNewInstance(null, Object.assign({}, s.opts, { offset: 0 }));
  c.lastFetchTime = Date.now();
  c.indexOfEquivalentModel = () => -1; // SoundCloud recompare toute la liste à chaque ajout ; ici les doublons sont déjà écartés
  c.fetch = () => {
    const d = X.$.Deferred();
    if (s.done) { c.setToFullyPopulated(); d.resolve({}); } else s.wait.push(() => d.resolve({}));
    return d.promise();
  };
  if (s.done && full !== false) c.setToFullyPopulated();
  return c;
}
const pgFlush = s => { for (const f of s.wait.splice(0)) try { f(); } catch (e) {} };

/* --- liste fenêtrée : seules les lignes proches de l'écran existent, le reste est un espace réservé ---
   La vue reste la même quand le filtre change : on échange son contenu, et les lignes déjà prêtes resservent. */
const pgIdle = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 60));
const pgWindow = P => ({
  addPage() { return X.$.Deferred().resolve(); },
  addThrobber() {}, checkScrollPosition() {},
  onAdd() { this.cfAsk(true); }, onRemove() { this.cfAsk(true); },
  onCollectionReset() { if (!this.disposed) this.rerender(); },
  teardown() {
    P.teardown.call(this);
    const c = this.cf; this.cf = null;
    if (c) { cancelAnimationFrame(c.raf); window.removeEventListener('scroll', c.on); window.removeEventListener('resize', c.size); }
  },
  syncItems() {
    if (this.cf) { this.cfAsk(true); return; }
    const c = this.cf = { map: new Map(), a: 0, b: 0, per: 0, est: 0, one: false, H: new Map(), raf: 0, trim: false, wait: false, dirty: true, on: () => this.cfAsk(), size: () => { c.per = 0; c.H.clear(); this.cfAsk(true); } };
    this.cfEmpty = this.useEmptyTemplate();
    window.addEventListener('scroll', c.on, { passive: true });
    window.addEventListener('resize', c.size, { passive: true });
    const ul = this.getListElement()[0]; if (ul) ul.style.overflowAnchor = 'none';
    this.cfAsk(true);
  },
  cfSwap(col) {
    const old = this.collection, c = this.cf;
    if (col !== old) {
      this.removeDataSource(old); this.collection = col; col.hold(); this.addDataSource(col);
      try {
        const was = this._initialSourceReader;
        if (was && X.pm.setInitialSource) { X.pm.unsetInitialSource(was); this._initialSourceReader = X.pm.setInitialSource(col, this.options.playQueuePriority || 0, { layoutInfo: X.router.getLayoutInfo(), restoreUrl: this.getRestoreUrl(), sourceInfo: {} }) || null; }
      } catch (e) {}
    }
    if (!c || this.useEmptyTemplate() !== this.cfEmpty) { this.rerender(); return; }
    c.H.clear(); c.a = c.b = 0; c.dirty = true;
    cancelAnimationFrame(c.raf); c.raf = 0; this.cfDraw();
  },
  cfAsk(dirty) {
    const c = this.cf; if (!c) return;
    if (dirty) c.dirty = true;
    if (!c.raf) c.raf = requestAnimationFrame(() => { c.raf = 0; if (this.cf === c && !this.disposed) this.cfDraw(); });
  },
  cfItem(m) {
    const c = this.cf; let it = c.map.get(m);
    if (it) return it;
    it = { v: null, li: null };
    try { it.v = this.addListItemSubview(m); it.v.render(); it.li = this.createSubviewWrapper(it.v).append(it.v.el)[0]; } catch (e) { if (!it.li) { it.li = document.createElement(this.itemTagName || 'li'); it.li.className = this.itemClassName || ''; } }
    c.map.set(m, it);
    return it;
  },
  /* prépare les vues d'une ligne ; faux quand le temps de l'image est écoulé */
  cfRow(r, end) {
    const c = this.cf, ms = this.collection.models, e = Math.min(ms.length, (r + 1) * c.per);
    for (let i = r * c.per; i < e; i++) if (!c.map.has(ms[i])) { if (performance.now() > end) return false; this.cfItem(ms[i]); }
    return true;
  },
  cfFit(ul, from, to) {
    const c = this.cf, want = this.collection.models.slice(from, to), keep = new Set(want);
    let out = 0;
    for (const [m, it] of c.map) if (!keep.has(m)) { out++; if (it.li.parentNode) it.li.remove(); }
    let ref = ul.firstElementChild;
    for (const m of want) { const li = this.cfItem(m).li; if (li === ref) ref = ref.nextElementSibling; else ul.insertBefore(li, ref); }
    if (out > 48 && !c.trim) { c.trim = true; pgIdle(d => this.cfTrim(c, d)); }
  },
  /* les lignes sorties de l'écran sont gardées un moment, puis libérées quand le navigateur n'a rien à faire */
  cfTrim(c, d) {
    c.trim = false; if (this.cf !== c || this.disposed) return;
    let out = 0; const t0 = performance.now(); for (const it of c.map.values()) if (!it.li.parentNode) out++;
    for (const [m, it] of c.map) {
      if (out <= 32) return;
      if (it.li.parentNode) continue;
      if (performance.now() - t0 > (d && d.timeRemaining ? Math.max(2, Math.min(8, d.timeRemaining())) : 4)) { c.trim = true; pgIdle(e => this.cfTrim(c, e)); return; }
      c.map.delete(m); out--;
      if (it.v) { this.removeSubview(it.v); if (typeof it.v.scheduleDisposal === 'function') it.v.scheduleDisposal(); else it.v._dispose(); }
    }
  },
  cfDraw() {
    const c = this.cf, ul = this.getListElement()[0], n = this.collection.length, t0 = performance.now();
    if (!ul || !ul.isConnected) return;
    const lis = () => ul.children, vh = window.innerHeight, wait = !n && !this.collection.isFullyPopulated();
    if (wait !== c.wait) { c.wait = wait; try { (wait ? P.addThrobber : P.removeThrobber).call(this); } catch (e) {} }
    if (!n) { this.cfFit(ul, 0, 0); ul.style.padding = '0'; c.a = c.b = 0; return; }
    if (c.one && n > c.n1) { c.per = 0; c.H.clear(); }
    if (!c.per) {
      const k = Math.min(n, 12);
      ul.style.padding = '0'; this.cfFit(ul, 0, k);
      const r = [...lis()].map(li => li.getBoundingClientRect());
      if (!r[0].height) return;
      const cs = getComputedStyle(lis()[0]), px = p => parseFloat(cs[p]) || 0;
      const per = r.findIndex(x => x.top > r[0].top + 4);
      if (per > 0) { const q = Math.floor((k - 1) / per); c.per = per; c.est = (r[q * per].top - r[0].top) / q; c.one = false; }
      else {
        /* tout tient sur une ligne : le nombre par ligne se déduit de la largeur */
        const step = r.length > 1 ? r[1].left - r[0].left : r[0].width + px('marginLeft') + px('marginRight');
        c.per = Math.max(r.length, Math.floor((ul.clientWidth + 1) / Math.max(step, 1)), 1); c.est = r[0].height + px('marginTop') + px('marginBottom'); c.one = true; c.n1 = n;
      }
      c.a = 0; c.b = Math.floor(k / c.per); c.dirty = true;
    }
    const per = c.per, R = Math.ceil(n / per), hOf = r => c.H.get(r) || c.est;
    const sum = (a, b) => { let y = 0; for (let r = a; r < b; r++) y += hOf(r); return y; };
    const top = ul.getBoundingClientRect().top, y0 = -top - vh * 0.8, y1 = -top + vh * 1.8;
    let w0 = 0, y = 0, v0;
    while (w0 < R - 1 && y + hOf(w0) < y0) y += hOf(w0++);
    let w1 = w0; v0 = w0;
    while (w1 < R && y < y1) { y += hOf(w1); if (y <= -top) v0 = Math.min(R - 1, w1 + 1); w1++; }
    if (!c.dirty && c.a === w0 && c.b === w1) return;
    if (c.b <= w0 || c.a >= w1) c.a = c.b = Math.max(w0, Math.min(v0, w1 - 1));
    c.a = Math.max(c.a, w0); c.b = Math.min(Math.max(c.b, c.a), w1);
    /* repère : la première ligne visible ne doit pas bouger d'un pixel */
    let mark = null, was = 0;
    if (c.a || top < 0) for (const li of lis()) { const q = li.getBoundingClientRect(); if (q.bottom > 0) { mark = li; was = q.top; break; } }
    const pad = () => { ul.style.paddingTop = sum(0, c.a) + 'px'; ul.style.paddingBottom = sum(c.b, R) + 'px'; }, v1 = v0 + Math.ceil(vh / c.est);
    while (c.a > w0 || c.b < w1) {
      const down = c.b < w1 && (c.b <= v1 || c.a === w0), r = down ? c.b : c.a - 1;
      if (!this.cfRow(r, t0 + (r >= v0 - 1 && r <= v1 ? 11 : 3.5))) break; // à l'écran : au plus vite ; hors écran : sans gêner le défilement
      if (down) c.b++; else c.a--;
    }
    this.cfFit(ul, c.a * per, Math.min(n, c.b * per));
    pad();
    const k = lis(), tops = []; let fix = false;
    for (let r = c.a; r < c.b; r++) { const p = k[(r - c.a) * per]; tops.push(p ? p.getBoundingClientRect().top : NaN); }
    for (let r = c.a; r < c.b - 1; r++) { const d = tops[r + 1 - c.a] - tops[r - c.a]; if (d > 8 && Math.abs(d - hOf(r)) > 0.5) { c.H.set(r, d); fix = true; } }
    if (fix) pad();
    if (mark && mark.isConnected) { const d = mark.getBoundingClientRect().top - was; if (Math.abs(d) > 0.5) window.scrollBy(0, d); }
    c.dirty = false;
    if (c.a > w0 || c.b < w1) this.cfAsk(true);
  },
});

/* --- remplace la liste de la page par la nôtre, puis la rend --- */
const pgNope = () => {};
function pgPark(nat) {
  nat.el.style.display = 'none'; nat.addPage = () => X.$.Deferred().resolve();
  nat.onAdd = nat.onRemove = nat.onCollectionReset = pgNope; // la liste d'origine est cachée : inutile qu'elle travaille
  const f = nat._parentView && nat._parentView.filteredLikes; if (f && typeof f.setUserInput === 'function') f.setUserInput = pgNope;
}
function pgKill(v) { if (!v || v.disposed) return; if (v._parentView) v._parentView.removeSubview(v); v._dispose(); }
function pgMount(s, col) {
  const nat = s.nat, par = nat._parentView, V = nat.constructor, P = V.prototype;
  const C = V.extend(Object.assign({
    cfOwn: true,
    setup(o) { P.setup.call(this, o); const c = this.collection; this.collection = col; col.hold(); if (c) c.release(); },
    getEmptyTemplate() { return () => `<p class="cf-none">${tr('findNone').replace(/[<&]/g, '')}</p>`; },
  }, pgWindow(P)));
  const v = new C(Object.assign({}, nat.constructorArguments, { showReadMore: false, showPlaceholders: false }));
  v.el.style.minHeight = nat.el.offsetHeight + 'px'; // la page ne doit pas sauter
  par.addSubview(v); nat.el.after(v.el);
  pgPark(nat);
  s.view = v;
  v.render();
  if (v.cf) { cancelAnimationFrame(v.cf.raf); v.cf.raf = 0; v.cfDraw(); }
  v.el.style.minHeight = '';
}
function pgRender(s) {
  const words = pgWords(s.q);
  s.shown = s.q; s.words = words; s.tok++; s.scan = 0;
  if (!words.length && !s.mine) { if (s.view) { pgKill(s.view); s.view = s.col = null; pgUnpark(s.nat); } return; }
  const col = words.length ? pgCol(s, false) : s.all();
  if (words.length) pgScan(s, col, 9, 60);
  s.col = col;
  if (s.view && !s.view.disposed) s.view.cfSwap(col); else pgMount(s, col);
  if (words.length) { col.release(); pgFill(s); }
}
/* ajoute les titres qui correspondent, sans jamais bloquer la page : vrai quand tout ce qui est chargé a été vu */
function pgScan(s, col, ms, max) {
  const all = s.all().models, t0 = performance.now(), out = [];
  while (s.scan < all.length && out.length < max) { const m = all[s.scan++]; if (pgFits(m, s.words)) out.push(m); if (!(s.scan & 31) && performance.now() - t0 > ms) break; }
  if (out.length) col.add(out, { silent: true });
  return s.scan >= all.length;
}
function pgFill(s) {
  const tok = s.tok, col = s.col;
  const step = () => {
    if (PG.s !== s || s.tok !== tok || !s.view || s.view.disposed) return;
    const n = col.length, end = pgScan(s, col, 5, 60);
    if (end && s.done) { col.setToFullyPopulated(); if (!col.length) { s.view.rerender(); return; } }
    if (col.length !== n || end) s.view.cfAsk(true);
    if (!end) pgSoon(step);
  };
  step();
}
/* laisse passer une image et les frappes entre deux tranches de travail */
const pgCh = new MessageChannel(), pgQ = []; pgCh.port1.onmessage = () => { const f = pgQ.shift(); if (f) f(); };
const pgSoon = f => { pgQ.push(f); pgCh.port2.postMessage(0); };
function pgUnpark(nat) {
  if (nat.disposed) return;
  for (const k of ['addPage', 'onAdd', 'onRemove', 'onCollectionReset']) delete nat[k];
  const f = nat._parentView && nat._parentView.filteredLikes; if (f && f.setUserInput === pgNope) delete f.setUserInput;
  nat.el.style.display = '';
  nat.checkScrollPosition({ forceCheck: true });
}
/* de nouveaux titres viennent d'arriver dans la liste complète */
function pgGrow(s) {
  if (s.view && !s.view.disposed) {
    if (s.words.length) pgFill(s);
    else { if (s.done) { s.col.setToFullyPopulated(); if (!s.col.length) s.view.rerender(); } if (s.view.cf) s.view.cfAsk(true); }
  }
  pgFlush(s);
}
function pgOpen(nat, key) {
  const raw = nat.collection.sources && nat.collection.sources[0] ? nat.collection.sources[0] : nat.collection;
  return PG.s = { key, nat, C: raw.constructor, opts: Object.assign({}, raw.options, { limit: 200 }), wait: [], q: '', shown: '', words: [], tok: 0, scan: 0, view: null, col: null, done: false, mine: false, list: null, all() { return this.list; } };
}
function pgClose() {
  const s = PG.s; PG.s = null;
  if (!s) return;
  const live = s.view && !s.view.disposed;
  pgKill(s.view);
  if (live) pgUnpark(s.nat);
  if (s.list) s.list.release();
  s.done = true; pgFlush(s);
}

/* --- recherche : la liste entière du profil est lue une fois, puis filtrée ici --- */
async function pgLoad(s) {
  if (s.list) return;
  const all = s.list = pgCol(s);
  let u = all.url(), guard = 0; const seen = new Set();
  const once = x => { const t = (x && (x.track || x.playlist)) || x, k = t && t.id != null ? (x.playlist ? 'p' : '') + t.id : ''; return !!k && !seen.has(k) && !!seen.add(k); };
  try {
    while (u && guard++ < 120 && PG.s === s) {
      const r = await api(u, undefined, 2);
      if (PG.s !== s) return;
      if (r && Array.isArray(r.collection)) all.add(Object.assign({}, r, { collection: r.collection.filter(once) }), { parse: true, silent: true });
      u = r && r.next_href;
      if (u) pgGrow(s);
    }
  } catch (e) { console.warn('[cloudFM] recherche', e); }
  if (PG.s !== s) return;
  s.done = true; all.setToFullyPopulated(); pgGrow(s);
}
function pgSearch(now) {
  clearTimeout(PG.tmr);
  PG.tmr = setTimeout(() => {
    const src = source(), q = PG.box ? PG.inp.value : '';
    if (!src || !PG_FIND.has(src.kind) || !X.ok) return;
    let s = PG.s;
    if (!s) { const nat = pgNative(); if (!nat) return; s = pgOpen(nat, src.key); }
    s.q = q; pgLoad(s);
    if (pgWords(q).join(' ') !== pgWords(s.shown).join(' ')) pgRender(s);
  }, now ? 0 : 60);
}
/* même champ que le filtre de la page des likes : mêmes balises, même croix, même mot */
const PG_X = '<div><svg class="textfield__clear" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6.94 8l-4.47 4.47 1.06 1.06L8 9.06l4.47 4.47 1.06-1.06L9.06 8l4.47-4.47-1.06-1.06L8 6.94 3.53 2.47 2.47 3.53 6.94 8z" fill="currentColor"></path></svg></div>';
const scText = (k, alt) => { try { const t = X.lingua && X.lingua.t(k), v = t && (typeof t === 'string' ? t : t.string || String(t)); return v && v !== '[object Object]' ? v : alt; } catch (e) { return alt; } };
function pgBox() {
  const f = PG.box = h('form', 'cf-find textfield'), w = h('div', 'textfield__inputWrapper'), i = PG.inp = h('input', 'textfield__input sc-input sc-input-medium'), b = h('div', 'textfield__clearContainer');
  i.type = 'text'; i.autocomplete = 'off'; i.spellcheck = false; i.placeholder = ' '; b.innerHTML = PG_X; b.setAttribute('role', 'button');
  const clear = () => { i.value = ''; pgSearch(true); };
  f.addEventListener('submit', e => { e.preventDefault(); pgSearch(true); });
  i.addEventListener('input', () => pgSearch());
  i.addEventListener('focus', () => { f.foc = true; if (!PG.s) pgSearch(true); });
  i.addEventListener('blur', () => { if (f.isConnected) f.foc = false; });
  i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { if (i.value) clear(); else i.blur(); } });
  b.addEventListener('mousedown', e => e.preventDefault());
  b.addEventListener('click', () => { clear(); i.focus(); });
  w.append(i, b); f.append(w);
  return f;
}

/* --- le champ « Filtre » de mes likes : lu directement, et jamais perdu si SoundCloud redessine l'en-tête en chargeant --- */
const PG_FLD = '.collectionSection__filterText .textfield__input, .collectionSection__top .textfield__input';
const pgSetVal = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
document.addEventListener('input', e => {
  const el = e.target; if (!el || !el.matches || !el.matches(PG_FLD)) return;
  const s = PG.s, v = el.value;
  PG.typed = { path: location.pathname, v, el, at: performance.now(), pos: el.selectionStart };
  if (s && s.mine) { s.q = v; if (s.view && pgWords(v).join(' ') !== pgWords(s.shown).join(' ')) pgRender(s); }
  if (!PG.fw) PG.fw = requestAnimationFrame(pgKeep);
}, true);
function pgKeep() {
  PG.fw = 0;
  const t = PG.typed; if (!t || location.pathname !== t.path || performance.now() - t.at > 9000) return;
  if (t.el.isConnected) { t.foc = document.activeElement === t.el; t.pos = t.el.selectionStart; }
  else {
    const el = document.querySelector(PG_FLD);
    if (el) {
      t.el = el;
      if (el.value !== t.v) { pgSetVal.call(el, t.v); el.dispatchEvent(new Event('input', { bubbles: true })); }
      if (t.foc !== false) { el.focus({ preventScroll: true }); try { el.setSelectionRange(t.pos, t.pos); } catch (e) {} }
      paintSoon();
    }
  }
  if (!PG.fw) PG.fw = requestAnimationFrame(pgKeep);
}

/* --- mes likes : le cache local remplit la liste d'un coup, puis se met à jour en arrière-plan --- */
const pgId = m => { const t = m.get('track'); return t ? t.id : null; };
async function pgFeed(s) {
  const M = PG.mine; if (!M || M.busy) return;
  M.busy = true;
  try {
    while (PG.mine === M && LK.uid === M.uid) {
      const t0 = performance.now(), from = M.at;
      if (LK.order !== M.order || LK.late) {
        /* liste changée ailleurs : on refait l'ordre en gardant les titres déjà prêts */
        const old = M.order, late = LK.late; M.order = LK.order; LK.late = false;
        if (late || old.slice(0, M.at).some((id, i) => id !== LK.order[i])) {
          M.reuse = new Map(M.all.models.map(m => [pgId(m), m]).filter(x => x[1].get('track').title)); // un titre aimé à l'instant n'a que son numéro : on prend la fiche complète
          M.next = pgCol(M); M.floor = Math.min(M.at, LK.order.length); M.at = 0;
        }
      }
      const into = M.next || M.all;
      while (M.at < M.order.length && performance.now() - t0 < 8) {
        const lot = [];
        while (lot.length < 20 && M.at < M.order.length) {
          const id = M.order[M.at], had = M.reuse && M.reuse.get(id), raw = had ? null : LK.rawMap.get(id);
          if (!had && !raw && !LK.missingIds.has(id) && LK.syncing) break;
          M.at++;
          if (had) lot.push(had); else if (raw) lot.push({ kind: 'like', user_id: M.uid, created_at: new Date(M.t0 - M.at * 1000).toISOString(), track: raw });
        }
        if (!lot.length) break;
        const n0 = into.length; into.add(lot, { silent: true });
        for (let i = n0; i < into.length; i++) pgHay(into.models[i]); // texte de recherche prêt avant la première frappe
      }
      const end = M.at >= M.order.length && !LK.syncing && LK.dbLoaded, cur = PG.s && PG.s.mine ? PG.s : null;
      let fresh = false;
      if (M.next && (M.at >= M.floor || end)) { const old = M.all; M.all = M.next; M.next = null; M.reuse = null; fresh = true; setTimeout(() => old.release(), 1000); }
      M.done = end; if (end && !M.next) M.all.setToFullyPopulated();
      if (cur && !M.next) {
        cur.done = end;
        if (fresh || !cur.view) { if (M.all.length >= Math.min(cur.nat.getLength(), 48) || end || cur.q) { if (M.all.length) pgRender(cur); } } else if (M.at !== from || end) pgGrow(cur);
      }
      pgFlush(M);
      if (end) return;
      if (M.at === from) await lkWaitTick(1500); else await new Promise(r => setTimeout(r, 2));
    }
  } finally { M.busy = false; }
}
function pgLikes(key) {
  ensureMe();
  const uid = ME.user && ME.user.id;
  if (!uid || !X.ok) return;
  warmLikesRawCache(String(uid), false);
  if (!PG.s) {
    const nat = pgNative(); if (!nat) return;
    const s = pgOpen(nat, key); s.mine = true; s.all = () => PG.mine.all;
    if (PG.mine && PG.mine.uid !== String(uid)) PG.mine = null;
    if (!PG.mine) {
      const M = PG.mine = { uid: String(uid), C: s.C, opts: Object.assign({}, s.opts), wait: [], done: false, order: [], at: 0, floor: 0, next: null, reuse: null, busy: false, t0: Date.now() };
      M.all = pgCol(M);
    }
    s.done = PG.mine.done;
    const el = document.querySelector(PG_FLD); if (el) s.q = el.value;
    if (PG.mine.all.length) pgRender(s);
  }
  pgFeed(PG.s);
}
function pgOnLike(ev) {
  const M = PG.mine;
  LK.stale = true;
  if (!ev || ev.targetType !== 'sound' || !LK.uid || String(ev.origin) !== LK.uid) return;
  LK.recent.set(ev.target, { on: ev.state !== false, t: Date.now() });
  const id = ev.target, s = PG.s && PG.s.mine ? PG.s : null, cur = M && M.all.find(m => pgId(m) === id);
  if (ev.state === false) {
    LK.order = LK.order.filter(x => x !== id);
    if (cur) {
      if (s && M.all.indexOf(cur) < s.scan) s.scan--;
      if (M.at) M.at--; M.all.remove(cur);
      if (s && s.col && s.col !== M.all) s.col.remove(cur);
    }
  } else {
    if (LK.order[0] !== id) LK.order = [id].concat(LK.order.filter(x => x !== id));
    const snd = X.Sound.instances.get(id), raw = LK.rawMap.get(id) || (snd && snd.attributes && snd.attributes.title ? Object.assign({}, snd.attributes) : null);
    if (M && !cur) {
      M.at++; M.all.add({ kind: 'like', user_id: M.uid, created_at: new Date().toISOString(), track: raw || { id } }, { at: 0 });
      if (s) { if (s.words.length) s.scan++; const m = M.all.models[0]; if (s.words.length && s.col && pgFits(m, s.words)) s.col.add(m, { at: 0 }); }
    }
    if (!LK.rawMap.has(id)) lkFetchOne(id);
  }
  if (M) M.order = LK.order;
}

function paintLists(src, at) {
  const key = src ? src.key : '';
  if (PG.s && (PG.s.key !== key || PG.s.nat.disposed || !PG.s.nat._parentView)) pgClose();
  if (!X.ok) return;
  if (!ensureRouter()) { if ((at || (src && src.kind === 'me')) && PG.rt++ < 80) { clearTimeout(PG.rtT); PG.rtT = setTimeout(paintPage, 250); } return; }
  if (at && PG_FIND.has(src.kind)) {
    const f = PG.box || pgBox(), i = PG.inp;
    if (f.dataset.k !== key) { f.dataset.k = key; i.value = ''; }
    const ph = scText('Filter', tr('findPh')); if (i.placeholder !== ph) { i.placeholder = ph; i.setAttribute('aria-label', ph); i.nextSibling.title = scText('Clear', tr('close')); }
    if (f.parentElement !== at[0] || f.nextElementSibling !== shufB) { const foc = f.foc; at[0].classList.add('cf-bar'); if (at[0].parentElement) at[0].parentElement.classList.add('cf-bar-w'); at[0].insertBefore(f, shufB); if (foc) i.focus({ preventScroll: true }); }
    if (i.value && !PG.s) pgSearch(true);
  } else if (PG.box && PG.box.isConnected) PG.box.remove();
  if (src && src.kind === 'me') pgLikes(key);
}
