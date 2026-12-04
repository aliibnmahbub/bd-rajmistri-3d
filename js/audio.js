if (typeof THREE === 'undefined') {
  alert('Three.js failed to load! Check your internet connection.');
}

const AudioSys = {
  ctx: null,
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },
  play(freq, dur, type = 'sine', vol = 0.14, slide = null) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (slide) {
      osc.frequency.exponentialRampToValueAtTime(slide, this.ctx.currentTime + dur);
    }
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + dur);
  },
  hammer() { this.play(190, 0.09, 'square', 0.18, 80); },
  wood() { this.play(260, 0.08, 'triangle', 0.16, 150); },
  saw() { this.play(140, 0.14, 'sawtooth', 0.1, 210); },
  pour() { this.play(120, 0.18, 'sine', 0.14, 70); },
  pump() { this.play(320, 0.12, 'triangle', 0.12, 520); },
  splash() { this.play(220, 0.22, 'sine', 0.14, 110); },
  kick() { this.play(150, 0.1, 'triangle', 0.2, 60); },
  bell() {
    this.play(1450, 0.1, 'sine', 0.14);
    setTimeout(() => this.play(1450, 0.14, 'sine', 0.14), 120);
  },
  horn() {
    this.play(360, 0.16, 'sawtooth', 0.12);
    setTimeout(() => this.play(290, 0.22, 'sawtooth', 0.12), 200);
  },
  cash() {
    this.play(720, 0.1, 'sine', 0.13);
    setTimeout(() => this.play(1040, 0.16, 'sine', 0.13), 80);
  }
};