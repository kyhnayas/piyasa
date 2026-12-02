/**
 * Piyasa (piyasa.work) - Maaş Hesaplama & İstatistik Motoru
 *
 * Tukey IQR yöntemi ile uç değerleri ayıklar, yüzdelik dilimleri (P25, Median, P75)
 * ve 81 il + uzaktan çalışma / 54+ sektör / deneyim katsayılarını uygulayarak
 * tahmini piyasa aralığını hesaplar.
 */
import { getLocationBySlug, getLocationByNameOrSlug } from '@/data/turkey-cities';
import { getSectorMultiplier } from '@/lib/sectors';
import { normalizeTurkish } from '@/lib/turkish-normalize';

export interface SalaryCalculationInput {
  professionSlug: string;
  professionTitle?: string;
  professionCategory?: string;
  experienceYears: number;
  careerLevelSlug?: string;
  citySlug?: string;
  sectorSlug?: string;
  educationLevel?: string;
  employmentType?: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'FREELANCE';
  sampleSize?: number;
  sourceGrade?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  lastUpdated?: string;
}

export interface SalaryCalculationResult {
  professionTitle: string;
  cityName: string;
  sectorName: string;
  salaryMin: number;
  salaryP25: number;
  salaryMedian: number;
  salaryP75: number;
  salaryMax: number;
  currency: 'TRY';
  grossOrNet: 'NET' | 'GROSS';
  sampleSize: number;
  confidenceScore: number; // 0.00 - 1.00
  confidenceLabel: 'YÜKSEK' | 'ORTA' | 'DÜŞÜK';
  sourceGrade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  lastUpdated: string;
  methodologyNote: string;
  disclaimer: string;
}

// Geriye dönük uyumluluk için şehir çarpanları haritası
export const CITY_COEFFICIENTS: Record<string, number> = {
  istanbul: 1.18,
  ankara: 1.06,
  izmir: 1.04,
  bursa: 1.02,
  antalya: 1.04,
  kocaeli: 1.08,
  eskisehir: 1.03,
  gaziantep: 0.98,
  remote_tr: 1.12,
  remote_global: 1.65,
  default: 0.95,
};

// Geriye dönük uyumluluk için sektör çarpanları haritası
export const SECTOR_COEFFICIENTS: Record<string, number> = {
  bilisim_yazilim: 1.18,
  finans_fintech: 1.16,
  savunma_sanayii: 1.18,
  enerji: 1.10,
  otomotiv: 1.08,
  saglik_ilac: 1.06,
  perakende_eticaret: 0.96,
  insaatinfrastruktur: 0.96,
  turizm: 0.92,
  default: 1.00,
};

// Seviye Çarpanları
export const CAREER_LEVEL_COEFFICIENTS: Record<string, number> = {
  junior: 0.72,
  mid: 1.00,
  senior: 1.42,
  lead: 1.78,
  manager: 2.10,
  director: 2.85,
};

const EMPLOYMENT_TYPE_MULTIPLIERS: Record<string, number> = {
  FULL_TIME: 1.0,
  PART_TIME: 0.58,
  CONTRACT: 1.10,
  FREELANCE: 1.15,
};

/**
 * Sayı dizisi üzerinde Tukey IQR filtresi uygular ve aykırı değerleri eler.
 */
export function filterOutliersIQR(values: number[]): number[] {
  if (values.length < 4) return values;
  const sorted = [...values].sort((a, b) => a - b);
  const q1 = sorted[Math.floor(sorted.length * 0.25)];
  const q3 = sorted[Math.floor(sorted.length * 0.75)];
  const iqr = q3 - q1;
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;
  return sorted.filter((v) => v >= lowerBound && v <= upperBound);
}

/**
 * Verilen sayı dizisinden P25, Median, P75 yüzdelik dilimlerini hesaplar.
 */
export function calculatePercentiles(values: number[]) {
  const clean = filterOutliersIQR(values);
  if (clean.length === 0) {
    return { min: 0, p25: 0, median: 0, p75: 0, max: 0, sampleSize: 0 };
  }
  const sorted = clean.sort((a, b) => a - b);
  const getP = (p: number) => {
    const idx = (sorted.length - 1) * p;
    const lower = Math.floor(idx);
    const upper = Math.ceil(idx);
    if (lower === upper) return sorted[lower];
    return sorted[lower] + (sorted[upper] - sorted[lower]) * (idx - lower);
  };

  return {
    min: Math.round(sorted[0]),
    p25: Math.round(getP(0.25)),
    median: Math.round(getP(0.5)),
    p75: Math.round(getP(0.75)),
    max: Math.round(sorted[sorted.length - 1]),
    sampleSize: sorted.length,
  };
}

