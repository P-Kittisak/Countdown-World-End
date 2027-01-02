/** Older iPads know only the prefixed names. iPhones have neither: there a page cannot fill the screen by itself. */
type Doc = Document & { webkitFullscreenElement?: Element | null; webkitFullscreenEnabled?: boolean; webkitExitFullscreen?: () => void };
type Root = HTMLElement & { webkitRequestFullscreen?: () => void };
type Keys = Navigator & { keyboard?: { lock?: (keys: string[]) => Promise<void>; unlock?: () => void } };
const doc = document as Doc;
const CHANGES = ['fullscreenchange', 'webkitfullscreenchange'];

export const canFill = (): boolean => !!(doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled);
export const isFull = (): boolean => !!(doc.fullscreenElement ?? doc.webkitFullscreenElement);
export const isIPhone = (): boolean => /iPhone|iPod/.test(navigator.userAgent);
/** Opened from an icon on the home screen, where no browser bars cover the game anyway. */
export const installed = (): boolean => !isFull() && ((navigator as { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone)').matches);

/** Needs a tap or a key. Where the browser allows it, Escape then opens the pause menu instead of leaving the full screen; holding it still leaves. */
export async function fill(on = !isFull()): Promise<void> {
  const root = document.documentElement as Root;
  const { keyboard } = navigator as Keys;
  try {
    if (!on) {
      keyboard?.unlock?.();
      if (doc.exitFullscreen) await doc.exitFullscreen(); else doc.webkitExitFullscreen?.();
      return;
    }
    if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' }); else root.webkitRequestFullscreen?.();
    await keyboard?.lock?.(['Escape']);
  } catch { /* refused: the window stays as it is */ }
}

/** Also called when the player leaves with Escape or F11. Returns how to stop listening. */
export function onFill(act: () => void): () => void {
  CHANGES.forEach((n) => document.addEventListener(n, act));
  return () => CHANGES.forEach((n) => document.removeEventListener(n, act));
}
