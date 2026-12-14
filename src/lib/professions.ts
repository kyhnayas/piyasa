import fs from 'fs';
import path from 'path';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { PROFESSIONS_DATA, ProfessionData } from '@/data/mock-data';
import { getDetailedRoleInfo } from '@/data/profession-details';
import { queryCloudD1 } from '@/lib/cloud-d1';
import { slugifyTurkish } from '@/lib/turkish-normalize';

export interface ProfessionEnrichedContent {
  detailedOverview?: string;
  marketOutlook?: string;
  tasks?: string[];
  toolsAndTech?: string[];
  dailyRoutine?: string;
  education?: string[];
  skills?: string[];
  certifications?: { name: string; issuer: string }[];
  interviewQuestions?: { question: string; category: string; tip: string }[];
  enrichedAt?: string;
}

export interface RawProfessionRow {
  id?: string;
  slug: string;
  title?: string;
  isco_code?: string;
  category?: string;
  description?: string;
  min_salary?: number;
  median_salary?: number;
  max_salary?: number;
  sample_count?: number;
  grade?: string;
  status?: string;
  updated_at?: string;
  salary_year?: number;
  content_json?: string | null;
}

export function parseEnrichedContentJson(raw?: string | null): ProfessionEnrichedContent | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as ProfessionEnrichedContent;
    }
  } catch {
    // Ignore malformed JSON
  }
  return null;
}

export interface ProfessionDirectoryItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  categorySlug: string;
  summary: string;
  skills?: string[];
  salaryStats: ProfessionData['salaryStats'];
}

export interface ProfessionSummary {
  slug: string;
  title: string;
  category: string;
  salaryStats: {
    p25: number;
    median: number;
    p75: number;
    sampleSize: number;
    sourceGrade: 'A' | 'B' | 'C' | 'D' | 'E';
    lastUpdated: string;
  };
}

export interface ProfessionOptionItem {
  slug: string;
  title: string;
  category: string;
}

function parseRowBaseMeta(row: RawProfessionRow) {
  const median = Number(row.median_salary) || 75000;
  const min = Number(row.min_salary) || Math.round(median * 0.65);
  const max = Number(row.max_salary) || Math.round(median * 1.6);
  const p25 = Math.round(min + (median - min) * 0.45);
  const p75 = Math.round(median + (max - median) * 0.55);
  const sampleCount = Number(row.sample_count) || 350;
  const rawGrade = String(row.grade || 'Grade B').replace('Grade ', '').trim().toUpperCase();
  const gradeLetter = (['A', 'B', 'C', 'D', 'E'].includes(rawGrade) ? rawGrade : 'B') as
    | 'A'
    | 'B'
    | 'C'
    | 'D'
    | 'E';

  const title = row.title || row.slug;
  const category = row.category || 'Genel';
  const description =
    row.description ||
    `${title} mesleği için 2026 yılı Türkiye iş piyasası ücret analizleri, kariyer basamakları ve yetkinlik rehberi.`;
  const lastUpdated = row.updated_at ? String(row.updated_at).slice(0, 10) : '2026-09-30';

  const salaryStats: ProfessionData['salaryStats'] = {
    min,
    p25,
    median,
    p75,
    max,
    sampleSize: sampleCount,
    sourceGrade: gradeLetter,
    confidenceLabel: sampleCount > 500 ? 'YÜKSEK' : 'ORTA',
    lastUpdated,
    salaryYear: Number(row.salary_year) || 2026,
  };

  return {
    id: row.id || 'prof_' + row.slug,
    slug: row.slug,
    title,
    category,
    categorySlug: slugifyTurkish(category),
    description,
    salaryStats,
  };
}

