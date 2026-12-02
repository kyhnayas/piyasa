import crypto from 'crypto';
import type { NextRequest } from 'next/server';

const FALLBACK_SPARK_SECRET = 'piyasa_spark_cron_secret_2026';

export interface McpAuthResult {
  authorized: boolean;
  mode: 'env' | 'fallback';
  authType?: 'direct' | 'oauth';
  error?: string;
}

export interface OAuthCodePayload {
  clientId: string;
  redirectUri: string;
  codeChallenge?: string;
  codeChallengeMethod?: string;
  scope?: string;
  exp: number;
}

function getSecretConfig(): { secrets: string[]; primary: string; mode: 'env' | 'fallback' } {
  const envSecrets = [
    process.env.MCP_AUTH_SECRET,
    process.env.MCP_API_KEY,
    process.env.CRON_SECRET,
  ]
    .map((s) => (s || '').trim())
    .filter(Boolean);

  if (envSecrets.length > 0) {
    return { secrets: envSecrets, primary: envSecrets[0], mode: 'env' };
  }
  return {
    secrets: [FALLBACK_SPARK_SECRET],
    primary: FALLBACK_SPARK_SECRET,
    mode: 'fallback',
  };
}

function timingSafeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signPayload(prefix: string, payloadObj: Record<string, any>, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${prefix}:${encoded}`)
    .digest('base64url');
  return `${prefix}${encoded}.${sig}`;
}

function verifySignedPayload<T>(
  token: string,
  prefix: string,
  secrets: string[]
): T | null {
  if (!token || !token.startsWith(prefix)) return null;
  const rest = token.slice(prefix.length);
  const dotIdx = rest.indexOf('.');
  if (dotIdx <= 0) return null;

  const encoded = rest.slice(0, dotIdx);
  const sig = rest.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const validSig = secrets.some((sec) => {
    const expected = crypto
      .createHmac('sha256', sec)
      .update(`${prefix}:${encoded}`)
      .digest('base64url');
    return timingSafeCompare(sig, expected);
  });

  if (!validSig) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as T & {
      exp?: number;
    };
    if (parsed.exp && Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function verifyMcpClientSecret(secret: string): boolean {
  const candidate = (secret || '').trim();
  if (!candidate) return false;
  const { secrets } = getSecretConfig();
  return secrets.some((s) => timingSafeCompare(candidate, s));
}

export function createOAuthCode(payload: Omit<OAuthCodePayload, 'exp'>): string {
  const { primary } = getSecretConfig();
  return signPayload(
    'piyasa_oc_',
    { ...payload, exp: Date.now() + 5 * 60 * 1000 },
    primary
  );
}

export function verifyOAuthCode(code: string): OAuthCodePayload | null {
  const { secrets } = getSecretConfig();
  return verifySignedPayload<OAuthCodePayload>(code, 'piyasa_oc_', secrets);
}

export function createOAuthAccessToken(clientId: string, scope = 'mcp:read mcp:write'): string {
  const { primary } = getSecretConfig();
  return signPayload(
    'piyasa_oa_',
    { clientId, scope, exp: Date.now() + 90 * 24 * 60 * 60 * 1000 },
    primary
  );
}

export function verifyOAuthAccessToken(token: string): { clientId: string; scope?: string } | null {
  const { secrets } = getSecretConfig();
  return verifySignedPayload<{ clientId: string; scope?: string }>(token, 'piyasa_oa_', secrets);
}

export function createOAuthRefreshToken(clientId: string, scope = 'mcp:read mcp:write'): string {
  const { primary } = getSecretConfig();
  return signPayload(
    'piyasa_or_',
    { clientId, scope, exp: Date.now() + 180 * 24 * 60 * 60 * 1000 },
    primary
  );
}

export function verifyOAuthRefreshToken(token: string): { clientId: string; scope?: string } | null {
  const { secrets } = getSecretConfig();
  return verifySignedPayload<{ clientId: string; scope?: string }>(token, 'piyasa_or_', secrets);
}

export function verifyPkceChallenge(
  codeVerifier: string,
  codeChallenge?: string,
  method?: string
): boolean {
  if (!codeChallenge) return true;
  if (!codeVerifier) return false;

  const m = (method || 'plain').toUpperCase();
  if (m === 'S256') {
    const computed = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
    return timingSafeCompare(computed, codeChallenge);
  }
  return timingSafeCompare(codeVerifier, codeChallenge);
}

export function extractCandidateToken(req: NextRequest): string | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  const apiKeyHeader = req.headers.get('x-api-key');
  if (apiKeyHeader && apiKeyHeader.trim()) {
    return apiKeyHeader.trim();
  }

  const queryToken =
    req.nextUrl.searchParams.get('token') || req.nextUrl.searchParams.get('api_key');
  if (queryToken && queryToken.trim()) {
    return queryToken.trim();
  }

  return null;
}

/**
 * Verifies Authorization: Bearer <token>, x-api-key, ?token=<token>,
 * OR signed MCP OAuth 2.0 access token (piyasa_oa_...).
 */
export function verifyMcpAuth(req: NextRequest): McpAuthResult {
  const { secrets, mode } = getSecretConfig();

  const candidate = extractCandidateToken(req);
  if (!candidate) {
    return {
      authorized: false,
      mode,
      error: 'Unauthorized: Missing Authorization Bearer token, x-api-key, or ?token= parameter.',
    };
  }

  // 1. Check direct secret match (header or ?token=)
  if (secrets.some((secret) => timingSafeCompare(candidate, secret))) {
    return { authorized: true, mode, authType: 'direct' };
  }

  // 2. Check signed OAuth 2.0 access token
  if (verifyOAuthAccessToken(candidate)) {
    return { authorized: true, mode, authType: 'oauth' };
  }

  return {
    authorized: false,
    mode,
    error: 'Unauthorized: Invalid MCP API token.',
  };
}
