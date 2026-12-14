import React, { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getProfessionOptionsAsync } from '@/lib/professions';
import { SalarySubmitClient } from '@/components/SalarySubmitClient';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Anonim Maaş Bildir (2026)',
  description:
    '486+ meslek ve Türkiye’nin 81 ili için tamamen anonim olarak güncel maaş verisi paylaşın. Kimlik veya IP bilgisi saklanmaz; Tukey IQR ile doğrulanır.',
  alternates: {
    canonical: 'https://piyasa.work/maas-bildir',
  },
};

const SUBMIT_FAQS = [
  {
    q: 'Paylaştığım maaş verisinden kimliğim veya çalıştığım şirket tespit edilebilir mi?',
    a: 'Hayır. Formda ad-soyad, e-posta, telefon, şirket unvanı veya IP adresi talep edilmez ve saklanmaz. Tüm girdiler yalnızca meslek, şehir, deneyim yılı ve şirket ölçeği kırılımlarıyla istatistik havuzuna katılır.',
  },
  {
    q: 'Yanlış veya abartılı girilen maaşlar istatistiği bozar mı?',
    a: 'Her bildirim mesleğin mevcut piyasa bantları ile Tukey IQR (Interquartile Range) algoritmasına göre kontrol edilir. 2026 asgari ücret sınırının altındaki veya istatistiksel uç değer sınırlarını aşan kayıtlar otomatik olarak ayıklanır.',
  },
  {
    q: 'Brüt maaş girersem sistem bunu nasıl işler?',
    a: 'Brüt bordro seçeneği işaretlendiğinde sistem 2026 yılı standart gelir vergisi dilimleri, SGK işçi payı ve damga vergisi kesintilerini yaklaşık oranlarla net ele geçen tutara normalize ederek havuzla eşleştirir.',
  },
];

export default async function SubmitSalaryPage() {
  const professionOptions = await getProfessionOptionsAsync();

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: SUBMIT_FAQS.map((item) => ({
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
      <Suspense
        fallback={
          <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
            Anonim maaş paylaşım formu yükleniyor...
          </div>
        }
      >
        <SalarySubmitClient professions={professionOptions} />
      </Suspense>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Veriniz Nasıl İşlenir ve Neden Tamamen Anonimdir?
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Türkiye&apos;de ücret şeffaflığını artırmak için gönderilen her maaş bildirimi önce veri doğrulama ve{' '}
            <strong>Tukey IQR</strong> istatistiksel tutarlılık filtresinden geçirilir. Onaylanan bildirimler,
            ilgili mesleğin örneklem sayısını ve P25–Medyan–P75 aralıklarını günceller; böylece iş arayanlar ve
            kariyer planlayanlar güncel saha verilerine ulaşabilir.
          </p>
          <div className="flex flex-wrap gap-3 text-xs font-semibold">
            <Link
              href="/veri-metodolojisi"
              className="text-teal-700 hover:text-teal-900 underline underline-offset-4"
            >
              Veri Metodolojisi →
            </Link>
            <Link
              href="/kvkk"
              className="text-teal-700 hover:text-teal-900 underline underline-offset-4"
            >
              KVKK Aydınlatma Metni →
            </Link>
            <Link
              href="/gizlilik-politikasi"
              className="text-teal-700 hover:text-teal-900 underline underline-offset-4"
            >
              Gizlilik Politikası →
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Sık Sorulan Sorular</h2>
          <div className="space-y-3">
            {SUBMIT_FAQS.map((item) => (
              <div
                key={item.q}
                className="p-4 rounded-lg bg-slate-50 border border-slate-100 space-y-1"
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
