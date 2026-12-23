import type { ProjectId } from '@/content/lab';

/** Notes are semitones above a low A. */
const hz = (note: number) => 110 * 2 ** (note / 12);

/** Call this straight from a tap, click or key press. iPhones won't start sound any later than that. */
export function openAudio() {
  if (typeof AudioContext === 'undefined') return null;
  // Without this, an iPhone in silent mode mutes it.
  const { audioSession } = navigator as Navigator & { audioSession?: { type: string } };
  if (audioSession) audioSession.type = 'playback';
  const ctx = new AudioContext();
  void ctx.resume();
  return ctx;
}

/** Makes the Lab's six sounds from scratch, so there are no audio files to load. */
export class Synth {
  protected ctx: AudioContext | null = null;
  protected out!: GainNode;
  protected echo!: GainNode;
  private delay!: DelayNode;
  protected hiss!: AudioBuffer;

  /** Browsers only allow sound after a click or key press, so call this from one, or pass in audio that was opened by one. */
  wake(bpm: number, opened?: AudioContext | null) {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const ctx = (this.ctx = opened ?? openAudio());
    if (!ctx) return;
    const squash = ctx.createDynamicsCompressor();
    this.out = ctx.createGain();
    this.out.gain.value = 0.6;
    this.out.connect(squash).connect(ctx.destination);

    this.echo = ctx.createGain();
    this.delay = ctx.createDelay(2);
    const again = ctx.createGain();
    again.gain.value = 0.38;
    const soften = ctx.createBiquadFilter();
    soften.type = 'lowpass';
    soften.frequency.value = 2600;
    this.echo.connect(this.delay).connect(soften).connect(again).connect(this.delay);
    soften.connect(this.out);
    this.setSpeed(bpm);

    this.hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  get awake() {
    return this.ctx?.state === 'running';
  }

  /** The audio clock, in seconds. Falls back to the page's, so the beat still shows if sound isn't available. */
  get time() {
    return this.ctx && this.awake ? this.ctx.currentTime : performance.now() / 1000;
  }

  /** Keeps the echo in time with the beat. */
  setSpeed(bpm: number) {
    if (this.ctx) this.delay.delayTime.value = 45 / bpm;
  }

  close() {
    void this.ctx?.close();
    this.ctx = null;
  }

  play(id: ProjectId, time: number, step: number, volume: number) {
    if (!this.ctx) return;
    this[id](time, step, volume);
  }

  /** A volume that jumps up and dies away. */
  protected fade(time: number, peak: number, length: number, to: AudioNode = this.out) {
    const gain = this.ctx!.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0006, time + length);
    gain.connect(to);
    return gain;
  }

  protected tone(shape: OscillatorType, from: number, time: number, length: number, out: AudioNode, to?: number, slide = length) {
    const osc = this.ctx!.createOscillator();
    osc.type = shape;
    osc.frequency.setValueAtTime(from, time);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, time + slide);
    osc.connect(out);
    osc.start(time);
    osc.stop(time + length + 0.03);
  }

  protected noise(time: number, length: number, out: AudioNode, type: BiquadFilterType, frequency: number, q = 0.7, to = frequency) {
    const source = this.ctx!.createBufferSource();
    const filter = this.ctx!.createBiquadFilter();
    source.buffer = this.hiss;
    filter.type = type;
    filter.frequency.setValueAtTime(frequency, time);
    if (to !== frequency) filter.frequency.exponentialRampToValueAtTime(to, time + length);
    filter.Q.value = q;
    source.connect(filter).connect(out);
    source.loop = true;
    source.start(time, Math.random() * 0.5);
    source.stop(time + length + 0.03);
  }

  /** Glassy bell, with a hi-hat. */
  private xtal(time: number, step: number, volume: number) {
    const pitch = hz([36, 43, 39, 48][(step >> 1) % 4]);
    this.tone('sine', pitch, time, 0.5, this.fade(time, 0.13 * volume, 0.5));
    this.tone('sine', pitch * 2.76, time, 0.2, this.fade(time, 0.04 * volume, 0.2));
    this.tone('sine', pitch, time, 0.4, this.fade(time, 0.06 * volume, 0.4, this.echo));
    this.noise(time, 0.05, this.fade(time, 0.3 * volume, 0.05), 'highpass', 8500);
  }

  /** Snare. */
  private resolver(time: number, _step: number, volume: number) {
    this.noise(time, 0.2, this.fade(time, 0.7 * volume, 0.2), 'bandpass', 1900, 0.55);
    this.tone('triangle', 235, time, 0.11, this.fade(time, 0.5 * volume, 0.11), 150);
  }

  /** Picking up a coin. */
  private claudio(time: number, step: number, volume: number) {
    const note = [24, 27, 31, 34, 36][step % 5];
    for (const out of [this.fade(time, 0.1 * volume, 0.14), this.fade(time, 0.06 * volume, 0.14, this.echo)]) {
      this.tone('square', hz(note), time, 0.06, out);
      this.tone('square', hz(note + 7), time + 0.06, 0.08, out);
    }
  }

  /** A voice saying "wah". */
  private ill(time: number, step: number, volume: number) {
    for (const [frequency, q, level] of [[720, 9, 0.9], [1240, 11, 0.5], [2600, 12, 0.25]]) {
      const mouth = this.ctx!.createBiquadFilter();
      mouth.type = 'bandpass';
      mouth.Q.value = q;
      mouth.frequency.setValueAtTime(frequency * 0.55, time);
      mouth.frequency.exponentialRampToValueAtTime(frequency, time + 0.07);
      mouth.connect(this.fade(time, level * volume, 0.24));
      this.tone('sawtooth', hz(step > 8 ? 3 : 0), time, 0.24, mouth);
    }
  }

  /** Kick drum. */
  private check(time: number, _step: number, volume: number) {
    this.tone('sine', 165, time, 0.36, this.fade(time, 1.1 * volume, 0.36), 43, 0.1);
    this.noise(time, 0.02, this.fade(time, 0.25 * volume, 0.02), 'highpass', 3000);
  }

  /** Bass, sliding up to its note. */
  private plains(time: number, step: number, volume: number) {
    const note = [0, 0, 3, -2][(step >> 2) & 3];
    const filter = this.ctx!.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, time);
    filter.frequency.exponentialRampToValueAtTime(180, time + 0.3);
    filter.connect(this.fade(time, 0.6 * volume, 0.42));
    this.tone('sawtooth', hz(note - 19), time, 0.42, filter, hz(note - 12), 0.1);
    this.tone('sine', hz(note - 12), time, 0.42, this.fade(time, 0.4 * volume, 0.42));
  }
}