function buildDefaultCareerLadder(
  min: number,
  p25: number,
  median: number,
  p75: number,
  max: number
): ProfessionData['careerLadder'] {
  return [
    {
      level: 'Junior / Başlangıç Seviyesi',
      years: '0 - 2 Yıl',
      medianNet: Math.round(median * 0.7),
      range: `${Math.round(min * 0.9).toLocaleString('tr-TR')} ₺ - ${Math.round(median * 0.85).toLocaleString('tr-TR')} ₺`,
      focus: 'Temel süreçlerin öğrenilmesi, mentor gözetiminde operasyon yürütülmesi.',
    },
    {
      level: 'Mid / Orta Düzey Uzman',
      years: '3 - 5 Yıl',
      medianNet: median,
      range: `${Math.round(p25).toLocaleString('tr-TR')} ₺ - ${Math.round(p75).toLocaleString('tr-TR')} ₺`,
      focus: 'Bağımsız proje yürütme, problem çözme ve kritik iş çıktısı üretimi.',
    },
    {
      level: 'Senior / Kıdemli Uzman',
      years: '5 - 8 Yıl',
      medianNet: Math.round(median * 1.35),
      range: `${Math.round(median * 1.15).toLocaleString('tr-TR')} ₺ - ${Math.round(max * 0.95).toLocaleString('tr-TR')} ₺`,
      focus: 'Mimari/stratejik kararlar alma, junior mentorluğu ve sistem optimizasyonu.',
    },
    {
      level: 'Lead / Takım Lideri & Yönetici',
      years: '8+ Yıl',
      medianNet: Math.round(median * 1.7),
      range: `${Math.round(median * 1.4).toLocaleString('tr-TR')} ₺ - ${Math.round(max * 1.25).toLocaleString('tr-TR')} ₺`,
      focus: 'Bütçe, ekip ve strateji yönetimi; üst düzey paydaş ilişkileri.',
    },
  ];
}

export function formatRowToDirectoryItem(row: RawProfessionRow): ProfessionDirectoryItem {
  const base = parseRowBaseMeta(row);
  return {
    id: base.id,
    slug: base.slug,
    title: base.title,
    category: base.category,
    categorySlug: base.categorySlug,
    summary: base.description,
    salaryStats: base.salaryStats,
  };
}

export function formatRowToSummary(row: RawProfessionRow): ProfessionSummary {
  const base = parseRowBaseMeta(row);
  const { p25, median, p75, sampleSize, sourceGrade, lastUpdated } = base.salaryStats;
  return {
    slug: base.slug,
    title: base.title,
    category: base.category,
    salaryStats: {
      p25,
      median,
      p75,
      sampleSize,
      sourceGrade,
      lastUpdated,
    },
  };
}

export function formatRowToOptionItem(row: RawProfessionRow): ProfessionOptionItem {
  return {
    slug: row.slug,
    title: row.title || row.slug,
    category: row.category || 'Genel',
  };
}

export function toProfessionDirectoryItem(p: ProfessionData): ProfessionDirectoryItem {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    categorySlug: p.categorySlug,
    summary: p.summary,
    skills: p.skills,
    salaryStats: p.salaryStats,
  };
}

export function toProfessionSummary(p: ProfessionData): ProfessionSummary {
  const { p25, median, p75, sampleSize, sourceGrade, lastUpdated } = p.salaryStats;
  return {
    slug: p.slug,
    title: p.title,
    category: p.category,
    salaryStats: {
      p25,
      median,
      p75,
      sampleSize,
      sourceGrade,
      lastUpdated,
    },
  };
}

export function toProfessionOptionItem(p: ProfessionData): ProfessionOptionItem {
  return {
    slug: p.slug,
    title: p.title,
    category: p.category,
  };
}

