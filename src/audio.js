export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.noteIndex = 0;
    this.started = false;

    // Pentatonic alpine winter melody (Hz)
    this.melody = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0];
  }

  unlock() {
    if (this.started) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    this.started = true;
    this.startMusic();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration, type = "sine", volume = 0.08, slideTo = null) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  startMusic() {
    if (this.musicTimer) return;
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const freq = this.melody[this.noteIndex % this.melody.length];
      this.playTone(freq, 0.75, "triangle", 0.025);
      this.noteIndex += 1;
    }, 650);
  }

  playMatch() {
    this.playTone(523.25, 0.16, "sine", 0.08);
    setTimeout(() => this.playTone(659.25, 0.22, "sine", 0.08), 80);
  }

  playShield() {
    this.playTone(340, 0.25, "sine", 0.07, 780);
  }

  playHit() {
    this.playTone(150, 0.22, "sawtooth", 0.09, 65);
  }

  playGem() {
    this.playTone(784, 0.14, "triangle", 0.07, 1046);
  }
}
