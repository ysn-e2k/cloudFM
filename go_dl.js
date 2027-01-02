/* ---------- Go- : télécharger un titre gratuit ----------
   On enregistre le flux que SoundCloud donne à son propre lecteur, sans le réencoder, dans un vrai fichier (.m4a ou .mp3) avec titre, artiste et pochette.
   Jamais un titre GO+, ni un flux chiffré (DRM) : ceux-là sont refusés avec un message. */
const dlOn = () => !!(S.goMinus && S.goDl), dlBusy = new Set();
const dlPick = t => {
  const rank = x => (/^aac_160/.test(x.preset) ? 4 : /^mp3/.test(x.preset) ? 3 : /^aac_/.test(x.preset) ? 2 : 0) + (x.format.protocol === 'progressive' ? 0.5 : 0);
  return ((t.media && t.media.transcodings) || []).filter(x => x && !x.snipped && x.format && /^(?:hls|progressive)$/.test(x.format.protocol) && rank(x)).sort((a, b) => rank(b) - rank(a));
};
class DlRefus extends Error {}
async function dlBytes(url, tries = 2) {
  for (;;) try { const r = await fetch(url, { credentials: 'omit' }); if (!r.ok) throw new Error('HTTP ' + r.status); return new Uint8Array(await r.arrayBuffer()); }
  catch (e) { if (!tries--) throw e; await new Promise(ok => setTimeout(ok, 600)); }
}
async function dlAll(urls, step) {
  const out = new Array(urls.length); let n = 0, done = 0;
  await Promise.all(Array.from({ length: Math.min(6, urls.length) }, async () => { while (n < urls.length) { const i = n++; out[i] = await dlBytes(urls[i]); step(++done / urls.length); } }));
  return out;
}

