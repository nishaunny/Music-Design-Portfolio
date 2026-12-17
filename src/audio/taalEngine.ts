import { BeatEnergy, BeatPattern } from '../types/poster';

// Raag Bhairavi / Khamaj inspired monsoon scale frequencies (Hz)
const RAIN_SCALE_HZ = [523.25, 554.37, 622.25, 698.46, 783.99, 830.61, 932.33, 1046.5];

export class TaalAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private bpm = 92;
  private pattern: BeatPattern;
  private bansuriEnabled = true;

  private currentStep = 0;
  private nextNoteTime = 0;
  private timerId: number | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private energy: BeatEnergy = { bayan: 0, dayan: 0, ghungroo: 0, rain: 0 };
  private onStepChange?: (step: number) => void;

  constructor(initialPattern: BeatPattern, initialBpm = 92) {
    this.pattern = initialPattern;
    this.bpm = initialBpm;
  }

  public setOnStepChange(cb: (step: number) => void) {
    this.onStepChange = cb;
  }

  public setPattern(pattern: BeatPattern) {
    this.pattern = pattern;
  }

  public setBpm(bpm: number) {
    this.bpm = Math.max(60, Math.min(140, bpm));
  }

  public setBansuriEnabled(enabled: boolean) {
    this.bansuriEnabled = enabled;
  }

  public getEnergy(): BeatEnergy {
    return this.energy;
  }

  public decayEnergy(dtFactor = 0.88) {
    this.energy.bayan *= dtFactor;
    this.energy.dayan *= dtFactor;
    this.energy.ghungroo *= dtFactor;
    this.energy.rain *= dtFactor;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const bufferSize = ctx.sampleRate * 0.5;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public start(): void {
    if (this.isPlaying) return;
    const ctx = this.ensureContext();
    this.isPlaying = true;
    this.currentStep = 0;
    this.nextNoteTime = ctx.currentTime + 0.04;
    this.scheduler();
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public triggerPreviewStep(step: number): void {
    const ctx = this.ensureContext();
    this.triggerStepSounds(step, ctx.currentTime);
  }

  private scheduler = () => {
    if (!this.isPlaying || !this.ctx) return;

    const scheduleAheadTime = 0.12;
    while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadTime) {
      const stepToPlay = this.currentStep;
      const playTime = this.nextNoteTime;

      this.triggerStepSounds(stepToPlay, playTime);

      const delayMs = Math.max(0, (playTime - this.ctx.currentTime) * 1000);
      window.setTimeout(() => {
        if (this.isPlaying) {
          this.onStepChange?.(stepToPlay);
        }
      }, delayMs);

      const secondsPerSixteenth = 60 / this.bpm / 2; // 8 matras -> 16 steps (2 steps per matra beat)
      this.nextNoteTime += secondsPerSixteenth;
      this.currentStep = (this.currentStep + 1) % 16;
    }

    this.timerId = window.setTimeout(this.scheduler, 25);
  };

  private triggerStepSounds(step: number, time: number) {
    if (!this.ctx) return;

    const bayanVel = this.pattern.bayan[step] || 0;
    const dayanVel = this.pattern.dayan[step] || 0;
    const ghungrooVel = this.pattern.ghungroo[step] || 0;
    const rainVel = this.pattern.rain[step] || 0;

    if (bayanVel > 0) {
      this.playBayan(time, bayanVel === 2 ? 0.85 : 0.45);
      this.energy.bayan = Math.max(this.energy.bayan, bayanVel === 2 ? 1 : 0.55);
    }

    if (dayanVel > 0) {
      this.playDayan(time, dayanVel === 2 ? 0.65 : 0.35, step % 4 === 0);
      this.energy.dayan = Math.max(this.energy.dayan, dayanVel === 2 ? 1 : 0.55);
    }

    if (ghungrooVel > 0) {
      this.playGhungroo(time, ghungrooVel === 2 ? 0.36 : 0.16);
      this.energy.ghungroo = Math.max(this.energy.ghungroo, ghungrooVel === 2 ? 1 : 0.5);
    }

    if (rainVel > 0) {
      const freq = RAIN_SCALE_HZ[(step * 3) % RAIN_SCALE_HZ.length];
      this.playRainPluck(time, freq, rainVel === 2 ? 0.28 : 0.14);
      this.energy.rain = Math.max(this.energy.rain, rainVel === 2 ? 1 : 0.55);
    }

    if (this.bansuriEnabled && (step === 0 || step === 8)) {
      this.playBansuriSwell(time, step === 0 ? 261.63 : 311.13);
    }
  }

  private playBayan(time: number, level: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(142, time);
    osc.frequency.exponentialRampToValueAtTime(52, time + 0.14);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.34);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.36);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(time);
    osc.stop(time + 0.38);
  }

  private playDayan(time: number, level: number, openTone: boolean) {
    if (!this.ctx) return;
    const baseFreq = openTone ? 295 : 350;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(baseFreq * 1.18, time);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq, time + 0.03);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(baseFreq * 2.02, time);

    const decay = openTone ? 0.18 : 0.09;
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level * 0.55, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, time + decay);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + decay + 0.02);
    osc2.stop(time + decay + 0.02);
  }

  private playGhungroo(time: number, level: number) {
    if (!this.ctx || !this.noiseBuffer) return;
    const source = this.ctx.createBufferSource();
    source.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(6400, time);
    filter.Q.setValueAtTime(2.6, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.085);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    source.start(time);
    source.stop(time + 0.095);
  }

  private playRainPluck(time: number, freq: number, level: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const oscHarm = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    oscHarm.type = 'triangle';
    oscHarm.frequency.setValueAtTime(freq * 2, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.42);

    const harmGain = this.ctx.createGain();
    harmGain.gain.setValueAtTime(0.18, time);

    osc.connect(gain);
    oscHarm.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(time);
    oscHarm.start(time);
    osc.stop(time + 0.45);
    oscHarm.stop(time + 0.45);
  }

  private playBansuriSwell(time: number, freq: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const vibrato = this.ctx.createOscillator();
    const vibratoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.985, time);
    osc.frequency.linearRampToValueAtTime(freq, time + 0.16);

    vibrato.frequency.setValueAtTime(5.2, time);
    vibratoGain.gain.setValueAtTime(3.2, time);
    vibrato.connect(vibratoGain);
    vibratoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.09, time + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.9);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(time);
    vibrato.start(time);
    osc.stop(time + 0.95);
    vibrato.stop(time + 0.95);
  }
}
