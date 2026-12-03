export type SoundKey = 'kick' | 'goal1' | 'goal2' | 'start' | 'end' | 'oh';

const SOUND_URLS: Record<SoundKey, string> = {
  kick: './sounds/kick.mp3',
  goal1: './sounds/goal-1.mp3',
  goal2: './sounds/goal-2.mp3',
  start: './sounds/game-start.mp3',
  end: './sounds/game-end.mp3',
  oh: './sounds/people-oh.mp3'
};

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SoundKey, AudioBuffer>();
  private loading = false;
  private enabled = true;
  private volume = 0.6;
  private lastKickMs = 0;

  getContext(): AudioContext | null {
    return this.ctx;
  }

  getEnabled(): boolean {
    return this.enabled && this.volume > 0;
  }

  setConfig(enabled: boolean, volume: number): void {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  unlockAndPreload(): void {
    if (this.loading) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return;
    }

    this.loading = true;
    try {
      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      return;
    }

    (Object.keys(SOUND_URLS) as SoundKey[]).forEach((key) => {
      fetch(SOUND_URLS[key])
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => (buf && this.ctx ? this.ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) {
            this.buffers.set(key, decoded);
          }
        })
        .catch(() => {
          // Ignore individual sound decode failure
        });
    });
  }

  play(key: SoundKey, gainScale = 1): void {
    if (!this.enabled || this.volume <= 0 || !this.ctx) {
      return;
    }
    if (key === 'kick') {
      const now = performance.now();
      if (now - this.lastKickMs < 75) {
        return;
      }
      this.lastKickMs = now;
    }

    const buffer = this.buffers.get(key);
    if (!buffer) {
      return;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buffer;
      gain.gain.value = this.volume * gainScale;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore playback error
    }
  }

  playKick(): void {
    this.play('kick', 0.75);
  }

  playGoal(): void {
    this.play(Math.random() > 0.5 ? 'goal2' : 'goal1', 0.85);
  }

  playStart(): void {
    this.play('start', 0.75);
  }

  playCrowdOh(): void {
    this.play('oh', 0.7);
  }

  /** Synthesizes a crisp referee whistle (dual-tone pea trill) for offside / fouls. */
  playWhistle(): void {
    if (!this.enabled || this.volume <= 0 || !this.ctx) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    try {
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const gain = this.ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(2850, now);
      osc2.frequency.setValueAtTime(2980, now);
      osc1.frequency.exponentialRampToValueAtTime(2650, now + 0.34);

      lfo.frequency.setValueAtTime(36, now);
      lfoGain.gain.setValueAtTime(95, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);

      const peak = Math.min(0.32, this.volume * 0.28);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.025);
      gain.gain.setValueAtTime(peak, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      lfo.start(now);
      osc1.stop(now + 0.39);
      osc2.stop(now + 0.39);
      lfo.stop(now + 0.39);
    } catch {
      // Ignore synthesis errors
    }
  }

  /** Rising arcade triad chime played when picking up a field superpower orb. */
  playPowerup(): void {
    if (!this.enabled || this.volume <= 0 || !this.ctx) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    try {
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const peak = Math.min(0.24, this.volume * 0.22);
      for (let i = 0; i < notes.length; i++) {
        const t = now + i * 0.055;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(notes[i], t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.18);
      }
    } catch {
      // Ignore synthesis errors
    }
  }
}
