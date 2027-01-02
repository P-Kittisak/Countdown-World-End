import { settings } from '../engine/settings';
import { startAmbience } from './ambience';
import { startHeld, type Held, type HeldSound } from './held';
import { startMusic } from './music';
import { SFX, type Sfx } from './sfx';
import { VOICES } from './voices';

type Bus = 'music' | 'ambience' | 'sfx';
const BUSES = ['music', 'ambience', 'sfx'] as const;
/** Evens out the three groups, measured from rendered samples (tests/e2e/sound.spec.ts). */
export const TRIM: Record<Bus, number> = { music: 3.4, ambience: 2.6, sfx: 2 };
const AHEAD = 0.9;
const loud = (b: Bus) => (settings.mute ? 0 : settings[b] * TRIM[b]);

interface Player { schedule(until: number): void; stop?(): void }
interface Layer { name: string; gain: GainNode; player: Player }

class Sound {
  private ctx: AudioContext | null = null;
  private buses: Record<Bus, GainNode> | null = null;
  private layers: { music?: Layer; ambience?: Layer } = {};
  /** What should be playing. Remembered while sound is still locked. */
  private want = { music: '', ambience: '' };
  private heat = 0;
  private chapter = 1;
  private motor: { stop(): void } | null = null;
  private starter: { stop(): void } | null = null;
  private held = new Map<Held, HeldSound>();

  /**
   * Browsers only allow sound after a tap, and phones may refuse the first kind of tap or stop the sound during a call.
   * So every tap calls this: it starts the sound once and wakes it again whenever it fell asleep.
   */
  async unlock(): Promise<void> {
    if (this.ctx) {
      if (this.ctx.state !== 'running' && !document.hidden) await this.ctx.resume().catch(() => {});
      return;
    }
    if (typeof AudioContext === 'undefined') return; // the game goes on in silence
    const ctx = new AudioContext();
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -9;
    limit.ratio.value = 8;
    limit.connect(ctx.destination);
    const bus = (b: Bus) => { const g = ctx.createGain(); g.gain.value = loud(b); g.connect(limit); return g; };
    this.ctx = ctx;
    this.buses = { music: bus('music'), ambience: bus('ambience'), sfx: bus('sfx') };
    setInterval(() => {
      if (ctx.state === 'running') Object.values(this.layers).forEach((l) => l.player.schedule(ctx.currentTime + AHEAD));
    }, 200);
    document.addEventListener('visibilitychange', () => void (document.hidden ? ctx.suspend() : ctx.resume()));
    await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 300))]);
    this.music(this.want.music);
    this.scene(this.want.ambience);
  }

  /** Brings the volumes in line with the current settings. */
  refresh(): void {
    if (!this.ctx) return;
    for (const b of BUSES) this.buses![b].gain.setTargetAtTime(loud(b), this.ctx.currentTime, 0.03);
  }

  play(name: Sfx): void {
    if (this.ctx?.state === 'running') SFX[name](this.ctx, this.buses!.sfx, this.ctx.currentTime + 0.005);
  }

  /** Empty name: silence. */
  music(name: string): void { this.want.music = name; this.swap('music', name, (c, o) => startMusic(c, o, name, () => this.heat, VOICES[this.chapter - 1])); }
  /** Each chapter plays the same music on its own instrument. */
  voice(chapter: number): void {
    if (chapter === this.chapter) return;
    this.chapter = chapter;
    // The piece that plays now would go on with the old one.
    this.fade('music');
    this.want.music = '';
  }
  scene(name: string): void { this.want.ambience = name; this.swap('ambience', name, (c, o) => startAmbience(c, o, name)); }

  /** 0 at the start of a stage, 1 when the time is gone. */
  tension(t: number): void { this.heat = t; }

  /** The starter motor turning while the key is held. */
  crank(on: boolean): void {
    this.starter?.stop();
    this.starter = null;
    if (on) this.starter = this.drone([[82, 'sawtooth', 0.1], [123, 'square', 0.03]], 7.5, 0.75, 900);
  }

  /** The pickup idling, until it is turned off. */
  engine(on: boolean): void {
    if (on === !!this.motor) return;
    this.motor?.stop();
    this.motor = on ? this.drone([[43, 'sawtooth', 0.075], [86.5, 'triangle', 0.05]], 11, 0.4, 260) : null;
  }

  /** A lasting sound at this loudness, 0 to 1. At 0 it ends. */
  hold(name: Held, level: number): void {
    const ctx = this.ctx;
    if (ctx?.state !== 'running') return;
    let it = this.held.get(name);
    if (!it) {
      if (!level) return;
      this.held.set(name, (it = startHeld(ctx, this.buses!.sfx, name)));
    }
    // Called on every frame; only a change that can be heard is worth a new entry in the sound's timeline.
    if (level && Math.abs(level - it.level) < 0.025) return;
    it.level = level;
    it.gain.gain.setTargetAtTime(level, ctx.currentTime, 0.07);
    if (level) return;
    this.held.delete(name);
    const { stop } = it;
    setTimeout(stop, 700);
  }

  /** Ends everything that would otherwise go on by itself when a screen is left. */
  quiet(): void {
    this.engine(false);
    this.crank(false);
    for (const name of [...this.held.keys()]) this.hold(name, 0);
  }

  private drone(parts: [number, OscillatorType, number][], shake: number, depth: number, cut: number): { stop(): void } | null {
    const ctx = this.ctx;
    if (ctx?.state !== 'running') return null;
    const out = ctx.createGain();
    const low = ctx.createBiquadFilter();
    const wobble = ctx.createOscillator();
    const amount = ctx.createGain();
    low.type = 'lowpass';
    low.frequency.value = cut;
    out.gain.setValueAtTime(0.0001, ctx.currentTime);
    out.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.08);
    wobble.frequency.value = shake;
    amount.gain.value = depth;
    wobble.connect(amount).connect(out.gain);
    low.connect(out).connect(this.buses!.sfx);
    const oscs = parts.map(([freq, type, gain]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.value = gain;
      o.connect(g).connect(low);
      o.start();
      return o;
    });
    wobble.start();
    return {
      stop: () => {
        amount.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
        out.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
        [...oscs, wobble].forEach((o) => o.stop(ctx.currentTime + 0.9));
      },
    };
  }

  private swap(kind: 'music' | 'ambience', name: string, start: (c: AudioContext, o: AudioNode) => Player): void {
    if (!this.ctx || (this.layers[kind]?.name ?? '') === name) return;
    this.fade(kind);
    if (!name) return;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(1, this.ctx.currentTime + (kind === 'music' ? 0.6 : 1.2));
    gain.connect(this.buses![kind]);
    const player = start(this.ctx, gain);
    player.schedule(this.ctx.currentTime + AHEAD);
    this.layers[kind] = { name, gain, player };
  }

  private fade(kind: 'music' | 'ambience'): void {
    const old = this.layers[kind];
    if (!old || !this.ctx) return;
    delete this.layers[kind];
    old.gain.gain.cancelScheduledValues(this.ctx.currentTime);
    old.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
    setTimeout(() => { old.player.stop?.(); old.gain.disconnect(); }, 2000);
  }
}

export const sound = new Sound();
