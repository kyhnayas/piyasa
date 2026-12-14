import React, { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getProfessionSummariesAsync } from '@/lib/professions';
import { SalaryCalculatorClient } from '@/components/SalaryCalculatorClient';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Maaş Hesaplama Motoru (2026) — 486+ Meslek ve 81 İl',
  description:
    '486+ meslek, 81 il ve tüm aktif sektörler için 2026 yılı güncel net maaş hesaplama motoru. Deneyim yılı, kariyer seviyesi ve bölgesel katsayılara göre P25, medyan ve P75 ücretinizi öğrenin.',
  alternates: {
    canonical: 'https://piyasa.work/maas-hesapla',
  },
};

const CALCULATOR_FAQS = [
  {
    q: 'Maaş hesaplama motorunda neden ortalama yerine P25, Medyan ve P75 gösterilir?',
    a: 'Tekil aritmetik ortalamalar çok yüksek yönetici veya çok düşük stajyer maaşlarından kolayca sapar. Piyasa.work, Türkiye iş piyasasındaki dağılımı doğru yansıtmak için yüzdelik dilimleri (P25 alt bant, medyan orta nokta ve P75 üst bant) kullanır.',
  },
  {
    q: '81 il için şehir katsayıları nasıl hesaplanır?',
    a: 'Türkiye genelindeki baz meslek medyanı; İstanbul, Ankara, İzmir ve sanayi/bölge merkezleri başta olmak üzere TÜİK bölgesel ücret endeksi ve yerel yaşam maliyeti farklarına dayalı katsayılarla 81 il ve uzaktan çalışma seçeneğine göre uyarlanır.',
  },
  {
    q: 'Hesaplanan tutarlar brüt mü yoksa ele geçen net maaş mıdır?',
    a: 'Motorda gösterilen tüm tutarlar 2026 yılı Türkiye bordro parametreleri esas alınarak aylık ele geçen tahmini net TL cinsinden sunulur. Yıllık prim veya yemek/özel sağlık sigortası gibi yan haklar sektör ve şirket ölçeğine göre eklenebilir.',
  },
  {
    q: 'Hesaplama sonucum ile iş teklifimi nasıl karşılaştırabilirim?',
    a: 'Size sunulan teklif medyanın altındaysa P25-P75 bandını referans alarak deneyim yılı ve sektör farkını değerlendirebilir, ayrıca Meslek Karşılaştırma ve 2026 Brüt-Net Vergi Dilimleri Rehberi sayfalarımızdan detaylı analiz alabilirsiniz.',
  },
];

export default async function SalaryCalculatorPage() {
  const summaries = await getProfessionSummariesAsync();

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: CALCULATOR_FAQS.map((item) => ({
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
          <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
            Maaş hesaplama motoru yükleniyor...
          </div>
        }
      >
        <SalaryCalculatorClient professions={summaries} />
      </Suspense>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-8">
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="text-xl font-bold text-slate-900">
            2026 Türkiye Maaş Hesaplama Metodolojisi ve Ücret Bantları
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Piyasa.work Maaş Hesaplama Motoru, veritabanındaki {summaries.length}+ yayınlanmış meslek grubunun güncel
            piyasa dağılımını temel alır. Hesaplamada yalnızca tek bir rakam üretmek yerine; sektörünüz,
            deneyim yılınız (0–20+ yıl), kıdem basamağınız (Junior&apos;dan Direktör&apos;e) ve çalışma şekliniz
            (Tam Zamanlı, Sözleşmeli, Freelance, Yarı Zamanlı) birlikte ağırlıklandırılır.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-100 space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-800">
                P25 · P50 · P75 Dağılımı
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Medyan (P50)</strong> piyasadaki çalışanların tam orta noktasını gösterir. P25 giriş/orta-alt
                teklifleri, P75 ise kıdemli ve yüksek rekabetli şirket bantlarını temsil eder.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-100 space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-800">
                81 İl Bölgesel Katsayılar
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Türkiye genelindeki taban meslek medyanına ek olarak İstanbul, Ankara, İzmir ve diğer tüm iller
                için yerel yaşam maliyeti ile bölgesel ücret endeksi farkları anlık uygulanır.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-100 space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-800">
                Tukey IQR Veri Hijyeni
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Anonim saha katkıları ve İŞKUR/ISCO-08 referansları Tukey IQR aykırı değer filtresinden geçirilerek
                trol ve uç verilerden arındırılır.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 text-xs font-semibold">
            <Link
              href="/rehber/2026-brut-net-maas-hesaplama-vergi-dilimleri-rehberi"
              className="text-teal-700 hover:text-teal-900 underline underline-offset-4"
            >
              2026 Brüt-Net &amp; Vergi Dilimleri Rehberi →
            </Link>
            <Link
              href="/maas-karsilastir"
              className="text-teal-700 hover:text-teal-900 underline underline-offset-4"
            >
              Meslek &amp; Şehir Karşılaştır →
            </Link>
            <Link
              href="/veri-metodolojisi"
              className="text-teal-700 hover:text-teal-900 underline underline-offset-4"
            >
              Veri Metodolojisi →
            </Link>
            <Link
              href="/meslekler"
              className="text-teal-700 hover:text-teal-900 underline underline-offset-4"
            >
              Tüm Meslekleri İncele →
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Maaş Hesaplama Hakkında Sık Sorulan Sorular
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CALCULATOR_FAQS.map((item) => (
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
