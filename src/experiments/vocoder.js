/* ---------- physics / sound & acoustics: Channel Vocoder (the founding idea of TriLab) ---------- */
{
  const MAX_BANDS = 12;
  const F_MIN = 120;
  const F_MAX = 4200;
  // Classic approximate vowel formants [F1, F2, F3] in Hz (male/neutral speech average)
  const VOWELS = [
    [730, 1090, 2440], // A
    [530, 1840, 2480], // E
    [270, 2290, 3010], // I
    [570, 840,  2410], // O
    [300, 870,  2240]  // U
  ];

  const REC_MAX_S = 300;
  const CHORDS = { single: [0], major: [0, 4, 7], minor: [0, 3, 7], sus2: [0, 2, 7], maj7: [0, 4, 7, 11], min7: [0, 3, 7, 10] };
  const VOICES = 4;

  // linear ramp from wherever the envelope is now (attack and release)
  function ramp(param, to, seconds) {
    const t = AU.ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value, t);
    param.linearRampToValueAtTime(to, t + seconds);
  }
  const TAP_SRC = `registerProcessor('trilab-tap', class extends AudioWorkletProcessor {
    process(inputs) { const x = inputs[0][0]; if (x) this.port.postMessage(x.slice(0)); return true; }
  });`;

  // AudioWorklet where allowed; ScriptProcessor otherwise (some browsers refuse worklets on file://)
  async function makeTap(c, onData) {
    try {
      const url = URL.createObjectURL(new Blob([TAP_SRC], { type: 'text/javascript' }));
      if (!c.__tapReady) c.__tapReady = c.audioWorklet.addModule(url);
      await c.__tapReady;
      URL.revokeObjectURL(url);
      const n = new AudioWorkletNode(c, 'trilab-tap', { channelCount: 1, channelCountMode: 'explicit' });
      n.port.onmessage = e => onData(e.data);
      return n;
    } catch (e) {
      c.__tapReady = null;
      const n = c.createScriptProcessor(4096, 1, 1);
      n.onaudioprocess = e => onData(e.inputBuffer.getChannelData(0));
      return n;
    }
  }

  // mono 16-bit PCM WAV
  function wavBlob(chunks, rate) {
    const len = chunks.reduce((s, x) => s + x.length, 0);
    const h = new DataView(new ArrayBuffer(44));
    const txt = (at, s) => [...s].forEach((ch, i) => h.setUint8(at + i, ch.charCodeAt(0)));
    txt(0, 'RIFF'); h.setUint32(4, 36 + len * 2, true); txt(8, 'WAVEfmt ');
    h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
    h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true);
    txt(36, 'data'); h.setUint32(40, len * 2, true);
    return new Blob([h, ...chunks], { type: 'audio/wav' });
  }

  const bandFreq = (i, n, shift = 1) => {
    const u = n > 1 ? i / (n - 1) : 0.5;
    return clamp(F_MIN * Math.pow(F_MAX / F_MIN, u) * shift, 60, 8000);
  };

  // Compute physical resonant excitation envelope for internal offline modulators
  function internalEnvelope(S, f, t) {
    const src = S.p.src;
    const rate = S.p.rate;
    const lf = Math.log2(f);

    if (src === 'pulse') {
      // Engine / piston cyclic harmonic sweep inspired by 4-stroke PV cycle
      const ph = (t * rate * 0.65) % 1;
      const piston = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);
      const sweepF = 180 * Math.pow(18, piston);
      const d = lf - Math.log2(sweepF);
      const comb = 0.55 + 0.45 * Math.sin(ph * Math.PI * 8 + lf * 1.4);
      return clamp(Math.exp(-(d * d) * 1.65) * comb, 0.02, 1);
    }

    if (src === 'vowel') {
      // Smooth morph across A -> E -> I -> O -> U formants
      const pos = (t * rate * 0.35) % VOWELS.length;
      const i0 = Math.floor(pos);
      const i1 = (i0 + 1) % VOWELS.length;
      const fr = pos - i0;
      const v0 = VOWELS[i0], v1 = VOWELS[i1];
      let sum = 0;
      for (let k = 0; k < 3; k++) {
        const fc = v0[k] + (v1[k] - v0[k]) * fr;
        const d = lf - Math.log2(fc);
        sum += Math.exp(-(d * d) * 9.5) * (k === 0 ? 1.0 : k === 1 ? 0.78 : 0.52);
      }
      const breathe = 0.75 + 0.25 * Math.sin(t * rate * 1.2);
      return clamp(sum * breathe, 0.02, 1);
    }

    // 'noise': broad colored breath envelope that exposes the filterbank Q curve
    const tilt = clamp(1.0 - (lf - Math.log2(F_MIN)) / (Math.log2(F_MAX) - Math.log2(F_MIN)) * 0.45, 0.2, 1);
    const flutter = 0.62 + 0.38 * Math.sin(t * rate * 2.1 + lf * 3.7);
    return clamp(tilt * flutter * 0.78, 0.05, 0.95);
  }

  EXPS.push({
    id:'vocoder',subj:'phys', lvl: 1, glow: 0.32, floorY: -3.2, cam: { p: [0, 5.5, 16], t: [0, 1.0, 0] },
    name: tag('ووکودر کانالی و رزونانس', 'Channel Vocoder & Resonance'),
    tag: tag('بانک فیلتر ۱۲باند: صدای خودت یا موتور را از فیزیک عبور بده', '12-band filterbank: pass voice or engine pulses through physics'),
    desc: tag(
      'هر میله یک نوسانگر میرا-رانده‌شده با بسامد مرکزی fᵢ و ضریب کیفیت Q است. مدولاتور (موتور پالسی، فرمنت آوایی، نویز یا میکروفون در HTTPS) انرژی هر باند را اندازه می‌گیرد و روی موج حاملِ غنی (دندانه‌اره‌ای) می‌نشاند. بدون میکروفون هم به‌طور کامل آفلاین کار می‌کند.',
      'Each bar is a damped-driven oscillator with centre frequency fᵢ and quality factor Q. A modulator (pulse engine, vowel formants, noise, or live mic on HTTPS) shapes the energy of a rich sawtooth carrier. Works fully offline even without a microphone.'
    ),
    formula: 'y(t) = Σᵢ gᵢ(t) · BPF(fᵢ, Q)[carrier(t)] ,   Q = fᵢ / Δf',
    icon: 'M3 14v-4M7 18V6M11 16V8M15 20V4M19 16V8M21 13v-2',
    params: [
      PL('src', 'مدولاتور', 'Modulator', [
        ['pulse', 'موتور / پالس (آفلاین)', 'Engine / pulse (offline)'],
        ['vowel', 'فرمنت آوایی A-E-I-O-U', 'Vowel formants A-E-I-O-U'],
        ['noise', 'نویز رنگی (آزمایش Q)', 'Coloured noise (Q test)'],
        ['mic',   'میکروفون زنده (HTTPS)', 'Live microphone (HTTPS)']
      ], 'pulse'),
      PST('bands', 'تعداد باندها', 'Band count', 4, 12, 12),
      PR('f0', 'بسامد حامل (Hz)', 'Carrier pitch (Hz)', 55, 440, 1, 110),
      PL('chord', 'آکورد', 'Chord', [
        ['single', 'تک‌نت', 'Single note'], ['major', 'ماژور', 'Major'], ['minor', 'مینور', 'Minor'],
        ['sus2', 'sus2', 'sus2'], ['maj7', 'ماژور ۷', 'Major 7th'], ['min7', 'مینور ۷', 'Minor 7th']
      ], 'single'),
      PR('atk', 'Attack (ثانیه)', 'Attack (s)', 0.02, 5, 0.02, 0.6),
      PR('rel', 'Release (ثانیه)', 'Release (s)', 0.05, 8, 0.05, 1.5),
      PR('q', 'ضریب کیفیت Q', 'Quality factor Q', 2, 28, 0.5, 10),
      PR('shift', 'شیفت فرمنت', 'Formant shift', 0.5, 2.0, 0.02, 1.0),
      PR('rate', 'سرعت مدولاتور', 'Modulator speed', 0.2, 4.0, 0.05, 1.2),
      PB('go', 'روشن / خاموش صدا', 'Toggle vocoder audio', 'primary', true),
      PB('rec', '⏺ ضبط / ذخیره‌ی WAV', '⏺ Record / save WAV', 'record')
    ],

    init(S, C) {
      const T = C.T;
      S.t = 0;
      S.env = new Float32Array(MAX_BANDS);
      S.freqs = new Float32Array(MAX_BANDS);
      S.bars = [];
      S.voc = null; // live WebAudio filterbank graph
      S.micActive = false;
      S.micStream = null;
      S.activeAudio = false;

      // Subtle base ring representing carrier wave
      const ringGeo = new T.TorusGeometry(5.8, 0.05, 8, 96);
      const ringMat = new T.MeshStandardMaterial({ color: '#38c8ff', emissive: '#38c8ff', emissiveIntensity: 0.7, transparent: true, opacity: 0.45 });
      S.ring = new T.Mesh(ringGeo, ringMat);
      S.ring.rotation.x = Math.PI / 2;
      S.ring.position.y = -2.2;
      C.g.add(S.ring);

      // 12 3D resonance bars
      const boxGeo = new T.BoxGeometry(0.68, 1, 0.68);
      for (let i = 0; i < MAX_BANDS; i++) {
        const hue = 0.02 + (i / (MAX_BANDS - 1)) * 0.72; // warm bass -> cool treble
        const col = new T.Color().setHSL(hue, 0.88, 0.54);
        const mat = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.25 });
        const m = new T.Mesh(boxGeo, mat);
        m.position.set((i - (MAX_BANDS - 1) / 2) * 0.92, -1.7, 0);
        C.g.add(m);
        S.bars.push(m);
      }
      this.layout(S);
    },

    layout(S) {
      const n = Math.round(S.p.bands);
      for (let i = 0; i < MAX_BANDS; i++) {
        const on = i < n;
        S.bars[i].visible = on;
        S.freqs[i] = bandFreq(i, n, S.p.shift);
        if (on) {
          S.bars[i].position.x = (i - (n - 1) / 2) * (Math.min(1.3, 10.6 / Math.max(1, n)));
        }
      }
      if (S.voc && AU.ctx) {
        const t0 = AU.ctx.currentTime;
        for (let i = 0; i < MAX_BANDS; i++) {
          const b = S.voc.bands[i];
          const f = S.freqs[i];
          b.cf.frequency.setTargetAtTime(f, t0, 0.03);
          b.cf.Q.setTargetAtTime(S.p.q, t0, 0.03);
          b.mf.frequency.setTargetAtTime(f, t0, 0.03);
          b.mf.Q.setTargetAtTime(Math.max(1.5, S.p.q * 0.65), t0, 0.03);
        }
        this.tune(S);
      }
    },

    tune(S) {
      const notes = CHORDS[S.p.chord] || CHORDS.single, t0 = AU.ctx.currentTime;
      S.voc.voices.forEach((v, i) => {
        const on = i < notes.length;
        if (on) v.osc.forEach((o, k) => o.frequency.setTargetAtTime(S.p.f0 * Math.pow(2, notes[i] / 12) * (k ? 1.005 : 1), t0, 0.03));
        v.gain.gain.setTargetAtTime(on ? 1 / Math.sqrt(notes.length) : 0, t0, 0.03);
      });
    },

    async startAudio(S) {
      AU.unlock();
      if (!AU.ctx) return;
      if (AU.muted) { AU.setMuted(false); syncSnd(); }
      if (!S.voc) {
        const c = AU.ctx;
        const carBus = c.createGain();
        carBus.gain.value = 0.28;
        const voices = Array.from({ length: VOICES }, () => {
          const gain = c.createGain();
          gain.gain.value = 0;
          gain.connect(carBus);
          const osc = [0, 1].map(() => {
            const o = c.createOscillator();
            o.type = 'sawtooth';
            o.frequency.value = S.p.f0;
            o.connect(gain);
            return o;
          });
          return { gain, osc };
        });

        const outGain = c.createGain();
        outGain.gain.value = 4.5; // make-up gain: the filterbank alone is very quiet
        const limit = c.createDynamicsCompressor();
        limit.threshold.value = -8;
        limit.knee.value = 4;
        limit.ratio.value = 20;
        limit.attack.value = 0.003;
        limit.release.value = 0.2;
        const amp = c.createGain(); // attack / release envelope
        amp.gain.value = 0;
        outGain.connect(amp);
        amp.connect(limit);
        limit.connect(AU.master);
        limit.connect(AU.send);

        const bands = [];
        for (let i = 0; i < MAX_BANDS; i++) {
          const f = bandFreq(i, Math.round(S.p.bands), S.p.shift);
          const cf = c.createBiquadFilter();
          cf.type = 'bandpass';
          cf.frequency.value = f;
          cf.Q.value = S.p.q;

          const cg = c.createGain();
          cg.gain.value = 0.0;

          carBus.connect(cf);
          cf.connect(cg);
          cg.connect(outGain);

          // Analysis branch (for live mic mode)
          const mf = c.createBiquadFilter();
          mf.type = 'bandpass';
          mf.frequency.value = f;
          mf.Q.value = Math.max(1.5, S.p.q * 0.65);

          const an = c.createAnalyser();
          an.fftSize = 256;
          mf.connect(an);

          bands.push({ cf, cg, mf, an, buf: new Float32Array(128) });
        }

        voices.forEach(v => v.osc.forEach(o => o.start()));
        S.voc = { voices, carBus, outGain, amp, limit, bands, micSrc: null };
      }
      S.activeAudio = true;
      this.layout(S);
      ramp(S.voc.amp.gain, 1, S.p.atk);
      if (S.p.src === 'mic') await this.ensureMic(S);
    },

    stopAudio(S) {
      // band gains hold their last value, so the release tail keeps its timbre
      if (S.activeAudio && S.voc && AU.ctx) ramp(S.voc.amp.gain, 0, S.p.rel);
      S.activeAudio = false;
      this.releaseMic(S);
    },

    act(S, a) { if (a === 'record') this.record(S); },

    async record(S) {
      if (S.rec) return this.saveRecording(S);
      if (S.recPending) return;
      S.recPending = true;
      try {
        if (!S.activeAudio) await this.startAudio(S);
        if (!S.voc) return;
        const c = AU.ctx, rec = { chunks: [], len: 0 };
        const tap = await makeTap(c, x => {
          if (S.rec !== rec) return;
          const pcm = new Int16Array(x.length);
          for (let i = 0; i < x.length; i++) pcm[i] = clamp(x[i], -1, 1) * 32767;
          rec.chunks.push(pcm);
          rec.len += pcm.length;
          if (rec.len >= c.sampleRate * REC_MAX_S) this.saveRecording(S);
        });
        if (S.dead || !S.voc) return;
        rec.tap = tap;
        S.rec = rec;
        S.voc.limit.connect(tap);
        tap.connect(c.destination); // the tap outputs silence; this keeps it running
        toast(L(tag('ضبط شروع شد (حداکثر ۵ دقیقه). برای ذخیره دوباره بزنید.', 'Recording (5 min max). Press again to save.')));
      } finally {
        S.recPending = false;
      }
    },

    saveRecording(S) {
      const rec = S.rec;
      if (!rec) return;
      S.rec = null;
      S.voc?.limit.disconnect(rec.tap);
      rec.tap.disconnect();
      if (!rec.len) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(wavBlob(rec.chunks, AU.ctx.sampleRate));
      a.download = `trilab-vocoder-${S.p.src}-${Math.round(S.p.f0)}Hz.wav`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast(L(tag('فایل WAV ذخیره شد', 'WAV file saved')));
    },

    releaseMic(S) {
      S.micStream?.getTracks().forEach(tr => tr.stop());
      S.voc?.micSrc?.disconnect();
      if (S.voc) S.voc.micSrc = null;
      S.micStream = null;
      S.micActive = false;
    },

    dispose(S) {
      S.dead = true;
      S.resume = false;
      this.saveRecording(S); // leaving or resetting must not lose a take
      this.stopAudio(S);
      const v = S.voc;
      if (!v) return;
      S.voc = null;
      v.voices.forEach(x => x.osc.forEach(o => o.stop()));
      [...v.voices.flatMap(x => [x.gain, ...x.osc]), v.carBus, v.outGain, v.amp, v.limit, ...v.bands.flatMap(b => [b.cf, b.cg, b.mf, b.an])].forEach(node => node.disconnect());
    },

    async ensureMic(S) {
      if (S.micActive && S.voc?.micSrc) return true;
      if (S.micPending) return false;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast(L(tag('میکروفون روی این مرورگر یا file:// در دسترس نیست؛ مدولاتور پالسی فعال شد.', 'Mic unavailable here (use HTTPS); switched to pulse modulator.')));
        S.p.src = 'pulse';
        buildParams();
        return false;
      }
      S.micPending = true;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // the person may have left, stopped or changed modulator while the permission prompt was open
        if (S.dead || !S.activeAudio || S.p.src !== 'mic') {
          stream.getTracks().forEach(tr => tr.stop());
          return false;
        }
        S.micStream = stream;
        if (S.voc && AU.ctx) {
          const micSrc = AU.ctx.createMediaStreamSource(stream);
          S.voc.bands.forEach(b => micSrc.connect(b.mf));
          S.voc.micSrc = micSrc;
        }
        S.micActive = true;
        return true;
      } catch (e) {
        if (S.dead) return false;
        toast(L(tag('دسترسی میکروفون رد شد؛ مدولاتور پالسی فعال شد.', 'Mic permission denied; switched to pulse modulator.')));
        S.p.src = 'pulse';
        buildParams();
        return false;
      } finally {
        S.micPending = false;
      }
    },

    update(S, dt) {
      S.t += dt;
      const n = Math.round(S.p.bands);
      const t0 = AU.ctx ? AU.ctx.currentTime : 0;

      let totalE = 0;
      for (let i = 0; i < MAX_BANDS; i++) {
        let e = 0;
        if (i < n) {
          if (S.p.src === 'mic' && S.micActive && S.voc?.micSrc) {
            const b = S.voc.bands[i];
            b.an.getFloatTimeDomainData(b.buf);
            let sum = 0;
            for (let k = 0; k < b.buf.length; k++) sum += b.buf[k] * b.buf[k];
            e = clamp(Math.sqrt(sum / b.buf.length) * 8.5, 0.01, 1);
          } else {
            e = internalEnvelope(S, S.freqs[i], S.t);
          }
        }
        // Smooth bar response
        S.env[i] = S.env[i] + (e - S.env[i]) * Math.min(1, dt * 16 + 0.08);
        totalE += S.env[i];

        const bar = S.bars[i];
        const h = 0.25 + S.env[i] * 5.2;
        bar.scale.y = h;
        bar.position.y = -2.2 + h * 0.5;
        bar.material.emissiveIntensity = 0.25 + S.env[i] * 1.4;

        if (S.voc && AU.ctx && S.activeAudio && !AU.muted && !PLAY.paused) {
          const g = i < n ? (S.env[i] * (3.2 / Math.max(4, n))) : 0;
          S.voc.bands[i].cg.gain.setTargetAtTime(g, t0, 0.02);
        }
      }

      if (S.ring) {
        const s = 1 + (totalE / Math.max(1, n)) * 0.14;
        S.ring.scale.set(s, s, 1);
      }
    },

    onParam(S, k) {
      if (k === 'src') {
        if (S.p.src !== 'mic') this.releaseMic(S);
        else if (S.activeAudio) this.ensureMic(S);
      }
      this.layout(S);
    },

    primary(S) {
      if (S.activeAudio) {
        this.stopAudio(S);
        toast(L(tag('صدای ووکودر خاموش شد', 'Vocoder audio stopped')));
      } else {
        this.startAudio(S);
        toast(L(tag('ووکودر فعال شد', 'Vocoder active')));
      }
    },

    pick(S, h, C) {
      this.primary(S);
      C.api.burst(h.point, '#38c8ff', 20);
    },

    chart(S) {
      const n = Math.round(S.p.bands);
      const pts = [];
      for (let i = 0; i < n; i++) pts.push([Math.round(S.freqs[i]), +(S.env[i] * 100).toFixed(1)]);
      return {
        x: 'Hz', y: '%', y0: 0,
        lines: [{ name: tag('پوش طیفی باندها', 'Band spectral envelope'), color: '#38c8ff', pts }]
      };
    },

    read(S) {
      const n = Math.round(S.p.bands);
      let pk = 0, pkI = 0;
      for (let i = 0; i < n; i++) if (S.env[i] > pk) { pk = S.env[i]; pkI = i; }
      return [
        [tag('مدولاتور', 'Modulator'), L(({ pulse: tag('پالس', 'Pulse'), vowel: tag('واکه', 'Vowel'), noise: tag('نویز', 'Noise'), mic: tag('میکروفون', 'Mic') })[S.p.src])],
        [tag('باند غالب', 'Peak band'), Math.round(S.freqs[pkI] || 0) + ' Hz'],
        [tag('ضریب کیفیت Q', 'Quality Q'), fmt(S.p.q, 1)],
        [tag('پهنای باند نمونه', 'Sample Δf'), fmt((S.freqs[pkI] || 440) / Math.max(1, S.p.q), 0) + ' Hz'],
        [tag('وضعیت صدا', 'Audio'), L(S.rec ? tag('⏺ در حال ضبط', '⏺ Recording') : S.activeAudio ? tag('روشن', 'On') : tag('خاموش (Space)', 'Off (Space)'))]
      ];
    },

    energy: S => {
      const n = Math.round(S.p.bands);
      let s = 0;
      for (let i = 0; i < n; i++) s += S.env[i];
      return clamp(s / Math.max(1, n), 0.1, 0.9);
    }
  });
}
