/* cloudFM — Pont ISOLATED <-> MAIN sur soundcloud.com */
(() => {
  'use strict';
  if (window.__cloudFMBridge) return;
  window.__cloudFMBridge = true;

  const ORIGIN = 'https://soundcloud.com';
  const pending = new Map();
  let seq = 0;

  function safeSend(msg, kind, id, fallback) {
    try {
      chrome.runtime.sendMessage(msg, resp => {
        const err = chrome.runtime.lastError;
        window.postMessage({
          __cfBridge: 'iso->main',
          kind,
          id,
          data: err ? Object.assign({}, fallback, { error: err.message }) : (resp || fallback),
        }, ORIGIN);
      });
    } catch (e) {
      window.postMessage({
        __cfBridge: 'iso->main',
        kind,
        id,
        data: Object.assign({}, fallback, { ctxLost: true, error: String(e && e.message || e) }),
      }, ORIGIN);
    }
  }

  // Requêtes venant du monde MAIN (radio.js) vers le service worker (ex : paroles multi-sources)
  window.addEventListener('message', ev => {
    if (ev.source !== window || ev.origin !== ORIGIN) return;
    const d = ev.data;
    if (!d || d.__cfBridge !== 'main->iso') return;
    if (d.kind === 'res' && d.id != null) {
      const fn = pending.get(d.id);
      if (fn) { pending.delete(d.id); fn(d.data); }
      return;
    }
    if (d.kind === 'lyrics') {
      safeSend({ __cf: 'lyrics', req: d.req }, 'lyricsRes', d.id, { ok: false, list: [] });
    } else if (d.kind === 'geniusPage') {
      safeSend({ __cf: 'geniusPage', url: d.url }, 'geniusRes', d.id, { ok: false, text: '' });
    } else if (d.kind === 'bpm') {
      safeSend({ __cf: 'bpm', req: d.req }, 'bpmRes', d.id, { ok: false, bpm: 0 });
    } else if (d.kind === 'translate') {
      safeSend({ __cf: 'translate', req: d.req }, 'translateRes', d.id, { ok: false, lines: [] });
    } else if (d.kind === 'romanize') {
      safeSend({ __cf: 'romanize', req: d.req }, 'romanizeRes', d.id, { ok: false, lines: [] });
    } else if (d.kind === 'ytFind') {
      safeSend({ __cf: 'ytFind', req: d.req }, 'ytFindRes', d.id, { ok: false, list: [] });
    } else if (d.kind === 'onboardCheck') {
      try {
        chrome.storage.local.get('cf_onboard', res => {
          const err = chrome.runtime.lastError;
          window.postMessage({
            __cfBridge: 'iso->main',
            kind: 'onboardRes',
            id: d.id,
            data: { show: !err && !!(res && res.cf_onboard) },
          }, ORIGIN);
        });
      } catch (e) {
        window.postMessage({ __cfBridge: 'iso->main', kind: 'onboardRes', id: d.id, data: { show: false } }, ORIGIN);
      }
    } else if (d.kind === 'onboardClear') {
      try { chrome.storage.local.set({ cf_onboard: false }); } catch (e) {}
    /* @@GO_START@@ */
    } else if (d.kind === 'adBlock') {
      safeSend({ __cf: 'adBlock', on: !!d.on }, 'adBlockRes', d.id, { ok: false });
    /* @@GO_END@@ */
    /* @@ACC_MGR_START@@ */
    } else if (d.kind === 'accList') {
      safeSend({ __cf: 'accList' }, 'accRes', d.id, { ok: false, accounts: [] });
    } else if (d.kind === 'accSave') {
      safeSend({ __cf: 'accSave', user: d.user, localStorageSnapshot: d.localStorageSnapshot || null }, 'accRes', d.id, { ok: false });
    } else if (d.kind === 'accSwitch') {
      safeSend({ __cf: 'accSwitch', id: d.accId, saveCurrent: !!d.saveCurrent, currentUser: d.currentUser, localStorageSnapshot: d.localStorageSnapshot || null }, 'accRes', d.id, { ok: false });
    } else if (d.kind === 'accRemove') {
      safeSend({ __cf: 'accRemove', id: d.accId }, 'accRes', d.id, { ok: false });
    } else if (d.kind === 'accAddNew') {
      safeSend({ __cf: 'accAddNew', saveCurrent: !!d.saveCurrent, currentUser: d.currentUser, localStorageSnapshot: d.localStorageSnapshot || null }, 'accRes', d.id, { ok: false });
    } else if (d.kind === 'accSync') {
      safeSend({ __cf: 'accSync', user: d.user || null, localStorageSnapshot: d.localStorageSnapshot || null }, 'accRes', d.id, { ok: false });
    /* @@ACC_MGR_END@@ */
    }
  });

  /* @@ACC_MGR_START@@ */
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
  const ACC_INVIS_RE = /^[\s\u200B-\u200F\u202A-\u202E\u2060-\u206F\u2800\u3164\uFEFF]*$/;
  function isPreservedLsKey(k) {
    if (!k) return true;
    if (/datadome/i.test(k) || k === 'V2::local::theme' || k === 'V2::local::tcfv2') return true;
    if (/^(?:cloudfm\.|radiopro\.|faderfm\.|cf_)/i.test(k)) return true;
    return false;
  }
  function readScLsSnapshot() {
    const snap = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || isPreservedLsKey(k)) continue;
        const v = localStorage.getItem(k);
        if (v != null && v.length <= 65536) snap[k] = v;
      }
    } catch (e) {}
    return snap;
  }
  function applyScLsSnapshot(snapshot, clearSession) {
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
      for (const k of keys) {
        if (k && !isPreservedLsKey(k)) localStorage.removeItem(k);
      }
    } catch (e) {}
    if (clearSession) {
      try { sessionStorage.clear(); } catch (e) {}
    }
    if (snapshot && typeof snapshot === 'object') {
      for (const [k, v] of Object.entries(snapshot)) {
        if (!k || isPreservedLsKey(k) || typeof v !== 'string') continue;
        try { localStorage.setItem(k, v); } catch (e) {}
      }
    }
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
      if (!profileUrl) return { ok: false };
      const u = new URL(profileUrl, location.origin);
      const seg = u.pathname.split('/').filter(Boolean)[0] || '';
      if (!seg || ACC_RESERVED_PATHS.has(seg.toLowerCase())) return { ok: false };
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
        ok: true,
        user: {
          id: 'sc:' + seg.toLowerCase(),
          username,
          permalink: seg,
          avatar: avatar.replace(/-large(\.\w+)/, '-t120x120$1'),
        },
        localStorageSnapshot: readScLsSnapshot(),
      };
    } catch (e) {
      return { ok: false };
    }
  }
  /* @@ACC_MGR_END@@ */

  // Première installation : la radio démarre éteinte, même si d'anciens réglages traînent dans la page
  try {
    chrome.storage.local.get('cf_fresh', res => {
      if (chrome.runtime.lastError || !res || !res.cf_fresh) return;
      window.postMessage({ __cfBridge: 'iso->main', kind: 'fresh' }, ORIGIN);
      chrome.storage.local.set({ cf_fresh: false });
    });
  } catch (e) {}

  // Commandes venant du popup / service worker vers le monde MAIN (radio.js)
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || !msg.__cf) return;
    /* @@ACC_MGR_START@@ */
    if (msg.__cf === 'accApplyStorage') {
      applyScLsSnapshot(msg.snapshot || {}, !!msg.clearSession);
      sendResponse({ ok: true });
      return;
    }
    if (msg.__cf === 'accRefresh') {
      fetch('https://soundcloud.com/n/api/refresh-token', { method: 'POST', credentials: 'include' })
        .then(r => sendResponse({ ok: r.ok, status: r.status }), () => sendResponse({ ok: false }));
      return true;
    }
    if (msg.__cf === 'accExtractDom') {
      sendResponse(extractScDomProfile());
      return;
    }
    /* @@ACC_MGR_END@@ */
    if (msg.__cf !== 'cmd') return;
    const id = ++seq;
    const to = setTimeout(() => {
      if (pending.has(id)) { pending.delete(id); sendResponse({ ok: false, timeout: true }); }
    }, 3500);
    pending.set(id, data => { clearTimeout(to); sendResponse(data || { ok: true }); });
    window.postMessage({ __cfBridge: 'iso->main', kind: 'cmd', id, payload: msg.payload }, ORIGIN);
    return true;
  });
})();
