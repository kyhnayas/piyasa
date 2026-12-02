import { NextRequest, NextResponse } from 'next/server';
import { createOAuthCode, verifyMcpClientSecret } from '@/lib/mcp-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function escapeHtml(val: string): string {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidRedirectUri(uri: string): boolean {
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

function renderConsentHtml(params: {
  clientId: string;
  redirectUri: string;
  state: string;
  codeChallenge: string;
  codeChallengeMethod: string;
  scope: string;
  errorMsg?: string;
}) {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Piyasa.work MCP Yetkilendirme</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 24px; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
    .card { width: 100%; max-width: 440px; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; box-shadow: 0 10px 25px rgba(15,23,42,0.06); }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: #f0fdfa; border: 1px solid #99f6e4; color: #0f766e; font-size: 11px; font-weight: 700; margin-bottom: 12px; }
    h1 { font-size: 20px; margin: 0 0 8px 0; }
    p { font-size: 13px; color: #475569; line-height: 1.5; margin: 0 0 18px 0; }
    label { display: block; font-size: 12px; font-weight: 700; color: #334155; margin-bottom: 6px; }
    input[type="password"] { width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 10px; border: 1px solid #cbd5e1; font-size: 14px; margin-bottom: 14px; }
    button { width: 100%; padding: 11px 16px; border-radius: 10px; border: 0; background: #0f766e; color: #fff; font-size: 14px; font-weight: 700; cursor: pointer; }
    button:hover { background: #115e59; }
    .err { background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; padding: 10px 12px; border-radius: 10px; font-size: 12px; margin-bottom: 14px; }
    .meta { margin-top: 14px; padding-top: 12px; border-top: 1px solid #f1f5f9; font-size: 11px; color: #64748b; word-break: break-all; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">Piyasa.work · OAuth 2.0 MCP</div>
    <h1>MCP Bağlantısını Onayla</h1>
    <p>Gemini veya yetkili AI istemcinizin Piyasa.work MCP sunucusuna erişmesi için Vercel ortamındaki <strong>MCP_AUTH_SECRET</strong> şifrenizi girin.</p>
    ${params.errorMsg ? `<div class="err">${escapeHtml(params.errorMsg)}</div>` : ''}
    <form method="POST" action="/api/oauth/authorize">
      <input type="hidden" name="client_id" value="${escapeHtml(params.clientId)}" />
      <input type="hidden" name="redirect_uri" value="${escapeHtml(params.redirectUri)}" />
      <input type="hidden" name="state" value="${escapeHtml(params.state)}" />
      <input type="hidden" name="code_challenge" value="${escapeHtml(params.codeChallenge)}" />
      <input type="hidden" name="code_challenge_method" value="${escapeHtml(params.codeChallengeMethod)}" />
      <input type="hidden" name="scope" value="${escapeHtml(params.scope)}" />
      <label for="secret">MCP_AUTH_SECRET (Yönetici Şifresi)</label>
      <input id="secret" name="secret" type="password" required autocomplete="current-password" placeholder="Vercel MCP_AUTH_SECRET şifreniz..." />
      <button type="submit">Bağlantıya İzin Ver</button>
    </form>
    <div class="meta">
      İstemci: <strong>${escapeHtml(params.clientId || 'gemini-mcp')}</strong><br />
      Yönlendirme: ${escapeHtml(params.redirectUri)}
    </div>
  </div>
</body>
</html>`;
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const redirectUri = sp.get('redirect_uri') || '';

  if (!isValidRedirectUri(redirectUri)) {
    return NextResponse.json(
      { error: 'invalid_request', error_description: 'Valid HTTPS redirect_uri is required.' },
      { status: 400 }
    );
  }

  const html = renderConsentHtml({
    clientId: sp.get('client_id') || 'piyasa-mcp',
    redirectUri,
    state: sp.get('state') || '',
    codeChallenge: sp.get('code_challenge') || '',
    codeChallengeMethod: sp.get('code_challenge_method') || 'S256',
    scope: sp.get('scope') || 'mcp:read mcp:write',
  });

  return new NextResponse(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const clientId = String(form.get('client_id') || 'piyasa-mcp');
  const redirectUri = String(form.get('redirect_uri') || '');
  const state = String(form.get('state') || '');
  const codeChallenge = String(form.get('code_challenge') || '');
  const codeChallengeMethod = String(form.get('code_challenge_method') || 'S256');
  const scope = String(form.get('scope') || 'mcp:read mcp:write');
  const secret = String(form.get('secret') || '');

  if (!isValidRedirectUri(redirectUri)) {
    return NextResponse.json(
      { error: 'invalid_request', error_description: 'Invalid redirect_uri.' },
      { status: 400 }
    );
  }

  if (!verifyMcpClientSecret(secret)) {
    const html = renderConsentHtml({
      clientId,
      redirectUri,
      state,
      codeChallenge,
      codeChallengeMethod,
      scope,
      errorMsg: 'Girilen MCP_AUTH_SECRET hatalı. Lütfen Vercel ayarlarınızdaki şifreyle kontrol edin.',
    });
    return new NextResponse(html, {
      status: 401,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  const code = createOAuthCode({
    clientId,
    redirectUri,
    codeChallenge: codeChallenge || undefined,
    codeChallengeMethod: codeChallengeMethod || undefined,
    scope,
  });

  const target = new URL(redirectUri);
  target.searchParams.set('code', code);
  if (state) {
    target.searchParams.set('state', state);
  }

  return NextResponse.redirect(target.toString(), 302);
}
