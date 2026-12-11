import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

const DEFAULT_STAFF_EMAILS = [
  'garvgkamblae@gmail.com',
  'geethakamblae@gmail.com',
  'vleenajain79@gmail.com',
];

interface CachedCerts {
  certs: Record<string, string>;
  expiresAt: number;
}

let certCache: CachedCerts | null = null;
let cachedProjectId: string | null = null;

export interface VerifiedStaffResult {
  ok: true;
  uid: string;
  email: string;
}

export interface StaffAuthFailure {
  ok: false;
  status: 401 | 403 | 500;
  error: string;
}

function getFirebaseProjectId(): string | null {
  if (process.env.FIREBASE_PROJECT_ID?.trim()) {
    return process.env.FIREBASE_PROJECT_ID.trim();
  }
  if (cachedProjectId) return cachedProjectId;

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    path.resolve(__dirname, '../../firebase-applet-config.json'),
  ];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const parsed = JSON.parse(fs.readFileSync(candidate, 'utf8')) as {
          projectId?: string;
        };
        if (parsed.projectId) {
          cachedProjectId = parsed.projectId;
          return cachedProjectId;
        }
      }
    } catch {
      // Try next candidate path
    }
  }
  return null;
}

function getAllowedStaffEmails(): Set<string> {
  const allowed = new Set(DEFAULT_STAFF_EMAILS.map((e) => e.toLowerCase()));
  const extra = process.env.AUTHORIZED_STAFF_EMAILS;
  if (extra) {
    for (const entry of extra.split(',')) {
      const cleaned = entry.trim().toLowerCase();
      if (cleaned) allowed.add(cleaned);
    }
  }
  return allowed;
}

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (certCache && certCache.expiresAt > now) {
    return certCache.certs;
  }

  const response = await fetch(FIREBASE_CERTS_URL);
  if (!response.ok) {
    throw new Error('Unable to load Firebase signing certificates.');
  }

  const cacheControl = response.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  const certs = (await response.json()) as Record<string, string>;

  certCache = {
    certs,
    expiresAt: now + Math.max(60, maxAgeSec) * 1000,
  };
  return certs;
}

function decodeBase64UrlJson<T>(segment: string): T | null {
  try {
    const json = Buffer.from(segment, 'base64url').toString('utf8');
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === 'object' ? (parsed as T) : null;
  } catch {
    return null;
  }
}

export function extractBearerToken(
  headers: Record<string, string | string[] | undefined> | undefined
): string | null {
  if (!headers) return null;
  const raw = headers.authorization ?? headers.Authorization;
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || typeof value !== 'string') return null;
  const match = value.match(/^Bearer\s+([A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+)$/);
  return match ? match[1] : null;
}

export async function verifyStaffRequest(
  headers: Record<string, string | string[] | undefined> | undefined
): Promise<VerifiedStaffResult | StaffAuthFailure> {
  const token = extractBearerToken(headers);
  if (!token) {
    return {
      ok: false,
      status: 401,
      error: 'Staff sign-in is required to use this tool.',
    };
  }

  const projectId = getFirebaseProjectId();
  if (!projectId) {
    return {
      ok: false,
      status: 500,
      error: 'Authentication configuration is unavailable on the server.',
    };
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return { ok: false, status: 401, error: 'Invalid authentication token.' };
  }

  const [headerSeg, payloadSeg, sigSeg] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerSeg);
  const payload = decodeBase64UrlJson<{
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    auth_time?: number;
    email?: string;
    email_verified?: boolean;
  }>(payloadSeg);

  if (!header || !payload || header.alg !== 'RS256' || typeof header.kid !== 'string') {
    return { ok: false, status: 401, error: 'Invalid authentication token.' };
  }

  try {
    const certs = await getFirebasePublicCerts();
    const certPem = certs[header.kid];
    if (!certPem) {
      return { ok: false, status: 401, error: 'Unrecognized token signing key.' };
    }

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerSeg}.${payloadSeg}`);
    verifier.end();

    const signature = Buffer.from(sigSeg, 'base64url');
    const validSig = verifier.verify(certPem, signature);
    if (!validSig) {
      return { ok: false, status: 401, error: 'Invalid token signature.' };
    }
  } catch (err) {
    console.error('Staff token verification error:', err);
    return { ok: false, status: 401, error: 'Could not verify staff sign-in.' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;

  if (
    payload.aud !== projectId ||
    payload.iss !== expectedIssuer ||
    typeof payload.sub !== 'string' ||
    payload.sub.length === 0 ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec ||
    typeof payload.iat !== 'number' ||
    payload.iat > nowSec + 300 ||
    (typeof payload.auth_time === 'number' && payload.auth_time > nowSec + 300)
  ) {
    return { ok: false, status: 401, error: 'Your staff session has expired. Please sign in again.' };
  }

  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (!payload.email_verified || !email || !getAllowedStaffEmails().has(email)) {
    return {
      ok: false,
      status: 403,
      error: 'This tool is restricted to authorized Guru Krupa staff.',
    };
  }

  return {
    ok: true,
    uid: payload.sub,
    email,
  };
}
