/* ---------- sonification registry & live control-rate bridge (Phase 1 & 2) ----------
 * Same equation, two rates:
 *   - mode: 'control'  -> runs from PLAY.after() and steers WebAudio params with setTargetAtTime()
 *   - mode: 'audio'    -> reserved for Phase 3 AudioWorklet physical models (CHROMA bridge)
 * Default OFF (twin of the live chart toggle #chartBtn).
 */
const SON = {};

/* ---------- elemental chord mapper (NIST ASD / CIAAW data in ELEMENTS) ---------- */
function elementPartials(z, n = 6) {
  const idx = clamp(Math.round(z) - 1, 0, ELEMENTS.length - 1);
  const el = ELEMENTS[idx];
  if (!el) return [];
  // el = [Z, sym, name, mass, config, en, ar, ie, category]
  const [, sym, , mass, , en, ar, ie] = el;

  // Hydrogen: real Balmer series ratios (n_i = 3..8 -> n_f = 2), folded into 220..1800 Hz
  if (sym === 'H') {
    const fBase = 261.63; // C4 reference
    const lines = [3, 4, 5, 6, 7, 8].map(ni => 1 / (1 / 4 - 1 / (ni * ni))); // wavelengths ~ relative
    const f0 = 1 / lines[0];
    return lines.slice(0, n).map((wl, i) => ({
      freq: +(fBase * ((1 / wl) / f0)).toFixed(2),
      amp: +(0.85 * Math.pow(0.76, i)).toFixed(3),
      decay: +(2.4 - i * 0.22).toFixed(2)
    }));
  }

  // General element: derive fundamental from ionization energy (ie in kJ/mol, ~375..2372)
  // and harmonic/inharmonic spectrum from covalent radius (ar), electronegativity (en), and mass.
  const ieNorm = ie != null ? clamp((ie - 375) / (2372 - 375), 0, 1) : 0.45;
  const enNorm = en != null ? clamp((en - 0.7) / (4.0 - 0.7), 0, 1) : 0.5;
  const arNorm = ar != null ? clamp((ar - 28) / (260 - 28), 0, 1) : 0.5;
  const baseHz = 110 * Math.pow(2, 0.8 + ieNorm * 1.45); // ~190 .. ~520 Hz
  // Higher electronegativity -> crisper, more harmonic; larger radius/mass -> deeper, slightly inharmonic
  const stretch = 1.0 + (1 - enNorm) * 0.085 + arNorm * 0.045;
  const decayBase = 0.85 + arNorm * 1.9 + Math.log10(Math.max(1, mass)) * 0.22;

  const out = [];
  for (let k = 1; k <= n; k++) {
    const ratio = Math.pow(k, stretch);
    let freq = baseHz * ratio;
    while (freq > 3200) freq *= 0.5;
    while (freq < 110) freq *= 2;
    out.push({
      freq: +freq.toFixed(2),
      amp: +(0.85 / Math.pow(k, 0.72 + (1 - enNorm) * 0.35)).toFixed(3),
      decay: +(decayBase / Math.pow(k, 0.42)).toFixed(2)
    });
  }
  return out;
}

/* ---------- Phase 1: three control-rate mappings ---------- */

// 1) Double pendulum: θ₁ -> pan, |ω₁| -> cutoff, ω₁ sign flip -> soft turning chime
SON.pend = {
  mode: 'control',
  voice: 'pad',
  baseFreq: 146.83, // D3
  out: [
    { key: 'pan',    fn: S => Math.sin(S.th[0]), as: 'pan',    range: [-0.85, 0.85] },
    { key: 'cutoff', fn: S => clamp(Math.abs(S.th[1]) / 8, 0, 1), as: 'cutoff', range: [220, 4200], curve: 'exp' },
    { key: 'pitch',  fn: S => clamp((S.th[2] % (Math.PI * 2)) / (Math.PI * 2), -1, 1), as: 'detune', range: [-120, 120] },
    { key: 'gain',   fn: S => clamp(0.18 + Math.abs(S.th[1]) / 16, 0.14, 0.55), as: 'gain', range: [0.05, 0.45] },
    { key: 'flip',   fn: S => Math.sign(S.th[1]) || 1, as: 'gate', edge: 'change', minGap: 0.14,
      play(S) { AU.noteF(293.66 * Math.pow(2, clamp(Math.round(Math.abs(S.th[2]) * 2), 0, 7) / 12), { dur: 0.65, vol: 0.16, pan: Math.sin(S.th[0]) * 0.7 }); } }
  ],
  twin: S => S.p.twin ? {
    pan: Math.sin(S.th2[0]) * 0.85,
    cutoff: 220 * Math.pow(4200 / 220, clamp(Math.abs(S.th2[1]) / 8, 0, 1)),
    detune: clamp((S.th2[2] % (Math.PI * 2)) / (Math.PI * 2), -1, 1) * 120,
    gain: clamp(0.12 + Math.abs(S.th2[1]) / 18, 0.08, 0.35)
  } : null
};

