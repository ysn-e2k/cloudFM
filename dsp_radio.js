// ====== cloudFM DSP (AudioWorklet) ======
const DB_K = Math.LN10 / 20;
const LOG_DB = 20 / Math.LN10;
const LOG_10 = 10 / Math.LN10;
const dB = x => Math.exp(x * DB_K);
const lin2db = x => LOG_DB * Math.log(x + 1e-12);

class Biquad {
  constructor() { this.b0 = 1; this.b1 = 0; this.b2 = 0; this.a1 = 0; this.a2 = 0; this.z1 = 0; this.z2 = 0; }
  set(type, f, Q, g, fs) {
    const A = Math.exp((g || 0) * (Math.LN10 / 40)), w0 = 2 * Math.PI * Math.min(f, fs * 0.47) / fs;
    const cs = Math.cos(w0), sn = Math.sin(w0), al = sn / (2 * Q);
    let b0, b1, b2, a0, a1, a2;
    switch (type) {
      case 'lp': b0 = (1 - cs) * 0.5; b1 = 1 - cs; b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; break;
      case 'hp': b0 = (1 + cs) * 0.5; b1 = -(1 + cs); b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; break;
      case 'ap': b0 = 1 - al; b1 = -2 * cs; b2 = 1 + al; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; break;
      case 'bp': b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; break;
      case 'peak': b0 = 1 + al * A; b1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cs; a2 = 1 - al / A; break;
      case 'ls': { const q = 2 * Math.sqrt(A) * al;
        b0 = A * ((A + 1) - (A - 1) * cs + q); b1 = 2 * A * ((A - 1) - (A + 1) * cs); b2 = A * ((A + 1) - (A - 1) * cs - q);
        a0 = (A + 1) + (A - 1) * cs + q; a1 = -2 * ((A - 1) + (A + 1) * cs); a2 = (A + 1) + (A - 1) * cs - q; break; }
      case 'hs': { const q = 2 * Math.sqrt(A) * al;
        b0 = A * ((A + 1) + (A - 1) * cs + q); b1 = -2 * A * ((A - 1) + (A + 1) * cs); b2 = A * ((A + 1) + (A - 1) * cs - q);
        a0 = (A + 1) - (A - 1) * cs + q; a1 = 2 * ((A - 1) - (A + 1) * cs); a2 = (A + 1) - (A - 1) * cs - q; break; }
    }
    const inv = 1 / a0;
    this.b0 = b0 * inv; this.b1 = b1 * inv; this.b2 = b2 * inv; this.a1 = a1 * inv; this.a2 = a2 * inv;
    return this;
  }
  block(x, n) {
    const b0 = this.b0, b1 = this.b1, b2 = this.b2, a1 = this.a1, a2 = this.a2; let z1 = this.z1, z2 = this.z2;
    for (let i = 0; i < n; i++) { const v = x[i], y = b0 * v + z1; z1 = b1 * v - a1 * y + z2; z2 = b2 * v - a2 * y; x[i] = y; }
    this.z1 = Math.abs(z1) < 1e-20 ? 0 : z1; this.z2 = Math.abs(z2) < 1e-20 ? 0 : z2;
  }
  reset() { this.z1 = 0; this.z2 = 0; }
}
// Cascade fusionnée de 2 biquads en un seul parcours mémoire (résultat strictement identique, 2x moins d'accès tableau)
function block2(f1, f2, x, n) {
  const b0 = f1.b0, b1 = f1.b1, b2 = f1.b2, a1 = f1.a1, a2 = f1.a2;
  const c0 = f2.b0, c1 = f2.b1, c2 = f2.b2, d1 = f2.a1, d2 = f2.a2;
  let z1 = f1.z1, z2 = f1.z2, w1 = f2.z1, w2 = f2.z2;
  for (let i = 0; i < n; i++) {
    const v = x[i], y = b0 * v + z1;
    z1 = b1 * v - a1 * y + z2; z2 = b2 * v - a2 * y;
    const o = c0 * y + w1;
    w1 = c1 * y - d1 * o + w2; w2 = c2 * y - d2 * o;
    x[i] = o;
  }
  f1.z1 = Math.abs(z1) < 1e-20 ? 0 : z1; f1.z2 = Math.abs(z2) < 1e-20 ? 0 : z2;
  f2.z1 = Math.abs(w1) < 1e-20 ? 0 : w1; f2.z2 = Math.abs(w2) < 1e-20 ? 0 : w2;
}
function block2Copy(f1, f2, src, dst, n) {
  const b0 = f1.b0, b1 = f1.b1, b2 = f1.b2, a1 = f1.a1, a2 = f1.a2;
  const c0 = f2.b0, c1 = f2.b1, c2 = f2.b2, d1 = f2.a1, d2 = f2.a2;
  let z1 = f1.z1, z2 = f1.z2, w1 = f2.z1, w2 = f2.z2;
  for (let i = 0; i < n; i++) {
    const v = src[i], y = b0 * v + z1;
    z1 = b1 * v - a1 * y + z2; z2 = b2 * v - a2 * y;
    const o = c0 * y + w1;
    w1 = c1 * y - d1 * o + w2; w2 = c2 * y - d2 * o;
    dst[i] = o;
  }
  f1.z1 = Math.abs(z1) < 1e-20 ? 0 : z1; f1.z2 = Math.abs(z2) < 1e-20 ? 0 : z2;
  f2.z1 = Math.abs(w1) < 1e-20 ? 0 : w1; f2.z2 = Math.abs(w2) < 1e-20 ? 0 : w2;
}
const bq = (t, f, Q, g, fs) => new Biquad().set(t, f, Q, g, fs);
const nextPow2 = v => { let p = 1; while (p < v) p <<= 1; return p; };