/* --- petites briques MP4 et ID3 --- */
const dlCat = p => { let n = 0; for (const x of p) n += x.length; const o = new Uint8Array(n); n = 0; for (const x of p) { o.set(x, n); n += x.length; } return o; };
const dlU32 = (...v) => { const o = new Uint8Array(v.length * 4), d = new DataView(o.buffer); v.forEach((x, i) => d.setUint32(i * 4, x)); return o; };
const dlTxt = s => Uint8Array.from(s, c => c.charCodeAt(0) & 255), dlUtf = s => new TextEncoder().encode(s);
const mpBox = (k, ...p) => { const b = dlCat(p); return dlCat([dlU32(b.length + 8), dlTxt(k), b]); };
const mpView = u => new DataView(u.buffer, u.byteOffset, u.byteLength);
function mpList(u, i, e) {
  const d = mpView(u), r = [];
  while (i + 8 <= e) { const n = d.getUint32(i); if (n < 8 || i + n > e) break; r.push({ k: String.fromCharCode(u[i + 4], u[i + 5], u[i + 6], u[i + 7]), i, d: i + 8, e: i + n }); i += n; }
  return r;
}
/* les morceaux reçus (MP4 fragmenté) deviennent un M4A ordinaire : durée connue, déplacement instantané, étiquettes lisibles partout */
function mpPack(init, segs, meta) {
  const at = (l, k) => l.find(x => x.k === k), kids = x => mpList(init, x.d, x.e), copy = x => init.slice(x.i, x.e);
  const mv = kids(at(mpList(init, 0, init.length), 'moov')), trak = kids(at(mv, 'trak')), mdia = kids(at(trak, 'mdia')), minf = kids(at(mdia, 'minf')), stbl = kids(at(minf, 'stbl')), stsd = copy(at(stbl, 'stsd'));
  if (String.fromCharCode(...stsd.subarray(20, 24)) !== 'mp4a') throw new DlRefus('chiffré');
  const mvex = at(mv, 'mvex'), trex = mvex && at(kids(mvex), 'trex'), iv = mpView(init), dDur = trex ? iv.getUint32(trex.d + 12) : 0, dSize = trex ? iv.getUint32(trex.d + 16) : 0;
  const sizes = [], stts = [], chunks = [], data = []; let pos = 0, total = 0;
  for (const s of segs) {
    const v = mpView(s), top = mpList(s, 0, s.length);
    for (const mf of top) if (mf.k === 'moof') for (const tf of mpList(s, mf.d, mf.e)) if (tf.k === 'traf') {
      const l = mpList(s, tf.d, tf.e), hd = at(l, 'tfhd'), hf = v.getUint32(hd.d) & 0xffffff; let p = hd.d + 8, dur = dDur, size = dSize, next = null;
      if (hf & 1) p += 8; if (hf & 2) p += 4; if (hf & 8) { dur = v.getUint32(p); p += 4; } if (hf & 16) size = v.getUint32(p);
      for (const tn of l) if (tn.k === 'trun') {
        const f = v.getUint32(tn.d) & 0xffffff, n = v.getUint32(tn.d + 4); let q = tn.d + 8, from = next;
        if (f & 1) { from = mf.i + v.getInt32(q); q += 4; } if (f & 4) q += 4;
        if (from == null) from = top.find(x => x.k === 'mdat' && x.i > mf.i).d;
        let len = 0;
        for (let i = 0; i < n; i++) {
          let a = dur, z = size; if (f & 0x100) { a = v.getUint32(q); q += 4; } if (f & 0x200) { z = v.getUint32(q); q += 4; } if (f & 0x400) q += 4; if (f & 0x800) q += 4;
          sizes.push(z); len += z; total += a;
          const w = stts[stts.length - 1]; if (w && w[1] === a) w[0]++; else stts.push([1, a]);
        }
        if (from + len > s.length) throw new Error('morceau incomplet');
        data.push(s.subarray(from, from + len)); chunks.push([n, pos]); pos += len; next = from + len;
      }
    }
  }
  if (!sizes.length) throw new Error('vide');
  const timed = (x, big, small) => { const b = copy(x), v = mpView(b), one = b[8] === 1; return { b, set: d => (one ? v.setUint32(8 + big + 4, d) : v.setUint32(8 + small, d)), scale: () => v.getUint32(8 + (one ? 20 : 12)) }; };
  const mvhd = timed(at(mv, 'mvhd'), 24, 16), mdhd = timed(at(mdia, 'mdhd'), 24, 16), tkhd = timed(at(trak, 'tkhd'), 28, 20), long = Math.round(total / mdhd.scale() * mvhd.scale());
  mdhd.set(total); mvhd.set(long); tkhd.set(long);
  const stsc = []; chunks.forEach(([n], i) => { if (!stsc.length || stsc[stsc.length - 1][1] !== n) stsc.push([i + 1, n, 1]); });
  const tag = (k, type, bytes) => mpBox(k, mpBox('data', dlU32(type, 0), bytes)), text = (k, s) => (s ? [tag(k, 1, dlUtf(s))] : []);
  const ilst = mpBox('ilst', ...text('\xa9nam', meta.title), ...text('\xa9ART', meta.artist), ...text('\xa9gen', meta.genre), ...text('\xa9day', meta.year), ...text('\xa9cmt', meta.url), ...(meta.art ? [tag('covr', meta.png ? 14 : 13, meta.art)] : []));
  const udta = mpBox('udta', mpBox('meta', dlU32(0), mpBox('hdlr', dlU32(0, 0), dlTxt('mdirappl'), new Uint8Array(9)), ilst));
  const moov = base => mpBox('moov', mvhd.b, mpBox('trak', tkhd.b, mpBox('mdia', mdhd.b, copy(at(mdia, 'hdlr')), mpBox('minf', copy(at(minf, 'smhd')), copy(at(minf, 'dinf')), mpBox('stbl', stsd,
    mpBox('stts', dlU32(0, stts.length, ...stts.flat())), mpBox('stsc', dlU32(0, stsc.length, ...stsc.flat())),
    mpBox('stsz', dlU32(0, 0, sizes.length), dlCat([Uint8Array.of(), ...dlSplit(sizes)])), mpBox('stco', dlU32(0, chunks.length, ...chunks.map(c => c[1] + base))))))), udta);
  const ftyp = mpBox('ftyp', dlTxt('M4A '), dlU32(512), dlTxt('M4A mp42isom')), head = ftyp.length + moov(0).length + 8;
  return [ftyp, moov(head), dlU32(pos + 8), dlTxt('mdat'), ...data];
}
/* une longue liste de nombres ne peut pas être passée d'un coup en arguments */
const dlSplit = a => { const r = []; for (let i = 0; i < a.length; i += 20000) r.push(dlU32(...a.slice(i, i + 20000))); return r; };
function id3Tag(meta) {
  const u16 = s => { const o = new Uint8Array(2 + s.length * 2), d = new DataView(o.buffer); d.setUint16(0, 0xfeff, true); for (let i = 0; i < s.length; i++) d.setUint16(2 + i * 2, s.charCodeAt(i), true); return o; };
  const fr_ = (k, ...p) => { const b = dlCat(p); return dlCat([dlTxt(k), dlU32(b.length), Uint8Array.of(0, 0), b]); }, one = Uint8Array.of(1), l = [];
  for (const [k, s] of [['TIT2', meta.title], ['TPE1', meta.artist], ['TCON', meta.genre], ['TYER', meta.year]]) if (s) l.push(fr_(k, one, u16(s)));
  if (meta.art) l.push(fr_('APIC', Uint8Array.of(0), dlTxt(meta.png ? 'image/png\0' : 'image/jpeg\0'), Uint8Array.of(3, 0), meta.art));
  const b = dlCat(l), n = b.length; return dlCat([dlTxt('ID3'), Uint8Array.of(3, 0, 0, (n >> 21) & 127, (n >> 14) & 127, (n >> 7) & 127, n & 127), b]);
}