// 2) Exoplanet transit: starlight flux S.fl -> EDM-style sidechain ducking ("دراپِ آسمان")
SON.transit = {
  mode: 'control',
  voice: 'pad',
  baseFreq: 110, // A2 warm drone
  out: [
    { key: 'flux',   fn: S => clamp((S.fl - 0.96) / 0.04, 0, 1), as: 'gain',   range: [0.02, 0.42] },
    { key: 'bright', fn: S => clamp((S.fl - 0.96) / 0.04, 0, 1), as: 'cutoff', range: [160, 2600], curve: 'exp' },
    { key: 'pan',    fn: S => S.half ? clamp(S.tt / (S.half * 1.8), -0.8, 0.8) : 0, as: 'pan', range: [-0.8, 0.8] }
  ]
};

// 3) Lorenz attractor: bounded chaotic drift (x -> pan, z -> cutoff, wing jump -> ping)
// When twin is on, both trajectories play in stereo so divergence separates L and R.
SON.lorenz = {
  mode: 'control',
  voice: 'pad',
  baseFreq: 130.81, // C3
  out: [
    { key: 'x',    fn: S => clamp(S.st[0] / 22, -1, 1), as: 'pan',    range: [-0.9, 0.9] },
    { key: 'z',    fn: S => clamp((S.st[2] - 8) / 38, 0, 1), as: 'cutoff', range: [180, 3800], curve: 'exp' },
    { key: 'y',    fn: S => clamp(S.st[1] / 28, -1, 1), as: 'detune', range: [-90, 90] },
    { key: 'gain', fn: S => clamp(0.14 + Math.abs(S.st[0]) / 44, 0.14, 0.42), as: 'gain', range: [0.1, 0.42] },
    { key: 'wing', fn: S => Math.sign(S.st[0]) || 1, as: 'gate', edge: 'change', minGap: 0.18,
      play(S) { AU.noteF(261.63 * Math.pow(2, clamp(Math.round(S.st[2] / 6), 0, 7) / 12), { dur: 0.75, vol: 0.15, pan: clamp(S.st[0] / 22, -0.85, 0.85) }); } }
  ],
  twin: S => S.p.twin ? {
    pan: clamp(S.st2[0] / 22, -0.9, 0.9),
    cutoff: 180 * Math.pow(3800 / 180, clamp((S.st2[2] - 8) / 38, 0, 1)),
    detune: clamp(S.st2[1] / 28, -1, 1) * 90,
    gain: clamp(0.12 + Math.abs(S.st2[0]) / 48, 0.08, 0.34)
  } : null
};

/* ---------- Phase 2: elemental chords (zero new DSP, pure NIST data -> AU.noteF) ---------- */
SON.periodic = {
  mode: 'spectral',
  voice: 'keys',
  partials: S => elementPartials(S.sel || S.p.z || 1, 6),
  out: [
    { key: 'sel', fn: S => S.sel || Math.round(S.p.z || 1), as: 'gate', edge: 'change', minGap: 0.08,
      play(S) { SON_SYS.playPartials(elementPartials(S.sel || S.p.z || 1, 6), { spread: 0.05, vol: 0.22 }); } }
  ]
};

SON.bohr = {
  mode: 'spectral',
  voice: 'keys',
  partials: S => {
    const el = ELEMENTS.find(e => e[1] === S.p.elem);
    return elementPartials(el ? el[0] : 1, 6);
  },
  out: [
    { key: 'elem', fn: S => S.p.elem, as: 'gate', edge: 'change', minGap: 0.12,
      play(S) {
        const el = ELEMENTS.find(e => e[1] === S.p.elem);
        SON_SYS.playPartials(elementPartials(el ? el[0] : 1, 6), { spread: 0.06, vol: 0.2 });
      } }
  ]
};


