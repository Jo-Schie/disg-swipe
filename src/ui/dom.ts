/** Tiny DOM helpers – no framework needed for an app of this size. */

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapes text for safe use inside HTML templates. ALWAYS use it for user- or URL-provided text. */
export function esc(value: string | number): string {
  return String(value).replace(/[&<>"']/g, (c) => ESC[c]!);
}

export function qs<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Element not found: ${selector}`);
  return el;
}

export const reducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Coarse pointer ≈ phone/tablet: prefer the native share sheet there. */
export const isTouchDevice = (): boolean => matchMedia('(pointer: coarse)').matches;

export function vibrate(ms = 8): void {
  // Haptics only make sense on touch devices, and browsers block them before the first tap.
  const activated = navigator.userActivation?.hasBeenActive ?? true;
  if (!reducedMotion() && isTouchDevice() && activated && 'vibrate' in navigator) {
    try {
      navigator.vibrate(ms);
    } catch {
      /* not allowed – ignore */
    }
  }
}

let toastTimer: number | undefined;

/** Small, accessible status message at the bottom of the screen. */
export function toast(message: string, ms = 2400): void {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el!.classList.remove('is-visible'), ms);
}

/** Wraps the last word of a title in a highlight span (works for all languages). */
export function highlightLastWord(text: string): string {
  const i = text.lastIndexOf(' ');
  if (i < 0) return `<span class="hl">${esc(text)}</span>`;
  return `${esc(text.slice(0, i))} <span class="hl">${esc(text.slice(i + 1))}</span>`;
}

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
