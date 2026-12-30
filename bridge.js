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
    }
  });

  // Commandes venant du popup / service worker vers le monde MAIN (radio.js)
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || msg.__cf !== 'cmd') return;
    const id = ++seq;
    const to = setTimeout(() => {
      if (pending.has(id)) { pending.delete(id); sendResponse({ ok: false, timeout: true }); }
    }, 3500);
    pending.set(id, data => { clearTimeout(to); sendResponse(data || { ok: true }); });
    window.postMessage({ __cfBridge: 'iso->main', kind: 'cmd', id, payload: msg.payload }, ORIGIN);
    return true;
  });
})();
