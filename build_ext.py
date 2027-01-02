import json, math, os, re, shutil, struct, zipfile, zlib

VERSION = '1.2.0'
DIR = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(DIR) if os.path.basename(DIR) == 'extension-source' else DIR
BASE_HTML = os.path.join(DIR, 'base_template.html')
src = open(BASE_HTML if os.path.exists(BASE_HTML) else os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
rd = lambda f: open(os.path.join(DIR, f), encoding='utf-8').read()

def sl(a, b, s=src, inc=False):
    assert s.count(a) >= 1, ('debut', a)
    i = s.index(a)
    j = s.index(b, i + 1)
    return s[i:j + (len(b) if inc else 0)]

def rep(s, *prs):
    for a, b in prs:
        assert a in s, ('absent', a[:80])
        s = s.replace(a, b)
    return s

# --- moteur audio (DSP dédié cloudFM avec réverb stéréo + platine live)
dsp = rd('dsp_radio.js').rstrip() + '\n\n' + rd('dsp_live.js').lstrip()
dsp = re.sub(r'(?m)^\s*//.*$', '', dsp)
dsp = re.sub(r'(?m)^[ \t]+', '', dsp)
dsp = re.sub(r'\n{2,}', '\n', dsp).strip()

i18n_js = rd('i18n.js').rstrip() + '\n'
i18n_embed = re.sub(r'/\*[\s\S]*?\*/', '', i18n_js)
i18n_embed = re.sub(r'(?m)^[ \t]+', '', i18n_embed)
i18n_embed = re.sub(r'\n{2,}', '\n', i18n_embed).strip() + '\n'

# --- styles
css = (
    sl(':root{', '*{box-sizing').replace(':root{', ':host{', 1)
    + sl('*{box-sizing', 'html,body{')
    + sl('button{font:inherit', '.app{')
    + sl('.brand{', '.nav{')
    + sl('.card{background', '.deck-left{')
    + sl('.tag{', '.change{')
    + sl('.title{', '.wave{')
    + sl('.ib{width', '.vol{')
    + sl('/* vinyle */', '/* mesures */')
    + sl('.mh{', '.vsep{')
    + sl('/* ---------- Radio Pro', '/* aide / toast')
    + sl('/* aide / toast', '.drop{')
)
side = sl('[hidden]{display:none!important}', '.vinyl.grab{cursor:grabbing}', inc=True)
css += re.sub(r'(?m)^\.(side|stage|sidein|qcard|now|nowt)\b[^\n]*\n', '', side) + '\n' + rd('panel.css') + '\n' + rd('themes.css')

css = rep(
    css,
    ('/* ---------- Radio Pro', '/* ---------- cloudFM'),
    ('--bg:#0c0c0c; --card:#1a1b1d; --card-top:#1c1d1f; --deep:#131415; --line:#242628; --hair:rgba(255,255,255,.05);',
     '--bg:#121212; --card:#121212; --card-top:#121212; --deep:#121212; --line:#2a2a2a; --hair:rgba(255,255,255,.08);'),
    ('--lime:#c7f557; --lime2:#b5e35a; --lime-bg:#2f331d; --lime-bd:rgba(199,245,87,.22);',
     '--accent:#ff5500; --accent2:#ff5500; --accent-bg:rgba(255,85,0,.14); --accent-bd:rgba(255,85,0,.38);'),
    ('rgba(20,35,0,.16)', 'rgba(45,14,0,.20)'),
    ('#b7d84f 0%,#a5c745 38%,#93b532 70%,#86a72a 100%', '#ff6614 0%,#ff5500 38%,#e04800 72%,#bd3900 100%'),
    ('rgba(230,255,160,.18)', 'rgba(255,205,155,.20)'),
    ('-30px 10px 60px -10px rgba(0,0,0,.6)', '-8px 4px 16px -6px rgba(0,0,0,.32)'),
    ('#c8e86a 28% 33%,#a5c745 34% 60%,#93b532 78%,#86a72a 100%', '#ff7426 28% 33%,#ff5500 34% 60%,#d94400 78%,#b33600 100%'),
    ('#2b3410', '#4a1c04'),
    ('#6d7360', '#7a5b48'),
    ('#9dbb52', '#d95514'),
    ('linear-gradient(180deg,#1b1c1e,rgba(27,28,30,0))', 'linear-gradient(180deg,#121212,rgba(18,18,18,0))'),
    ('linear-gradient(0deg,#1a1b1d,rgba(26,27,29,0))', 'linear-gradient(0deg,#121212,rgba(18,18,18,0))'),
    ('box-shadow:0 0 0 3px #1b1c1e', 'box-shadow:0 0 0 3px #121212'),
    ('background:#17181a', 'background:#181818'),
    ('background:#0f1010', 'background:#1a1a1a'),
    ('background:#2a2b2d', 'background:#303030'),
    ('border-color:#36383a', 'border-color:#404040'),
    ('border:2.5px solid #1a1b1d', 'border:2.5px solid #121212'),
    ('@media (max-height:820px){.eqc{--eqh:92px}}\n', ''),
    ('input[type=range]{-webkit-appearance:none;appearance:none;height:16px;background:transparent;margin:0;cursor:pointer;--p:50%}',
     'input[type=range]{-webkit-appearance:none;appearance:none;height:16px;background:transparent;margin:0;cursor:pointer;--p0:0%;--p1:50%}'),
    ('background:linear-gradient(90deg,var(--lime) 0 var(--p),#2f3133 var(--p) 100%)',
     'background:linear-gradient(90deg,var(--trk,#303030) 0 var(--p0),var(--accent) var(--p0) var(--p1),var(--trk,#303030) var(--p1) 100%)'),
    ('background:var(--lime);color:#11140b;font-size:12.5px',
     'background:#ff5500;color:#fff;font-size:12.5px'),
    ('.lybox{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none;overflow-anchor:none}\n.lybox::-webkit-scrollbar{display:none}',
     '.lybox{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;overflow-anchor:none}'),
)
css = (
    css.replace('var(--lime-bg)', 'var(--accent-bg)')
    .replace('var(--lime-bd)', 'var(--accent-bd)')
    .replace('var(--lime2)', 'var(--accent2)')
    .replace('var(--lime)', 'var(--accent)')
    .replace('rgba(199,245,87,', 'rgba(255,85,0,')
    .replace('rgba(240,255,190,', 'rgba(255,215,175,')
    .replace('rgba(10,25,0,', 'rgba(40,12,0,')
    .replace('#c7f557', '#ff5500')
)
css = re.sub(r'/\*[\s\S]*?\*/', '', css)
css = re.sub(r'(?m)^[ \t]+|[ \t]+$', '', css)
css = re.sub(r'\n+', '\n', css).strip()

# --- page HTML (textes courts + data-i + ajout préréglages nommés directement dans l'onglet Égaliseur)
ly = sl('<form class="lybar"', '</section>')
find = sl('<button class="ib" id="lyFind"', '</button>', inc=True)
ly_exp = (
    '<button class="ly-exp" id="lyExp" type="button" aria-expanded="false" aria-label="Expand lyrics">'
    '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'
    '<path d="M12 5 4.5 14h15z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>'
    '<rect x="4.5" y="17" width="15" height="2.4" rx="1.2" fill="currentColor" stroke="none"/>'
    '</svg></button>'
)
ly_tr = (
    '<button class="ib ly-tr" id="lyTrans" type="button" aria-pressed="false" aria-label="Translate">'
    '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'
    '<path d="M4 5.5h11M9.5 3.5v2M6.5 5.5c.4 3.4 2.3 6.2 5.5 8M12.5 5.5c-.8 3.2-3 6-6.5 7.8"/>'
    '<path d="M13.5 19.5 17 11l3.5 8.5M14.7 16.8h4.6"/>'
    '</svg><span data-i="translate">Traduire</span></button>'
)
ly_ph = (
    '<button class="ib ly-tr" id="lyPhon" type="button" aria-pressed="false" aria-label="Phonetic">'
    '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'
    '<path d="M4 17.5V7a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 7v7a2.5 2.5 0 0 1-2.5 2.5H9l-5 3.5Z"/>'
    '<path d="M8.5 10.5v1M12 8.2v5.4M15.5 9.5v3"/>'
    '</svg><span data-i="phonetic">Phonétique</span></button>'
)
ly_fs = (
    '<button class="ib ly-fs-btn" id="lyFsBtn" type="button" data-it="fsLyrics" aria-label="Fullscreen lyrics">'
    '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'
    '<path d="M8 3.5H4.5a1 1 0 0 0-1 1V8M16 3.5h3.5a1 1 0 0 1 1 1V8M8 20.5H4.5a1 1 0 0 1-1-1V16M16 20.5h3.5a1 1 0 0 0 1-1V16"/>'
    '</svg></button>'
)
ly = ly_exp + '<div class="lytop"><div class="lytop-l"><h3 data-i="tLyrics">Paroles</h3>' + ly_fs + '</div><div class="lytop-a">' + ly_tr + ly_ph + find + '</div></div>' + ly
ly = rep(
    ly,
    ('>Chercher</button>', ' data-i="search">Chercher</button>'),
    ('>Suivre</button>', '><span data-i="follow">Suivre</span></button>'),
    ('>Paroles décalées ?</span>', ' data-i="lyOff">Décalage ?</span>'),
    ('>Caler</button>', ' data-i="lyCal">Caler</button>'),
)

eqh = rep(
    sl('<button class="sw eqsw" role="switch"', '>Avancé</button>', inc=True),
    ('>Avancé</button>', ' data-i="eqAdv">Avancé</button>'),
)
eq_body = rep(
    sl('<div class="eqs">', '</section>'),
    ('<div class="eqr"><select class="tin eqsel" aria-label="Préréglage de l\'égaliseur"></select><button class="lk eqflat" title="Remettre toutes les bandes à 0 dB">À plat</button></div>',
     '<div class="eqr">'
     '<select class="tin eqsel" id="eqSel1" aria-label="Preset"></select>'
     '<input class="tin" id="eqName1" maxlength="32" hidden>'
     '<button class="ib pre-ib" id="eqSave1" type="button" aria-label="Save"><svg class="i" viewBox="0 0 24 24"><path d="M5 3.5h11.5L20.5 7.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5Z"/><path d="M7.5 3.5v5h8v-5M7 20.5v-7h10v7"/></svg></button>'
     '<button class="ib pre-ib" id="eqDel1" type="button" aria-label="Delete"><svg class="i" viewBox="0 0 24 24"><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10.2 10.5v5.5M13.8 10.5v5.5"/></svg></button>'
     '<button class="lk eqflat" type="button" data-i="eqFlat">À plat</button>'
     '</div>'),
)
eq = '<div id="eqc" class="eqc"><div class="eqh2"><h3 data-i="tEq">Égaliseur</h3>' + eqh + '</div>' + eq_body + '</div>'

crop_btn = rep(sl('<button class="reset" id="cropAll"', '</button>', inc=True), ('Tout garder</button>', '<span data-i="cropKeepAll">Tout garder</span></button>'))
crop_in = rep(
    sl('<div class="cpin">', '</section>'),
    ('<span>Début</span>', '<span data-i="cropStart">Début</span>'),
    ('<span>Fin</span>', '<span data-i="cropEnd">Fin</span>'),
    ('>Ici</button>', ' data-i="cropHere">Ici</button>'),
)
crop = '<div id="crop" class="crop off"><div class="crh"><h3 data-i="tCrop">Découpe</h3>' + crop_btn + '</div>' + crop_in + '</div>'
crop = re.sub(r'<button class="pill on" id="cropExp".*?</button>', '', crop, flags=re.S)

eqm = rep(
    sl('<div class="modal" id="eqm"', '<div class="modal" id="help"'),
    ('Égaliseur avancé</h2>', '<span data-i="eqAdvTitle">Égaliseur avancé</span></h2>'),
    ('aria-label="Activer l\'égaliseur" title="Activer ou couper l\'égaliseur"', 'aria-label="EQ"'),
    ('<button class="x" id="eqX" aria-label="Fermer">×</button>',
     '<button class="ib x" id="eqX" type="button" aria-label="Close"><svg class="i" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button>'),
    ('>Préréglage</label>', ' data-i="preset">Préréglage</label>'),
    ('placeholder="Nom du préréglage" aria-label="Nom du préréglage"', 'placeholder="Name…" aria-label="Preset"'),
    ('title="Enregistrer ce réglage" aria-label="Enregistrer ce réglage"', 'data-it="save"'),
    ('title="Supprimer ce préréglage" aria-label="Supprimer ce préréglage"', 'data-it="del"'),
    ('>Réinitialiser</button>', ' data-i="reset">Réinitialiser</button>'),
    ('id="eqSafe" title="Baisse un peu le volume quand tu pousses des bandes, pour garder un son propre">Volume auto</button>',
     'id="eqSafe" data-i="eqSafe">Volume auto</button>'),
    ('<div class="sel2" title="Choisis les bandes modifiées par les outils de droite">', '<div class="sel2">'),
    ('>Début</label>', ' data-i="eqStart">Début</label>'),
    ('>Étendue</label>', ' data-i="eqRange">Étendue</label>'),
    ('data-k="up" title="Tout monter"', 'data-k="up" data-it="eqTUp"'),
    ('data-k="lo" title="Pencher vers les graves"', 'data-k="lo" data-it="eqTLo"'),
    ('data-k="hill" title="Bosse au milieu"', 'data-k="hill" data-it="eqTHill"'),
    ('data-k="hi" title="Pencher vers les aigus"', 'data-k="hi" data-it="eqTHi"'),
    ('data-k="down" title="Tout baisser"', 'data-k="down" data-it="eqTDown"'),
    ('data-k="soft" title="Adoucir la courbe"', 'data-k="soft" data-it="eqTSoft"'),
    ('data-k="dip" title="Creux au milieu"', 'data-k="dip" data-it="eqTDip"'),
    ('data-k="flip" title="Inverser la courbe"', 'data-k="flip" data-it="eqTFlip"'),
    ('<span>Bandes</span>', '<span data-i="eqBands">Bandes</span>'),
    ('<span>Double-clic sur une bande : 0 dB</span><span>Préréglage actuel : <b id="eqCur"></b></span>',
     '<span>×2 = 0 dB</span><span><span data-i="eqCur">Actuel</span> : <b id="eqCur"></b></span>'),
)

html = re.sub(r'<!-- (@@(?:GO|STD)_(?:START|END)@@) -->', r'/* \1 */', rd('panel.html'))
for k, v in dict(LYRICS=ly, EQ=eq, CROP=crop, EQM=eqm).items():
    html = html.replace('@@' + k + '@@', v)
html = html.replace('class="view scr eqc" id="v-e"', 'class="view scr" id="v-e"').replace('class="view scr crop off" id="v-c"', 'class="view scr" id="v-c"')
html = re.sub(r'<!--[\s\S]*?-->', '', html)
html = re.sub(r'\n\s+', '\n', html)
html = re.sub(r'>\s+<', '><', html).strip()

# --- code JS
js = rd('panel.js')
B = lambda s: s.rstrip() + '\n'
ael = ('document.activeElement', 'root.activeElement')
lvs = B(sl("[-48, -36, -24", "const F_LO"))
nam = B(rep(sl('const NOISE =', '/* ---------- bibliothèque'), ('fader fm', 'fader fm|cloudfm'))) + """function escRe(s) { return String(s).replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&'); }
function lySearchParts(tr) {
  if (!tr) return { artist: '', title: '', q: '' };
  const rawArt = String(tr.artist || tr.by || '').trim();
  const baseTitle = bare(tr.title || tr.show || '');
  if (!rawArt || !baseTitle) return { artist: rawArt, title: baseTitle, q: [rawArt, baseTitle].filter(Boolean).join(' ') };
  const parts = rawArt.split(/\\s*(?:,|&|;|\\/|×|\\+|\\band\\b|\\bfeat\\.?|\\bft\\.?|\\bfeaturing\\b|\\bwith\\b|\\bw\\/|\\/w|\\bx\\b)\\s*/i)
    .map(p => p.trim()).filter(p => p.length >= 2);
  const titleN = ' ' + norm(baseTitle) + ' ';
  const matched = parts.filter(p => { const pn = norm(p); return pn.length >= 2 && titleN.includes(' ' + pn + ' '); });
  if (!matched.length) return { artist: rawArt, title: baseTitle, q: [rawArt, baseTitle].filter(Boolean).join(' ') };
  let cleaned = baseTitle;
  // Supprime un suffixe de collab (/w, w/, with, feat., ft., featuring, prod.) quand il répète un artiste déjà présent
  const colM = /\\s+(?:\\/w|w\\/|with|feat\\.?|ft\\.?|featuring|prod\\.?\\s*(?:by)?)\\s+(.+)$/i.exec(cleaned);
  if (colM) {
    const tailN = ' ' + norm(colM[1]) + ' ';
    if (matched.some(p => tailN.includes(' ' + norm(p) + ' '))) cleaned = cleaned.slice(0, colM.index);
  }
  // Supprime les noms d'artistes dupliqués restants + connecteurs immédiatement adjacents
  for (const p of matched.slice().sort((a, b) => b.length - a.length)) {
    const re = new RegExp('(^|[\\\\s,&/+×\\\\-–—(])' + escRe(p) + '(?=$|[\\\\s,&/+×\\\\-–—)])', 'gi');
    cleaned = cleaned.replace(re, '$1');
  }
  cleaned = cleaned
    .replace(/\\s+(?:\\/w|w\\/|with|feat\\.?|ft\\.?|featuring|prod\\.?|by|&|\\+|×|x|,|\\/|[-–—])\\s*$/gi, '')
    .replace(/^(?:\\/w|w\\/|with|feat\\.?|ft\\.?|featuring|&|\\+|×|x|,|\\/|[-–—])\\s+/gi, '')
    .replace(/\\s*(?:,|&|\\+|×|[-–—])\\s*(?=(?:,|&|\\+|×|[-–—]|$))/g, ' ')
    .replace(/\\s+/g, ' ')
    .replace(/^[\\s,&/+×\\-–—]+|[\\s,&/+×\\-–—]+$/g, '')
    .trim();
  const finalTitle = cleaned || baseTitle;
  return { artist: rawArt, title: finalTitle, q: [rawArt, finalTitle].filter(Boolean).join(' ') };
}
"""
srt = B(rep(sl('function sortable(list, move)', "sortable($('qList')"), ("list.querySelectorAll('.row')", "list.querySelectorAll('.row.sort')")))

# Paroles multi-sources + textes courts i18n
lyr = sl('const L = { id: null', '/* ---------- vumètres')
env = sl("/* Calage par l'audio", '// décalage à appliquer', lyr)
lyr = lyr.replace(env, '')
ao = sl('// décalage à appliquer', 'const firstT', lyr)
lyr = lyr.replace(ao, 'const autoOff = () => 0;\n')
old_lrc_fn = sl('async function lrclib(params, signal)', 'function parseLrc(s)', lyr)
lyr = lyr.replace(old_lrc_fn, "async function lrclib(params, signal) { return await fetchMultiLyrics(params, signal); }\n")
old_af = sl('async function autoFind(tr, signal)', 'const keep =', lyr)
new_af = """async function autoFind(tr, signal, fresh) {
  const D = lyDur(tr), pool = [], seenId = new Set(), sp = lySearchParts(tr), t0 = sp.title, a0 = bare(sp.artist);
  const pairs = [];
  if (sp.artist) pairs.push([sp.artist, t0], [t0, sp.artist]);
  else pairs.push(['', t0]);
  if (tr.alt) pairs.push([tr.alt, t0]);
  const push = list => {
    for (const r of list || []) {
      if (!r || seenId.has(r.id)) continue;
      let sc = null;
      for (const [a, x] of pairs) { const s = rate_(r, a, x, D); if (s != null && (sc == null || s > sc)) sc = s; }
      if (sc != null) { seenId.add(r.id); pool.push({ r, s: sc }); }
    }
  };
  const q0 = sp.q || [a0, t0].filter(Boolean).join(' ');
  const req0 = a0 ? { track_name: t0, artist_name: a0, q: q0, duration: D, fresh: !!fresh } : { track_name: t0, q: t0, duration: D, fresh: !!fresh };
  push(await lrclib(Object.assign({ mode: 'lrclib' }, req0), signal));
  let b = best(pool, tr);
  if (b && b.r.syncedLyrics && (!b.r.duration || Math.abs(b.r.duration - D) <= 10)) return b.r;
  push(await lrclib(Object.assign({ mode: 'fallback' }, req0), signal));
  if (!pool.length && tr.alt) {
    const qa = [bare(tr.alt), t0].filter(Boolean).join(' ');
    push(await lrclib({ track_name: t0, artist_name: bare(tr.alt), q: qa, duration: D, mode: 'all', fresh: !!fresh }, signal));
  }
  b = best(pool, tr);
  if (!b) return null;
  if (!b.r.syncedLyrics && !b.r.plainLyrics && b.r.geniusUrl) {
    const txt = await fetchGeniusLyrics(b.r.geniusUrl, signal);
    if (txt) { b.r.plainLyrics = txt; return b.r; }
    const b2 = best(pool.filter(x => x.r.syncedLyrics || x.r.plainLyrics), tr);
    return b2 && b2.r;
  }
  return b.r;
}
"""
lyr = lyr.replace(old_af, new_af)
old_bar = sl("$('lyBar').addEventListener('submit'", "/* ---------- vumètres", lyr + "/* ---------- vumètres")
new_bar = """$('lyBar').addEventListener('submit', async e => {
  e.preventDefault(); const q = $('lyQ').value.trim(), tr = lyTr(), box = $('lyRes'), tok = ++findTok; if (!q) return;
  if (!tr) return;
  box.textContent = ''; box.append(h('div', 'empty', cfT(S.lang, 'loading'))); box.hidden = false;
  try {
    let rs = await lrclib({ q, duration: lyDur(tr), mode: 'manual' }); if (tok !== findTok) return;
    rs = rs.filter(r => r.syncedLyrics || r.plainLyrics || r.geniusUrl);
    const D = lyDur(tr);
    const score = r => {
      const rel = Math.max(sim(r.artistName + ' ' + r.trackName, q), sim(r.trackName, q));
      const dB = r.duration && D ? Math.max(0, 1 - Math.abs(r.duration - D) / 20) * 0.25 : 0.1;
      return rel + dB + (r.syncedLyrics ? 0.45 : r.source === 'Genius' ? 0.38 : 0);
    };
    const bySrc = new Map();
    for (const r of rs) { const k = r.source || 'LRCLIB'; if (!bySrc.has(k)) bySrc.set(k, []); bySrc.get(k).push(r); }
    rs = [];
    for (const arr of bySrc.values()) { arr.sort((a, b) => score(b) - score(a)); rs.push(...arr.slice(0, 5)); }
    rs.sort((a, b) => score(b) - score(a));
    box.textContent = '';
    if (!rs.length) { box.append(h('div', 'empty', cfT(S.lang, 'lyNotFound'))); return; }
    for (const r of rs) {
      const w = h('div', 'row'), m = h('button', 'rm'); m.type = 'button';
      const isGn = r.source === 'Genius';
      const bdCls = 'bd' + (r.syncedLyrics ? '' : isGn ? ' gn' : ' pl');
      const bdTxt = isGn ? 'Genius' : (r.syncedLyrics ? 'SYNC' : 'TXT') + (r.source ? ' · ' + r.source : '');
      m.append(names(r.trackName, r.artistName), h('span', bdCls, bdTxt)); m.title = r.albumName || '';
      m.addEventListener('click', async () => {
        closeFind();
        if (lyAbort) lyAbort.abort();
        if (!r.syncedLyrics && !r.plainLyrics && r.geniusUrl) {
          lyAbort = new AbortController(); const ab = lyAbort;
          lyClear(); $('lySk').hidden = false;
          const txt = await fetchGeniusLyrics(r.geniusUrl, ab.signal);
          if (ab.signal.aborted || L.id !== tr.id) return;
          if (!txt) { lyMsg(cfT(S.lang, 'lyNotFound'), r.trackName, cfT(S.lang, 'search'), openFind); return; }
          r.plainLyrics = txt;
        }
        useLyrics(tr, r); if (L.id === tr.id) lyShow(tr);
      });
      w.append(m, h('span', 'rd', r.duration ? fmtT(r.duration) : '')); box.append(w);
    }
    box.scrollTop = 0;
  } catch (err) { if (tok !== findTok) return; box.textContent = ''; box.append(h('div', 'empty', cfT(S.lang, 'lyNotFound'))); }
});
"""
lyr = lyr.replace(old_bar, new_bar)
lyr = rep(
    lyr,
    ("const dd = Math.abs((r.duration || 0) - D);", "const dd = r.duration ? Math.abs(r.duration - D) : 10;"),
    ("if (r.instrumental || !(r.syncedLyrics || r.plainLyrics)) return null;",
     "if (r.instrumental || !(r.syncedLyrics || r.plainLyrics || r.geniusUrl)) return null;"),
    ("if (a ? st < 0.6 || sa < 0.5 : st < 0.95 || dd > 3) return null;",
     "if (a ? st < 0.6 || sa < 0.5 : st < 0.9 || (r.duration && dd > 5)) return null;"),
    ("split(/\\s*(?:,|&|\\/|;|\\bfeat\\.?|\\bft\\.?|\\bx\\b)\\s*/i)",
     "split(/\\s*(?:,|&|\\/|;|×|\\band\\b|\\bfeat\\.?|\\bft\\.?|\\bx\\b)\\s*/i)"),
    ("const r = await autoFind(tr, ab.signal);", "const r = await autoFind(tr, ab.signal, force);"),
    ("const note = v => (A.id === tr.id && v[0].r.syncedLyrics ? fitScore(parseLrc(v[0].r.syncedLyrics), tr.k, tr.o0) : 0) + v.length * 0.05;", "const note = v => v.length;"),
    ("// plusieurs calages se valent : l'audio départage, sinon la majorité", "// plusieurs calages se valent : la majorité l'emporte"),
    ("const keep = r => ({ id: r.id, title: r.trackName, artist: r.artistName, dur: r.duration, synced: r.syncedLyrics || '', plain: r.plainLyrics || '' });",
     "const keep = r => ({ id: r.id, title: r.trackName, artist: r.artistName, dur: r.duration || 0, synced: r.syncedLyrics || '', plain: r.plainLyrics || '', source: r.source || 'LRCLIB' });"),
    ("else lyMsg('Pas de paroles trouvées', `Rien pour « ${[tr.artist, tr.title].filter(Boolean).join(' - ')} ». Essaie avec un autre nom.`, 'Chercher autrement', openFind);",
     "else lyMsg(tr('lyNotFound'), [tr_.artist, tr_.title].filter(Boolean).join(' - '), tr('search'), openFind);".replace('tr_.', 'tr.')),
    ("lyMsg('Paroles indisponibles', navigator.onLine === false ? 'Tu es hors ligne.' : 'Le site de paroles ne répond pas.', 'Réessayer', () => lyLoad(tr, true));",
     "lyMsg(tr('lyNotFound'), '', tr('lyRetry'), () => lyLoad(tr, true));"),
    ("if (!L.synced) f.append(h('p', 'lynote', 'Paroles non synchronisées : elles ne défilent pas toutes seules.'));",
     "if (!L.synced) f.append(h('p', 'lynote', tr('lyPlain')));"),
    ("Paroles : lrclib.net · ${y.artist} - ${y.title}", "${y.source || 'LRCLIB'} · ${y.artist} - ${y.title}"),
    ("const far = Math.abs(y.dur - D) > 4; $('lyFtTxt').textContent = tr.auto ? 'Calées d’après l’audio, à vérifier.' : far ? `Version de ${fmtT(y.dur)} : à caler ?` : 'Paroles décalées ?'; $('lyFtTxt').title = far ? `Ces paroles viennent d'une version de ${fmtT(y.dur)}, ton son dure ${fmtT(D)}.` : '';",
     "$('lyFtTxt').textContent = tr('lyOff');"),
    ("if (!ms || Math.abs(d) < 0.5 || document.hidden) return;", "if (!ms || !effSmoothLy() || Math.abs(d) < 0.5 || document.hidden) return;"),
    ("toast('Paroles calées')", "toast(tr('synced'))"),
    ("$('lyCal').textContent = v ? 'Annuler' : 'Caler'; if (v) { $('lyFtTxt').textContent = 'Clique la ligne que tu entends.'; lyBounds(); }",
     "$('lyCal').textContent = v ? tr('cancel') : tr('lyCal'); if (v) { $('lyFtTxt').textContent = tr('lyClickLine'); lyBounds(); }"),
    ("$('lyQ').value = tr ? [tr.artist, bare(tr.title)].filter(Boolean).join(' ') : '';",
     "$('lyQ').value = tr ? lySearchParts(tr).q : '';"),
    ("$('lyFtTxt').textContent = 'Paroles décalées ?';", "$('lyFtTxt').textContent = tr('lyOff');"),
)
# Évite le conflit de nom entre le paramètre `tr` dans lyLoad/lyShow/autoFind et notre fonction globale `tr(k)` !
# Remplace les occurrences de `tr(` ajoutées par `cfT(S.lang, ` dans `lyr` pour zéro shadowing !
lyr = lyr.replace("tr('", "cfT(S.lang, '")

crp = rep(
    sl('const cropCv =', '/* ---------- égaliseur'),
    ('t / A.rate * 10', 't * 10'),
    ("parseFloat(m[2].replace(',', '.'))) * A.rate", "parseFloat(m[2].replace(',', '.')))"),
    ('!!A.buf', '!!A.id'),
    ('!A.buf', '!A.id'),
    ael,
    (" * (ev.shiftKey ? 1 : 0.1) * A.rate", " * (ev.shiftKey ? 1 : 0.1)"),
    (" * (e.shiftKey ? 10 : 1) * A.rate", " * (e.shiftKey ? 10 : 1)"),
    ("full = calcPeaks(n, 0, dur())", "full = calcPeaks(n)"),
    ("{ pick('play'); return; }", "return;"),
    ("$('cropExp').addEventListener('click', () => exportSound(S.mode === 'radio'));\n", ""),
    ("'#a9cf4b'", "'#ff7426'"),
    ("g.fillStyle = !A.id ? '#2b2e2f' : t >= C_.a && t <= C_.b ? '#ff7426' : '#3f4344';",
     "const _p = thPal(); g.fillStyle = !A.id ? _p.cw0 : t >= C_.a && t <= C_.b ? _p.cwOn : _p.cwOff;"),
    ("n.textContent = 'Gardé ';", "n.textContent = tr('cropKept') + ' ';"),
)
crp = rep(crp, (sl('function commitCut() {', 'for (const [i, k]', crp), """function commitCut() {
  if (!A.id) return; const p = pos(), D = dur(); A.a = C_.a; A.b = C_.b;
  if (A.a <= 0.001 && A.b >= D - 0.001) { delete CUTS[A.id]; if (A.autoCut) autoCutSkip.add(A.id); A.autoCut = false; }
  else { A.autoCut = false; autoCutSkip.delete(A.id); CUTS[A.id] = [+A.a.toFixed(2), A.b >= D - 0.001 ? null : +A.b.toFixed(2)]; }
  store('cloudfm.coupes.v1', CUTS);
  if (p < A.a - 0.05 || p > A.b - 0.05) seek(A.a); cropUI(); lyBounds(); kick();
}
"""))
fit = sl('function fit(cv)', 'function calcPeaks')
crp = 'const BAR = 2.5;\n' + B(fit) + crp

eqp = rep(
    sl('const EQ_F = [22', 'function eqSync()', src[src.index('/* ---------- égaliseur : 20'):]),
    ("localStorage.getItem('faderfm.eq.v1') || '{}'", "localStorage.getItem('cloudfm.eq.v1') || localStorage.getItem('radiopro.eq.v1') || '{}'"),
)
equ = rep(
    sl('function eqSync()', '/* ---------- scratch'),
    ('faderfm.eq.v1', 'cloudfm.eq.v1'),
    ('document.querySelectorAll', 'root.querySelectorAll'),
    ("'#c7f557'", "thPal().eq"),
    ("'rgba(199,245,87,.34)'", "thPal().eqA"),
    ("'rgba(199,245,87,.02)'", "thPal().eqB"),
    ("g.fillStyle = 'rgba(255,255,255,.07)';", "g.fillStyle = thPal().grid;"),
    ("g.fillStyle = 'rgba(255,255,255,.06)';", "g.fillStyle = thPal().g2;"),
    ("g.strokeStyle = 'rgba(255,255,255,.55)';", "g.strokeStyle = thPal().tgt;"),
    ("return ys[i] * (1 + 2 * t) * (1 - t) ** 2 + H * m(i) * t * (1 - t) ** 2 + ys[i + 1] * t * t * (3 - 2 * t) + H * m(i + 1) * t * t * (t - 1);",
     "if (thPal().eqLinear) return ys[i] + (ys[i + 1] - ys[i]) * t;\n  return ys[i] * (1 + 2 * t) * (1 - t) ** 2 + H * m(i) * t * (1 - t) ** 2 + ys[i + 1] * t * t * (3 - 2 * t) + H * m(i + 1) * t * t * (t - 1);"),
    ("function plot(g, x0, x1, base, fy, on, lw) {\n  g.beginPath(); for (let x = x0; x <= x1; x += 1.5) g[x === x0 ? 'moveTo' : 'lineTo'](x, fy(x)); g.lineTo(x1, fy(x1)); g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = on ? thPal().eq : '#8b8f8b'; g.stroke();\n  g.lineTo(x1, base); g.lineTo(x0, base); g.closePath(); const gr = g.createLinearGradient(0, 0, 0, base); gr.addColorStop(0, on ? thPal().eqA : 'rgba(200,204,200,.22)'); gr.addColorStop(1, on ? thPal().eqB : 'rgba(200,204,200,.01)'); g.fillStyle = gr; g.fill();\n}",
     "function plot(g, x0, x1, base, fy, on, lw) {\n  const p = thPal();\n  g.save(); if (p.eqDash) g.setLineDash([6, 4]);\n  g.beginPath(); for (let x = x0; x <= x1; x += 1.5) g[x === x0 ? 'moveTo' : 'lineTo'](x, fy(x)); g.lineTo(x1, fy(x1)); g.lineWidth = lw; g.lineJoin = p.eqDash ? 'miter' : 'round'; g.strokeStyle = on ? p.eq : '#8b8f8b'; g.stroke();\n  if (!p.eqDash) { g.lineTo(x1, base); g.lineTo(x0, base); g.closePath(); const gr = g.createLinearGradient(0, 0, 0, base); gr.addColorStop(0, on ? p.eqA : 'rgba(200,204,200,.22)'); gr.addColorStop(1, on ? p.eqB : 'rgba(200,204,200,.01)'); g.fillStyle = gr; g.fill(); }\n  g.restore();\n}"),
    ("const big = [['Préampli', -24, 12, 0, 0.5, () => E.pre, v => { E.pre = r1(v); eqEdit(); }, [12, 6, 0, -6, -12, -18, -24], 'Volume avant l’égaliseur, en dB'], ['Largeur', 0, 3, 1, 0.1, () => E.w, v => { E.w = r1(v); eqUI(); }, [3, 2.5, 2, 1.5, 1, 0.5, 0], 'Combien d’octaves de bandes voisines suivent quand tu bouges une bande (0 : la bande seule)']].map(([l, lo, hi, zero, step, get, set, sc, tip]) => { const s = vslider($('eqb'), { label: l, lo, hi, zero, step, get, set }); s.c.title = tip; for (const v of sc) { const e = h('span', 'sc', (hi === 3 ? v.toFixed(1).replace('.', ',') : String(v)).replace('-', '−')); e.style.top = 20 + 210 * (1 - (v - lo) / (hi - lo)) + 'px'; s.c.append(e); } s.c.append(h('span', 'hz', l)); return s; });",
     "const EQ_PK = { 'Plat': 'eqFlat', 'Plus de basses': 'eqPBassUp', 'Moins de basses': 'eqPBassDn', 'Voix en avant': 'eqPVocal', 'Aigus brillants': 'eqPTreble', 'Électro': 'eqPElectro', 'Acoustique': 'eqPAcoustic', 'Petites enceintes': 'eqPSmall', 'Nuit': 'eqPNight', 'Voiture rock': 'eqPCar' };\n"
     "const eqPreLbl = n => (EQ_PK[n] ? tr(EQ_PK[n]) : n);\n"
     "const big = [['eqPre', -24, 12, 0, 0.5, () => E.pre, v => { E.pre = r1(v); eqEdit(); }, [12, 6, 0, -6, -12, -18, -24]], ['eqWidth', 0, 3, 1, 0.1, () => E.w, v => { E.w = r1(v); eqUI(); }, [3, 2.5, 2, 1.5, 1, 0.5, 0]]].map(([ik, lo, hi, zero, step, get, set, sc]) => { const s = vslider($('eqb'), { label: tr(ik), lo, hi, zero, step, get, set }); for (const v of sc) { const e = h('span', 'sc', (hi === 3 ? v.toFixed(1).replace('.', ',') : String(v)).replace('-', '−')); e.style.top = 20 + 210 * (1 - (v - lo) / (hi - lo)) + 'px'; s.c.append(e); } const lb = h('span', 'hz', tr(ik)); lb.dataset.i = ik; s.c.append(lb); return s; });"),
    ("if (!E.name) add(s, '', 'Personnalisé'); const g = h('optgroup'); g.label = 'Préréglages'; Object.keys(PRESETS).concat('Voiture rock').forEach(n => add(g, n));",
     "if (!E.name) add(s, '', tr('custom')); const g = h('optgroup'); g.label = tr('builtIn'); Object.keys(PRESETS).concat('Voiture rock').forEach(n => add(g, n, eqPreLbl(n)));"),
    ("m.label = 'Les miens';", "m.label = tr('myPresets');"),
    ("$('eqDel').disabled = !E.mine.some(p => p.name === E.name); $('eqCur').textContent = E.name || 'Personnalisé';",
     "const canDel = E.mine.some(p => p.name === E.name); $('eqDel').disabled = !canDel; if ($('eqDel1')) $('eqDel1').disabled = !canDel; $('eqCur').textContent = E.name ? eqPreLbl(E.name) : tr('custom');"),
    ("'Mon réglage '", "'EQ '"),
    ("toast(`« ${n} » enregistré`);", "toast(tr('saved'));"),
    ("toast('Ce nom est déjà pris, choisis-en un autre.');", "toast(n);"),
)

d1 = B(rep(
    sl('const LVL_SEG', 'function specBins'),
    ("const lvlCv = $('lvlCv'), specCv = $('specCv');", "const lvlCv = $('lvlCv');"),
    ("const tbuf = new Float32Array(2048);", "const tbuf = new Float32Array(1024);"),
    ("let fbuf = null, bins = null; const SPEC_N = 74; const specH = new Float32Array(SPEC_N);\n", ""),
    ("const SEG = Array.from({ length: LVL_SEG }, (_, i) => { const db = -48 + (i + 1) * 48 / LVL_SEG, c = (db > -3 ? [224, 96, 62] : db > -9 ? [232, 196, 84] : db > -18 ? [190, 226, 86] : [95, 223, 132]).join(); return { db, on: `rgb(${c})`, off: `rgba(${c},.11)` }; });",
     "const SEG = Array.from({ length: LVL_SEG }, (_, i) => { const db = -48 + (i + 1) * 48 / LVL_SEG; return { db, bi: db > -3 ? 0 : db > -9 ? 1 : db > -18 ? 2 : 3 }; });"),
    ("s.g.fillStyle = on ? SEG[i].on : SEG[i].off;",
     "const _tp = thPal(), _vc = _tp.vu[SEG[i].bi]; s.g.fillStyle = on ? `rgb(${_vc[0]},${_vc[1]},${_vc[2]})` : `rgba(${_vc[0]},${_vc[1]},${_vc[2]},${_tp.vuA})`;"),
))
d2 = B(rep(
    sl('function drawGR(dt)', '// petites barres'),
    ("    if (!S.pro) continue;                         // panneau fermé : rien à dessiner\n", ""),
    ("i === 5 ? '#f0a23a' : '#bfe85a'", "(i === 5 ? thPal().grL : thPal().gr)"),
    ("'rgba(255,255,255,.075)'", "thPal().grBg"),
)) + 'const txt = (e, s) => { if (e._t !== s) e.textContent = e._t = s; };'
sure = B(rep(sl('function sure(b, f)', 'const trackMenu'), ("b.textContent = 'Supprimer ?';", "b.textContent = tr('confirmDel');")))

for k, v in dict(LVLSCALE=lvs, NAMES=nam, SORTABLE=srt, LYRICS_JS=lyr, CROP_JS=crp, EQ_JS=sure + equ, DRAW1=d1, DRAW2=d2).items():
    assert '@@' + k + '@@' in js, k
    js = js.replace('@@' + k + '@@', v.strip())
assert '@@' not in re.sub(r'@@(?:GO|ACC_MGR|STD)_(?:START|END)@@', '', js + html)

util = (
    "const clamp = (v, a, b) => Math.min(b, Math.max(a, v));\n"
    "const fr = (v, d = 1) => v.toFixed(d).replace('.', ',').replace(/^-(0,0+)$/, '$1');\n"
    "const sgn = (v, d = 1) => (v > 0.0001 ? '+' : '') + fr(v, d);\n"
    "const num = n => String(n).replace(/\\B(?=(\\d{3})+$)/g, '\\u202f');\n"
)
q = lambda s: 'String.raw`' + s + '`' if '`' not in s and '${' not in s and '\\' not in s else json.dumps(s, ensure_ascii=False)
core_raw = rd('core.js')
bg_raw = rd('background.js')
bridge_raw = rd('bridge.js')
def compact_js(s):
    s = re.sub(r'(?m)^[ \t]+', '', s)
    s = re.sub(r'\n{2,}', '\n', s)
    return s
# Deux éditions : complète (Go- et changement de compte) et web store (tout le reste).
# Les blocs @@ACC_MGR_…@@ et @@GO_…@@ n'existent que dans la première, les blocs @@STD_…@@ que dans la seconde.
def strip_full(s, keep):
    for k, keep in (('ACC_MGR', keep), ('GO', keep), ('STD', not keep)):
        a, z = r'/\*\s*@@' + k + r'_START@@\s*\*/', r'/\*\s*@@' + k + r'_END@@\s*\*/'
        assert len(re.findall(a, s)) == len(re.findall(z, s)), 'Marqueurs ' + k
        s = re.sub(a + '|' + z, '', s) if keep else re.sub(a + r'[\s\S]*?' + z, '', s)
    return s
GO_ONLY = ('goMinus', 'goPlus', 'goLock', 'goPaid', 'findAlt', 'altNotFound', 'goSnip', 'realUrl', 'goAlt', 'GoPlayer', 'audius', 'youtube-nocookie', 'declarativeNetRequest', 'doubleclick', 'isUserAdConsumer', 'dlTrack', 'dlGet', 'dlRow', 'openAccountModal', 'cf-acc-link', 'chrome.cookies', 'accSwitch')
def check_store(name, s):
    for w in GO_ONLY:
        assert w not in s, f'{w} présent dans la version web store ({name})'
# textes du changement de compte : inutiles sans lui
def i18n_for(s, full):
    return s if full else re.sub(r"\bacc[A-Z]\w*: '(?:[^'\\]|\\.)*',[ ]?", '', s)
def build_radio_js(with_accounts):
    core_v = strip_full(core_raw, with_accounts)
    out = (
        "/* cloudFM pour SoundCloud */\n"
        "(() => {\n'use strict';\n"
        "if (window.__cloudFM) return; const CF = window.__cloudFM = {};\n"
        "const DSP = " + q(dsp) + ";\n"
        "const CSS_ = " + q(css) + ";\n"
        "const HTML_ = " + q(strip_full(html, with_accounts)) + ";\n"
        + util + i18n_for(i18n_embed, with_accounts) + compact_js(rd('phonetic.js')) + '\n' + compact_js(rd('ai_model.js')) + '\n' + compact_js(eqp)
        + compact_js(core_v).replace("if (document.readyState === 'loading')", "@@FIN@@if (document.readyState === 'loading')", 1)
    )
    out = out.replace('@@FIN@@', '\n'.join(compact_js(strip_full(rd(f), with_accounts)) for f in (('go_i18n.js', 'go.js', 'go_ads.js', 'go_dl.js') if with_accounts else ()) + ('menus.js', 'pages.js', 'search.js')) + '\n' + compact_js(strip_full(js, with_accounts)) + "\n/* ---------- ressources ---------- */\n", 1) + '})();\n'
    for bad in ('#c7f557', '#b5e35a', '#a9cf4b', '#bfe85a', '#2f331d', '#9dbb52', '#6d7360', '199,245,87', '95, 223, 132', '190, 226, 86', 'CloudFM'):
        assert bad not in out, f'Résidu interdit trouvé: {bad}'
    if not with_accounts:
        check_store('radio.js', out)
    return out

radio_std = build_radio_js(False)
radio_acc = build_radio_js(True)

def make_manifest(browser, with_accounts):
    perms = ["tabs", "scripting", "storage"]
    if with_accounts:
        perms += ["cookies", "declarativeNetRequestWithHostAccess"]
    cs = [
        {
            "matches": ["https://soundcloud.com/*"],
            "js": ["radio.js"],
            "run_at": "document_start",
            "world": "MAIN"
        },
        {
            "matches": ["https://soundcloud.com/*"],
            "js": ["bridge.js"],
            "run_at": "document_start",
        },
        {
            "matches": ["https://soundcloud.com/n/*"],
            "js": ["frame.js"],
            "run_at": "document_start",
            "all_frames": True,
            "world": "MAIN"
        }
    ]
    if browser == 'chrome':
        cs[1]["world"] = "ISOLATED"
    if not with_accounts:
        cs = [c for c in cs if c['js'] != ['frame.js']]  # n'existe que pour Go-
    m = {
        "manifest_version": 3,
        "name": "cloudFM",
        "short_name": "cloudFM",
        "version": VERSION,
        "description": "cloudFM · Radio FM, 20-band EQ, fullscreen & phonetic lyrics, custom themes, repeat, true shuffle & floating PiP for SoundCloud.",
        "permissions": perms,
        "host_permissions": [
            "https://*/*",
            "http://*/*",
            "https://soundcloud.com/*",
            "https://*.soundcloud.com/*",
            "https://lrclib.net/*",
            "https://genius.com/*",
            "https://music.163.com/*",
            "https://lyrics.kugou.com/*",
            "https://api.lyrics.ovh/*",
            "https://api.deezer.com/*",
            "https://songbpm.com/*",
            "https://translate.googleapis.com/*",
            "https://clients5.google.com/*"
        ],
        "web_accessible_resources": [
            {
                "resources": ["popup.html", "popup.css", "popup.js", "i18n.js"],
                "matches": ["http://*/*", "https://*/*"]
            }
        ],
        "icons": {
            "16": "icons/16.png",
            "48": "icons/48.png",
            "128": "icons/128.png"
        },
        "action": {
            "default_title": "cloudFM",
            "default_popup": "popup.html",
            "default_icon": {
                "16": "icons/16.png",
                "48": "icons/48.png",
                "128": "icons/128.png"
            }
        },
        "background": (
            {"scripts": ["background.js"]} if browser == 'firefox' else {"service_worker": "background.js"}
        ),
        "content_scripts": cs,
    }
    if browser == 'chrome':
        m["minimum_chrome_version"] = "111"
    else:
        m["browser_specific_settings"] = {
            "gecko": {
                "id": "cloudfm-accounts@ysn-e2k.github.io" if with_accounts else "cloudfm@ysn-e2k.github.io",
                "strict_min_version": "128.0",
                "data_collection_permissions": {
                    "required": ["none"]
                }
            }
        }
    return m

# --- Génération des nouvelles icônes cloudFM (nuage orange + 4 barres FM sculptées) ---
def write_png(path, w, h, rgba_rows):
    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)
    raw = b''.join(b'\x00' + bytes(row) for row in rgba_rows)
    png = (
        b'\x89PNG\r\n\x1a\n'
        + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0))
        + chunk(b'IDAT', zlib.compress(raw, 9))
        + chunk(b'IEND', b'')
    )
    open(path, 'wb').write(png)

