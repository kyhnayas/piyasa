import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const hostHeader = req.headers.get('host') || '';
  const hostname = hostHeader.split(':')[0].toLowerCase();

  // Yerel geliştirme ortamlarını pas geç
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.startsWith('192.168.')
  ) {
    return NextResponse.next();
  }

  const { pathname, search } = req.nextUrl;

  // www.piyasa.work -> https://piyasa.work 301 Kalıcı Yönlendirme
  if (hostname === 'www.piyasa.work') {
    const targetUrl = new URL(`https://piyasa.work${pathname}${search}`);
    return NextResponse.redirect(targetUrl, 301);
  }

  // *.vercel.app trafiği koruması
  if (hostname.endsWith('.vercel.app')) {
    // Preview ortamları arama motorlarına tamamen kapatılır
    if (process.env.VERCEL_ENV === 'preview') {
      const response = NextResponse.next();
      response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
      return response;
    }

    // Production / alias .vercel.app alan adları kanonik domaine 301 yönlendirilir
    const targetUrl = new URL(`https://piyasa.work${pathname}${search}`);
    return NextResponse.redirect(targetUrl, 301);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.svg|ads\\.txt|assets/).*)',
  ],
};
