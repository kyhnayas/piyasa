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
      resource: 'https://piyasa.work/mcp',
      authorization_servers: ['https://piyasa.work'],
      bearer_methods_supported: ['header', 'query'],
      scopes_supported: ['mcp:read', 'mcp:write'],
      resource_name: 'Piyasa.work MCP Server',
    },
    { headers: CORS_HEADERS }
  );
}
