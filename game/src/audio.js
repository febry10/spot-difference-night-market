// audio.js — all sounds are WebAudio oscillators made at runtime. No audio files,
// no network, nothing to load. A SoundFX is created on the first user gesture.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  /** Create (or resume) the AudioContext. Call from a user gesture. */
  ensure() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  /** One oscillator note with a quick envelope. */
  tone(freq, dur, type = 'sine', vol = 0.16, when = 0, slideTo = null) {
    if (this.muted || !this.ctx) return;
    try {
      const t0 = this.ctx.currentTime + when;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Audio is decoration; never break the game.
    }
  }

  /** Satisfying two-note chime when a difference is found. */
  found() {
    this.tone(660, 0.12, 'sine', 0.18);
    this.tone(990, 0.22, 'sine', 0.18, 0.09);
    this.tone(1320, 0.18, 'triangle', 0.08, 0.16);
  }

  /** Soft low buzz for a wrong click. */
  wrong() {
    this.tone(160, 0.18, 'sawtooth', 0.07, 0, 110);
  }

  /** Gentle blip for a hint. */
  hint() {
    this.tone(520, 0.1, 'sine', 0.12);
    this.tone(780, 0.14, 'sine', 0.1, 0.08);
  }

  /** UI click. */
  click() {
    this.tone(440, 0.06, 'triangle', 0.1);
  }

  /** Short tick when the timer drops under 30 seconds. */
  tick() {
    this.tone(880, 0.05, 'square', 0.045);
  }

  /** Little arpeggio for level complete / win. */
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.14, i * 0.11));
  }
}
