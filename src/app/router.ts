/**
 * Minimal hash router. Hash routes work on GitHub Pages without any server
 * configuration, and the fragment is never sent to the server (privacy).
 *
 *   #/            home
 *   #/test        the swipe test
 *   #/result      own result (in memory only)
 *   #/p/<code>    a shared profile
 *   #/team[/<code>.<code>…]  team map
 *   #/about       method, limits & privacy
 */
export type Route =
  | { name: 'home' }
  | { name: 'test' }
  | { name: 'result' }
  | { name: 'profile'; code: string }
  | { name: 'team'; codes: string[] }
  | { name: 'about' };

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#\/?/, '');
  const [head, ...rest] = path.split('/');
  switch (head) {
    case 'test':
      return { name: 'test' };
    case 'result':
      return { name: 'result' };
    case 'p':
      return rest[0] ? { name: 'profile', code: rest[0] } : { name: 'home' };
    case 'team':
      return { name: 'team', codes: rest[0] ? rest[0].split('.').filter(Boolean) : [] };
    case 'about':
      return { name: 'about' };
    default:
      return { name: 'home' };
  }
}

export function go(hash: string): void {
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = hash;
}

/** Base URL of the app (works for any GitHub Pages sub-path), without query and hash. */
export function appUrl(): string {
  return location.origin + location.pathname;
}

export function profileUrl(code: string): string {
  return `${appUrl()}#/p/${code}`;
}

export function teamUrl(codes: string[]): string {
  return `${appUrl()}#/team/${codes.join('.')}`;
}
