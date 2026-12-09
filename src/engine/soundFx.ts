// Procedural Web Audio API Sound Effects Engine for AENEAS
// Zero external asset dependencies — crisp, tactile RPG audio with mute toggle.

const MUTE_KEY = 'aeneas_sfx_muted_v1';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(val: boolean): void {
    this.muted = val;
    try {
      localStorage.setItem(MUTE_KEY, val ? '1' : '0');
    } catch {
      // ignore
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) this.playTap();
    return this.muted;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.14,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.015, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  private playNoise(duration: number, gainPeak = 0.1, filterFreq = 1400, delay = 0) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    filter.Q.setValueAtTime(1.1, t0);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(t0);
    noise.stop(t0 + duration + 0.02);
  }

  /** Crisp UI tap */
  public playTap() {
    this.playTone(520, 680, 0.055, 'sine', 0.08);
  }

  /** Tactile hex tile step */
  public playStep() {
    this.playTone(210, 140, 0.075, 'triangle', 0.11);
    this.playTone(340, 420, 0.05, 'sine', 0.05, 0.02);
  }

  /** Sword / physical attack */
  public playSlash(isCrit = false) {
    this.playNoise(isCrit ? 0.18 : 0.12, isCrit ? 0.2 : 0.13, isCrit ? 2200 : 1500);
    this.playTone(isCrit ? 480 : 320, 110, isCrit ? 0.18 : 0.12, 'sawtooth', isCrit ? 0.14 : 0.09);
    if (isCrit) {
      this.playTone(880, 1320, 0.16, 'triangle', 0.12, 0.04);
    }
  }

  /** Skill / magic cast */
  public playSkill(isCrit = false) {
    this.playTone(380, 760, 0.16, 'sine', 0.11);
    this.playTone(570, 1140, 0.2, 'triangle', 0.1, 0.05);
    if (isCrit) {
      this.playNoise(0.16, 0.16, 2600, 0.08);
      this.playTone(1046, 1568, 0.2, 'sine', 0.12, 0.08);
    }
  }

  /** Monster hits player */
  public playHit() {
    this.playNoise(0.14, 0.16, 600);
    this.playTone(160, 65, 0.16, 'sawtooth', 0.14);
  }

  /** Shield block / heal */
  public playHeal() {
    this.playTone(523.25, 659.25, 0.14, 'sine', 0.1);
    this.playTone(659.25, 783.99, 0.18, 'sine', 0.1, 0.08);
    this.playTone(783.99, 1046.5, 0.22, 'triangle', 0.09, 0.15);
  }

  /** Coin / harvest / loot chime */
  public playCoin() {
    this.playTone(987.77, 987.77, 0.08, 'sine', 0.1);
    this.playTone(1318.51, 1318.51, 0.18, 'sine', 0.11, 0.065);
  }

  /** Victory fanfare */
  public playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, n, i === notes.length - 1 ? 0.36 : 0.14, 'triangle', 0.12, i * 0.09);
    });
  }

  /** Level up / Town liberated fanfare */
  public playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.01, i === notes.length - 1 ? 0.48 : 0.13, 'triangle', 0.13, i * 0.08);
    });
  }

  /** Defeat / error */
  public playDefeat() {
    this.playTone(330, 260, 0.22, 'sawtooth', 0.09);
    this.playTone(260, 185, 0.34, 'sawtooth', 0.09, 0.18);
  }
}

export const soundFx = new SoundEngine();
