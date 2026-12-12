'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  ChevronRight,
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  Filter,
  Building2,
} from 'lucide-react';
import type { ProfessionDirectoryItem } from '@/lib/professions';
import { AdBanner } from '@/components/AdBanner';
import { normalizeTurkish, slugifyTurkish } from '@/lib/turkish-normalize';
import { extractDynamicSectors } from '@/lib/sectors';
import { SearchableCombobox, ComboboxOption } from '@/components/SearchableCombobox';

interface Props {
  initialProfessions: ProfessionDirectoryItem[];
}

const LEGACY_SECTOR_KEYWORDS: Record<string, string[]> = {
  bilisim_yazilim: ['bilisim', 'yazilim', 'teknoloji', 'veri', 'yapay zeka'],
  finans_fintech: ['finans', 'muhasebe', 'banka', 'aktuerya'],
  savunma_sanayii: ['savunma', 'havacilik'],
  enerji: ['enerji', 'muhendislik'],
  otomotiv: ['otomotiv', 'imalat', 'muhendislik'],
  saglik_ilac: ['saglik', 'tip', 'eczaci', 'hasta', 'veteriner'],
  perakende_eticaret: ['perakende', 'ticaret', 'pazarlama', 'isletme'],
};

export function ProfessionsDirectoryView({ initialProfessions }: Props) {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialSectorParam = searchParams.get('sektor') || 'ALL';

  const [professions] = useState<ProfessionDirectoryItem[]>(initialProfessions);
  const [search, setSearch] = useState(initialQ);
  const [selectedSector, setSelectedSector] = useState('ALL');

  const dynamicSectors = useMemo(() => extractDynamicSectors(professions), [professions]);

  // URL ?q= ve ?sektor= parametrelerini senkronize et
  useEffect(() => {
    if (initialQ) setSearch(initialQ);
  }, [initialQ]);

  useEffect(() => {
    if (!initialSectorParam || initialSectorParam === 'ALL') {
      setSelectedSector('ALL');
      return;
    }
    const exactMatch = dynamicSectors.find(
      (s) => s.slug === initialSectorParam || normalizeTurkish(s.name) === normalizeTurkish(initialSectorParam)
    );
    if (exactMatch) {
      setSelectedSector(exactMatch.name);
      return;
    }
    // Eski anahtar kelime eşleşmesi varsa ilk uyumlu sektörü veya tümünü seç
    if (LEGACY_SECTOR_KEYWORDS[initialSectorParam]) {
      const kws = LEGACY_SECTOR_KEYWORDS[initialSectorParam];
      const matched = dynamicSectors.find((s) =>
        kws.some((kw) => normalizeTurkish(s.name).includes(kw))
      );
      if (matched) {
        setSelectedSector(matched.name);
      }
    }
  }, [initialSectorParam, dynamicSectors]);

  const sectorComboboxOptions: ComboboxOption[] = useMemo(() => {
    const allOpt: ComboboxOption = {
      value: 'ALL',
      label: 'Tüm Sektörler & Alanlar',
      badge: `${professions.length}`,
      searchKeywords: 'tumu hepsi all',
    };
    const dynamicOpts: ComboboxOption[] = dynamicSectors.map((s) => ({
      value: s.name,
      label: s.name,
      badge: `${s.count}`,
      searchKeywords: s.slug,
    }));
    return [allOpt, ...dynamicOpts];
  }, [dynamicSectors, professions.length]);

  const quickSectorPills = useMemo(() => dynamicSectors.slice(0, 8), [dynamicSectors]);

  const filtered = useMemo(() => {
    const cleanSearch = normalizeTurkish(search);
    return professions.filter((p) => {
      const inSector =
        selectedSector === 'ALL' ||
        p.category === selectedSector ||
        slugifyTurkish(p.category) === selectedSector;

      if (!inSector) return false;
      if (!cleanSearch) return true;

      const haystack = normalizeTurkish(
        `${p.title} ${p.summary} ${p.category} ${p.slug} ${(p.skills || []).join(' ')}`
      );
      return haystack.includes(cleanSearch);
    });
  }, [professions, selectedSector, search]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Student Explorer Callout */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-teal-900 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center space-x-3.5">
          <div className="p-2.5 rounded-xl bg-teal-500/20 text-teal-300">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-teal-300 uppercase tracking-wide">
              Üniversite & Mezun Kariyer Atlası
            </div>
            <p className="text-sm font-semibold text-slate-100 mt-0.5">
              Hangi üniversite bölümü mezunu hangi mesleği yapar ve ne kadar kazanır?
            </p>
          </div>
        </div>
        <Link
          href="/hangi-bolum-ne-is-yapar"
          className="inline-flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap shadow-sm"
        >
          <span>Bölüm Rehberini İncele</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Meslekler & Ücret Kütüphanesi
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Türkiye iş piyasasındaki {dynamicSectors.length} aktif sektör, {professions.length}+ unvan ve 2026 yılı doğrulanmış medyan ücret dağılımları.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-500 font-medium">
          <ShieldCheck className="w-4 h-4 text-teal-600" />
          <span>İŞKUR & ISCO-08 Uyumlu</span>
        </div>
      </div>

      {/* 2-Tier Sector & Search Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        {/* Tier 1: Search & Searchable Sector Combobox */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Meslek unvanı, anahtar kelime veya yetkinlik ara... (Örn: yazilim, mimar, avukat, hekim)"
              className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 font-bold"
                aria-label="Aramayı temizle"
              >
                ✕
              </button>
            )}
          </div>

          <div className="w-full md:w-80">
            <SearchableCombobox
              id="sector-select"
              options={sectorComboboxOptions}
              value={selectedSector}
              onChange={setSelectedSector}
              placeholder="Sektör seçin..."
              searchPlaceholder={`${dynamicSectors.length} aktif sektör içinde ara...`}
              icon={<Building2 className="w-4 h-4" />}
            />
          </div>
        </div>

        {/* Tier 2: Top Active Sector Quick Pills */}
        <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedSector('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
              selectedSector === 'ALL'
                ? 'bg-teal-700 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>Tümü</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                selectedSector === 'ALL'
                  ? 'bg-teal-800 text-teal-100'
                  : 'bg-slate-200 text-slate-500'
              }`}
            >
              {professions.length}
            </span>
          </button>

          {quickSectorPills.map((s) => {
            const isSelected = selectedSector === s.name;
            return (
              <button
                type="button"
                key={s.slug}
                onClick={() => setSelectedSector(s.name)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                  isSelected
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{s.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-teal-800 text-teal-100' : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {s.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Status line */}
        <div className="text-xs text-slate-500 flex items-center justify-between pt-1">
          <span>
            <strong>
              {selectedSector === 'ALL' ? 'Tüm Sektörler' : selectedSector}
            </strong>{' '}
            kapsamında <strong>{filtered.length}</strong> meslek listeleniyor
          </span>
          {(selectedSector !== 'ALL' || search) && (
            <button
              type="button"
              onClick={() => {
                setSelectedSector('ALL');
                setSearch('');
              }}
              className="text-[11px] text-teal-700 hover:text-teal-900 font-semibold"
            >
              Filtreleri Sıfırla
            </button>
          )}
        </div>
      </div>

      {/* Grid of Professions */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <Filter className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">
            Seçilen kriterlere uygun meslek bulunamadı
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Arama terimini değiştirebilir veya sektör filtresini &quot;Tüm Sektörler&quot; olarak ayarlayabilirsiniz.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedSector('ALL');
            }}
            className="inline-flex px-4 py-2 rounded-lg bg-teal-50 text-teal-700 font-semibold text-xs border border-teal-200"
          >
            Filtreleri Temizle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-2 gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium truncate">
                    {p.category}
                  </span>
                  <span className="text-[10px] font-mono text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200 shrink-0">
                    Grade {p.salaryStats?.sourceGrade || 'B'}
                  </span>
                </div>

                <Link
                  href={`/meslekler/${p.slug}`}
                  className="text-lg font-bold text-slate-900 hover:text-teal-700 transition-colors block"
                >
                  {p.title}
                </Link>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {p.summary}
                </p>

                <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    Medyan Net Maaş
                  </div>
                  <div className="text-xl font-extrabold text-slate-900 tabular-nums">
                    {p.salaryStats?.median
                      ? p.salaryStats.median.toLocaleString('tr-TR')
                      : '—'}{' '}
                    ₺
                    <span className="text-xs font-normal text-slate-500 ml-1">/ ay</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 tabular-nums">
                    Aralık:{' '}
                    {p.salaryStats?.p25 ? p.salaryStats.p25.toLocaleString('tr-TR') : '—'} -{' '}
                    {p.salaryStats?.p75 ? p.salaryStats.p75.toLocaleString('tr-TR') : '—'} ₺
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">
                  {p.salaryStats?.sampleSize || 350} bildirim
                </span>
                <Link
                  href={`/meslekler/${p.slug}`}
                  className="font-semibold text-teal-700 hover:text-teal-900 flex items-center space-x-1"
                >
                  <span>Detaylı İncele</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Monetization Slot */}
      <AdBanner
        type="lead"
        title="2026 Meslek Ücret Raporunu Keşfedin"
        description={`${professions.length}+ meslek grubuna ait 2026 yılı doğrulanmış taban ve tavan maaş verileriyle kariyerinizi veya iş tekliflerinizi doğru planlayın.`}
        ctaText="Anonim Maaşını Bildir"
        ctaLink="/maas-bildir"
        className="mt-12"
      />
    </div>
  );
}
