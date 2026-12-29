/* cloudFM — Borderless Floating Picture-in-Picture Shell (injected on-demand only when PiP is ON) */
(() => {
  'use strict';
  if (window.__cloudFMPip) {
    window.__cloudFMPip.sync();
    return;
  }

  const MIN_W = 320, MIN_H = 240, MAX_W = 560, MAX_H = 780, PAD = 8;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const EXT_ORIGIN = chrome.runtime.getURL('').replace(/\/+$/, '');

  let host = null, box = null, frame = null, grip = null, rsz = null;
  let rect = { x: null, y: null, w: 400, h: 560 };
  let theme = 'dark', rtl = false, activeMode = null;

  const SHELL_CSS = `
:host{all:initial}
.pip{
  position:fixed;left:0;top:0;z-index:2147483646;
  border:0;border-radius:14px;overflow:hidden;
  background:#1a1b1d;
  box-shadow:0 22px 60px -14px rgba(0,0,0,.78),0 2px 12px -2px rgba(0,0,0,.45);
  will-change:transform;contain:layout style;
  user-select:none;-webkit-user-select:none;
}
.pip.light{
  background:#ffffff;
  box-shadow:0 20px 54px -14px rgba(0,0,0,.28),0 2px 10px -2px rgba(0,0,0,.14);
}
.pip iframe{
  display:block;width:100%;height:100%;border:0;margin:0;padding:0;
  background:transparent;color-scheme:normal;
}
.pip.busy iframe{pointer-events:none}
.grip{
  position:absolute;top:0;left:26px;right:0;height:24px;
  border:0;border-radius:0;padding:0;margin:0;
  background:transparent;color:#787c7f;cursor:grab;
  display:grid;place-items:center;touch-action:none;z-index:10;
  transition:color .14s,background .14s;
}
.grip:hover{color:#e6e8e6;background:rgba(255,255,255,.07)}
.grip:active,.pip.drag .grip{cursor:grabbing;color:#ff7426;background:rgba(255,116,38,.18)}
.pip.light .grip{color:#9a9e9b}
.pip.light .grip:hover{color:#222;background:rgba(0,0,0,.06)}
.pip.light .grip:active,.pip.light.drag .grip{color:#ff5500;background:rgba(255,85,0,.12)}
.rsz{
  position:absolute;top:0;left:0;width:26px;height:24px;box-sizing:border-box;
  border:0;border-radius:0;padding:2px 0 0 2px;margin:0;
  background:transparent;color:#787c7f;cursor:nwse-resize;
  display:grid;place-items:center;touch-action:none;z-index:11;
  transition:color .14s,background .14s;
}
.rsz svg{display:block;width:12px;height:12px;transform:rotate(90deg)}
.rsz:hover{color:#f1f2f0;background:rgba(255,255,255,.09)}
.rsz:active,.pip.resizing .rsz{color:#ff7426;background:rgba(255,116,38,.18)}
.pip.light .rsz{color:#8c908d}
.pip.light .rsz:hover{color:#121212;background:rgba(0,0,0,.07)}
.pip.light .rsz:active,.pip.light.resizing .rsz{color:#ff5500;background:rgba(255,85,0,.12)}
.pip.rtl .grip{left:0;right:26px}
.pip.rtl .rsz{left:auto;right:0;padding:2px 2px 0 0;cursor:nesw-resize}
.pip.rtl .rsz svg{transform:none}
`;

  function clampRect(r) {
    const vw = window.innerWidth || 1280, vh = window.innerHeight || 720;
    const maxW = Math.max(MIN_W, Math.min(MAX_W, vw - PAD * 2));
    const maxH = Math.max(MIN_H, Math.min(MAX_H, vh - PAD * 2));
    const w = Math.round(clamp(r.w || 400, MIN_W, maxW));
    const h = Math.round(clamp(r.h || 560, MIN_H, maxH));
    const defX = Math.max(PAD, vw - w - 18);
    const defY = Math.max(PAD, vh - h - 18);
    const x = Math.round(clamp(r.x == null ? defX : r.x, PAD, Math.max(PAD, vw - w - PAD)));
    const y = Math.round(clamp(r.y == null ? defY : r.y, PAD, Math.max(PAD, vh - h - PAD)));
    return { x, y, w, h };
  }

  function applyRect(r) {
    rect = clampRect(r);
    if (!box) return;
    box.style.width = rect.w + 'px';
    box.style.height = rect.h + 'px';
    box.style.transform = `translate3d(${rect.x}px,${rect.y}px,0)`;
  }

  function saveBounds() {
    try { chrome.runtime.sendMessage({ __cf: 'pipBounds', rect }); } catch (e) {}
  }

  function applyAppearance() {
    if (!box) return;
    box.classList.toggle('light', theme === 'light');
    box.classList.toggle('rtl', rtl);
  }

  function mount(initRect) {
    if (host && host.isConnected) {
      if (initRect) applyRect(initRect);
      return;
    }
    host = document.createElement('cloudfm-pip');
    host.style.cssText = 'all:initial';
    const root = host.attachShadow({ mode: 'open' });
    const st = document.createElement('style');
    st.textContent = SHELL_CSS;
    root.append(st);

    box = document.createElement('div');
    box.className = 'pip';

    frame = document.createElement('iframe');
    frame.src = chrome.runtime.getURL('popup.html?pip=1');
    frame.allow = 'autoplay';
    frame.setAttribute('title', 'cloudFM PiP');

    grip = document.createElement('button');
    grip.type = 'button';
    grip.className = 'grip';
    grip.setAttribute('aria-label', 'Move cloudFM');
    grip.innerHTML =
      '<svg viewBox="0 0 24 12" width="22" height="11" fill="currentColor" aria-hidden="true">' +
      '<circle cx="5" cy="3.5" r="1.5"/><circle cx="12" cy="3.5" r="1.5"/><circle cx="19" cy="3.5" r="1.5"/>' +
      '<circle cx="5" cy="8.5" r="1.5"/><circle cx="12" cy="8.5" r="1.5"/><circle cx="19" cy="8.5" r="1.5"/></svg>';

    rsz = document.createElement('button');
    rsz.type = 'button';
    rsz.className = 'rsz';
    rsz.setAttribute('aria-label', 'Resize cloudFM');
    rsz.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">' +
      '<path d="M14.5 4.5h5v5M9.5 19.5h-5v-5M19.5 4.5 4.5 19.5"/></svg>';

    box.append(frame, grip, rsz);
    root.append(box);

    // 1. Free window drag anywhere from the 6 dots
    let dg = null;
    grip.addEventListener('pointerdown', e => {
      if (e.button) return;
      e.preventDefault();
      grip.setPointerCapture(e.pointerId);
      activeMode = 'drag';
      box.classList.add('busy', 'drag');
      dg = { mx0: e.clientX, my0: e.clientY, x0: rect.x, y0: rect.y };
    });
    grip.addEventListener('pointermove', e => {
      if (!dg) return;
      const vw = window.innerWidth || 1280, vh = window.innerHeight || 720;
      const nx = Math.round(clamp(dg.x0 + (e.clientX - dg.mx0), PAD, Math.max(PAD, vw - rect.w - PAD)));
      const ny = Math.round(clamp(dg.y0 + (e.clientY - dg.my0), PAD, Math.max(PAD, vh - rect.h - PAD)));
      if (nx !== rect.x || ny !== rect.y) {
        rect.x = nx; rect.y = ny;
        box.style.transform = `translate3d(${nx}px,${ny}px,0)`;
      }
    });
    const endDrag = () => {
      if (!dg) return;
      dg = null; activeMode = null;
      box.classList.remove('busy', 'drag');
      saveBounds();
    };
    grip.addEventListener('pointerup', endDrag);
    grip.addEventListener('pointercancel', endDrag);

    // 2. Corner resize from top-left (LTR) / top-right (RTL) anchoring bottom & opposite side
    let rz = null;
    rsz.addEventListener('pointerdown', e => {
      if (e.button) return;
      e.preventDefault();
      rsz.setPointerCapture(e.pointerId);
      activeMode = 'resize';
      box.classList.add('busy', 'resizing');
      rz = { mx0: e.clientX, my0: e.clientY, x0: rect.x, y0: rect.y, w0: rect.w, h0: rect.h, isRtl: rtl };
    });
    rsz.addEventListener('pointermove', e => {
      if (!rz) return;
      const vw = window.innerWidth || 1280;
      const dx = e.clientX - rz.mx0, dy = e.clientY - rz.my0;
      const bottomEdge = rz.y0 + rz.h0;
      const maxH = Math.max(MIN_H, Math.min(MAX_H, bottomEdge - PAD));
      const nh = Math.round(clamp(rz.h0 - dy, MIN_H, maxH));
      const ny = bottomEdge - nh;
      let nx = rz.x0, nw;
      if (rz.isRtl) {
        const maxW = Math.max(MIN_W, Math.min(MAX_W, vw - rz.x0 - PAD));
        nw = Math.round(clamp(rz.w0 + dx, MIN_W, maxW));
      } else {
        const rightEdge = rz.x0 + rz.w0;
        const maxW = Math.max(MIN_W, Math.min(MAX_W, rightEdge - PAD));
        nw = Math.round(clamp(rz.w0 - dx, MIN_W, maxW));
        nx = rightEdge - nw;
      }
      if (nw !== rect.w || nh !== rect.h || nx !== rect.x || ny !== rect.y) {
        rect.x = nx; rect.y = ny; rect.w = nw; rect.h = nh;
        box.style.width = nw + 'px';
        box.style.height = nh + 'px';
        box.style.transform = `translate3d(${nx}px,${ny}px,0)`;
      }
    });
    const endResize = () => {
      if (!rz) return;
      rz = null; activeMode = null;
      box.classList.remove('busy', 'resizing');
      saveBounds();
    };
    rsz.addEventListener('pointerup', endResize);
    rsz.addEventListener('pointercancel', endResize);

    (document.documentElement || document.body).append(host);
    applyAppearance();
    applyRect(initRect || rect);
  }

  function unmount() {
    if (host) { host.remove(); host = null; box = null; frame = null; grip = null; rsz = null; }
  }

  window.addEventListener('resize', () => {
    if (box && !activeMode) applyRect(rect);
  }, { passive: true });

  window.addEventListener('message', ev => {
    if (ev.origin !== EXT_ORIGIN || !frame || ev.source !== frame.contentWindow) return;
    const d = ev.data;
    if (!d || d.__cfPip == null) return;
    if (d.__cfPip === 'meta') {
      theme = d.theme === 'light' ? 'light' : 'dark';
      rtl = !!d.rtl;
      applyAppearance();
    } else if (d.__cfPip === 'close') {
      unmount();
      try { chrome.runtime.sendMessage({ __cf: 'togglePip', on: false }); } catch (e) {}
    }
  });

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || !msg.__cf) return;
    if (msg.__cf === 'pipMount') {
      mount(msg.rect);
      sendResponse({ ok: true });
    } else if (msg.__cf === 'pipUnmount') {
      unmount();
      sendResponse({ ok: true });
    }
  });

  function sync() {
    try {
      chrome.runtime.sendMessage({ __cf: 'pipGet' }, res => {
        if (chrome.runtime.lastError || !res) return;
        if (res.on) mount(res.rect);
        else unmount();
      });
    } catch (e) {}
  }

  window.__cloudFMPip = { sync, mount, unmount };
  sync();
})();