// ====== Réverbération stéréo (pré-délai + passe-haut d'envoi + 8 peignes amortis + 4 passe-tout) ======
const COMB_T = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
const AP_T = [556, 441, 341, 225];
const STEREO_SPREAD = 23;

class StereoReverb {
  constructor(fs) {
    const sc = fs / 44100;
    this.cBufL = COMB_T.map(n => new Float32Array(Math.max(8, Math.round(n * sc))));
    this.cBufR = COMB_T.map(n => new Float32Array(Math.max(8, Math.round((n + STEREO_SPREAD) * sc))));
    this.cLenL = Int32Array.from(this.cBufL, b => b.length);
    this.cLenR = Int32Array.from(this.cBufR, b => b.length);
    this.cIdxL = new Int32Array(8); this.cIdxR = new Int32Array(8);
    this.cLpL = new Float32Array(8); this.cLpR = new Float32Array(8);

    this.aBufL = AP_T.map(n => new Float32Array(Math.max(8, Math.round(n * sc))));
    this.aBufR = AP_T.map(n => new Float32Array(Math.max(8, Math.round((n + STEREO_SPREAD) * sc))));
    this.aLenL = Int32Array.from(this.aBufL, b => b.length);
    this.aLenR = Int32Array.from(this.aBufR, b => b.length);
    this.aIdxL = new Int32Array(4); this.aIdxR = new Int32Array(4);

    this.pdN = Math.max(8, Math.round(0.014 * fs));
    this.pdL = new Float32Array(this.pdN);
    this.pdR = new Float32Array(this.pdN);
    this.pdI = 0;
    this.hpC = Math.exp(-2 * Math.PI * 175 / fs);
    this.hpXL = 0; this.hpYL = 0; this.hpXR = 0; this.hpYR = 0;
    this.tail = 0;
    this.mix = 0;
    this.sendL = new Float32Array(128);
    this.sendR = new Float32Array(128);
    this.wetL = new Float32Array(128);
    this.wetR = new Float32Array(128);
  }
  reset() {
    for (let k = 0; k < 8; k++) { this.cBufL[k].fill(0); this.cBufR[k].fill(0); this.cLpL[k] = 0; this.cLpR[k] = 0; }
    for (let k = 0; k < 4; k++) { this.aBufL[k].fill(0); this.aBufR[k].fill(0); }
    this.pdL.fill(0); this.pdR.fill(0);
    this.hpXL = this.hpYL = this.hpXR = this.hpYR = 0;
    this.tail = 0; this.mix = 0;
  }
  process(l, r, n, amount, size) {
    const target = Math.max(0, Math.min(1, amount));
    if (target < 1e-4 && this.mix < 1e-4 && this.tail < 1e-6) {
      this.mix = 0;
      return;
    }
    if (this.sendL.length < n) {
      this.sendL = new Float32Array(n); this.sendR = new Float32Array(n);
      this.wetL = new Float32Array(n); this.wetR = new Float32Array(n);
    }
    const sz = Math.max(0, Math.min(1, size));
    const fb = 0.74 + sz * 0.155;
    const damp = 0.20 + (1 - sz) * 0.26;
    const d1 = 1 - damp;
    const gainIn = 0.24;
    const pdL = this.pdL, pdR = this.pdR, pdN = this.pdN;
    const sL = this.sendL, sR = this.sendR, wL = this.wetL, wR = this.wetR;
    const hpC = this.hpC;
    let pdI = this.pdI, hpXL = this.hpXL, hpYL = this.hpYL, hpXR = this.hpXR, hpYR = this.hpYR;

    // 1. Passe-haut 175 Hz + pré-délai 14 ms (boucle linéaire cache-friendly)
    for (let i = 0; i < n; i++) {
      const inL = l[i], inR = r[i];
      hpYL = hpC * (hpYL + inL - hpXL); hpXL = inL;
      hpYR = hpC * (hpYR + inR - hpXR); hpXR = inR;
      sL[i] = pdL[pdI]; sR[i] = pdR[pdI];
      pdL[pdI] = (hpYL * 0.78 + hpYR * 0.22) * gainIn;
      pdR[pdI] = (hpYR * 0.78 + hpYL * 0.22) * gainIn;
      if (++pdI === pdN) pdI = 0;
    }
    this.pdI = pdI;
    this.hpXL = Math.abs(hpXL) < 1e-18 ? 0 : hpXL;
    this.hpYL = Math.abs(hpYL) < 1e-18 ? 0 : hpYL;
    this.hpXR = Math.abs(hpXR) < 1e-18 ? 0 : hpXR;
    this.hpYR = Math.abs(hpYR) < 1e-18 ? 0 : hpYR;

    // 2. 8 peignes amortis L/R traités par bloc (zéro accès objet dans la boucle interne)
    wL.fill(0, 0, n); wR.fill(0, 0, n);
    for (let k = 0; k < 8; k++) {
      let buf = this.cBufL[k], len = this.cLenL[k], idx = this.cIdxL[k], lp = this.cLpL[k];
      for (let i = 0; i < n; i++) {
        const y = buf[idx];
        wL[i] += y;
        lp = y * d1 + lp * damp;
        buf[idx] = sL[i] + lp * fb;
        if (++idx === len) idx = 0;
      }
      this.cIdxL[k] = idx; this.cLpL[k] = Math.abs(lp) < 1e-20 ? 0 : lp;

      buf = this.cBufR[k]; len = this.cLenR[k]; idx = this.cIdxR[k]; lp = this.cLpR[k];
      for (let i = 0; i < n; i++) {
        const y = buf[idx];
        wR[i] += y;
        lp = y * d1 + lp * damp;
        buf[idx] = sR[i] + lp * fb;
        if (++idx === len) idx = 0;
      }
      this.cIdxR[k] = idx; this.cLpR[k] = Math.abs(lp) < 1e-20 ? 0 : lp;
    }

    // 3. 4 passe-tout de Schroeder L/R par bloc
    for (let k = 0; k < 4; k++) {
      let buf = this.aBufL[k], len = this.aLenL[k], idx = this.aIdxL[k];
      for (let i = 0; i < n; i++) {
        const b = buf[idx], w = wL[i] + b * 0.5;
        buf[idx] = w;
        wL[i] = b - w * 0.5;
        if (++idx === len) idx = 0;
      }
      this.aIdxL[k] = idx;

      buf = this.aBufR[k]; len = this.aLenR[k]; idx = this.aIdxR[k];
      for (let i = 0; i < n; i++) {
        const b = buf[idx], w = wR[i] + b * 0.5;
        buf[idx] = w;
        wR[i] = b - w * 0.5;
        if (++idx === len) idx = 0;
      }
      this.aIdxR[k] = idx;
    }

    // 4. Mixage stéréo à puissance constante (sin/cos calculés 1 seule fois quand mix est stabilisé)
    let mix = this.mix, peak = 0;
    if (Math.abs(target - mix) < 1e-5) {
      mix = target;
      const dryG = Math.cos(mix * 0.40 * Math.PI);
      const wetG = Math.sin(mix * 0.50 * Math.PI) * 1.15;
      for (let i = 0; i < n; i++) {
        const oL = wL[i], oR = wR[i];
        const qL = oL * 0.88 + oR * 0.12, qR = oR * 0.88 + oL * 0.12;
        const a = Math.abs(qL) + Math.abs(qR);
        if (a > peak) peak = a;
        l[i] = l[i] * dryG + qL * wetG;
        r[i] = r[i] * dryG + qR * wetG;
      }
    } else {
      const km = 0.008;
      for (let i = 0; i < n; i++) {
        mix += (target - mix) * km;
        const oL = wL[i], oR = wR[i];
        const qL = oL * 0.88 + oR * 0.12, qR = oR * 0.88 + oL * 0.12;
        const a = Math.abs(qL) + Math.abs(qR);
        if (a > peak) peak = a;
        const dryG = Math.cos(mix * 0.40 * Math.PI);
        const wetG = Math.sin(mix * 0.50 * Math.PI) * 1.15;
        l[i] = l[i] * dryG + qL * wetG;
        r[i] = r[i] * dryG + qR * wetG;
      }
    }
    this.mix = mix < 1e-5 && target < 1e-4 ? 0 : mix;
    this.tail = peak;
    if (peak < 1e-7 && target < 1e-4) {
      this.cLpL.fill(0); this.cLpR.fill(0);
    }
  }
}

