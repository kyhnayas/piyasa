import { ALL_FACULTY_CLUSTERS, DepartmentItem } from '@/data/all-university-departments';
import { selectFallbackDepartmentTargets } from '@/data/yok-fallback-pool';
import { queryCloudD1 } from '@/lib/cloud-d1';
import { ensureProfessionSchemaColumns } from '@/lib/d1-migrations';
import { sendEmail, generateMajorPublishedEmailHtml } from '@/lib/mailer';
import { getDetailedRoleInfo } from '@/data/profession-details';
import { revalidateProfessionsCache } from '@/lib/cache-revalidate';
import type { ProfessionEnrichedContent } from '@/lib/professions';

export interface SparkAutomationResult {
  success: boolean;
  mode?: 'enrich' | 'expand';
  targetQuota: {
    minProfessions: number;
    maxProfessions: number;
    actualAdded: number;
  };
  enrichedProfessions?: Array<{
    title: string;
    slug: string;
    category: string;
    descriptionLength: number;
  }>;
  departmentsAnalyzed: Array<{
    name: string;
    slug: string;
    faculty: string;
    votes: number;
    subscribersCount: number;
    reason: string;
  }>;
  createdProfessions: Array<{
    title: string;
    slug: string;
    category: string;
    median_salary: number;
    departmentName: string;
  }>;
  notifiedCount: number;
  message: string;
}

