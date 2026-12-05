import 'server-only';
import { io } from 'next/cache';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { hit } from '@/server/rate-limit';
import {
  MIN_SECRET_LENGTH,
  SESSION_TTL_S,
  createSessionToken,
  normaliseName,
  parseUsers,
  verifyPassword,
  verifySessionToken,
} from './auth';

export const ADMIN_COOKIE = 'bs_admin';
const LOGIN_MAX_ATTEMPTS = 10; // per IP per 10 minutes (shared window in rate-limit.ts)

export type AdminConfig =
  | { ok: true; secret: string; users: ReturnType<typeof parseUsers>['users'] }
  | { ok: false; reason: string };

/** Reads ADMIN_SESSION_SECRET and ADMIN_USERS. Admin stays locked until both are valid. */
export function adminConfig(): AdminConfig {
  const secret = process.env.ADMIN_SESSION_SECRET ?? '';
  const { users, invalid } = parseUsers(process.env.ADMIN_USERS);
  if (invalid.length) console.error('[admin] ignoring malformed ADMIN_USERS entries:', invalid.join(', '));
  if (secret.length < MIN_SECRET_LENGTH) return { ok: false, reason: `ADMIN_SESSION_SECRET must be at least ${MIN_SECRET_LENGTH} characters.` };
  if (!users.size) return { ok: false, reason: 'ADMIN_USERS has no valid staff accounts.' };
  return { ok: true, secret, users };
}

/** The signed-in staff username, or null. */
export async function currentStaff(): Promise<string | null> {
  const cfg = adminConfig();
  if (!cfg.ok) return null;
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  await io(); // the expiry check reads the clock: request time only, never prerendered
  return verifySessionToken(cfg.secret, cfg.users, token, Date.now());
}

/** Every admin page and server action calls this first. The proxy redirect is only a convenience. */
export async function requireStaff(): Promise<string> {
  const staff = await currentStaff();
  if (!staff) redirect('/admin/login');
  return staff;
}

async function clientIp(): Promise<string> {
  const h = await headers();
  const xf = h.get('x-forwarded-for');
  return (xf ? xf.split(',')[0].trim() : h.get('x-real-ip')) || 'local';
}

export type SignInResult = { ok: true } | { ok: false; error: string };

export async function signIn(username: string, password: string): Promise<SignInResult> {
  const cfg = adminConfig();
  if (!cfg.ok) return { ok: false, error: 'Admin sign-in is not configured on this server.' };
  if (!hit('admin-login:' + (await clientIp()), LOGIN_MAX_ATTEMPTS)) {
    return { ok: false, error: 'Too many attempts. Try again in a few minutes.' };
  }
  const name = normaliseName(username);
  const hash = cfg.users.get(name);
  // verifyPassword runs scrypt even for unknown names, so both failures look and time the same.
  if (!verifyPassword(password.slice(0, 256), hash) || !hash) {
    return { ok: false, error: 'That username and password don’t match.' };
  }
  (await cookies()).set(ADMIN_COOKIE, createSessionToken(cfg.secret, name, hash), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/admin',
    maxAge: SESSION_TTL_S,
  });
  return { ok: true };
}

export async function signOut(): Promise<void> {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: '/admin' });
}
