// Synthesized Web Audio melee foley for Bruk (zero external audio files needed)

class BrawlerAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private ambienceGain: GainNode | null = null;
  private ambienceStarted = false;

  constructor() {
    try {
      const saved = localStorage.getItem('bruk_muted');
      if (saved === '1') this.muted = true;
    } catch {
      // ignore storage errors
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      localStorage.setItem('bruk_muted', this.muted ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(this.muted ? 0 : 0.02, this.ctx.currentTime, 0.15);
    }
    return this.muted;
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.noiseBuffer = this.createNoise(this.ctx);
      this.startAmbience();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(this.muted ? 0 : 0.02, this.ctx.currentTime, 0.25);
    }
  }

  private createNoise(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private startAmbience(): void {
    if (!this.ctx || !this.noiseBuffer || this.ambienceStarted) return;
    this.ambienceStarted = true;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 220;

    const gain = this.ctx.createGain();
    gain.gain.value = this.muted ? 0 : 0.02;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
    this.ambienceGain = gain;
  }

  public playSwing(heavy = false): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(heavy ? 520 : 880, now);
    filter.frequency.exponentialRampToValueAtTime(heavy ? 180 : 320, now + (heavy ? 0.19 : 0.11));
    filter.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(heavy ? 0.13 : 0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.2 : 0.12));

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
    noise.stop(now + 0.22);
  }

  public playHit(style: 'flesh' | 'wood' | 'metal' | 'blade' | 'heavy', isHeavy = false): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    if (style === 'flesh') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isHeavy ? 175 : 210, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.12);
      gain.gain.setValueAtTime(isHeavy ? 0.28 : 0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);

      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = isHeavy ? 1100 : 850;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.14, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      n.connect(f);
      f.connect(ng);
      ng.connect(this.ctx.destination);
      n.start(now);
      n.stop(now + 0.09);
      return;
    }

    if (style === 'wood') {
      // Crisp baseball bat CRACK
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(isHeavy ? 340 : 410, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.1);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);

      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1450;
      f.Q.value = 2.4;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.24, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      n.connect(f);
      f.connect(ng);
      ng.connect(this.ctx.destination);
      n.start(now);
      n.stop(now + 0.1);
      return;
    }

    if (style === 'metal') {
      // Ringing steel pipe CLANG
      [520, 785, 1180].forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = i === 0 ? 'square' : 'triangle';
        osc.frequency.setValueAtTime(freq * (0.97 + Math.random() * 0.06), now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.88, now + 0.24);
        gain.gain.setValueAtTime(i === 0 ? 0.13 : 0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (isHeavy ? 0.34 : 0.24));
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      });
      return;
    }

    if (style === 'blade') {
      // Crisp metallic slash + sting
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.setValueAtTime(2200, now);
      f.frequency.exponentialRampToValueAtTime(900, now + 0.14);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(isHeavy ? 0.24 : 0.16, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      n.connect(f);
      f.connect(ng);
      ng.connect(this.ctx.destination);
      n.start(now);
      n.stop(now + 0.16);

      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1600, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.09);
      og.gain.setValueAtTime(0.09, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(og);
      og.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
      return;
    }

    // Sledgehammer heavy BOOM
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.28);
    og.gain.setValueAtTime(0.28, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(og);
    og.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);

    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(780, now);
    f.frequency.exponentialRampToValueAtTime(130, now + 0.25);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.24, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    n.connect(f);
    f.connect(ng);
    ng.connect(this.ctx.destination);
    n.start(now);
    n.stop(now + 0.28);
  }

  public playKO(isBoss = false): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(isBoss ? 140 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + (isBoss ? 0.55 : 0.28));
    gain.gain.setValueAtTime(isBoss ? 0.24 : 0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isBoss ? 0.6 : 0.3));
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.62);
  }

  public playCrateBreak(): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(760, now);
    f.frequency.exponentialRampToValueAtTime(220, now + 0.24);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    n.connect(f);
    f.connect(g);
    g.connect(this.ctx.destination);
    n.start(now);
    n.stop(now + 0.28);
  }

  public playWeaponBreak(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [680, 420, 210].forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + i * 0.045);
      g.gain.setValueAtTime(0.09, now + i * 0.045);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.08);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.09);
    });
  }

  public playPickup(kind: 'weapon' | 'food' | 'coin'): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freqs =
      kind === 'food'
        ? [523, 659, 784]
        : kind === 'weapon'
          ? [320, 480]
          : [880, 1175];
    freqs.forEach((f, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = kind === 'weapon' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.055);
      g.gain.setValueAtTime(0.11, now + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.16);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.18);
    });
  }

  public playDodge(): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(380, now);
    f.frequency.exponentialRampToValueAtTime(920, now + 0.1);
    f.frequency.exponentialRampToValueAtTime(260, now + 0.22);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    n.connect(f);
    f.connect(g);
    g.connect(this.ctx.destination);
    n.start(now);
    n.stop(now + 0.25);
  }

  public playPlayerHit(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.18);
    g.gain.setValueAtTime(0.19, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playBlock(): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.09);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);

    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 620;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.1, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    n.connect(f);
    f.connect(ng);
    ng.connect(this.ctx.destination);
    n.start(now);
    n.stop(now + 0.07);
  }

  public playParry(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [980, 1480, 2120].forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.24);
      g.gain.setValueAtTime(i === 0 ? 0.16 : 0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    });
  }

  public playFinisher(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(128, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.22);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playZoneClear(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [392, 494, 587, 784].forEach((f, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.085;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public playGateOpen(): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Heavy steel barrier clank + low servo slide
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(105, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.38);
    og.gain.setValueAtTime(0.08, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(og);
    og.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.56);

    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(340, now);
    f.frequency.exponentialRampToValueAtTime(760, now + 0.45);
    f.Q.value = 2.0;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.07, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    n.connect(f);
    f.connect(ng);
    ng.connect(this.ctx.destination);
    n.start(now);
    n.stop(now + 0.55);
  }

  public playClick(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.055);
    g.gain.setValueAtTime(0.07, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playCrateOpen(rarity: 'common' | 'rare' | 'epic' | 'legendary'): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const chord =
      rarity === 'legendary'
        ? [523, 659, 784, 1046]
        : rarity === 'epic'
          ? [440, 554, 659, 880]
          : rarity === 'rare'
            ? [392, 494, 587]
            : [330, 392];
    chord.forEach((f, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = rarity === 'legendary' ? 'triangle' : 'sine';
      const t = now + i * 0.075;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  public playFootstep(sprint = false): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;

    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime((sprint ? 620 : 480) + Math.random() * 140, now);
    f.Q.value = 1.8;

    const g = this.ctx.createGain();
    const vol = sprint ? 0.048 : 0.028;
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    n.connect(f);
    f.connect(g);
    g.connect(this.ctx.destination);
    n.start(now);
    n.stop(now + 0.06);
  }

  public playPerfectDodge(): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Snappy airy slip + crisp cyan shimmer chime
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1400, now);
    f.frequency.exponentialRampToValueAtTime(420, now + 0.22);
    f.Q.value = 2.2;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.14, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    n.connect(f);
    f.connect(ng);
    ng.connect(this.ctx.destination);
    n.start(now);
    n.stop(now + 0.26);

    [587, 880, 1175].forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.035;
      osc.frequency.setValueAtTime(freq, t);
      og.gain.setValueAtTime(0.08, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(og);
      og.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }
}

export const brawlerAudio = new BrawlerAudio();
