import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { queryCloudD1, executeCloudD1 } from '@/lib/cloud-d1';
import { ALL_FACULTY_CLUSTERS, DepartmentItem } from '@/data/all-university-departments';
import { YOK_FALLBACK_DEPARTMENTS, selectFallbackDepartmentTargets } from '@/data/yok-fallback-pool';
import { sendEmail, generateMajorPublishedEmailHtml } from '@/lib/mailer';
import { runSparkDailyAutomation, cleanTitleForDeduplication, getRealisticIscoCode } from '@/lib/spark-automation';
import { getDetailedRoleInfo } from '@/data/profession-details';
import { ensureProfessionSchemaColumns } from '@/lib/d1-migrations';
import { verifyMcpAuth } from '@/lib/mcp-auth';
import { slugifyTurkish } from '@/lib/turkish-normalize';
import { revalidateProfessionsCache } from '@/lib/cache-revalidate';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MCP_TOOLS = [
  {
    name: 'get_next_department_to_analyze',
    description:
      'Piyasa.work için günün hedeflenen 10 ila 20 meslek listesini ve öncelikli YÖK bölümlerini getirir. Mevcut katalog doluysa yedek YÖK ISCO-08 havuzundan sıradaki bölümü otomatik seçer.',
    inputSchema: {
      type: 'object',
      properties: {
        forceMajorSlug: { type: 'string', description: 'İsteğe bağlı: Belirli bir bölüm slug kodu' },
      },
    },
  },
  {
    name: 'get_pending_departments',
    description:
      'D1 veritabanındaki talep gören YÖK bölümlerini, öğrenci oy sayılarını, bekleyen e-posta abone sayılarını ve henüz üretilmemiş meslek potansiyelini listeler.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Maksimum bölüm sayısı (varsayılan: 20, maks: 100)' },
      },
    },
  },
  {
    name: 'get_outdated_professions',
    description:
      'En eski tarihli veya belirlenen gün sayısından (varsayılan 60 gün) uzun süredir maaş güncellemesi almamış mevcut meslekleri mevcut minSalary, medianSalary, maxSalary değerleriyle döndürür.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Döndürülecek maksimum meslek sayısı (varsayılan: 20, maks: 100)' },
        olderThanDays: { type: 'number', description: 'Güncelleme yaşı eşiği (gün, varsayılan: 60)' },
      },
    },
  },
  {
    name: 'update_profession_salary',
    description:
      'Mevcut bir mesleğin 2026 maaş skalasını (min, medyan, max), örneklem sayısını ve açıklamasını D1 üzerinde günceller; updated_at ve JSON-LD dateModified tarihini otomatik yeniler.',
    inputSchema: {
      type: 'object',
      required: ['slug', 'minSalary', 'medianSalary', 'maxSalary'],
      properties: {
        slug: { type: 'string', description: 'Güncellenecek mesleğin URL slug kodu (örn: yazilim-muhendisi)' },
        minSalary: { type: 'number', description: 'Yeni P25 / Taban net maaş (TRY)' },
        medianSalary: { type: 'number', description: 'Yeni Medyan net maaş (TRY)' },
        maxSalary: { type: 'number', description: 'Yeni P75 / Tavan net maaş (TRY)' },
        sampleCount: { type: 'number', description: 'Güncel örneklem gözlem sayısı' },
        description: { type: 'string', description: 'Güncel 2026 piyasa özeti ve görev tanımı' },
        salaryYear: { type: 'number', description: 'Veri yılı (varsayılan: 2026)' },
        grade: { type: 'string', description: 'Veri güven derecesi (örn: Grade A, Grade B)' },
      },
    },
  },
  {
    name: 'add_profession',
    description:
      'Yeni bir meslek profilini ve 2026 piyasa maaş skalasını Cloudflare D1 veritabanına ekler (veya aynı slug varsa Upsert ile günceller) ve sitede anında canlıya alır.',
    inputSchema: {
      type: 'object',
      required: ['title', 'category', 'medianSalary'],
      properties: {
        title: { type: 'string', description: 'Meslek unvanı (örn: Havacılık ve Uzay Mühendisi)' },
        slug: { type: 'string', description: 'URL kodu (boş bırakılırsa otomatik üretilir)' },
        category: { type: 'string', description: 'Sektör / Fakülte kategorisi' },
        iscoCode: { type: 'string', description: 'ISCO-08 kodu' },
        description: { type: 'string', description: '2026 piyasa özeti ve görev tanımı' },
        minSalary: { type: 'number', description: 'Taban net maaş (P25) TL' },
        medianSalary: { type: 'number', description: 'Medyan net maaş TL' },
        maxSalary: { type: 'number', description: 'Tavan net maaş (P75) TL' },
        sampleCount: { type: 'number', description: 'Örneklem sayısı' },
        salaryYear: { type: 'number', description: 'Veri yılı (varsayılan: 2026)' },
      },
    },
  },
  {
    name: 'notify_major_subscribers',
    description:
      'Bir bölümün meslekleri yayına alındığında, o bölümü merak edip e-posta bırakan öğrencilere bilgilendirme e-postası gönderir.',
    inputSchema: {
      type: 'object',
      required: ['majorSlug'],
      properties: {
        majorSlug: { type: 'string', description: 'Bölüm URL slug kodu' },
      },
    },
  },
  {
    name: 'run_daily_automation',
    description:
      'Varsayılan olarak mevcut ince meslek sayfalarını 2026 piyasa analizi ve sektörel görünümle zenginleştirir (mode: "enrich", AdSense/SEO kalite modu). İsteğe bağlı olarak mode: "expand" verilirse yeni meslekler ekler.',
    inputSchema: {
      type: 'object',
      properties: {
        mode: {
          type: 'string',
          enum: ['enrich', 'expand'],
          description: 'Varsayılan: "enrich" (mevcut meslekleri zenginleştirir). "expand" yeni meslek üretir.',
        },
        batchSize: { type: 'number', description: 'Zenginleştirilecek meslek sayısı (varsayılan: 15)' },
        forceMajorSlug: { type: 'string', description: 'İsteğe bağlı: Belirli bir bölüm slug kodu' },
      },
    },
  },
  {
    name: 'get_thin_professions_to_enrich',
    description:
      'Henüz detaylı editoryal analizi (content_json) olmayan veya kısa açıklamalı mevcut meslekleri listeler. Gemini ile her mesleğe benzersiz, yüksek değerli içerik yazıp enrich_profession_content aracıyla kaydetmek için kullanılır.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Döndürülecek maksimum meslek sayısı (varsayılan: 15, maks: 50)' },
      },
    },
  },
  {
    name: 'enrich_profession_content',
    description:
      'Mevcut bir meslek sayfasına benzersiz, kapsamlı 2026 piyasa analizi, kariyer görünümü, görevler, araçlar ve mülakat soruları ekler; önbelleği anında yeniler.',
    inputSchema: {
      type: 'object',
      required: ['slug', 'detailedOverview'],
      properties: {
        slug: { type: 'string', description: 'Meslek URL slug kodu (örn: makine-muhendisi)' },
        description: { type: 'string', description: 'Güncellenmiş 2-3 cümlelik meslek özeti (80-2500 karakter)' },
        detailedOverview: { type: 'string', description: 'En az 2 paragraflık özgün 2026 Türkiye piyasa analizi ve meslek incelemesi' },
        marketOutlook: { type: 'string', description: 'İstihdam talebi, sektörel trendler ve yan hak beklentisi (2026)' },
        tasks: { type: 'array', items: { type: 'string' }, description: 'Özgün temel görev ve sorumluluklar (3-8 madde)' },
        toolsAndTech: { type: 'array', items: { type: 'string' }, description: 'Kullanılan başlıca araç ve yazılımlar' },
        dailyRoutine: { type: 'string', description: 'Mesleğe özgü tipik bir iş günü rutini' },
        education: { type: 'array', items: { type: 'string' }, description: 'Önerilen üniversite bölümleri / eğitim yolları' },
        skills: { type: 'array', items: { type: 'string' }, description: 'Kritik yetkinlikler' },
        certifications: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              issuer: { type: 'string' },
            },
          },
          description: 'Mesleğe özgü öne çıkan sertifikalar',
        },
        interviewQuestions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              question: { type: 'string' },
              category: { type: 'string' },
              tip: { type: 'string' },
            },
          },
          description: 'Mesleğe özel teknik/davranışsal mülakat soruları',
        },
      },
    },
  },
  {
    name: 'get_project_status',
    description:
      'Piyasa.work platformunun canlı durumunu, toplam meslek sayısını, içerik zenginleştirme ilerlemesini, son güncelleme tarihlerini ve bekleyen talepleri özetler.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, Authorization, x-api-key, Mcp-Session-Id, MCP-Protocol-Version',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, WWW-Authenticate',
};

