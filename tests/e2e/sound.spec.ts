import { expect, test } from '@playwright/test';

// Renders every sound the game can make, at the volumes a new player gets, and measures it.
test.skip(({ viewport }) => viewport!.width < 800, 'sound is the same on every screen');

const measure = async () => {
  const load = <T>(path: string) => import(/* @vite-ignore */ path) as Promise<T>;
  const { MUSIC, startMusic } = await load<typeof import('../../src/audio/music')>('/src/audio/music.ts');
  const { AMBIENCE, startAmbience } = await load<typeof import('../../src/audio/ambience')>('/src/audio/ambience.ts');
  const { SFX } = await load<typeof import('../../src/audio/sfx')>('/src/audio/sfx.ts');
  const { HELD, startHeld } = await load<typeof import('../../src/audio/held')>('/src/audio/held.ts');
  const { TRIM } = await load<typeof import('../../src/audio/index')>('/src/audio/index.ts');
  const { VOICES } = await load<typeof import('../../src/audio/voices')>('/src/audio/voices.ts');
  const { DEFAULTS } = await load<typeof import('../../src/engine/settings')>('/src/engine/settings.ts');
  const { khim, hz } = await load<typeof import('../../src/audio/synth')>('/src/audio/synth.ts');

  /** Loudness the way broadcasters measure it, and the highest peak. */
  const render = async (seconds: number, bus: 'music' | 'ambience' | 'sfx', play: (c: OfflineAudioContext, o: AudioNode) => void) => {
    const run = async (weigh: boolean) => {
      const ctx = new OfflineAudioContext(1, 44100 * seconds, 44100);
      const out = ctx.createGain();
      out.gain.value = DEFAULTS[bus] * TRIM[bus];
      if (weigh) {
        const shelf = new BiquadFilterNode(ctx, { type: 'highshelf', frequency: 1500, gain: 4 });
        const cut = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 38, Q: 0.5 });
        out.connect(shelf).connect(cut).connect(ctx.destination);
      } else out.connect(ctx.destination);
      play(ctx, out);
      return (await ctx.startRendering()).getChannelData(0);
    };
    const [flat, heard] = await Promise.all([run(false), run(true)]);
    let peak = 0;
    for (const v of flat) peak = Math.max(peak, Math.abs(v));
    const size = 44100 * 0.4;
    const blocks: number[] = [];
    for (let at = 0; at + size <= heard.length; at += size / 4) {
      let sum = 0;
      for (let i = 0; i < size; i++) sum += heard[at + i]! ** 2;
      blocks.push(sum / size);
    }
    const loud = blocks.filter((b) => b > 1e-7);
    const db = (p: number) => Math.round((10 * Math.log10(p) - 0.69) * 10) / 10;
    return { peak: Math.round(20 * Math.log10(peak || 1e-9) * 10) / 10, loudness: loud.length ? db(loud.reduce((a, b) => a + b, 0) / loud.length) : -99, top: loud.length ? db(Math.max(...blocks)) : -99, broken: flat.some((v) => !Number.isFinite(v)) };
  };

  const out: Record<string, Awaited<ReturnType<typeof render>>> = {};
  const jobs: Promise<void>[] = [];
  const add = (name: string, ...args: Parameters<typeof render>) => jobs.push(render(...args).then((r) => { out[name] = r; }));
  for (const name of Object.keys(MUSIC)) for (const heat of name === 'rush' ? [0, 0.5, 1] : [0]) add(`music ${name} ${heat}`, 16, 'music', (c, o) => startMusic(c, o, name, () => heat).schedule(15.5));
  // The other chapters play the same pieces on their own instruments.
  for (const [i, voice] of VOICES.entries()) if (i) for (const name of i === 5 ? ['later', 'choose', 'after', 'finale'] : ['dusk', 'rush', 'still', 'choose', 'after']) add(`music ${name} of chapter ${i + 1}`, 10, 'music', (c, o) => startMusic(c, o, name, () => 0.5, voice).schedule(9.5));
  for (const name of Object.keys(AMBIENCE)) add(`ambience ${name}`, 12, 'ambience', (c, o) => startAmbience(c, o, name).schedule(11.5));
  for (const name of Object.keys(SFX)) add(`sfx ${name}`, 3, 'sfx', (c, o) => SFX[name as keyof typeof SFX](c, o, 0.02));
  for (const name of [...Object.keys(HELD), 'carrier'] as Parameters<typeof startHeld>[2][]) add(`held ${name}`, 4, 'sfx', (c, o) => { startHeld(c, o, name).gain.gain.value = 1; });
  await Promise.all(jobs);

  // The strings must be in tune with everything else, which is played by exact oscillators.
  const pitch: Record<number, number> = {};
  await Promise.all([54, 62, 69, 74, 78, 81, 86].map(async (midi) => {
    const ctx = new OfflineAudioContext(1, 44100 * 1.6, 44100);
    khim(ctx, ctx.destination, 0, midi, 1, 1.6);
    const d = (await ctx.startRendering()).getChannelData(0);
    const want = hz(midi);
    let best = [0, -1];
    for (let cents = -60; cents <= 60; cents += 1) {
      const w = (2 * Math.PI * want * 2 ** (cents / 1200)) / 44100;
      let re = 0;
      let im = 0;
      for (let i = 4410; i < 48510; i++) { const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i - 4410)) / 44100); re += d[i]! * h * Math.cos(w * i); im += d[i]! * h * Math.sin(w * i); }
      const power = re * re + im * im;
      if (power > best[1]!) best = [cents, power];
    }
    pitch[midi] = best[0]!;
  }));
  return { out, pitch };
};

test('every sound is clean, balanced and in tune', async ({ page }) => {
  await page.goto('/');
  // The development server reloads the page once after it rebuilt something.
  const { out, pitch } = await page.evaluate(measure).catch(async (e) => {
    if (!String(e).includes('navigation')) throw e;
    await page.waitForLoadState('networkidle');
    return page.evaluate(measure);
  });
  const list = Object.entries(out).sort();
  if (process.env.LOOK) console.log(list.map(([n, r]) => `${n.padEnd(22)} loudness ${String(r.loudness).padStart(6)}  loudest moment ${String(r.top).padStart(6)}  peak ${String(r.peak).padStart(6)}`).join('\n'), '\ncents off', pitch);
  const wrong: string[] = [];
  for (const [name, r] of list) {
    if (r.broken) wrong.push(`${name} is not a number somewhere`);
    if (r.peak > -3) wrong.push(`${name} peaks at ${r.peak} dB`);
    const [low, high] = name.startsWith('music') ? [-29, -19] : name.startsWith('ambience') ? [-44, -29] : name.startsWith('held') ? [-42, -24] : name.startsWith('sfx type') ? [-54, -40] : [-46, -12];
    const level = name.startsWith('sfx') ? r.top : r.loudness;
    if (level < low! || level > high!) wrong.push(`${name} is at ${level}, outside ${low} to ${high}`);
  }
  for (const [note, cents] of Object.entries(pitch)) if (Math.abs(cents) > 7) wrong.push(`khim note ${note} is ${cents} cents off`);
  expect(wrong).toEqual([]);
});
