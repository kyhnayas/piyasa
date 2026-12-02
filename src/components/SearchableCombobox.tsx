'use client';

import React, { useState, useRef, useEffect, useMemo, useId } from 'react';
import { ChevronDown, Search, Check, X } from 'lucide-react';
import { normalizeTurkish } from '@/lib/turkish-normalize';

export interface ComboboxOption {
  value: string;
  label: string;
  subtitle?: string;
  badge?: string;
  group?: string;
  searchKeywords?: string;
}

interface SearchableComboboxProps {
  options: ComboboxOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  icon?: React.ReactNode;
  id?: string;
  className?: string;
  disabled?: boolean;
}

export function SearchableCombobox({
  options,
  value,
  onChange,
  label,
  placeholder = 'Seçim yapın...',
  searchPlaceholder = 'Yazarak arayın...',
  emptyMessage = 'Eşleşen kayıt bulunamadı.',
  icon,
  id,
  className = '',
  disabled = false,
}: SearchableComboboxProps) {
  const generatedId = useId();
  const controlId = id || generatedId;
  const listboxId = `${controlId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const cleanQ = normalizeTurkish(query);
    if (!cleanQ) return options;

    return options.filter((opt) => {
      const haystack = normalizeTurkish(
        `${opt.label} ${opt.subtitle || ''} ${opt.badge || ''} ${opt.searchKeywords || ''}`
      );
      return haystack.includes(cleanQ);
    });
  }, [options, query]);

  // Grupları sırayı koruyarak oluştur
  const groupedSections = useMemo(() => {
    const sections: Array<{ group: string | null; items: Array<{ option: ComboboxOption; flatIndex: number }> }> = [];
    const groupMap = new Map<string, number>();

    filteredOptions.forEach((opt, idx) => {
      const gKey = opt.group || '__default__';
      if (!groupMap.has(gKey)) {
        groupMap.set(gKey, sections.length);
        sections.push({ group: opt.group || null, items: [] });
      }
      const sectionIdx = groupMap.get(gKey)!;
      sections[sectionIdx].items.push({ option: opt, flatIndex: idx });
    });

    return sections;
  }, [filteredOptions]);

  // Dışarı tıklanınca kapat
  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  // Açılınca input'a odaklan ve seçili öğeye hizala
  useEffect(() => {
    if (isOpen) {
      const selectedIdx = filteredOptions.findIndex((o) => o.value === value);
      setActiveIndex(selectedIdx >= 0 ? selectedIdx : 0);
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 20);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Filtre değişince activeIndex'i sıfırla
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Aktif öğeyi görünür alanda tut
  useEffect(() => {
    if (!isOpen) return;
    const activeEl = optionRefs.current[activeIndex];
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, isOpen]);

  const handleSelect = (val: string) => {
    onChange(val);
    setIsOpen(false);
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setQuery('');
      return;
    }

    if (filteredOptions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredOptions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(filteredOptions.length - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredOptions[activeIndex];
      if (target) {
        handleSelect(target.value);
      }
    }
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`} onKeyDown={handleKeyDown}>
      {label && (
        <label
          htmlFor={controlId}
          className="block text-xs font-semibold text-slate-700 mb-1.5"
        >
          {label}
        </label>
      )}

      <button
        id={controlId}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border text-left text-xs font-medium transition-all ${
          disabled
            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
            : isOpen
            ? 'bg-white border-teal-600 ring-2 ring-teal-500/20 text-slate-900 shadow-xs cursor-pointer'
            : 'bg-slate-50 hover:bg-white border-slate-200 hover:border-slate-300 text-slate-900 cursor-pointer'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {icon && <span className="text-slate-400 shrink-0">{icon}</span>}
          {selectedOption ? (
            <span className="flex items-center gap-2 min-w-0 truncate">
              {selectedOption.badge && (
                <span className="px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-700 font-mono text-[10px] font-bold shrink-0">
                  {selectedOption.badge}
                </span>
              )}
              <span className="font-semibold text-slate-900 truncate">
                {selectedOption.label}
              </span>
              {selectedOption.subtitle && (
                <span className="hidden sm:inline text-[11px] text-slate-400 truncate">
                  · {selectedOption.subtitle}
                </span>
              )}
            </span>
          ) : (
            <span className="text-slate-400 truncate">{placeholder}</span>
          )}
        </span>

        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-teal-700' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          className="absolute left-0 right-0 mt-1.5 z-50 bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden"
        >
          {/* Search Input Header */}
          <div className="p-2 border-b border-slate-100 bg-slate-50/90 flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none py-1"
              aria-label={searchPlaceholder}
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  searchInputRef.current?.focus();
                }}
                className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
                aria-label="Aramayı temizle"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="text-[10px] font-mono text-slate-400 pr-1 shrink-0">
                {options.length}
              </span>
            )}
          </div>

          {/* Options List */}
          <div
            id={listboxId}
            role="listbox"
            className="max-h-64 overflow-y-auto p-1.5 space-y-1 overscroll-contain"
          >
            {filteredOptions.length === 0 ? (
              <div className="py-6 px-3 text-center text-xs text-slate-400">
                {emptyMessage}
              </div>
            ) : (
              groupedSections.map((section, sIdx) => (
                <div key={section.group || sIdx} className="space-y-0.5">
                  {section.group && (
                    <div className="px-2.5 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-slate-50/90 rounded-md sticky top-0 z-10">
                      {section.group}
                    </div>
                  )}
                  {section.items.map(({ option, flatIndex }) => {
                    const isSelected = option.value === value;
                    const isActive = flatIndex === activeIndex;
                    return (
                      <button
                        key={`${option.value}-${flatIndex}`}
                        ref={(el) => {
                          optionRefs.current[flatIndex] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={() => handleSelect(option.value)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-teal-50 text-teal-900 font-bold'
                            : isActive
                            ? 'bg-slate-100 text-slate-900'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          {option.badge && (
                            <span
                              className={`px-1.5 py-0.5 rounded font-mono text-[10px] shrink-0 ${
                                isSelected
                                  ? 'bg-teal-100 text-teal-800 font-bold'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {option.badge}
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="truncate">{option.label}</div>
                            {option.subtitle && (
                              <div className="text-[10px] text-slate-400 font-normal truncate">
                                {option.subtitle}
                              </div>
                            )}
                          </div>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-teal-700 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