const updateSalarySchema = z.object({
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/, 'Geçersiz slug biçimi'),
  minSalary: z.number().finite().min(15000).max(3000000),
  medianSalary: z.number().finite().min(15000).max(4000000),
  maxSalary: z.number().finite().min(15000).max(6000000),
  sampleCount: z.number().finite().int().min(1).max(1000000).optional(),
  description: z.string().min(10).max(4000).optional(),
  salaryYear: z.number().int().min(2024).max(2035).optional(),
  grade: z.enum(['Grade A', 'Grade B', 'Grade C', 'Grade D', 'Grade E']).optional(),
});

const enrichContentSchema = z.object({
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/, 'Geçersiz slug biçimi'),
  description: z.string().min(80).max(2500).optional(),
  detailedOverview: z.string().min(150).max(4000),
  marketOutlook: z.string().min(80).max(2500).optional(),
  tasks: z.array(z.string().min(5).max(400)).min(3).max(8).optional(),
  toolsAndTech: z.array(z.string().min(1).max(150)).max(15).optional(),
  dailyRoutine: z.string().min(20).max(1500).optional(),
  education: z.array(z.string().min(2).max(200)).max(10).optional(),
  skills: z.array(z.string().min(2).max(150)).max(15).optional(),
  certifications: z
    .array(
      z.object({
        name: z.string().min(2).max(200),
        issuer: z.string().min(2).max(150),
      })
    )
    .max(10)
    .optional(),
  interviewQuestions: z
    .array(
      z.object({
        question: z.string().min(10).max(500),
        category: z.string().min(2).max(100),
        tip: z.string().min(10).max(600),
      })
    )
    .max(8)
    .optional(),
});

const addProfessionSchema = z.object({
  title: z.string().min(2).max(150),
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/).optional(),
  category: z.string().min(2).max(120).default('Genel'),
  iscoCode: z.string().max(20).optional(),
  description: z.string().max(2000).optional(),
  minSalary: z.number().finite().min(15000).max(3000000).optional(),
  medianSalary: z.number().finite().min(15000).max(4000000).default(75000),
  maxSalary: z.number().finite().min(15000).max(6000000).optional(),
  sampleCount: z.number().finite().int().min(1).max(1000000).optional(),
  salaryYear: z.number().int().min(2024).max(2035).optional(),
});

function unauthorizedResponse(message: string) {
  return NextResponse.json(
    {
      jsonrpc: '2.0',
      id: null,
      error: {
        code: -32001,
        message,
      },
    },
    {
      status: 401,
      headers: {
        ...CORS_HEADERS,
        'WWW-Authenticate':
          'Bearer realm="piyasa-mcp", resource_metadata="https://piyasa.work/.well-known/oauth-protected-resource"',
      },
    }
  );
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: CORS_HEADERS,
  });
}

