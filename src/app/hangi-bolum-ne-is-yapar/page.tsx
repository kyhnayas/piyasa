import React from 'react';
import type { Metadata } from 'next';
import { DepartmentsGuideClient } from '@/components/DepartmentsGuideClient';

export const metadata: Metadata = {
  title: 'Hangi Bölüm Ne İş Yapar? Üniversite & Mezun Kariyer Atlası (2026)',
  description:
    'Tüm YÖK fakülteleri ve lisans bölümleri için 2026 yılı mezun istihdam alanları, başlangıç ve medyan maaş aralıkları rehberi.',
  alternates: {
    canonical: 'https://piyasa.work/hangi-bolum-ne-is-yapar',
  },
};

export default function HangiBolumNeIsYaparPage() {
  return <DepartmentsGuideClient />;
}
