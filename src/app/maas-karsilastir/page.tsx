import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getProfessionSummariesAsync } from '@/lib/professions';
import { SalaryCompareClient } from '@/components/SalaryCompareClient';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Maaş & Meslek Karşılaştırma (2026) — 486+ Meslek ve 81 İl',
  description:
    'İki farklı mesleği ve iki farklı şehri (81 il + uzaktan çalışma) yan yana getirerek 2026 net maaş dağılımlarını ve kariyer basamaklarını karşılaştırın.',
  alternates: {
    canonical: 'https://piyasa.work/maas-karsilastir',
  },
};

const COMPARE_FAQS = [
  {
    q: 'Şehir değişikliği veya taşınma kararı alırken maaş farkını nasıl okumalıyım?',
    a: 'Karşılaştırma ekranındaki bölgesel katsayı, aynı unvan için iki şehir arasındaki tipik piyasa ücret farkını gösterir. Örneğin İstanbul veya Ankara tekliflerini değerlendirirken kira ve ulaşım giderlerindeki artışı net aylık fark ile birlikte kıyaslamanız önerilir.',
  },
  {
    q: 'Uzaktan (Remote) çalışma seçildiğinde hangi katsayı uygulanır?',
    a: 'Uzaktan çalışma seçeneği Türkiye geneli merkezi teknoloji ve kurumsal şirket standartlarını esas alır; birçok Anadolu iline kıyasla daha yüksek bir medyan bant sunarken büyükşehir ofis primlerinden kısmen ayrışır.',
  },
  {
    q: 'Kariyer basamağı ücretleri hangi deneyim aralıklarını temsil eder?',
    a: 'Junior 0–2 yıl, Mid 3–5 yıl, Senior 5–8 yıl ve Lead/Yönetici ise 8+ yıl kıdem seviyesini ifade eder. İki farklı mesleğin uzun vadeli gelir tavanını görmek için Senior ve Lead satırlarını karşılaştırabilirsiniz.',
  },
];

export default async function SalaryComparePage() {
  const summaries = await getProfessionSummariesAsync();

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: COMPARE_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <SalaryCompareClient professions={summaries} />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-8">
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="text-xl font-bold text-slate-900">
            İki Meslek ve İki Şehir Arasında Net Gelir Kıyaslama Rehberi
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Kariyer geçişi planlarken, yeni mezun bölüm tercihi yaparken ya da başka bir şehirdeki iş teklifini
            değerlendirirken yalnızca başlangıç maaşına bakmak yanıltıcı olabilir. Yukarıdaki karşılaştırma aracı,
            veritabanımızdaki {summaries.length}+ meslek için 2026 yılı güncel <strong>P25–P75 net ücret aralığını</strong>{' '}
            ve <strong>Junior&apos;dan Liderliğe</strong> kariyer sıçrama potansiyelini 81 ilin tamamı için yan yana
            getirir.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold">
            <Link
              href="/maas-hesapla"
              className="text-teal-700 hover:text-teal-900 underline underline-offset-4"
            >
              Detaylı Deneyim &amp; Sektör Hesaplayıcı →
            </Link>
            <Link
              href="/rehber"
              className="text-teal-700 hover:text-teal-900 underline underline-offset-4"
            >
              Kariyer ve Ücret Pazarlığı Rehberleri →
            </Link>
            <Link
              href="/meslekler"
              className="text-teal-700 hover:text-teal-900 underline underline-offset-4"
            >
              Meslekler Kütüphanesi →
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Karşılaştırma Hakkında Sık Sorulan Sorular
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {COMPARE_FAQS.map((item) => (
              <div
                key={item.q}
                className="p-4 rounded-lg bg-slate-50 border border-slate-100 space-y-1.5"
              >
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">{item.q}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