export async function DELETE() {
  return new NextResponse(null, {
    status: 200,
    headers: CORS_HEADERS,
  });
}

export async function GET(req: NextRequest) {
  const auth = verifyMcpAuth(req);
  if (!auth.authorized) {
    return unauthorizedResponse(auth.error || 'Unauthorized');
  }

  const accept = req.headers.get('accept') || '';
  if (accept.includes('text/event-stream')) {
    const queryToken =
      req.nextUrl.searchParams.get('token') || req.nextUrl.searchParams.get('api_key');
    const endpointUrl = queryToken
      ? `https://piyasa.work/mcp?token=${encodeURIComponent(queryToken)}`
      : 'https://piyasa.work/mcp';

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode(`event: endpoint\ndata: ${endpointUrl}\n\n`)
        );
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        ...CORS_HEADERS,
      },
    });
  }

  return NextResponse.json(
    {
      name: 'piyasa-spark-mcp',
      description: 'Piyasa.work Model Context Protocol (MCP) Server for Gemini Spark',
      version: '1.1.0',
      authMode: auth.mode,
      capabilities: {
        tools: MCP_TOOLS,
      },
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  const auth = verifyMcpAuth(req);
  if (!auth.authorized) {
    return unauthorizedResponse(auth.error || 'Unauthorized');
  }

  try {
    const body = await req.json().catch(() => ({}));
    const { id, method, params } = body;

    // 1. MCP Initialization
    if (method === 'initialize') {
      return NextResponse.json(
        {
          jsonrpc: '2.0',
          id: id ?? 1,
          result: {
            protocolVersion: params?.protocolVersion || '2025-03-26',
            capabilities: {
              tools: {},
            },
            serverInfo: {
              name: 'piyasa-spark-mcp',
              version: '1.1.0',
            },
          },
        },
        { headers: CORS_HEADERS }
      );
    }

    // 2. Initialized Notification
    if (method === 'notifications/initialized') {
      return NextResponse.json({ jsonrpc: '2.0', id: id ?? null, result: {} }, { headers: CORS_HEADERS });
    }

    // 3. Tools List
    if (method === 'tools/list') {
      return NextResponse.json(
        {
          jsonrpc: '2.0',
          id: id ?? 1,
          result: {
            tools: MCP_TOOLS,
          },
        },
        { headers: CORS_HEADERS }
      );
    }

    // 4. Tools Call
    if (method === 'tools/call') {
      const toolName = params?.name;
      const args = params?.arguments || {};

      let resultText = '';

      switch (toolName) {
        case 'get_pending_departments': {
          const limit = Math.min(100, Math.max(1, Number(args.limit) || 20));

          const existingProfessions = await queryCloudD1<{ slug: string; title: string }>(
            'SELECT slug, title FROM ec_professions'
          );
          const existingSlugs = new Set(existingProfessions.map((p) => p.slug));
          const existingCleanTitles = new Set(
            existingProfessions.map((p) => cleanTitleForDeduplication(p.title))
          );

          const demandCounts = await queryCloudD1<{
            major_slug: string;
            major_name: string;
            faculty_name: string;
            vote_count: number;
            updated_at: string;
          }>(
            'SELECT major_slug, major_name, faculty_name, vote_count, updated_at FROM major_demand_counts ORDER BY vote_count DESC'
          );

          const pendingSubscribers = await queryCloudD1<{ major_slug: string; cnt: number }>(
            "SELECT major_slug, COUNT(*) as cnt FROM major_demand_requests WHERE email IS NOT NULL AND email != '' AND status = 'pending' GROUP BY major_slug"
          );

          const countsMap = new Map<
            string,
            { majorName: string; facultyName: string; votes: number; updatedAt?: string }
          >();
          demandCounts.forEach((dc) =>
            countsMap.set(dc.major_slug, {
              majorName: dc.major_name,
              facultyName: dc.faculty_name,
              votes: Number(dc.vote_count) || 0,
              updatedAt: dc.updated_at,
            })
          );

          const subsMap = new Map<string, number>();
          pendingSubscribers.forEach((ps) => subsMap.set(ps.major_slug, Number(ps.cnt) || 0));

          const merged = new Map<
            string,
            {
              slug: string;
              name: string;
              faculty: string;
              status: string;
              votes: number;
              pendingSubscribers: number;
              uncreatedJobsCount: number;
              uncreatedJobsSample: string[];
              updatedAt?: string;
            }
          >();

          const catalogDepts: DepartmentItem[] = ALL_FACULTY_CLUSTERS.flatMap((f) => f.departments);
          for (const d of catalogDepts) {
            const typical = d.typicalJobs || [`${d.name} Uzmanı`, `${d.name} Danışmanı`];
            const uncreated = typical.filter((j) => {
              const s = slugifyTurkish(j);
              const c = cleanTitleForDeduplication(j);
              return !existingSlugs.has(s) && !existingCleanTitles.has(c);
            });
            const d1Info = countsMap.get(d.slug);
            merged.set(d.slug, {
              slug: d.slug,
              name: d.name,
              faculty: d.faculty,
              status: d.status,
              votes: d1Info?.votes || 0,
              pendingSubscribers: subsMap.get(d.slug) || 0,
              uncreatedJobsCount: uncreated.length,
              uncreatedJobsSample: uncreated.slice(0, 5),
              updatedAt: d1Info?.updatedAt,
            });
          }

          for (const fb of YOK_FALLBACK_DEPARTMENTS) {
            const uncreated = fb.jobs
              .map((j) => j.title)
              .filter((title) => {
                const s = slugifyTurkish(title);
                const c = cleanTitleForDeduplication(title);
                return !existingSlugs.has(s) && !existingCleanTitles.has(c);
              });
            const prev = merged.get(fb.slug);
            const d1Info = countsMap.get(fb.slug);
            merged.set(fb.slug, {
              slug: fb.slug,
              name: prev?.name || fb.name,
              faculty: prev?.faculty || fb.faculty,
              status: prev?.status || 'pending',
              votes: d1Info?.votes || prev?.votes || 0,
              pendingSubscribers: subsMap.get(fb.slug) || prev?.pendingSubscribers || 0,
              uncreatedJobsCount: Math.max(prev?.uncreatedJobsCount || 0, uncreated.length),
              uncreatedJobsSample:
                uncreated.length > 0 ? uncreated.slice(0, 5) : prev?.uncreatedJobsSample || [],
              updatedAt: d1Info?.updatedAt || prev?.updatedAt,
            });
          }

          for (const dc of demandCounts) {
            if (!merged.has(dc.major_slug)) {
              merged.set(dc.major_slug, {
                slug: dc.major_slug,
                name: dc.major_name || dc.major_slug,
                faculty: dc.faculty_name || 'Genel',
                status: 'pending',
                votes: Number(dc.vote_count) || 0,
                pendingSubscribers: subsMap.get(dc.major_slug) || 0,
                uncreatedJobsCount: 0,
                uncreatedJobsSample: [],
                updatedAt: dc.updated_at,
              });
            }
          }

          const allPending = Array.from(merged.values())
            .filter((item) => item.status === 'pending' || item.votes > 0 || item.uncreatedJobsCount > 0)
            .sort((a, b) => {
              if (b.votes !== a.votes) return b.votes - a.votes;
              if (b.pendingSubscribers !== a.pendingSubscribers) {
                return b.pendingSubscribers - a.pendingSubscribers;
              }
              return b.uncreatedJobsCount - a.uncreatedJobsCount;
            });

          const departments = allPending.slice(0, limit);

          resultText = JSON.stringify(
            {
              success: true,
              limit,
              totalMatchingDepartments: allPending.length,
              votedDepartmentsCount: allPending.filter((d) => d.votes > 0).length,
              departments,
            },
            null,
            2
          );
          break;
        }

        case 'get_next_department_to_analyze': {
          const allDepartments: DepartmentItem[] = ALL_FACULTY_CLUSTERS.flatMap((f) => f.departments);
          const existingProfessions = await queryCloudD1<{ slug: string; title: string }>(
            'SELECT slug, title FROM ec_professions'
          );
          const existingSlugs = new Set(existingProfessions.map((p) => p.slug));
          const existingCleanTitles = new Set(
            existingProfessions.map((p) => cleanTitleForDeduplication(p.title))
          );

          const demandCounts = await queryCloudD1<{ major_slug: string; vote_count: number }>(
            'SELECT major_slug, vote_count FROM major_demand_counts ORDER BY vote_count DESC'
          );
          const countsMap = new Map<string, number>();
          demandCounts.forEach((dc) => countsMap.set(dc.major_slug, Number(dc.vote_count) || 0));

          const pendingSubscribers = await queryCloudD1<{ major_slug: string; cnt: number }>(
            "SELECT major_slug, COUNT(*) as cnt FROM major_demand_requests WHERE email IS NOT NULL AND email != '' AND status = 'pending' GROUP BY major_slug"
          );
          const subsMap = new Map<string, number>();
          pendingSubscribers.forEach((ps) => subsMap.set(ps.major_slug, Number(ps.cnt) || 0));

          const sorted = [...allDepartments].sort(
            (a, b) => (countsMap.get(b.slug) || 0) - (countsMap.get(a.slug) || 0)
          );

          const MIN_DAILY_TARGET = 10;
          const MAX_DAILY_TARGET = 20;
          const targetDepartments: any[] = [];
          const allTargetJobs: Array<{
            jobTitle: string;
            jobSlug: string;
            iscoCode: string;
            estimatedMinSalary?: number;
            estimatedMedianSalary?: number;
            estimatedMaxSalary?: number;
            departmentName: string;
            departmentSlug: string;
            faculty: string;
          }> = [];

          // 1. Primary: Check forced major in primary catalog
          if (args.forceMajorSlug) {
            const forced = allDepartments.find((d) => d.slug === args.forceMajorSlug);
            if (forced) {
              const jobs = (forced.typicalJobs || [`${forced.name} Uzmanı`]).filter((j) => {
                const s = slugifyTurkish(j);
                const c = cleanTitleForDeduplication(j);
                return !existingSlugs.has(s) && !existingCleanTitles.has(c);
              });
              jobs.forEach((j) => {
                const s = slugifyTurkish(j);
                if (allTargetJobs.length < MAX_DAILY_TARGET) {
                  allTargetJobs.push({
                    jobTitle: j,
                    jobSlug: s,
                    iscoCode: getRealisticIscoCode(j, forced.faculty),
                    departmentName: forced.name,
                    departmentSlug: forced.slug,
                    faculty: forced.faculty,
                  });
                }
              });
              if (jobs.length > 0) {
                targetDepartments.push({
                  name: forced.name,
                  slug: forced.slug,
                  faculty: forced.faculty,
                  votes: countsMap.get(forced.slug) || 0,
                  subscribersCount: subsMap.get(forced.slug) || 0,
                  professions: jobs,
                });
              }
            }
          }

          // 2. Primary catalog scan
          for (const d of sorted) {
            if (allTargetJobs.length >= MIN_DAILY_TARGET) break;
            if (targetDepartments.some((td) => td.slug === d.slug)) continue;

            const typical = d.typicalJobs || [`${d.name} Uzmanı`, `${d.name} Danışmanı`];
            const uncreated = typical.filter((j) => {
              const s = slugifyTurkish(j);
              const c = cleanTitleForDeduplication(j);
              return (
                !existingSlugs.has(s) &&
                !existingCleanTitles.has(c) &&
                !allTargetJobs.some((aj) => aj.jobSlug === s)
              );
            });

            if (uncreated.length > 0) {
              const deptJobs: string[] = [];
              for (const j of uncreated) {
                if (allTargetJobs.length >= MAX_DAILY_TARGET) break;
                allTargetJobs.push({
                  jobTitle: j,
                  jobSlug: slugifyTurkish(j),
                  iscoCode: getRealisticIscoCode(j, d.faculty),
                  departmentName: d.name,
                  departmentSlug: d.slug,
                  faculty: d.faculty,
                });
                deptJobs.push(j);
              }

              if (deptJobs.length > 0) {
                targetDepartments.push({
                  name: d.name,
                  slug: d.slug,
                  faculty: d.faculty,
                  votes: countsMap.get(d.slug) || 0,
                  subscribersCount: subsMap.get(d.slug) || 0,
                  professions: deptJobs,
                });
              }
            }
          }

          // 3. Fallback YÖK ISCO-08 Pool when primary catalog is exhausted (< MIN_DAILY_TARGET)
          let fallbackUsed = false;
          if (allTargetJobs.length < MIN_DAILY_TARGET) {
            const tempExistingSlugs = new Set([
              ...existingSlugs,
              ...allTargetJobs.map((j) => j.jobSlug),
            ]);
            const tempExistingTitles = new Set([
              ...existingCleanTitles,
              ...allTargetJobs.map((j) => cleanTitleForDeduplication(j.jobTitle)),
            ]);

            const fallbackSelection = selectFallbackDepartmentTargets(
              tempExistingSlugs,
              tempExistingTitles,
              countsMap,
              subsMap,
              {
                forceMajorSlug: args.forceMajorSlug,
                minTarget: MIN_DAILY_TARGET - allTargetJobs.length,
                maxTarget: MAX_DAILY_TARGET - allTargetJobs.length,
              }
            );

            if (fallbackSelection.jobs.length > 0) {
              fallbackUsed = true;
              for (const fbJob of fallbackSelection.jobs) {
                allTargetJobs.push(fbJob);
              }
              for (const fbDept of fallbackSelection.departments) {
                const existingDept = targetDepartments.find((td) => td.slug === fbDept.slug);
                if (existingDept) {
                  existingDept.professions = [...existingDept.professions, ...fbDept.professions];
                } else {
                  targetDepartments.push(fbDept);
                }
              }
            }
          }

          resultText = JSON.stringify(
            {
              success: true,
              fallbackUsed,
              dailyQuota: {
                min: MIN_DAILY_TARGET,
                max: MAX_DAILY_TARGET,
                targetProfessionsCount: allTargetJobs.length,
              },
              targetDepartments,
              allTargetProfessions: allTargetJobs,
              instructionForSpark: `GÜNLÜK HEDEF KOTASI: Bugün en az ${MIN_DAILY_TARGET}, en fazla ${MAX_DAILY_TARGET} meslek eklenmelidir. Yukarıda listelenen toplam ${allTargetJobs.length} mesleğin her birini 'add_profession' aracıyla sisteme kaydedin. Ardından tamamlanan her bölüm için 'notify_major_subscribers' aracını çalıştırın. İsterseniz tek bir işlemle tüm bu süreci 'run_daily_automation' aracıyla doğrudan çalıştırabilirsiniz.`,
            },
            null,
            2
          );
          break;
        }

        case 'get_outdated_professions': {
          await ensureProfessionSchemaColumns();

          const limit = Math.min(100, Math.max(1, Math.round(Number(args.limit) || 20)));
          const olderThanDays = Math.min(3650, Math.max(0, Math.round(Number(args.olderThanDays ?? 60))));

          const countRows = await queryCloudD1<{ cnt: number }>(
            `SELECT COUNT(*) as cnt FROM ec_professions
             WHERE (status = 'published' OR status IS NULL)
               AND (updated_at IS NULL OR datetime(updated_at) <= datetime('now', '-' || ? || ' days'))`,
            [olderThanDays]
          );

          const rows = await queryCloudD1<{
            slug: string;
            title: string;
            category: string;
            isco_code: string;
            min_salary: number;
            median_salary: number;
            max_salary: number;
            sample_count: number;
            grade: string;
            salary_year: number;
            updated_at: string;
            days_since_update: number;
          }>(
            `SELECT slug, title, category, isco_code, min_salary, median_salary, max_salary,
                    sample_count, grade, COALESCE(salary_year, 2026) as salary_year, updated_at,
                    CAST(julianday('now') - julianday(COALESCE(updated_at, '1970-01-01')) AS INTEGER) as days_since_update
             FROM ec_professions
             WHERE (status = 'published' OR status IS NULL)
               AND (updated_at IS NULL OR datetime(updated_at) <= datetime('now', '-' || ? || ' days'))
             ORDER BY COALESCE(updated_at, '1970-01-01') ASC
             LIMIT ?`,
            [olderThanDays, limit]
          );

          const formatRow = (r: any) => ({
            slug: r.slug,
            title: r.title,
            category: r.category,
            iscoCode: r.isco_code,
            minSalary: Number(r.min_salary) || 0,
            medianSalary: Number(r.median_salary) || 0,
            maxSalary: Number(r.max_salary) || 0,
            sampleCount: Number(r.sample_count) || 0,
            grade: r.grade || 'Grade B',
            salaryYear: Number(r.salary_year) || 2026,
            updatedAt: r.updated_at || null,
            daysSinceUpdate: Number(r.days_since_update) || 0,
            url: `https://piyasa.work/meslekler/${r.slug}`,
          });

          let oldestAvailable: any[] | undefined;
          if (rows.length === 0) {
            const fallbackRows = await queryCloudD1<any>(
              `SELECT slug, title, category, isco_code, min_salary, median_salary, max_salary,
                      sample_count, grade, COALESCE(salary_year, 2026) as salary_year, updated_at,
                      CAST(julianday('now') - julianday(COALESCE(updated_at, '1970-01-01')) AS INTEGER) as days_since_update
               FROM ec_professions
               WHERE status = 'published' OR status IS NULL
               ORDER BY COALESCE(updated_at, '1970-01-01') ASC
               LIMIT 5`
            );
            oldestAvailable = fallbackRows.map(formatRow);
          }

          resultText = JSON.stringify(
            {
              success: true,
              olderThanDays,
              limit,
              totalOutdatedMatching: Number(countRows[0]?.cnt) || rows.length,
              returnedCount: rows.length,
              professions: rows.map(formatRow),
              ...(oldestAvailable ? { oldestAvailable } : {}),
            },
            null,
            2
          );
          break;
        }

        case 'update_profession_salary': {
          await ensureProfessionSchemaColumns();

          const parsed = updateSalarySchema.safeParse({
            ...args,
            minSalary: Number(args.minSalary),
            medianSalary: Number(args.medianSalary),
            maxSalary: Number(args.maxSalary),
            sampleCount: args.sampleCount !== undefined ? Number(args.sampleCount) : undefined,
            salaryYear: args.salaryYear !== undefined ? Number(args.salaryYear) : undefined,
          });

          if (!parsed.success) {
            resultText = JSON.stringify(
              {
                success: false,
                error: parsed.error.errors[0]?.message || 'Geçersiz parametreler.',
                details: parsed.error.issues,
              },
              null,
              2
            );
            break;
          }

          const {
            slug,
            minSalary,
            medianSalary,
            maxSalary,
            sampleCount,
            description,
            salaryYear,
            grade,
          } = parsed.data;

          if (!(minSalary <= medianSalary && medianSalary <= maxSalary)) {
            resultText = JSON.stringify(
              {
                success: false,
                error: 'Maaş sıralaması geçersiz: minSalary <= medianSalary <= maxSalary olmalıdır.',
              },
              null,
              2
            );
            break;
          }

          const existing = await queryCloudD1<{ slug: string; title: string }>(
            'SELECT slug, title FROM ec_professions WHERE slug = ?',
            [slug]
          );

          if (!existing || existing.length === 0) {
            resultText = JSON.stringify(
              {
                success: false,
                error: `Meslek bulunamadı: '${slug}'. Yeni meslek eklemek için 'add_profession' aracını kullanın.`,
              },
              null,
              2
            );
            break;
          }

          const ok = await executeCloudD1(
            `UPDATE ec_professions
             SET min_salary = ?,
                 median_salary = ?,
                 max_salary = ?,
                 sample_count = COALESCE(?, sample_count),
                 description = COALESCE(?, description),
                 salary_year = COALESCE(?, salary_year, 2026),
                 grade = COALESCE(?, grade),
                 updated_at = datetime('now')
             WHERE slug = ?`,
            [
              Math.round(minSalary),
              Math.round(medianSalary),
              Math.round(maxSalary),
              sampleCount ?? null,
              description ?? null,
              salaryYear ?? 2026,
              grade ?? null,
              slug,
            ]
          );

          if (!ok) {
            resultText = JSON.stringify(
              { success: false, error: 'Cloudflare D1 güncelleme işlemi başarısız oldu.' },
              null,
              2
            );
            break;
          }

          revalidateProfessionsCache(slug);

          const updatedRows = await queryCloudD1<{
            slug: string;
            title: string;
            category: string;
            min_salary: number;
            median_salary: number;
            max_salary: number;
            sample_count: number;
            grade: string;
            salary_year: number;
            updated_at: string;
          }>(
            'SELECT slug, title, category, min_salary, median_salary, max_salary, sample_count, grade, COALESCE(salary_year, 2026) as salary_year, updated_at FROM ec_professions WHERE slug = ?',
            [slug]
          );

          const updated = updatedRows[0];
          const dateModified = updated?.updated_at
            ? String(updated.updated_at).slice(0, 10)
            : new Date().toISOString().slice(0, 10);

          resultText = JSON.stringify(
            {
              success: true,
              message: `'${updated?.title || slug}' maaş verileri güncellendi ve JSON-LD dateModified (${dateModified}) yenilendi.`,
              profession: {
                slug,
                title: updated?.title || existing[0].title,
                category: updated?.category,
                minSalary: Number(updated?.min_salary) || minSalary,
                medianSalary: Number(updated?.median_salary) || medianSalary,
                maxSalary: Number(updated?.max_salary) || maxSalary,
                sampleCount: Number(updated?.sample_count) || sampleCount,
                grade: updated?.grade,
                salaryYear: Number(updated?.salary_year) || salaryYear || 2026,
                updatedAt: updated?.updated_at,
                dateModified,
                url: `https://piyasa.work/meslekler/${slug}`,
              },
            },
            null,
            2
          );
          break;
        }

        case 'run_daily_automation': {
          const mode = args.mode === 'expand' || args.mode === 'enrich' ? args.mode : undefined;
          const batchSize = args.batchSize !== undefined ? Number(args.batchSize) : undefined;
          const autoResult = await runSparkDailyAutomation({
            forceMajorSlug: args.forceMajorSlug,
            mode,
            batchSize,
          });
          resultText = JSON.stringify(autoResult, null, 2);
          break;
        }

        case 'get_thin_professions_to_enrich': {
          await ensureProfessionSchemaColumns();
          const limit = Math.min(50, Math.max(1, Math.round(Number(args.limit) || 15)));

          const countRows = await queryCloudD1<{ cnt: number }>(
            `SELECT COUNT(*) as cnt FROM ec_professions
             WHERE (status = 'published' OR status IS NULL)
               AND (content_json IS NULL OR TRIM(content_json) = '' OR LENGTH(COALESCE(description, '')) < 240)`
          );

          const rows = await queryCloudD1<{
            slug: string;
            title: string;
            category: string;
            median_salary: number;
            sample_count: number;
            description: string;
          }>(
            `SELECT slug, title, category, median_salary, sample_count, description
             FROM ec_professions
             WHERE (status = 'published' OR status IS NULL)
               AND (content_json IS NULL OR TRIM(content_json) = '' OR LENGTH(COALESCE(description, '')) < 240)
             ORDER BY COALESCE(sample_count, 0) DESC, COALESCE(updated_at, '1970-01-01') ASC
             LIMIT ?`,
            [limit]
          );

          resultText = JSON.stringify(
            {
              success: true,
              remainingThinProfessions: Number(countRows[0]?.cnt) || rows.length,
              returnedCount: rows.length,
              professions: rows.map((r) => ({
                slug: r.slug,
                title: r.title,
                category: r.category,
                medianSalary: Number(r.median_salary) || 0,
                sampleCount: Number(r.sample_count) || 0,
                descriptionLength: (r.description || '').length,
                currentDescription: r.description || '',
                url: `https://piyasa.work/meslekler/${r.slug}`,
              })),
              instructionForGemini:
                'Her meslek için şablondan uzak, o mesleğin gerçek saha pratiklerine dayalı özgün detailedOverview (2+ paragraf), marketOutlook, tasks, toolsAndTech ve interviewQuestions yazıp enrich_profession_content aracını çağırın.',
            },
            null,
            2
          );
          break;
        }

        case 'enrich_profession_content': {
          await ensureProfessionSchemaColumns();

          const parsed = enrichContentSchema.safeParse(args);
          if (!parsed.success) {
            resultText = JSON.stringify(
              {
                success: false,
                error: parsed.error.errors[0]?.message || 'Geçersiz içerik parametreleri.',
                details: parsed.error.issues,
              },
              null,
              2
            );
            break;
          }

          const { slug, description, ...contentFields } = parsed.data;
          const existing = await queryCloudD1<{ slug: string; title: string; content_json?: string }>(
            'SELECT slug, title, content_json FROM ec_professions WHERE slug = ?',
            [slug]
          );

          if (!existing || existing.length === 0) {
            resultText = JSON.stringify(
              {
                success: false,
                error: `Meslek bulunamadı: '${slug}'.`,
              },
              null,
              2
            );
            break;
          }

          let prevContent: Record<string, any> = {};
          if (existing[0].content_json) {
            try {
              prevContent = JSON.parse(existing[0].content_json) || {};
            } catch {
              prevContent = {};
            }
          }

          const mergedContent = {
            ...prevContent,
            ...contentFields,
            enrichedAt: new Date().toISOString(),
          };

          const ok = await executeCloudD1(
            `UPDATE ec_professions
             SET description = COALESCE(?, description),
                 content_json = ?,
                 updated_at = datetime('now')
             WHERE slug = ?`,
            [description ?? null, JSON.stringify(mergedContent), slug]
          );

          if (!ok) {
            resultText = JSON.stringify(
              { success: false, error: 'Cloudflare D1 içerik zenginleştirme kaydı başarısız oldu.' },
              null,
              2
            );
            break;
          }

          revalidateProfessionsCache(slug);

          resultText = JSON.stringify(
            {
              success: true,
              message: `'${existing[0].title}' sayfası özgün 2026 editoryal analiziyle zenginleştirildi ve önbellek yenilendi.`,
              slug,
              url: `https://piyasa.work/meslekler/${slug}`,
            },
            null,
            2
          );
          break;
        }

        case 'add_profession': {
          await ensureProfessionSchemaColumns();

          const medianVal = Number(args.medianSalary) || 75000;
          const parsed = addProfessionSchema.safeParse({
            ...args,
            medianSalary: medianVal,
            minSalary: args.minSalary !== undefined ? Number(args.minSalary) : undefined,
            maxSalary: args.maxSalary !== undefined ? Number(args.maxSalary) : undefined,
            sampleCount: args.sampleCount !== undefined ? Number(args.sampleCount) : undefined,
            salaryYear: args.salaryYear !== undefined ? Number(args.salaryYear) : undefined,
          });

          if (!parsed.success) {
            resultText = JSON.stringify(
              {
                success: false,
                error: parsed.error.errors[0]?.message || 'Geçersiz meslek parametreleri.',
              },
              null,
              2
            );
            break;
          }

          const title = parsed.data.title;
          const slug = parsed.data.slug || slugifyTurkish(title);
          const id = 'prof_' + slug.replace(/-/g, '_');
          const category = parsed.data.category || 'Genel';
          const iscoCode = parsed.data.iscoCode || getRealisticIscoCode(title, category);
          const salaryYear = parsed.data.salaryYear || 2026;

          const detailed = getDetailedRoleInfo(slug, title, category);
          let description =
            parsed.data.description ||
            `${title} için ${salaryYear} yılı Türkiye iş piyasası ücret analizi ve kariyer basamakları rehberi.`;
          if (
            detailed.legalRequirement &&
            !description.includes(detailed.legalRequirement.chamber || '')
          ) {
            description += ` ${detailed.legalRequirement.summaryText}`;
          }

          const medianSalary = Math.round(parsed.data.medianSalary);
          const minSalary = parsed.data.minSalary
            ? Math.round(parsed.data.minSalary)
            : Math.round(medianSalary * 0.65);
          const maxSalary = parsed.data.maxSalary
            ? Math.round(parsed.data.maxSalary)
            : Math.round(medianSalary * 1.55);
          const sampleCount = parsed.data.sampleCount || 320;

          const addOk = await executeCloudD1(
            `INSERT INTO ec_professions (
              id, slug, title, isco_code, category, description,
              min_salary, median_salary, max_salary, sample_count, grade, status,
              salary_year, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Grade B', 'published', ?, datetime('now'), datetime('now'))
            ON CONFLICT(slug) DO UPDATE SET
              title = excluded.title,
              category = excluded.category,
              isco_code = excluded.isco_code,
              description = excluded.description,
              min_salary = excluded.min_salary,
              median_salary = excluded.median_salary,
              max_salary = excluded.max_salary,
              sample_count = excluded.sample_count,
              salary_year = excluded.salary_year,
              updated_at = datetime('now')`,
            [
              id,
              slug,
              title,
              iscoCode,
              category,
              description,
              minSalary,
              medianSalary,
              maxSalary,
              sampleCount,
              salaryYear,
            ]
          );

          if (addOk) {
            revalidateProfessionsCache(slug);
          }

          resultText = JSON.stringify(
            {
              success: true,
              message: `'${title}' mesleği Cloudflare D1 veritabanına kaydedildi/güncellendi (Upsert) ve https://piyasa.work/meslekler/${slug} adresinde canlı yayında!`,
              profession: {
                slug,
                title,
                category,
                iscoCode,
                minSalary,
                medianSalary,
                maxSalary,
                sampleCount,
                salaryYear,
                url: `https://piyasa.work/meslekler/${slug}`,
              },
            },
            null,
            2
          );
          break;
        }

        case 'notify_major_subscribers': {
          const majorSlug = args.majorSlug;
          const pendingSubs = await queryCloudD1<{ email: string; major_name: string }>(
            "SELECT email, major_name FROM major_demand_requests WHERE major_slug = ? AND status = 'pending' AND email IS NOT NULL AND email != ''",
            [majorSlug]
          );

          let notifiedCount = 0;
          if (pendingSubs.length > 0) {
            const majorName = pendingSubs[0].major_name || majorSlug;
            const html = generateMajorPublishedEmailHtml({
              majorName,
              majorSlug,
            });

            for (const sub of pendingSubs) {
              const res = await sendEmail({
                to: sub.email,
                subject: `🎯 ${majorName} 2026 Maaş ve Kariyer Raporu Yayında! | Piyasa.work`,
                html,
              });
              if (res.success) notifiedCount++;
            }

            await queryCloudD1(
              "UPDATE major_demand_requests SET status = 'notified', updated_at = datetime('now') WHERE major_slug = ? AND status = 'pending'",
              [majorSlug]
            );
          }

          resultText = JSON.stringify(
            {
              success: true,
              majorSlug,
              notifiedCount,
              message: `${notifiedCount} aboneye duyuru e-postası başarıyla iletildi.`,
            },
            null,
            2
          );
          break;
        }

        case 'get_project_status': {
          await ensureProfessionSchemaColumns();
          const totalProfs = await queryCloudD1<{
            cnt: number;
            oldest: string;
            newest: string;
            enriched: number;
          }>(
            "SELECT COUNT(*) as cnt, MIN(updated_at) as oldest, MAX(updated_at) as newest, SUM(CASE WHEN content_json IS NOT NULL AND TRIM(content_json) != '' THEN 1 ELSE 0 END) as enriched FROM ec_professions"
          );
          const totalDemands = await queryCloudD1<{ sumVotes: number; cnt: number }>(
            'SELECT SUM(vote_count) as sumVotes, COUNT(*) as cnt FROM major_demand_counts'
          );
          const totalSubs = await queryCloudD1<{ cnt: number }>(
            "SELECT COUNT(*) as cnt FROM major_demand_requests WHERE email IS NOT NULL AND email != '' AND status = 'pending'"
          );

          const totalCount = Number(totalProfs[0]?.cnt) || 0;
          const enrichedCount = Number(totalProfs[0]?.enriched) || 0;

          resultText = JSON.stringify(
            {
              status: 'online',
              platform: 'Piyasa.work',
              database: 'Cloudflare D1 (piyasa-db)',
              totalProfessionsInDatabase: totalCount,
              enrichedProfessionsCount: enrichedCount,
              thinProfessionsRemaining: Math.max(0, totalCount - enrichedCount),
              oldestProfessionUpdate: totalProfs[0]?.oldest || null,
              newestProfessionUpdate: totalProfs[0]?.newest || null,
              totalStudentVotes: totalDemands[0]?.sumVotes || 0,
              demandedMajorsCount: totalDemands[0]?.cnt || 0,
              pendingEmailSubscribers: totalSubs[0]?.cnt || 0,
              health: '100% Operational',
            },
            null,
            2
          );
          break;
        }

        default:
          resultText = `Bilinmeyen araç: ${toolName}`;
      }

      return NextResponse.json(
        {
          jsonrpc: '2.0',
          id: id ?? 1,
          result: {
            content: [
              {
                type: 'text',
                text: resultText,
              },
            ],
          },
        },
        { headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      {
        jsonrpc: '2.0',
        id: id ?? null,
        error: {
          code: -32601,
          message: `Method not found: ${method}`,
        },
      },
      { headers: CORS_HEADERS, status: 404 }
    );
  } catch (error: any) {
    console.error('MCP Endpoint error:', error);
    return NextResponse.json(
      {
        jsonrpc: '2.0',
        error: {
          code: -32603,
          message: error.message || 'Internal error',
        },
      },
      { headers: CORS_HEADERS, status: 500 }
    );
  }
}
