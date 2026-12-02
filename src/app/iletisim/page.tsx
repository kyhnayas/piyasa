import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  Mail,
  ArrowLeft,
  ShieldCheck,
  FileWarning,
  BookOpen,
  Clock,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'İletişim | Piyasa.work',
  description:
    'Piyasa.work resmi iletişim kanalları: Veri düzeltme talepleri, KVKK başvuruları, akademik ve basın iş birlikleri.',
  alternates: {
    canonical: 'https://piyasa.work/iletisim',
  },
};

export default function IletisimPage() {
  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'İletişim | Piyasa.work',
    url: 'https://piyasa.work/iletisim',
    inLanguage: 'tr-TR',
    mainEntity: {
      '@id': 'https://piyasa.work/#organization',
    },
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />

      <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-8">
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
            <Mail className="w-4 h-4 text-teal-600" />
            <span>Resmi İletişim & Destek</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            İletişim
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Piyasa.work veri tabanı, editoryal içerikler, KVKK talepleri ve kurumsal iş birlikleri için doğrudan araştırma ve moderasyon ekibimize ulaşabilirsiniz.
          </p>
        </div>

        {/* Contact Channels Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-xl bg-teal-50/70 border border-teal-200 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-teal-800">
              Genel İletişim & Editoryal Masa
            </div>
            <div className="text-base font-extrabold text-slate-900 font-mono">
              iletisim@piyasa.work
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Yeni meslek ekleme önerileri, maaş skalası geri bildirimleri, teknik hata raporları ve basın/akademik veri talepleri için kullanabilirsiniz.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-teal-700" />
              <span>Yanıt Süresi</span>
            </div>
            <div className="text-base font-extrabold text-slate-900">
              1 – 3 İş Günü
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              İletilen tüm e-postalar editoryal inceleme sırasına alınır ve genellikle 24–72 saat içerisinde yanıtlanır.
            </p>
          </div>
        </div>

        {/* Specific Request Types */}
        <div className="space-y-4 text-xs sm:text-sm text-slate-700">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <FileWarning className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold text-slate-900">Veri Düzeltme & Kaynak Bildirimi</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Bir meslek sayfasındaki ISCO kodu, yasal mevzuat veya TİS skalasında eksiklik fark ettiyseniz, ilgili URL&apos;yi ve resmi referans kaynağını <span className="font-mono font-semibold text-slate-800">iletisim@piyasa.work</span> adresine iletebilirsiniz.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold text-slate-900">KVKK ve Gizlilik Başvuruları</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                6698 sayılı Kanun kapsamında bülten aboneliği iptali veya veri işleme politikamıza dair sorularınız için konu satırına <span className="font-mono font-semibold text-slate-800">[KVKK]</span> ekleyerek e-posta gönderebilirsiniz.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold text-slate-900">Bölüm & Meslek Katkısı</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Kendi mesleğinize ait güncel net maaş verisi paylaşmak için iletişim kurmanıza gerek kalmadan{' '}
                <Link href="/maas-bildir" className="text-teal-700 font-semibold hover:underline">
                  Anonim Maaş Bildir
                </Link>{' '}
                formunu kullanabilirsiniz.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
