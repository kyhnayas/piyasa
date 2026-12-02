import { NextRequest, NextResponse } from 'next/server';
import {
  createOAuthAccessToken,
  createOAuthRefreshToken,
  verifyMcpClientSecret,
  verifyOAuthCode,
  verifyOAuthRefreshToken,
  verifyPkceChallenge,
} from '@/lib/mcp-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function tryDecodeFormValue(val: string): string {
  try {
    return decodeURIComponent(val.replace(/\+/g, ' '));
  } catch {
    return val;
  }
}

function oauthError(error: string, description: string, status = 400) {
  return NextResponse.json(
    { error, error_description: description },
    {
      status,
      headers: { ...CORS_HEADERS, 'Cache-Control': 'no-store' },
    }
  );
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';
    const params: Record<string, string> = {};

    if (contentType.includes('application/json')) {
      const json = await req.json().catch(() => ({}));
      for (const [k, v] of Object.entries(json || {})) {
        params[k] = String(v ?? '');
      }
    } else {
      const raw = await req.text();
      const sp = new URLSearchParams(raw);
      sp.forEach((v, k) => {
        params[k] = v;
      });
    }

    // Extract optional RFC 6749 §2.3.1 Basic auth credentials (URL-encoded or raw)
    let basicClientSecret = '';
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.toLowerCase().startsWith('basic ')) {
      try {
        const decoded = Buffer.from(authHeader.slice(6).trim(), 'base64').toString('utf8');
        const colonIdx = decoded.indexOf(':');
        if (colonIdx >= 0) {
          basicClientSecret = decoded.slice(colonIdx + 1);
        }
      } catch {
        // ignore malformed Basic header
      }
    }

    const clientSecret = params.client_secret || basicClientSecret;
    if (clientSecret) {
      const secretValid =
        verifyMcpClientSecret(clientSecret) ||
        verifyMcpClientSecret(tryDecodeFormValue(clientSecret));
      if (!secretValid) {
        console.warn('OAuth token failure: invalid_client');
        return oauthError('invalid_client', 'Invalid client_secret.', 401);
      }
    }

    const grantType = params.grant_type || '';

    if (grantType === 'authorization_code') {
      const code = params.code || '';
      const redirectUri = params.redirect_uri || '';
      const codeVerifier = params.code_verifier || '';

      const payload = verifyOAuthCode(code);
      if (!payload) {
        console.warn('OAuth token failure: invalid_code');
        return oauthError('invalid_grant', 'Authorization code is invalid or expired.');
      }

      if (redirectUri && payload.redirectUri !== redirectUri) {
        console.warn('OAuth token failure: redirect_mismatch');
        return oauthError('invalid_grant', 'redirect_uri mismatch.');
      }

      if (!verifyPkceChallenge(codeVerifier, payload.codeChallenge, payload.codeChallengeMethod)) {
        console.warn('OAuth token failure: pkce_mismatch');
        return oauthError('invalid_grant', 'PKCE code_verifier verification failed.');
      }

      const scope = payload.scope || 'mcp:read mcp:write';
      return NextResponse.json(
        {
          access_token: createOAuthAccessToken(payload.clientId, scope),
          token_type: 'Bearer',
          expires_in: 90 * 24 * 60 * 60,
          refresh_token: createOAuthRefreshToken(payload.clientId, scope),
          scope,
        },
        {
          status: 200,
          headers: { ...CORS_HEADERS, 'Cache-Control': 'no-store' },
        }
      );
    }

    if (grantType === 'refresh_token') {
      const refreshToken = params.refresh_token || '';
      const payload = verifyOAuthRefreshToken(refreshToken);
      if (!payload) {
        console.warn('OAuth token failure: invalid_refresh_token');
        return oauthError('invalid_grant', 'Refresh token is invalid or expired.');
      }

      const scope = payload.scope || 'mcp:read mcp:write';
      return NextResponse.json(
        {
          access_token: createOAuthAccessToken(payload.clientId, scope),
          token_type: 'Bearer',
          expires_in: 90 * 24 * 60 * 60,
          refresh_token: createOAuthRefreshToken(payload.clientId, scope),
          scope,
        },
        {
          status: 200,
          headers: { ...CORS_HEADERS, 'Cache-Control': 'no-store' },
        }
      );
    }

    return oauthError('unsupported_grant_type', `Unsupported grant_type: ${grantType}`);
  } catch (err: any) {
    console.error('OAuth token endpoint error:', err?.message || err);
    return oauthError('server_error', 'Internal OAuth token error.', 500);
  }
}