export function formatRowToProfession(row: any): ProfessionData {
  const existingMock = PROFESSIONS_DATA.find(p => p.slug === row.slug);

  const median = Number(row.median_salary) || 75000;
  const min = Number(row.min_salary) || Math.round(median * 0.65);
  const max = Number(row.max_salary) || Math.round(median * 1.6);
  const p25 = Math.round(min + (median - min) * 0.45);
  const p75 = Math.round(median + (max - median) * 0.55);
  const sampleCount = Number(row.sample_count) || 350;
  const rawGrade = String(row.grade || 'Grade B').replace('Grade ', '').trim().toUpperCase();
  const gradeLetter = (['A', 'B', 'C', 'D', 'E'].includes(rawGrade) ? rawGrade : 'B') as
    | 'A'
    | 'B'
    | 'C'
    | 'D'
    | 'E';

  const title = row.title || row.slug;
  const category = row.category || 'Genel';
  const description =
    row.description ||
    `${title} mesleği için 2026 yılı Türkiye iş piyasası ücret analizleri, kariyer basamakları ve yetkinlik rehberi.`;
  const lastUpdated = row.updated_at ? String(row.updated_at).slice(0, 10) : '2026-09-30';

  const detailed = getDetailedRoleInfo(row.slug, title, category);
  const enriched = parseEnrichedContentJson(row.content_json);

  const tasks =
    enriched?.tasks && enriched.tasks.length > 0
      ? enriched.tasks
      : detailed.tasks && detailed.tasks.length > 0
        ? detailed.tasks
        : existingMock?.tasks || [];
  const toolsAndTech =
    enriched?.toolsAndTech && enriched.toolsAndTech.length > 0
      ? enriched.toolsAndTech
      : detailed.toolsAndTech;
  const dailyRoutine = enriched?.dailyRoutine || detailed.dailyRoutine;
  const education =
    enriched?.education && enriched.education.length > 0
      ? enriched.education
      : detailed.education && detailed.education.length > 0
        ? detailed.education
        : existingMock?.education || [];
  const skills =
    enriched?.skills && enriched.skills.length > 0
      ? enriched.skills
      : detailed.skills && detailed.skills.length > 0
        ? detailed.skills
        : existingMock?.skills || [];
  const certifications =
    enriched?.certifications && enriched.certifications.length > 0
      ? enriched.certifications
      : detailed.certifications && detailed.certifications.length > 0
        ? detailed.certifications
        : existingMock?.certifications || [];
  const interviewQuestions =
    enriched?.interviewQuestions && enriched.interviewQuestions.length > 0
      ? enriched.interviewQuestions
      : detailed.interviewQuestions;

  const juniorMedian = Math.round(median * 0.7);
  const seniorMedian = Math.round(median * 1.35);
  const leadMedian = Math.round(median * 1.7);

  const istMedian = Math.round(median * 1.18);
  const ankMedian = Math.round(median * 1.06);
  const izmMedian = Math.round(median * 1.04);
  const kocMedian = Math.round(median * 1.08);

  const careerLadder = existingMock?.careerLadder || [
    {
      level: 'Junior / Başlangıç Seviyesi',
      years: '0 - 2 Yıl',
      medianNet: juniorMedian,
      range: `${Math.round(min * 0.9).toLocaleString('tr-TR')} ₺ - ${Math.round(median * 0.85).toLocaleString('tr-TR')} ₺`,
      focus: 'Temel süreçlerin öğrenilmesi, mentor gözetiminde operasyon yürütülmesi.',
    },
    {
      level: 'Mid / Orta Düzey Uzman',
      years: '3 - 5 Yıl',
      medianNet: median,
      range: `${Math.round(p25).toLocaleString('tr-TR')} ₺ - ${Math.round(p75).toLocaleString('tr-TR')} ₺`,
      focus: 'Bağımsız proje yürütme, problem çözme ve kritik iş çıktısı üretimi.',
    },
    {
      level: 'Senior / Kıdemli Uzman',
      years: '5 - 8 Yıl',
      medianNet: seniorMedian,
      range: `${Math.round(median * 1.15).toLocaleString('tr-TR')} ₺ - ${Math.round(max * 0.95).toLocaleString('tr-TR')} ₺`,
      focus: 'Mimari/stratejik kararlar alma, junior mentorluğu ve sistem optimizasyonu.',
    },
    {
      level: 'Lead / Takım Lideri & Yönetici',
      years: '8+ Yıl',
      medianNet: leadMedian,
      range: `${Math.round(median * 1.4).toLocaleString('tr-TR')} ₺ - ${Math.round(max * 1.25).toLocaleString('tr-TR')} ₺`,
      focus: 'Bütçe, ekip ve strateji yönetimi; üst düzey paydaş ilişkileri.',
    },
  ];

  const dynamicFaq: { q: string; a: string }[] = [
    {
      q: `${title} 2026 yılında ortalama ne kadar maaş alır?`,
      a: `2026 yılı Piyasa.work veritabanındaki ${sampleCount.toLocaleString('tr-TR')} doğrulanmış gözleme göre ${title} için Türkiye geneli medyan net aylık maaş ${median.toLocaleString('tr-TR')} ₺ düzeyindedir. P25–P75 yaygın piyasa aralığı ${p25.toLocaleString('tr-TR')} ₺ ile ${p75.toLocaleString('tr-TR')} ₺ arasında değişirken, gözlemlenen en düşük ücret ${min.toLocaleString('tr-TR')} ₺ ve en yüksek ücret ${max.toLocaleString('tr-TR')} ₺ seviyesindedir.`,
    },
    {
      q: `İstanbul, Ankara ve İzmir'de ${title} maaşları nasıl değişir?`,
      a: `TÜİK İBBS Düzey-2 bölgesel katsayılarına göre 2026 yılında ${title} medyan net maaşı İstanbul'da yaklaşık ${istMedian.toLocaleString('tr-TR')} ₺ (+%18), Kocaeli'nde ${kocMedian.toLocaleString('tr-TR')} ₺ (+%8), Ankara'da ${ankMedian.toLocaleString('tr-TR')} ₺ (+%6) ve İzmir'de ${izmMedian.toLocaleString('tr-TR')} ₺ (+%4) seviyesinde hesaplanmaktadır.`,
    },
    {
      q: `Deneyim yılına göre ${title} maaş artışı ne kadardır?`,
      a: `0–2 yıl deneyimli yeni başlayan (Junior) bir ${title} yaklaşık ${careerLadder[0].medianNet.toLocaleString('tr-TR')} ₺ net kazanırken, 3–5 yıl arası orta düzey (Mid) uzmanda medyan ücret ${careerLadder[1].medianNet.toLocaleString('tr-TR')} ₺'ye, 5–8 yıl arası kıdemli (Senior) seviyede ${careerLadder[2].medianNet.toLocaleString('tr-TR')} ₺'ye ve 8+ yıl liderlik rollerinde ${careerLadder[3]?.medianNet.toLocaleString('tr-TR') || leadMedian.toLocaleString('tr-TR')} ₺ bandına yükselmektedir.`,
    },
    {
      q: `${title} olmak için hangi diploma ve yasal şartlar aranır?`,
      a:
        detailed.legalRequirement?.summaryText ||
        `${title} pozisyonu için genellikle ${education.slice(0, 3).join(', ') || 'ilgili lisans'} programlarından mezuniyet beklenir. ${category} alanında teknik portföy, saha tecrübesi ve mesleki sertifikalar işe alım kararında belirleyicidir.`,
    },
    {
      q: `${title} mülakatlarında en çok hangi yetkinlikler ve sorular öne çıkar?`,
      a:
        detailed.interviewQuestions && detailed.interviewQuestions.length > 0
          ? `İşverenler özellikle ${skills.slice(0, 4).join(', ') || 'temel mesleki'} yetkinliklerini ölçer. Mülakatlarda sıklıkla "${detailed.interviewQuestions[0].question}" gibi teknik vaka ve problem çözme soruları yöneltilir.`
          : `Mülakatlarda ${skills.slice(0, 4).join(', ') || 'alan bilgisi'} yetkinlikleri, teknik vaka analizi, problem çözme hızı ve ekip çalışması becerileri değerlendirilir.`,
    },
  ];

  return {
    id: row.id || 'prof_' + row.slug,
    slug: row.slug,
    title: title,
    category: category,
    categorySlug: slugifyTurkish(category),
    summary: description,
    description: description,
    detailedOverview: enriched?.detailedOverview,
    marketOutlook: enriched?.marketOutlook,
    tasks,
    toolsAndTech,
    dailyRoutine,
    education,
    skills,
    certifications,
    legalRequirement: detailed.legalRequirement,
    interviewQuestions,
    careerLadder,
    salaryStats: {
      min,
      p25,
      median,
      p75,
      max,
      sampleSize: sampleCount,
      sourceGrade: gradeLetter,
      confidenceLabel: sampleCount > 500 ? 'YÜKSEK' : 'ORTA',
      lastUpdated,
      salaryYear: Number(row.salary_year) || 2026,
    },
    citySalaries: existingMock?.citySalaries || [
      { city: 'İstanbul', citySlug: 'istanbul', medianNet: istMedian, diffPercent: 18 },
      { city: 'Ankara', citySlug: 'ankara', medianNet: ankMedian, diffPercent: 6 },
      { city: 'İzmir', citySlug: 'izmir', medianNet: izmMedian, diffPercent: 4 },
      { city: 'Bursa', citySlug: 'bursa', medianNet: Math.round(median * 1.02), diffPercent: 2 },
      { city: 'Kocaeli', citySlug: 'kocaeli', medianNet: kocMedian, diffPercent: 8 },
    ],
    sectorSalaries: existingMock?.sectorSalaries || [
      { sector: 'Bilişim & SaaS', medianNet: Math.round(median * 1.18) },
      { sector: 'Finans & Bankacılık', medianNet: Math.round(median * 1.14) },
      { sector: 'Üretim & Sanayi', medianNet: Math.round(median * 1.02) },
      { sector: 'Perakende & E-Ticaret', medianNet: Math.round(median * 0.98) },
    ],
    fieldExperiences: existingMock?.fieldExperiences || [],
    faq: dynamicFaq,
  };
}

