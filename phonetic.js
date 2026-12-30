/* cloudFM — Moteur phonétique multilingue (14 langues : Coréen, Arabe, Japonais, Chinois, Russe, Hindi, Thaï, Latin) */
const PH_K_CHO = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const PH_K_JUNG = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const PH_K_JONG = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
const PH_K_LIAS = { 1: 0, 2: 1, 4: 2, 7: 3, 8: 5, 16: 6, 17: 7, 19: 9, 20: 10, 22: 12, 23: 14, 24: 15, 25: 16, 26: 17 };
const PH_K_SPLIT = { 3: [1, 9], 5: [4, 12], 9: [8, 0], 10: [8, 6], 11: [8, 7], 12: [8, 9], 13: [8, 16], 14: [8, 17], 18: [17, 9] };
const PH_K_PAL_V = new Set([2, 3, 6, 7, 12, 17, 20]);

function koreanRunToPhonetic(run) {
  const sy = [];
  for (let i = 0; i < run.length; i++) {
    const code = run.charCodeAt(i) - 0xac00;
    sy.push({ c: Math.floor(code / 588), v: Math.floor((code % 588) / 28), f: code % 28 });
  }
  for (let i = 0; i < sy.length - 1; i++) {
    const a = sy[i], b = sy[i + 1];
    // Palatalization (ㄷ/ㅌ + 이/여 -> 지/치)
    if ((a.f === 7 || a.f === 25) && b.c === 11 && (b.v === 20 || b.v === 6)) {
      b.c = a.f === 7 ? 12 : 14; a.f = 0; continue;
    }
    // ㅎ deletion / aspiration before vowel or plosive
    if (a.f === 27 && b.c === 11) { a.f = 0; continue; }
    if (a.f === 6 && b.c === 11) { a.f = 4; b.c = 2; a.f = 0; continue; }
    if (a.f === 15 && b.c === 11) { a.f = 0; b.c = 5; continue; }
    if (a.f === 27 && (b.c === 0 || b.c === 3 || b.c === 7 || b.c === 12)) {
      b.c = b.c === 0 ? 15 : b.c === 3 ? 16 : b.c === 7 ? 17 : 14; a.f = 0; continue;
    }
    if (b.c === 18 && (a.f === 1 || a.f === 7 || a.f === 17 || a.f === 22 || a.f === 19)) {
      b.c = a.f === 1 ? 15 : a.f === 17 ? 17 : a.f === 22 ? 14 : 16; a.f = 0; continue;
    }
    // Liaison across silent ㅇ
    if (b.c === 11 && a.f && a.f !== 21) {
      if (PH_K_LIAS[a.f] != null) { b.c = PH_K_LIAS[a.f]; a.f = 0; continue; }
      if (PH_K_SPLIT[a.f]) { const [nf, nc] = PH_K_SPLIT[a.f]; a.f = nf; b.c = nc; continue; }
    }
    // Nasalization before ㄴ/ㅁ
    if (b.c === 2 || b.c === 6) {
      if (a.f === 1 || a.f === 2 || a.f === 24 || a.f === 9) { a.f = 21; continue; }
      if (a.f === 17 || a.f === 18 || a.f === 26 || a.f === 14) { a.f = 16; continue; }
      if (a.f === 7 || a.f === 19 || a.f === 20 || a.f === 22 || a.f === 23 || a.f === 25 || a.f === 27) { a.f = 4; continue; }
    }
    // Liquid assimilation (ㄴ+ㄹ or ㄹ+ㄴ -> ll)
    if (a.f === 4 && b.c === 5) { a.f = 8; continue; }
    if (a.f === 8 && b.c === 2) { b.c = 5; continue; }
  }
  let out = '';
  for (let i = 0; i < sy.length; i++) {
    const s = sy[i], prev = i > 0 ? sy[i - 1] : null;
    let c = PH_K_CHO[s.c];
    if ((s.c === 9 || s.c === 10) && PH_K_PAL_V.has(s.v)) c = 'sh';
    if (s.c === 5 && prev && prev.f === 8) c = 'l';
    const v = PH_K_JUNG[s.v];
    const f = PH_K_JONG[s.f];
    out += c + v + f;
  }
  return out;
}

function koreanToPhonetic(text) {
  return String(text || '').replace(/[\uac00-\ud7af]+/g, m => koreanRunToPhonetic(m));
}