async function dlMeta(t) {
  const o = parseOrigAltMeta(t), m = { title: o.title || t.title || '', artist: o.artist || '', genre: t.genre || '', year: String(t.release_date || t.display_date || t.created_at || '').slice(0, 4), url: String(t.permalink_url || '').split('?')[0], art: null, png: false };
  const pic = String(t.artwork_url || (t.user && t.user.avatar_url) || '');
  if (/^https:\/\/[^/]+\.sndcdn\.com\//.test(pic)) for (const u of [pic.replace('-large.', '-t500x500.'), pic]) try { m.art = await dlBytes(u, 0); m.png = m.art[0] === 0x89; break; } catch (e) {}
  return m;
}
async function dlBuild(t, x, step) {
  const got = await api(x.url, t.track_authorization ? { track_authorization: t.track_authorization } : {}, 1); if (!got || !got.url) throw new Error('adresse');
  const meta = dlMeta(t), mp3 = /mpeg(?!url)/.test(x.format.mime_type || '');
  if (x.format.protocol === 'progressive') { const b = await dlBytes(got.url); return { ext: 'mp3', type: 'audio/mpeg', parts: [id3Tag(await meta), b] }; }
  const list = new TextDecoder().decode(await dlBytes(got.url)), abs = u => new URL(u, got.url).href;
  if (/#EXT-X-KEY:(?!.*METHOD=NONE)/.test(list)) throw new DlRefus('chiffré');
  const segs = list.split(/\r?\n/).filter(l => l && l[0] !== '#').map(abs), map = /#EXT-X-MAP:.*?URI="([^"]+)"/.exec(list); if (!segs.length) throw new Error('liste vide');
  if (mp3) { const d = await dlAll(segs, step); return { ext: 'mp3', type: 'audio/mpeg', parts: [id3Tag(await meta), ...d] }; }
  if (!map) throw new Error('en-tête absent');
  const [init, ...d] = await dlAll([abs(map[1]), ...segs], step);
  return { ext: 'm4a', type: 'audio/mp4', parts: mpPack(init, d, await meta) };
}
const dlName = m => (`${m.artist ? m.artist + ' - ' : ''}${m.title}`.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g, '_').replace(/\s+/g, ' ').replace(/^[\s.]+|[\s.]+$/g, '').slice(0, 150)) || 'cloudFM';
async function dlTrack(raw) {
  const id = raw && raw.id != null ? String(raw.id) : ''; if (!id || dlBusy.has(id)) return false;
  dlBusy.add(id); let seen = -1;
  const say = p => { const k = Math.floor(p * 10); if (k > seen) { seen = k; toast(`${tr('dlRun')} ${Math.round(p * 100)} %`, 20000); } };
  try {
    say(0);
    let t = null; try { t = (await api('tracks', { ids: id }, 1))[0]; } catch (e) {}
    if (!t) t = raw;
    if (goPaid(t)) { toast(tr('dlGo'), 3600); return false; }
    const list = dlPick(t); if (!list.length) { toast(tr('dlNo'), 3600); return false; }
    let r = null, err = null;
    for (const x of list) try { r = await dlBuild(t, x, say); break; } catch (e) { err = e; console.warn('[cloudFM] téléchargement', x.preset, e); }
    if (!r) { toast(tr(err instanceof DlRefus ? 'dlNo' : 'dlErr'), 3600); return false; }
    const o = parseOrigAltMeta(t), name = dlName({ artist: o.artist, title: o.title || t.title || '' }) + '.' + r.ext;
    const a = h('a'); a.href = URL.createObjectURL(new Blob(r.parts, { type: r.type })); a.download = name; a.style.display = 'none';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    toast(`${tr('dlDone')} · ${name.slice(0, 46)}`, 3200);
    return true;
  } catch (e) { console.warn('[cloudFM] téléchargement', e); toast(tr('dlErr'), 3600); return false; }
  finally { dlBusy.delete(id); }
}
CF.download = dlTrack;

/* --- bouton « Télécharger » des pages de titre, juste à gauche de « Partager » ---
   Il est cloné sur le bouton Partager de la page : mêmes classes, donc mêmes taille, bord, couleurs et survol. */
const DL_ICO = '<path fill="currentColor" fill-rule="evenodd" d="M12.75 3v15.44l5.5-5.5L19.31 14 12 21.31 4.69 14l1.06-1.06 5.5 5.5V3h1.5Z" clip-rule="evenodd"></path>'; // l'icône de téléchargement de SoundCloud
const DL_ICO16 = '<path fill="currentColor" d="M8 10.06 4.97 7.03l1.06-1.06 1.22 1.22V1h1.5v6.19l1.22-1.22 1.06 1.06L8 10.06z"></path><path fill="currentColor" d="M3.25 10v2c0 .69.56 1.25 1.25 1.25h7c.69 0 1.25-.56 1.25-1.25v-2h1.5v2a2.75 2.75 0 01-2.75 2.75h-7A2.75 2.75 0 011.75 12v-2h1.5z"></path>';
const DL_SHARE = 'button > svg > path[d^="M20.25 12.75V20.25H3.75"]', dlPages = new Map();
/* fiche du titre de la page : lue une fois par adresse ; seuls les titres gratuits et téléchargeables ont le bouton */
function dlPage(path, then) {
  let r = dlPages.get(path);
  if (!r) {
    if (dlPages.size > 60) dlPages.delete(dlPages.keys().next().value);
    dlPages.set(path, r = { t: null, ok: false, wait: [] });
    api('resolve', { url: 'https://soundcloud.com' + path }, 1).then(t => {
      r.t = t; r.ok = !!t && t.kind === 'track' && !goPaid(t) && dlPick(t).length > 0;
    }, () => { dlPages.delete(path); }).then(() => { const w = r.wait; r.wait = null; for (const f of w) f(); });
  }
  if (r.wait) { r.wait.push(then); return null; }
  return r;
}
const dlPath = l => { const p = l.pathname.replace(/^\/n(?=\/)/, '').replace(/\/+$/, ''), s = p.split('/').filter(Boolean); return (s.length === 2 || (s.length === 3 && /^s-/.test(s[2]))) && !SC_RESERVED.has(s[0]) && !/^(?:sets|likes|tracks|albums|reposts|popular-tracks|followers|following|comments|toptracks|spotlight)$/.test(s[1]) ? p : ''; };
function dlMake(sh, cls, html, t) {
  const b = sh.cloneNode(true), label = tr('dlGet');
  for (const a of ['id', 'aria-describedby', 'aria-haspopup', 'aria-owns', 'aria-expanded', 'aria-controls']) b.removeAttribute(a);
  b.classList.remove('sc-button-share', 'sc-button-active', 'Mui-focusVisible'); b.classList.add('cf-dl', ...cls);
  for (const x of b.querySelectorAll('.MuiTouchRipple-root')) x.remove();
  b.querySelector('svg').innerHTML = html; b.title = label; b.setAttribute('aria-label', label);
  const l = b.querySelector('.sc-button-label'); if (l) l.textContent = label;
  b.cfT = t;
  b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); dlTrack(b.cfT); });
  b.addEventListener('focus', () => { if (b.matches(':focus-visible') && b.classList.contains('MuiButtonBase-root')) b.classList.add('Mui-focusVisible'); });
  b.addEventListener('blur', () => b.classList.remove('Mui-focusVisible'));
  return b;
}
/* d : document de la nouvelle page (cadre) ou de la page classique */
function dlRow(d) {
  const w = d.defaultView; if (!w) return;
  const p = dlOn() ? dlPath(w.location) : '', r = p && dlPage(p, () => dlRow(d));
  const mine = [...d.querySelectorAll('.cf-dl')], keep = new Set();
  if (r && r.ok) {
    const put = (sh, cls, html, native) => {
      const row = sh.parentElement; let b = mine.find(x => x.parentElement === row);
      if (sh.disabled || [...row.children].some(x => x !== b && !x.disabled && native(x))) return;
      if (!b) b = dlMake(sh, cls, html, r.t);
      b.cfT = r.t; keep.add(b); if (b.nextElementSibling !== sh) row.insertBefore(b, sh);
    };
    for (const g of d.querySelectorAll(DL_SHARE)) { const sh = g.closest('button'), row = sh && sh.parentElement; if (row && row.querySelectorAll(':scope > button').length > 2) put(sh, [], DL_ICO, x => !!x.querySelector && !!x.querySelector('path[d^="M12.75 3v15.44"]')); }
    for (const sh of d.querySelectorAll('.listenEngagement__actions .sc-button-group > .sc-button-share')) put(sh, [], DL_ICO16, x => x.classList.contains('sc-button-download'));
  }
  for (const b of mine) if (!keep.has(b)) b.remove();
}
/* la nouvelle page se redessine seule : on repasse après chaque changement, jamais plus de cinq fois par seconde */
function dlWatch(d) {
  let t = 0; const go = () => { t = 0; try { dlRow(d); } catch (e) { console.warn('[cloudFM] téléchargement', e); } };
  new (d.defaultView.MutationObserver)(() => { if (!t) t = setTimeout(go, 200); }).observe(d.body, { childList: true, subtree: true });
  go();
}
function dlRefresh() {
  dlRow(document);
  for (const f of document.querySelectorAll('iframe[src*="/n/"]')) try { if (f.contentDocument && f.contentDocument.body) dlRow(f.contentDocument); } catch (e) {}
}
