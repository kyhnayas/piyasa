'use client';

import React, { useState, useMemo } from 'react';
import { MapPin, Info, ChevronDown, ChevronUp } from 'lucide-react';
import {
  TURKEY_81_CITIES,
  getGroupedCityOptions,
  getLocationBySlug,
} from '@/data/turkey-cities';
import { SearchableCombobox } from '@/components/SearchableCombobox';

interface Props {
  baseMedianSalary: number;
  baseMinSalary: number;
  baseMaxSalary: number;
  professionTitle: string;
}

const FEATURED_TABLE_SLUGS = [
  'istanbul',
  'kocaeli',
  'ankara',
  'izmir',
  'antalya',
  'eskisehir',
  'bursa',
  'tekirdag',
  'adana',
  'gaziantep',
  'konya',
  'kayseri',
];

export function CitySalaryCalculator({
  baseMedianSalary,
  baseMinSalary,
  baseMaxSalary,
  professionTitle,
}: Props) {
  const [selectedCitySlug, setSelectedCitySlug] = useState<string>('istanbul');
  const [showAll81, setShowAll81] = useState(false);

  const cityOptions = useMemo(() => getGroupedCityOptions('slug'), []);

  const selectedCity =
    getLocationBySlug(selectedCitySlug) ||
    TURKEY_81_CITIES.find((c) => c.plate === 34)!;

  const cityMedian = Math.round(baseMedianSalary * selectedCity.multiplier);
  const cityP25 = Math.round(baseMinSalary * selectedCity.multiplier);
  const cityP75 = Math.round(baseMaxSalary * selectedCity.multiplier);

  const topCities = useMemo(
    () => [
      TURKEY_81_CITIES.find((c) => c.plate === 34)!,
      TURKEY_81_CITIES.find((c) => c.plate === 6)!,
      TURKEY_81_CITIES.find((c) => c.plate === 35)!,
      TURKEY_81_CITIES.find((c) => c.plate === 41)!,
      TURKEY_81_CITIES.find((c) => c.plate === 16)!,
    ],
    []
  );

  const tableCities = useMemo(() => {
    if (showAll81) {
      return [...TURKEY_81_CITIES].sort((a, b) => b.multiplier - a.multiplier);
    }
    return FEATURED_TABLE_SLUGS.map((slug) =>
      TURKEY_81_CITIES.find((c) => c.slug === slug)
    ).filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [showAll81]);

  return (
    <div className="space-y-6 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-teal-700" />
            <span>81 İle Göre {professionTitle} Maaşları (2026)</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            TÜİK İBBS Düzey-2 bölgesel satın alma gücü ve yerel iş gücü piyasası katsayılarıyla hesaplanmıştır.
          </p>
        </div>

        {/* Searchable 81 City Combobox */}
        <div className="w-full sm:w-72">
          <SearchableCombobox
            id="city-select"
            options={cityOptions}
            value={selectedCitySlug}
            onChange={setSelectedCitySlug}
            placeholder="81 ilden seçin..."
            searchPlaceholder="İl adı veya plaka yazın (örn: 06, İzmir)..."
            icon={<MapPin className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Selected City Result Highlight Card */}
      <div className="p-5 rounded-xl bg-gradient-to-br from-teal-50/80 via-white to-slate-50 border border-teal-200/80 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800">
              {selectedCity.name} ({selectedCity.region})
            </span>
            <span
              className={`text-xs font-bold ${
                selectedCity.diffPercent >= 0 ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              Türkiye Ortalamasına Göre:{' '}
              {selectedCity.diffPercent >= 0
                ? `+${selectedCity.diffPercent}%`
                : `${selectedCity.diffPercent}%`}
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
            {cityMedian.toLocaleString('tr-TR')} ₺
            <span className="text-xs sm:text-sm font-medium text-slate-500 ml-1.5">
              / ay net medyan
            </span>
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            Tahmini Aralık ({selectedCity.name}):{' '}
            <strong>{cityP25.toLocaleString('tr-TR')} ₺</strong> —{' '}
            <strong>{cityP75.toLocaleString('tr-TR')} ₺</strong>
          </div>
        </div>

        <div className="text-xs text-slate-600 bg-white/90 p-3.5 rounded-lg border border-slate-200 max-w-sm">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
            <Info className="w-3.5 h-3.5 text-teal-600" />
            <span>Bölgesel Faktörler</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            {selectedCity.name} için belirlenen {selectedCity.multiplier}x katsayısı; kira endeksleri ({selectedCity.rentLevel || 'Dengeli'}), sanayi/teknoloji kümelenmesi ve yerel iş gücü arz-talep dengesine dayanmaktadır.
          </p>
        </div>
      </div>

      {/* Top 5 Benchmark Quick Comparison */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold text-slate-700">Başlıca Büyükşehir Karşılaştırması</div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {topCities.map((c) => {
            const isSelected = c.slug === selectedCity.slug;
            const med = Math.round(baseMedianSalary * c.multiplier);
            return (
              <button
                type="button"
                key={c.plate}
                onClick={() => setSelectedCitySlug(c.slug)}
                className={`p-3 rounded-lg border text-left transition-all ${
                  isSelected
                    ? 'bg-teal-700 text-white border-teal-800 shadow-sm ring-2 ring-teal-500/30'
                    : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className={`font-bold ${isSelected ? 'text-teal-200' : 'text-slate-600'}`}>
                    {c.name}
                  </span>
                  <span
                    className={`text-[10px] font-semibold ${
                      isSelected
                        ? 'text-white'
                        : c.diffPercent >= 0
                        ? 'text-emerald-600'
                        : 'text-slate-400'
                    }`}
                  >
                    {c.diffPercent >= 0 ? `+${c.diffPercent}%` : `${c.diffPercent}%`}
                  </span>
                </div>
                <div
                  className={`text-sm font-extrabold mt-1 tabular-nums ${
                    isSelected ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {med.toLocaleString('tr-TR')} ₺
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Semantic HTML Table for Consolidated Regional Comparison */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              Şehir Bazlı {professionTitle} Maaş Tablosu (2026)
            </h4>
            <p className="text-[11px] text-slate-500">
              İl seçerek yukarıda detay inceleyebilir veya aşağıdaki karşılaştırma tablosunda P25, Medyan ve P75 değerlerini kıyaslayabilirsiniz.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAll81((prev) => !prev)}
            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors self-start sm:self-auto"
          >
            <span>{showAll81 ? 'Özet Tabloya Dön (12 İl)' : 'Tüm 81 İli Tabloda Göster'}</span>
            {showAll81 ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-3 font-bold">İl</th>
                <th className="py-2.5 px-3 font-bold hidden sm:table-cell">Bölge</th>
                <th className="py-2.5 px-3 font-bold text-right">P25 (Alt)</th>
                <th className="py-2.5 px-3 font-bold text-right text-teal-800">Medyan Net</th>
                <th className="py-2.5 px-3 font-bold text-right">P75 (Üst)</th>
                <th className="py-2.5 px-3 font-bold text-right">TR Farkı</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {tableCities.map((c) => {
                const cMed = Math.round(baseMedianSalary * c.multiplier);
                const cP25 = Math.round(baseMinSalary * c.multiplier);
                const cP75 = Math.round(baseMaxSalary * c.multiplier);
                const isSelected = c.slug === selectedCity.slug;
                return (
                  <tr
                    key={c.slug}
                    onClick={() => setSelectedCitySlug(c.slug)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-teal-50/70 font-semibold' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 px-3 text-slate-900 font-semibold">
                      <span className="text-slate-400 font-mono text-[10px] mr-1.5">
                        {String(c.plate).padStart(2, '0')}
                      </span>
                      {c.name}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 hidden sm:table-cell">{c.region}</td>
                    <td className="py-2.5 px-3 text-right text-slate-600">
                      {cP25.toLocaleString('tr-TR')} ₺
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-teal-800">
                      {cMed.toLocaleString('tr-TR')} ₺
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-600">
                      {cP75.toLocaleString('tr-TR')} ₺
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-semibold ${
                        c.diffPercent >= 0 ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {c.diffPercent >= 0 ? `+${c.diffPercent}%` : `${c.diffPercent}%`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
