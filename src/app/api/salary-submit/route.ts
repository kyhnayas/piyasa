import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { filterOutliersIQR, calculatePercentiles } from '@/lib/salary-engine';
import { queryCloudD1 } from '@/lib/cloud-d1';
import { revalidateProfessionsCache } from '@/lib/cache-revalidate';
import { z } from 'zod';

const SALT = 'PIYASA_KVKK_COMPLIANT_HASH_SALT_2026';
const COOLDOWN_DAYS = 7;
const COOLDOWN_SECONDS = COOLDOWN_DAYS * 24 * 60 * 60;

function sanitizeText(val: string = ''): string {
  return val
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim();
}

function containsPII(text: string): boolean {
  if (!text) return false;
  const phoneRegex = /(0?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}|\+90\s?\d{10})/;
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  const tcknRegex = /\b\d{11}\b/;
  return phoneRegex.test(text) || emailRegex.test(text) || tcknRegex.test(text);
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Geçersiz istek gövdesi.' },
        { status: 400 }
      );
    }

    const submitSchema = z.object({
      professionSlug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/),
      salaryAmount: z
        .number()
        .finite()
        .min(15000, 'Minimum geçerli net maaş 15.000 TL olmalıdır.')
        .max(2000000, 'Tutar sınırların dışındadır.'),
      grossOrNet: z.enum(['GROSS', 'NET']).default('NET'),
      city: z.string().min(1).max(100).default('İstanbul'),
      sector: z.string().min(1).max(100).default('Genel'),
      experienceYears: z.number().finite().min(0).max(50).default(3),
      employmentType: z
        .enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'FREELANCE'])
        .default('FULL_TIME'),
      companySize: z.string().max(50).default('51-250'),
      bonusIncluded: z.boolean().default(false),
      optionalComment: z.string().max(500).default(''),
    });

    const parsed = submitSchema.safeParse({
      ...body,
      salaryAmount: Number(body.salaryAmount),
      experienceYears: Number(body.experienceYears ?? 0),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0]?.message || 'Geçersiz parametreler.' },
        { status: 400 }
      );
    }

    const {
      professionSlug,
      salaryAmount,
      grossOrNet,
      experienceYears,
      employmentType,
      companySize,
      bonusIncluded,
    } = parsed.data;

    const city = sanitizeText(parsed.data.city) || 'İstanbul';
    const sector = sanitizeText(parsed.data.sector) || 'Genel';
    const optionalComment = sanitizeText(parsed.data.optionalComment);

    if (containsPII(optionalComment)) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Güvenliğiniz ve KVKK uyumu gereği yorum alanına telefon, e-posta veya T.C. kimlik numarası gibi kişisel bilgiler yazılamaz.',
        },
        { status: 400 }
      );
    }

    const rawAmount = salaryAmount;

    // 1. Client-Side Cookie Check (Cihaz Bazlı Kilit)
    const cookieHeader = req.headers.get('cookie') || '';
    const cookieMatch = cookieHeader.match(/piyasa_sub_lock=([^;]+)/);
    if (cookieMatch) {
      const parts = cookieMatch[1].split(':');
      const lockedSlug = parts[0];
      const lockedTime = Number(parts[1]) || 0;
      const daysPassed = (Date.now() - lockedTime) / (1000 * 60 * 60 * 24);

      if (lockedSlug === professionSlug && daysPassed < COOLDOWN_DAYS) {
        const remainingDays = Math.ceil(COOLDOWN_DAYS - daysPassed);
        return NextResponse.json(
          {
            success: false,
            error: `Veri manipülasyonunu önlemek amacıyla bu meslek için son ${COOLDOWN_DAYS} gün içinde zaten bildirim yaptınız. Yeni bildirim için kalan süre: ${remainingDays} gün.`,
          },
          { status: 429 }
        );
      }
    }

    // 2. Client IP & KVKK Salted Hash Check
    const clientIp =
      req.headers.get('cf-connecting-ip') ||
      req.headers.get('x-real-ip') ||
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      '127.0.0.1';

    const ipHash = crypto
      .createHash('sha256')
      .update(clientIp + ':' + SALT + ':' + professionSlug)
      .digest('hex');

    // Convert GROSS to NET approximation (~0.72) if user submitted GROSS
    const netAmount = grossOrNet === 'GROSS' ? Math.round(rawAmount * 0.72) : rawAmount;

    if (netAmount < 15000 || netAmount > 2000000) {
      return NextResponse.json(
        {
          success: false,
          error: 'Girdiğiniz tutar mantıklı piyasa sınırları dışındadır (15.000 TL - 2.000.000 TL).',
        },
        { status: 400 }
      );
    }

    // Verify profession exists in Cloudflare D1
    const profRows = await queryCloudD1<{ slug: string; title: string }>(
      'SELECT slug, title FROM ec_professions WHERE slug = ?',
      [professionSlug]
    );

    if (!profRows || profRows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Belirtilen meslek platform veri tabanında bulunamadı.' },
        { status: 400 }
      );
    }

    const existingProf = profRows[0];

    // 3. Veritabanı IP Hash 7 Gün Kontrolü
    const recentSub = await queryCloudD1<{ created_at: string }>(
      "SELECT created_at FROM salary_submissions WHERE ip_hash = ? AND profession_slug = ? AND datetime(created_at) > datetime('now', '-7 days') ORDER BY created_at DESC LIMIT 1",
      [ipHash, professionSlug]
    );

    if (recentSub && recentSub.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Bu ağ üzerinden '${existingProf.title}' mesleği için son ${COOLDOWN_DAYS} gün içinde bildirim yapılmıştır. Piyasa veri tarafsızlığını korumak amacıyla haftada yalnızca bir bildirime izin verilmektedir.`,
        },
        { status: 429 }
      );
    }

    const submissionId = 'SUB_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

    // 4. Insert into salary_submissions with ip_hash
    await queryCloudD1(
      `INSERT INTO salary_submissions (
        id, profession_slug, salary_amount, gross_or_net, city, sector,
        experience_years, employment_type, company_size, bonus_included, status, ip_hash, created_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, 'APPROVED', ?, datetime('now')
      )`,
      [
        submissionId,
        professionSlug,
        netAmount,
        grossOrNet,
        city,
        sector,
        Number(experienceYears) || 0,
        employmentType,
        sanitizeText(companySize) || '51-250',
        bonusIncluded ? 1 : 0,
        ipHash,
      ]
    );

    // 5. Fetch all approved submissions for this profession
    const allRows = await queryCloudD1<{ salary_amount: number }>(
      "SELECT salary_amount FROM salary_submissions WHERE profession_slug = ? AND status = 'APPROVED'",
      [professionSlug]
    );

    const amounts = (allRows || []).map((r) => Number(r.salary_amount)).filter((n) => Number.isFinite(n) && n > 0);
    const cleanAmounts = filterOutliersIQR(amounts);

    // 6. Güncelleme Koruması: <5 kullanıcı bildiriminde baz dağılımı ezme, yalnızca örneklem sayısını artır
    if (cleanAmounts.length >= 5) {
      const stats = calculatePercentiles(cleanAmounts);
      await queryCloudD1(
        `UPDATE ec_professions
         SET sample_count = sample_count + 1,
             min_salary = ?,
             median_salary = ?,
             max_salary = ?,
             updated_at = datetime('now')
         WHERE slug = ?`,
        [
          Math.round(stats.p25),
          Math.round(stats.median),
          Math.round(stats.p75),
          professionSlug,
        ]
      );
    } else {
      await queryCloudD1(
        `UPDATE ec_professions
         SET sample_count = sample_count + 1,
             updated_at = datetime('now')
         WHERE slug = ?`,
        [professionSlug]
      );
    }

    const updatedProfRows = await queryCloudD1<{
      title: string;
      sample_count: number;
      min_salary: number;
      median_salary: number;
      max_salary: number;
    }>(
      'SELECT title, sample_count, min_salary, median_salary, max_salary FROM ec_professions WHERE slug = ?',
      [professionSlug]
    );

    const updatedProf = updatedProfRows[0];

    revalidateProfessionsCache(professionSlug);

    // 7. Set 7-day Cookie Lock
    const response = NextResponse.json({
      success: true,
      message: 'Maaş bildiriminiz kaydedildi, Tukey IQR filtresinden geçirilerek meslek havuzuna eklendi.',
      data: {
        professionSlug,
        professionTitle: updatedProf?.title || existingProf.title || professionSlug,
        sampleCount: updatedProf?.sample_count || 1,
        minSalary: updatedProf?.min_salary || netAmount,
        medianSalary: updatedProf?.median_salary || netAmount,
        maxSalary: updatedProf?.max_salary || netAmount,
        submissionId,
      },
    });

    response.headers.set(
      'Set-Cookie',
      `piyasa_sub_lock=${professionSlug}:${Date.now()}; Path=/; Max-Age=${COOLDOWN_SECONDS}; HttpOnly; SameSite=Lax`
    );

    return response;
  } catch (error: any) {
    console.error('Salary submission error:', error?.message || error);
    return NextResponse.json(
      { success: false, error: 'Maaş bildirimi işlenirken beklenmeyen bir sunucu hatası oluştu.' },
      { status: 500 }
    );
  }
}
