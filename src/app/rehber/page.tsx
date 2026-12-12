import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BookOpen, Clock, ArrowRight, ShieldCheck, Calendar, Tag } from 'lucide-react';
import { EDITORIAL_GUIDES, GUIDE_CATEGORIES } from '@/data/editorial-guides';

export const metadata: Metadata = {
  title: 'Kariyer ve Maaş Rehberleri (2026) | Piyasa.work',
  description:
    '2026 Türkiye brüt-net maaş hesaplama, vergi dilimleri, sektör maaş raporları, mülakat ücret pazarlığı, kıdem tazminatı ve uzaktan çalışma rehberleri.',
  alternates: {
    canonical: 'https://piyasa.work/rehber',
  },
  openGraph: {
    title: 'Kariyer ve Maaş Rehberleri (2026) | Piyasa.work',
    description:
      'Türkiye iş piyasası verileri, bordro vergi dilimleri, kıdem-ihbar mevzuatı ve kariyer stratejileri üzerine kapsamlı araştırma rehberleri.',
    url: 'https://piyasa.work/rehber',
    type: 'website',
  },
};

export default function RehberIndexPage() {
  const featured = EDITORIAL_GUIDES[0];
  const restGuides = EDITORIAL_GUIDES.slice(1);

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': 'https://piyasa.work/rehber',
        url: 'https://piyasa.work/rehber',
        name: 'Kariyer ve Maaş Rehberleri (2026)',
        description: metadata.description,
        inLanguage: 'tr-TR',
        isPartOf: { '@id': 'https://piyasa.work/#website' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: 'https://piyasa.work' },
          { '@type': 'ListItem', position: 2, name: 'Rehber', item: 'https://piyasa.work/rehber' },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      {/* Hero Header */}
      <section className="bg-white border-b border-slate-200 pt-12 pb-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <nav className="flex items-center space-x-2 text-xs text-slate-500">
            <Link href="/" className="hover:text-slate-900 transition-colors">
              Ana Sayfa
            </Link>
            <span>/</span>
            <span className="text-slate-800 font-semibold">Rehber</span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
              <BookOpen className="w-3.5 h-3.5 text-teal-700" />
              <span>Piyasa Araştırma Masası · Editoryal Yayınlar</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Türkiye İş Piyasası, Maaş ve Kariyer Rehberleri (2026)
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Brüt-net bordro hesaplamasından kümülatif gelir vergisi dilimlerine, sektör ücret raporlarından kıdem tazminatı mevzuatına ve maaş pazarlığı taktiklerine kadar kaynaklandırılmış kapsamlı analizler.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            {GUIDE_CATEGORIES.map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700"
              >
                <Tag className="w-3 h-3 text-teal-700" />
                <span>{cat}</span>
              </span>
            ))}
            <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 ml-auto">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{EDITORIAL_GUIDES.length} Kapsamlı Rehber</span>
            </span>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-12">
        {/* Featured Lead Guide */}
        {featured && (
          <Link
            href={`/rehber/${featured.slug}`}
            className="block group bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 rounded-2xl p-6 sm:p-8 text-white shadow-lg border border-slate-800 hover:border-teal-600 transition-all"
          >
            <div className="flex flex-wrap items-center gap-3 text-xs text-teal-300 mb-3">
              <span className="px-2.5 py-0.5 rounded-full bg-teal-500/20 border border-teal-400/30 font-bold">
                Öne Çıkan Rehber · {featured.category}
              </span>
              <span className="flex items-center space-x-1 text-slate-300">
                <Clock className="w-3.5 h-3.5" />
                <span>{featured.readingTimeMinutes} dk okuma</span>
              </span>
              <span className="flex items-center space-x-1 text-slate-300">
                <Calendar className="w-3.5 h-3.5" />
                <span>Güncelleme: {featured.updatedAt}</span>
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight group-hover:text-teal-300 transition-colors">
              {featured.title}
            </h2>
            <p className="text-sm text-slate-300 mt-3 max-w-3xl leading-relaxed">
              {featured.excerpt}
            </p>

            <div className="mt-6 inline-flex items-center space-x-2 text-xs font-bold text-teal-300 group-hover:translate-x-1 transition-transform">
              <span>Rehberin Tamamını Oku</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        )}

        {/* All Guides Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restGuides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/rehber/${guide.slug}`}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md hover:border-teal-300 transition-all flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 font-bold">
                    {guide.category}
                  </span>
                  <span className="flex items-center space-x-1 text-slate-400 font-medium">
                    <Clock className="w-3 h-3" />
                    <span>{guide.readingTimeMinutes} dk</span>
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 group-hover:text-teal-800 transition-colors leading-snug">
                  {guide.title}
                </h2>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {guide.excerpt}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">{guide.updatedAt}</span>
                <span className="font-bold text-teal-700 group-hover:text-teal-900 inline-flex items-center space-x-1">
                  <span>İncele</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Interactive Tools Cross-Link Box */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="text-lg font-bold text-slate-900">
              Verileri Kendi Meslek ve Şehrinize Göre Test Edin
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Rehberlerdeki metodolojiyi kullanarak 600+ meslek ve 81 il için kişisel net maaş aralığınızı hesaplayabilir veya iki mesleği yan yana karşılaştırabilirsiniz.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/maas-hesapla"
              className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold transition-colors"
            >
              Maaş Hesapla
            </Link>
            <Link
              href="/meslekler"
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
            >
              Meslekler Kütüphanesi
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
