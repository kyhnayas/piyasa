import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function isAllowedRedirectUri(uri: string): boolean {
  try {
    const parsed = new URL(uri);
    if (parsed.protocol === 'https:') return true;
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

/**
 * RFC 7591 OAuth 2.0 Dynamic Client Registration endpoint for MCP clients (e.g. Gemini).
 * Security remains enforced at /api/oauth/authorize where the owner enters MCP_AUTH_SECRET.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'invalid_client_metadata', error_description: 'Invalid JSON body.' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const rawRedirects = Array.isArray(body.redirect_uris) ? body.redirect_uris : [];
    const redirectUris = rawRedirects
      .map((u: unknown) => String(u || '').trim())
      .filter(Boolean);

    if (redirectUris.length === 0 || !redirectUris.every(isAllowedRedirectUri)) {
      return NextResponse.json(
        {
          error: 'invalid_redirect_uri',
          error_description: 'At least one valid https:// or http://localhost redirect_uri is required.',
        },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const clientId = `piyasa-mcp-${crypto.randomBytes(6).toString('hex')}`;
    const issuedAt = Math.floor(Date.now() / 1000);

    return NextResponse.json(
      {
        client_id: clientId,
        client_id_issued_at: issuedAt,
        client_name: typeof body.client_name === 'string' ? body.client_name.slice(0, 120) : 'MCP Client',
        redirect_uris: redirectUris,
        grant_types: Array.isArray(body.grant_types)
          ? body.grant_types
          : ['authorization_code', 'refresh_token'],
        response_types: Array.isArray(body.response_types) ? body.response_types : ['code'],
        token_endpoint_auth_method: 'none',
      },
      {
        status: 201,
        headers: { ...CORS_HEADERS, 'Cache-Control': 'no-store' },
      }
    );
  } catch (err: any) {
    console.error('OAuth register error:', err?.message || err);
    return NextResponse.json(
      { error: 'server_error', error_description: 'Registration failed.' },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
