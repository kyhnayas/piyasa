import React from 'react';
import type { Metadata } from 'next';
import { getProfessionDirectoryItemsAsync } from '@/lib/professions';
import { extractDynamicSectors } from '@/lib/sectors';
import { HomePageClient } from '@/components/HomePageClient';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: {
    absolute: 'Piyasa | Türkiye İş Piyasasını Verilerle Keşfet (2026)',
  },
  description:
    '486+ meslek ve 81 il için 2026 yılı güncel net maaş dağılımları, kariyer basamakları ve TÜİK bölgesel ücret endeksleri. Türkiye iş piyasasının açık veri platformu.',
  alternates: {
    canonical: 'https://piyasa.work',
  },
};

export default async function HomePage() {
  const professions = await getProfessionDirectoryItemsAsync();
  const topSectors = extractDynamicSectors(professions).slice(0, 8);

  // Örneklem sayısı yüksek veya öne çıkan 8 mesleği seç
  const featured = [...professions]
    .sort((a, b) => (b.salaryStats?.sampleSize || 0) - (a.salaryStats?.sampleSize || 0))
    .slice(0, 8);

  return (
    <HomePageClient
      totalProfessions={professions.length}
      featuredProfessions={featured}
      topSectors={topSectors}
    />
  );
}