// 5 bandes : Graves | Bas méd. | Médiums | Présence | Aigus
const XO = [120, 500, 2000, 6000];
const BANDS = [
  { typ: -15, att: 30, rel: 300, mk: 0.6 },
  { typ: -19, att: 15, rel: 400, mk: 0.6 },
  { typ: -20, att: 10, rel: 400, mk: 0.6 },
  { typ: -23, att: 6, rel: 300, mk: 0.6 },
  { typ: -24, att: 3, rel: 120, mk: 0.6 },
];
const RADIO_M = [[40, 1.6, -0.8], [63, 1.6, -0.34], [100, 1.6, 0.13], [160, 1.6, 1.82], [250, 1.6, 0.53], [400, 1.6, -1.23], [630, 1.6, -0.06], [1000, 1.6, 0.32], [1600, 1.6, 1.43], [2500, 1.6, 1.36], [4000, 1.6, 0.34], [6300, 1.6, 0.94], [10000, 1.6, -3.39], [14000, 1.6, -2.26]];
const RADIO_S = [[40, 1.6, -4.91], [63, 1.6, -1.86], [100, 1.6, -1.48], [160, 1.6, -0.55], [250, 1.6, 0.33], [400, 1.6, 0.2], [630, 1.6, 0.5], [1000, 1.6, 0.14], [1600, 1.6, 0.56], [2500, 1.6, 0.53], [4000, 1.6, 0.08], [6300, 1.6, 2.33], [10000, 1.6, -5.29], [14000, 1.6, -1.5]];
const RATIO_K = 1.8;
const AGC_TARGET = -17;
const OUT_TRIM = 3.10;
const SIDE_CUT = -0.12;
const DS_THR = -16;
const FM_LP = 17500;

