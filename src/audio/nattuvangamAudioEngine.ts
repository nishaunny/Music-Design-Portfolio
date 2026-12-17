import { SOLLUKATTU_BEATS, TRI_KALA_SPEEDS } from '../data/adavuData';
import { NattuvangamTelemetry, TriKalaSpeed } from '../types/adavu';

// Poignant Carnatic Raag Charukesi / Shivaranjani frequencies anchored at Sa = C#4 (277.18 Hz)
const SA = 277.18;
const RAGA_HZ: Record<string, number> = {
  "P.": SA * 0.75,
  "D1.": SA * 0.8,
  "N2.": SA * (8 / 9),
  S: SA,
  R2: SA * (9 / 8),
  G2: SA * (6 / 5), // Sadharana Gandharam — bittersweet tension
  G3: SA * (5 / 4), // Antara Gandharam — luminous release in Finale
  M1: SA * (4 / 3),
  P: SA * 1.5,
  D1: SA * (8 / 5), // Shuddha Dhaivatam — pathos & longing
  N2: SA * (16 / 9),
  "S'": SA * 2,
};

interface ViolinPhraseNote {
  swara: string;
  steps: number; // 16th/8th subdivisions
  slideFrom?: string;
}

// 64-step (4-avartan) poignant violin motif mirroring the 4-Act Struggle arc
const STRUGGLE_VIOLIN_PHRASE: ViolinPhraseNote[] = [
  // Avartan 1 (Act I): Heavy, grounded tension around Sa - Ga2 - Ma1
  { swara: 'S', steps: 3 },
  { swara: 'R2', steps: 1 },
  { swara: 'G2', steps: 4, slideFrom: 'R2' },
  { swara: 'M1', steps: 2, slideFrom: 'G2' },
  { swara: 'G2', steps: 2 },
  { swara: 'R2', steps: 2 },
  { swara: 'S', steps: 2 },

  // Avartan 2 (Act II): Rising physical strain toward D1 - Pa
  { swara: 'M1', steps: 2, slideFrom: 'G2' },
  { swara: 'P', steps: 4, slideFrom: 'M1' },
  { swara: 'D1', steps: 3, slideFrom: 'P' },
  { swara: 'P', steps: 3 },
  { swara: 'M1', steps: 2 },
  { swara: 'G2', steps: 2 },

  // Avartan 3 (Act III): Quiet descent into solitude & breath
  { swara: 'D1', steps: 2 },
  { swara: 'P', steps: 2 },
  { swara: 'M1', steps: 2, slideFrom: 'P' },
  { swara: 'G2', steps: 2 },
  { swara: 'R2', steps: 2, slideFrom: 'G2' },
  { swara: 'S', steps: 3 },
  { swara: "N2.", steps: 3, slideFrom: 'S' },

  // Avartan 4 (Act IV): Resolution & stage transcendence (G3 / S')
  { swara: 'S', steps: 2 },
  { swara: 'G3', steps: 2, slideFrom: 'S' },
  { swara: 'M1', steps: 2 },
  { swara: 'P', steps: 2 },
  { swara: 'N2', steps: 2, slideFrom: 'P' },
  { swara: "S'", steps: 4, slideFrom: 'N2' },
  { swara: 'P', steps: 2 },
];

const STEP_VIOLIN_MAP = new Map<number, ViolinPhraseNote>();
{
  let cursor = 0;
  for (const n of STRUGGLE_VIOLIN_PHRASE) {
    STEP_VIOLIN_MAP.set(cursor, n);
    cursor += n.steps;
  }
}