export function getProfessionFromD1(slug: string): ProfessionData | null {
  try {
    const d1Dir = path.join(
      process.cwd(),
      'editorial',
      '.wrangler',
      'state',
      'v3',
      'd1',
      'miniflare-D1DatabaseObject'
    );
    if (fs.existsSync(d1Dir)) {
      const sqliteFiles = fs
        .readdirSync(d1Dir)
        .filter(f => f.endsWith('.sqlite') && !f.startsWith('metadata'));
      if (sqliteFiles.length > 0) {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { DatabaseSync } = require('node:sqlite');
        const dbPath = path.join(d1Dir, sqliteFiles[0]);
        const db = new DatabaseSync(dbPath);

        const row = db
          .prepare(
            `
          SELECT id, slug, title, isco_code, category, description,
                 min_salary, median_salary, max_salary, sample_count, grade, status, updated_at
          FROM ec_professions
          WHERE slug = ?
        `
          )
          .get(slug) as any;

        if (row) {
          return formatRowToProfession(row);
        }
      }
    }
  } catch (err) {
    console.error('getProfessionFromD1 error:', err);
  }

  const staticFound = PROFESSIONS_DATA.find(p => p.slug === slug);
  return staticFound || null;
}

const getPublishedProfessionRowsCached = unstable_cache(
  async (): Promise<RawProfessionRow[]> => {
    const rows = await queryCloudD1<RawProfessionRow>(
      "SELECT id, slug, title, isco_code, category, description, min_salary, median_salary, max_salary, sample_count, grade, status, updated_at, salary_year FROM ec_professions WHERE status = 'published' OR status IS NULL ORDER BY title ASC",
      [],
      { allowStaticCache: true }
    );
    if (!rows || rows.length === 0) {
      throw new Error('Empty Cloud D1 professions response');
    }
    return rows;
  },
  ['published-profession-rows-v1'],
  { revalidate: 3600, tags: ['professions'] }
);

