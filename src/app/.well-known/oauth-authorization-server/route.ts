import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      issuer: 'https://piyasa.work',
      authorization_endpoint: 'https://piyasa.work/api/oauth/authorize',
      token_endpoint: 'https://piyasa.work/api/oauth/token',
      registration_endpoint: 'https://piyasa.work/api/oauth/register',
      response_types_supported: ['code'],
      response_modes_supported: ['query'],
      grant_types_supported: ['authorization_code', 'refresh_token'],
      code_challenge_methods_supported: ['S256', 'plain'],
      token_endpoint_auth_methods_supported: [
        'client_secret_post',
        'client_secret_basic',
        'none',
      ],
      scopes_supported: ['mcp:read', 'mcp:write'],
    },
    { headers: CORS_HEADERS }
  );
}
