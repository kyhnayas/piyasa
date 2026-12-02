import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAllProfessionsAsync, toProfessionSummary } from '@/lib/professions';
import { SalaryCalculatorClient } from '@/components/SalaryCalculatorClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Maaş Hesaplama Motoru (2026) | 486+ Meslek ve 81 İl',
  description:
    '486+ meslek, 81 il ve tüm aktif sektörler için 2026 yılı güncel net maaş hesaplama motoru. Deneyim yılı, kariyer seviyesi ve bölgesel katsayılara göre P25, medyan ve P75 ücretinizi öğrenin.',
  alternates: {
    canonical: 'https://piyasa.work/maas-hesapla',
  },
};

export default async function SalaryCalculatorPage() {
  const professions = await getAllProfessionsAsync();
  const summaries = professions.map(toProfessionSummary);

  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Maaş hesaplama motoru yükleniyor...
        </div>
      }
    >
      <SalaryCalculatorClient professions={summaries} />
    </Suspense>
  );
}
