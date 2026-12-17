/**
 * Compact, URL-safe encoding of a result, e.g. for "#/p/<code>".
 *
 * Privacy: the code only ever travels in the URL *fragment* (after "#"), which
 * browsers never send to the web server. It contains the four final scores, the
 * answer context and an optional nickname – no individual answers.
 *
 * Binary layout (version 1), then base64url without padding:
 *   [version=1][D][I][S][C][context][nameLength][…name as UTF-8…][checksum]
 */
import { CONTEXTS, DIMS, type Context, type Scores } from './types';

export const SHARE_VERSION = 1;
export const MAX_NAME_LENGTH = 24;

export interface SharedProfile {
  scores: Scores;
  context: Context;
  name: string;
}

function checksum(bytes: ArrayLike<number>, len: number): number {
  let h = 0x2f;
  for (let i = 0; i < len; i++) h = (Math.imul(h ^ bytes[i]!, 31) + 7) & 0xff;
  return h;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(code: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(code)) return null;
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((code.length + 3) % 4);
  try {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

/** Trims and limits a nickname to MAX_NAME_LENGTH characters (code points, not bytes). */
export function sanitizeName(name: string): string {
  return Array.from(name.replace(/[\u0000-\u001f\u007f]/g, '').trim()).slice(0, MAX_NAME_LENGTH).join('');
}

export function encodeProfile(profile: SharedProfile): string {
  const nameBytes = new TextEncoder().encode(sanitizeName(profile.name));
  const bytes = new Uint8Array(7 + nameBytes.length + 1);
  bytes[0] = SHARE_VERSION;
  DIMS.forEach((d, i) => {
    bytes[1 + i] = Math.max(0, Math.min(100, Math.round(profile.scores[d])));
  });
  bytes[5] = Math.max(0, CONTEXTS.indexOf(profile.context));
  bytes[6] = nameBytes.length;
  bytes.set(nameBytes, 7);
  bytes[bytes.length - 1] = checksum(bytes, bytes.length - 1);
  return toBase64Url(bytes);
}

/** Returns null for anything that is not a valid, untampered version-1 code. */
export function decodeProfile(code: string): SharedProfile | null {
  const bytes = fromBase64Url(code.trim());
  if (!bytes || bytes.length < 8 || bytes[0] !== SHARE_VERSION) return null;
  const nameLen = bytes[6]!;
  if (bytes.length !== 7 + nameLen + 1) return null;
  if (checksum(bytes, bytes.length - 1) !== bytes[bytes.length - 1]) return null;

  const scores = { D: 0, I: 0, S: 0, C: 0 } as Scores;
  for (let i = 0; i < 4; i++) {
    const v = bytes[1 + i]!;
    if (v > 100) return null;
    scores[DIMS[i]!] = v;
  }
  const context = CONTEXTS[bytes[5]!];
  if (!context) return null;
  let name = '';
  try {
    name = sanitizeName(new TextDecoder('utf-8', { fatal: true }).decode(bytes.slice(7, 7 + nameLen)));
  } catch {
    return null;
  }
  return { scores, context, name };
}

/**
 * Extracts profile codes from free text: full links ("…#/p/<code>"), team links
 * ("…#/team/<code>.<code>") or bare codes, separated by whitespace/commas/newlines.
 */
export function extractCodes(text: string): string[] {
  const codes: string[] = [];
  for (const token of text.split(/[\s,;]+/)) {
    if (!token) continue;
    const m = token.match(/#\/(?:p|team)\/([A-Za-z0-9_.-]+)/);
    const raw = m ? m[1]! : token;
    for (const part of raw.split('.')) {
      if (decodeProfile(part)) codes.push(part);
    }
  }
  return codes;
}
