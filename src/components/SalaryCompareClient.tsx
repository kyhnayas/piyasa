'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeftRight, Briefcase, MapPin, ArrowRight } from 'lucide-react';
import type { ProfessionSummary } from '@/lib/professions';
import { getGroupedCityOptions, getLocationBySlug } from '@/data/turkey-cities';
import { SearchableCombobox, ComboboxOption } from '@/components/SearchableCombobox';

interface Props {
  professions: ProfessionSummary[];
}

const round500 = (val: number) => Math.max(22104, Math.round(val / 500) * 500);

const CAREER_LADDER_LEVELS = [
  { level: 'Junior / Başlangıç Seviyesi', ratio: 0.7 },
  { level: 'Mid / Orta Düzey Uzman', ratio: 1.0 },
  { level: 'Senior / Kıdemli Uzman', ratio: 1.35 },
  { level: 'Lead / Takım Lideri & Yönetici', ratio: 1.7 },
] as const;

export function SalaryCompareClient({ professions }: Props) {
  const defaultP1 =
    professions.find((p) => p.slug === 'yazilim-muhendisi') || professions[0];
  const defaultP2 =
    professions.find((p) => p.slug === 'makine-muhendisi') || professions[1] || professions[0];

  const [prof1Slug, setProf1Slug] = useState(defaultP1?.slug || 'yazilim-muhendisi');
  const [prof2Slug, setProf2Slug] = useState(defaultP2?.slug || 'makine-muhendisi');
  const [city1Slug, setCity1Slug] = useState('istanbul');
  const [city2Slug, setCity2Slug] = useState('ankara');

  const professionOptions: ComboboxOption[] = useMemo(
    () =>
      professions.map((p) => ({
        value: p.slug,
        label: p.title,
        subtitle: p.category,
        searchKeywords: `${p.slug} ${p.category}`,
      })),
    [professions]
  );

  const cityOptions: ComboboxOption[] = useMemo(() => getGroupedCityOptions('slug'), []);

  const p1 = useMemo(
    () => professions.find((p) => p.slug === prof1Slug) || professions[0],
    [professions, prof1Slug]
  );
  const p2 = useMemo(
    () => professions.find((p) => p.slug === prof2Slug) || professions[1] || professions[0],
    [professions, prof2Slug]
  );

  const city1 = useMemo(() => getLocationBySlug(city1Slug), [city1Slug]);
  const city2 = useMemo(() => getLocationBySlug(city2Slug), [city2Slug]);

  const m1 = city1?.multiplier || 1.0;
  const m2 = city2?.multiplier || 1.0;

  const p1Median = round500((p1?.salaryStats?.median || 75000) * m1);
  const p1P25 = round500((p1?.salaryStats?.p25 || 55000) * m1);
  const p1P75 = round500((p1?.salaryStats?.p75 || 105000) * m1);

  const p2Median = round500((p2?.salaryStats?.median || 75000) * m2);
  const p2P25 = round500((p2?.salaryStats?.p25 || 55000) * m2);
  const p2P75 = round500((p2?.salaryStats?.p75 || 105000) * m2);

  const medianDiff = p1Median - p2Median;
  const percentDiff = p2Median > 0 ? Math.round((medianDiff / p2Median) * 100) : 0;

  const handleSwap = () => {
    setProf1Slug(prof2Slug);
    setProf2Slug(prof1Slug);
    setCity1Slug(city2Slug);
    setCity2Slug(city1Slug);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Kıyaslama Motoru · {professions.length}+ Meslek · 81 İl
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Maaş & Meslek Karşılaştırma
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            İki farklı meslek ve şehir kombinasyonu arasındaki bölgesel katsayı uygulanmış net ücret dağılımını ve deneyim basamaklarını yan yana inceleyin.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-teal-600 text-xs font-semibold text-slate-700 hover:text-teal-800 shadow-xs transition-all self-start sm:self-auto"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          <span>Seçimleri Değiştir</span>
        </button>
      </div>

      {/* Selectors Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        {/* Entity 1 */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            1. Meslek & Şehir Seçimi
          </div>
          <SearchableCombobox
            id="compare-prof-1"
            options={professionOptions}
            value={prof1Slug}
            onChange={setProf1Slug}
            placeholder="1. mesleği seçin..."
            searchPlaceholder="Meslek ara..."
            icon={<Briefcase className="w-4 h-4" />}
          />
          <SearchableCombobox
            id="compare-city-1"
            options={cityOptions}
            value={city1Slug}
            onChange={setCity1Slug}
            placeholder="1. şehri seçin..."
            searchPlaceholder="81 il veya plaka ara..."
            icon={<MapPin className="w-4 h-4" />}
          />
        </div>

        {/* Entity 2 */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            2. Meslek & Şehir Seçimi
          </div>
          <SearchableCombobox
            id="compare-prof-2"
            options={professionOptions}
            value={prof2Slug}
            onChange={setProf2Slug}
            placeholder="2. mesleği seçin..."
            searchPlaceholder="Meslek ara..."
            icon={<Briefcase className="w-4 h-4" />}
          />
          <SearchableCombobox
            id="compare-city-2"
            options={cityOptions}
            value={city2Slug}
            onChange={setCity2Slug}
            placeholder="2. şehri seçin..."
            searchPlaceholder="81 il veya plaka ara..."
            icon={<MapPin className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Comparison Summary Banner */}
      <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-center space-x-2">
          <ArrowLeftRight className="w-4 h-4 text-teal-700 flex-shrink-0" />
          <span>
            <strong>{city1?.name} — {p1.title}</strong>,{' '}
            <strong>{city2?.name} — {p2.title}</strong> medyan net ücretinden{' '}
            {percentDiff === 0 ? (
              <strong className="text-teal-950 font-bold">aynı seviyede</strong>
            ) : (
              <>
                yaklaşık{' '}
                <strong className="text-teal-950 font-bold">
                  %{Math.abs(percentDiff)} {percentDiff > 0 ? 'daha yüksek' : 'daha düşük'}
                </strong>
              </>
            )}{' '}
            seyretmektedir.
          </span>
        </div>
        <span className="font-mono text-xs font-bold tabular-nums shrink-0">
          Aylık Fark: {Math.abs(medianDiff).toLocaleString('tr-TR')} ₺
        </span>
      </div>

      {/* Side-by-Side Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Card 1 */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4 flex items-start justify-between gap-2">
            <div>
              <span className="text-xs text-slate-400 font-medium">{p1.category}</span>
              <h2 className="text-xl font-bold text-slate-900 mt-0.5">{p1.title}</h2>
              <div className="text-xs text-teal-700 font-semibold mt-1">
                {city1?.name} ({city1 && city1.diffPercent >= 0 ? `+${city1.diffPercent}%` : `${city1?.diffPercent}%`} Bölgesel Katsayı)
              </div>
            </div>
            <Link
              href={`/meslekler/${p1.slug}`}
              className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center space-x-1 shrink-0"
            >
              <span>Rapor</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {city1?.name} Medyan Net Ücret
            </div>
            <div className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {p1Median.toLocaleString('tr-TR')} ₺
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              P25 - P75 Aralığı: {p1P25.toLocaleString('tr-TR')} - {p1P75.toLocaleString('tr-TR')} ₺
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              Türkiye Geneli Baz Medyan: {p1.salaryStats.median.toLocaleString('tr-TR')} ₺
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-800">
              {city1?.name} Kariyer Basamağı Ücretleri:
            </div>
            <div className="space-y-1.5 text-xs">
              {CAREER_LADDER_LEVELS.map((lvl, idx) => (
                <div
                  key={idx}
                  className="flex justify-between p-2 rounded bg-slate-50 border border-slate-100"
                >
                  <span className="text-slate-700">{lvl.level}</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {round500(
                      Math.round((p1?.salaryStats?.median || 75000) * lvl.ratio) * m1
                    ).toLocaleString('tr-TR')}{' '}
                    ₺
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4 flex items-start justify-between gap-2">
            <div>
              <span className="text-xs text-slate-400 font-medium">{p2.category}</span>
              <h2 className="text-xl font-bold text-slate-900 mt-0.5">{p2.title}</h2>
              <div className="text-xs text-teal-700 font-semibold mt-1">
                {city2?.name} ({city2 && city2.diffPercent >= 0 ? `+${city2.diffPercent}%` : `${city2?.diffPercent}%`} Bölgesel Katsayı)
              </div>
            </div>
            <Link
              href={`/meslekler/${p2.slug}`}
              className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center space-x-1 shrink-0"
            >
              <span>Rapor</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {city2?.name} Medyan Net Ücret
            </div>
            <div className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {p2Median.toLocaleString('tr-TR')} ₺
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              P25 - P75 Aralığı: {p2P25.toLocaleString('tr-TR')} - {p2P75.toLocaleString('tr-TR')} ₺
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              Türkiye Geneli Baz Medyan: {p2.salaryStats.median.toLocaleString('tr-TR')} ₺
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-800">
              {city2?.name} Kariyer Basamağı Ücretleri:
            </div>
            <div className="space-y-1.5 text-xs">
              {CAREER_LADDER_LEVELS.map((lvl, idx) => (
                <div
                  key={idx}
                  className="flex justify-between p-2 rounded bg-slate-50 border border-slate-100"
                >
                  <span className="text-slate-700">{lvl.level}</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {round500(
                      Math.round((p2?.salaryStats?.median || 75000) * lvl.ratio) * m2
                    ).toLocaleString('tr-TR')}{' '}
                    ₺
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
