import { ChantKind, MenuMusicTrack } from '../types';

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// MIDI note shortcuts for readable musical patterns
const N: Record<string, number> = {
  E2: 40, F2: 41, G2: 43, A2: 45, B2: 47,
  C3: 48, D3: 50, E3: 52, F3: 53, Fs3: 54, G3: 55, A3: 57, B3: 59,
  C4: 60, Cs4: 61, D4: 62, E4: 64, F4: 65, Fs4: 66, G4: 67, A4: 69, B4: 71,
  C5: 72, D5: 74, E5: 76, F5: 77, Fs5: 78, G5: 79, A5: 81, B5: 83
};

/**
 * Procedural Web Audio soundtrack, match entrance anthem, live crowd murmur bed,
 * and interactive Turkish stadium chant engine (zero external audio dependencies).
 */
export class StadiumSoundtrackEngine {
  private getCtx: () => AudioContext | null;
  private initializedCtx: AudioContext | null = null;

  private masterComp: DynamicsCompressorNode | null = null;
  private musicBus: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private crowdBus: GainNode | null = null;
  private crowdSource: AudioBufferSourceNode | null = null;
  private crowdActive = false;

  private musicEnabled = true;
  private crowdEnabled = true;
  private masterSound = true;
  private volume = 0.45;
  private menuTrack: MenuMusicTrack = 'pes_anthem';

  private menuTimer: number | null = null;
  private menuPlaying = false;
  private nextStepTime = 0;
  private stepIdx = 0;
  private autoChantNextAt = 0;

  constructor(getCtx: () => AudioContext | null) {
    this.getCtx = getCtx;
  }

