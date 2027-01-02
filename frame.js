/* cloudFM : nouvelle page de titre de SoundCloud, affichée dans un cadre (/n/…).
   Go- allumé, un titre GO+ ou bloqué dans ce pays ne doit pas y arriver « verrouillé » : son bouton Lecture resterait grisé.
   On ne change que l'étiquette lue par cette page ; le son vient toujours d'une source gratuite (go.js),
   le flux GO+ n'est ni demandé ni débloqué. */
(() => {
  'use strict';
  if (window === window.top || window.__cfFrame) return;
  window.__cfFrame = true;
  /* compte Go+ : ses titres GO+ marchent déjà, seuls les titres bloqués dans le pays changent d'étiquette */
  const plus = () => { try { return localStorage.getItem('cloudfm.goplus.v1') === '1'; } catch (e) { return false; } };
  const SNIP = '"policy":"SNIP"', BLOCK = '"policy":"BLOCK"', OPEN = '"policy":"MONETIZE"', TAGS = plus() ? [BLOCK] : [SNIP, BLOCK];
  const on = () => { try { const s = JSON.parse(localStorage.getItem('cloudfm.reglages.v1') || '{}'); return !!s.goMinus && s.goAlt !== false; } catch (e) { return false; } };
  const fix = s => TAGS.reduce((x, t) => (x.includes(t) ? x.split(t).join(OPEN) : x), s);

  /* données lues pendant la navigation (la page arrive en morceaux : un mot peut être coupé en deux) */
  function fixStream(body) {
    const dec = new TextDecoder(), enc = new TextEncoder(); let rest = '';
    return body.pipeThrough(new TransformStream({
      transform(chunk, c) {
        const s = fix(rest + dec.decode(chunk, { stream: true })); let k = Math.min(s.length, BLOCK.length - 1);
        while (k && !TAGS.some(t => t.length > k && t.startsWith(s.slice(-k)))) k--;
        rest = k ? s.slice(-k) : '';
        const out = k ? s.slice(0, -k) : s;
        if (out) c.enqueue(enc.encode(out));
      },
      flush(c) { const s = fix(rest + dec.decode()); if (s) c.enqueue(enc.encode(s)); },
    }));
  }
  function wrap(r) {
    let body; const own = (k, d) => Object.defineProperty(r, k, Object.assign({ configurable: true }, d));
    const text0 = r.text.bind(r), clone0 = r.clone.bind(r), raw = Object.getOwnPropertyDescriptor(Response.prototype, 'body').get;
    own('text', { value: () => text0().then(fix) });
    own('json', { value: () => text0().then(t => JSON.parse(fix(t))) });
    own('clone', { value: () => wrap(clone0()) });
    own('body', { get() { if (body === undefined) { const b = raw.call(r); body = b && fixStream(b); } return body; } });
    return r;
  }
  const fetch0 = window.fetch;
  window.fetch = function (input) {
    const p = fetch0.apply(this, arguments);
    let u = ''; try { u = String(input && input.url ? input.url : input); } catch (e) {}
    return /[?&]_rsc=|graph\.soundcloud\.com/.test(u) && on() ? p.then(r => { try { return r.ok ? wrap(r) : r; } catch (e) { return r; } }) : p;
  };

  /* données écrites dans la page elle-même */
  if (!self.__next_f && on()) {
    const list = []; let push = Array.prototype.push;
    const mine = function (...rows) { return push.apply(this, rows.map(x => (Array.isArray(x) && x[0] === 1 && typeof x[1] === 'string' ? [1, fix(x[1])] : x))); };
    Object.defineProperty(list, 'push', { configurable: true, enumerable: false, get: () => mine, set: f => { push = f; } });
    self.__next_f = list;
  }
})();
