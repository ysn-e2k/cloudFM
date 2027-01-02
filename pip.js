/* cloudFM — Borderless Floating Picture-in-Picture Shell (injected on-demand only when PiP is ON) */
(() => {
  'use strict';
  if (window.__cloudFMPip) {
    window.__cloudFMPip.sync();
    return;
  }

  const MIN_W = 320, MIN_H = 240, MAX_W = 560, MAX_H = 906, PAD = 7, SNAP = 26;
  /* place réellement visible : sans la barre de défilement de la page, pour que le bord droit touche presque la barre */
  const view = () => {
    const r = document.compatMode === 'BackCompat' && document.body ? document.body : document.documentElement;
    const iw = window.innerWidth || 1280, ih = window.innerHeight || 720, cw = r && r.clientWidth, ch = r && r.clientHeight;
    return { vw: cw > iw - 40 && cw <= iw ? cw : iw, vh: ch > ih - 40 && ch <= ih ? ch : ih };
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const EXT_ORIGIN = chrome.runtime.getURL('').replace(/\/+$/, '');

  let host = null, box = null, frame = null, grip = null, rsz = null;
  let rect = { x: null, y: null, w: 400, h: 560 };
  let theme = 'dark', rtl = false, ultra = false, activeMode = null;

  const SHELL_CSS = `
:host{all:initial}
.pip{
  position:fixed;left:0;top:0;z-index:2147483646;
  border:0;border-radius:14px;overflow:hidden;
  background:#121212;
  box-shadow:0 22px 60px -14px rgba(0,0,0,.78),0 2px 12px -2px rgba(0,0,0,.45);
  will-change:transform;contain:layout style;
  user-select:none;-webkit-user-select:none;
}
.pip.light{
  background:#ffffff;
  box-shadow:0 20px 54px -14px rgba(0,0,0,.28),0 2px 10px -2px rgba(0,0,0,.14);
}
.pip.y2k{
  background:linear-gradient(180deg,#e7ebe2 0%,#cdd6ca 55%,#b1bdb2 100%);
  border:1px solid #607063;
  box-shadow:0 22px 54px -14px rgba(14,28,18,.48),inset 0 1px 0 rgba(255,255,255,.92),0 2px 10px -2px rgba(14,28,18,.22);
}
.pip.fleur{
  background:#f4efe6;
  border:2px solid #161616;border-radius:10px;
  box-shadow:6px 6px 0 rgba(22,22,22,.85);
}
.pip.win95{
  background:#c0c0c0;border-radius:0;
  border:2px solid #000;
  box-shadow:inset 1px 1px #fff,inset -1px -1px #808080,6px 6px 0 rgba(0,0,0,.35);
}
.pip.cyber{
  background:linear-gradient(180deg,#d8dde8 0%,#989fae 52%,#646a78 100%);
  border:2px solid #484d59;border-radius:18px;
  box-shadow:0 26px 64px -12px rgba(0,0,0,.84),inset 0 2px 2px rgba(255,255,255,.9),inset 0 -2px 4px rgba(18,20,28,.65);
}
.pip.matrix{
  background:#000000;border-radius:0;
  border:2px solid #6b5344;
  box-shadow:0 24px 64px rgba(0,0,0,.96),inset 1px 1px 0 #959e98,0 0 32px -6px rgba(42,255,102,.42);
}
.pip.glass{
  background:rgba(24,26,30,.56);
  border-radius:26px;
  backdrop-filter:blur(32px) saturate(180%);-webkit-backdrop-filter:blur(32px) saturate(180%);
  border:1px solid rgba(255,255,255,.20);
  box-shadow:0 24px 64px -16px rgba(0,0,0,.62),inset 0 1px .5px rgba(255,255,255,.42),inset 0 -.5px .5px rgba(255,255,255,.14);
}
.pip.holo{
  background:rgba(4,9,18,.9);border-radius:0;
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  border:1px solid #6ec8ff;
  box-shadow:0 0 28px -4px rgba(105,200,255,.45),inset 0 0 18px rgba(105,200,255,.16);
}
.pip.lace{
  background:#fff6fa;border-radius:18px;
  border:1.5px solid #c2648c;
  box-shadow:0 0 0 4px #ffe3ed,0 0 0 5.5px #c2648c,0 22px 54px -14px rgba(122,47,82,.6);
}
.pip.persona5{
  background:#0a0a0a;border-radius:0;
  border:3px solid #ffffff;
  box-shadow:0 0 0 3px #0a0a0a,10px 11px 0 2px #e60012;
}
.pip iframe{
  display:block;width:100%;height:100%;border:0;margin:0;padding:0;
  background:transparent;color-scheme:normal;
}
.pip.busy iframe{pointer-events:none}
.pip.ultra,.pip.ultra *{animation:none!important;transition:none!important}
.grip{
  position:absolute;top:0;left:26px;right:0;height:24px;
  border:0;border-radius:0;padding:0;margin:0;
  background:transparent;color:#787c7f;cursor:grab;
  display:grid;place-items:center;touch-action:none;z-index:10;
  transition:color .14s,background .14s;
}
.grip:hover{color:#e6e8e6;background:rgba(255,255,255,.07)}
.grip:active,.pip.drag .grip{cursor:grabbing;color:#ff5500;background:rgba(255,85,0,.18)}
.pip.light .grip{color:#9a9e9b}
.pip.light .grip:hover{color:#222;background:rgba(0,0,0,.06)}
.pip.light .grip:active,.pip.light.drag .grip{color:#ff5500;background:rgba(255,85,0,.12)}
.pip.y2k .grip{color:#5c6c5f}
.pip.y2k .grip:hover{color:#1a2b1d;background:rgba(255,255,255,.45)}
.pip.y2k .grip:active,.pip.y2k.drag .grip{color:#e61c7b;background:rgba(255,46,147,.16)}
.pip.fleur .grip{color:#161616}
.pip.fleur .grip:hover{background:rgba(242,158,192,.35)}
.pip.fleur .grip:active,.pip.fleur.drag .grip{color:#161616;background:#f29ec0}
.pip.win95 .grip{color:#dce4ff;background:#000080}
.pip.win95 .grip:hover{color:#fff;background:#1030a0}
.pip.cyber .grip{color:#2c3242}
.pip.cyber .grip:hover{color:#121622;background:rgba(255,255,255,.42)}
.pip.cyber .grip:active,.pip.cyber.drag .grip{color:#ff3e10;background:rgba(255,62,16,.18)}
.pip.matrix .grip{color:#789284}
.pip.matrix .grip:hover{color:#3dff88;background:rgba(46,255,128,.12)}
.pip.matrix .grip:active,.pip.matrix.drag .grip{color:#3dff88;background:rgba(46,255,128,.22)}
.pip.glass .grip{left:36px;right:12px;top:3px;height:18px;border-radius:999px;color:rgba(255,255,255,.68)}
.pip.glass .grip:hover{color:#fff;background:rgba(255,255,255,.12)}
.pip.glass .grip:active,.pip.glass.drag .grip{color:#fff;background:rgba(255,255,255,.22)}
.pip.holo .grip{color:#7cd0ff}
.pip.holo .grip:hover{color:#e6f8ff;background:rgba(110,205,255,.14)}
.pip.holo .grip:active,.pip.holo.drag .grip{color:#fff;background:rgba(110,205,255,.26)}
.pip.lace .grip{color:#6b2747}
.pip.lace .grip:hover{background:rgba(255,255,255,.7)}
.pip.lace .grip:active,.pip.lace.drag .grip{color:#d6457f;background:#fff}
.pip.lace .rsz{color:#6b2747}
.pip.lace .rsz:hover,.pip.lace .rsz:active,.pip.lace.resizing .rsz{color:#d6457f;background:rgba(255,255,255,.8)}
.pip.persona5 .grip{color:#fff}
.pip.persona5 .grip:hover{color:#e9ffdc;background:rgba(0,0,0,.32)}
.pip.persona5 .grip:active,.pip.persona5.drag .grip{color:#fff;background:#0a0a0a}
.rsz{
  position:absolute;top:0;left:0;width:26px;height:24px;box-sizing:border-box;
  border:0;border-radius:0;padding:2px 0 0 2px;margin:0;
  background:transparent;color:#787c7f;cursor:nwse-resize;
  display:grid;place-items:center;touch-action:none;z-index:11;
  transition:color .14s,background .14s;
}
.rsz svg{display:block;width:12px;height:12px;transform:rotate(90deg)}
.rsz:hover{color:#f1f2f0;background:rgba(255,255,255,.09)}
.rsz:active,.pip.resizing .rsz{color:#ff5500;background:rgba(255,85,0,.18)}
.pip.light .rsz{color:#8c908d}
.pip.light .rsz:hover{color:#121212;background:rgba(0,0,0,.07)}
.pip.light .rsz:active,.pip.light.resizing .rsz{color:#ff5500;background:rgba(255,85,0,.12)}
.pip.y2k .rsz{color:#5c6c5f}
.pip.y2k .rsz:hover{color:#1a2b1d;background:rgba(255,255,255,.45)}
.pip.y2k .rsz:active,.pip.y2k.resizing .rsz{color:#e61c7b;background:rgba(255,46,147,.16)}
.pip.fleur .rsz{color:#161616}
.pip.fleur .rsz:hover,.pip.fleur .rsz:active,.pip.fleur.resizing .rsz{background:#f29ec0}
.pip.win95 .rsz{color:#dce4ff;background:#000080}
.pip.win95 .rsz:hover{color:#fff;background:#1030a0}
.pip.cyber .rsz{color:#2c3242}
.pip.cyber .rsz:hover{color:#121622;background:rgba(255,255,255,.42)}
.pip.cyber .rsz:active,.pip.cyber.resizing .rsz{color:#ff3e10;background:rgba(255,62,16,.18)}
.pip.matrix .rsz{color:#789284}
.pip.matrix .rsz:hover,.pip.matrix .rsz:active,.pip.matrix.resizing .rsz{color:#3dff88;background:rgba(46,255,128,.18)}
.pip.glass .rsz{left:10px;top:3px;width:22px;height:18px;padding:0;border-radius:999px;color:rgba(255,255,255,.68)}
.pip.glass.rtl .rsz{left:auto;right:10px;padding:0}
.pip.glass.rtl .grip{left:12px;right:36px}
.pip.glass .rsz:hover,.pip.glass .rsz:active,.pip.glass.resizing .rsz{color:#fff;background:rgba(255,255,255,.16)}
.pip.holo .rsz{color:#7cd0ff}
.pip.holo .rsz:hover,.pip.holo .rsz:active,.pip.holo.resizing .rsz{color:#fff;background:rgba(110,205,255,.24)}
.pip.persona5 .rsz{color:#fff}
.pip.persona5 .rsz:hover{color:#e9ffdc;background:rgba(0,0,0,.32)}
.pip.persona5 .rsz:active,.pip.persona5.resizing .rsz{color:#fff;background:#0a0a0a}
.pip.rtl .grip{left:0;right:26px}
.pip.rtl .rsz{left:auto;right:0;padding:2px 2px 0 0;cursor:nesw-resize}
.pip.rtl .rsz svg{transform:none}
`;

  function clampRect(r) {
    const { vw, vh } = view();
    const maxW = Math.max(MIN_W, Math.min(MAX_W, vw - PAD * 2));
    const maxH = Math.max(MIN_H, Math.min(MAX_H, vh - PAD * 2));
    const w = Math.round(clamp(r.w || 400, MIN_W, maxW));
    const h = Math.round(clamp(r.h || 560, MIN_H, maxH));
    const mx = Math.max(PAD, vw - w - PAD), my = Math.max(PAD, vh - h - PAD);
    /* tout près d'un bord : collé au bord */
    const snap = (v, m) => (v == null || v > m - SNAP ? m : v < PAD + SNAP ? PAD : Math.round(v));
    const x = snap(r.x, mx), y = snap(r.y, my);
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

  const PIP_THEMES = ['light', 'y2k', 'fleur', 'win95', 'cyber', 'matrix', 'glass', 'holo', 'persona5', 'lace'];
  function applyAppearance() {
    if (!box) return;
    for (const c of PIP_THEMES) box.classList.toggle(c, theme === c);
    box.classList.toggle('rtl', rtl); box.classList.toggle('ultra', ultra);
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
      const { vw, vh } = view();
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
      applyRect(rect);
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
      const { vw, vh } = view();
      const dx = e.clientX - rz.mx0, dy = e.clientY - rz.my0;
      const bottomEdge = rz.y0 + rz.h0;
      const maxH = Math.max(MIN_H, Math.min(MAX_H, vh - PAD * 2));
      const nh = Math.round(clamp(rz.h0 - dy, MIN_H, maxH));
      const ny = Math.max(PAD, bottomEdge - nh); // arrivé en haut, la fenêtre continue de grandir vers le bas
      let nx = rz.x0, nw;
      if (rz.isRtl) {
        const maxW = Math.max(MIN_W, Math.min(MAX_W, vw - rz.x0 - PAD));
        nw = Math.round(clamp(rz.w0 + dx, MIN_W, maxW));
      } else {
        const rightEdge = rz.x0 + rz.w0;
        const maxW = Math.max(MIN_W, Math.min(MAX_W, vw - PAD * 2));
        nw = Math.round(clamp(rz.w0 - dx, MIN_W, maxW));
        nx = Math.max(PAD, rightEdge - nw);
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

  let rszWinT = 0;
  window.addEventListener('resize', () => {
    if (!box || activeMode) return;
    clearTimeout(rszWinT);
    rszWinT = setTimeout(() => { rszWinT = 0; if (box && !activeMode) applyRect(rect); }, 80);
  }, { passive: true });

  window.addEventListener('message', ev => {
    if (ev.origin !== EXT_ORIGIN || !frame || ev.source !== frame.contentWindow) return;
    const d = ev.data;
    if (!d || d.__cfPip == null) return;
    if (d.__cfPip === 'meta') {
      theme = PIP_THEMES.includes(d.theme) ? d.theme : 'dark';
      rtl = !!d.rtl; ultra = !!d.ultra;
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
