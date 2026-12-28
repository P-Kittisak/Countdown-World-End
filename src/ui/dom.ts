type Child = Node | string | null | undefined | false;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K, props: Partial<Omit<HTMLElementTagNameMap[K], 'style'>> & { data?: Record<string, string>; vars?: Record<string, string | number>; attrs?: Record<string, string> } = {}, ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  const { data, vars, attrs, ...rest } = props;
  Object.assign(el, rest);
  if (data) Object.assign(el.dataset, data);
  for (const [k, v] of Object.entries(vars ?? {})) el.style.setProperty(k, String(v));
  for (const [k, v] of Object.entries(attrs ?? {})) el.setAttribute(k, v);
  el.append(...children.filter((c): c is Node | string => !!c));
  return el;
}

/** A piece of SVG written as text. Only ever fed with markup from this source code. */
export function svg(markup: string, className = ''): SVGSVGElement {
  const box = document.createElement('div');
  box.innerHTML = markup;
  const el = box.firstElementChild as SVGSVGElement;
  if (className) el.setAttribute('class', className);
  el.setAttribute('aria-hidden', 'true');
  return el;
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Settles once nobody has tapped or pressed anything for a moment, so taps meant for the last line cannot answer the next question. */
export const quiet = (ms = 450) => new Promise<void>((done) => {
  let timer = 0;
  const again = () => { clearTimeout(timer); timer = window.setTimeout(finish, ms); };
  const finish = () => { removeEventListener('pointerdown', again, true); removeEventListener('keydown', again, true); done(); };
  addEventListener('pointerdown', again, true);
  addEventListener('keydown', again, true);
  again();
});
/** A full address: a relative one inside a CSS variable would be read from the style sheet's folder, not from the page's. */
export const art = (name: string) => new URL(`${import.meta.env.BASE_URL}art/${name}.webp`, document.baseURI).href;

const ICONS = {
  key: '<circle cx="8" cy="15.5" r="4.2"/><path d="m11 12.5 8-8M15.5 8l3 3M18 5.5l2.2 2.2"/>',
  cable: '<path d="M3 5.5h4M5 3.5v4M5 7.5v3.2a3.3 3.3 0 0 0 6.6 0V9a3.4 3.4 0 0 1 6.8 0v5.5M16.4 14.5h4l-.5 5h-3z"/>',
  battery: '<rect x="3" y="8" width="18" height="11" rx="1.5"/><path d="M6.5 8V5.5h3V8M14.5 8V5.5h3V8M6.5 13.5h3M14.5 13.5h3M16 12v3"/>',
  note: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h5"/>',
  hint: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.8.7 1.1 1.4 1.1 2.2h5c0-.8.3-1.5 1.1-2.2A6 6 0 0 0 12 3z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  left: '<path d="m14.5 5-7 7 7 7"/>',
  right: '<path d="m9.5 5 7 7-7 7"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  radio: '<path d="M5 9v6h3.5L13 19V5L8.5 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  again: '<path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
} as const;
export type Icon = keyof typeof ICONS;

export const icon = (name: string) =>
  svg(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name as Icon] ?? ''}</svg>`, 'icon');

/** Five petals: the jasmine the asteroid was named after, and the only star that never moves. */
const PETAL = 'M0-1.3C3.3-3.3 5.1-7.9 0-12.6-5.1-7.9-3.3-3.3 0-1.3z';
export const JASMINE = `<g>${[0, 72, 144, 216, 288].map((a) => `<path d="${PETAL}" transform="rotate(${a})"/>`).join('')}</g>`;
export const jasmine = (className = 'jasmine') => svg(`<svg viewBox="-13 -13 26 26" fill="currentColor">${JASMINE}</svg>`, className);

/** The star itself, for any sky. size is the width of its core in pixels. */
export const mali = (at: [number, number], size: number) =>
  h('i', { className: 'mali', vars: { left: `${at[0]}%`, top: `${at[1]}%`, '--core': `${size}px` } });

/** How bright Mali looks with this many seconds left. */
export const maliSize = (tMinus: number) => 7 + 9 * (1 - Math.min(1, tMinus / 3600)) ** 2;
