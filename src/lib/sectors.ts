import { normalizeTurkish, slugifyTurkish } from './turkish-normalize';

export interface SectorOption {
  value: string;
  slug: string;
  name: string;
  count: number;
  multiplier: number;
}

const LEGACY_SECTOR_MULTIPLIERS: Record<string, number> = {
  bilisim_yazilim: 1.18,
  finans_fintech: 1.16,
  savunma_sanayii: 1.18,
  enerji: 1.10,
  otomotiv: 1.08,
  saglik_ilac: 1.06,
  perakende_eticaret: 0.96,
  insaatinfrastruktur: 0.96,
  turizm: 0.92,
};

/**
 * Hem veritabanındaki 54 aktif meslek kategorisini hem de eski sabit sektör slug'larını
 * katsayıya dönüştürür. Her girdi için sonlu (finite) pozitif sayı döndürür.
 */
export function getSectorMultiplier(sector?: string): number {
  if (!sector) return 1.0;

  if (LEGACY_SECTOR_MULTIPLIERS[sector]) {
    return LEGACY_SECTOR_MULTIPLIERS[sector];
  }

  const norm = normalizeTurkish(sector);
  if (!norm || norm === 'all' || norm === 'tumu' || norm === 'genel') return 1.0;

  if (norm.includes('bilisim') || norm.includes('yazilim') || norm.includes('teknoloji') || norm.includes('veri') || norm.includes('yapay zeka')) {
    return 1.18;
  }
  if (norm.includes('savunma') || norm.includes('havacilik') || norm.includes('uzay')) {
    return 1.18;
  }
  if (norm.includes('finans') || norm.includes('banka') || norm.includes('fintech') || norm.includes('aktuerya')) {
    return 1.14;
  }
  if (norm.includes('tip') || norm.includes('eczaci') || norm.includes('dis hekim')) {
    return 1.15;
  }
  if (norm.includes('hukuk') || norm.includes('avukat')) {
    return 1.12;
  }
  if (norm.includes('denizcilik')) {
    return 1.14;
  }
  if (norm.includes('muhendislik') || norm.includes('imalat') || norm.includes('otomotiv') || norm.includes('enerji')) {
    return 1.08;
  }
  if (norm.includes('saglik') || norm.includes('ilac') || norm.includes('rehabilitasyon') || norm.includes('ruh sagligi')) {
    return 1.04;
  }
  if (norm.includes('insaat') || norm.includes('yapi') || norm.includes('gayrimenkul')) {
    return 1.01;
  }
  if (norm.includes('mimarlik') || norm.includes('tasarim')) {
    return 1.02;
  }
  if (norm.includes('iktisadi') || norm.includes('isletme') || norm.includes('yonetim') || norm.includes('insan kaynaklari') || norm.includes('satis')) {
    return 1.02;
  }
  if (norm.includes('lojistik') || norm.includes('ulastirma')) {
    return 1.00;
  }
  if (norm.includes('iletisim') || norm.includes('pazarlama') || norm.includes('medya') || norm.includes('perakende') || norm.includes('ticaret')) {
    return 0.99;
  }
  if (norm.includes('ziraat') || norm.includes('orman') || norm.includes('veteriner') || norm.includes('gida')) {
    return 0.95;
  }
  if (norm.includes('egitim') || norm.includes('ogretim')) {
    return 0.94;
  }
  if (norm.includes('turizm') || norm.includes('gastronomi')) {
    return 0.92;
  }
  if (norm.includes('spor') || norm.includes('sanat') || norm.includes('edebiyat') || norm.includes('ilahiyat')) {
    return 0.93;
  }

  return 1.0;
}

/**
 * Veritabanından çekilen tüm yayınlanmış mesleklerden dinamik aktif sektör listesi üretir.
 */
export function extractDynamicSectors(professions: Array<{ category?: string }>): SectorOption[] {
  const counts = new Map<string, number>();

  for (const p of professions) {
    const cat = (p.category || '').trim();
    if (!cat) continue;
    counts.set(cat, (counts.get(cat) || 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([name, count]) => ({
      value: name,
      slug: slugifyTurkish(name),
      name,
      count,
      multiplier: getSectorMultiplier(name),
    }))
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.name.localeCompare(b.name, 'tr-TR');
    });
}
