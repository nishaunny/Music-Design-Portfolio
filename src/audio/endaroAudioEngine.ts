import { EndaroAudioTelemetry } from '../types/shades';

// Raag Sri swara frequencies anchored at Sa = D4 (293.66 Hz)
const SA = 293.66;
const SWARA_HZ: Record<string, number> = {
  "P.": SA * 0.75,
  "N.": SA * (8 / 9),
  S: SA,
  R1: SA * (16 / 15),
  G2: SA * (6 / 5),
  M1: SA * (4 / 3),
  P: SA * 1.5,
  D2: SA * (5 / 3),
  N2: SA * (16 / 9),
  "S'": SA * 2,
  "R1'": SA * (32 / 15),
};

interface MelodyNote {
  swara: string;
  durationSteps: number; // in 8th-note half-beats (1 step = 1/2 Adi Taal beat)
  slideFrom?: string;
}

// 64-step (32-beat / 4-avartan) Raag Sri phrase motif inspired by Endaro Mahanubhavulu
const RAAG_SRI_PHRASE: MelodyNote[] = [
  // Avartan 1: "Endaro Mahanubhavulu" ascending motif
  { swara: 'S', durationSteps: 2 },
  { swara: 'R1', durationSteps: 2, slideFrom: 'S' },
  { swara: 'M1', durationSteps: 3, slideFrom: 'R1' },
  { swara: 'P', durationSteps: 1 },
  { swara: 'N2', durationSteps: 2, slideFrom: 'P' },
  { swara: "S'", durationSteps: 4, slideFrom: 'N2' },
  { swara: 'N2', durationSteps: 2 },

  // Avartan 2: "Andariki Vandanamulu" descending cascade
  { swara: "S'", durationSteps: 2 },
  { swara: 'N2', durationSteps: 2 },
  { swara: 'P', durationSteps: 2, slideFrom: 'N2' },
  { swara: 'D2', durationSteps: 1 },
  { swara: 'N2', durationSteps: 1 },
  { swara: 'P', durationSteps: 2 },
  { swara: 'M1', durationSteps: 2, slideFrom: 'P' },
  { swara: 'R1', durationSteps: 2 },
  { swara: 'S', durationSteps: 2, slideFrom: 'G2' },

  // Avartan 3: Meditative Chanduru Varnuni swara weave
  { swara: 'R1', durationSteps: 2, slideFrom: 'S' },
  { swara: 'M1', durationSteps: 2 },
  { swara: 'P', durationSteps: 3 },
  { swara: 'N2', durationSteps: 1 },
  { swara: 'P', durationSteps: 2 },
  { swara: 'M1', durationSteps: 2 },
  { swara: 'G2', durationSteps: 2, slideFrom: 'M1' },
  { swara: 'R1', durationSteps: 2 },

  // Avartan 4: Finale resolution back to Sam
  { swara: "N.", durationSteps: 2 },
  { swara: 'S', durationSteps: 2 },
  { swara: 'R1', durationSteps: 2 },
  { swara: 'M1', durationSteps: 2, slideFrom: 'R1' },
  { swara: 'P', durationSteps: 2 },
  { swara: 'M1', durationSteps: 2 },
  { swara: 'R1', durationSteps: 2 },
  { swara: 'S', durationSteps: 2 },
];

// Build lookup table by step index (0..63)
const STEP_TO_NOTE = new Map<number, MelodyNote>();
{
  let cursor = 0;
  for (const note of RAAG_SRI_PHRASE) {
    STEP_TO_NOTE.set(cursor, note);
    cursor += note.durationSteps;
  }
}

