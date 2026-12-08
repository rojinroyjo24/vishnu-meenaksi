/**
 * Lightweight Web Audio synthesizer that plays a gentle, warm romantic
 * pentatonic wedding melody (inspired by Mohanam raga) with soft pad harmonies.
 * Starts synchronously inside a user click gesture so it works on mobile & desktop.
 */
class WeddingMelodyPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private step = 0;
  private playing = false;

  // Mohanam-inspired pentatonic frequencies (C4, D4, E4, G4, A4, C5, D5, E5)
  private readonly melody = [
    523.25, // C5
    659.25, // E5
    587.33, // D5
    440.0,  // A4
    392.0,  // G4
    440.0,  // A4
    523.25, // C5
    392.0,  // G4
    329.63, // E4
    392.0,  // G4
    440.0,  // A4
    523.25, // C5
    587.33, // D5
    523.25, // C5
    440.0,  // A4
    392.0,  // G4
  ];

  // Warm drone/pad chords cycling every 4 notes
  private readonly pads = [
    [130.81, 196.0, 261.63], // C3, G3, C4
    [110.0, 164.81, 220.0],  // A2, E3, A3
    [98.0, 146.83, 196.0],   // G2, D3, G3
    [130.81, 196.0, 261.63], // C3, G3, C4
  ];

  start() {
    if (this.playing) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.masterGain?.gain.cancelScheduledValues(now);
    this.masterGain?.gain.setTargetAtTime(0.32, now, 0.4);

    this.playing = true;
    this.scheduleNext();
    this.timerId = window.setInterval(() => this.scheduleNext(), 950);
  }

  pause() {
    if (!this.playing) return;
    this.playing = false;

    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
    }
  }

  toggle(): boolean {
    if (this.playing) {
      this.pause();
    } else {
      this.start();
    }
    return this.playing;
  }

  isPlaying(): boolean {
    return this.playing;
  }

  private scheduleNext() {
    if (!this.ctx || !this.masterGain || !this.playing) return;

    const now = this.ctx.currentTime;
    const noteFreq = this.melody[this.step % this.melody.length];
    this.playBellNote(noteFreq, now, 1.4, 0.22);

    // Gentle octave shimmer on every 2nd beat
    if (this.step % 2 === 0) {
      this.playBellNote(noteFreq * 0.5, now, 1.8, 0.1);
    }

    // Warm pad swell every 4 steps
    if (this.step % 4 === 0) {
      const padIndex = Math.floor(this.step / 4) % this.pads.length;
      for (const freq of this.pads[padIndex]) {
        this.playPadNote(freq, now, 3.8, 0.055);
      }
    }

    this.step += 1;
  }

  private playBellNote(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ) {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private playPadNote(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ) {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 1.0);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }
}

export const weddingMelody = new WeddingMelodyPlayer();