def sdf_rrect(x, y, cx, cy, hw, hh, r):
    dx = abs(x - cx) - (hw - r)
    dy = abs(y - cy) - (hh - r)
    return math.hypot(max(dx, 0.0), max(dy, 0.0)) + min(max(dx, dy), 0.0) - r

def sdf_circle(x, y, cx, cy, r):
    return math.hypot(x - cx, y - cy) - r

def in_cloud(x, y):
    d1 = sdf_circle(x, y, 0.30, 0.57, 0.165)
    d2 = sdf_circle(x, y, 0.50, 0.43, 0.215)
    d3 = sdf_circle(x, y, 0.71, 0.56, 0.160)
    d4 = sdf_rrect(x, y, 0.505, 0.62, 0.275, 0.115, 0.09)
    return min(d1, d2, d3, d4) <= 0.0

def render_icon(size, out_dir):
    bars = [
        (0.32, 0.585, 0.032, 0.085),
        (0.44, 0.540, 0.032, 0.130),
        (0.56, 0.505, 0.032, 0.165),
        (0.68, 0.560, 0.032, 0.110),
    ]
    ss = 4
    rows = []
    for py in range(size):
        row = bytearray(size * 4)
        for px in range(size):
            ar = ag = ab = aa = 0.0
            for sy in range(ss):
                y = (py + (sy + 0.5) / ss) / size
                for sx in range(ss):
                    x = (px + (sx + 0.5) / ss) / size
                    d_bg = sdf_rrect(x, y, 0.5, 0.5, 0.47, 0.47, 0.22)
                    if d_bg > 0.0:
                        continue
                    t = y
                    r = 24 - 8 * t
                    g = 23 - 8 * t
                    b = 24 - 8 * t
                    if d_bg > -0.025:
                        rim = max(0.0, 1.0 - y / 0.45)
                        r += 16 * rim; g += 10 * rim; b += 7 * rim
                    if in_cloud(x, y):
                        cut = False
                        for cx, cy, hw, hh in bars:
                            if sdf_rrect(x, y, cx, cy, hw, hh, hw) <= 0.0:
                                cut = True
                                break
                        if not cut:
                            bt = max(0.0, min(1.0, (y - 0.22) / 0.52))
                            r = 255.0
                            g = 152.0 * (1 - bt) + 82.0 * bt
                            b = 64.0 * (1 - bt) + 6.0 * bt
                        else:
                            r = 20.0; g = 19.0; b = 20.0
                    ar += r; ag += g; ab += b; aa += 255.0
            n = ss * ss
            if aa > 0:
                cnt = aa / 255.0
                row[px * 4 + 0] = min(255, int(round(ar / cnt)))
                row[px * 4 + 1] = min(255, int(round(ag / cnt)))
                row[px * 4 + 2] = min(255, int(round(ab / cnt)))
                row[px * 4 + 3] = min(255, int(round(aa / n)))
        rows.append(row)
    write_png(os.path.join(out_dir, f'{size}.png'), size, size, rows)

