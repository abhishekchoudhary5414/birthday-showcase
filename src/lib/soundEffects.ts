"use client";

// Web Audio API Synthesizer for rich royal sounds without external audio assets
class SoundSynth {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // Play magical fairy chime
  playMagicSparkle() {
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]; // C5, E5, G5, C6, E6, G6
      notes.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.05);

        gain.gain.setValueAtTime(0.08, now + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.45);
      });
    } catch {
      // Audio fallback silent
    }
  }

  // Play royal fanfare or victory chime
  playFanfare() {
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const chords = [
        { freqs: [440, 554.37, 659.25], start: 0, dur: 0.2 }, // A4 major
        { freqs: [440, 554.37, 659.25], start: 0.22, dur: 0.15 },
        { freqs: [440, 554.37, 659.25], start: 0.4, dur: 0.2 },
        { freqs: [587.33, 739.99, 880], start: 0.65, dur: 0.6 }, // D5 major
      ];

      chords.forEach((chord) => {
        chord.freqs.forEach((freq) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + chord.start);

          gain.gain.setValueAtTime(0.07, now + chord.start);
          gain.gain.exponentialRampToValueAtTime(0.001, now + chord.start + chord.dur);

          osc.connect(gain);
          gain.connect(this.ctx.destination);

          osc.start(now + chord.start);
          osc.stop(now + chord.start + chord.dur + 0.05);
        });
      });
    } catch {
      // Audio fallback silent
    }
  }

  // Play candle blowout sound / gentle wind whoosh
  playCandleBlow() {
    try {
      this.init();
      if (!this.ctx) return;
      const bufferSize = this.ctx.sampleRate * 0.5;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(400, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.5);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start();
      noise.stop(this.ctx.currentTime + 0.5);
    } catch {
      // Audio fallback silent
    }
  }

  // Background Royal Waltz Synthesizer Generator
  private waltzTimer: number | null = null;
  private isWaltzPlaying = false;

  startRoyalWaltz(volume = 0.5, onTrackChange?: (title: string) => void) {
    this.init();
    if (!this.ctx || this.isWaltzPlaying) return;
    this.isWaltzPlaying = true;
    if (onTrackChange) onTrackChange("Royal Waltz of the Lavender Kingdom");

    const scale = [
      261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, // C4 - B4
      523.25, 587.33, 659.25, 698.46, 783.99, 880.00 // C5 - A5
    ];

    // Elegant classical waltz chord progression pattern (I - vi - IV - V)
    const melodyPattern = [
      [7, 9, 11], [11, 9, 7], [8, 10, 12], [10, 8, 7],
      [5, 7, 9], [7, 5, 4], [6, 8, 10], [9, 7, 5]
    ];
    let step = 0;

    const playWaltzStep = () => {
      if (!this.isWaltzPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      const chordIndex = step % melodyPattern.length;
      const noteIndices = melodyPattern[chordIndex];

      // Bass note on beat 1
      const bassFreq = scale[noteIndices[0] % 7] / 2;
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = "sine";
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassGain.gain.setValueAtTime(0.08 * volume, now);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      bassOsc.connect(bassGain);
      bassGain.connect(this.ctx.destination);
      bassOsc.start(now);
      bassOsc.stop(now + 0.65);

      // Chime notes on beats 1, 2, 3
      noteIndices.forEach((idx, i) => {
        if (!this.ctx) return;
        const noteTime = now + (i * 0.28);
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(scale[idx], noteTime);
        gain.gain.setValueAtTime(0.05 * volume, noteTime);
        gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(noteTime);
        osc.stop(noteTime + 0.4);
      });

      step++;
      this.waltzTimer = window.setTimeout(playWaltzStep, 950);
    };

    playWaltzStep();
  }

  stopRoyalWaltz() {
    this.isWaltzPlaying = false;
    if (this.waltzTimer) {
      clearTimeout(this.waltzTimer);
      this.waltzTimer = null;
    }
  }

  getIsWaltzPlaying() {
    return this.isWaltzPlaying;
  }
}

export const soundEffects = new SoundSynth();
