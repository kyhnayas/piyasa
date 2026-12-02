import React from 'react';
import type { Metadata } from 'next';
import { getAllProfessionsAsync, toProfessionSummary } from '@/lib/professions';
import { SalaryCompareClient } from '@/components/SalaryCompareClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Maaş & Meslek Karşılaştırma (2026) | 486+ Meslek ve 81 İl',
  description:
    'İki farklı mesleği ve iki farklı şehri (81 il + uzaktan çalışma) yan yana getirerek 2026 net maaş dağılımlarını ve kariyer basamaklarını karşılaştırın.',
  alternates: {
    canonical: 'https://piyasa.work/maas-karsilastir',
  },
};

export default async function SalaryComparePage() {
  const professions = await getAllProfessionsAsync();
  const summaries = professions.map(toProfessionSummary);

  return <SalaryCompareClient professions={summaries} />;
}
