import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getProfessionSummariesAsync } from '@/lib/professions';
import { SalarySubmitClient } from '@/components/SalarySubmitClient';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Anonim Maaş Bildir (2026) | Piyasa.work',
  description:
    '486+ meslek ve Türkiye’nin 81 ili için tamamen anonim olarak güncel maaş verisi paylaşın. Kimlik veya IP bilgisi saklanmaz; Tukey IQR ile doğrulanır.',
  alternates: {
    canonical: 'https://piyasa.work/maas-bildir',
  },
};

export default async function SubmitSalaryPage() {
  const summaries = await getProfessionSummariesAsync();

  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Anonim maaş paylaşım formu yükleniyor...
        </div>
      }
    >
      <SalarySubmitClient professions={summaries} />
    </Suspense>
  );
}