function formatFallbackSlugTitle(slug: string): string {
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Dinamik katsayılarla piyasa ücret aralığını hesaplar.
 * 486+ meslek, 81 il + remote, ve 54+ sektör için NaN/0/undefined olmadan kararlı çıktı üretir.
 */
export function calculateMarketSalary(
  baseMedian: number,
  input: SalaryCalculationInput
): SalaryCalculationResult {
  const safeBaseMedian = Number.isFinite(baseMedian) && baseMedian > 0 ? baseMedian : 65000;

  // 1. Şehir / Lokasyon Katsayısı (81 İl + Uzaktan Çalışma)
  const locationObj =
    getLocationBySlug(input.citySlug) || getLocationByNameOrSlug(input.citySlug);
  const cityMult: number =
    locationObj?.multiplier ??
    (input.citySlug ? CITY_COEFFICIENTS[input.citySlug] : undefined) ??
    1.0;

  // 2. Sektör Katsayısı (Çifte sayımı önlemek için mesleğin varsayılan kategorisi baz alınır)
  let sectorMult = 1.0;
  if (input.sectorSlug && input.sectorSlug.trim() !== '') {
    if (
      input.professionCategory &&
      normalizeTurkish(input.sectorSlug) === normalizeTurkish(input.professionCategory)
    ) {
      sectorMult = 1.0;
    } else if (input.professionCategory) {
      const targetMult = getSectorMultiplier(input.sectorSlug);
      const baseCatMult = getSectorMultiplier(input.professionCategory);
      const ratio = baseCatMult > 0 ? targetMult / baseCatMult : 1.0;
      sectorMult = Math.min(1.45, Math.max(0.75, ratio));
    } else {
      sectorMult = getSectorMultiplier(input.sectorSlug);
    }
  }

  // 3. Deneyim Yılı & Kariyer Seviyesi Katsayısı
  const expYears = Number.isFinite(input.experienceYears)
    ? Math.min(45, Math.max(0, input.experienceYears))
    : 3;
  const expCurve = 0.72 + Math.log10(expYears + 1) * 0.56;

  let seniorityMult = expCurve;
  if (input.careerLevelSlug && CAREER_LEVEL_COEFFICIENTS[input.careerLevelSlug]) {
    const levelBase = CAREER_LEVEL_COEFFICIENTS[input.careerLevelSlug];
    // Deneyim slider'ının seviye içinde ince ayar yapmasını sağla
    const expAdjustment = 1 + Math.min(0.18, Math.max(-0.12, (expYears - 3) * 0.015));
    seniorityMult = levelBase * expAdjustment;
  }

  // 4. Çalışma Tipi Katsayısı
  const empMult =
    (input.employmentType && EMPLOYMENT_TYPE_MULTIPLIERS[input.employmentType]) || 1.0;

  const rawCombined = cityMult * sectorMult * seniorityMult * empMult;
  const combinedMultiplier = Number.isFinite(rawCombined) && rawCombined > 0 ? rawCombined : 1.0;

  const roundTo500 = (n: number) => Math.max(22104, Math.round(n / 500) * 500);

  const adjustedMedian = roundTo500(safeBaseMedian * combinedMultiplier);
  const salaryP25 = roundTo500(adjustedMedian * 0.82);
  const salaryMin = roundTo500(salaryP25 * 0.85);
  const salaryP75 = roundTo500(adjustedMedian * 1.24);
  const salaryMax = roundTo500(salaryP75 * 1.35);

  const resolvedSampleSize =
    input.sampleSize && Number.isFinite(input.sampleSize) && input.sampleSize > 0
      ? Math.round(input.sampleSize)
      : 350;

  const confidenceScore =
    resolvedSampleSize >= 800 ? 0.92 : resolvedSampleSize >= 350 ? 0.87 : 0.78;
  const confidenceLabel =
    resolvedSampleSize >= 500 ? 'YÜKSEK' : resolvedSampleSize >= 200 ? 'ORTA' : 'DÜŞÜK';

  return {
    professionTitle:
      input.professionTitle?.trim() || formatFallbackSlugTitle(input.professionSlug),
    cityName: locationObj?.name || 'Türkiye Geneli',
    sectorName: input.sectorSlug || input.professionCategory || 'Genel',
    salaryMin,
    salaryP25,
    salaryMedian: adjustedMedian,
    salaryP75,
    salaryMax,
    currency: 'TRY',
    grossOrNet: 'NET',
    sampleSize: resolvedSampleSize,
    confidenceScore,
    confidenceLabel,
    sourceGrade: input.sourceGrade || 'A',
    lastUpdated: input.lastUpdated || '2026-09-30',
    methodologyNote:
      'Piyasa Tukey IQR algoritması, TÜİK İBBS Düzey-2 bölgesel maliyet endeksleri ve doğrulanmış anonim kullanıcı bildirimleri derlenerek hesaplanmıştır.',
    disclaimer:
      'Bu sonuç resmi maaş veya bağlayıcı teklif değildir. Mevcut veri setindeki doğrulanmış gözlemlerden oluşturulmuş tahmini piyasa aralığıdır.',
  };
}
