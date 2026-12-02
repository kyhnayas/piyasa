import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ShieldCheck,
  Database,
  Scale,
  Users,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { getAllProfessionsAsync } from '@/lib/professions';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Hakkımızda | Piyasa.work — Türkiye İş Piyasası Açık Veri Platformu',
  description:
    'Piyasa.work hakkında: Misyonumuz, bağımsız ücret araştırma standartlarımız, Tukey IQR veri doğrulama yaklaşımımız ve editoryal bağımsızlık ilkelerimiz.',
  alternates: {
    canonical: 'https://piyasa.work/hakkimizda',
  },
};

export default async function HakkimizdaPage() {
  const professions = await getAllProfessionsAsync();

  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'Hakkımızda | Piyasa.work',
    url: 'https://piyasa.work/hakkimizda',
    inLanguage: 'tr-TR',
    isPartOf: {
      '@id': 'https://piyasa.work/#website',
    },
    about: {
      '@id': 'https://piyasa.work/#organization',
    },
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />

      <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-10">
        <Link
          href="/"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-teal-700 hover:text-teal-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Ana Sayfaya Dön</span>
        </Link>

        {/* Header */}
        <div className="space-y-3 border-b border-slate-100 pb-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>Kurumsal Şeffaflık & E-E-A-T</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Piyasa.work Hakkında
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Piyasa.work, Türkiye iş piyasasındaki ücret ve kariyer bilgi asimetrisini azaltmak amacıyla kurulmuş bağımsız bir dijital iş gücü veri platformudur.
          </p>
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
              {professions.length}+
            </div>
            <div className="text-xs font-semibold text-slate-600 mt-0.5">
              Yayınlanmış Meslek Analizi
            </div>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-2xl font-extrabold text-teal-800">81 İl</div>
            <div className="text-xs font-semibold text-slate-600 mt-0.5">
              TÜİK Bölgesel Katsayı Kapsamı
            </div>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-2xl font-extrabold text-slate-900">Tukey IQR</div>
            <div className="text-xs font-semibold text-slate-600 mt-0.5">
              Otomatik Aykırı Değer Filtresi
            </div>
          </div>
        </div>

        {/* Content Sections */}
        <div className="space-y-8 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-5 h-5 text-teal-700" />
              <span>1. Misyonumuz ve Neden Piyasa.work?</span>
            </h2>
            <p>
              Türkiye&apos;de çalışanlar, yeni mezunlar ve işverenler ücret müzakerelerinde çoğu zaman kulaktan dolma bilgilere veya güncel olmayan anketlere dayanmak zorunda kalmaktadır. Piyasa.work, tekil ve yanıltıcı &ldquo;ortalama&rdquo; rakamlar yerine <strong>P25 (alt çeyrek), Medyan (P50) ve P75 (üst çeyrek)</strong> yüzdelik dilimlerini sunarak her mesleğin gerçek ücret dağılımını şeffaf biçimde ortaya koyar.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Scale className="w-5 h-5 text-teal-700" />
              <span>2. Editoryal Bağımsızlık ve Veri Kalitesi</span>
            </h2>
            <p>
              Platformumuzda yayınlanan tüm veriler; resmi istatistik kurumlarının (TÜİK İBBS Düzey-2 endeksleri, İŞKUR / ISCO-08 meslek standartları), açık ücretli kurumsal iş ilanlarının ve çift aşamalı doğrulamadan geçen anonim saha bildirimlerinin istatistiksel sentezinden oluşur.
            </p>
            <ul className="space-y-2 pt-1 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <span>
                  Hiçbir şirket, sendika veya reklamveren; maaş medyanlarını veya sıralamalarını ücret karşılığı değiştiremez.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <span>
                  Reklam gösterimleri (Google AdSense) editoryal içerikten ve hesaplama motoru sonuçlarından tamamen bağımsızdır.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <span>
                  Kişisel veri toplanmaz; kullanıcı bildirimleri KVKK uyumlu tek yönlü karma (SHA-256) korumasıyla anonimleştirilir.
                </span>
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-teal-700" />
              <span>3. Araştırma Masası ve İletişim</span>
            </h2>
            <p>
              Veri setlerimizdeki bir mesleğe dair güncelleme talebi, düzeltme bildirimi, akademik iş birliği veya basın soruları için <Link href="/iletisim" className="text-teal-700 font-semibold hover:underline">İletişim sayfamız</Link> üzerinden veya doğrudan <span className="font-mono text-xs font-semibold text-slate-900">iletisim@piyasa.work</span> adresinden bize ulaşabilirsiniz.
            </p>
          </section>
        </div>

        {/* Footer CTA */}
        <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/veri-metodolojisi"
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
          >
            <span>Veri Metodolojisini İncele</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/iletisim"
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-semibold transition-colors"
          >
            <span>Bize Ulaşın</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
