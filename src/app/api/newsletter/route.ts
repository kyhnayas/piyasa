import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { z } from 'zod';
import { queryCloudD1 } from '@/lib/cloud-d1';

const newsletterSchema = z.object({
  email: z.string().email('Lütfen geçerli bir e-posta adresi giriniz.').max(150),
  source: z
    .string()
    .max(50)
    .regex(/^[a-zA-Z0-9_-]+$/)
    .optional()
    .default('homepage_footer'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const parseResult = newsletterSchema.safeParse(body);

    if (!parseResult.success) {
      const errMsg = parseResult.error.errors[0]?.message || 'Geçersiz e-posta adresi.';
      return NextResponse.json({ success: false, error: errMsg }, { status: 400 });
    }

    const email = parseResult.data.email.trim().toLowerCase();
    const source = parseResult.data.source || 'homepage_footer';

    // Client IP hashing for KVKK compliant rate protection
    const clientIp =
      req.headers.get('cf-connecting-ip') ||
      req.headers.get('x-real-ip') ||
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      '127.0.0.1';

    const salt = 'piyasa-newsletter-salt-2026';
    const ipHash = crypto.createHash('sha256').update(clientIp + ':' + salt).digest('hex');

    // Rate-limit: saatte en fazla 5 abonelik isteği / IP
    const recentCountRows = await queryCloudD1<{ cnt: number }>(
      "SELECT COUNT(*) as cnt FROM newsletter_subscribers WHERE ip_hash = ? AND datetime(updated_at) > datetime('now', '-1 hour')",
      [ipHash]
    );
    if (recentCountRows && recentCountRows[0] && Number(recentCountRows[0].cnt) >= 5) {
      return NextResponse.json(
        {
          success: false,
          error: 'Çok fazla abonelik isteği gönderildi. Lütfen daha sonra tekrar deneyiniz.',
        },
        { status: 429 }
      );
    }

    // Insert or update subscriber in Cloudflare D1
    await queryCloudD1(
      `INSERT INTO newsletter_subscribers (email, source, status, ip_hash, created_at, updated_at)
       VALUES (?, ?, 'active', ?, datetime('now'), datetime('now'))
       ON CONFLICT(email) DO UPDATE SET
         status = 'active',
         ip_hash = excluded.ip_hash,
         updated_at = datetime('now')`,
      [email, source, ipHash]
    );

    return NextResponse.json({
      success: true,
      message:
        'Tebrikler! Bülten aboneliğiniz başarıyla oluşturuldu. İlk piyasa raporu salı günü gelen kutunuzda olacak.',
    });
  } catch (error: any) {
    console.error('Newsletter subscription error:', error?.message || error);
    return NextResponse.json(
      { success: false, error: 'Abonelik işlemi sırasında bir sunucu hatası oluştu.' },
      { status: 500 }
    );
  }
}
