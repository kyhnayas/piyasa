import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAllProfessionsAsync } from '@/lib/professions';
import { ProfessionsDirectoryView } from '@/components/ProfessionsDirectoryView';
import { buildDatasetSchema } from '@/lib/schema';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Meslekler & Ücret Kütüphanesi (2026) | 486+ Meslek',
  description:
    'Türkiye iş piyasasındaki 486+ meslek grubu ve 50+ aktif sektör için 2026 yılı güncel P25, medyan ve P75 net maaş verileri, İŞKUR/ISCO kodları ve kariyer basamakları.',
  alternates: {
    canonical: 'https://piyasa.work/meslekler',
  },
};

export default async function ProfessionsDirectoryPage() {
  const professions = await getAllProfessionsAsync();
  const datasetSchema = buildDatasetSchema(professions.length);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetSchema) }}
      />
      <Suspense
        fallback={
          <div className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
            Meslekler kütüphanesi yükleniyor...
          </div>
        }
      >
        <ProfessionsDirectoryView initialProfessions={professions} />
      </Suspense>
    </>
  );
}
