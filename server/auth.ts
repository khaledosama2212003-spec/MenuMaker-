import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { dbGetAdminCredential, dbSetAdminCredential } from './db.js';

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

async function getSigningSecret(): Promise<string> {
  const envSecret = (process.env.SESSION_SECRET || '').trim();
  if (envSecret) return envSecret;

  try {
    const existing = await dbGetAdminCredential('session_signing_secret');
    if (existing && existing.length >= 32) {
      return existing;
    }
    const generated = crypto.randomBytes(32).toString('hex');
    await dbSetAdminCredential('session_signing_secret', generated);
    return generated;
  } catch {
    return EPHEMERAL_FALLBACK_SECRET;
  }
}

export function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || process.env.OWNER_PASSWORD || '').trim();
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function timingSafeCompareText(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function createAdminSessionToken(): Promise<{
  token: string;
  expiresAt: number;
}> {
  const secret = await getSigningSecret();
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: expiresAt,
      nonce: crypto.randomBytes(8).toString('hex'),
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

export async function verifyAdminSessionToken(token: string): Promise<boolean> {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  try {
    const secret = await getSigningSecret();
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('base64url');
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return false;
    }
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    if (decoded.role !== 'admin') return false;
    if (!decoded.exp || decoded.exp < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

export async function getAdminAuthStatus(bearerToken?: string): Promise<{
  configured: boolean;
  envPasswordSet: boolean;
  authenticated: boolean;
}> {
  const envPw = getEnvAdminPassword();
  const storedHash = await dbGetAdminCredential('admin_password_hash');
  const configured = Boolean(envPw || storedHash);
  const authenticated = bearerToken
    ? await verifyAdminSessionToken(bearerToken)
    : false;
  return {
    configured,
    envPasswordSet: Boolean(envPw),
    authenticated,
  };
}

export async function authenticateAdminPassword(
  password: string
): Promise<{ ok: boolean; token?: string; expiresAt?: number; error?: string }> {
  const trimmed = password.trim();
  if (!trimmed) return { ok: false, error: 'Password is required' };

  const envPw = getEnvAdminPassword();
  if (envPw) {
    if (!timingSafeCompareText(trimmed, envPw)) {
      return { ok: false, error: 'Invalid password' };
    }
    const session = await createAdminSessionToken();
    return { ok: true, ...session };
  }

  const storedHash = await dbGetAdminCredential('admin_password_hash');
  if (!storedHash) {
    return { ok: false, error: 'Admin password not initialized yet' };
  }
  if (!verifyPasswordHash(trimmed, storedHash)) {
    return { ok: false, error: 'Invalid password' };
  }
  const session = await createAdminSessionToken();
  return { ok: true, ...session };
}

export async function setupInitialAdminPassword(
  password: string
): Promise<{ ok: boolean; token?: string; expiresAt?: number; error?: string }> {
  const trimmed = password.trim();
  if (trimmed.length < 4) {
    return { ok: false, error: 'Password must be at least 4 characters' };
  }
  const envPw = getEnvAdminPassword();
  if (envPw) {
    return {
      ok: false,
      error: 'Admin password is already managed by server environment configuration',
    };
  }
  const existing = await dbGetAdminCredential('admin_password_hash');
  if (existing) {
    return { ok: false, error: 'Admin password has already been claimed' };
  }

  await dbSetAdminCredential('admin_password_hash', hashPassword(trimmed));
  const session = await createAdminSessionToken();
  return { ok: true, ...session };
}

export async function updateAdminPassword(
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  const trimmed = newPassword.trim();
  if (trimmed.length < 4) {
    return { ok: false, error: 'Password must be at least 4 characters' };
  }
  if (getEnvAdminPassword()) {
    return {
      ok: false,
      error: 'Update ADMIN_PASSWORD in Vercel Environment Variables',
    };
  }
  await dbSetAdminCredential('admin_password_hash', hashPassword(trimmed));
  return { ok: true };
}

export async function requireAdminAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim() || '';
  const valid = await verifyAdminSessionToken(token);
  if (!valid) {
    res.status(401).json({ error: 'Unauthorized: admin access required' });
    return;
  }
  next();
}
