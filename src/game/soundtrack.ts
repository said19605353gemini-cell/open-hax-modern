import { ChantKind, MenuMusicTrack, WeatherType } from '../types';

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const N: Record<string, number> = {
  E2: 40, F2: 41, G2: 43, A2: 45, B2: 47,
  C3: 48, D3: 50, E3: 52, F3: 53, Fs3: 54, G3: 55, A3: 57, B3: 59,
  C4: 60, Cs4: 61, D4: 62, E4: 64, F4: 65, Fs4: 66, G4: 67, A4: 69, B4: 71,
  C5: 72, D5: 74, E5: 76, F5: 77, Fs5: 78, G5: 79, A5: 81, B5: 83
};

/**
 * Unified Web Audio soundtrack, match atmosphere, weather soundscape (rain, snow wind,
 * night ambience), stadium crowd dynamics, and interactive chant mixer with speech ducking.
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

  private weatherBus: GainNode | null = null;
  private weatherSource: AudioBufferSourceNode | null = null;
  private weatherFilterMain: BiquadFilterNode | null = null;
  private weatherFilterAir: BiquadFilterNode | null = null;
  private weatherLfoGain: GainNode | null = null;
  private weatherActive = false;
  private currentWeather: WeatherType = 'clear';
  private lastDropAt = 0;

  private musicEnabled = true;
  private crowdEnabled = true;
  private masterSound = true;
  private volume = 0.45;
  private menuTrack: MenuMusicTrack = 'pes_anthem';

  private speechDucked = false;
  private matchExcitement = 0.25; // 0..1

  private menuTimer: number | null = null;
  private menuPlaying = false;
  private nextStepTime = 0;
  private stepIdx = 0;

  private chantBusyUntil = 0;
  private lastContextChantAt = 0;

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
    comp.threshold.value = -16;
    comp.knee.value = 14;
    comp.ratio.value = 4.5;
    comp.attack.value = 0.005;
    comp.release.value = 0.18;
    comp.connect(ctx.destination);
    this.masterComp = comp;

    const mBus = ctx.createGain();
    mBus.gain.value = 0;
    mBus.connect(comp);
    this.musicBus = mBus;

    const cBus = ctx.createGain();
    cBus.gain.value = 0;
    cBus.connect(comp);
    this.crowdBus = cBus;

    const wBus = ctx.createGain();
    wBus.gain.value = 0;
    wBus.connect(comp);
    this.weatherBus = wBus;

    // Shared 2.5s pink-blended stereo noise buffer for drums, crowd, and weather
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

    // 1.7s stereo stadium reverb impulse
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
    revOut.gain.value = 0.32;
    conv.connect(revOut);
    revOut.connect(comp);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.48;
    revSend.connect(conv);
    this.reverbSend = revSend;

    this.crowdSource = null;
    this.weatherSource = null;
    if (this.crowdActive) this.startCrowdLoop(ctx);
    if (this.weatherActive && this.currentWeather !== 'clear') this.startWeatherLoop(ctx);
    this.applyBusMix(ctx);

    return ctx;
  }

  private effectiveMusicGain(): number {
    if (!this.masterSound) return 0;
    return Math.max(0, Math.min(0.8, this.volume));
  }

  private applyBusMix(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const base = this.effectiveMusicGain();
    const speechMusicMul = this.speechDucked ? 0.42 : 1.0;
    const speechCrowdMul = this.speechDucked ? 0.48 : 1.0;
    const speechWeatherMul = this.speechDucked ? 0.62 : 1.0;

    if (this.musicBus) {
      const mg = this.musicEnabled ? base * speechMusicMul : 0;
      this.musicBus.gain.setTargetAtTime(mg, now, this.speechDucked ? 0.08 : 0.3);
    }

    if (this.crowdBus) {
      // Smooth dynamic stadium murmur breathing with match excitement (0.19 .. 0.44)
      const excitementMul = 0.19 + this.matchExcitement * 0.25;
      const cg = this.crowdActive && this.crowdEnabled && this.masterSound
        ? base * excitementMul * speechCrowdMul
        : 0;
      this.crowdBus.gain.setTargetAtTime(cg, now, this.speechDucked ? 0.09 : 0.32);
    }

    if (this.weatherBus) {
      const weatherLevel =
        this.currentWeather === 'rain' ? 0.28 :
        this.currentWeather === 'sleet' ? 0.27 :
        this.currentWeather === 'snow' ? 0.25 :
        this.currentWeather === 'night' ? 0.13 :
        this.currentWeather === 'sunny' ? 0.08 :
        0;
      const wg = this.weatherActive && this.masterSound && (this.crowdEnabled || this.musicEnabled)
        ? Math.max(0.04, base) * weatherLevel * speechWeatherMul
        : 0;
      this.weatherBus.gain.setTargetAtTime(wg, now, 0.28);
    }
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

    if (this.initializedCtx) {
      this.applyBusMix(this.initializedCtx);
    }
    if (!this.musicEnabled || !this.masterSound || this.menuTrack === 'off') {
      this.stopMenuMusic();
    }
  }

  setSpeechDucking(ducking: boolean): void {
    if (this.speechDucked === ducking) return;
    this.speechDucked = ducking;
    if (this.initializedCtx) {
      this.applyBusMix(this.initializedCtx);
    }
  }

  setMatchExcitement(level: number): void {
    const clamped = Math.max(0, Math.min(1, level));
    if (Math.abs(clamped - this.matchExcitement) < 0.03) return;
    this.matchExcitement = clamped;
    if (this.initializedCtx && this.crowdActive) {
      this.applyBusMix(this.initializedCtx);
    }
  }

  ensureUnlocked(inRoom: boolean, paused: boolean, weather: WeatherType): void {
    const ctx = this.ensureGraph();
    if (!ctx) return;
    if (!inRoom) {
      this.setCrowdActive(false);
      this.setWeatherAmbience('clear', false);
      if (this.musicEnabled && this.masterSound && this.menuTrack !== 'off') {
        this.startMenuMusic();
      }
    } else {
      this.stopMenuMusic();
      this.setCrowdActive(!paused);
      this.setWeatherAmbience(weather, !paused);
    }
  }

  startMenuMusic(): void {
    if (!this.musicEnabled || !this.masterSound || this.menuTrack === 'off') return;
    const ctx = this.ensureGraph();
    if (!ctx || this.menuPlaying) return;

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
      const stepSec = (60 / (this.menuTrack === 'pes_electro' ? 128 : 122)) / 4;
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
    if (this.crowdActive === active && (!active || this.crowdSource)) return;
    this.crowdActive = active;
    const ctx = this.ensureGraph();
    if (!ctx) return;
    if (active && !this.crowdSource) {
      this.startCrowdLoop(ctx);
    }
    this.applyBusMix(ctx);
  }

  setWeatherAmbience(weather: WeatherType, active: boolean): void {
    const changed = this.currentWeather !== weather || this.weatherActive !== active;
    this.currentWeather = weather;
    this.weatherActive = active && weather !== 'clear';
    const ctx = this.ensureGraph();
    if (!ctx) return;
    if (this.weatherActive && !this.weatherSource) {
      this.startWeatherLoop(ctx);
    }
    if (changed) {
      this.tuneWeatherFilters(ctx, weather);
      this.applyBusMix(ctx);
    }
  }

  /** Plays a soft atmospheric transition cue when weather changes (thunder, icy gust, breeze). */
  playWeatherCue(weather: WeatherType): void {
    if (!this.masterSound || (!this.crowdEnabled && !this.musicEnabled)) return;
    const ctx = this.ensureGraph();
    if (!ctx || !this.weatherBus || !this.noiseBuffer) return;
    const t0 = ctx.currentTime + 0.04;

    if (weather === 'rain') {
      // Soft distant stadium thunder roll
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(145, t0);
      lp.frequency.exponentialRampToValueAtTime(52, t0 + 1.8);
      const g = ctx.createGain();
      const peak = Math.max(0.08, this.effectiveMusicGain() * 0.42);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + 0.16);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 1.85);
      src.connect(lp);
      lp.connect(g);
      g.connect(this.masterComp || ctx.destination);
      src.start(t0, 0, 1.9);
    } else if (weather === 'snow' || weather === 'sleet') {
      // Sweeping icy winter gust (paired with light rainfall patter in sleet mode)
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = weather === 'sleet' ? 1.7 : 2.4;
      bp.frequency.setValueAtTime(weather === 'sleet' ? 480 : 360, t0);
      bp.frequency.linearRampToValueAtTime(weather === 'sleet' ? 1150 : 920, t0 + 0.65);
      bp.frequency.exponentialRampToValueAtTime(340, t0 + 1.55);
      const g = ctx.createGain();
      const peak = Math.max(0.06, this.effectiveMusicGain() * (weather === 'sleet' ? 0.26 : 0.24));
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 1.6);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.masterComp || ctx.destination);
      src.start(t0, 0.2, 1.65);
    }
  }

  /** Triggers delicate rain droplet micro-splashes during active rain or sleet matches. */
  tickWeatherDrops(inRoom: boolean, paused: boolean): void {
    if (!inRoom || paused || (this.currentWeather !== 'rain' && this.currentWeather !== 'sleet') || !this.masterSound) return;
    if (!this.crowdEnabled && !this.musicEnabled) return;
    const nowMs = performance.now();
    const interval = this.currentWeather === 'sleet' ? 175 + Math.random() * 200 : 110 + Math.random() * 140;
    if (nowMs - this.lastDropAt < interval) return;
    this.lastDropAt = nowMs;

    const ctx = this.getCtx();
    if (!ctx || !this.noiseBuffer || !this.weatherBus || ctx.state !== 'running') return;
    const t = ctx.currentTime + 0.01;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2800 + Math.random() * 2400;
    bp.Q.value = 3.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.042);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.weatherBus);
    src.start(t, Math.random() * 1.4, 0.05);
  }

  /** Context-aware chant trigger (e.g. tiki-taka passes); avoids clashing with speech or other chants. */
  tryContextualChant(kind: 'clap' | 'ole'): ChantKind | null {
    if (!this.crowdEnabled || !this.masterSound || this.speechDucked) return null;
    const now = performance.now();
    if (now < this.chantBusyUntil || now - this.lastContextChantAt < 34000) return null;
    this.lastContextChantAt = now;
    this.playChant(kind);
    return kind;
  }

  swellCrowd(multiplier = 1.85, durationSec = 1.5): void {
    if (!this.crowdEnabled || !this.masterSound) return;
    const ctx = this.ensureGraph();
    if (!ctx || !this.crowdBus) return;
    if (!this.crowdSource) this.startCrowdLoop(ctx);
    const now = ctx.currentTime;
    const speechMul = this.speechDucked ? 0.55 : 1.0;
    const base = this.crowdActive
      ? this.effectiveMusicGain() * (0.19 + this.matchExcitement * 0.25) * speechMul
      : 0;
    const peak = Math.min(0.68, this.effectiveMusicGain() * 0.34 * multiplier * speechMul);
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
    const nowMs = performance.now();
    this.chantBusyUntil = Math.max(this.chantBusyUntil, nowMs + 4800);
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
    lowRumble.frequency.value = 230;

    const midChatter = ctx.createBiquadFilter();
    midChatter.type = 'bandpass';
    midChatter.frequency.value = 600;
    midChatter.Q.value = 1.1;

    const highWash = ctx.createBiquadFilter();
    highWash.type = 'bandpass';
    highWash.frequency.value = 1480;
    highWash.Q.value = 0.75;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.22;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 130;
    lfo.connect(lfoGain);
    lfoGain.connect(midChatter.frequency);

    const gLow = ctx.createGain();
    gLow.gain.value = 0.52;
    const gMid = ctx.createGain();
    gMid.gain.value = 0.4;
    const gHigh = ctx.createGain();
    gHigh.gain.value = 0.16;

    src.connect(lowRumble);
    src.connect(midChatter);
    src.connect(highWash);
    lowRumble.connect(gLow);
    midChatter.connect(gMid);
    highWash.connect(gHigh);

    gLow.connect(this.crowdBus);
    gMid.connect(this.crowdBus);
    gHigh.connect(this.crowdBus);
    if (this.reverbSend) gMid.connect(this.reverbSend);

    src.start();
    lfo.start();
    this.crowdSource = src;
  }

  private startWeatherLoop(ctx: AudioContext): void {
    if (!this.noiseBuffer || !this.weatherBus || this.weatherSource) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const fMain = ctx.createBiquadFilter();
    fMain.type = 'bandpass';
    fMain.frequency.value = 1200;
    fMain.Q.value = 0.7;

    const fAir = ctx.createBiquadFilter();
    fAir.type = 'highpass';
    fAir.frequency.value = 3400;

    const gMain = ctx.createGain();
    gMain.gain.value = 0.72;
    const gAir = ctx.createGain();
    gAir.gain.value = 0.34;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.16;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 120;
    lfo.connect(lfoG);
    lfoG.connect(fMain.frequency);

    src.connect(fMain);
    src.connect(fAir);
    fMain.connect(gMain);
    fAir.connect(gAir);
    gMain.connect(this.weatherBus);
    gAir.connect(this.weatherBus);

    src.start();
    lfo.start();

    this.weatherSource = src;
    this.weatherFilterMain = fMain;
    this.weatherFilterAir = fAir;
    this.weatherLfoGain = lfoG;
    this.tuneWeatherFilters(ctx, this.currentWeather);
  }

  private tuneWeatherFilters(ctx: AudioContext, weather: WeatherType): void {
    if (!this.weatherFilterMain || !this.weatherFilterAir || !this.weatherLfoGain) return;
    const now = ctx.currentTime;
    if (weather === 'rain') {
      this.weatherFilterMain.type = 'bandpass';
      this.weatherFilterMain.frequency.setTargetAtTime(1450, now, 0.2);
      this.weatherFilterMain.Q.setTargetAtTime(0.65, now, 0.2);
      this.weatherFilterAir.type = 'highpass';
      this.weatherFilterAir.frequency.setTargetAtTime(3600, now, 0.2);
      this.weatherLfoGain.gain.setTargetAtTime(90, now, 0.2);
    } else if (weather === 'sleet') {
      this.weatherFilterMain.type = 'bandpass';
      this.weatherFilterMain.frequency.setTargetAtTime(920, now, 0.22);
      this.weatherFilterMain.Q.setTargetAtTime(1.05, now, 0.22);
      this.weatherFilterAir.type = 'highpass';
      this.weatherFilterAir.frequency.setTargetAtTime(3100, now, 0.22);
      this.weatherLfoGain.gain.setTargetAtTime(145, now, 0.22);
    } else if (weather === 'snow') {
      this.weatherFilterMain.type = 'bandpass';
      this.weatherFilterMain.frequency.setTargetAtTime(440, now, 0.25);
      this.weatherFilterMain.Q.setTargetAtTime(1.8, now, 0.25);
      this.weatherFilterAir.type = 'bandpass';
      this.weatherFilterAir.frequency.setTargetAtTime(2800, now, 0.25);
      this.weatherLfoGain.gain.setTargetAtTime(190, now, 0.25);
    } else if (weather === 'night') {
      this.weatherFilterMain.type = 'lowpass';
      this.weatherFilterMain.frequency.setTargetAtTime(260, now, 0.25);
      this.weatherFilterMain.Q.setTargetAtTime(0.7, now, 0.25);
      this.weatherFilterAir.type = 'bandpass';
      this.weatherFilterAir.frequency.setTargetAtTime(2100, now, 0.25);
      this.weatherLfoGain.gain.setTargetAtTime(45, now, 0.25);
    } else {
      this.weatherFilterMain.type = 'bandpass';
      this.weatherFilterMain.frequency.setTargetAtTime(680, now, 0.25);
      this.weatherFilterMain.Q.setTargetAtTime(0.75, now, 0.25);
      this.weatherFilterAir.type = 'highpass';
      this.weatherFilterAir.frequency.setTargetAtTime(4500, now, 0.25);
      this.weatherLfoGain.gain.setTargetAtTime(60, now, 0.25);
    }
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
    o2.frequency.setValueAtTime(freq * 1.0045, t);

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
    this.trigLeadBrass(ctx, N.E4, t, dur, 0.16, false);
    this.trigLeadBrass(ctx, N.B4, t, dur, 0.12, false);
  }

  // ---- Menu / PES Track Sequencers ----

  private scheduleMenuStep(ctx: AudioContext, step: number, t: number, stepSec: number): void {
    const bar = Math.floor(step / 16);
    const inBar = step % 16;

    if (this.menuTrack === 'pes_electro') {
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
      0: { m: N.E5, d: 2.5 }, 4: { m: N.C5, d: 2 }, 6: { m: N.D5, d: 2 }, 8: { m: N.E5, d: 4 }, 14: { m: N.G5, d: 2 },
      16: { m: N.F5, d: 3 }, 20: { m: N.E5, d: 2 }, 22: { m: N.C5, d: 2 }, 24: { m: N.A4, d: 5 },
      32: { m: N.E5, d: 2.5 }, 36: { m: N.G5, d: 2 }, 38: { m: N.E5, d: 2 }, 40: { m: N.D5, d: 3.5 }, 44: { m: N.C5, d: 3 },
      48: { m: N.D5, d: 3 }, 52: { m: N.B4, d: 2 }, 54: { m: N.G4, d: 2 }, 56: { m: N.B4, d: 3 }, 60: { m: N.E5, d: 3.5 }
    };

    if (inBar % 4 === 0) this.trigKick(ctx, t, 0.34);
    if (inBar === 4 || inBar === 12) this.trigSnareOrClap(ctx, t, true, 0.16);
    if (inBar % 4 === 2) this.trigHat(ctx, t, 0.05);
    if (inBar === 0) this.trigPadChord(ctx, chords[bar], t, stepSec * 15, 0.06);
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
    this.swellCrowd(1.9, 4.2);
    const timpaniTimes = [0.25, 0.47, 0.69, 0.9, 1.08, 2.15, 3.35, 4.55];
    for (const dt of timpaniTimes) {
      this.trigKick(ctx, t0 + dt, 0.38);
    }
    this.trigPadChord(ctx, [N.D3, N.Fs3, N.A3, N.D4], t0 + 0.2, 1.9, 0.078);
    this.trigPadChord(ctx, [N.A3, N.Cs4, N.E4, N.A4], t0 + 2.1, 1.3, 0.078);
    this.trigPadChord(ctx, [N.B3, N.D4, N.Fs4, N.B4], t0 + 3.4, 1.2, 0.078);
    this.trigPadChord(ctx, [N.G3, N.B3, N.D4, N.G4], t0 + 4.6, 0.9, 0.082);
    this.trigPadChord(ctx, [N.D4, N.Fs4, N.A4, N.D5], t0 + 5.4, 1.5, 0.092);

    const brassFanfare: Array<[number, number, number]> = [
      [0.35, N.D4, 0.8], [1.15, N.A4, 0.9], [2.1, N.A4, 0.55], [2.65, N.G4, 0.5],
      [3.2, N.Fs4, 0.9], [4.1, N.E4, 0.45], [4.55, N.G4, 0.55], [5.15, N.A4, 0.4],
      [5.55, N.D5, 1.4]
    ];
    for (const [dt, m, dur] of brassFanfare) {
      this.trigLeadBrass(ctx, m, t0 + dt, dur, 0.16, false);
    }
  }

  private scheduleUcluChant(ctx: AudioContext, t0: number): void {
    this.swellCrowd(2.1, 3.6);
    const drums = [0.0, 0.65, 1.25, 1.5, 1.75, 2.25, 2.5, 2.75, 3.15];
    for (const dt of drums) {
      this.trigKick(ctx, t0 + dt, 0.48);
      this.trigSnareOrClap(ctx, t0 + dt + 0.01, true, 0.28);
    }
    for (const dt of [1.95, 2.08, 2.21, 2.95, 3.08, 3.21]) {
      this.trigSnareOrClap(ctx, t0 + dt, true, 0.3);
    }
    this.trigStadiumHorn(ctx, t0 + 3.25, 0.85);
  }

  private scheduleOleChant(ctx: AudioContext, t0: number): void {
    this.swellCrowd(1.9, 4.0);
    const steps: Array<[number, number, number]> = [
      [0.0, N.G4, 0.34], [0.38, N.A4, 0.34], [0.76, N.B4, 0.65],
      [1.48, N.G4, 0.34], [1.86, N.A4, 0.34], [2.24, N.B4, 0.68],
      [3.0, N.C5, 0.36], [3.38, N.B4, 0.36], [3.76, N.A4, 0.4], [4.2, N.G4, 0.85]
    ];
    for (const [dt, m, dur] of steps) {
      this.trigLeadBrass(ctx, m, t0 + dt, dur, 0.14, false);
      this.trigLeadBrass(ctx, m - 12, t0 + dt, dur, 0.07, true);
    }
    for (let i = 0; i < 9; i++) {
      this.trigKick(ctx, t0 + i * 0.52, 0.38);
      this.trigSnareOrClap(ctx, t0 + i * 0.52 + 0.26, true, 0.22);
    }
  }

  private scheduleClapChant(ctx: AudioContext, t0: number): void {
    this.swellCrowd(1.9, 3.4);
    const beats = [0.0, 0.72, 1.38, 1.98, 2.52, 2.98, 3.38, 3.72, 4.02];
    for (const dt of beats) {
      this.trigKick(ctx, t0 + dt, 0.46);
      this.trigSnareOrClap(ctx, t0 + dt + 0.015, true, 0.32);
    }
    this.trigStadiumHorn(ctx, t0 + 4.05, 0.65);
  }

  private scheduleGoalAnthem(ctx: AudioContext, t0: number): void {
    // Immediate crowd roar, followed 0.65s later by brass Goal Anthem so "GOOOOL!" commentary cuts cleanly
    this.swellCrowd(2.3, 4.2);
    const start = t0 + 0.65;
    this.trigStadiumHorn(ctx, start, 0.42);
    const riff: Array<[number, number, number]> = [
      [0.32, N.E4, 0.42], [0.78, N.E4, 0.22], [1.04, N.G4, 0.3],
      [1.38, N.E4, 0.28], [1.7, N.D4, 0.28], [2.02, N.C4, 0.65], [2.72, N.B3, 0.7],
      [3.52, N.E4, 0.42], [3.98, N.G4, 0.3], [4.32, N.B4, 0.75]
    ];
    for (const [dt, m, dur] of riff) {
      this.trigLeadBrass(ctx, m, start + dt, dur, 0.17, false);
      this.trigBass(ctx, m - 12, start + dt, dur, 0.2);
    }
    for (let i = 0; i < 8; i++) {
      this.trigKick(ctx, start + 0.32 + i * 0.5, 0.42);
      if (i % 2 === 1) this.trigSnareOrClap(ctx, start + 0.32 + i * 0.5, true, 0.25);
    }
  }
}