function cleanArabicRm(text) {
  let s = String(text || '');
  // Google Translate represents Arabic ع (ayn) with 'e' in dt=rm (e.g. aleayn, ealaykum, baed, saeid)
  s = s.replace(/\bale([aiou])/gi, "al-'$1");
  s = s.replace(/\be([aiou])/gi, "'$1");
  s = s.replace(/([aiou])e([aiou])/gi, "$1'$2");
  s = s.replace(/([aiou])e([bcdfghjklmnpqrstvwxyz])/gi, "$1'$2");
  // Arabic definite article + sun-letter assimilation
  s = s.replace(/\bal(sh|th|dh)([a-z'])/gi, (_, c, n) => 'a' + c + '-' + c + n);
  s = s.replace(/\bal([stdzrn])([a-z'])/gi, (m, c, n) => (m.length >= 4 ? 'a' + c + '-' + c + n : m));
  s = s.replace(/\ball([a-z'])/gi, (_, n) => 'al-l' + n);
  s = s.replace(/\bal([bcdfghjkmpqvwy'])([a-z]{2,})/gi, (m, c, r) => (/^(all|also|alone|along|always|already|almost)$/i.test(m) ? m : 'al-' + c + r));
  return s;
}

function cleanThaiRm(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\bC([a-z])/g, 'Ch$1')
    .replace(/x/g, 'oe');
}

// Offline fallbacks if network romanization is unavailable
const PH_CYR = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'ye', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l',
  м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh',
  щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};
const PH_AR_FB = {
  ا: 'a', أ: 'a', إ: 'i', آ: 'aa', ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'h', خ: 'kh', د: 'd', ذ: 'dh', ر: 'r',
  ز: 'z', س: 's', ش: 'sh', ص: 's', ض: 'd', ط: 't', ظ: 'z', ع: "'a", غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l',
  م: 'm', ن: 'n', ه: 'h', و: 'u', ي: 'i', ى: 'a', ة: 'a', ء: "'",
};
const PH_KANA = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no', は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po', ー: '-',
};
function offlineRomanize(text, sc) {
  const s = String(text || '');
  if (sc === 'ru') return s.replace(/[а-яёА-ЯЁ]/g, ch => {
    const lo = ch.toLowerCase(), r = PH_CYR[lo] ?? lo;
    return ch !== lo && r ? r[0].toUpperCase() + r.slice(1) : r;
  });
  if (sc === 'ar') return s.replace(/[\u064b-\u065f]/g, '').replace(/[\u0621-\u064a]/g, ch => PH_AR_FB[ch] || '');
  if (sc === 'ja') {
    const hira = s.replace(/[\u30a1-\u30f6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
    return hira.replace(/[\u3041-\u3096ー]/g, ch => PH_KANA[ch] || ch);
  }
  return s;
}

function detectLineScript(str) {
  const s = String(str || '');
  if (/[\uac00-\ud7af]/.test(s)) return 'ko';
  if (/[\u3040-\u30ff]/.test(s)) return 'ja';
  if (/[\u0600-\u06ff]/.test(s)) return 'ar';
  if (/[\u4e00-\u9fff]/.test(s)) return 'zh';
  if (/[\u0400-\u04ff]/.test(s)) return 'ru';
  if (/[\u0900-\u097f]/.test(s)) return 'hi';
  if (/[\u0e00-\u0e7f]/.test(s)) return 'th';
  if (/[\u0370-\u03ff]/.test(s)) return 'el';
  return 'lat';
}

/* ---------- Adaptation vers la phonétique de la langue sélectionnée ---------- */
function preserveCase(orig, rep) {
  if (!orig || !rep) return rep;
  if (orig[0] === orig[0].toUpperCase() && orig[0] !== orig[0].toLowerCase()) {
    return rep[0].toUpperCase() + rep.slice(1);
  }
  return rep;
}

function englishToFrenchWord(w) {
  const lo = w.toLowerCase();
  const dict = {
    the: 'ze', this: 'ziss', that: 'zat', they: 'zey', them: 'zem', there: 'zèr', their: 'zèr',
    you: 'you', your: 'yor', "you're": 'yor', we: 'oui', our: 'aour', i: 'aï', "i'm": 'aïm', "i'll": 'aïl',
    my: 'maï', me: 'mi', he: 'hi', she: 'chi', her: 'heur', his: 'hiz',
    what: 'ouat', when: 'ouèn', where: 'ouèr', why: 'ouaï', who: 'hou', how: 'haou',
    love: 'lov', night: 'naït', light: 'laït', right: 'raït', bright: 'braït', high: 'haï',
    time: 'taïm', life: 'laïf', mind: 'maïnd', heart: 'hart', soul: 'sôl', world: 'world',
    thought: 'thôt', wanted: 'ouantid', dance: 'danss', eyes: 'aïz', sky: 'skaï', fly: 'flaï',
    know: 'nô', show: 'chô', slow: 'slô', glow: 'glô', flow: 'flô', now: 'naou', down: 'daoun',
    out: 'aout', about: 'abaout', around: 'araound', sound: 'saound', feel: 'fil', sweet: 'souit',
    dream: 'drim', baby: 'bébi', yeah: 'yé', oh: 'ô', one: 'ouan', with: 'ouiz', without: 'ouizaout',
    never: 'néveur', ever: 'éveur', forever: 'foréveur', together: 'touguézeur',
    come: 'kom', some: 'som', home: 'hôm', alone: 'alôn', here: 'hir', could: 'koud', would: 'ououd', should: 'choud',
    don: 'don', "don't": 'dônt', "can't": 'kant', "won't": 'ouônt', "it's": 'its', all: 'ôl', call: 'kôl', fall: 'fôl', to: 'tou', into: 'intou', in: 'inn', on: 'onn', of: 'ov',
  };
  if (dict[lo]) return preserveCase(w, dict[lo]);
  let r = lo;
  r = r.replace(/tion\b/g, 'cheun').replace(/sion\b/g, 'jeun');
  r = r.replace(/igh/g, 'aï').replace(/ough/g, 'ô').replace(/augh/g, 'ô');
  r = r.replace(/sh/g, 'ch').replace(/ch/g, 'tch').replace(/ph/g, 'f').replace(/ck/g, 'k');
  r = r.replace(/oo/g, 'ou').replace(/ee/g, 'i').replace(/ea/g, 'i').replace(/ow\b/g, 'ô').replace(/ou/g, 'aou');
  r = r.replace(/wh/g, 'ou').replace(/\bw/g, 'ou').replace(/ay\b/g, 'é').replace(/ey\b/g, 'é').replace(/y\b/g, 'i');
  r = r.replace(/([bcdfghjklmnpqrstvwxz])e\b/g, '$1');
  return preserveCase(w, r);
}

function frenchToEnglishWord(w) {
  const lo = w.toLowerCase();
  const dict = {
    je: 'zhuh', tu: 'too', il: 'eel', elle: 'el', nous: 'noo', vous: 'voo',
    les: 'lay', des: 'day', mes: 'may', tes: 'tay', ses: 'say', ces: 'say',
    une: 'oon', dans: 'dahn', pour: 'poor', avec: 'ah-vek', mais: 'meh', tout: 'too', tous: 'toos',
    qui: 'kee', que: 'kuh', quoi: 'kwah', pas: 'pah', plus: 'ploo', toujours: 'too-zhoor',
    jamais: 'zhah-meh', amour: 'ah-moor', coeur: 'kur', cœur: 'kur', nuit: 'nwee', jour: 'zhoor',
    "c'est": 'seh', "j'ai": 'zhay', "t'aime": 'tem', aime: 'em', beau: 'boh', beaucoup: 'boh-koo',
    mon: 'mohn', ton: 'tohn', son: 'sohn', rien: 'ryen', bien: 'byen', oui: 'wee', moi: 'mwah', toi: 'twah',
  };
  if (dict[lo]) return preserveCase(w, dict[lo]);
  let r = lo;
  r = r.replace(/eaux?\b/g, 'oh').replace(/aux?\b/g, 'oh').replace(/au/g, 'oh');
  r = r.replace(/ou/g, 'oo').replace(/oi/g, 'wah').replace(/ch/g, 'sh').replace(/gn/g, 'ny').replace(/qu/g, 'k');
  r = r.replace(/ai/g, 'eh').replace(/ei/g, 'eh').replace(/eu/g, 'uh').replace(/é/g, 'ay').replace(/[èê]/g, 'eh');
  r = r.replace(/ç/g, 's').replace(/ph/g, 'f').replace(/j/g, 'zh');
  return preserveCase(w, r);
}

function adaptLatinForEn(s, sc) {
  if (sc === 'lat') {
    const frHits = (s.match(/\b(les|des|une|dans|pour|avec|mais|tout|toujours|jamais|amour|nuit|c'est|j'ai|t'aime|moi|toi|oui|qui|que|pas|je|tu|nous|vous)\b/gi) || []).length;
    if (frHits >= 1 || /[éèêëàâçùûôœ]/i.test(s)) return s.replace(/[A-Za-zÀ-ÿ'’]+/g, frenchToEnglishWord);
    return s;
  }
  let r = s;
  if (sc === 'ar') {
    r = r.replace(/\bnur\b/gi, m => preserveCase(m, 'noor'));
    r = r.replace(/ū/g, 'oo').replace(/ī/g, 'ee').replace(/ā/g, 'aa');
  } else if (sc === 'ja') {
    r = r.replace(/ō/g, 'oh').replace(/ū/g, 'oo').replace(/ī/g, 'ee').replace(/ā/g, 'ah').replace(/ē/g, 'eh');
  } else if (sc === 'ko') {
    // Clean English readability for Korean Revised Romanization
    r = r.replace(/([a-z])eo/gi, '$1eo');
  } else {
    r = r.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  return r;
}

function adaptLatinForFr(s, sc) {
  if (sc === 'lat') {
    const enHits = (s.match(/\b(the|you|your|you're|this|that|they|with|what|when|where|why|love|night|light|right|time|mind|heart|thought|wanted|dance|feel|dream|sweet|know|now|down|out|baby|yeah|never|forever|i'm|don't|can't|it's)\b/gi) || []).length;
    const frHits = (s.match(/\b(les|des|une|dans|pour|avec|mais|tout|c'est|j'ai|qui|que|pas|je|tu|nous|vous)\b/gi) || []).length;
    if (enHits >= 1 && enHits >= frHits) return s.replace(/[A-Za-z'’]+/g, englishToFrenchWord);
    return s;
  }
  let r = s;
  // Strip diacritics except macrons handled explicitly
  r = r.replace(/ō/g, 'ô').replace(/ū/g, 'ou').replace(/ī/g, 'î').replace(/ā/g, 'â').replace(/ē/g, 'é');
  r = r.normalize('NFD').replace(/[\u0300-\u036f]/g, m => (m === '\u0301' || m === '\u0302' || m === '\u0308') ? m : '');
  r = r.normalize('NFC');
  if (sc === 'ko') {
    r = r.replace(/ch/gi, m => preserveCase(m, 'tch'));
    r = r.replace(/sh/gi, m => preserveCase(m, 'ch'));
    r = r.replace(/j/gi, m => preserveCase(m, 'dj'));
    r = r.replace(/ae/gi, 'é').replace(/yeo/gi, 'yo').replace(/eo/gi, 'o');
    r = r.replace(/eu/gi, 'eu').replace(/(?<!e)u/gi, 'ou');
    r = r.replace(/g([eéiî])/gi, 'gu$1');
    return r;
  }
  if (sc === 'ar') {
    r = r.replace(/ch/gi, m => preserveCase(m, 'tch'));
    r = r.replace(/sh/gi, m => preserveCase(m, 'ch'));
    r = r.replace(/aw/gi, 'aou').replace(/ay/gi, 'aï').replace(/ey/gi, 'eï').replace(/ai/gi, 'aï').replace(/ei/gi, 'eï');
    r = r.replace(/oo/gi, 'ou').replace(/ee/gi, 'i').replace(/(?<![ao])u/gi, 'ou');
    r = r.replace(/(^|[\s\-])'/g, '$1');
    return r;
  }
  // Japanese, Russian, Chinese, Hindi, Thai -> French phonetics
  r = r.replace(/shch/gi, 'chtch');
  r = r.replace(/ch/gi, m => preserveCase(m, 'tch'));
  r = r.replace(/sh/gi, m => preserveCase(m, 'ch'));
  r = r.replace(/zh/gi, m => preserveCase(m, 'j'));
  r = r.replace(/j/gi, m => preserveCase(m, 'dj'));
  r = r.replace(/ai/gi, 'aï').replace(/ei/gi, 'eï').replace(/ay/gi, 'aï').replace(/oy/gi, 'oï');
  r = r.replace(/oo/gi, 'ou').replace(/ee/gi, 'i').replace(/yu/gi, 'you').replace(/(?<![aoe])u/gi, 'ou');
  if (sc === 'ja') {
    r = r.replace(/e(?![iïu])/g, 'é').replace(/g([eéiî])/g, 'gu$1');
  }
  return r;
}

function adaptLatinForEuro(s, sc, tl) {
  let r = s.replace(/ō/g, 'o').replace(/ū/g, 'u').replace(/ī/g, 'i').replace(/ā/g, 'a').replace(/ē/g, 'e');
  if (sc !== 'zh') r = r.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (tl === 'de') {
    return r.replace(/ch/gi, m => preserveCase(m, 'tsch')).replace(/sh/gi, m => preserveCase(m, 'sch'))
      .replace(/j/gi, m => preserveCase(m, 'dsch')).replace(/y/gi, m => preserveCase(m, 'j'))
      .replace(/aw/gi, 'au').replace(/q/gi, m => preserveCase(m, 'k'))
      .replace(/oo/gi, 'u').replace(/ee/gi, 'i').replace(/ae/gi, 'ä').replace(/eo/gi, 'o');
  }
  if (tl === 'tr') {
    return r.replace(/sh/gi, m => preserveCase(m, 'ş')).replace(/ch/gi, m => preserveCase(m, 'ç'))
      .replace(/zh/gi, m => preserveCase(m, 'j')).replace(/j/gi, m => preserveCase(m, 'c'))
      .replace(/w/gi, m => preserveCase(m, 'v')).replace(/q/gi, m => preserveCase(m, 'k')).replace(/(^|[\s\-])'/g, '$1')
      .replace(/eu/gi, 'ı').replace(/eo/gi, 'o').replace(/ae/gi, 'e').replace(/oo/gi, 'u').replace(/ee/gi, 'i').replace(/kh/gi, 'h');
  }
  if (tl === 'es') {
    return r.replace(/kh/gi, m => preserveCase(m, 'j')).replace(/oo/gi, 'u').replace(/ee/gi, 'i')
      .replace(/ae/gi, 'e').replace(/eo/gi, 'o').replace(/ph/gi, 'f');
  }
  if (tl === 'pt') {
    return r.replace(/ch/gi, m => preserveCase(m, 'tch')).replace(/sh/gi, m => preserveCase(m, 'ch'))
      .replace(/j/gi, m => preserveCase(m, 'dj')).replace(/oo/gi, 'u').replace(/ee/gi, 'i').replace(/ae/gi, 'é').replace(/eo/gi, 'o');
  }
  if (tl === 'it') {
    return r.replace(/sh([ei])/gi, 'sc$1').replace(/sh/gi, 'sci').replace(/ch([ei])/gi, 'c$1').replace(/ch/gi, 'ci')
      .replace(/j([ei])/gi, 'g$1').replace(/j/gi, 'gi').replace(/kh/gi, 'k').replace(/oo/gi, 'u').replace(/ee/gi, 'i').replace(/ae/gi, 'e').replace(/eo/gi, 'o');
  }
  return r;
}

/* ---------- Conversion Latin phonétique -> Scripts non-latins (ar, ru, ja, ko, hi, th) ---------- */
function prepForNonLatin(s, sc) {
  let r = s.toLowerCase().replace(/ō/g, 'oo').replace(/ū/g, 'uu').replace(/ī/g, 'ii').replace(/ā/g, 'aa').replace(/ē/g, 'ee');
  r = r.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (sc === 'lat') {
    r = r.replace(/\bi\b/g, 'ai').replace(/\byou\b/g, 'yu').replace(/\bto\b/g, 'tu').replace(/\bthe\b/g, 'za')
      .replace(/tion\b/g, 'shun').replace(/igh/g, 'ai').replace(/ough/g, 'o').replace(/ph/g, 'f').replace(/ck/g, 'k')
      .replace(/ce\b/g, 's').replace(/c([ei])/g, 's$1').replace(/qu/g, 'kw')
      .replace(/oo/g, 'u').replace(/ee/g, 'i').replace(/ea/g, 'i').replace(/x/g, 'ks')
      .replace(/([bcdfghjklmnpqrstvwxz])e\b/g, '$1');
  }
  return r;
}

function latinToArabic(s, sc) {
  const r = prepForNonLatin(s, sc);
  const dig = { sh: 'ش', ch: 'تش', kh: 'خ', gh: 'غ', th: 'ث', dh: 'ذ', zh: 'ج', ng: 'نغ', ts: 'تس', ai: 'اي', ay: 'اي', ei: 'اي', ey: 'اي', au: 'او', aw: 'او', ou: 'او', oo: 'و', ee: 'ي', eo: 'و', ae: 'ي', eu: 'و' };
  const sng = { a: 'ا', b: 'ب', c: 'ك', d: 'د', e: 'ي', f: 'ف', g: 'غ', h: 'ه', i: 'ي', j: 'ج', k: 'ك', l: 'ل', m: 'م', n: 'ن', o: 'و', p: 'ب', q: 'ق', r: 'ر', s: 'س', t: 'ت', u: 'و', v: 'ف', w: 'و', x: 'كس', y: 'ي', z: 'ز', "'": 'ع' };
  let out = '';
  for (let i = 0; i < r.length;) {
    const t2 = r.slice(i, i + 2);
    if (dig[t2]) { out += dig[t2]; i += 2; continue; }
    const ch = r[i];
    if (ch === 'a' && (i === 0 || /\s/.test(r[i - 1]))) { out += 'آ'; i++; continue; }
    if ((ch === 'i' || ch === 'e') && (i === 0 || /\s/.test(r[i - 1]))) { out += 'إي'; i++; continue; }
    if ((ch === 'o' || ch === 'u') && (i === 0 || /\s/.test(r[i - 1]))) { out += 'أو'; i++; continue; }
    out += sng[ch] != null ? sng[ch] : ch;
    i++;
  }
  return out;
}

function latinToCyrillic(s, sc) {
  const r = prepForNonLatin(s, sc);
  const rules = [
    ['shch', 'щ'], ['sh', 'ш'], ['ch', 'ч'], ['zh', 'ж'], ['kh', 'х'], ['ts', 'ц'], ['th', 'с'], ['ng', 'нг'],
    ['ya', 'я'], ['yu', 'ю'], ['yo', 'ё'], ['ye', 'е'], ['je', 'дже'], ['ja', 'джа'], ['jo', 'джо'], ['ju', 'джу'], ['ji', 'джи'],
    ['eo', 'о'], ['ae', 'э'], ['eu', 'ы'], ['ai', 'ай'], ['ei', 'эй'], ['oi', 'ой'],
  ];
  const map = { a: 'а', b: 'б', c: 'к', d: 'д', e: 'э', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'дж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'кс', y: 'й', z: 'з', "'": '' };
  let out = '';
  for (let i = 0; i < r.length;) {
    let hit = false;
    for (const [k, v] of rules) { if (r.startsWith(k, i)) { out += v; i += k.length; hit = true; break; } }
    if (hit) continue;
    out += map[r[i]] != null ? map[r[i]] : r[i];
    i++;
  }
  return out;
}

const PH_KATA = {
  sha: 'シャ', shi: 'シ', shu: 'シュ', she: 'シェ', sho: 'ショ',
  cha: 'チャ', chi: 'チ', chu: 'チュ', che: 'チェ', cho: 'チョ',
  tsu: 'ツ', tsa: 'ツァ', tse: 'ツェ', tso: 'ツォ',
  kya: 'キャ', kyu: 'キュ', kyo: 'キョ', gya: 'ギャ', gyu: 'ギュ', gyo: 'ギョ',
  nya: 'ニャ', nyu: 'ニュ', nyo: 'ニョ', hya: 'ヒャ', hyu: 'ヒュ', hyo: 'ヒョ',
  mya: 'ミャ', myu: 'ミュ', myo: 'ミョ', rya: 'リャ', ryu: 'リュ', ryo: 'リョ',
  bya: 'ビャ', byu: 'ビュ', byo: 'ビョ', pya: 'ピャ', pyu: 'ピュ', pyo: 'ピョ',
  ja: 'ジャ', ji: 'ジ', ju: 'ジュ', je: 'ジェ', jo: 'ジョ',
  fa: 'ファ', fi: 'フィ', fu: 'フ', fe: 'フェ', fo: 'フォ',
  va: 'ヴァ', vi: 'ヴィ', vu: 'ヴ', ve: 'ヴェ', vo: 'ヴォ',
  ka: 'カ', ki: 'キ', ku: 'ク', ke: 'ケ', ko: 'コ', ga: 'ガ', gi: 'ギ', gu: 'グ', ge: 'ゲ', go: 'ゴ',
  sa: 'サ', si: 'シ', su: 'ス', se: 'セ', so: 'ソ', za: 'ザ', zi: 'ジ', zu: 'ズ', ze: 'ゼ', zo: 'ゾ',
  ta: 'タ', ti: 'ティ', tu: 'トゥ', te: 'テ', to: 'ト', da: 'ダ', di: 'ディ', du: 'ドゥ', de: 'デ', do: 'ド',
  na: 'ナ', ni: 'ニ', nu: 'ヌ', ne: 'ネ', no: 'ノ', ha: 'ハ', hi: 'ヒ', hu: 'フ', he: 'ヘ', ho: 'ホ',
  ba: 'バ', bi: 'ビ', bu: 'ブ', be: 'ベ', bo: 'ボ', pa: 'パ', pi: 'ピ', pu: 'プ', pe: 'ペ', po: 'ポ',
  ma: 'マ', mi: 'ミ', mu: 'ム', me: 'メ', mo: 'モ', ya: 'ヤ', yu: 'ユ', yo: 'ヨ',
  ra: 'ラ', ri: 'リ', ru: 'ル', re: 'レ', ro: 'ロ', wa: 'ワ', wi: 'ウィ', we: 'ウェ', wo: 'ウォ',
  la: 'ラ', li: 'リ', lu: 'ル', le: 'レ', lo: 'ロ', qa: 'カ', qi: 'キ', qu: 'ク', qe: 'ケ', qo: 'コ',
  a: 'ア', i: 'イ', u: 'ウ', e: 'エ', o: 'オ',
};
const PH_KATA_C = { k: 'ク', g: 'グ', s: 'ス', z: 'ズ', t: 'ト', d: 'ド', n: 'ン', h: 'フ', b: 'ブ', p: 'プ', m: 'ム', r: 'ル', l: 'ル', f: 'フ', v: 'ヴ', w: 'ウ', y: 'イ', q: 'ク', c: 'ク', j: 'ジ' };
function latinToKatakana(s, sc) {
  let r = prepForNonLatin(s, sc).replace(/eo/g, 'o').replace(/ae/g, 'e').replace(/eu/g, 'u').replace(/ng/g, 'ngu').replace(/kh/g, 'h').replace(/gh/g, 'g').replace(/th/g, 's').replace(/dh/g, 'z').replace(/'/g, '');
  let out = '';
  for (let i = 0; i < r.length;) {
    let hit = false;
    for (const len of [3, 2, 1]) {
      const sub = r.slice(i, i + len);
      if (PH_KATA[sub]) { out += PH_KATA[sub]; i += len; hit = true; break; }
    }
    if (hit) continue;
    const ch = r[i];
    if (PH_KATA_C[ch]) { out += PH_KATA_C[ch]; i++; continue; }
    out += ch; i++;
  }
  return out;
}

const PH_KO_C = { g: 0, k: 15, n: 2, d: 3, t: 16, r: 5, l: 5, m: 6, b: 7, p: 17, s: 9, j: 12, z: 12, ch: 14, ts: 14, sh: 9, h: 18, f: 17, v: 7, q: 15, c: 15, w: 11, y: 11 };
const PH_KO_V = { yae: 3, yeo: 6, wae: 10, ae: 1, ya: 2, eo: 4, ye: 7, wa: 9, oe: 11, yo: 12, wo: 14, we: 15, wi: 16, yu: 17, eu: 18, ui: 19, a: 0, e: 5, o: 8, u: 13, i: 20 };
const PH_KO_F = { ng: 21, n: 4, m: 16, l: 8, k: 1, p: 17, t: 7 };
function latinToHangul(s, sc) {
  let r = prepForNonLatin(s, sc).replace(/kh/g, 'k').replace(/gh/g, 'g').replace(/th/g, 's').replace(/dh/g, 'd').replace(/'/g, '');
  let out = '';
  const isV = idx => { for (const k of ['yae', 'yeo', 'wae', 'ae', 'ya', 'eo', 'ye', 'wa', 'oe', 'yo', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'a', 'e', 'o', 'u', 'i']) if (r.startsWith(k, idx)) return k; return ''; };
  for (let i = 0; i < r.length;) {
    if (!/[a-z]/.test(r[i])) { out += r[i++]; continue; }
    let ci = 11, vi = -1, fi = 0;
    const v0 = isV(i);
    if (v0) {
      vi = PH_KO_V[v0]; i += v0.length;
    } else {
      const c2 = r.slice(i, i + 2);
      const ck = (c2 === 'ch' || c2 === 'sh' || c2 === 'ts') ? c2 : r[i];
      ci = PH_KO_C[ck] != null ? PH_KO_C[ck] : 11;
      i += ck.length;
      const v1 = isV(i);
      if (v1) {
        if (ck === 'sh' && (v1 === 'a' || v1 === 'u' || v1 === 'o' || v1 === 'e')) vi = v1 === 'a' ? 2 : v1 === 'u' ? 17 : v1 === 'o' ? 12 : 7;
        else vi = PH_KO_V[v1];
        i += v1.length;
      } else {
        vi = 18; // eu
      }
    }
    // Optional coda if followed by another consonant or word end (don't steal 'ts'/'ch'/'sh')
    const nxt2 = r.slice(i, i + 2);
    if (r.startsWith('ng', i) && !isV(i + 2)) { fi = 21; i += 2; }
    else if (nxt2 !== 'ts' && nxt2 !== 'ch' && nxt2 !== 'sh' && PH_KO_F[r[i]] && !isV(i + 1) && !(r[i] === 'l' && r[i + 1] === 'l')) { fi = PH_KO_F[r[i]]; i++; }
    out += String.fromCharCode(0xac00 + (ci * 21 + vi) * 28 + fi);
  }
  return out;
}

const PH_HI_C = { sh: 'श', ch: 'च', kh: 'ख', gh: 'ग', th: 'थ', dh: 'ध', ph: 'फ', ng: 'ंग', k: 'क', g: 'ग', j: 'ज', t: 'त', d: 'द', n: 'न', p: 'प', b: 'ब', m: 'म', y: 'य', r: 'र', l: 'ल', v: 'व', w: 'व', s: 'स', h: 'ह', f: 'फ', z: 'ज़', q: 'क', c: 'क' };
const PH_HI_V = { aa: 'आ', ai: 'ऐ', au: 'औ', ee: 'ई', oo: 'ऊ', a: 'अ', i: 'इ', u: 'उ', e: 'ए', o: 'ओ' };
const PH_HI_M = { aa: 'ा', ai: 'ै', au: 'ौ', ee: 'ी', oo: 'ू', a: '', i: 'ि', u: 'ु', e: 'े', o: 'ो' };
function latinToDevanagari(s, sc) {
  let r = prepForNonLatin(s, sc).replace(/eo/g, 'o').replace(/ae/g, 'e').replace(/eu/g, 'u').replace(/'/g, '');
  let out = '';
  const getV = idx => { for (const k of ['aa', 'ai', 'au', 'ee', 'oo', 'a', 'i', 'u', 'e', 'o']) if (r.startsWith(k, idx)) return k; return ''; };
  for (let i = 0; i < r.length;) {
    if (!/[a-z]/.test(r[i])) { out += r[i++]; continue; }
    const v0 = getV(i);
    if (v0) { out += PH_HI_V[v0]; i += v0.length; continue; }
    const c2 = r.slice(i, i + 2), ck = PH_HI_C[c2] ? c2 : r[i];
    const cc = PH_HI_C[ck];
    if (!cc) { out += r[i++]; continue; }
    i += ck.length;
    const v1 = getV(i);
    if (v1) { out += cc + PH_HI_M[v1]; i += v1.length; }
    else out += cc;
  }
  return out;
}

function latinToThai(s, sc) {
  let r = prepForNonLatin(s, sc).replace(/eo/g, 'o').replace(/ae/g, 'e').replace(/eu/g, 'u').replace(/'/g, '');
  const map = { sh: 'ช', ch: 'ช', kh: 'ค', gh: 'ก', th: 'ท', ng: 'ง', a: 'า', i: 'ี', u: 'ู', e: 'เ', o: 'โ', b: 'บ', c: 'ค', d: 'ด', f: 'ฟ', g: 'ก', h: 'ฮ', j: 'จ', k: 'ค', l: 'ล', m: 'ม', n: 'น', p: 'พ', q: 'ค', r: 'ร', s: 'ซ', t: 'ท', v: 'ว', w: 'ว', y: 'ย', z: 'ซ' };
  let out = '';
  for (let i = 0; i < r.length;) {
    const c2 = r.slice(i, i + 2);
    if (map[c2]) { out += map[c2]; i += 2; continue; }
    out += map[r[i]] != null ? map[r[i]] : r[i];
    i++;
  }
  return out;
}

function adaptPhonetics(roman, srcScript, targetLang) {
  if (!roman) return roman;
  let tl = String(targetLang || 'en');
  // If lyrics are already in the exact same non-Latin script as target UI language, show clean Latin phonetics
  if (srcScript === tl && ['ko', 'ja', 'ar', 'ru', 'hi', 'th'].includes(tl)) tl = 'en';
  if (tl === 'en' || tl === 'zh') return adaptLatinForEn(roman, srcScript);
  if (tl === 'fr') return adaptLatinForFr(roman, srcScript);
  if (tl === 'es' || tl === 'de' || tl === 'it' || tl === 'pt' || tl === 'tr') return adaptLatinForEuro(roman, srcScript, tl);
  if (tl === 'ar') return latinToArabic(roman, srcScript);
  if (tl === 'ru') return latinToCyrillic(roman, srcScript);
  if (tl === 'ja') return latinToKatakana(roman, srcScript);
  if (tl === 'ko') return latinToHangul(roman, srcScript);
  if (tl === 'hi') return latinToDevanagari(roman, srcScript);
  if (tl === 'th') return latinToThai(roman, srcScript);
  return roman;
}

async function phoneticizeLyricsLines(lines, targetLang, fetchRmFn) {
  if (!Array.isArray(lines) || !lines.length) return null;
  const out = lines.slice();
  const meta = lines.map(l => {
    const s = String(l || '').trim();
    if (!s || /^[♪♫•·…\-\s]+$/.test(s)) return null;
    return { text: s, sc: detectLineScript(s) };
  });

  // Group non-Latin lines that benefit from context-aware romanization (ja, ar, zh, ru, hi, th, el)
  const byScript = new Map();
  for (let i = 0; i < meta.length; i++) {
    const m = meta[i];
    if (!m || m.sc === 'ko' || m.sc === 'lat') continue;
    const sl = m.sc === 'zh' ? 'zh-CN' : m.sc;
    if (!byScript.has(sl)) byScript.set(sl, []);
    byScript.get(sl).push(i);
  }

  const rmMap = new Map();
  for (const [sl, idxs] of byScript.entries()) {
    const arr = idxs.map(i => meta[i].text);
    let res = null;
    if (fetchRmFn) {
      try { res = await fetchRmFn(arr, sl); } catch (e) {}
    }
    for (let k = 0; k < idxs.length; k++) {
      const idx = idxs[k];
      const sc = meta[idx].sc;
      let rm = (res && res[k]) ? String(res[k]).trim() : offlineRomanize(meta[idx].text, sc);
      if (sc === 'ar') rm = cleanArabicRm(rm);
      else if (sc === 'th') rm = cleanThaiRm(rm);
      rmMap.set(idx, rm);
    }
  }

  for (let i = 0; i < meta.length; i++) {
    const m = meta[i];
    if (!m) continue;
    let base = m.text;
    if (m.sc === 'ko') base = koreanToPhonetic(m.text);
    else if (rmMap.has(i)) base = rmMap.get(i);
    out[i] = adaptPhonetics(base, m.sc, targetLang);
  }
  return out;
}
