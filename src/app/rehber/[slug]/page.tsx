import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lightbulb,
  ShieldCheck,
} from 'lucide-react';
import { EDITORIAL_GUIDES, getEditorialGuideBySlug } from '@/data/editorial-guides';
import { buildGuideArticleSchema } from '@/lib/schema';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return EDITORIAL_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getEditorialGuideBySlug(slug);
  if (!guide) {
    return { title: 'Rehber Bulunamadı | Piyasa' };
  }

  return {
    title: `${guide.title} | Piyasa Rehber`,
    description: guide.metaDescription,
    alternates: {
      canonical: `https://piyasa.work/rehber/${guide.slug}`,
    },
    openGraph: {
      type: 'article',
      locale: 'tr_TR',
      url: `https://piyasa.work/rehber/${guide.slug}`,
      title: guide.title,
      description: guide.metaDescription,
      publishedTime: guide.publishedAt,
      modifiedTime: guide.updatedAt,
    },
  };
}

export default async function RehberArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const guide = getEditorialGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  const articleSchema = buildGuideArticleSchema(guide);
  const otherGuides = EDITORIAL_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* Article Header */}
      <header className="bg-white border-b border-slate-200 pt-10 pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <Link href="/" className="hover:text-slate-900 transition-colors">
              Ana Sayfa
            </Link>
            <span>/</span>
            <Link href="/rehber" className="hover:text-slate-900 transition-colors">
              Rehber
            </Link>
            <span>/</span>
            <span className="text-slate-800 font-semibold truncate max-w-xs sm:max-w-md">
              {guide.title}
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 font-bold">
              {guide.category}
            </span>
            <span className="flex items-center space-x-1 text-slate-500">
              <Clock className="w-3.5 h-3.5" />
              <span>{guide.readingTimeMinutes} dk okuma</span>
            </span>
            <span className="flex items-center space-x-1 text-slate-500">
              <Calendar className="w-3.5 h-3.5" />
              <span>Güncelleme: {guide.updatedAt}</span>
            </span>
            <span className="flex items-center space-x-1 text-emerald-700 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Piyasa Araştırma Masası</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {guide.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            {guide.excerpt}
          </p>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Article Column */}
        <article className="lg:col-span-2 space-y-8">
          {/* Key Takeaways */}
          <section className="rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50/70 via-white to-slate-50 p-6 space-y-3 shadow-xs">
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-teal-800">
              <BookOpen className="w-4 h-4 text-teal-700" />
              <span>Özet: Bu Rehberde Öne Çıkanlar</span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
              {guide.keyTakeaways.map((point, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Table of Contents */}
          <nav className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              İçindekiler
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm">
              {guide.sections.map((sec) => (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    className="text-teal-800 hover:text-teal-950 font-medium hover:underline"
                  >
                    {sec.heading}
                  </a>
                </li>
              ))}
              {guide.faq.length > 0 && (
                <li>
                  <a
                    href="#sss"
                    className="text-teal-800 hover:text-teal-950 font-medium hover:underline"
                  >
                    Sıkça Sorulan Sorular
                  </a>
                </li>
              )}
            </ul>
          </nav>

          {/* Sections */}
          {guide.sections.map((sec) => (
            <section
              key={sec.id}
              id={sec.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4 scroll-mt-20"
            >
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {sec.heading}
              </h2>

              <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="space-y-2 pt-2 text-xs sm:text-sm text-slate-700">
                  {sec.bullets.map((b, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              {sec.table && (
                <div className="overflow-x-auto pt-2">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-800">
                        {sec.table.headers.map((h, hIdx) => (
                          <th key={hIdx} className="py-2.5 px-3 font-bold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sec.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-50/80">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-2.5 px-3 ${
                                cIdx === 0 ? 'font-semibold text-slate-900' : 'text-slate-600'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sec.callout && (
                <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-950 space-y-1">
                  <div className="text-xs font-bold flex items-center space-x-1.5 text-amber-900">
                    <Lightbulb className="w-4 h-4 text-amber-700" />
                    <span>{sec.callout.title}</span>
                  </div>
                  <p className="text-xs text-amber-900/90 leading-relaxed">{sec.callout.text}</p>
                </div>
              )}
            </section>
          ))}

          {/* FAQ Section */}
          {guide.faq.length > 0 && (
            <section
              id="sss"
              className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4 scroll-mt-20"
            >
              <h2 className="text-xl font-bold text-slate-900">Sıkça Sorulan Sorular</h2>
              <div className="space-y-3">
                {guide.faq.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5"
                  >
                    <div className="text-xs sm:text-sm font-bold text-slate-900 flex items-start space-x-2">
                      <HelpCircle className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                      <span>{item.q}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 pl-6 leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Back to guides */}
          <div className="pt-2">
            <Link
              href="/rehber"
              className="inline-flex items-center space-x-1.5 text-xs font-bold text-teal-700 hover:text-teal-900"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Tüm Rehberlere Dön</span>
            </Link>
          </div>
        </article>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Interactive Tools */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-teal-700">
              İnteraktif Veri Araçları
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Kendi Maaşınızı ve Şehrinizi Hesaplayın
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              600+ meslek ve 81 il için 2026 yılı P25, medyan ve P75 net ücret aralığınızı anında görün.
            </p>
            <div className="space-y-2">
              <Link
                href="/maas-hesapla"
                className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors"
              >
                <span>Maaş Hesaplama Motoru</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/maas-karsilastir"
                className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
              >
                <span>Meslek & Şehir Karşılaştır</span>
              </Link>
            </div>
          </div>

          {/* Related Professions */}
          {guide.relatedProfessionSlugs.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="text-xs font-bold text-slate-900">İlgili Meslek Sayfaları</div>
              <div className="space-y-2">
                {guide.relatedProfessionSlugs.map((prof) => (
                  <Link
                    key={prof.slug}
                    href={`/meslekler/${prof.slug}`}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 transition-colors text-xs font-semibold text-slate-800 hover:text-teal-900"
                  >
                    <span>{prof.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-teal-700" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Other Guides */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="text-xs font-bold text-slate-900">Diğer Rehberler</div>
            <div className="space-y-2.5">
              {otherGuides.map((og) => (
                <Link
                  key={og.slug}
                  href={`/rehber/${og.slug}`}
                  className="block p-3 rounded-xl bg-slate-50 hover:bg-teal-50/70 border border-slate-200 hover:border-teal-300 transition-all"
                >
                  <div className="text-[10px] font-bold text-teal-700">{og.category}</div>
                  <div className="text-xs font-bold text-slate-900 mt-0.5 line-clamp-2">
                    {og.title}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
