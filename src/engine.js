/* ---------- Phase 3: single-file AudioWorklet physical-modeling bridge (from CHROMA) ----------
 * Same equation, two rates:
 *   - trilab-ks:    1D Wave Equation (Karplus-Strong plucked string) -> connected to `wave`
 *   - trilab-bow:   Stick-slip Helmholtz friction oscillator         -> connected to `incline`
 *   - trilab-modal: 8-partial ZDF SVF modal resonator (CHROMA kernel)-> connected to `periodic` / `bohr`
 *
 * Loaded lazily via Blob URL (zero CPU cost until user enables audio on a physical model).
 * Gracefully falls back to AU on environments where AudioWorklet is blocked (e.g. strict file://).
 */
const TRILAB_WORKLET_SRC = `
const clamp = (x, a, b) => x < a ? a : (x > b ? b : x);

/* ---- 1) Karplus-Strong 1D Wave Equation string ---- */
class TriLabKS extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'freq',   defaultValue: 220,  minValue: 55,  maxValue: 1760, automationRate: 'k-rate' },
      { name: 'damp',   defaultValue: 0.992,minValue: 0.85,maxValue: 0.9985, automationRate: 'k-rate' },
      { name: 'bright', defaultValue: 0.65, minValue: 0.05,maxValue: 0.98, automationRate: 'k-rate' },
      { name: 'gain',   defaultValue: 0.0,  minValue: 0.0, maxValue: 0.8,  automationRate: 'k-rate' }
    ];
  }
  constructor() {
    super();
    this.maxLen = Math.ceil(sampleRate / 40);
    this.buf = new Float32Array(this.maxLen);
    this.idx = 0;
    this.lp = 0;
    this.dcX = 0;
    this.dcY = 0;
    this.port.onmessage = e => {
      const m = e.data;
      if (m && m.cmd === 'pluck') {
        const amp = clamp(m.amp ?? 0.8, 0.05, 1);
        const f = clamp(m.freq ?? 220, 55, 1760);
        const N = clamp(Math.round(sampleRate / f), 12, this.maxLen - 2);
        const bright = clamp(m.bright ?? 0.7, 0.05, 0.98);
        let prev = 0;
        for (let i = 0; i < N; i++) {
          const n = (Math.random() * 2 - 1) * amp;
          prev = prev + (n - prev) * bright;
          this.buf[i] = prev;
        }
        for (let i = N; i < this.maxLen; i++) this.buf[i] = 0;
        this.idx = N % this.maxLen;
        this.lp = 0;
      }
    };
  }
  process(inputs, outputs, parameters) {
    const out = outputs[0][0];
    if (!out) return true;
    const freq = parameters.freq[0];
    const damp = parameters.damp[0];
    const bright = parameters.bright[0];
    const gain = parameters.gain[0];
    const delayF = clamp(sampleRate / freq - 0.5, 8, this.maxLen - 3);
    const dInt = Math.floor(delayF);
    const frac = delayF - dInt;
    const bLen = this.maxLen;

    for (let i = 0; i < out.length; i++) {
      const r0 = (this.idx - dInt + bLen) % bLen;
      const r1 = (r0 - 1 + bLen) % bLen;
      const x = this.buf[r0] + (this.buf[r1] - this.buf[r0]) * frac;
      this.lp = this.lp + (x - this.lp) * bright;
      const y = clamp(this.lp * damp, -1.2, 1.2);
      this.buf[this.idx] = y;
      this.idx = (this.idx + 1) % bLen;
      // gentle DC blocker
      const dcy = x - this.dcX + 0.995 * this.dcY;
      this.dcX = x;
      this.dcY = dcy;
      out[i] = Math.tanh(dcy * 1.4) * gain;
    }
    return true;
  }
}
registerProcessor('trilab-ks', TriLabKS);

/* ---- 2) Stick-Slip Bowed String (Helmholtz / Coulomb-Stribeck friction) ---- */
class TriLabBow extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'freq',     defaultValue: 196,  minValue: 55,  maxValue: 1100, automationRate: 'k-rate' },
      { name: 'muS',      defaultValue: 0.5,  minValue: 0.05,maxValue: 1.0,  automationRate: 'k-rate' },
      { name: 'muK',      defaultValue: 0.3,  minValue: 0.02,maxValue: 0.95, automationRate: 'k-rate' },
      { name: 'pressure', defaultValue: 0.45, minValue: 0.0, maxValue: 1.2,  automationRate: 'k-rate' },
      { name: 'bowVel',   defaultValue: 0.35, minValue: 0.0, maxValue: 1.0,  automationRate: 'k-rate' },
      { name: 'gain',     defaultValue: 0.0,  minValue: 0.0, maxValue: 0.7,  automationRate: 'k-rate' }
    ];
  }
  constructor() {
    super();
    this.maxLen = Math.ceil(sampleRate / 45);
    this.nut = new Float32Array(this.maxLen);
    this.bridge = new Float32Array(this.maxLen);
    this.iN = 0;
    this.iB = 0;
    this.lp = 0;
    this.dcX = 0;
    this.dcY = 0;
  }
  process(inputs, outputs, parameters) {
    const out = outputs[0][0];
    if (!out) return true;
    const freq = parameters.freq[0];
    const muS = parameters.muS[0];
    const muK = Math.min(muS, parameters.muK[0]);
    const pressure = parameters.pressure[0];
    const bowVel = parameters.bowVel[0];
    const gain = parameters.gain[0];

    const totalDelay = clamp(sampleRate / freq - 2, 16, this.maxLen - 4);
    const dBridge = Math.max(4, Math.floor(totalDelay * 0.19)); // classic bow position ~1/5
    const dNut = Math.max(8, Math.floor(totalDelay - dBridge));
    const bLen = this.maxLen;

    // Friction slope: larger (muS - muK) sharpens stick-slip bite
    const deltaMu = clamp(muS - muK, 0.02, 0.8);
    const slipSlope = 2.0 + (1.0 - pressure) * 5.0;

    for (let i = 0; i < out.length; i++) {
      const vb = this.bridge[(this.iB - dBridge + bLen) % bLen];
      const vn = this.nut[(this.iN - dNut + bLen) % bLen];

      // Reflections at bridge (lossy inverted) and nut (inverted)
      this.lp = this.lp + (-vb - this.lp) * 0.35;
      const vBridgeIn = this.lp * 0.985;
      const vNutIn = -vn * 0.992;

      const vString = vBridgeIn + vNutIn;
      const dv = bowVel - vString;
      // Stribeck-like reflection curve: high grip near dv=0, drops toward muK as slip grows
      const grip = Math.exp(-slipSlope * Math.abs(dv) * (1.1 - deltaMu * 0.6));
      const coeff = clamp(pressure * (muK + deltaMu * grip), 0.0, 0.92);
      const excite = dv * coeff * 0.85 + (Math.random() * 2 - 1) * 0.012 * bowVel * pressure;

      const nextN = clamp(vBridgeIn + excite * 0.5, -1.2, 1.2);
      const nextB = clamp(vNutIn + excite * 0.5, -1.2, 1.2);

      this.nut[this.iN] = nextN;
      this.bridge[this.iB] = nextB;
      this.iN = (this.iN + 1) % bLen;
      this.iB = (this.iB + 1) % bLen;

      const raw = vb * 0.75 + vn * 0.25;
      const dcy = raw - this.dcX + 0.995 * this.dcY;
      this.dcX = raw;
      this.dcY = dcy;
      out[i] = Math.tanh(dcy * 1.8) * gain;
    }
    return true;
  }
}
registerProcessor('trilab-bow', TriLabBow);

/* ---- 3) 8-Partial ZDF SVF Modal Resonator (CHROMA renderModal kernel) ---- */
class TriLabModal extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'gain', defaultValue: 0.35, minValue: 0.0, maxValue: 0.85, automationRate: 'k-rate' }
    ];
  }
  constructor() {
    super();
    this.res = Array.from({ length: 8 }, () => ({ g: 0.1, k: 0.05, h: 1, i1: 0, i2: 0, amp: 0 }));
    this.activeModes = 0;
    this.burst = 0;
    this.exc = 'strike';
    this.excLP = 0;
    this.port.onmessage = e => {
      const m = e.data;
      if (m && m.cmd === 'trigger' && Array.isArray(m.partials)) {
        const sr = sampleRate;
        this.exc = m.exc || 'strike';
        this.activeModes = Math.min(8, m.partials.length);
        for (let i = 0; i < this.activeModes; i++) {
          const pt = m.partials[i];
          const f = clamp(pt.freq || 440, 40, sr * 0.42);
          const decay = clamp(pt.decay || 1.4, 0.08, 6.0);
          const g = Math.tan(Math.PI * f / sr);
          // Q derived from decay time: tau = Q / (pi * f)
          const Q = clamp(Math.PI * f * decay * 0.45, 4, 450);
          const k = 1 / Q;
          const r = this.res[i];
          r.g = g;
          r.k = k;
          r.h = 1 / (1 + g * (g + k));
          r.amp = clamp(pt.amp ?? 0.5, 0, 1);
          // reset slightly for crisp attack without pop
          if (this.exc === 'strike') { r.i1 *= 0.25; r.i2 *= 0.25; }
        }
        this.burst = 1.0;
      }
    };
  }
  process(inputs, outputs, parameters) {
    const out = outputs[0][0];
    if (!out) return true;
    const gain = parameters.gain[0];
    const bDec = Math.exp(-8 / (0.018 * sampleRate));
    for (let s = 0; s < out.length; s++) {
      let exc = (Math.random() * 2 - 1);
      if (this.exc === 'strike') {
        this.burst *= bDec;
        exc *= this.burst;
      } else if (this.exc === 'bow') {
        exc *= 0.14 + 0.1 * this.burst;
        this.burst *= Math.exp(-8 / (0.12 * sampleRate));
      } else {
        exc *= 0.22;
      }
      this.excLP += (exc - this.excLP) * 0.45;
      const inp = this.excLP * 1.6;
      let sum = 0;
      for (let i = 0; i < this.activeModes; i++) {
        const r = this.res[i];
        const v3 = inp - r.i2;
        const v1 = (r.i1 + r.g * v3) * r.h;
        const v2 = r.i2 + r.g * v1;
        r.i1 = 2 * v1 - r.i1;
        r.i2 = 2 * v2 - r.i2;
        sum += v1 * r.amp;
      }
      out[s] = Math.tanh(sum * 0.35) * gain;
    }
    return true;
  }
}
registerProcessor('trilab-modal', TriLabModal);
`;

