/** Small sound-making tools. Everything in the game is synthesised; there are no audio files. */
export type Ctx = BaseAudioContext;

export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
export const rand = (min: number, max: number) => min + Math.random() * (max - min);

const noises = new WeakMap<Ctx, AudioBuffer>();
function noiseBuffer(ctx: Ctx): AudioBuffer {
  let buf = noises.get(ctx);
  if (!buf) {
    buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noises.set(ctx, buf);
  }
  return buf;
}

export interface Tone { freq: number; to?: number; type?: OscillatorType; gain: number; attack?: number; length: number }

export function tone(ctx: Ctx, out: AudioNode, at: number, t: Tone): void {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = t.type ?? 'sine';
  osc.frequency.setValueAtTime(t.freq, at);
  // A gain starts wide open. If the source begins one sample before the envelope, that sample is a click.
  amp.gain.value = 0;
  if (t.to) osc.frequency.exponentialRampToValueAtTime(t.to, at + t.length);
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.linearRampToValueAtTime(t.gain, at + (t.attack ?? 0.005));
  amp.gain.exponentialRampToValueAtTime(0.0001, at + t.length);
  osc.connect(amp).connect(out);
  osc.start(at);
  osc.stop(at + t.length + 0.02);
}

export interface Puff { freq: number; to?: number; q?: number; filter?: BiquadFilterType; gain: number; attack?: number; length: number }

export function puff(ctx: Ctx, out: AudioNode, at: number, p: Puff): void {
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  src.buffer = noiseBuffer(ctx);
  src.loop = true;
  filter.type = p.filter ?? 'bandpass';
  filter.Q.value = p.q ?? 1;
  amp.gain.value = 0;
  filter.frequency.value = p.freq;
  filter.frequency.setValueAtTime(p.freq, at);
  if (p.to) filter.frequency.exponentialRampToValueAtTime(p.to, at + p.length);
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.linearRampToValueAtTime(p.gain, at + (p.attack ?? 0.004));
  amp.gain.exponentialRampToValueAtTime(0.0001, at + p.length);
  src.connect(filter).connect(amp).connect(out);
  src.start(at, rand(0, 3));
  src.stop(at + p.length + 0.02);
}

export interface Bed { freq: number; q?: number; filter?: BiquadFilterType; gain: number; swell?: { every: number; depth: number } }

/** A continuous layer of filtered noise, such as water, wind or a fan. Returns a stop function. */
export function bed(ctx: Ctx, out: AudioNode, b: Bed): () => void {
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  src.buffer = noiseBuffer(ctx);
  src.loop = true;
  filter.type = b.filter ?? 'lowpass';
  filter.frequency.value = b.freq;
  filter.Q.value = b.q ?? 0.5;
  amp.gain.value = b.gain;
  src.connect(filter).connect(amp).connect(out);
  src.start(0, rand(0, 3));
  const nodes: AudioScheduledSourceNode[] = [src];
  if (b.swell) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 1 / b.swell.every;
    depth.gain.value = b.gain * b.swell.depth;
    lfo.connect(depth).connect(amp.gain);
    lfo.start();
    nodes.push(lfo);
  }
  return () => nodes.forEach((n) => n.stop());
}

const strings = new WeakMap<Ctx, Map<string, AudioBuffer>>();

/**
 * A struck metal string, the voice of the khim: a hammered dulcimer that shares its name with the first heroine.
 * Noise circles in a loop as long as one wave and loses a little brightness on every pass (Karplus-Strong).
 * Two strings per note, tuned a hair apart, give the instrument its shimmer.
 */
function khimBuffer(ctx: Ctx, midi: number, seconds: number): AudioBuffer {
  let kept = strings.get(ctx);
  if (!kept) strings.set(ctx, (kept = new Map()));
  const key = `${midi}:${seconds}`;
  let buf = kept.get(key);
  if (buf) return buf;
  const rate = ctx.sampleRate;
  buf = ctx.createBuffer(1, Math.ceil(rate * seconds), rate);
  const out = buf.getChannelData(0);
  for (const detune of [-1.6, 1.6]) {
    const period = rate / (hz(midi) * 2 ** (detune / 1200)) - 0.5;
    const n = Math.floor(period);
    const frac = period - n;
    const loop = new Float32Array(n + 1);
    let soft = 0;
    // The bamboo hammer is light and hard: mostly bright noise, a little rounded.
    for (let i = 0; i <= n; i++) { soft += ((Math.random() * 2 - 1) - soft) * 0.62; loop[i] = soft; }
    const mean = loop.reduce((a, b) => a + b, 0) / loop.length;
    const loss = 0.9992 ** (440 / hz(midi)) * 0.9985;
    let pos = 0;
    let before = 0;
    for (let i = 0; i < out.length; i++) {
      const a = loop[pos]!;
      const b = loop[(pos + 1) % (n + 1)]!;
      // a is n + 1 samples old and b is n, so this lands exactly one wave back.
      const now = b + (a - b) * frac;
      loop[pos] = ((now + before) / 2) * loss;
      before = now;
      out[i]! += (now - mean) * 0.5;
      pos = (pos + 1) % (n + 1);
    }
  }
  const fade = Math.floor(rate * 0.06);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i]! *= i / fade;
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  for (let i = 0; i < out.length; i++) out[i]! /= peak || 1;
  kept.set(key, buf);
  return buf;
}

export function khim(ctx: Ctx, out: AudioNode, at: number, midi: number, gain: number, seconds = 2.2): void {
  const src = ctx.createBufferSource();
  const amp = ctx.createGain();
  src.buffer = khimBuffer(ctx, midi, seconds);
  amp.gain.value = gain;
  src.connect(amp).connect(out);
  src.start(at);
}
