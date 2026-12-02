'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  MapPin,
  Building2,
  Briefcase,
  ArrowRight,
} from 'lucide-react';
import type { ProfessionSummary } from '@/lib/professions';
import { calculateMarketSalary } from '@/lib/salary-engine';
import { getGroupedCityOptions, getLocationBySlug } from '@/data/turkey-cities';
import { extractDynamicSectors } from '@/lib/sectors';
import { SearchableCombobox, ComboboxOption } from '@/components/SearchableCombobox';

interface Props {
  professions: ProfessionSummary[];
}

export function SalaryCalculatorClient({ professions }: Props) {
  const searchParams = useSearchParams();
  const initialMeslekParam = searchParams.get('meslek');

  const defaultProf =
    professions.find((p) => p.slug === initialMeslekParam) ||
    professions.find((p) => p.slug === 'yazilim-muhendisi') ||
    professions[0];

  const [professionSlug, setProfessionSlug] = useState(defaultProf?.slug || 'yazilim-muhendisi');
  const [citySlug, setCitySlug] = useState('istanbul');
  const [sectorName, setSectorName] = useState(defaultProf?.category || 'Bilgi ve İletişim Teknolojileri');
  const [experienceYears, setExperienceYears] = useState(3);
  const [careerLevel, setCareerLevel] = useState('mid');
  const [employmentType, setEmploymentType] = useState<
    'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'FREELANCE'
  >('FULL_TIME');

  useEffect(() => {
    if (initialMeslekParam) {
      const matched = professions.find((p) => p.slug === initialMeslekParam);
      if (matched) {
        setProfessionSlug(matched.slug);
        setSectorName(matched.category);
      }
    }
  }, [initialMeslekParam, professions]);

  const selectedProf = useMemo(
    () => professions.find((p) => p.slug === professionSlug) || professions[0],
    [professions, professionSlug]
  );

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

  const sectorOptions: ComboboxOption[] = useMemo(() => {
    const dynamicSectors = extractDynamicSectors(professions);
    return dynamicSectors.map((s) => ({
      value: s.name,
      label: s.name,
      badge: `${s.count}`,
      searchKeywords: s.slug,
    }));
  }, [professions]);

  const handleProfessionChange = (newSlug: string) => {
    setProfessionSlug(newSlug);
    const matched = professions.find((p) => p.slug === newSlug);
    if (matched?.category) {
      setSectorName(matched.category);
    }
  };

  const selectedCity = getLocationBySlug(citySlug);

  const result = useMemo(() => {
    const baseMedian = selectedProf?.salaryStats?.median || 75000;
    return calculateMarketSalary(baseMedian, {
      professionSlug: selectedProf?.slug || professionSlug,
      professionTitle: selectedProf?.title,
      professionCategory: selectedProf?.category,
      citySlug,
      sectorSlug: sectorName,
      experienceYears,
      careerLevelSlug: careerLevel,
      employmentType,
      sampleSize: selectedProf?.salaryStats?.sampleSize,
      sourceGrade: selectedProf?.salaryStats?.sourceGrade,
      lastUpdated: selectedProf?.salaryStats?.lastUpdated,
    });
  }, [selectedProf, professionSlug, citySlug, sectorName, experienceYears, careerLevel, employmentType]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Analitik Motoru · {professions.length}+ Meslek · 81 İl
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
          Maaş Hesaplama Motoru
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-2xl">
          Veritabanımızdaki {professions.length} meslek, Türkiye&apos;nin 81 ili ve aktif tüm sektörler arasından seçim yaparak 2026 tahmini net ücret dağılımınızı anında hesaplayın.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form: Inputs */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
            Filtre ve Parametreler
          </h2>

          {/* Profession SearchableCombobox */}
          <SearchableCombobox
            id="calc-profession"
            label={`Meslek / Unvan (${professions.length} meslek)`}
            options={professionOptions}
            value={professionSlug}
            onChange={handleProfessionChange}
            placeholder="Meslek seçin..."
            searchPlaceholder="Meslek veya alan yazın (örn: yazilim, mimar, hemsire)..."
            icon={<Briefcase className="w-4 h-4" />}
          />

          {/* City SearchableCombobox */}
          <SearchableCombobox
            id="calc-city"
            label="Çalışma Lokasyonu / Şehir (81 İl + Uzaktan)"
            options={cityOptions}
            value={citySlug}
            onChange={setCitySlug}
            placeholder="Şehir seçin..."
            searchPlaceholder="İl adı veya plaka yazın (örn: istanbul, 06, izmir)..."
            icon={<MapPin className="w-4 h-4" />}
          />

          {/* Sector SearchableCombobox */}
          <SearchableCombobox
            id="calc-sector"
            label={`Sektör (${sectorOptions.length} aktif sektör)`}
            options={sectorOptions}
            value={sectorName}
            onChange={setSectorName}
            placeholder="Sektör seçin..."
            searchPlaceholder="Sektör adı yazın..."
            icon={<Building2 className="w-4 h-4" />}
          />

          {/* Experience Range Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Deneyim Süresi</span>
              <span className="text-teal-800 font-bold">{experienceYears} Yıl</span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              value={experienceYears}
              onChange={(e) => setExperienceYears(Number(e.target.value))}
              className="w-full accent-teal-700 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0 (Yeni Mezun)</span>
              <span>10 Yıl</span>
              <span>20+ Yıl</span>
            </div>
          </div>

          {/* Career Level Radio */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Kariyer Seviyesi</label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'junior', label: 'Junior' },
                { id: 'mid', label: 'Mid' },
                { id: 'senior', label: 'Senior' },
                { id: 'lead', label: 'Lead' },
                { id: 'manager', label: 'Yönetici' },
                { id: 'director', label: 'Direktör' },
              ].map((lvl) => (
                <button
                  type="button"
                  key={lvl.id}
                  onClick={() => setCareerLevel(lvl.id)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-medium border text-center transition-all ${
                    careerLevel === lvl.id
                      ? 'bg-teal-700 text-white border-teal-700 font-semibold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Employment Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Çalışma Şekli</label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'FULL_TIME', label: 'Tam Zamanlı' },
                { id: 'CONTRACT', label: 'Sözleşmeli' },
                { id: 'FREELANCE', label: 'Freelance' },
                { id: 'PART_TIME', label: 'Yarı Zamanlı' },
              ].map((emp) => (
                <button
                  type="button"
                  key={emp.id}
                  onClick={() => setEmploymentType(emp.id as any)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-medium border text-center transition-all ${
                    employmentType === emp.id
                      ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {emp.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel: Output & Distribution */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
              <div>
                <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                  Hesaplanan Piyasa Dağılımı
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                  {result.professionTitle}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] text-slate-500">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    {selectedCity?.name || result.cityName}
                    {selectedCity ? ` (${selectedCity.diffPercent >= 0 ? `+${selectedCity.diffPercent}%` : `${selectedCity.diffPercent}%`})` : ''}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    {sectorName}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-800 font-mono font-semibold">
                    Grade {result.sourceGrade}
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded bg-teal-50 border border-teal-200 text-teal-800 text-xs font-mono font-semibold self-start sm:self-auto">
                Net Ücret
              </span>
            </div>

            {/* Central Median Result */}
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-200/80 text-center space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Tahmini Medyan Net Maaş
              </div>
              <div className="text-4xl sm:text-5xl font-extrabold text-slate-900 tabular-nums">
                {result.salaryMedian.toLocaleString('tr-TR')} ₺
                <span className="text-sm font-normal text-slate-500 ml-1.5">/ ay</span>
              </div>
              <div className="text-xs text-teal-700 font-medium">
                Örneklem Güveni: {result.confidenceLabel} (%{Math.round(result.confidenceScore * 100)}) ·{' '}
                {result.sampleSize.toLocaleString('tr-TR')} Doğrulanmış Gözlem
              </div>
            </div>

            {/* Percentile Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-center">
                <div className="text-[10px] uppercase font-bold text-slate-400">Min</div>
                <div className="text-sm font-bold text-slate-800 tabular-nums mt-0.5">
                  {result.salaryMin.toLocaleString('tr-TR')} ₺
                </div>
              </div>
              <div className="p-3 bg-teal-50/60 rounded-lg border border-teal-100 text-center">
                <div className="text-[10px] uppercase font-bold text-teal-700">P25 (Alt Bant)</div>
                <div className="text-sm font-bold text-teal-900 tabular-nums mt-0.5">
                  {result.salaryP25.toLocaleString('tr-TR')} ₺
                </div>
              </div>
              <div className="p-3 bg-teal-50/60 rounded-lg border border-teal-100 text-center">
                <div className="text-[10px] uppercase font-bold text-teal-700">P75 (Üst Bant)</div>
                <div className="text-sm font-bold text-teal-900 tabular-nums mt-0.5">
                  {result.salaryP75.toLocaleString('tr-TR')} ₺
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-center">
                <div className="text-[10px] uppercase font-bold text-slate-400">Max</div>
                <div className="text-sm font-bold text-slate-800 tabular-nums mt-0.5">
                  {result.salaryMax.toLocaleString('tr-TR')} ₺
                </div>
              </div>
            </div>

            {/* Direct Link to Profession Detail Page */}
            {selectedProf && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-xl bg-teal-50/50 border border-teal-200/70">
                <div className="text-xs text-slate-700">
                  <strong>{selectedProf.title}</strong> için kariyer basamakları, mülakat soruları ve 81 il karşılaştırmasını inceleyin.
                </div>
                <Link
                  href={`/meslekler/${selectedProf.slug}`}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Meslek Raporuna Git</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {/* Disclaimer & Transparency Box */}
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200/80 space-y-2">
              <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
                <ShieldCheck className="w-4 h-4 text-teal-700" />
                <span>Piyasa Şeffaflık & Hukuki Uyarı</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {result.disclaimer}
              </p>
              <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-200/50">
                {result.methodologyNote}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
