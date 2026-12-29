/* cloudFM — Pont ISOLATED <-> MAIN sur soundcloud.com */
(() => {
  'use strict';
  if (window.__cloudFMBridge) return;
  window.__cloudFMBridge = true;

  const ORIGIN = 'https://soundcloud.com';
  const pending = new Map();
  let seq = 0;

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
      chrome.runtime.sendMessage({ __cf: 'lyrics', req: d.req }, resp => {
        const err = chrome.runtime.lastError;
        window.postMessage({
          __cfBridge: 'iso->main',
          kind: 'lyricsRes',
          id: d.id,
          data: err ? { ok: false, list: [], error: err.message } : (resp || { ok: false, list: [] }),
        }, ORIGIN);
      });
    } else if (d.kind === 'geniusPage') {
      chrome.runtime.sendMessage({ __cf: 'geniusPage', url: d.url }, resp => {
        const err = chrome.runtime.lastError;
        window.postMessage({
          __cfBridge: 'iso->main',
          kind: 'geniusRes',
          id: d.id,
          data: err ? { ok: false, text: '', error: err.message } : (resp || { ok: false, text: '' }),
        }, ORIGIN);
      });
    } else if (d.kind === 'bpm') {
      chrome.runtime.sendMessage({ __cf: 'bpm', req: d.req }, resp => {
        const err = chrome.runtime.lastError;
        window.postMessage({
          __cfBridge: 'iso->main',
          kind: 'bpmRes',
          id: d.id,
          data: err ? { ok: false, bpm: 0, error: err.message } : (resp || { ok: false, bpm: 0 }),
        }, ORIGIN);
      });
    } else if (d.kind === 'translate') {
      chrome.runtime.sendMessage({ __cf: 'translate', req: d.req }, resp => {
        const err = chrome.runtime.lastError;
        window.postMessage({
          __cfBridge: 'iso->main',
          kind: 'translateRes',
          id: d.id,
          data: err ? { ok: false, lines: [], error: err.message } : (resp || { ok: false, lines: [] }),
        }, ORIGIN);
      });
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
