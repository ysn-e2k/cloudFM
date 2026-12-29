
// ====== Platine en direct : garde les 20 dernières secondes et les joue à la vitesse de la main ======
class LivePlatter extends AudioWorkletProcessor {
  constructor() {
    super(); const N = this.N = Math.ceil(20 * sampleRate); this.b = [new Float32Array(N), new Float32Array(N)]; this.w = 0; this.lo = 0; this.rec = false; this.on = false; this.held = false; this.p = 0; this.tg = 0; this.v = 0; this.rate = 0; this.tau = 0.09; this.a = 0; this.gate = 0; this.gt = 0; this.n = 0; this.c = 0; this.lock = false;
    this.port.onmessage = ({ data: d }) => {
      if (d.t === 'rec') this.rec = d.v; else if (d.t === 'cut') { if (!this.on) this.lo = this.w; }
      else if (d.t === 'on') { this.on = this.held = true; this.n = d.n; if (!d.again) { this.p = this.w; this.v = d.v; } this.tg = this.p; this.p0 = this.p; this.gate = d.again ? this.gate : 0; this.gt = 1; this.a = d.v ? 1 : 0; this.lock = false; }
      else if (d.t === 'by') this.tg = Math.min(this.w, Math.max(this.lo, this.tg + d.d * sampleRate));
      else if (d.t === 'free') { this.held = false; this.rate = d.rate; this.tau = 0.07 + Math.min(0.28, Math.abs(this.v) * 0.025); }
      else if (d.t === 'off') this.gt = 0;
    };
  }
  rd(b, x) { const N = this.N, i = Math.floor(x), f = x - i; if (i - 1 < this.lo || i + 2 >= this.w) return 0; const a = b[(i - 1) % N], c = b[i % N], d = b[(i + 1) % N], e = b[(i + 2) % N]; return c + 0.5 * f * (d - a + f * (2 * a - 5 * c + 4 * d - e + f * (3 * (c - d) + e - a))); }
  process(inp, out) {
    if (!this.rec && !this.on) return true;
    const I = inp[0], O = out[0], n = O[0].length, fs = sampleRate, N = this.N, L = this.b[0], R = this.b[1];
    // pendant qu'on tient le disque, la suite continue d'arriver : elle sert à aller vers l'avant
    if (this.rec && I && I[0] && !(this.on && this.w + 128 - this.p > N - fs)) { const l = I[0], r = I[1] || l; let k = this.w % N; for (let i = 0; i < n; i++) { L[k] = l[i]; R[k] = r[i]; if (++k === N) k = 0; } this.w += n; if (this.w - this.lo > N - 256) this.lo = this.w - N + 256; }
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
