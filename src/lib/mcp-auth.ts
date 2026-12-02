import crypto from 'crypto';
import type { NextRequest } from 'next/server';

const FALLBACK_SPARK_SECRET = 'piyasa_spark_cron_secret_2026';

export interface McpAuthResult {
  authorized: boolean;
  mode: 'env' | 'fallback';
  error?: string;
}

function timingSafeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function extractCandidateToken(req: NextRequest): string | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  const apiKeyHeader = req.headers.get('x-api-key');
  if (apiKeyHeader && apiKeyHeader.trim()) {
    return apiKeyHeader.trim();
  }

  return null;
}

/**
 * Verifies Authorization: Bearer <token> or x-api-key header for /mcp endpoints.
 * Strictly enforces env secrets (MCP_AUTH_SECRET, MCP_API_KEY, CRON_SECRET) when configured,
 * and falls back to the Spark automation secret only when no env secret is set.
 */
export function verifyMcpAuth(req: NextRequest): McpAuthResult {
  const envSecrets = [
    process.env.MCP_AUTH_SECRET,
    process.env.MCP_API_KEY,
    process.env.CRON_SECRET,
  ]
    .map((s) => (s || '').trim())
    .filter(Boolean);

  const mode: 'env' | 'fallback' = envSecrets.length > 0 ? 'env' : 'fallback';
  const validSecrets = envSecrets.length > 0 ? envSecrets : [FALLBACK_SPARK_SECRET];

  const candidate = extractCandidateToken(req);
  if (!candidate) {
    return {
      authorized: false,
      mode,
      error: 'Unauthorized: Missing Authorization Bearer token or x-api-key header.',
    };
  }

  const isMatch = validSecrets.some((secret) => timingSafeCompare(candidate, secret));
  if (!isMatch) {
    return {
      authorized: false,
      mode,
      error: 'Unauthorized: Invalid MCP API token.',
    };
  }

  return { authorized: true, mode };
}
