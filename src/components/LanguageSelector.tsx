import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Loader2, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  DEFAULT_LANGUAGE_CATALOG,
  getCommonlySelectedLanguages,
  getLanguageDefinition,
  searchLanguages,
} from '../i18n/languageRegistry';
import { getRecentlyUsedLanguages } from '../i18n/languagePreferences';
import type { LanguageCode, LanguageDefinition } from '../types/cosmic';

interface LanguageSelectorProps {
  currentLanguage: LanguageCode;
  languages?: LanguageDefinition[];
  onSelectLanguage: (code: LanguageCode) => void | Promise<void>;
  isLoading?: boolean;
  variant?: 'compact' | 'pill' | 'full';
  ariaLabel?: string;
  align?: 'start' | 'end';
}

export function LanguageSelector({
  currentLanguage,
  languages,
  onSelectLanguage,
  isLoading = false,
  variant = 'compact',
  ariaLabel,
  align = 'end',
}: LanguageSelectorProps) {
  const { t } = useTranslation(['common']);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const catalog = useMemo(
    () => (languages && languages.length > 0 ? languages : DEFAULT_LANGUAGE_CATALOG),
    [languages]
  );

  const activeDef = useMemo(
    () => getLanguageDefinition(currentLanguage, catalog),
    [currentLanguage, catalog]
  );

  const recentCodes = useMemo(() => (open ? getRecentlyUsedLanguages() : []), [open]);
  const recentDefs = useMemo(
    () =>
      recentCodes
        .map((c) => catalog.find((l) => l.code === c && l.enabled && l.rolloutStatus !== 'unavailable'))
        .filter((x): x is LanguageDefinition => Boolean(x)),
    [recentCodes, catalog]
  );

  const commonDefs = useMemo(() => getCommonlySelectedLanguages(catalog), [catalog]);
  const filteredDefs = useMemo(() => searchLanguages(query, catalog), [query, catalog]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 30);

    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleChoose = async (code: LanguageCode) => {
    setOpen(false);
    await onSelectLanguage(code);
  };

  const statusBadge = (def: LanguageDefinition) => {
    if (def.rolloutStatus === 'fully_supported') {
      return (
        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
          {t('common:fullySupportedNotice')}
        </span>
      );
    }
    if (def.rolloutStatus === 'beta') {
      return (
        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
          {t('common:betaNotice')}
        </span>
      );
    }
    return (
      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-500/12 text-slate-700 dark:text-slate-300 border border-slate-500/25">
        {t('common:developmentNotice')}
      </span>
    );
  };

  const renderLanguageRow = (def: LanguageDefinition, idx?: number) => {
    const isActive = def.code.toLowerCase() === activeDef.code.toLowerCase();
    const isHighlighted = typeof idx === 'number' && idx === activeIndex;
    return (
      <button
        key={def.code}
        type="button"
        role="option"
        aria-selected={isActive}
        onClick={() => handleChoose(def.code)}
        className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-start flex items-center justify-between gap-2 transition-colors cursor-pointer ${
          isActive
            ? 'bg-[#6957A5] text-white dark:bg-[#C5A46D] dark:text-[#171B35]'
            : isHighlighted
              ? 'bg-[#EEE8DC] dark:bg-[#252E52] text-[#171B35] dark:text-white'
              : 'text-[#252633] dark:text-[#E2E4F0] hover:bg-[#EEE8DC]/75 dark:hover:bg-[#222A4A]'
        }`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm leading-tight" style={{ fontFamily: def.fontStack }}>
              {def.nativeName}
            </span>
            <span
              className={`text-xs ${
                isActive ? 'text-white/85 dark:text-[#171B35]/80' : 'text-[#5A5C6E] dark:text-[#9FA6C4]'
              }`}
            >
              {def.englishName}
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
            <span
              className={`text-[10px] font-mono ${
                isActive ? 'text-white/80 dark:text-[#171B35]/75' : 'text-[#755A2A] dark:text-[#C5A46D]'
              }`}
            >
              {def.code} · {def.script}
            </span>
            {def.direction === 'rtl' && (
              <span
                className={`px-1 py-0.2 rounded text-[9px] font-bold uppercase ${
                  isActive
                    ? 'bg-white/20 text-white dark:bg-[#171B35]/20 dark:text-[#171B35]'
                    : 'bg-[#6957A5]/15 text-[#4E3C86] dark:bg-[#C5A46D]/20 dark:text-[#EAD8B0]'
                }`}
              >
                RTL
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {!isActive && statusBadge(def)}
          {isActive && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-white/20 dark:bg-[#171B35]/15">
              <Check className="w-3.5 h-3.5" />
              <span>{t('common:currentLanguageBadge')}</span>
            </span>
          )}
        </div>
      </button>
    );
  };

  return (
    <div ref={wrapRef} className={`relative ${variant === 'full' ? 'w-full' : 'inline-block'}`}>
      <button
        type="button"
        data-testid="global-language-trigger"
        aria-label={ariaLabel || `${t('common:selectLanguage')}: ${activeDef.nativeName}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
        className={
          variant === 'full'
            ? 'w-full min-h-[46px] px-4 py-2.5 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#171B35] hover:border-[#6957A5] dark:hover:border-[#C5A46D] flex items-center justify-between gap-3 text-sm font-semibold text-[#171B35] dark:text-[#F2EFE9] shadow-xs transition-colors cursor-pointer'
            : variant === 'pill'
              ? 'min-h-[42px] px-3.5 py-2 rounded-full border border-[#DDD6C7] dark:border-[#2C345E] bg-white/90 dark:bg-[#171B35]/90 hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] flex items-center gap-2 text-xs font-semibold text-[#171B35] dark:text-[#F2EFE9] shadow-xs transition-colors cursor-pointer'
              : 'min-h-[40px] px-2.5 py-1.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white/80 dark:bg-[#171B35]/80 hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] flex items-center gap-1.5 text-xs font-semibold text-[#171B35] dark:text-[#F2EFE9] whitespace-nowrap shrink-0 transition-colors cursor-pointer'
        }
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#6957A5] dark:text-[#C5A46D] shrink-0" />
          ) : (
            <Globe className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D] shrink-0" />
          )}
          <span className="truncate" style={{ fontFamily: activeDef.fontStack }}>
            {activeDef.nativeName}
          </span>
          {variant === 'full' && (
            <span className="text-xs font-normal text-[#5A5C6E] dark:text-[#9FA6C4] truncate">
              ({activeDef.englishName})
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {activeDef.rolloutStatus !== 'fully_supported' && (
            <span className="hidden sm:inline px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300">
              {activeDef.rolloutStatus === 'beta' ? t('common:betaNotice') : t('common:developmentNotice')}
            </span>
          )}
          <ChevronDown className={`w-3.5 h-3.5 opacity-70 transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t('common:selectLanguage')}
          className={`animate-cosmic-dropdown absolute ${
            align === 'start' ? 'start-0' : 'end-0'
          } top-full mt-2 z-50 w-[min(92vw,370px)] rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#171B35] shadow-2xl overflow-hidden`}
        >
          <div className="p-3 border-b border-[#EEE8DC] dark:border-[#262E54] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                {t('common:selectLanguage')}
              </span>
              <button
                type="button"
                aria-label={t('common:close')}
                onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-[#5A5C6E] dark:text-[#9FA6C4] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-[#5A5C6E] dark:text-[#9FA6C4] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.min(filteredDefs.length - 1, i + 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.max(0, i - 1));
                  } else if (e.key === 'Enter' && filteredDefs[activeIndex]) {
                    e.preventDefault();
                    void handleChoose(filteredDefs[activeIndex].code);
                  }
                }}
                placeholder={t('common:searchLanguagesPlaceholder')}
                className="w-full min-h-[40px] ps-9 pe-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#12152A] text-sm text-[#171B35] dark:text-[#F2EFE9] focus:outline-none focus:ring-2 focus:ring-[#6957A5]/50"
              />
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto p-2 space-y-3" role="listbox" aria-label={t('common:allLanguages')}>
            {!query.trim() && recentDefs.length > 0 && (
              <div>
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5A5C6E] dark:text-[#9FA6C4]">
                  {t('common:recentLanguages')}
                </div>
                <div className="space-y-1">{recentDefs.map((def) => renderLanguageRow(def))}</div>
              </div>
            )}

            {!query.trim() && commonDefs.length > 0 && (
              <div>
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5A5C6E] dark:text-[#9FA6C4]">
                  {t('common:commonLanguages')}
                </div>
                <div className="space-y-1">{commonDefs.map((def) => renderLanguageRow(def))}</div>
              </div>
            )}

            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5A5C6E] dark:text-[#9FA6C4]">
                {t('common:allLanguages')} ({filteredDefs.length})
              </div>
              {filteredDefs.length === 0 ? (
                <div className="px-3 py-4 text-xs text-center text-[#5A5C6E] dark:text-[#9FA6C4]">
                  {t('common:noLanguagesFound')}
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredDefs.map((def, idx) => renderLanguageRow(def, idx))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