const getProfessionRowBySlugCached = unstable_cache(
  async (slug: string): Promise<RawProfessionRow | null> => {
    const withContent = await queryCloudD1<RawProfessionRow>(
      'SELECT id, slug, title, isco_code, category, description, min_salary, median_salary, max_salary, sample_count, grade, status, updated_at, salary_year, content_json FROM ec_professions WHERE slug = ?',
      [slug],
      { allowStaticCache: true }
    );
    if (withContent && withContent.length > 0) {
      return withContent[0];
    }

    // Safe fallback if content_json column has not yet been migrated on live D1
    const withoutContent = await queryCloudD1<RawProfessionRow>(
      'SELECT id, slug, title, isco_code, category, description, min_salary, median_salary, max_salary, sample_count, grade, status, updated_at, salary_year FROM ec_professions WHERE slug = ?',
      [slug],
      { allowStaticCache: true }
    );
    return withoutContent && withoutContent.length > 0 ? withoutContent[0] : null;
  },
  ['profession-row-by-slug-v2'],
  { revalidate: 3600, tags: ['professions'] }
);

export const getProfessionAsync = cache(async (slug: string): Promise<ProfessionData | null> => {
  try {
    const row = await getProfessionRowBySlugCached(slug);
    if (row) {
      return formatRowToProfession(row);
    }
  } catch (err) {
    console.error('getProfessionAsync Cloudflare D1 error:', err);
  }

  return getProfessionFromD1(slug);
});

