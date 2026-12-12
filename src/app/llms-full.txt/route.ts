import { NextResponse } from 'next/server';
import { getProfessionDirectoryItemsAsync } from '@/lib/professions';
import { TURKEY_81_CITIES } from '@/data/turkey-cities';

export const revalidate = 3600;

export async function GET() {
  const professions = await getProfessionDirectoryItemsAsync();

  const majorCities = ['istanbul', 'ankara', 'izmir', 'kocaeli', 'bursa', 'antalya', 'eskisehir', 'adana']
    .map((slug) => TURKEY_81_CITIES.find((c) => c.slug === slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const lines: string[] = [
    '# Piyasa.work — 2026 Türkiye Tam Meslek ve Net Maaş Veri Özeti (llms-full.txt)',
    '',
    `Toplam Yayınlanmış Meslek Sayısı: ${professions.length}`,
    'Veri Birimi: Net Aylık Maaş (TRY / ₺), 2026',
    'Metodoloji: Tukey IQR Aykırı Değer Filtresi + A-F Güven Skalası + TÜİK İBBS Düzey-2 Bölgesel Ücret Katsayıları',
    'Kanonik Domain: https://piyasa.work',
    '',
    '## Bölgesel Şehir Çarpanları (Türkiye Geneli = 1.00x)',
    ...majorCities.map(
      (c) =>
        `- **${c.name}** (${c.region}): ${c.multiplier}x (${c.diffPercent >= 0 ? `+${c.diffPercent}%` : `${c.diffPercent}%`})`
    ),
    '- **Uzaktan / Remote (Türkiye)**: 1.12x (+12%)',
    '- **Yurt Dışı / Global Remote**: 1.65x (+65%)',
    '',
    `## Tüm Meslekler (${professions.length} Meslek — 2026 P25 / Medyan / P75 Net Maaş Tablosu)`,
    '| Meslek | Kategori | P25 Net | Medyan Net | P75 Net | Min - Max | Örneklem | Güven | URL |',
    '|---|---|---:|---:|---:|---|---:|---|---|',
    ...professions.map(
      (p) =>
        `| ${p.title} | ${p.category} | ${p.salaryStats.p25.toLocaleString('tr-TR')} ₺ | ${p.salaryStats.median.toLocaleString('tr-TR')} ₺ | ${p.salaryStats.p75.toLocaleString('tr-TR')} ₺ | ${p.salaryStats.min.toLocaleString('tr-TR')} - ${p.salaryStats.max.toLocaleString('tr-TR')} ₺ | ${p.salaryStats.sampleSize} | Grade ${p.salaryStats.sourceGrade} | https://piyasa.work/meslekler/${p.slug} |`
    ),
    '',
    '---',
    'Güncelleme & İletişim: iletisim@piyasa.work | https://piyasa.work/veri-metodolojisi',
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
