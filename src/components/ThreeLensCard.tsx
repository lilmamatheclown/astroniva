import React from 'react';
import { BookOpen, Bookmark, BookmarkCheck, Eye, FlaskConical, ScrollText, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PolarityBadge } from './SemanticIndicators';
import { normalizeLanguageTag } from '../i18n/languageRegistry';
import type { KnowledgePassage, ThreeLensContent } from '../types/cosmic';

export function ThreeLensCard({
  title,
  lens,
  citationIds = [],
  onOpenCitation,
}: {
  title?: string;
  lens: ThreeLensContent;
  citationIds?: string[];
  onOpenCitation?: (citationId: string) => void;
}) {
  const { t } = useTranslation(['knowledge']);
  return (
    <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4 text-start">
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEE8DC] dark:border-[#2C345E] pb-3">
          <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-[#F8F6F0]">{title}</h3>
          {citationIds.length > 0 && onOpenCitation && (
            <div className="flex flex-wrap items-center gap-1.5 ltr-preserve">
              {citationIds.map((cid) => (
                <button
                  key={cid}
                  type="button"
                  onClick={() => onOpenCitation(cid)}
                  className="font-mono text-[11px] px-2.5 py-1 rounded-md border border-[#DDD6C7] dark:border-[#343E70] bg-[#EEE8DC]/70 dark:bg-[#2A335C] text-[#171B35] dark:text-[#C5A46D] hover:bg-[#6957A5] hover:text-white hover:border-[#6957A5] transition-colors cursor-pointer"
                >
                  [{cid}]
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-cyan-500/5 dark:bg-[#161B34] border border-cyan-600/25 dark:border-sky-400/25 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0E7490] dark:text-[#38BDF8] mb-2">
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span>{t('knowledge:lensObservation')}</span>
          </div>
          <p className="text-sm leading-relaxed text-[#252633] dark:text-[#E2DFEC]">{lens.observation}</p>
        </div>

        <div className="rounded-xl bg-[#C5A46D]/8 dark:bg-[#161B34] border border-[#C5A46D]/35 dark:border-[#C5A46D]/30 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D] mb-2">
            <ScrollText className="w-3.5 h-3.5 shrink-0" />
            <span>{t('knowledge:lensTraditional')}</span>
          </div>
          <p className="text-sm leading-relaxed text-[#252633] dark:text-[#E2DFEC]">{lens.traditional}</p>
        </div>

        <div className="rounded-xl bg-emerald-500/6 dark:bg-[#161B34] border border-emerald-600/25 dark:border-emerald-400/25 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-2">
            <FlaskConical className="w-3.5 h-3.5 shrink-0" />
            <span>{t('knowledge:lensEvidence')}</span>
          </div>
          <p className="text-sm leading-relaxed text-[#252633] dark:text-[#E2DFEC]">{lens.evidence}</p>
        </div>
      </div>
    </div>
  );
}

export function CitationModal({
  passage,
  isBookmarked,
  onToggleBookmark,
  onClose,
}: {
  passage: KnowledgePassage | null;
  isBookmarked: boolean;
  onToggleBookmark: (citationId: string) => void;
  onClose: () => void;
}) {
  const { t, i18n } = useTranslation(['knowledge', 'common']);
  if (!passage) return null;
  const ocrPct = Math.round(passage.ocrConfidence * 100);
  const ocrTone = ocrPct >= 95 ? 'positive' : ocrPct >= 85 ? 'caution' : 'negative';
  const activeBase = normalizeLanguageTag(i18n.language).split('-')[0];
  const localizedSummary =
    passage.localizedSummaries?.[normalizeLanguageTag(i18n.language)] ||
    passage.localizedSummaries?.[activeBase];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${passage.citationId} — ${passage.bookTitle}`}
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#171B35] p-6 shadow-2xl space-y-4 text-start">
        <div className="flex items-start justify-between gap-4 border-b border-[#EEE8DC] dark:border-[#2C345E] pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#6957A5] dark:text-[#C5A46D]">
              <span className="ltr-preserve">[{passage.citationId}]</span>
              <span>·</span>
              <span>{passage.tradition}</span>
              <PolarityBadge tone={ocrTone} label={t('knowledge:ocrConfidenceMeta', { score: ocrPct })} compact />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-[#F8F6F0] mt-1">
              {passage.bookTitle}
            </h2>
            <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
              {passage.author} · {passage.chapter} · {passage.verseOrSection}
            </p>
            <p className="text-[11px] text-[#5A5C6E] dark:text-[#9FA6C4] mt-1">
              {t('knowledge:originalLangMeta', {
                lang: passage.originalLanguage || 'Sanskrit / English',
                script: passage.script || 'Devanagari / Latin',
                page: passage.pageNumber || '—',
              })}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleBookmark(passage.citationId)}
              className="min-h-[40px] px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] flex items-center gap-1.5 text-xs font-semibold text-[#171B35] dark:text-[#F8F6F0] hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
            >
              {isBookmarked ? <BookmarkCheck className="w-4 h-4 text-[#0F766E]" /> : <Bookmark className="w-4 h-4" />}
              <span>{isBookmarked ? t('knowledge:savedVerse') : t('knowledge:saveVerse')}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('common:close')}
              className="min-h-[40px] min-w-[40px] rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] flex items-center justify-center text-[#171B35] dark:text-[#F8F6F0] hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {ocrPct < 88 && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
            {t('knowledge:lowOcrWarning')}
          </div>
        )}

        {passage.sanskritDevanagari && (
          <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#222A4A] p-4 space-y-1.5 border border-[#E5DFD2] dark:border-[#313B6B]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
              {t('knowledge:originalVerseLabel')}
            </div>
            <p className="font-devanagari text-lg leading-relaxed text-[#171B35] dark:text-[#F8F6F0]">
              {passage.sanskritDevanagari}
            </p>
            {passage.iastTransliteration && (
              <p className="text-xs italic text-[#5A5C6E] dark:text-[#C5A46D]">{passage.iastTransliteration}</p>
            )}
          </div>
        )}

        {localizedSummary && activeBase !== 'en' && (
          <div className="rounded-xl bg-[#6957A5]/8 dark:bg-[#6957A5]/20 border border-[#6957A5]/25 p-4 space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D]">
              {t('knowledge:translatedSummaryBadge')}
            </div>
            <p className="text-sm leading-relaxed text-[#171B35] dark:text-[#F8F6F0]">{localizedSummary}</p>
            <p className="text-[11px] text-[#5A5C6E] dark:text-[#B8B5C8]">{t('knowledge:originalSourceNotice')}</p>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#171B35] dark:text-[#C5A46D]">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t('knowledge:originalVerseLabel')}</span>
          </div>
          <p className="text-sm leading-relaxed text-[#252633] dark:text-[#F2EFE9]">{passage.englishText}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#1D2240] p-3.5 border border-[#E5DFD2] dark:border-[#2C345E]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D] mb-1">
              {t('knowledge:lensTraditional')}
            </div>
            <p className="text-xs leading-relaxed text-[#252633] dark:text-[#D9D6E6]">
              {passage.traditionalCommentary}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#1D2240] p-3.5 border border-[#E5DFD2] dark:border-[#2C345E]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#34D399] mb-1">
              {t('knowledge:lensEvidence')}
            </div>
            <p className="text-xs leading-relaxed text-[#252633] dark:text-[#D9D6E6]">
              {passage.evidenceContext}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
