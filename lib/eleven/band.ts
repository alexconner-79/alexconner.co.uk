import { Synth } from '@/lib/synth';

const hz = (note: number) => 110 * 2 ** (note / 12);

/** The riff, over two bars: step, note, length in seconds. */
export const riff = [[0, 0, 0.3], [3, 0, 0.15], [4, 3, 0.3], [7, 0, 0.15], [8, 5, 0.4], [11, 3, 0.2], [13, -2, 0.3], [16, 0, 0.3], [19, 0, 0.15], [20, 3, 0.3], [23, 6, 0.15], [24, 5, 0.3], [27, 3, 0.15], [28, 0, 0.55]];

const VOLUME = 0.5;

/** The Lab's synth with a guitar amp, an explosion and its own clock. Only loaded when the dial goes to 11. */
export class Band extends Synth {
  muted = false;
  private amp: WaveShaperNode | null = null;
  private clock: ReturnType<typeof setInterval> | undefined;
  private heard: [due: number, step: number][] = [];
  private show: (step: number) => void = () => {};

  override wake(bpm: number, opened?: AudioContext | null) {
    super.wake(bpm, opened);
    if (!this.ctx || this.amp) return;
    const curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 512 - 1) * 9));
    const amp = (this.amp = this.ctx.createWaveShaper());
    amp.curve = curve;
    const cab = this.ctx.createBiquadFilter();
    cab.type = 'lowpass';
    cab.frequency.value = 3200;
    const level = this.ctx.createGain();
    level.gain.value = 0.2;
    amp.connect(cab).connect(level).connect(this.out);
    this.mute(this.muted);
  }

  mute(muted: boolean) {
    this.muted = muted;
    this.volume(muted ? 0 : VOLUME, 0.02);
  }

  /** Back to full after a fade. */
  ready() { this.volume(this.muted ? 0 : VOLUME, 0.01); }

  private volume(to: number, over: number) {
    if (!this.ctx) return;
    this.out.gain.cancelScheduledValues(this.ctx.currentTime);
    this.out.gain.setTargetAtTime(to, this.ctx.currentTime, over);
  }

  /** Sixteenth notes. `book` schedules the sound, a little ahead. `show` runs as each step is heard, from tick(). */
  start(bpm: number, book: (step: number, time: number) => void, show: (step: number) => void) {
    this.halt();
    this.setSpeed(bpm);
    this.show = show;
    let next = 0;
    let due = this.time + 0.06;
    this.clock = setInterval(() => {
      const time = this.time;
      if (Math.abs(due - time) > 1) {
        due = time + 0.05;
        this.heard = [];
      }
      while (due < time + 0.1) {
        if (this.awake) book(next, due);
        this.heard.push([due, next]);
        due += 15 / bpm;
        next += 1;
      }
    }, 25);
  }

  /** Call once a frame, so the picture lands with the sound. */
  tick() {
    while (this.clock && this.heard.length && this.heard[0][0] <= this.time) this.show(this.heard.shift()![1]);
  }

  halt() {
    clearInterval(this.clock);
    this.clock = undefined;
    this.heard = [];
  }

  /** Stops the beat and lets the last notes ring out. */
  fadeOut(over = 0.25) {
    this.halt();
    this.volume(0, over);
  }

  override close() {
    this.halt();
    super.close();
    this.amp = null;
  }

  hat(time: number, volume: number) { if (this.ctx) this.noise(time, 0.05, this.fade(time, 0.3 * volume, 0.05), 'highpass', 8500); }

  bell(time: number, note: number, volume: number) {
    if (!this.ctx) return;
    this.tone('sine', hz(note), time, 0.5, this.fade(time, 0.13 * volume, 0.5));
    this.tone('sine', hz(note), time, 0.4, this.fade(time, 0.06 * volume, 0.4, this.echo));
  }

  chord(time: number, note: number, length: number, volume = 1) {
    if (!this.ctx || !this.amp) return;
    const out = this.fade(time, 0.5 * volume, length, this.amp);
    for (const [n, detune] of [[note - 12, 0.997], [note - 5, 1.003], [note, 1.005]]) this.tone('sawtooth', hz(n) * detune, time, length, out);
  }

  /** Feedback, climbing until something gives. */
  riser(length: number) {
    if (!this.awake || !this.ctx || !this.amp) return;
    const time = this.time;
    const swell = (peak: number, to: AudioNode) => {
      const gain = this.ctx!.createGain();
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.exponentialRampToValueAtTime(peak, time + length);
      gain.gain.linearRampToValueAtTime(0, time + length + 0.04);
      gain.connect(to);
      return gain;
    };
    const feedback = swell(0.32, this.amp);
    this.tone('sawtooth', 70, time, length, feedback, 880);
    this.tone('sawtooth', 71, time, length, feedback, 893);
    this.noise(time, length, swell(0.3, this.out), 'bandpass', 300, 1.5, 6000);
  }

  boom() {
    if (!this.awake) return;
    const time = this.time;
    this.tone('sine', 120, time, 1.6, this.fade(time, 1.3, 1.6), 26, 0.7);
    this.noise(time, 1.2, this.fade(time, 0.8, 1.2), 'lowpass', 5000, 0.5, 120);
    this.chord(time, 0, 1.8, 1.1);
  }

  thud() {
    if (!this.awake) return;
    this.play('check', this.time, 0, 1);
    this.noise(this.time, 0.4, this.fade(this.time, 0.5, 0.4), 'lowpass', 3000, 0.5, 200);
  }

  /** The dial being turned back down. */
  sigh() { if (this.awake) this.tone('sawtooth', 420, this.time, 0.5, this.fade(this.time, 0.12, 0.5), 40); }

  whoosh() { if (this.awake) this.noise(this.time, 0.9, this.fade(this.time, 0.35, 0.9), 'bandpass', 200, 1.2, 4000); }

  /** A light switch, then a room holding its breath. */
  lightsOut() {
    if (!this.awake) return;
    const time = this.time;
    this.tone('square', 90, time, 0.05, this.fade(time, 0.4, 0.05), 40);
    this.noise(time + 0.8, 3, this.fade(time + 0.8, 0.04, 3), 'bandpass', 500, 1);
  }

  /** Eleven hundred ghosts cheering. */
  cheer(length = 1.8) {
    if (!this.awake || !this.ctx) return;
    const time = this.time;
    for (const [frequency, q, level] of [[900, 0.8, 0.5], [1700, 1.4, 0.3], [2900, 2, 0.12]]) {
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(level, time + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0006, time + length);
      gain.connect(this.out);
      this.noise(time, length, gain, 'bandpass', frequency, q);
    }
  }

  blip(note: number) { if (this.awake) this.tone('square', hz(note), this.time, 0.07, this.fade(this.time, 0.05, 0.09)); }
}