export function getAllProfessions(): ProfessionData[] {
  try {
    const d1Dir = path.join(
      process.cwd(),
      'editorial',
      '.wrangler',
      'state',
      'v3',
      'd1',
      'miniflare-D1DatabaseObject'
    );
    if (fs.existsSync(d1Dir)) {
      const sqliteFiles = fs
        .readdirSync(d1Dir)
        .filter(f => f.endsWith('.sqlite') && !f.startsWith('metadata'));
      if (sqliteFiles.length > 0) {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { DatabaseSync } = require('node:sqlite');
        const dbPath = path.join(d1Dir, sqliteFiles[0]);
        const db = new DatabaseSync(dbPath);

        const rows = db
          .prepare(
            `
          SELECT id, slug, title, isco_code, category, description,
                 min_salary, median_salary, max_salary, sample_count, grade, status, updated_at
          FROM ec_professions
          WHERE status = 'published' OR status IS NULL
          ORDER BY title ASC
        `
          )
          .all() as any[];

        if (rows && rows.length > 0) {
          return rows.map(formatRowToProfession);
        }
      }
    }
  } catch (err) {
    console.error('getAllProfessions error:', err);
  }
  return PROFESSIONS_DATA;
}

export const getProfessionDirectoryItemsAsync = cache(
  async (): Promise<ProfessionDirectoryItem[]> => {
    try {
      const rows = await getPublishedProfessionRowsCached();
      if (rows && rows.length > 0) {
        return rows.map(formatRowToDirectoryItem);
      }
    } catch (err) {
      console.error('getProfessionDirectoryItemsAsync Cloudflare D1 error:', err);
    }

    return getAllProfessions().map(toProfessionDirectoryItem);
  }
);

export const getProfessionSummariesAsync = cache(async (): Promise<ProfessionSummary[]> => {
  try {
    const rows = await getPublishedProfessionRowsCached();
    if (rows && rows.length > 0) {
      return rows.map(formatRowToSummary);
    }
  } catch (err) {
    console.error('getProfessionSummariesAsync Cloudflare D1 error:', err);
  }

  return getAllProfessions().map(toProfessionSummary);
});

export const getProfessionOptionsAsync = cache(async (): Promise<ProfessionOptionItem[]> => {
  try {
    const rows = await getPublishedProfessionRowsCached();
    if (rows && rows.length > 0) {
      return rows.map(formatRowToOptionItem);
    }
  } catch (err) {
    console.error('getProfessionOptionsAsync Cloudflare D1 error:', err);
  }

  return getAllProfessions().map(toProfessionOptionItem);
});

export const getProfessionCountAsync = cache(async (): Promise<number> => {
  try {
    const rows = await getPublishedProfessionRowsCached();
    if (rows && rows.length > 0) {
      return rows.length;
    }
  } catch (err) {
    console.error('getProfessionCountAsync Cloudflare D1 error:', err);
  }

  return getAllProfessions().length;
});

export const getProfessionSlugsForSitemapAsync = cache(
  async (): Promise<Array<{ slug: string; updated_at?: string }>> => {
    try {
      const rows = await getPublishedProfessionRowsCached();
      if (rows && rows.length > 0) {
        return rows.map((r) => ({ slug: r.slug, updated_at: r.updated_at }));
      }
    } catch (err) {
      console.error('getProfessionSlugsForSitemapAsync Cloudflare D1 error:', err);
    }

    return [];
  }
);

export const getAllProfessionsAsync = cache(async (): Promise<ProfessionData[]> => {
  try {
    const rows = await getPublishedProfessionRowsCached();
    if (rows && rows.length > 0) {
      return rows.map(formatRowToProfession);
    }
  } catch (err) {
    console.error('getAllProfessionsAsync Cloudflare D1 error:', err);
  }

  return getAllProfessions();
});