# Générer les icônes une fois dans extension/icons puis les copier dans les autres variantes
ext_main = os.path.join(ROOT, 'extension')
os.makedirs(os.path.join(ext_main, 'icons'), exist_ok=True)
for sz in (16, 48, 128):
    render_icon(sz, os.path.join(ext_main, 'icons'))

lisez_path = os.path.join(ext_main, 'LISEZMOI.txt')
lisez_txt = open(lisez_path, encoding='utf-8').read() if os.path.exists(lisez_path) else ''
LISEZ_FULL = '- Édition complète : Go- (alternatives Go+, blocage des pubs, téléchargement, chacun réglable) et changement de compte'
lisez_txt = re.sub(r'^cloudFM v[\d.]+', 'cloudFM v' + VERSION, ''.join(l for l in lisez_txt.splitlines(True) if l.strip() != LISEZ_FULL))

def write_variant(target_dir, browser, with_accounts):
    os.makedirs(os.path.join(target_dir, 'icons'), exist_ok=True)
    open(os.path.join(target_dir, 'radio.js'), 'w', encoding='utf-8', newline='\n').write(radio_acc if with_accounts else radio_std)
    bg_out = strip_full(bg_raw, with_accounts)
    br_out = strip_full(bridge_raw, with_accounts)
    if not with_accounts:
        for n, t in (('background.js', bg_out), ('bridge.js', br_out), ('i18n.js', i18n_for(rd('i18n.js'), False)), ('popup.js', rd('popup.js')), ('popup.html', rd('popup.html')), ('pip.js', rd('pip.js'))):
            check_store(n, t)
    open(os.path.join(target_dir, 'background.js'), 'w', encoding='utf-8', newline='\n').write(bg_out)
    open(os.path.join(target_dir, 'bridge.js'), 'w', encoding='utf-8', newline='\n').write(br_out)
    if not with_accounts and os.path.exists(os.path.join(target_dir, 'frame.js')):
        os.remove(os.path.join(target_dir, 'frame.js'))
    open(os.path.join(target_dir, 'i18n.js'), 'w', encoding='utf-8', newline='\n').write(i18n_for(rd('i18n.js'), with_accounts))
    for fname in ('pip.js', 'popup.html', 'popup.css', 'popup.js') + (('frame.js',) if with_accounts else ()):
        shutil.copyfile(os.path.join(DIR, fname), os.path.join(target_dir, fname))
    if target_dir != ext_main:
        for sz in (16, 48, 128):
            shutil.copyfile(os.path.join(ext_main, 'icons', f'{sz}.png'), os.path.join(target_dir, 'icons', f'{sz}.png'))
    if lisez_txt:
        open(os.path.join(target_dir, 'LISEZMOI.txt'), 'w', encoding='utf-8', newline='\n').write(lisez_txt.rstrip('\n') + '\n' + (LISEZ_FULL + '\n' if with_accounts else ''))
    json.dump(make_manifest(browser, with_accounts), open(os.path.join(target_dir, 'manifest.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=2)

ext_std = os.path.join(ROOT, 'extension-standard')
ext_ff_std = os.path.join(ROOT, 'extension-firefox')
ext_ff_acc = os.path.join(ROOT, 'extension-firefox-accounts')

write_variant(ext_main, 'chrome', True)
write_variant(ext_std, 'chrome', False)
write_variant(ext_ff_std, 'firefox', False)
write_variant(ext_ff_acc, 'firefox', True)

exp_dir = os.path.join(ROOT, 'export')
os.makedirs(exp_dir, exist_ok=True)
zip_files = (
    'LISEZMOI.txt', 'manifest.json', 'i18n.js', 'radio.js', 'frame.js', 'background.js', 'bridge.js', 'pip.js',
    'popup.html', 'popup.css', 'popup.js',
    'icons/16.png', 'icons/48.png', 'icons/128.png'
)
def pack_zip(src_dir, dst_zip, prefix='', include_lisez=True):
    neuf = f'{os.path.splitext(dst_zip)[0]}-new.zip'
    if os.path.exists(neuf):
        os.remove(neuf)
    try:
        open(dst_zip, 'wb').close()
    except OSError:  # ZIP chargé dans un Firefox ouvert : Windows le verrouille, on pose le nouveau à côté
        print('ZIP en cours d\'utilisation, nouveau fichier :', os.path.basename(neuf))
        dst_zip = neuf
    with zipfile.ZipFile(dst_zip, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for rel in zip_files:
            if not include_lisez and rel == 'LISEZMOI.txt':
                continue
            fp = os.path.join(src_dir, rel)
            if os.path.exists(fp):
                zf.write(fp, prefix + rel)

# GITHUB = édition complète ; STANDARD = édition du web store
z_ch_std = os.path.join(exp_dir, 'cloudFM-Chrome-STANDARD.zip')
z_ch_acc = os.path.join(exp_dir, 'cloudFM-Chrome-GITHUB.zip')
z_ff_std = os.path.join(exp_dir, 'cloudFM-Firefox-STANDARD.zip')
z_ff_acc = os.path.join(exp_dir, 'cloudFM-Firefox-GITHUB.zip')

pack_zip(ext_std, z_ch_std, 'cloudFM-Chrome-STANDARD/', True)
pack_zip(ext_main, z_ch_acc, 'cloudFM-Chrome-GITHUB/', True)
# Firefox ZIPs keep manifest.json at archive root (directly loadable in about:debugging & AMO!)
pack_zip(ext_ff_std, z_ff_std, '', False)
pack_zip(ext_ff_acc, z_ff_acc, '', False)

cws_dir = os.path.join(ROOT, 'chrome web store')
cws_msg = ''
if os.path.isdir(cws_dir):
    cws_zip = os.path.join(cws_dir, f'cloudFM-CWS-v{VERSION}.zip')
    pack_zip(ext_std, cws_zip, '', False)
    cws_msg = f", cws(std): {os.path.getsize(cws_zip)//1024} Ko"
print(
    f"cloudFM v{VERSION} build OK -> "
    f"chrome-github: {os.path.getsize(z_ch_acc)//1024} Ko, "
    f"chrome-standard: {os.path.getsize(z_ch_std)//1024} Ko, "
    f"firefox-github: {os.path.getsize(z_ff_acc)//1024} Ko, "
    f"firefox-standard: {os.path.getsize(z_ff_std)//1024} Ko" + cws_msg
)