const TRILAB_ENGINE = {
  ready: false,
  failed: false,
  loading: null,
  nodes: {}, // { ks, bow, modal }

  async ensure() {
    if (this.ready) return true;
    if (this.failed) return false;
    if (this.loading) return this.loading;
    this.loading = (async () => {
      try {
        AU.unlock();
        if (!AU.ctx || !AU.ctx.audioWorklet) throw new Error('AudioWorklet unavailable');
        const url = URL.createObjectURL(new Blob([TRILAB_WORKLET_SRC], { type: 'text/javascript' }));
        await AU.ctx.audioWorklet.addModule(url);
        URL.revokeObjectURL(url);

        const mk = name => {
          const n = new AudioWorkletNode(AU.ctx, name, { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [1] });
          n.connect(AU.master);
          n.connect(AU.send);
          return n;
        };
        this.nodes.ks = mk('trilab-ks');
        this.nodes.bow = mk('trilab-bow');
        this.nodes.modal = mk('trilab-modal');
        this.ready = true;
        return true;
      } catch (e) {
        this.failed = true;
        console.warn('TriLab AudioWorklet fallback to AU:', e.message);
        return false;
      } finally {
        this.loading = null;
      }
    })();
    return this.loading;
  },

  setParam(kind, name, value, tc = 0.03) {
    const node = this.nodes[kind];
    if (!node || !AU.ctx) return;
    const p = node.parameters.get(name);
    if (p) p.setTargetAtTime(value, AU.ctx.currentTime, tc);
  },

  silenceAll() {
    if (!this.ready) return;
    this.setParam('ks', 'gain', 0, 0.04);
    this.setParam('bow', 'gain', 0, 0.04);
  },

  pluck(freq, amp = 0.85, bright = 0.72) {
    if (!this.ready || !this.nodes.ks) return;
    this.nodes.ks.port.postMessage({ cmd: 'pluck', freq, amp, bright });
  },

  triggerModal(partials, exc = 'strike') {
    if (!this.ready || !this.nodes.modal || !partials?.length) return;
    this.nodes.modal.port.postMessage({ cmd: 'trigger', partials, exc });
  }
};