class Splitter {
  constructor(fs) {
    const lr = (t, f) => [bq(t, f, Math.SQRT1_2, 0, fs), bq(t, f, Math.SQRT1_2, 0, fs)];
    const ap = f => bq('ap', f, Math.SQRT1_2, 0, fs);
    this.lp = XO.map(f => lr('lp', f)); this.hp = XO.map(f => lr('hp', f));
    this.ap = [[ap(XO[1]), ap(XO[2]), ap(XO[3])], [ap(XO[2]), ap(XO[3])], [ap(XO[3])]];
  }
  block(h, o, n) {
    // Bande 0 : LP0 + AP1, AP2, AP3
    block2Copy(this.lp[0][0], this.lp[0][1], h, o[0], n);
    block2(this.ap[0][0], this.ap[0][1], o[0], n);
    this.ap[0][2].block(o[0], n);
    block2(this.hp[0][0], this.hp[0][1], h, n);

    // Bande 1 : LP1 + AP2, AP3
    block2Copy(this.lp[1][0], this.lp[1][1], h, o[1], n);
    block2(this.ap[1][0], this.ap[1][1], o[1], n);
    block2(this.hp[1][0], this.hp[1][1], h, n);

    // Bande 2 : LP2 + AP3
    block2Copy(this.lp[2][0], this.lp[2][1], h, o[2], n);
    this.ap[2][0].block(o[2], n);
    block2(this.hp[2][0], this.hp[2][1], h, n);

    // Bandes 3 & 4
    block2Copy(this.lp[3][0], this.lp[3][1], h, o[3], n);
    block2Copy(this.hp[3][0], this.hp[3][1], h, o[4], n);
  }
}

const DEFAULTS = { bass: 1.8, treble: 1.0, comp: 0.80, voice: 0.86, reverb: 0, reverbSize: 0.0, muffle: 0, deep: 1, lowmid: -0.4, mid: 0.3, presence: 0.0, air: 6.0, deess: 0.45, agc: 0.55, width: 100, ceiling: -1.0 };