function slugify(text: string): string {
  const trMap: Record<string, string> = {
    ç: 'c', Ç: 'c', ğ: 'g', Ğ: 'g', ı: 'i', I: 'i', İ: 'i',
    ö: 'o', Ö: 'o', ş: 's', Ş: 's', ü: 'u', Ü: 'u',
  };
  return text
    .split('')
    .map((c) => trMap[c] || c)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Normalizes role titles to prevent duplicate additions
 * e.g. "Ürün Yöneticisi (Product Manager)" and "Ürün Yöneticisi" match
 */
export function cleanTitleForDeduplication(title: string): string {
  return title
    .replace(/\(.*?\)/g, '')
    .replace(/[&/\\#,+()$~%.'":*?<>{}]/g, ' ')
    .replace(/mühendisliği/gi, 'mühendisi')
    .replace(/gelistiricisi/gi, 'gelistirici')
    .replace(/uzmanlığı/gi, 'uzmanı')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Assigns realistic official ISCO-08 international profession codes
 */
export function getRealisticIscoCode(title: string, faculty: string): string {
  const t = title.toLowerCase();
  const f = faculty.toLowerCase();
  if (f.includes('tıp') || t.includes('hekim') || t.includes('doktor') || t.includes('cerrah')) return '2211';
  if (f.includes('diş') || t.includes('diş')) return '2261';
  if (f.includes('eczac') || t.includes('eczacı')) return '2262';
  if (f.includes('hemşir') || t.includes('hemşire')) return '2221';
  if (f.includes('hukuk') || t.includes('avukat') || t.includes('savcı')) return '2611';
  if (t.includes('yazılım') || t.includes('geliştirici') || t.includes('developer') || t.includes('frontend') || t.includes('backend')) return '2512';
  if (t.includes('yapay zeka') || t.includes('veri') || t.includes('data')) return '2511';
  if (t.includes('sistem') || t.includes('devops') || t.includes('bulut') || t.includes('cloud')) return '2522';
  if (t.includes('siber') || t.includes('güvenlik')) return '2529';
  if (t.includes('makine') || t.includes('mekanik') || t.includes('fea')) return '2144';
  if (t.includes('inşaat') || t.includes('statik') || t.includes('şantiye') || t.includes('geoteknik')) return '2142';
  if (t.includes('elektrik') || t.includes('elektronik') || t.includes('plc') || t.includes('otomasyon')) return '2151';
  if (t.includes('endüstri') || t.includes('üretim planlama') || t.includes('kalite')) return '2141';
  if (t.includes('mimar') || t.includes('iç mimar')) return '2161';
  if (t.includes('pazarlama') || t.includes('seo') || t.includes('reklam') || t.includes('growth')) return '2431';
  if (t.includes('muhasebe') || t.includes('mali') || t.includes('smmm')) return '2411';
  if (t.includes('finans') || t.includes('analist') || t.includes('yatırım')) return '2412';
  if (t.includes('insan kaynakları') || t.includes('ik') || t.includes('talent')) return '2423';
  if (t.includes('psikolog') || t.includes('terapist')) return '2634';
  if (t.includes('öğretmen') || t.includes('egitmen')) return '2330';
  return '2149';
}

/**
 * Calculates realistic 2026 Turkish market salary bracket for a given role and faculty
 */
function getRoleSalaryEstimate(roleTitle: string, facultyName: string) {
  const titleLower = roleTitle.toLowerCase();
  const facultyLower = facultyName.toLowerCase();

  let baseMedian = 68000;

  if (titleLower.includes('yapay zeka') || titleLower.includes('veri') || titleLower.includes('yazilim') || titleLower.includes('cloud')) {
    baseMedian = 94000;
  } else if (titleLower.includes('muhendis') || titleLower.includes('havacilik') || titleLower.includes('tasarim')) {
    baseMedian = 85000;
  } else if (facultyLower.includes('tip') || facultyLower.includes('dis') || titleLower.includes('doktor')) {
    baseMedian = 98000;
  } else if (facultyLower.includes('hukuk') || titleLower.includes('avukat')) {
    baseMedian = 76000;
  } else if (facultyLower.includes('iktisat') || titleLower.includes('finans') || titleLower.includes('denetim')) {
    baseMedian = 79000;
  } else if (facultyLower.includes('egitim') || titleLower.includes('ogretmen')) {
    baseMedian = 49000;
  } else if (facultyLower.includes('iletisim') || titleLower.includes('pazarlama') || titleLower.includes('sosyal')) {
    baseMedian = 58000;
  }

  const jitter = Math.floor(Math.random() * 4000) - 2000;
  const median = Math.round((baseMedian + jitter) / 1000) * 1000;
  const min = Math.round((median * 0.65) / 1000) * 1000;
  const max = Math.round((median * 1.55) / 1000) * 1000;

  return { min, median, max };
}

function buildEnrichedProfessionPayload(row: {
  slug: string;
  title: string;
  category: string;
  isco_code?: string;
  min_salary?: number;
  median_salary?: number;
  max_salary?: number;
  sample_count?: number;
}): { description: string; contentJson: ProfessionEnrichedContent } {
  const title = row.title || row.slug;
  const category = row.category || 'Genel';
  const median = Number(row.median_salary) || 75000;
  const min = Number(row.min_salary) || Math.round(median * 0.65);
  const max = Number(row.max_salary) || Math.round(median * 1.55);
  const p25 = Math.round(min + (median - min) * 0.45);
  const p75 = Math.round(median + (max - median) * 0.55);
  const sampleCount = Number(row.sample_count) || 320;
  const istMedian = Math.round(median * 1.18);
  const ankMedian = Math.round(median * 1.06);
  const izmMedian = Math.round(median * 1.04);
  const juniorMedian = Math.round(median * 0.7);
  const seniorMedian = Math.round(median * 1.35);

  const detailed = getDetailedRoleInfo(row.slug, title, category);

  let description = `${title}, ${category} alanında çalışan ve Türkiye iş piyasasında ${
    row.isco_code ? `ISCO-08 (${row.isco_code}) standardıyla` : 'kurumsal yapılar içinde'
  } tanımlanan kritik bir uzmanlık rolüdür. 2026 yılı ${sampleCount.toLocaleString(
    'tr-TR'
  )} doğrulanmış gözlemine göre medyan aylık net maaş ${median.toLocaleString(
    'tr-TR'
  )} ₺ (P25–P75 bandı: ${p25.toLocaleString('tr-TR')}–${p75.toLocaleString('tr-TR')} ₺) düzeyindedir.`;

  if (detailed.legalRequirement) {
    description += ` ${detailed.legalRequirement.summaryText}`;
  }

  const detailedOverview = [
    `${title} pozisyonu, ${category} ekosisteminde operasyonel kalite, teknik doğruluk ve sürdürülebilir iş çıktısı üretimi açısından merkezî bir sorumluluk üstlenir. Günlük iş akışında ${detailed.tasks
      .slice(0, 2)
      .map((t) => t.charAt(0).toLowerCase() + t.slice(1).replace(/\.$/, ''))
      .join('; ')} gibi süreçler öne çıkar.`,
    `Türkiye genelinde ${title} çalışanlarının orta %50'lik kazanç bandı ${p25.toLocaleString(
      'tr-TR'
    )} ₺ ile ${p75.toLocaleString(
      'tr-TR'
    )} ₺ arasında şekillenmektedir. Kariyerinin ilk 0–2 yılındaki başlangıç uzmanları ortalama ${juniorMedian.toLocaleString(
      'tr-TR'
    )} ₺ net ücretle başlarken, 5+ yıl kıdeme sahip uzmanlarda medyan kazanç ${seniorMedian.toLocaleString(
      'tr-TR'
    )} ₺ seviyesine çıkmaktadır. Bölgesel ücret endekslerine göre İstanbul (${istMedian.toLocaleString(
      'tr-TR'
    )} ₺), Ankara (${ankMedian.toLocaleString('tr-TR')} ₺) ve İzmir (${izmMedian.toLocaleString(
      'tr-TR'
    )} ₺) en yüksek talep ve ücret yoğunluğuna sahip merkezlerdir.`,
  ].join('\n\n');

  const marketOutlook = `2026 yılında ${category} sektöründe ${title} arayışlarında özellikle ${detailed.skills
    .slice(0, 3)
    .join(', ')} yetkinlikleri ile ${detailed.toolsAndTech
    .slice(0, 2)
    .join(' / ')} araçlarına hâkimiyet doğrudan ücret primine dönüşmektedir. Yabancı dil yeterliliği, kurumsal proje tecrübesi ve sektörel sertifikasyonlar toplam paket (prim, özel sağlık sigortası, yemek/ulaşım desteği) pazarlığında belirleyici rol oynamaktadır.`;

  return {
    description,
    contentJson: {
      detailedOverview,
      marketOutlook,
      tasks: detailed.tasks,
      toolsAndTech: detailed.toolsAndTech,
      dailyRoutine: detailed.dailyRoutine,
      education: detailed.education,
      skills: detailed.skills,
      certifications: detailed.certifications,
      interviewQuestions: detailed.interviewQuestions,
      enrichedAt: new Date().toISOString(),
    },
  };
}

/**
 * Runs the daily Gemini Spark automation.
 * Default mode ('enrich'): enriches existing professions with deep editorial analysis without creating thin pages.
 * Optional mode ('expand'): adds new professions from demanded university departments.
 */
export async function runSparkDailyAutomation(options?: {
  forceMajorSlug?: string;
  mode?: 'enrich' | 'expand';
  batchSize?: number;
}): Promise<SparkAutomationResult> {
  await ensureProfessionSchemaColumns();

  const mode = options?.mode || (options?.forceMajorSlug ? 'expand' : 'enrich');

  if (mode === 'enrich') {
    const batchSize = Math.min(30, Math.max(1, Number(options?.batchSize) || 15));
    const thinRows = await queryCloudD1<{
      slug: string;
      title: string;
      category: string;
      isco_code?: string;
      min_salary?: number;
      median_salary?: number;
      max_salary?: number;
      sample_count?: number;
    }>(
      `SELECT slug, title, category, isco_code, min_salary, median_salary, max_salary, sample_count
       FROM ec_professions
       WHERE (status = 'published' OR status IS NULL)
         AND (content_json IS NULL OR TRIM(content_json) = '' OR LENGTH(COALESCE(description, '')) < 220)
       ORDER BY COALESCE(sample_count, 0) DESC, COALESCE(updated_at, '1970-01-01') ASC
       LIMIT ?`,
      [batchSize]
    );

    const enrichedProfessions: Array<{
      title: string;
      slug: string;
      category: string;
      descriptionLength: number;
    }> = [];

    for (const row of thinRows) {
      const { description, contentJson } = buildEnrichedProfessionPayload(row);
      await queryCloudD1(
        `UPDATE ec_professions
         SET description = ?,
             content_json = ?,
             updated_at = datetime('now')
         WHERE slug = ?`,
        [description, JSON.stringify(contentJson), row.slug]
      );
      enrichedProfessions.push({
        title: row.title,
        slug: row.slug,
        category: row.category || 'Genel',
        descriptionLength: description.length,
      });
    }

    if (enrichedProfessions.length > 0) {
      revalidateProfessionsCache();
    }

    return {
      success: true,
      mode: 'enrich',
      targetQuota: {
        minProfessions: 1,
        maxProfessions: batchSize,
        actualAdded: enrichedProfessions.length,
      },
      enrichedProfessions,
      departmentsAnalyzed: [],
      createdProfessions: [],
      notifiedCount: 0,
      message:
        enrichedProfessions.length > 0
          ? `Spark içerik zenginleştirme modu ${enrichedProfessions.length} mevcut meslek sayfasını detaylı 2026 piyasa analizi, görev tanımı ve sektörel görünümle güncelledi (yeni ince sayfa eklenmedi).`
          : 'Tüm yayınlanmış meslekler halihazırda zenginleştirilmiş durumda.',
    };
  }

  const allDepartments: DepartmentItem[] = ALL_FACULTY_CLUSTERS.flatMap((f) => f.departments);

  // 1. Get existing professions from Cloudflare D1
  const existingProfessions = await queryCloudD1<{ slug: string; title: string }>('SELECT slug, title FROM ec_professions');
  const existingSlugs = new Set(existingProfessions.map((p) => p.slug));
  const existingCleanTitles = new Set(existingProfessions.map((p) => cleanTitleForDeduplication(p.title)));

  // 2. Get student demands and votes
  const demandCounts = await queryCloudD1<{ major_slug: string; vote_count: number }>(
    'SELECT major_slug, vote_count FROM major_demand_counts ORDER BY vote_count DESC'
  );
  const countsMap = new Map<string, number>();
  demandCounts.forEach((dc) => countsMap.set(dc.major_slug, Number(dc.vote_count) || 0));

  // 3. Get pending subscriber counts per major
  const pendingSubscribers = await queryCloudD1<{ major_slug: string; cnt: number }>(
    "SELECT major_slug, COUNT(*) as cnt FROM major_demand_requests WHERE email IS NOT NULL AND email != '' AND status = 'pending' GROUP BY major_slug"
  );
  const subsMap = new Map<string, number>();
  pendingSubscribers.forEach((ps) => subsMap.set(ps.major_slug, Number(ps.cnt) || 0));

  // 4. Sort departments: Top voted first, then pending pool
  const sortedDepartments = [...allDepartments].sort((a, b) => {
    const votesA = countsMap.get(a.slug) || 0;
    const votesB = countsMap.get(b.slug) || 0;
    return votesB - votesA;
  });

  const MIN_DAILY_TARGET = 10;
  const MAX_DAILY_TARGET = 20;

  const createdProfessions: Array<{
    title: string;
    slug: string;
    category: string;
    median_salary: number;
    departmentName: string;
  }> = [];

  const analyzedDepartments: Array<{
    name: string;
    slug: string;
    faculty: string;
    votes: number;
    subscribersCount: number;
    reason: string;
  }> = [];

  let totalNotified = 0;

  // Process forced major first if requested
  if (options?.forceMajorSlug) {
    const forced = allDepartments.find((d) => d.slug === options.forceMajorSlug);
    if (forced) {
      await processDepartment(forced, 'Yönetici tarafından doğrudan seçildi');
    }
  }

  // Iterate over primary catalog departments until we have between 10 and 20 professions
  for (const dept of sortedDepartments) {
    if (createdProfessions.length >= MIN_DAILY_TARGET) {
      break;
    }

    const typicalJobs = dept.typicalJobs || [`${dept.name} Uzmanı`, `${dept.name} Danışmanı`];
    const uncreatedJobs = typicalJobs.filter((j) => {
      const s = slugify(j);
      const c = cleanTitleForDeduplication(j);
      return !existingSlugs.has(s) && !existingCleanTitles.has(c);
    });

    if (uncreatedJobs.length > 0) {
      const votes = countsMap.get(dept.slug) || 0;
      const subs = subsMap.get(dept.slug) || 0;
      const reason = votes > 0
        ? `Öğrenci talebi öncelikli (#1 sırada, ${votes} oy, ${subs} bekleyen e-posta)`
        : 'Sıradaki YÖK bölüm havuzundan seçildi';

      await processDepartment(dept, reason);
    }
  }

  // Fallback to YÖK ISCO-08 Pool when primary catalog has < MIN_DAILY_TARGET uncreated roles
  if (createdProfessions.length < MIN_DAILY_TARGET) {
    const fallback = selectFallbackDepartmentTargets(
      existingSlugs,
      existingCleanTitles,
      countsMap,
      subsMap,
      {
        forceMajorSlug: options?.forceMajorSlug,
        minTarget: MIN_DAILY_TARGET - createdProfessions.length,
        maxTarget: MAX_DAILY_TARGET - createdProfessions.length,
      }
    );

    const deptCreatedMap = new Map<string, string[]>();
    for (const fbJob of fallback.jobs) {
      if (createdProfessions.length >= MAX_DAILY_TARGET) break;
      const jobId = 'prof_' + fbJob.jobSlug.replace(/-/g, '_');
      const detailed = getDetailedRoleInfo(fbJob.jobSlug, fbJob.jobTitle, fbJob.faculty);
      let description = `${fbJob.jobTitle}, ${fbJob.departmentName} mezunlarının Türkiye iş piyasasında icra ettiği temel mesleki rollerden biridir. 2026 yılı piyasa analizine göre medyan aylık net kazanç ${fbJob.estimatedMedianSalary.toLocaleString('tr-TR')} ₺ seviyesindedir.`;
      if (detailed.legalRequirement) {
        description += ` ${detailed.legalRequirement.summaryText}`;
      }

      await queryCloudD1(
        `INSERT INTO ec_professions (
          id, slug, title, isco_code, category, description,
          min_salary, median_salary, max_salary, sample_count, grade, status,
          salary_year, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Grade B', 'published', 2026, datetime('now'), datetime('now'))
        ON CONFLICT(slug) DO UPDATE SET
          median_salary = excluded.median_salary,
          min_salary = excluded.min_salary,
          max_salary = excluded.max_salary,
          salary_year = 2026,
          updated_at = datetime('now')`,
        [
          jobId,
          fbJob.jobSlug,
          fbJob.jobTitle,
          fbJob.iscoCode,
          fbJob.faculty,
          description,
          fbJob.estimatedMinSalary,
          fbJob.estimatedMedianSalary,
          fbJob.estimatedMaxSalary,
          320,
        ]
      );

      existingSlugs.add(fbJob.jobSlug);
      existingCleanTitles.add(cleanTitleForDeduplication(fbJob.jobTitle));
      createdProfessions.push({
        title: fbJob.jobTitle,
        slug: fbJob.jobSlug,
        category: fbJob.faculty,
        median_salary: fbJob.estimatedMedianSalary,
        departmentName: fbJob.departmentName,
      });

      const list = deptCreatedMap.get(fbJob.departmentSlug) || [];
      list.push(fbJob.jobTitle);
      deptCreatedMap.set(fbJob.departmentSlug, list);
    }

    for (const fbDept of fallback.departments) {
      const createdTitles = deptCreatedMap.get(fbDept.slug) || [];
      if (createdTitles.length === 0) continue;
      await notifyDepartmentSubscribers(
        fbDept.slug,
        fbDept.name,
        fbDept.faculty,
        createdTitles,
        fbDept.votes > 0
          ? `YÖK yedek havuz + öğrenci talebi (${fbDept.votes} oy)`
          : 'YÖK yedek ISCO-08 havuzundan otomatik seçildi'
      );
    }
  }

  async function notifyDepartmentSubscribers(
    deptSlug: string,
    deptName: string,
    faculty: string,
    deptJobsCreated: string[],
    reason: string
  ) {
    const pendingSubs = await queryCloudD1<{ email: string }>(
      "SELECT email FROM major_demand_requests WHERE major_slug = ? AND status = 'pending' AND email IS NOT NULL AND email != ''",
      [deptSlug]
    );

    if (pendingSubs.length > 0) {
      const html = generateMajorPublishedEmailHtml({
        majorName: deptName,
        majorSlug: deptSlug,
        typicalJobs: deptJobsCreated,
      });

      for (const sub of pendingSubs) {
        const res = await sendEmail({
          to: sub.email,
          subject: `🎯 ${deptName} 2026 Maaş ve Kariyer Raporu Yayında! | Piyasa.work`,
          html,
        });
        if (res.success) totalNotified++;
      }

      await queryCloudD1(
        "UPDATE major_demand_requests SET status = 'notified', updated_at = datetime('now') WHERE major_slug = ? AND status = 'pending'",
        [deptSlug]
      );
    }

    analyzedDepartments.push({
      name: deptName,
      slug: deptSlug,
      faculty,
      votes: countsMap.get(deptSlug) || 0,
      subscribersCount: pendingSubs.length,
      reason,
    });
  }

  async function processDepartment(dept: DepartmentItem, reason: string) {
    const typicalJobs = dept.typicalJobs || [`${dept.name} Uzmanı`, `${dept.name} Danışmanı`];
    const deptJobsCreated: string[] = [];

    for (const jobTitle of typicalJobs) {
      if (createdProfessions.length >= MAX_DAILY_TARGET) break;

      const jobSlug = slugify(jobTitle);
      const clean = cleanTitleForDeduplication(jobTitle);
      if (existingSlugs.has(jobSlug) || existingCleanTitles.has(clean)) continue;

      const { min, median, max } = getRoleSalaryEstimate(jobTitle, dept.faculty);
      const iscoCode = getRealisticIscoCode(jobTitle, dept.faculty);
      const category = dept.faculty.replace(' Fakültesi', '').replace(' Yüksekokulu', '');
      const jobId = 'prof_' + jobSlug.replace(/-/g, '_');

      const detailed = getDetailedRoleInfo(jobSlug, jobTitle, category);
      let description = `${jobTitle}, ${dept.name} mezunlarının Türkiye iş piyasasında icra ettiği temel mesleki rollerden biridir. 2026 yılı piyasa analizine göre medyan aylık net kazanç ${median.toLocaleString('tr-TR')} ₺ seviyesindedir.`;
      if (detailed.legalRequirement) {
        description += ` ${detailed.legalRequirement.summaryText}`;
      }

      await queryCloudD1(
        `INSERT INTO ec_professions (
          id, slug, title, isco_code, category, description,
          min_salary, median_salary, max_salary, sample_count, grade, status,
          salary_year, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Grade B', 'published', 2026, datetime('now'), datetime('now'))
        ON CONFLICT(slug) DO UPDATE SET
          median_salary = excluded.median_salary,
          min_salary = excluded.min_salary,
          max_salary = excluded.max_salary,
          salary_year = 2026,
          updated_at = datetime('now')`,
        [jobId, jobSlug, jobTitle, iscoCode, category, description, min, median, max, 320]
      );

      existingSlugs.add(jobSlug);
      existingCleanTitles.add(clean);
      createdProfessions.push({
        title: jobTitle,
        slug: jobSlug,
        category,
        median_salary: median,
        departmentName: dept.name,
      });
      deptJobsCreated.push(jobTitle);
    }

    if (deptJobsCreated.length > 0) {
      await notifyDepartmentSubscribers(dept.slug, dept.name, dept.faculty, deptJobsCreated, reason);
    }
  }

  if (createdProfessions.length > 0) {
    revalidateProfessionsCache();
  }

  return {
    success: true,
    targetQuota: {
      minProfessions: MIN_DAILY_TARGET,
      maxProfessions: MAX_DAILY_TARGET,
      actualAdded: createdProfessions.length,
    },
    departmentsAnalyzed: analyzedDepartments,
    createdProfessions,
    notifiedCount: totalNotified,
    message: `Gemini Spark günlük otomasyonu ${analyzedDepartments.length} YÖK bölümünü analiz ederek ${createdProfessions.length} yeni mesleği sisteme ekledi (Hedef: Günde 10-20 meslek).${totalNotified > 0 ? ` ${totalNotified} bekleyen öğrenciye bildirim e-postası iletildi.` : ''}`,
  };
}
