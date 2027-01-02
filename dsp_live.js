
// ====== Platine en direct : garde les ~10 dernières secondes (buffer puissance de 2 sans modulo, 2x moins de RAM) ======
class LivePlatter extends AudioWorkletProcessor {
  constructor() {
    super();
    let N = 1; while (N < 10 * sampleRate) N <<= 1;
    this.N = N; this.M = N - 1;
    this.b = [new Float32Array(N), new Float32Array(N)]; this.w = 0; this.lo = 0; this.rec = false; this.on = false; this.held = false; this.p = 0; this.tg = 0; this.v = 0; this.rate = 0; this.tau = 0.09; this.a = 0; this.gate = 0; this.gt = 0; this.n = 0; this.c = 0; this.lock = false;
    this.port.onmessage = ({ data: d }) => {
      if (d.t === 'rec') this.rec = d.v; else if (d.t === 'cut') { if (!this.on) this.lo = this.w; }
      else if (d.t === 'on') { this.on = this.held = true; this.n = d.n; if (!d.again) { this.p = this.w; this.v = d.v; } this.tg = this.p; this.p0 = this.p; this.gate = d.again ? this.gate : 0; this.gt = 1; this.a = d.v ? 1 : 0; this.lock = false; }
      else if (d.t === 'by') this.tg = Math.min(this.w, Math.max(this.lo, this.tg + d.d * sampleRate));
      else if (d.t === 'free') { this.held = false; this.rate = d.rate; this.tau = 0.07 + Math.min(0.28, Math.abs(this.v) * 0.025); }
      else if (d.t === 'off') this.gt = 0;
    };
  }
  rd(b, x) { const M = this.M, i = Math.floor(x), f = x - i; if (i - 1 < this.lo || i + 2 >= this.w) return 0; const a = b[(i - 1) & M], c = b[i & M], d = b[(i + 1) & M], e = b[(i + 2) & M]; return c + 0.5 * f * (d - a + f * (2 * a - 5 * c + 4 * d - e + f * (3 * (c - d) + e - a))); }
  process(inp, out) {
    if (!this.rec && !this.on) return true;
    const I = inp[0], O = out[0], n = O[0].length, fs = sampleRate, N = this.N, M = this.M, L = this.b[0], R = this.b[1];
    if (this.rec && I && I[0] && !(this.on && this.w + 128 - this.p > N - fs)) { const l = I[0], r = I[1] || l; let k = this.w & M; for (let i = 0; i < n; i++) { L[k] = l[i]; R[k] = r[i]; k = (k + 1) & M; } this.w += n; if (this.w - this.lo > N - 256) this.lo = this.w - N + 256; }
    if (!this.on) return true;
    const w = 70 / fs, kv = 1 - Math.exp(-1 / (this.tau * fs)), kf = 1 / (0.012 * fs); let hit = false;
    for (let i = 0; i < n; i++) {
      if (this.held) this.v += w * w * (this.tg - this.p) - 2 * w * this.v; else { this.v += (this.rate - this.v) * kv; if (Math.abs(this.v - this.rate) < 2e-4) this.v = this.rate; }
      this.p += this.v; if (this.p < this.lo + 2) { this.p = this.lo + 2; if (this.v < 0) this.v = 0; } else if (this.p > this.w - 3) { this.p = this.w - 3; if (this.v > 1) this.v = 1; hit = !this.held; }
      this.gate += clampStep(this.gt - this.gate, kf); this.a += (Math.min(1, Math.abs(this.v) * 3) - this.a) * 0.006; const g = this.gate * this.a; O[0][i] = this.rd(L, this.p) * g; if (O[1]) O[1][i] = this.rd(R, this.p) * g;
    }
    if (!this.gt && this.gate <= 0) { this.on = false; this.lo = this.w; return true; }
    if (!this.held && !this.lock && (this.v === this.rate || hit)) { this.lock = true; this.port.postMessage({ lock: true, d: (this.p - this.p0) / fs, room: (this.w - this.p) / fs, n: this.n }); }
    else if (++this.c % 3 === 0) this.port.postMessage({ d: (this.p - this.p0) / fs, v: this.v, n: this.n });
    return true;
  }
}
const clampStep = (d, k) => (d > k ? k : d < -k ? -k : d);
registerProcessor('platter-live', LivePlatter);

// ====== Sonde mono pré-DSP pour détection IA Fakeprint (0 % CPU quand inactif) ======
class AiSpy extends AudioWorkletProcessor {
  constructor() {
    super();
    this.on = false; this.tok = 0; this.buf = new Float32Array(4096); this.pos = 0;
    this.port.onmessage = ({ data: d }) => {
      if (!d) return;
      this.on = !!d.on;
      if (d.tok != null) { this.tok = d.tok; this.pos = 0; }
      if (!this.on) this.pos = 0;
    };
  }
  process(inp) {
    if (!this.on) return true;
    const I = inp[0]; if (!I || !I[0]) return true;
    const l = I[0], r = I[1] || l, n = l.length;
    let p = this.pos, b = this.buf;
    for (let i = 0; i < n; i++) {
      b[p++] = 0.5 * (l[i] + r[i]);
      if (p >= 4096) {
        const out = b;
        b = this.buf = new Float32Array(4096);
        p = 0;
        this.port.postMessage({ tok: this.tok, pcm: out }, [out.buffer]);
      }
    }
    this.pos = p;
    return true;
  }
}
registerProcessor('cloudfm-aispy', AiSpy);
