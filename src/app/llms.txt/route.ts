import { NextResponse } from 'next/server';
import { getProfessionDirectoryItemsAsync } from '@/lib/professions';
import { extractDynamicSectors } from '@/lib/sectors';
import { EDITORIAL_GUIDES } from '@/data/editorial-guides';

export const revalidate = 3600;

export async function GET() {
  const professions = await getProfessionDirectoryItemsAsync();
  const sectors = extractDynamicSectors(professions);

  const topProfessions = [...professions]
    .sort((a, b) => (b.salaryStats?.sampleSize || 0) - (a.salaryStats?.sampleSize || 0))
    .slice(0, 30);

  const lines: string[] = [
    '# Piyasa.work — Türkiye İş Piyasası, Meslekler ve 2026 Net Maaş Veritabanı',
    '',
    `> Piyasa (https://piyasa.work), Türkiye iş piyasasındaki ${professions.length}+ meslek ve 81 il için 2026 yılı güncel P25, Medyan (P50) ve P75 net aylık maaş aralıklarını, Tukey IQR istatistik filtrelemesi ve TÜİK bölgesel ücret endeksiyle sunan bağımsız açık veri platformudur.`,
    '',
    '## Temel Metodoloji ve Kapsam',
    `- **Kapsam:** ${professions.length} yayınlanmış meslek profili, ${sectors.length} aktif sektör, Türkiye'nin 81 ili + Uzaktan Çalışma.`,
    '- **Ücret Birimi:** Aylık Net Türk Lirası (TRY / ₺), 2026 yılı güncel piyasa gözlemleri.',
    '- **İstatistiksel Yöntem:** Tukey IQR (Interquartile Range) uç değer ayıklama, A-F Kaynak Güven Skalası ve çift aşamalı moderasyon.',
    '- **Tam Veri Tablosu:** Tüm 486+ mesleğin P25 / Medyan / P75 net maaş özet tablosu için [llms-full.txt](https://piyasa.work/llms-full.txt) dosyasına bakın.',
    '',
    '## Ana Sayfalar ve İnteraktif Araçlar',
    '- [Ana Sayfa](https://piyasa.work/): Platform özeti, canlı moderasyon akışı ve öne çıkan meslekler',
    '- [Meslekler ve Ücret Kütüphanesi](https://piyasa.work/meslekler): Tüm 486+ meslek ve sektör filtreleri',
    '- [Maaş Hesaplama Motoru](https://piyasa.work/maas-hesapla): Meslek, 81 il, sektör, deneyim yılı ve kariyer seviyesine göre net maaş tahmini',
    '- [Maaş Karşılaştırma](https://piyasa.work/maas-karsilastir): İki meslek ve iki şehir arasında yan yana ücret kıyaslaması',
    '- [Hangi Bölüm Ne İş Yapar?](https://piyasa.work/hangi-bolum-ne-is-yapar): YÖK lisans bölümleri mezun istihdam ve maaş rehberi',
    '- [Anonim Maaş Bildir](https://piyasa.work/maas-bildir): Anonim maaş katkı formu',
    '- [Kariyer ve Maaş Rehberleri](https://piyasa.work/rehber): 2026 vergi dilimleri, sektör raporları, pazarlık ve iş hukuku rehberleri',
    '- [Veri Metodolojisi](https://piyasa.work/veri-metodolojisi): Tukey IQR ve A-F kaynak derecelendirme standartları',
    '- [Hakkımızda](https://piyasa.work/hakkimizda) | [İletişim](https://piyasa.work/iletisim)',
    '',
    '## Editoryal Rehberler ve 2026 Raporları',
    ...EDITORIAL_GUIDES.map(
      (g) => `- [${g.title}](https://piyasa.work/rehber/${g.slug}): ${g.excerpt}`
    ),
    '',
    '## Öne Çıkan Sektörler',
    ...sectors.slice(0, 15).map(
      (s) => `- **${s.name}**: ${s.count} meslek (https://piyasa.work/meslekler?sektor=${encodeURIComponent(s.slug)})`
    ),
    '',
    '## Öne Çıkan 30 Meslek (2026 Net Aylık Maaşlar - TRY)',
    '| Meslek | Kategori | P25 Net | Medyan Net (P50) | P75 Net | Örneklem | URL |',
    '|---|---|---:|---:|---:|---:|---|',
    ...topProfessions.map(
      (p) =>
        `| ${p.title} | ${p.category} | ${p.salaryStats.p25.toLocaleString('tr-TR')} ₺ | ${p.salaryStats.median.toLocaleString('tr-TR')} ₺ | ${p.salaryStats.p75.toLocaleString('tr-TR')} ₺ | ${p.salaryStats.sampleSize} | https://piyasa.work/meslekler/${p.slug} |`
    ),
    '',
    '## Alıntılama ve Kaynak Gösterme',
    'Kaynak gösteriminde "Piyasa.work (2026)" ve ilgili mesleğin kanonik URL adresi (`https://piyasa.work/meslekler/[slug]`) kullanılabilir.',
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