/* ---------- Phase 3: audio-rate physical models (via TRILAB_ENGINE / CHROMA) ---------- */

// Wave surface -> 1D Karplus-Strong string (same wave equation at audio rate)
SON.wave = {
  mode: 'audio',
  engine: 'ks',
  drive(S, eng) {
    const freq = 110 * Math.pow(2, clamp((S.p.fx + S.p.fy) * 0.5, 0.2, 2.0)); // ~126 .. ~440 Hz
    const damp = clamp(0.955 + S.p.amp * 0.016, 0.94, 0.996);
    const bright = clamp(0.28 + S.p.spd * 0.22, 0.18, 0.92);
    eng.setParam('ks', 'freq', freq, 0.04);
    eng.setParam('ks', 'damp', damp, 0.05);
    eng.setParam('ks', 'bright', bright, 0.04);
    eng.setParam('ks', 'gain', 0.48, 0.05);

    const nRip = S.ripples ? S.ripples.length : 0;
    const prevRip = SON_SYS.prev._waveRip ?? -1;
    SON_SYS.prev._waveRip = nRip;
    if (nRip > prevRip && nRip > 0) {
      const r = S.ripples[nRip - 1];
      const deg = clamp(Math.round((r.amp || 1) * 4), 0, 7);
      eng.pluck(freq * Math.pow(2, deg / 12), clamp((r.amp || 1) * 0.55, 0.3, 0.95), bright);
    }
  }
};

// Inclined plane -> Stick-slip Helmholtz bowed string (μs/μk friction = bow grip!)
SON.incline = {
  mode: 'audio',
  engine: 'bow',
  drive(S, eng) {
    const thRad = S.p.th * Math.PI / 180;
    const cosT = Math.cos(thRad);
    const sinT = Math.sin(thRad);
    const freq = 146.83 * Math.pow(2, clamp((S.p.m - 0.5) / 4.5, 0, 1) * -0.5); // heavier mass -> lower pitch
    const pressure = clamp((S.p.m / 5) * cosT * 1.1, 0.08, 1.15);
    const bowVel = clamp(0.18 + Math.min(S.v / 8, 0.55) + sinT * 0.32, 0.12, 0.95);
    eng.setParam('bow', 'freq', freq, 0.04);
    eng.setParam('bow', 'muS', S.p.ms, 0.04);
    eng.setParam('bow', 'muK', S.p.mk, 0.04);
    eng.setParam('bow', 'pressure', pressure, 0.04);
    eng.setParam('bow', 'bowVel', bowVel, 0.04);
    eng.setParam('bow', 'gain', 0.36, 0.06);
  }
};


// Phase 4: Channel Vocoder (managed inside src/experiments/vocoder.js)
SON.vocoder = {
  mode: 'custom',
  onToggle(on, S, def) {
    if (!S || !def) return;
    if (on) def.startAudio?.(S);
    else def.stopAudio?.(S);
  }
};

