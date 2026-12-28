export type XY = [number, number];

/** Where a finger or the mouse is, in the coordinates of a drawing. */
export function pointIn(root: SVGSVGElement, e: { clientX: number; clientY: number }): XY {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(root.getScreenCTM()!.inverse());
  return [p.x, p.y];
}

/** Draws a puzzle for the shape of its box, and draws it again when the phone is turned. Returns a stop function. */
export function fitted<P extends { box: [number, number] }>(el: HTMLElement, plans: P[], build: (plan: P) => void): () => void {
  let shown: P | undefined;
  /** How much of the box a layout would fill. */
  const fills = ({ box: [w, h] }: P) => Math.min(el.clientWidth / w, el.clientHeight / h) ** 2 * w * h;
  const watch = new ResizeObserver(() => {
    if (!el.clientWidth) return;
    const plan = plans.reduce((best, p) => (fills(p) > fills(best) ? p : best));
    if (plan !== shown) { shown = plan; build(plan); }
  });
  watch.observe(el);
  return () => watch.disconnect();
}

/** Enter and the space bar press things that are drawn instead of being real buttons. */
export function pressable(el: Element, act: () => void): void {
  el.addEventListener('click', act);
  el.addEventListener('keydown', (e) => {
    const { key } = e as KeyboardEvent;
    if (key === 'Enter' || key === ' ') { e.preventDefault(); act(); }
  });
}