  private ensureGraph(): AudioContext | null {
    const ctx = this.getCtx();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (this.initializedCtx === ctx && this.masterComp && this.musicBus) {
      return ctx;
    }

    this.initializedCtx = ctx;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 14;
    comp.ratio.value = 4;
    comp.attack.value = 0.005;
    comp.release.value = 0.16;
    comp.connect(ctx.destination);
    this.masterComp = comp;

    const mBus = ctx.createGain();
    mBus.gain.value = this.effectiveMusicGain();
    mBus.connect(comp);
    this.musicBus = mBus;

    const cBus = ctx.createGain();
    cBus.gain.value = 0;
    cBus.connect(comp);
    this.crowdBus = cBus;

    // Generate shared pink-blended stereo noise buffer (2.5s)
    const len = Math.floor(ctx.sampleRate * 2.5);
    const nb = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = nb.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.35) * 0.22));
      }
    }
    this.noiseBuffer = nb;

    // Generate lush 1.7s stadium reverb IR
    const irLen = Math.floor(ctx.sampleRate * 1.7);
    const ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < irLen; i++) {
        const decay = Math.pow(1 - i / irLen, 2.35);
        lp = lp * 0.72 + (Math.random() * 2 - 1) * 0.28;
        d[i] = lp * decay;
      }
    }
    const conv = ctx.createConvolver();
    conv.buffer = ir;
    const revOut = ctx.createGain();
    revOut.gain.value = 0.34;
    conv.connect(revOut);
    revOut.connect(comp);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.5;
    revSend.connect(conv);
    this.reverbSend = revSend;

    // Stop any previous crowd loop before creating fresh nodes on new ctx
    this.crowdSource = null;
    if (this.crowdActive) {
      this.startCrowdLoop(ctx);
    }

    return ctx;
  }

  private effectiveMusicGain(): number {
    if (!this.masterSound) return 0;
    return Math.max(0, Math.min(0.85, this.volume));
  }

  setConfig(opts: {
    masterSound: boolean;
    musicEnabled: boolean;
    crowdEnabled: boolean;
    musicVolume: number;
    menuTrack: MenuMusicTrack;
  }): void {
    this.masterSound = opts.masterSound;
    this.musicEnabled = opts.musicEnabled;
    this.crowdEnabled = opts.crowdEnabled;
    this.volume = Math.max(0, Math.min(1, opts.musicVolume));
    this.menuTrack = opts.menuTrack;

    const ctx = this.initializedCtx;
    if (ctx && this.musicBus) {
      const g = this.musicEnabled ? this.effectiveMusicGain() : 0;
      this.musicBus.gain.setTargetAtTime(g, ctx.currentTime, 0.08);
    }
    if (ctx && this.crowdBus) {
      const cg = this.crowdActive && this.crowdEnabled && this.masterSound
        ? this.effectiveMusicGain() * 0.34
        : 0;
      this.crowdBus.gain.setTargetAtTime(cg, ctx.currentTime, 0.2);
    }
    if (!this.musicEnabled || !this.masterSound || this.menuTrack === 'off') {
      this.stopMenuMusic();
    }
  }

  /** Called after any user gesture so menu music / crowd ambience seamlessly wakes up. */
  ensureUnlocked(inRoom: boolean, paused: boolean): void {
    const ctx = this.ensureGraph();
    if (!ctx) return;
    if (!inRoom) {
      this.setCrowdActive(false);
      if (this.musicEnabled && this.masterSound && this.menuTrack !== 'off') {
        this.startMenuMusic();
      }
    } else {
      this.stopMenuMusic();
      this.setCrowdActive(!paused);
    }
  }

  startMenuMusic(): void {
    if (!this.musicEnabled || !this.masterSound || this.menuTrack === 'off') return;
    const ctx = this.ensureGraph();
    if (!ctx) return;
    if (this.menuPlaying) return;

    this.menuPlaying = true;
    this.stepIdx = 0;
    this.nextStepTime = ctx.currentTime + 0.06;

    this.menuTimer = window.setInterval(() => {
      if (!this.menuPlaying || !this.musicEnabled || !this.masterSound || this.menuTrack === 'off') {
        this.stopMenuMusic();
        return;
      }
      const c = this.getCtx();
      if (!c || c.state !== 'running' || document.hidden) return;
      const stepSec = (60 / (this.menuTrack === 'pes_electro' ? 128 : 122)) / 4; // 16th notes
      while (this.nextStepTime < c.currentTime + 0.14) {
        this.scheduleMenuStep(c, this.stepIdx, this.nextStepTime, stepSec);
        this.nextStepTime += stepSec;
        this.stepIdx = (this.stepIdx + 1) % 64;
      }
    }, 28);
  }

  stopMenuMusic(): void {
    this.menuPlaying = false;
    if (this.menuTimer !== null) {
      clearInterval(this.menuTimer);
      this.menuTimer = null;
    }
  }

  setCrowdActive(active: boolean): void {
    this.crowdActive = active;
    const ctx = this.ensureGraph();
    if (!ctx || !this.crowdBus) return;
    if (active && !this.crowdSource) {
      this.startCrowdLoop(ctx);
    }
    const targetGain = active && this.crowdEnabled && this.masterSound
      ? this.effectiveMusicGain() * 0.34
      : 0;
    this.crowdBus.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.25);
    if (active && this.autoChantNextAt === 0) {
      this.autoChantNextAt = performance.now() + 18000 + Math.random() * 14000;
    }
  }

  /** Checks during gameplay whether spontaneous tribune chants should fire organically. */
  tickAmbientTribune(inRoom: boolean, paused: boolean): ChantKind | null {
    if (!inRoom || paused || !this.crowdEnabled || !this.masterSound) return null;
    const now = performance.now();
    if (this.autoChantNextAt <= 0) {
      this.autoChantNextAt = now + 20000 + Math.random() * 14000;
      return null;
    }
    if (now >= this.autoChantNextAt) {
      this.autoChantNextAt = now + 26000 + Math.random() * 18000;
      const pool: ChantKind[] = ['uclu', 'ole', 'clap'];
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      this.playChant(chosen);
      return chosen;
    }
    return null;
  }

  swellCrowd(multiplier = 1.9, durationSec = 1.6): void {
    if (!this.crowdEnabled || !this.masterSound) return;
    const ctx = this.ensureGraph();
    if (!ctx || !this.crowdBus) return;
    if (!this.crowdSource) this.startCrowdLoop(ctx);
    const now = ctx.currentTime;
    const base = this.crowdActive ? this.effectiveMusicGain() * 0.34 : 0;
    const peak = Math.min(0.75, this.effectiveMusicGain() * 0.36 * multiplier);
    this.crowdBus.gain.cancelScheduledValues(now);
    this.crowdBus.gain.setTargetAtTime(peak, now, 0.08);
    this.crowdBus.gain.setTargetAtTime(base, now + durationSec, 0.55);
  }

  playChant(kind: ChantKind): void {
    const isMusic = kind === 'entrance' || kind === 'goal_anthem';
    if (!this.masterSound || this.volume <= 0) return;
    if (isMusic && !this.musicEnabled) {
      this.swellCrowd(1.8, 1.8);
      return;
    }
    if (!isMusic && !this.crowdEnabled) return;

    const ctx = this.ensureGraph();
    if (!ctx) return;
    const t0 = ctx.currentTime + 0.04;

    if (kind === 'entrance') {
      this.scheduleEntranceAnthem(ctx, t0);
    } else if (kind === 'uclu') {
      this.scheduleUcluChant(ctx, t0);
    } else if (kind === 'ole') {
      this.scheduleOleChant(ctx, t0);
    } else if (kind === 'clap') {
      this.scheduleClapChant(ctx, t0);
    } else if (kind === 'goal_anthem') {
      this.scheduleGoalAnthem(ctx, t0);
    }
  }

  private startCrowdLoop(ctx: AudioContext): void {
    if (!this.noiseBuffer || !this.crowdBus || this.crowdSource) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const lowRumble = ctx.createBiquadFilter();
    lowRumble.type = 'lowpass';
    lowRumble.frequency.value = 240;

    const midChatter = ctx.createBiquadFilter();
    midChatter.type = 'bandpass';
    midChatter.frequency.value = 620;
    midChatter.Q.value = 1.1;

    const highWash = ctx.createBiquadFilter();
    highWash.type = 'bandpass';
    highWash.frequency.value = 1550;
    highWash.Q.value = 0.75;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.22;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(midChatter.frequency);

    const gLow = ctx.createGain();
    gLow.gain.value = 0.55;
    const gMid = ctx.createGain();
    gMid.gain.value = 0.42;
    const gHigh = ctx.createGain();
    gHigh.gain.value = 0.18;

    src.connect(lowRumble);
    src.connect(midChatter);
    src.connect(highWash);
    lowRumble.connect(gLow);
    midChatter.connect(gMid);
    highWash.connect(gHigh);

    gLow.connect(this.crowdBus);
    gMid.connect(this.crowdBus);
    gHigh.connect(this.crowdBus);
    if (this.reverbSend) {
      gMid.connect(this.reverbSend);
    }

    src.start();
    lfo.start();
    this.crowdSource = src;
  }

  // ---- Synthesis Instruments ----

  private trigKick(ctx: AudioContext, t: number, gain = 0.45): void {
    if (!this.musicBus) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.09);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  private trigSnareOrClap(ctx: AudioContext, t: number, isClap: boolean, gain = 0.22): void {
    if (!this.noiseBuffer || !this.musicBus) return;
    const offsets = isClap ? [0, 0.013, 0.027] : [0];
    for (const off of offsets) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = isClap ? 1350 : 2100;
      bp.Q.value = isClap ? 1.4 : 0.9;
      const g = ctx.createGain();
      const dur = isClap ? 0.14 : 0.11;
      g.gain.setValueAtTime(gain / offsets.length, t + off);
      g.gain.exponentialRampToValueAtTime(0.001, t + off + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.musicBus);
      if (this.reverbSend) g.connect(this.reverbSend);
      src.start(t + off, Math.random() * 0.4, dur + 0.02);
    }
  }

  private trigHat(ctx: AudioContext, t: number, gain = 0.07): void {
    if (!this.noiseBuffer || !this.musicBus) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.musicBus);
    src.start(t, Math.random() * 0.5, 0.055);
  }

  private trigBass(ctx: AudioContext, midi: number, t: number, dur: number, gain = 0.28): void {
    if (!this.musicBus) return;
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(midiToHz(midi), t);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(720, t);
    lp.frequency.exponentialRampToValueAtTime(240, t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.setValueAtTime(gain * 0.8, t + Math.max(0.02, dur * 0.65));
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.musicBus);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private trigLeadBrass(ctx: AudioContext, midi: number, t: number, dur: number, gain = 0.16, warm = false): void {
    if (!this.musicBus) return;
    const freq = midiToHz(midi);
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = warm ? 'triangle' : 'sawtooth';
    o2.type = 'sawtooth';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 1.0045, t); // rich chorus detune

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, t);
    lp.frequency.linearRampToValueAtTime(warm ? 1900 : 2800, t + Math.min(0.09, dur * 0.35));
    lp.frequency.setValueAtTime(warm ? 1400 : 2100, t + Math.max(0.05, dur * 0.7));

    const g = ctx.createGain();
    const atk = warm ? 0.055 : 0.018;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gain, t + atk);
    g.gain.setValueAtTime(gain * 0.82, t + Math.max(atk, dur * 0.72));
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    o1.connect(lp);
    o2.connect(lp);
    lp.connect(g);
    g.connect(this.musicBus);
    if (this.reverbSend) g.connect(this.reverbSend);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.03);
    o2.stop(t + dur + 0.03);
  }

  private trigPadChord(ctx: AudioContext, midis: number[], t: number, dur: number, gain = 0.065): void {
    for (let i = 0; i < midis.length; i++) {
      this.trigLeadBrass(ctx, midis[i], t, dur, gain, true);
    }
  }

  private trigStadiumHorn(ctx: AudioContext, t: number, dur = 0.55): void {
    this.trigLeadBrass(ctx, N.E4, t, dur, 0.18, false);
    this.trigLeadBrass(ctx, N.B4, t, dur, 0.14, false);
  }

  // ---- Menu / PES Track Sequencers ----

  private scheduleMenuStep(ctx: AudioContext, step: number, t: number, stepSec: number): void {
    const bar = Math.floor(step / 16); // 0..3
    const inBar = step % 16;

    if (this.menuTrack === 'pes_electro') {
      // 128 BPM Em - C - G - D PES Turnuva Electro Beat
      const roots = [N.E2, N.C3, N.G2, N.D3];
      const pads = [
        [N.E3, N.G3, N.B3],
        [N.C4, N.E4, N.G4],
        [N.G3, N.B3, N.D4],
        [N.D4, N.Fs4, N.A4]
      ];
      const arpSeq = [N.E4, N.G4, N.B4, N.E5, N.B4, N.G4, N.E4, N.B4];
      const melNotes: Record<number, number> = {
        0: N.B4, 3: N.E5, 6: N.D5, 8: N.B4, 12: N.G4,
        16: N.C5, 19: N.E5, 22: N.G5, 24: N.E5, 28: N.C5,
        32: N.D5, 35: N.G5, 38: N.Fs5, 40: N.D5, 44: N.B4,
        48: N.A4, 51: N.D5, 54: N.Fs5, 56: N.A5, 60: N.Fs5
      };

      if (inBar % 4 === 0) this.trigKick(ctx, t, 0.36);
      if (inBar === 4 || inBar === 12) this.trigSnareOrClap(ctx, t, true, 0.18);
      if (inBar % 2 === 1) this.trigHat(ctx, t, 0.055);
      if (inBar === 0) this.trigPadChord(ctx, pads[bar], t, stepSec * 15.2, 0.055);
      if (inBar % 2 === 0) {
        const oct = inBar % 4 === 2 ? 12 : 0;
        this.trigBass(ctx, roots[bar] + oct, t, stepSec * 1.6, 0.2);
      }
      if (step % 2 === 0) {
        this.trigLeadBrass(ctx, arpSeq[(step / 2) % arpSeq.length], t, stepSec * 1.4, 0.05, true);
      }
      if (melNotes[step]) {
        this.trigLeadBrass(ctx, melNotes[step], t, stepSec * 2.6, 0.13, false);
      }
      return;
    }

    // Default: 'pes_anthem' — Uplifting 122 BPM Am - F - C - G PES Stadium Menu Groove
    const roots = [N.A2, N.F2, N.C3, N.G2];
    const chords = [
      [N.A3, N.C4, N.E4],
      [N.F3, N.A3, N.C4],
      [N.C4, N.E4, N.G4],
      [N.G3, N.B3, N.D4]
    ];
    const leadHook: Record<number, { m: number; d: number }> = {
      0: { m: N.E5, d: 2.5 },
      4: { m: N.C5, d: 2 },
      6: { m: N.D5, d: 2 },
      8: { m: N.E5, d: 4 },
      14: { m: N.G5, d: 2 },
      16: { m: N.F5, d: 3 },
      20: { m: N.E5, d: 2 },
      22: { m: N.C5, d: 2 },
      24: { m: N.A4, d: 5 },
      32: { m: N.E5, d: 2.5 },
      36: { m: N.G5, d: 2 },
      38: { m: N.E5, d: 2 },
      40: { m: N.D5, d: 3.5 },
      44: { m: N.C5, d: 3 },
      48: { m: N.D5, d: 3 },
      52: { m: N.B4, d: 2 },
      54: { m: N.G4, d: 2 },
      56: { m: N.B4, d: 3 },
      60: { m: N.E5, d: 3.5 }
    };

    if (inBar % 4 === 0) this.trigKick(ctx, t, 0.34);
    if (inBar === 4 || inBar === 12) this.trigSnareOrClap(ctx, t, true, 0.16);
    if (inBar % 4 === 2) this.trigHat(ctx, t, 0.05);

    if (inBar === 0) {
      this.trigPadChord(ctx, chords[bar], t, stepSec * 15, 0.06);
    }
    if (inBar === 0 || inBar === 3 || inBar === 6 || inBar === 8 || inBar === 11 || inBar === 14) {
      const oct = inBar === 6 || inBar === 14 ? 12 : 0;
      this.trigBass(ctx, roots[bar] + oct, t, stepSec * 1.8, 0.21);
    }
    const note = leadHook[step];
    if (note) {
      this.trigLeadBrass(ctx, note.m, t, stepSec * note.d, 0.115, false);
    }
  }

  // ---- Ceremonial Entrance & Stadium Chants ----

  private scheduleEntranceAnthem(ctx: AudioContext, t0: number): void {
    this.swellCrowd(2.0, 4.5);
    // Majestic Champions / PES Tunnel Entrance (D Major)
    const timpaniTimes = [0, 0.22, 0.44, 0.66, 0.85, 1.0, 1.15, 2.2, 3.4, 4.6];
    for (const dt of timpaniTimes) {
      this.trigKick(ctx, t0 + dt, 0.44);
    }
    this.trigPadChord(ctx, [N.D3, N.Fs3, N.A3, N.D4], t0 + 0.2, 1.9, 0.085);
    this.trigPadChord(ctx, [N.A3, N.Cs4, N.E4, N.A4], t0 + 2.1, 1.3, 0.085);
    this.trigPadChord(ctx, [N.B3, N.D4, N.Fs4, N.B4], t0 + 3.4, 1.2, 0.085);
    this.trigPadChord(ctx, [N.G3, N.B3, N.D4, N.G4], t0 + 4.6, 0.9, 0.09);
    this.trigPadChord(ctx, [N.D4, N.Fs4, N.A4, N.D5], t0 + 5.4, 1.5, 0.1);

    const brassFanfare: Array<[number, number, number]> = [
      [0.3, N.D4, 0.8], [1.1, N.A4, 0.9], [2.1, N.A4, 0.55], [2.65, N.G4, 0.5],
      [3.2, N.Fs4, 0.9], [4.1, N.E4, 0.45], [4.55, N.G4, 0.55], [5.15, N.A4, 0.4],
      [5.55, N.D5, 1.4]
    ];
    for (const [dt, m, dur] of brassFanfare) {
      this.trigLeadBrass(ctx, m, t0 + dt, dur, 0.19, false);
    }
  }

  private scheduleUcluChant(ctx: AudioContext, t0: number): void {
    // Iconic Turkish Stadium "3'lü Çekme": Boom.. Boom.. Clap-Clap-Clap -> OLEY!
    this.swellCrowd(2.3, 3.8);
    const drums = [0.0, 0.65, 1.25, 1.5, 1.75, 2.25, 2.5, 2.75, 3.15];
    for (const dt of drums) {
      this.trigKick(ctx, t0 + dt, 0.55);
      this.trigSnareOrClap(ctx, t0 + dt + 0.01, true, 0.32);
    }
    // Triple clap burst
    for (const dt of [1.95, 2.08, 2.21, 2.95, 3.08, 3.21]) {
      this.trigSnareOrClap(ctx, t0 + dt, true, 0.34);
    }
    this.trigStadiumHorn(ctx, t0 + 3.25, 0.9);
  }

  private scheduleOleChant(ctx: AudioContext, t0: number): void {
    this.swellCrowd(2.1, 4.2);
    // Classic melodic "Ole Ole Ole!" stadium horn/choir hook
    const steps: Array<[number, number, number]> = [
      [0.0, N.G4, 0.34], [0.38, N.A4, 0.34], [0.76, N.B4, 0.65],
      [1.48, N.G4, 0.34], [1.86, N.A4, 0.34], [2.24, N.B4, 0.68],
      [3.0, N.C5, 0.36], [3.38, N.B4, 0.36], [3.76, N.A4, 0.4], [4.2, N.G4, 0.85]
    ];
    for (const [dt, m, dur] of steps) {
      this.trigLeadBrass(ctx, m, t0 + dt, dur, 0.16, false);
      this.trigLeadBrass(ctx, m - 12, t0 + dt, dur, 0.08, true);
    }
    for (let i = 0; i < 9; i++) {
      this.trigKick(ctx, t0 + i * 0.52, 0.42);
      this.trigSnareOrClap(ctx, t0 + i * 0.52 + 0.26, true, 0.24);
    }
  }

  private scheduleClapChant(ctx: AudioContext, t0: number): void {
    this.swellCrowd(2.0, 3.5);
    // Accelerating Viking stadium thunderclap
    const beats = [0.0, 0.72, 1.38, 1.98, 2.52, 2.98, 3.38, 3.72, 4.02];
    for (const dt of beats) {
      this.trigKick(ctx, t0 + dt, 0.52);
      this.trigSnareOrClap(ctx, t0 + dt + 0.015, true, 0.36);
    }
    this.trigStadiumHorn(ctx, t0 + 4.05, 0.65);
  }

  private scheduleGoalAnthem(ctx: AudioContext, t0: number): void {
    this.swellCrowd(2.5, 4.0);
    // Iconic stadium goal brass riff + double airhorn
    this.trigStadiumHorn(ctx, t0, 0.45);
    const riff: Array<[number, number, number]> = [
      [0.35, N.E4, 0.42], [0.82, N.E4, 0.22], [1.08, N.G4, 0.3],
      [1.42, N.E4, 0.28], [1.74, N.D4, 0.28], [2.06, N.C4, 0.65], [2.75, N.B3, 0.7],
      [3.55, N.E4, 0.42], [4.02, N.G4, 0.3], [4.36, N.B4, 0.75]
    ];
    for (const [dt, m, dur] of riff) {
      this.trigLeadBrass(ctx, m, t0 + dt, dur, 0.19, false);
      this.trigBass(ctx, m - 12, t0 + dt, dur, 0.22);
    }
    for (let i = 0; i < 8; i++) {
      this.trigKick(ctx, t0 + 0.35 + i * 0.5, 0.46);
      if (i % 2 === 1) this.trigSnareOrClap(ctx, t0 + 0.35 + i * 0.5, true, 0.28);
    }
  }
}