class RadioProcessor extends AudioWorkletProcessor {
  constructor(opts) {
    super();
    const fs = this.fs = sampleRate;
    const po = (opts && opts.processorOptions) || {};
    this.p = Object.assign({}, DEFAULTS, po.params || {});
    this.s = Object.assign({}, this.p);
    this.bypass = !!po.bypass;
    this.meterOn = !!po.meter;
    this.eqKeys = ['bass', 'lowmid', 'mid', 'presence', 'treble', 'air', 'voice', 'deep', 'muffle'];
    this.eq = [0, 1].map(() => ({
      hpf: bq('hp', 20, Math.SQRT1_2, 0, fs),
      bass: new Biquad(), lowmid: new Biquad(), mid: new Biquad(), presence: new Biquad(), treble: new Biquad(), air: new Biquad(),
    }));
    this.eqOn = new Uint8Array(9); // bass, lowmid, mid, presence, treble, air, voice, deep, muffle
    this.muf = [0, 1].map(() => [new Biquad(), new Biquad()]);
    this.mvoice = new Biquad(); this.mwarm = new Biquad(); this.mdeep = new Biquad();
    this.rm = RADIO_M.map(([f, q, g]) => bq('peak', f, q, g, fs)); this.rs = RADIO_S.map(([f, q, g]) => bq('peak', f, q, g, fs));
    this.updateEq();
    this.split = [new Splitter(fs), new Splitter(fs)];
    this.env = new Float64Array(5).fill(1e-6);
    this.gr = new Float64Array(5);
    this.thr = new Float64Array(5);
    this.mkl = new Float64Array(5);
    this.coefA = Float64Array.from(BANDS, b => 1 - Math.exp(-1 / (b.att * 0.001 * fs)));
    this.coefR = Float64Array.from(BANDS, b => 1 - Math.exp(-1 / (b.rel * 0.001 * fs)));
    this.dsBp = bq('bp', 7000, 1.1, 0, fs); this.dsEnv = 1e-8; this.refEnv = 1e-8;
    this.dsA = 1 - Math.exp(-1 / (0.0015 * fs)); this.dsR = 1 - Math.exp(-1 / (0.06 * fs));
    this.refA = 1 - Math.exp(-1 / (0.02 * fs)); this.refR = 1 - Math.exp(-1 / (0.2 * fs));
    this.agcLev = dB(AGC_TARGET) ** 2; this.agcGain = 0; this.agcPrev = 1;
    this.fm = FM_LP && fs > 34000 ? [0, 1].map(() => [bq('lp', FM_LP, 0.5412, 0, fs), bq('lp', FM_LP, 1.3066, 0, fs)]) : null;
    this.reverb = new StereoReverb(fs);
    const N = this.N = Math.max(8, Math.round(0.0015 * fs));
    const C = this.C = nextPow2(N + 2);
    this.Cmask = C - 1;
    this.dl = [new Float64Array(N), new Float64Array(N)];
    this.pk = new Float64Array(C);
    this.dq = new Int32Array(C);
    this.dqH = 0; this.dqT = 0; this.n = 0; this.dlI = 0;
    this.limG = 1; this.limA = 1 - Math.exp(-1 / (N * 0.35)); this.limR = 1 - Math.exp(-1 / (0.08 * fs));
    this.mx = new Float32Array(6); this.grOut = new Float32Array(6);
    this.blocks = 0; this.limMin = 1;
    this.kT = new Float64Array(5).fill(1); this.kC = new Float64Array(5).fill(1);
    this.port.onmessage = e => {
      const d = e.data;
      if (!d) return;
      if (d.type === 'params') Object.assign(this.p, d.params);
      else if (d.type === 'bypass') {
        const nb = !!d.v;
        if (nb && !this.bypass) { this.reverb.reset(); this.mx.fill(0); this.blocks = 0; this.limMin = 1; }
        this.bypass = nb;
      } else if (d.type === 'meter') {
        this.meterOn = !!d.v;
        if (!this.meterOn) { this.mx.fill(0); this.blocks = 0; this.limMin = 1; }
      }
    };
  }
  updateEq() {
    const fs = this.fs, s = this.s, on = this.eqOn;
    on[0] = Math.abs(s.bass) > 1e-4 ? 1 : 0;
    on[1] = Math.abs(s.lowmid) > 1e-4 ? 1 : 0;
    on[2] = Math.abs(s.mid) > 1e-4 ? 1 : 0;
    on[3] = Math.abs(s.presence) > 1e-4 ? 1 : 0;
    on[4] = Math.abs(s.treble) > 1e-4 ? 1 : 0;
    on[5] = Math.abs(s.air) > 1e-4 ? 1 : 0;
    on[6] = Math.abs(s.voice) > 1e-4 ? 1 : 0;
    on[7] = Math.abs(s.deep) > 1e-4 ? 1 : 0;
    const mf = Math.max(0, Math.min(1, s.muffle || 0));
    on[8] = mf > 1e-4 ? 1 : 0;
    for (let c = 0; c < 2; c++) {
      const e = this.eq[c];
      if (on[0]) e.bass.set('ls', 105, 0.7, s.bass, fs); else e.bass.reset();
      if (on[1]) e.lowmid.set('peak', 300, 1.0, s.lowmid, fs); else e.lowmid.reset();
      if (on[2]) e.mid.set('peak', 1000, 0.9, s.mid, fs); else e.mid.reset();
      if (on[3]) e.presence.set('peak', 3200, 0.9, s.presence, fs); else e.presence.reset();
      if (on[4]) e.treble.set('hs', 7000, 0.7, s.treble, fs); else e.treble.reset();
      if (on[5]) e.air.set('hs', 12500, 0.7, s.air, fs); else e.air.reset();
    }
    if (on[6]) {
      this.mvoice.set('peak', 2800, 1.1, 1.4 * s.voice, fs);
      this.mwarm.set('peak', 190, 1.1, 2.0 * s.voice, fs);
    } else { this.mvoice.reset(); this.mwarm.reset(); }
    if (on[7]) this.mdeep.set('peak', 140, 0.75, 2.6 * s.deep, fs); else this.mdeep.reset();
    if (on[8]) {
      const fc = 16000 * Math.pow(260 / 16000, Math.pow(mf, 0.72));
      for (let c = 0; c < 2; c++) {
        this.muf[c][0].set('lp', fc, 0.5412, 0, fs);
        this.muf[c][1].set('lp', fc, 1.3066, 0, fs);
      }
    } else {
      this.muf[0][0].reset(); this.muf[0][1].reset(); this.muf[1][0].reset(); this.muf[1][1].reset();
    }
  }
  process(inputs, outputs) {
    if (this.bypass) return true;
    const inp = inputs[0], out = outputs[0];
    if (!out || !out.length) return true;
    const oL = out[0], oR = out[1] || out[0], n = oL.length;
    if (!inp || !inp.length) {
      if (this.reverb.tail > 1e-6) {
        if (!this.w || this.w[0].length < n) this.w = Array.from({ length: 5 }, () => new Float64Array(n));
        const l = this.w[0], r = this.w[1]; l.fill(0); r.fill(0);
        this.reverb.process(l, r, n, this.p.reverb, this.p.reverbSize);
        const ceil = dB(Math.min(0, this.p.ceiling));
        for (let i = 0; i < n; i++) {
          let vl = l[i], vr = r[i];
          if (vl > ceil) vl = ceil; else if (vl < -ceil) vl = -ceil;
          if (vr > ceil) vr = ceil; else if (vr < -ceil) vr = -ceil;
          oL[i] = vl; if (oR !== oL) oR[i] = vr;
        }
        this.meter(true);
        return true;
      }
      oL.fill(0); if (oR !== oL) oR.fill(0);
      this.gr.fill(0); this.limG = 1; this.meter(true);
      return true;
    }
    const iL = inp[0], iR = inp[1] || inp[0];
    const p = this.p, s = this.s, fs = this.fs, eqOn = this.eqOn;
    let dirty = false;
    const keys = this.eqKeys;
    for (let i = 0; i < 9; i++) {
      const k = keys[i], t = +p[k], c = s[k];
      if (Math.abs(t - c) > 1e-4) { s[k] = c + (t - c) * 0.3; dirty = true; } else s[k] = t;
    }
    if (dirty) this.updateEq();
    let ms = 0;
    for (let i = 0; i < n; i++) { const a = iL[i], b = iR[i]; ms += a * a + b * b; }
    ms *= 0.5 / n;
    const blockT = n / fs, aLev = 1 - Math.exp(-blockT / 0.8);
    if (ms > 1e-7) this.agcLev += (ms - this.agcLev) * aLev;
    const levDb = LOG_10 * Math.log(this.agcLev + 1e-12);
    if (levDb > -55) {
      const strength = 0.45 + 0.55 * p.agc;
      const want = p.agc > 0.001 ? Math.max(-18, Math.min(9, (AGC_TARGET - levDb) * strength)) : 0;
      const tau = want < this.agcGain ? 1.2 : 4.0;
      this.agcGain += (want - this.agcGain) * (1 - Math.exp(-blockT / tau));
    }
    const g0 = this.agcPrev, g1 = dB(this.agcGain); this.agcPrev = g1;
    const comp = Math.max(0, Math.min(1, p.comp));
    const ratio = 1 + comp * RATIO_K, slope = 1 - 1 / ratio, knee = 6;
    const thr = this.thr, mkl = this.mkl;
    for (let b = 0; b < 5; b++) {
      thr[b] = BANDS[b].typ + 6 - comp * 12;
      mkl[b] = BANDS[b].mk * comp * 4.5;
    }
    const sW = (p.width * 0.01) * (1 - SIDE_CUT * s.voice);
    const dsAmt = Math.max(0, Math.min(1, p.deess)), dsThr = DS_THR + (1 - dsAmt) * 10, dsSlope = 0.35 + dsAmt * 0.8;
    const trim = dB(OUT_TRIM + comp * 2.0);
    const ceil = dB(Math.min(0, p.ceiling));
    const e = this.eq, sp = this.split, env = this.env, cA = this.coefA, cR = this.coefR;
    const mx = this.mx, kT = this.kT, kC = this.kC;
    if (!this.w || this.w[0].length < n) {
      this.w = Array.from({ length: 5 }, () => new Float64Array(n));
      this.bL = Array.from({ length: 5 }, () => new Float64Array(n));
      this.bR = Array.from({ length: 5 }, () => new Float64Array(n));
      this.e8 = Array.from({ length: 5 }, () => new Float64Array((n >> 3) + 1));
      this.d8 = new Float64Array((n >> 3) + 1);
    }
    const [l, r, m, sd, sb] = this.w, bL = this.bL, bR = this.bR, e8 = this.e8, d8 = this.d8;
    const dg = (g1 - g0) / n;
    for (let i = 0; i < n; i++) { const ag = g0 + dg * i; l[i] = iL[i] * ag; r[i] = iR[i] * ag; }
    for (let c = 0; c < 2; c++) {
      const q = e[c], x = c ? r : l;
      q.hpf.block(x, n);
      if (eqOn[0]) q.bass.block(x, n);
      if (eqOn[1]) q.lowmid.block(x, n);
      if (eqOn[2]) q.mid.block(x, n);
      if (eqOn[3]) q.presence.block(x, n);
      if (eqOn[4]) q.treble.block(x, n);
      if (eqOn[5]) q.air.block(x, n);
    }
    for (let i = 0; i < n; i++) { m[i] = (l[i] + r[i]) * 0.5; sd[i] = (l[i] - r[i]) * 0.5; }
    if (eqOn[6]) block2(this.mvoice, this.mwarm, m, n);
    if (eqOn[7]) this.mdeep.block(m, n);
    const rm = this.rm, rs = this.rs;
    for (let j = 0; j < 14; j += 2) block2(rm[j], rm[j + 1], m, n);
    for (let j = 0; j < 14; j += 2) block2(rs[j], rs[j + 1], sd, n);
    for (let i = 0; i < n; i++) { const s_ = sd[i] * sW; l[i] = m[i] + s_; r[i] = m[i] - s_; sb[i] = m[i]; }
    if (dsAmt > 0) {
      this.dsBp.block(sb, n);
      let de = this.dsEnv, re = this.refEnv; const dA = this.dsA, dR = this.dsR, rA = this.refA, rR = this.refR;
      for (let i = 0; i < n; i++) {
        const sb2 = sb[i] * sb[i], m2 = m[i] * m[i];
        de += (sb2 - de) * (sb2 > de ? dA : dR);
        re += (m2 - re) * (m2 > re ? rA : rR);
        if ((i & 7) === 0) {
          const rel = LOG_10 * Math.log((de + 1e-12) / (re + 1e-12));
          d8[i >> 3] = rel > dsThr ? Math.min(10, (rel - dsThr) * dsSlope) : 0;
        }
      }
      this.dsEnv = de; this.refEnv = re;
    } else {
      d8.fill(0);
    }
    sp[0].block(l, bL, n); sp[1].block(r, bR, n);
    const halfKnee = knee * 0.5, inv2Knee = slope / (2 * knee);
    for (let b = 0; b < 5; b++) {
      const x = bL[b], y = bR[b], a8 = e8[b], ca = cA[b], cr = cR[b]; let v = env[b];
      for (let i = 0; i < n; i++) {
        const p2 = x[i] * x[i], q2 = y[i] * y[i], x2 = p2 > q2 ? p2 : q2;
        v += (x2 - v) * (x2 > v ? ca : cr);
        if ((i & 7) === 0) a8[i >> 3] = v;
      }
      env[b] = v;
      let k = kC[b], t_ = kT[b], top = mx[b]; const th = thr[b], mb = mkl[b];
      for (let i = 0; i < n; i++) {
        if ((i & 7) === 0) {
          const ov = LOG_10 * Math.log(a8[i >> 3] + 1e-14) - th; let g;
          if (ov <= -halfKnee) g = 0;
          else if (ov >= halfKnee) g = ov * slope;
          else { const t = ov + halfKnee; g = inv2Knee * t * t; }
          if (b === 4) g += d8[i >> 3]; else if (b === 3) g += d8[i >> 3] * 0.4;
          if (g > top) top = g;
          t_ = dB(mb - g);
        }
        k += (t_ - k) * 0.2;
        if (b) { l[i] += x[i] * k; r[i] += y[i] * k; } else { l[i] = x[i] * k; r[i] = y[i] * k; }
      }
      kC[b] = k; kT[b] = t_; mx[b] = top;
    }
    for (let i = 0; i < n; i++) { l[i] *= trim; r[i] *= trim; }
    if (this.fm) {
      block2(this.fm[0][0], this.fm[0][1], l, n);
      block2(this.fm[1][0], this.fm[1][1], r, n);
    }
    if (eqOn[8]) {
      block2(this.muf[0][0], this.muf[0][1], l, n);
      block2(this.muf[1][0], this.muf[1][1], r, n);
      const swM = 1 - 0.35 * Math.max(0, Math.min(1, s.muffle || 0));
      for (let i = 0; i < n; i++) { const mid = (l[i] + r[i]) * 0.5, side = (l[i] - r[i]) * 0.5 * swM; l[i] = mid + side; r[i] = mid - side; }
    }
    this.reverb.process(l, r, n, p.reverb, p.reverbSize);
    const N = this.N, Cmask = this.Cmask, d0 = this.dl[0], d1 = this.dl[1], pk = this.pk, dq = this.dq, lA = this.limA, lR = this.limR;
    let nn = this.n, idx = this.dlI, H_ = this.dqH, T_ = this.dqT, G = this.limG, lo = this.limMin;
    for (let i = 0; i < n; i++) {
      const ol = l[i], or = r[i], al = ol < 0 ? -ol : ol, ar = or < 0 ? -or : or, a = al > ar ? al : ar;
      const dlL = d0[idx], dlR = d1[idx];
      d0[idx] = ol; d1[idx] = or;
      if (++idx === N) idx = 0;
      pk[nn & Cmask] = a;
      while (T_ > H_ && pk[dq[(T_ - 1) & Cmask] & Cmask] <= a) T_--;
      dq[T_ & Cmask] = nn; T_++;
      while (dq[H_ & Cmask] < nn - N) H_++;
      const wp = pk[dq[H_ & Cmask] & Cmask], tgt = wp > ceil ? ceil / wp : 1;
      G += (tgt - G) * (tgt < G ? lA : lR);
      let yl = dlL * G, yr = dlR * G;
      if (yl > ceil) yl = ceil; else if (yl < -ceil) yl = -ceil;
      if (yr > ceil) yr = ceil; else if (yr < -ceil) yr = -ceil;
      if (G < lo) lo = G;
      oL[i] = yl; if (oR !== oL) oR[i] = yr;
      nn++;
    }
    if (nn > 1e8) {
      const base = nn - N - 2;
      for (let j = H_; j < T_; j++) dq[j & Cmask] -= base;
      nn -= base;
      const shift = H_ & ~Cmask;
      H_ -= shift; T_ -= shift;
    }
    this.n = nn; this.dlI = idx; this.dqH = H_; this.dqT = T_; this.limG = G; this.limMin = lo;
    this.meter(false);
    return true;
  }
  meter(silent) {
    if (!this.meterOn) return;
    if (++this.blocks >= 8) {
      const out = this.grOut;
      if (silent) out.fill(0);
      else {
        out[0] = this.mx[0]; out[1] = this.mx[1]; out[2] = this.mx[2];
        out[3] = this.mx[3]; out[4] = this.mx[4]; out[5] = -lin2db(this.limMin);
      }
      this.port.postMessage({ type: 'gr', v: out });
      this.mx.fill(0); this.blocks = 0; this.limMin = 1;
    }
  }
}
registerProcessor('cloudfm-radio', RadioProcessor);