export class EndaroAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private droneNodes: OscillatorNode[] = [];
  private droneGain: GainNode | null = null;

  private isPlaying = false;
  private isMuted = false;
  private bpm = 96; // Adi Taal pulse
  private currentStep = 0;
  private nextNoteTime = 0;
  private timerId: number | null = null;

  private telemetry: EndaroAudioTelemetry = {
    beatIndex: 0,
    mridangamEnergy: 0,
    melodyEnergy: 0,
    swaraLabel: 'Sa',
  };

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.88, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.streamDest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.streamDest);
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

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.88, this.ctx.currentTime, 0.04);
    }
  }

  public getTelemetry(): EndaroAudioTelemetry {
    return this.telemetry;
  }

  public decayEnergy(factor = 0.9) {
    this.telemetry.mridangamEnergy *= factor;
    this.telemetry.melodyEnergy *= factor;
  }

  public start(startFromSec = 0) {
    const ctx = this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    const stepDuration = 60 / this.bpm / 2;
    this.currentStep = Math.floor(startFromSec / stepDuration) % 64;
    this.nextNoteTime = ctx.currentTime + 0.04;
    this.startTamburaDrone(ctx);
    this.scheduler();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.stopTamburaDrone();
  }

  public seekToSecond(sec: number) {
    const stepDuration = 60 / this.bpm / 2;
    this.currentStep = Math.floor(sec / stepDuration) % 64;
    this.telemetry.beatIndex = Math.floor((this.currentStep % 16) / 2);
  }

  private startTamburaDrone(ctx: AudioContext) {
    if (!this.masterGain || this.droneNodes.length > 0) return;

    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.001, ctx.currentTime);
    droneGain.gain.linearRampToValueAtTime(0.095, ctx.currentTime + 0.8);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(920, ctx.currentTime);

    droneGain.connect(filter);
    filter.connect(this.masterGain);
    this.droneGain = droneGain;

    const freqs = [SA * 0.5, SA * 0.75, SA, SA * 1.002];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      const individualGain = ctx.createGain();
      individualGain.gain.setValueAtTime(idx === 0 ? 0.35 : 0.2, ctx.currentTime);
      osc.connect(individualGain);
      individualGain.connect(droneGain);
      osc.start(ctx.currentTime);
      this.droneNodes.push(osc);
    });
  }

  private stopTamburaDrone() {
    if (this.ctx && this.droneGain) {
      try {
        this.droneGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      } catch {
        // Ignore teardown
      }
    }
    const nodes = [...this.droneNodes];
    this.droneNodes = [];
    window.setTimeout(() => {
      nodes.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped
        }
      });
    }, 180);
  }

  private scheduler = () => {
    if (!this.isPlaying || !this.ctx) return;

    const lookahead = 0.12;
    const stepDuration = 60 / this.bpm / 2;

    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      this.scheduleStep(this.currentStep, this.nextNoteTime, stepDuration);
      this.nextNoteTime += stepDuration;
      this.currentStep = (this.currentStep + 1) % 64;
    }

    this.timerId = window.setTimeout(this.scheduler, 25);
  };

  private scheduleStep(step: number, time: number, stepDuration: number) {
    if (!this.ctx || !this.masterGain) return;

    const beatInCycle = Math.floor((step % 16) / 2); // 0..7 Adi Taal
    const isBeatDown = step % 2 === 0;

    if (isBeatDown) {
      this.telemetry.beatIndex = beatInCycle;
      // Adi Taal Mridangam Thom (bass) on Beats 1, 3, 5, 7 (Sam & Drutam)
      if (beatInCycle === 0 || beatInCycle === 2 || beatInCycle === 4 || beatInCycle === 6) {
        this.playMridangamThom(time, beatInCycle === 0 ? 0.55 : 0.36);
        this.telemetry.mridangamEnergy = beatInCycle === 0 ? 1 : 0.72;
      } else {
        this.playMridangamChapu(time, 0.28);
        this.telemetry.mridangamEnergy = 0.5;
      }
    } else if (step % 4 === 3) {
      // Subtle Ghatam syncopation
      this.playMridangamChapu(time, 0.16);
    }

    const note = STEP_TO_NOTE.get(step);
    if (note) {
      const freq = SWARA_HZ[note.swara] ?? SA;
      const slideFreq = note.slideFrom ? SWARA_HZ[note.slideFrom] : undefined;
      this.playVeenaNote(time, freq, note.durationSteps * stepDuration, slideFreq);
      this.telemetry.swaraLabel = note.swara;
      this.telemetry.melodyEnergy = 0.95;
    }
  }

  private playVeenaNote(time: number, freq: number, duration: number, slideFromFreq?: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';

    if (slideFromFreq) {
      osc1.frequency.setValueAtTime(slideFromFreq, time);
      osc1.frequency.exponentialRampToValueAtTime(freq, time + Math.min(0.11, duration * 0.35));
      osc2.frequency.setValueAtTime(slideFromFreq * 2, time);
      osc2.frequency.exponentialRampToValueAtTime(freq * 2, time + Math.min(0.11, duration * 0.35));
    } else {
      osc1.frequency.setValueAtTime(freq, time);
      osc2.frequency.setValueAtTime(freq * 2, time);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, time);
    filter.frequency.exponentialRampToValueAtTime(950, time + duration);

    const harmGain = this.ctx.createGain();
    harmGain.gain.setValueAtTime(0.24, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.28, time + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration * 1.15);

    osc1.connect(filter);
    osc2.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration * 1.2);
    osc2.stop(time + duration * 1.2);
  }

  private playMridangamThom(time: number, level: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(132, time);
    osc.frequency.exponentialRampToValueAtTime(54, time + 0.14);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.3);
  }

  private playMridangamChapu(time: number, level: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, time);
    osc.frequency.exponentialRampToValueAtTime(295, time + 0.05);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.1);
  }
}
