import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/**
 * Staff-only auth for /admin (see docs/DECISIONS.md, "Admin auth"). No third-party provider:
 *  - Staff accounts live in ADMIN_USERS as `name:salt.hash` pairs, comma-separated (scrypt, N=2^15).
 *    Generate an entry with `npm run admin:hash-password`.
 *  - A session is a stateless, HMAC-SHA256-signed cookie (ADMIN_SESSION_SECRET), valid for 12 hours.
 *    Each token carries a fingerprint of the user's password hash, so changing or removing a
 *    user's entry signs them out everywhere; rotating the secret signs everyone out.
 * This file is framework-free (tested by scripts/verify-admin.ts); cookies live in session.ts.
 */

const SCRYPT = { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 } as const;
const KEYLEN = 32;
export const SESSION_TTL_S = 12 * 60 * 60;
const NAME_RE = /^[a-z0-9][a-z0-9._-]{0,31}$/;

const b64u = (b: Buffer) => b.toString('base64url');

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  return `${b64u(salt)}.${b64u(scryptSync(password, salt, KEYLEN, SCRYPT))}`;
}

/** Always does the full scrypt work, so timing doesn't reveal whether a username exists. */
export function verifyPassword(password: string, stored: string | undefined): boolean {
  const [saltS, hashS] = (stored ?? DUMMY).split('.');
  const salt = Buffer.from(saltS ?? '', 'base64url');
  const want = Buffer.from(hashS ?? '', 'base64url');
  const got = scryptSync(password, salt.length ? salt : Buffer.alloc(16), KEYLEN, SCRYPT);
  return stored !== undefined && want.length === KEYLEN && timingSafeEqual(got, want);
}
const DUMMY = `${b64u(Buffer.alloc(16))}.${b64u(Buffer.alloc(KEYLEN))}`;

export type StaffDirectory = Map<string, string>;

/** Parse ADMIN_USERS. Malformed entries are skipped (and reported by name only). */
export function parseUsers(raw: string | undefined): { users: StaffDirectory; invalid: string[] } {
  const users: StaffDirectory = new Map();
  const invalid: string[] = [];
  for (const entry of (raw ?? '').split(',').map((s) => s.trim()).filter(Boolean)) {
    const i = entry.indexOf(':');
    const name = entry.slice(0, i).trim().toLowerCase();
    const hash = entry.slice(i + 1).trim();
    if (i < 1 || !NAME_RE.test(name) || !/^[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}$/.test(hash)) {
      invalid.push(i > 0 ? name : '(unnamed)');
      continue;
    }
    users.set(name, hash);
  }
  return { users, invalid };
}

export const normaliseName = (s: string) => s.trim().toLowerCase();

const fingerprint = (hash: string) => b64u(createHash('sha256').update(hash).digest()).slice(0, 16);
const sign = (secret: string, payload: string) => b64u(createHmac('sha256', secret).update(payload).digest());

export interface SessionClaims {
  u: string;
  exp: number;
  v: string;
}

export function createSessionToken(secret: string, user: string, hash: string, now = Date.now()): string {
  const claims: SessionClaims = { u: user, exp: Math.floor(now / 1000) + SESSION_TTL_S, v: fingerprint(hash) };
  const payload = b64u(Buffer.from(JSON.stringify(claims)));
  return `${payload}.${sign(secret, payload)}`;
}

/** The staff username if the token is genuine, unexpired and the user's password is unchanged. */
export function verifySessionToken(secret: string, users: StaffDirectory, token: string | undefined, now = Date.now()): string | null {
  if (!token) return null;
  const [payload, mac, extra] = token.split('.');
  if (!payload || !mac || extra !== undefined) return null;
  const want = Buffer.from(sign(secret, payload));
  const got = Buffer.from(mac);
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  let claims: SessionClaims;
  try {
    claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as SessionClaims;
  } catch {
    return null;
  }
  if (typeof claims.u !== 'string' || typeof claims.exp !== 'number' || claims.exp * 1000 <= now) return null;
  const hash = users.get(claims.u);
  if (!hash || claims.v !== fingerprint(hash)) return null;
  return claims.u;
}

export const MIN_SECRET_LENGTH = 32;