// ====== Égaliseur 20 bandes + limiteur de sécurité (après Original / Radio) ======
const EQ_F = [22, 31, 44, 62, 88, 125, 176, 250, 354, 500, 707, 1000, 1400, 2000, 2800, 4000, 5600, 8000, 11000, 16000];
class EqProcessor extends AudioWorkletProcessor {
  constructor(o) {
    super(); const fs = this.fs = sampleRate; this.f = [0, 1].map(() => EQ_F.map(() => new Biquad()));
    this.g = new Float64Array(20); this.t = new Float64Array(20); this.pre = 1; this.preT = 1; this.k = 1 - Math.exp(-128 / (fs * 0.012));
    const N = this.N = Math.round(0.003 * fs), M = this.M = N + 1, Q = nextPow2(N + 2);
    this.Qmask = Q - 1;
    this.dl = [new Float64Array(N), new Float64Array(N)];
    this.rq = new Float64Array(Q).fill(1);
    this.bx = new Float64Array(M).fill(1);
    this.sum = M;
    this.dq = new Int32Array(Q);
    this.h = 0; this.e = 0; this.n = 0; this.dlI = 0; this.bxI = 0;
    this.rel = 1; this.kr = 1 - Math.exp(-1 / (0.09 * fs)); this.x = [new Float64Array(128), new Float64Array(128)];
    this.port.onmessage = e => this.set(e.data);
    const p = o && o.processorOptions;
    if (p && p.g) { this.set(p); this.g.set(this.t); this.pre = this.preT; for (let i = 0; i < 20; i++) if (this.g[i]) this.coef(i); }
  }
  set(d) { if (d && d.g) { for (let i = 0; i < 20; i++) this.t[i] = +d.g[i] || 0; this.preT = dB(+d.pre || 0); } }
  coef(i) { const g = this.g[i]; for (const c of this.f) i === 0 ? c[i].set('ls', 27, 0.9, g, this.fs) : i === 19 ? c[i].set('hs', 12500, 0.9, g, this.fs) : c[i].set('peak', EQ_F[i], 1.8, g, this.fs); }
  process(inp, out) {
    const I = inp[0], O = out[0], n = O[0].length, N = this.N, M = this.M, Qmask = this.Qmask;
    const d0 = this.dl[0], d1 = this.dl[1], o0 = O[0], o1 = O[1];
    let on = Math.abs(this.pre - 1) > 1e-6 || this.preT !== 1;
    for (let i = 0; i < 20; i++) if (this.g[i] || this.t[i]) { on = true; break; }

    // Chemin rapide sans clic quand l'égaliseur est plat/désactivé : simple ligne à retard sans limiteur ni deque
    if (!on && this.rel >= 0.999999 && Math.abs(this.sum - M) < 1e-5) {
      const s0 = I && I[0], s1 = I && (I[1] || I[0]);
      let y = this.dlI, a = this.bxI, k = this.n;
      const rq = this.rq, bx = this.bx;
      if (s0) {
        for (let j = 0; j < n; j++) {
          o0[j] = d0[y]; d0[y] = s0[j];
          if (o1) o1[j] = d1[y];
          d1[y] = s1[j];
          if (++y === N) y = 0;
          rq[k & Qmask] = 1; bx[a] = 1; if (++a === M) a = 0;
          k++;
        }
      } else {
        for (let j = 0; j < n; j++) {
          o0[j] = d0[y]; d0[y] = 0;
          if (o1) o1[j] = d1[y];
          d1[y] = 0;
          if (++y === N) y = 0;
          rq[k & Qmask] = 1; bx[a] = 1; if (++a === M) a = 0;
          k++;
        }
      }
      this.dlI = y; this.bxI = a; this.n = k; this.h = 0; this.e = 0; this.sum = M;
      if (this.n > 1e8) this.n = this.n & Qmask;
      return true;
    }

    const x = this.x;
    if (x[0].length < n) { x[0] = new Float64Array(n); x[1] = new Float64Array(n); }
    for (let c = 0; c < 2; c++) { const s = I && (I[c] || I[0]); if (s) x[c].set(s); else x[c].fill(0, 0, n); }
    for (let i = 0; i < 20; i++) {
      const d = this.t[i] - this.g[i];
      if (d) { this.g[i] = Math.abs(d) < 0.004 ? this.t[i] : this.g[i] + d * this.k; this.coef(i); }
      if (!this.g[i]) { this.f[0][i].reset(); this.f[1][i].reset(); continue; }
      this.f[0][i].block(x[0], n); this.f[1][i].block(x[1], n);
    }
    const p0 = this.pre; this.pre = Math.abs(this.preT - p0) < 1e-5 ? this.preT : p0 + (this.preT - p0) * this.k;
    const dp = (this.pre - p0) / n, C = 0.8912509, rq = this.rq, bx = this.bx, dq = this.dq, kr = this.kr;
    const x0 = x[0], x1 = x[1];
    let k = this.n, y = this.dlI, a = this.bxI, h = this.h, e = this.e, rel = this.rel, sum = this.sum;
    for (let j = 0; j < n; j++) {
      const g = p0 + dp * (j + 1), l = x0[j] * g, r = x1[j] * g;
      const al = l < 0 ? -l : l, ar = r < 0 ? -r : r, pk = al > ar ? al : ar;
      const q = pk > C ? C / pk : 1;
      rq[k & Qmask] = q;
      while (e !== h && rq[dq[(e - 1) & Qmask] & Qmask] >= q) e--;
      dq[e & Qmask] = k; e++;
      while (dq[h & Qmask] < k - N) h++;
      const mn = rq[dq[h & Qmask] & Qmask];
      rel = mn < rel ? mn : rel + (1 - rel) * kr;
      if (rel > 0.999999) rel = 1;
      sum += rel - bx[a]; bx[a] = rel;
      if (++a === M) a = 0;
      let G = sum / M; if (G > 0.9999999) G = 1;
      o0[j] = d0[y] * G; d0[y] = l;
      if (o1) o1[j] = d1[y] * G;
      d1[y] = r;
      if (++y === N) y = 0;
      k++;
    }
    if (k > 1e8) {
      const base = k - N - 2;
      for (let j = h; j < e; j++) dq[j & Qmask] -= base;
      k -= base;
      const shift = h & ~Qmask;
      h -= shift; e -= shift;
    }
    this.n = k; this.dlI = y; this.bxI = a; this.h = h; this.e = e; this.rel = rel; this.sum = sum;
    return true;
  }
}
registerProcessor('cloudfm-eq', EqProcessor);