/* ---------- runtime engine ---------- */
const SON_SYS = {
  on: store.get('son', false),
  mode: store.get('sonMode', 'pad'),
  voiceA: null,
  voiceB: null,
  prev: {},
  lastGate: {},
  curId: null,
  worklet: null, // Phase 3 slot for CHROMA AudioWorklet

  init() {
    const btn = $('#sonBtn');
    if (btn) {
      btn.onclick = () => {
        this.setOn(!this.on);
        if (this.on && CUR && CUR.S && SON[CUR.def.id]?.partials) {
          this.playPartials(SON[CUR.def.id].partials(CUR.S), { spread: 0.06, vol: 0.22 });
        }
      };
    }
    this.syncBtn();
  },

  setOn(v) {
    this.on = !!v;
    store.set('son', this.on);
    if (this.on) {
      AU.unlock();
      if (AU.muted) { AU.setMuted(false); syncSnd(); }
      if (CUR && SON[CUR.def.id]?.mode === 'custom') {
        SON[CUR.def.id].onToggle?.(true, CUR.S, CUR.def);
      } else if (typeof TRILAB_ENGINE !== 'undefined' && CUR && (SON[CUR.def.id]?.mode === 'audio' || SON[CUR.def.id]?.partials)) {
        TRILAB_ENGINE.ensure();
      }
    } else {
      this.stopVoices();
    }
    this.syncBtn();
  },

  setMode(m) {
    if (!['pad', 'keys', 'bow'].includes(m)) return;
    this.mode = m;
    store.set('sonMode', m);
  },

  syncBtn() {
    const btn = $('#sonBtn');
    if (!btn) return;
    const has = !!(CUR && SON[CUR.def.id]);
    btn.disabled = !has;
    btn.classList.toggle('on', has && this.on);
    btn.setAttribute('aria-pressed', String(has && this.on));
    const fa = LANG === 'fa';
    btn.title = fa
      ? (has ? 'بشنو (صدای فرمول)' : 'این آزمایش هنوز نگاشت صوتی ندارد')
      : (has ? 'Listen (sonify formula)' : 'No sonification map yet');
    btn.setAttribute('aria-label', btn.title);
  },

  _mkVoice(freq, panInit = 0, detuneCents = 0) {
    if (!AU.ctx) return null;
    const c = AU.ctx;
    const o1 = c.createOscillator();
    const o2 = c.createOscillator();
    o1.type = 'sawtooth';
    o2.type = 'triangle';
    o1.frequency.value = freq;
    o2.frequency.value = freq * 1.004;
    o1.detune.value = detuneCents;
    o2.detune.value = detuneCents + 4;

    const filt = c.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 600;
    filt.Q.value = 2.4;

    const gain = c.createGain();
    gain.gain.value = 0.0001;

    const panner = c.createStereoPanner ? c.createStereoPanner() : null;
    if (panner) panner.pan.value = panInit;

    o1.connect(filt);
    o2.connect(filt);
    filt.connect(gain);
    if (panner) {
      gain.connect(panner);
      panner.connect(AU.master);
      panner.connect(AU.send);
    } else {
      gain.connect(AU.master);
      gain.connect(AU.send);
    }

    o1.start();
    o2.start();
    return { o1, o2, filt, gain, panner };
  },

  _killVoice(v) {
    if (!v || !AU.ctx) return;
    const t0 = AU.ctx.currentTime;
    try {
      v.gain.gain.cancelScheduledValues(t0);
      v.gain.gain.setTargetAtTime(0.0001, t0, 0.04);
      setTimeout(() => {
        try { v.o1.stop(); v.o2.stop(); } catch (e) {}
        try { v.o1.disconnect(); v.o2.disconnect(); v.filt.disconnect(); v.gain.disconnect(); v.panner?.disconnect(); } catch (e) {}
      }, 240);
    } catch (e) {}
  },

  stopVoices() {
    this._killVoice(this.voiceA);
    this._killVoice(this.voiceB);
    this.voiceA = null;
    this.voiceB = null;
    if (CUR && SON[CUR.def.id]?.mode === 'custom') SON[CUR.def.id].onToggle?.(false, CUR.S, CUR.def);
    if (typeof TRILAB_ENGINE !== 'undefined') TRILAB_ENGINE.silenceAll();
    this.prev = {};
    this.lastGate = {};
  },

  pause(paused) {
    const custom = CUR?.S && SON[CUR.def.id]?.mode === 'custom';
    if (paused) {
      if (custom) CUR.S.resume = !!CUR.S.activeAudio;
      this.stopVoices();
    } else if (custom && CUR.S.resume) {
      CUR.S.resume = false;
      CUR.def.startAudio(CUR.S);
    }
  },

  onExpLoad(def) {
    this.stopVoices();
    this.curId = def ? def.id : null;
    this.syncBtn();
    // start the vocoder too when listening is on; never open the microphone without a click
    if (this.on && !AU.muted && AU.ctx && SON[def?.id]?.mode === 'custom' && CUR?.S && CUR.S.p.src !== 'mic') def.startAudio(CUR.S);
    if (this.on && def && SON[def.id]?.partials && CUR?.S) {
      this.playPartials(SON[def.id].partials(CUR.S), { spread: 0.06, vol: 0.22 });
    }
  },

  playPartials(parts, { spread = 0.05, vol = 0.22 } = {}) {
    if (!parts || !parts.length) return;
    AU.unlock();
    if (!AU.ctx || AU.muted) return;
    if (typeof TRILAB_ENGINE !== 'undefined' && TRILAB_ENGINE.ready) {
      TRILAB_ENGINE.triggerModal(parts, this.mode === 'bow' ? 'bow' : 'strike');
      return;
    }
    if (typeof TRILAB_ENGINE !== 'undefined' && !TRILAB_ENGINE.failed && !TRILAB_ENGINE.loading) {
      TRILAB_ENGINE.ensure();
    }
    parts.forEach((pt, i) => {
      AU.noteF(pt.freq, {
        dur: pt.decay || 1.6,
        vol: (pt.amp ?? 0.6) * vol,
        type: i === 0 ? 'triangle' : 'sine',
        pan: parts.length > 1 ? -0.65 + (i / (parts.length - 1)) * 1.3 : 0,
        at: i * spread
      });
    });
  },

  _apply(voice, params, t0, tc = 0.03) {
    if (!voice) return;
    if (params.cutoff != null) voice.filt.frequency.setTargetAtTime(clamp(params.cutoff, 80, 9000), t0, tc);
    if (params.gain != null)   voice.gain.gain.setTargetAtTime(clamp(params.gain, 0.0001, 0.65), t0, tc);
    if (params.detune != null) {
      voice.o1.detune.setTargetAtTime(params.detune, t0, tc);
      voice.o2.detune.setTargetAtTime(params.detune + 4, t0, tc);
    }
    if (params.pan != null && voice.panner) voice.panner.pan.setTargetAtTime(clamp(params.pan, -1, 1), t0, tc);
  },

  tick(cur) {
    if (!cur || !cur.S || !cur.def) return;
    const spec = SON[cur.def.id];
    if (this.curId !== cur.def.id) {
      this.onExpLoad(cur.def);
    }
    if (!this.on || !spec || AU.muted || !AU.ctx || AU.ctx.state !== 'running') {
      if (this.voiceA || this.voiceB) this.stopVoices();
      return;
    }

    const S = cur.S;
    const t0 = AU.ctx.currentTime;

    if (spec.mode === 'custom') return;

    // Audio-rate physical model (Phase 3 AudioWorklet)
    if (spec.mode === 'audio') {
      if (typeof TRILAB_ENGINE !== 'undefined') {
        if (!TRILAB_ENGINE.ready) { TRILAB_ENGINE.ensure(); return; }
        spec.drive(S, TRILAB_ENGINE);
      }
      return;
    }

    // Continuous control-rate voice
    if (spec.mode === 'control') {
      if (!this.voiceA) this.voiceA = this._mkVoice(spec.baseFreq || 130.81, 0, 0);
      const outA = {};
      for (const m of (spec.out || [])) {
        const raw = m.fn(S);
        if (m.as === 'gate') {
          const prev = this.prev[m.key];
          this.prev[m.key] = raw;
          const fire = m.edge === 'change' ? (prev !== undefined && raw !== prev) : (raw && !prev);
          const last = this.lastGate[m.key] || 0;
          if (fire && (t0 - last >= (m.minGap || 0.1))) {
            this.lastGate[m.key] = t0;
            m.play?.(S);
          }
          continue;
        }
        const [lo, hi] = m.range || [0, 1];
        let val;
        if (m.curve === 'exp') {
          val = lo * Math.pow(hi / lo, clamp(raw, 0, 1));
        } else if (m.as === 'pan' || m.as === 'detune') {
          const u = clamp((raw + 1) * 0.5, 0, 1);
          val = lo + (hi - lo) * u;
        } else {
          val = lo + (hi - lo) * clamp(raw, 0, 1);
        }
        outA[m.as] = val;
      }
      this._apply(this.voiceA, outA, t0, 0.03);

      // Stereo twin / A-B duet voice when active
      const tw = spec.twin ? spec.twin(S) : null;
      if (tw) {
        if (!this.voiceB) this.voiceB = this._mkVoice((spec.baseFreq || 130.81) * 1.498, 0.5, 0); // fifth above
        this._apply(this.voiceB, tw, t0, 0.03);
      } else if (this.voiceB) {
        this._killVoice(this.voiceB);
        this.voiceB = null;
      }
      return;
    }

    // Spectral / discrete mode (e.g. periodic, bohr)
    for (const m of (spec.out || [])) {
      if (m.as !== 'gate') continue;
      const raw = m.fn(S);
      const prev = this.prev[m.key];
      this.prev[m.key] = raw;
      const fire = m.edge === 'change' ? (prev !== undefined && raw !== prev) : (raw && !prev);
      const last = this.lastGate[m.key] || 0;
      if (fire && (t0 - last >= (m.minGap || 0.08))) {
        this.lastGate[m.key] = t0;
        m.play?.(S);
      }
    }
  }
};