export class NattuvangamAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private tanpuraNodes: OscillatorNode[] = [];
  private tanpuraGain: GainNode | null = null;

  private isPlaying = false;
  private isMuted = false;
  private speed: TriKalaSpeed = 'madhyama';
  private bpm = TRI_KALA_SPEEDS.madhyama.bpm;

  private currentStep = 0;
  private nextNoteTime = 0;
  private timerId: number | null = null;

  private telemetry: NattuvangamTelemetry = {
    beatIndex: 0,
    cymbalEnergy: 0,
    stompEnergy: 0,
    violinEnergy: 0,
    activeSyllable: 'THAI',
  };

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.9, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.streamDest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.streamDest);

      const bufLen = Math.floor(this.ctx.sampleRate * 0.4);
      const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public getAudioStream(): MediaStream | null {
    this.ensureContext();
    return this.streamDest?.stream ?? null;
  }

  public setSpeed(speed: TriKalaSpeed) {
    this.speed = speed;
    this.bpm = TRI_KALA_SPEEDS[speed].bpm;
  }

  public getSpeed(): TriKalaSpeed {
    return this.speed;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.04);
    }
  }

  public getTelemetry(): NattuvangamTelemetry {
    return this.telemetry;
  }

  public decayEnergy(factor = 0.88) {
    this.telemetry.cymbalEnergy *= factor;
    this.telemetry.stompEnergy *= factor;
    this.telemetry.violinEnergy *= factor;
  }

  public start(startFromSec = 0) {
    const ctx = this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    const stepDur = 60 / this.bpm / 2;
    this.currentStep = Math.floor(startFromSec / stepDur) % 64;
    this.nextNoteTime = ctx.currentTime + 0.04;
    this.startTanpuraDrone(ctx);
    this.scheduler();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.stopTanpuraDrone();
  }

  public seekToSecond(sec: number) {
    const stepDur = 60 / this.bpm / 2;
    this.currentStep = Math.floor(sec / stepDur) % 64;
    const beat = Math.floor((this.currentStep % 16) / 2);
    this.telemetry.beatIndex = beat;
    this.telemetry.activeSyllable = SOLLUKATTU_BEATS[beat]?.syllable ?? 'THAI';
  }

  private startTanpuraDrone(ctx: AudioContext) {
    if (!this.masterGain || this.tanpuraNodes.length > 0) return;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.075, ctx.currentTime + 0.6);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(760, ctx.currentTime);

    g.connect(lp);
    lp.connect(this.masterGain);
    this.tanpuraGain = g;

    [SA * 0.5, SA * 0.75, SA].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(i === 0 ? 0.35 : 0.25, ctx.currentTime);
      osc.connect(subGain);
      subGain.connect(g);
      osc.start(ctx.currentTime);
      this.tanpuraNodes.push(osc);
    });
  }

  private stopTanpuraDrone() {
    if (this.ctx && this.tanpuraGain) {
      try {
        this.tanpuraGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      } catch {
        // Ignore teardown
      }
    }
    const list = [...this.tanpuraNodes];
    this.tanpuraNodes = [];
    window.setTimeout(() => {
      list.forEach((n) => {
        try {
          n.stop();
          n.disconnect();
        } catch {
          // Ignore
        }
      });
    }, 180);
  }

  private scheduler = () => {
    if (!this.isPlaying || !this.ctx) return;
    const lookahead = 0.12;
    const stepDur = 60 / this.bpm / 2;

    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      this.scheduleStep(this.currentStep, this.nextNoteTime, stepDur);
      this.nextNoteTime += stepDur;
      this.currentStep = (this.currentStep + 1) % 64;
    }
    this.timerId = window.setTimeout(this.scheduler, 25);
  };

  private scheduleStep(step: number, time: number, stepDur: number) {
    if (!this.ctx || !this.masterGain) return;

    const beatIndex = Math.floor((step % 16) / 2);
    const isOnBeat = step % 2 === 0;

    if (isOnBeat) {
      this.telemetry.beatIndex = beatIndex;
      this.telemetry.activeSyllable = SOLLUKATTU_BEATS[beatIndex]?.syllable ?? 'THAI';

      // Tattukazhi wood strike on every beat
      this.playTattukazhiBlock(time, beatIndex === 0 ? 0.52 : 0.34);

      // Bronze Nattuvangam cymbal ring on Sam (0), beat 2, beat 4, beat 6
      if (beatIndex % 2 === 0) {
        this.playNattuvangamCymbal(time, beatIndex === 0 ? 0.24 : 0.16);
        this.telemetry.cymbalEnergy = beatIndex === 0 ? 1 : 0.72;
      }

      // Bare-foot Adavu floor stomp + Ghungroo ankle-bell impact
      if (beatIndex === 0 || beatIndex === 2 || beatIndex === 4 || beatIndex === 6 || beatIndex === 7) {
        this.playAdavuFloorStomp(time, beatIndex === 0 ? 0.72 : 0.48);
        this.telemetry.stompEnergy = beatIndex === 0 ? 1 : 0.78;
      }
    } else if (this.speed === 'druta' || step % 4 === 3) {
      // Double-time ghungroo heel strike in Druta / off-beat fills
      this.playGhungrooJingle(time, 0.18);
      this.telemetry.stompEnergy = Math.max(this.telemetry.stompEnergy, 0.45);
    }

    const vNote = STEP_VIOLIN_MAP.get(step);
    if (vNote) {
      const freq = RAGA_HZ[vNote.swara] ?? SA;
      const slideFreq = vNote.slideFrom ? RAGA_HZ[vNote.slideFrom] : undefined;
      this.playCarnaticViolin(time, freq, vNote.steps * stepDur, slideFreq);
      this.telemetry.violinEnergy = 0.95;
    }
  }

  private playNattuvangamCymbal(time: number, level: number) {
    if (!this.ctx || !this.masterGain) return;
    const partials = [1480, 2365, 3890];
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.42);
    gain.connect(this.masterGain);

    partials.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, time);
      const sub = this.ctx.createGain();
      sub.gain.setValueAtTime(idx === 0 ? 0.55 : idx === 1 ? 0.3 : 0.15, time);
      osc.connect(sub);
      sub.connect(gain);
      osc.start(time);
      osc.stop(time + 0.45);
    });
  }

  private playTattukazhiBlock(time: number, level: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(840, time);
    osc.frequency.exponentialRampToValueAtTime(340, time + 0.032);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.065);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.075);
  }

  private playAdavuFloorStomp(time: number, level: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, time);
    osc.frequency.exponentialRampToValueAtTime(46, time + 0.11);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.24);

    this.playGhungrooJingle(time, level * 0.34);
  }

  private playGhungrooJingle(time: number, level: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(5900, time);
    bp.Q.setValueAtTime(2.4, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    src.start(time);
    src.stop(time + 0.12);
  }

  private playCarnaticViolin(time: number, freq: number, dur: number, slideFrom?: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const vib = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    if (slideFrom) {
      osc.frequency.setValueAtTime(slideFrom, time);
      osc.frequency.exponentialRampToValueAtTime(freq, time + Math.min(0.14, dur * 0.35));
    } else {
      osc.frequency.setValueAtTime(freq, time);
    }

    vib.frequency.setValueAtTime(5.6, time);
    vibGain.gain.setValueAtTime(3.8, time);
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150, time);
    filter.Q.setValueAtTime(1.1, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.16, time + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur * 1.1);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    vib.start(time);
    osc.stop(time + dur * 1.15);
    vib.stop(time + dur * 1.15);
  }
}
