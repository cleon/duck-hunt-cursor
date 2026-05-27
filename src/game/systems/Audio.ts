export class Audio {
  private ctx: AudioContext | null = null;

  unlock(): void {
    void this.ensure();
  }

  private ensure(): AudioContext {
    if (!this.ctx) this.ctx = new AudioContext();
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private beep(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
  ): void {
    try {
      const ctx = this.ensure();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = volume;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const t = ctx.currentTime;
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.start(t);
      osc.stop(t + duration);
    } catch {
      /* audio optional */
    }
  }

  gunshot(): void {
    this.beep(180, 0.06, 'square', 0.12);
    this.beep(90, 0.08, 'square', 0.04);
  }

  hit(): void {
    this.beep(520, 0.05);
    this.beep(780, 0.08);
  }

  miss(): void {
    this.beep(120, 0.15, 'sawtooth', 0.06);
  }

  laugh(): void {
    for (let i = 0; i < 4; i++) {
      setTimeout(() => this.beep(200 + i * 40, 0.08, 'triangle', 0.07), i * 90);
    }
  }

  bark(): void {
    this.beep(280, 0.06, 'square', 0.1);
    this.beep(220, 0.1, 'square', 0.08);
  }

  roundStart(): void {
    this.beep(440, 0.08);
    this.beep(660, 0.12);
  }

  gameOver(): void {
    this.beep(330, 0.2);
    this.beep(220, 0.35);
    this.beep(110, 0.5);
  }

  clayBreak(): void {
    this.beep(600, 0.04);
    this.beep(400, 0.06);
  }

  bonus(): void {
    this.beep(880, 0.1);
    this.beep(1100, 0.15);
  }
}
