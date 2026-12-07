import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  FileJson,
  FileText,
  FlaskConical,
  HelpCircle,
  Languages,
  Layers,
  MessageSquareText,
  Printer,
  RotateCcw,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ReadAloudBar } from '../components/AccessiblePrimitives';
import { CosmicSelect } from '../components/CosmicSelect';
import { ThreeLensCard } from '../components/ThreeLensCard';
import { PolarityBadge, type SemanticTone } from '../components/SemanticIndicators';
import { deterministicTranslateReportFallback, getLocalizedSectionTitle } from '../engines/reportLocalization';
import {
  DEFAULT_LANGUAGE_CATALOG,
  getLanguageDefinition,
  normalizeLanguageTag,
} from '../i18n/languageRegistry';
import { formatLocalizedDateTime } from '../i18n/localeFormatting';
import type {
  CombinedAnalysisResponse,
  DomainId,
  ExperienceMode,
  InputCertainty,
  LanguageDefinition,
  ModularReportSection,
  ProvenanceLabel,
  SavedReport,
  SavedReportTranslation,
  UserLanguagePreferences,
} from '../types/cosmic';

const CERTAINTY_TONE: Record<InputCertainty, SemanticTone> = {
  verified: 'positive',
  user_assumption: 'cosmic',
  estimated: 'caution',
  missing: 'negative',
};

const PROVENANCE_COLOR: Record<ProvenanceLabel, string> = {
  'Calculated result': 'bg-[#0E7490]/15 text-[#0E7490] dark:text-[#38BDF8]',
  'Retrieved source information': 'bg-[#755A2A]/15 text-[#755A2A] dark:text-[#C5A46D]',
  'Traditional interpretation': 'bg-[#6957A5]/15 text-[#6957A5] dark:text-[#C5A46D]',
  'Psychological reflection': 'bg-[#0F766E]/15 text-[#0F766E] dark:text-[#34D399]',
  'User-provided information': 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  'Evidence-based information': 'bg-[#0F766E]/15 text-[#0F766E] dark:text-[#34D399]',
  'Hypothetical scenario': 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  'Uncertain or approximate result': 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
};

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function toMarkdownExport(
  report: CombinedAnalysisResponse,
  displaySections: ModularReportSection[] | undefined,
  langPreferences?: UserLanguagePreferences,
  translationBanner?: string
): string {
  const mod = report.modularReport;
  const formattedCreated = formatLocalizedDateTime(report.createdAt, langPreferences);
  const lines: string[] = [
    `# Cosmic Intelligence — ${report.profileName}`,
    `- Generated: ${formattedCreated} (ISO: ${report.createdAt})`,
    `- Systems: ${report.selectedSystems.join(', ')}`,
  ];
  if (translationBanner) {
    lines.push(`- Translation Note: ${translationBanner}`);
  }
  if (mod) {
    lines.push(`- Goal: ${mod.goalPlan.goalCategory}`);
    lines.push(
      `- Preset: ${mod.presetId} | Depth: ${mod.explanationLevel} | Analytical: ${mod.analyticalMode ? 'Yes' : 'No'} | Language: ${mod.language}`
    );
    lines.push(
      `- Pinned Methodology: v${mod.methodologySnapshot.methodologyVersion} (${mod.methodologySnapshot.ayanamsa} / ${mod.methodologySnapshot.numerologyRulePack})`
    );
    lines.push(`- Model Used: ${mod.methodologySnapshot.modelUsed}`);
    lines.push('');
    for (const sec of displaySections || mod.sections) {
      lines.push(`## ${sec.title} _(${sec.provenance})_`);
      lines.push(sec.summary);
      for (const b of sec.bullets) lines.push(`- ${b}`);
      if (sec.analyticalDetails) lines.push(`> **Analytical Note:** ${sec.analyticalDetails}`);
      if (sec.citationIds?.length) lines.push(`Sources: ${sec.citationIds.map((c) => `[${c}]`).join(' ')}`);
      lines.push('');
    }
  } else {
    lines.push('');
    lines.push(`## Executive Observation\n${report.threeLensSummary.observation}\n`);
    lines.push(`## Traditional Citations\n${report.threeLensSummary.traditional}\n`);
    lines.push(`## Evidence & Limits\n${report.threeLensSummary.evidence}\n`);
  }
  return lines.join('\n');
}

export function ModularReportView({
  report,
  savedNotice,
  parentReportId,
  reportId,
  authToken,
  experienceMode = 'easy',
  languagePreferences,
  languagesCatalog,
  savedTranslations,
  onSaveReport,
  onTranslatedSaved,
  onOpenCitation,
  onAskFollowUp,
}: {
  report: CombinedAnalysisResponse;
  savedNotice: boolean;
  parentReportId?: string;
  reportId?: string;
  authToken?: string | null;
  experienceMode?: ExperienceMode;
  languagePreferences?: UserLanguagePreferences;
  languagesCatalog?: LanguageDefinition[];
  savedTranslations?: Record<string, SavedReportTranslation>;
  onSaveReport: (rep: {
    parentReportId?: string;
    title: string;
    type: SavedReport['type'];
    summary: string;
    systems: DomainId[];
    citationIds: string[];
    payload?: unknown;
  }) => Promise<SavedReport | undefined | void>;
  onTranslatedSaved?: (saved: SavedReport) => void;
  onOpenCitation: (cid: string) => void;
  onAskFollowUp?: (followUpQuestion: string) => void;
}) {
  const { t, i18n } = useTranslation(['reports', 'common', 'forms']);
  const catalog = useMemo(
    () => (languagesCatalog && languagesCatalog.length > 0 ? languagesCatalog : DEFAULT_LANGUAGE_CATALOG),
    [languagesCatalog]
  );

  const [viewTab, setViewTab] = useState<'plain' | 'sections' | 'three_lens' | 'certainty'>(
    experienceMode === 'easy' ? 'plain' : 'sections'
  );
  const [showWhyImportant, setShowWhyImportant] = useState(false);
  const [showSourcesBox, setShowSourcesBox] = useState(false);
  const [showMoreDetail, setShowMoreDetail] = useState(false);

  const mod = report.modularReport;
  const originalLang = normalizeLanguageTag(mod?.language || 'en', catalog);
  const initialTargetLang = normalizeLanguageTag(
    languagePreferences?.reportLanguage || i18n.language || 'en',
    catalog
  );

  const [targetTranslateLang, setTargetTranslateLang] = useState<string>(
    initialTargetLang !== originalLang ? initialTargetLang : 'hi'
  );
  const [localTranslations, setLocalTranslations] = useState<Record<string, SavedReportTranslation>>(
    savedTranslations || {}
  );
  const [activeTranslatedLang, setActiveTranslatedLang] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translateNotice, setTranslateNotice] = useState<string | null>(null);

  const certaintyLabel: Record<InputCertainty, string> = {
    verified: t('common:verified'),
    user_assumption: t('common:fromYou'),
    estimated: t('common:approximate'),
    missing: t('common:notProvided'),
  };

  const activeTranslation = activeTranslatedLang ? localTranslations[activeTranslatedLang] : undefined;
  const activeViewDef = getLanguageDefinition(
    activeTranslation ? activeTranslation.languageCode : originalLang,
    catalog
  );
  const originalDef = getLanguageDefinition(originalLang, catalog);

  const displaySections: ModularReportSection[] | undefined =
    activeTranslation?.sections || mod?.sections;

  const executiveSection =
    displaySections?.find((s) => s.id === 'executive_summary') || displaySections?.[0];
  const actionSection = displaySections?.find((s) => s.id === 'recommended_actions');
  const timingSection = displaySections?.find(
    (s) => s.id === 'short_term_outlook' || s.id === 'long_term_outlook'
  );

  const importantBullets: string[] = [
    ...(executiveSection?.bullets?.slice(0, 3) || []),
    ...(report.convergences?.slice(0, 2).map((c) => `${c.theme}: ${c.summary}`) || []),
  ].slice(0, 4);

  const actionBullets: string[] =
    actionSection?.bullets && actionSection.bullets.length > 0
      ? actionSection.bullets
      : [
          'Pick one small, realistic step you can practice today.',
          'Verify your birth time or city if you want sharper lagna timing.',
        ];

  const handleTranslateReport = async () => {
    const normTarget = normalizeLanguageTag(targetTranslateLang, catalog);
    if (normTarget === originalLang) {
      setActiveTranslatedLang(null);
      return;
    }
    if (localTranslations[normTarget]) {
      setActiveTranslatedLang(normTarget);
      return;
    }
    setTranslating(true);
    setTranslateNotice(null);
    try {
      if (reportId) {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (authToken) headers.Authorization = `Bearer ${authToken}`;
        const res = await fetch(`/api/v1/workspace/reports/${encodeURIComponent(reportId)}/translate`, {
          method: 'POST',
          credentials: 'include',
          headers,
          body: JSON.stringify({ targetLanguage: normTarget }),
        });
        if (res.ok) {
          const data = await res.json();
          const tr = data.translation as SavedReportTranslation;
          setLocalTranslations((prev) => ({ ...prev, [normTarget]: tr }));
          setActiveTranslatedLang(normTarget);
          if (data.report && onTranslatedSaved) {
            onTranslatedSaved(data.report);
          }
          if (data.usedFallback) {
            setTranslateNotice(t('common:fallbackNotice'));
          }
          return;
        }
      }
      const fallback = deterministicTranslateReportFallback(
        `${report.profileName} — ${mod?.goalPlan.goalCategory || 'Combined Analysis'}`,
        executiveSection?.summary || report.threeLensSummary.observation,
        mod?.sections,
        normTarget
      );
      const localTr: SavedReportTranslation = {
        languageCode: normTarget,
        translatedAt: new Date().toISOString(),
        translatedBy: 'local_deterministic',
        isTranslation: true,
        title: fallback.title,
        summary: fallback.summary,
        sections: fallback.sections,
      };
      setLocalTranslations((prev) => ({ ...prev, [normTarget]: localTr }));
      setActiveTranslatedLang(normTarget);
    } finally {
      setTranslating(false);
    }
  };

  const readAloudSummary = [
    t('reports:reportTitlePrefix', { name: report.profileName }),
    executiveSection?.summary || report.threeLensSummary.observation,
    importantBullets.join('. '),
    actionBullets.slice(0, 3).join('. '),
  ]
    .filter(Boolean)
    .join(' ');

  const translationBannerText = activeTranslation
    ? t('reports:translatedFromTag', {
        source: originalDef.nativeName,
        target: activeViewDef.nativeName,
      })
    : undefined;

  return (
    <div
      className="space-y-6 text-start"
      dir={activeViewDef.direction}
      style={{ fontFamily: activeViewDef.fontStack }}
    >
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="px-2.5 py-0.5 rounded-lg bg-[#171B35] text-white">
                {mod ? mod.goalPlan.goalCategory.replace(/_/g, ' ') : 'Personal Report'}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#755A2A]/15 text-[#755A2A] dark:text-[#C5A46D]">
                {t('reports:originalLanguageTag', { lang: originalDef.nativeName })}
              </span>
              {mod && experienceMode === 'advanced' && (
                <>
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#6957A5]/15 text-[#6957A5] dark:text-[#C5A46D]">
                    {t('forms:readingDepthLabel')}: {mod.explanationLevel}
                  </span>
                  {mod.analyticalMode && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#0F766E]/15 text-[#0F766E] dark:text-[#34D399] inline-flex items-center gap-1">
                      <FlaskConical className="w-3 h-3" />
                      <span>{t('common:advancedMode')}</span>
                    </span>
                  )}
                </>
              )}
            </div>

            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#171B35] dark:text-white">
              {activeTranslation?.title || t('reports:reportTitlePrefix', { name: report.profileName })}
            </h3>

            <p className="text-xs sm:text-sm text-[#5A5C6E] dark:text-[#B8B5C8]">
              {t('reports:basedOnAreas', {
                systems: report.selectedSystems.length,
                citations: report.citations.length,
              })}
              {' · '}
              {formatLocalizedDateTime(report.createdAt, languagePreferences)}
              {experienceMode === 'advanced' && mod
                ? ` · v${mod.methodologySnapshot.methodologyVersion} (${mod.methodologySnapshot.ayanamsa})`
                : ''}
            </p>

            {translationBannerText && (
              <div className="inline-flex flex-wrap items-center gap-2 rounded-xl bg-[#6957A5]/10 dark:bg-[#C5A46D]/15 px-3 py-1.5 text-xs font-semibold text-[#4E3C86] dark:text-[#EAD8B0]">
                <Languages className="w-3.5 h-3.5 shrink-0" />
                <span>{translationBannerText}</span>
                <button
                  type="button"
                  onClick={() => setActiveTranslatedLang(null)}
                  className="inline-flex items-center gap-1 underline font-bold cursor-pointer ms-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t('reports:viewingOriginalBtn')}</span>
                </button>
              </div>
            )}

            {translateNotice && (
              <p className="text-xs text-amber-700 dark:text-amber-300">{translateNotice}</p>
            )}
            {report.aiSynthesisError && (
              <p className="text-xs text-amber-700 dark:text-amber-300">{report.aiSynthesisError}</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 no-print shrink-0">
            <ReadAloudBar
              text={readAloudSummary}
              speechLocale={activeViewDef.speechLocale}
              compact
              label={t('common:readAloud')}
            />
            <button
              type="button"
              onClick={() =>
                onSaveReport({
                  parentReportId,
                  title: `${report.profileName} — ${mod?.goalPlan.goalCategory || 'Combined Analysis'}`,
                  type: 'Combined Analysis',
                  summary: report.threeLensSummary.observation,
                  systems: report.selectedSystems,
                  citationIds: report.citations.map((c) => c.citationId),
                  payload: report,
                })
              }
              className="min-h-[40px] px-4 rounded-xl bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-95"
            >
              <Save className="w-4 h-4" />
              <span>
                {savedNotice
                  ? t('common:saved')
                  : parentReportId
                    ? t('reports:saveNewVersion')
                    : t('reports:saveThis')}
              </span>
            </button>
          </div>
        </div>

        {/* Translate This Report Row + Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EEE8DC] dark:border-[#262E54] no-print">
          <button
            type="button"
            onClick={() => setShowWhyImportant((v) => !v)}
            className="min-h-[38px] px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#6957A5] dark:text-[#C5A46D]" />
            <span>{t('reports:whyImportantBtn')}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewTab('certainty')}
            className="min-h-[38px] px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5 text-[#0E7490] dark:text-[#38BDF8]" />
            <span>{t('reports:showCalculationBtn')}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSourcesBox((v) => !v)}
            className="min-h-[38px] px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#755A2A] dark:text-[#C5A46D]" />
            <span>{t('reports:showSourcesBtn', { count: report.citations.length })}</span>
          </button>
          {onAskFollowUp && (
            <button
              type="button"
              onClick={() =>
                onAskFollowUp(
                  `${report.profileName} (${mod?.goalPlan.goalCategory || 'report'}): ${importantBullets[0] || ''}`
                )
              }
              className="min-h-[38px] px-3 rounded-xl border border-[#6957A5]/40 text-xs font-semibold text-[#4E3C86] dark:text-[#EAD8B0] inline-flex items-center gap-1.5 hover:bg-[#6957A5]/10 cursor-pointer"
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              <span>{t('reports:askFollowUpBtn')}</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 bg-[#F8F6F0] dark:bg-[#161B34] p-1 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E]">
            <div className="w-40">
              <CosmicSelect
                ariaLabel={t('reports:translateToLabel')}
                size="sm"
                value={targetTranslateLang}
                onChange={(val) => setTargetTranslateLang(val)}
                options={catalog
                  .filter((l) => l.enabled && l.rolloutStatus !== 'unavailable')
                  .map((l) => ({
                    value: l.code,
                    label: `${l.nativeName} (${l.englishName})`,
                    description: l.script,
                  }))}
              />
            </div>
            <button
              type="button"
              disabled={translating}
              onClick={handleTranslateReport}
              data-testid="translate-report-btn"
              className="min-h-[34px] px-3 rounded-lg bg-[#6957A5] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{translating ? t('common:loadingLanguage') : t('reports:translateBtn')}</span>
            </button>
          </div>

          <div className="ms-auto flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  `${report.profileName.replace(/\s+/g, '_')}_report_${activeViewDef.code}.md`,
                  toMarkdownExport(report, displaySections, languagePreferences, translationBannerText),
                  'text/markdown'
                )
              }
              className="min-h-[38px] px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{t('common:downloadText')}</span>
            </button>
            {experienceMode === 'advanced' && (
              <button
                type="button"
                onClick={() =>
                  triggerDownload(
                    `${report.profileName.replace(/\s+/g, '_')}_report.json`,
                    JSON.stringify(
                      {
                        ...report,
                        activeTranslationView: activeTranslation || null,
                      },
                      null,
                      2
                    ),
                    'application/json'
                  )
                }
                className="min-h-[38px] px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileJson className="w-3.5 h-3.5" />
                <span>{t('common:downloadJson')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[38px] px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t('common:printPdf')}</span>
            </button>
          </div>
        </div>

        {showWhyImportant && (
          <div className="rounded-xl bg-[#6957A5]/8 dark:bg-[#6957A5]/20 border border-[#6957A5]/25 p-4 text-xs sm:text-sm text-[#252633] dark:text-[#E2E4F0]">
            {t('reports:whyImportantBody')}
          </div>
        )}

        {showSourcesBox && (
          <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] border border-[#DDD6C7] dark:border-[#2C345E] p-4 space-y-2">
            <div className="text-xs font-bold text-[#755A2A] dark:text-[#C5A46D]">
              {t('reports:sourcesReferencedTitle')}
            </div>
            <div className="flex flex-wrap gap-2">
              {report.citations.map((cit) => (
                <button
                  key={cit.citationId}
                  type="button"
                  onClick={() => onOpenCitation(cit.citationId)}
                  className="min-h-[36px] text-xs px-3 py-1 rounded-lg bg-white dark:bg-[#1D2240] border border-[#DDD6C7] dark:border-[#2C345E] hover:border-[#6957A5] cursor-pointer"
                >
                  {cit.bookTitle} <span className="font-mono ltr-preserve">[{cit.citationId}]</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 no-print" role="tablist" aria-label={t('reports:reportTitlePrefix', { name: report.profileName })}>
        {[
          { id: 'plain', label: t('reports:tabPlainStory'), icon: BookOpen },
          { id: 'sections', label: t('reports:tabAllSections', { count: displaySections?.length || 0 }), icon: Layers },
          { id: 'three_lens', label: t('reports:tabThreeLens', { count: report.perDomainInsights.length }), icon: Compass },
          { id: 'certainty', label: t('reports:tabCertainty'), icon: ShieldCheck },
        ].map((tabItem) => {
          const Icon = tabItem.icon;
          const active = viewTab === tabItem.id;
          return (
            <button
              key={tabItem.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setViewTab(tabItem.id as typeof viewTab)}
              className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'bg-[#171B35] dark:bg-[#6957A5] border-[#171B35] dark:border-[#C5A46D]/60 text-white shadow-sm'
                  : 'bg-[#F8F6F0] dark:bg-[#1B2140] border-[#DDD6C7] dark:border-[#2C345E] text-[#252633] dark:text-[#D5D2E3] hover:border-[#6957A5]/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tabItem.label}</span>
            </button>
          );
        })}
      </div>

      {viewTab === 'plain' && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#0E7490] dark:text-[#38BDF8]">
              {t('reports:foundHeading')}
            </div>
            <p className="text-base sm:text-lg text-[#171B35] dark:text-[#F2EFE9] leading-relaxed font-medium">
              {activeTranslation?.summary || executiveSection?.summary || report.threeLensSummary.observation}
            </p>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D]">
                {t('reports:importantPointsHeading')}
              </div>
              <ul className="space-y-2.5 text-sm text-[#252633] dark:text-[#E2E4F0]">
                {(importantBullets.length > 0 ? importantBullets : [report.threeLensSummary.traditional]).map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-1" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#34D399]">
                {t('reports:nextStepsHeading')}
              </div>
              {timingSection && (
                <p className="text-sm text-[#353749] dark:text-[#D5D2E3] leading-relaxed">
                  {timingSection.summary}
                </p>
              )}
              <ul className="space-y-2.5 text-sm text-[#252633] dark:text-[#E2E4F0]">
                {actionBullets.map((act, idx) => (
                  <li key={idx} className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] px-3.5 py-2.5 border border-black/5 dark:border-white/5">
                    {act}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
            <button
              type="button"
              onClick={() => setShowMoreDetail((m) => !m)}
              aria-expanded={showMoreDetail}
              className="w-full min-h-[44px] flex items-center justify-between text-start font-display text-xl font-bold text-[#171B35] dark:text-white cursor-pointer"
            >
              <span>{t('reports:learnMoreHeading')}</span>
              {showMoreDetail ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>

            {showMoreDetail && (
              <div className="space-y-4 pt-2 border-t border-[#EEE8DC] dark:border-[#262E54]">
                {report.perDomainInsights.map((d) => (
                  <ThreeLensCard
                    key={d.domain}
                    title={d.title}
                    lens={{ observation: d.observation, traditional: d.traditional, evidence: d.evidence }}
                    citationIds={d.citationIds}
                    onOpenCitation={onOpenCitation}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] p-5 text-xs sm:text-sm text-[#353749] dark:text-[#D5D2E3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <strong>{t('reports:howReachedHeading')}</strong> {report.threeLensSummary.evidence}
            </div>
            <button
              type="button"
              onClick={() => setViewTab('certainty')}
              className="min-h-[40px] px-4 rounded-xl bg-white dark:bg-[#1D2240] border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold shrink-0 cursor-pointer"
            >
              {t('reports:inspectCertaintyBtn')}
            </button>
          </section>
        </div>
      )}

      {viewTab === 'sections' && mod && displaySections && (
        <div className="space-y-4">
          {displaySections.map((sec, idx) => (
            <article
              key={sec.id}
              className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#6957A5] dark:text-[#C5A46D] ltr-preserve">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h4 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                    {sec.title || getLocalizedSectionTitle(sec.id, activeViewDef.code)}
                  </h4>
                </div>
                <span className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${PROVENANCE_COLOR[sec.provenance]}`}>
                  {sec.provenance}
                </span>
              </div>

              <p className="text-sm text-[#252633] dark:text-[#E2DFEC] leading-relaxed">{sec.summary}</p>

              {sec.bullets.length > 0 && (
                <ul className="space-y-1.5 text-xs sm:text-sm text-[#252633] dark:text-[#D5D2E3] list-disc ps-5">
                  {sec.bullets.map((b, i) => (
                    <li key={i} className="leading-relaxed">
                      {b}
                    </li>
                  ))}
                </ul>
              )}

              {sec.analyticalDetails && (
                <div className="rounded-xl bg-[#0F766E]/8 dark:bg-[#0F766E]/15 border border-[#0F766E]/30 p-3 text-xs text-[#252633] dark:text-[#E2DFEC]">
                  <span className="font-bold text-[#0F766E] dark:text-[#34D399]">{t('reports:researchNotePrefix')} </span>
                  {sec.analyticalDetails}
                </div>
              )}

              {sec.citationIds && sec.citationIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1 ltr-preserve">
                  {sec.citationIds.map((cid) => (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => onOpenCitation(cid)}
                      className="min-h-[34px] text-xs font-mono px-2.5 py-1 rounded-lg bg-[#EEE8DC] dark:bg-[#222A4A] text-[#755A2A] dark:text-[#C5A46D] hover:bg-[#6957A5] hover:text-white cursor-pointer"
                    >
                      [{cid}]
                    </button>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {(viewTab === 'three_lens' || !mod) && (
        <div className="space-y-6">
          <ThreeLensCard
            title={t('reports:tabThreeLens', { count: report.perDomainInsights.length })}
            lens={report.threeLensSummary}
            citationIds={report.citations.map((c) => c.citationId)}
            onOpenCitation={onOpenCitation}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <h4 className="font-display text-xl font-bold text-[#0F766E] dark:text-[#34D399]">
                {t('reports:whereAgreeHeading')}
              </h4>
              {report.convergences.map((conv) => (
                <div key={conv.theme} className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-4 space-y-1.5 text-xs sm:text-sm">
                  <div className="font-bold text-[#171B35] dark:text-white">{conv.theme}</div>
                  <p className="text-[#252633] dark:text-[#D9D6E6] leading-relaxed">{conv.summary}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <h4 className="font-display text-xl font-bold text-[#755A2A] dark:text-[#C5A46D]">
                {t('reports:differentTraditionsHeading')}
              </h4>
              {report.methodologicalTensions.map((ten) => (
                <div key={ten.topic} className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-4 space-y-1.5 text-xs sm:text-sm">
                  <div className="font-bold text-[#171B35] dark:text-white">{ten.topic}</div>
                  <div className="text-[#6957A5] dark:text-[#C5A46D] font-semibold">
                    {ten.systemA} vs. {ten.systemB}
                  </div>
                  <p className="text-[#252633] dark:text-[#D9D6E6] leading-relaxed">{ten.explanation}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {report.perDomainInsights.map((d) => (
              <ThreeLensCard
                key={d.domain}
                title={d.title}
                lens={{ observation: d.observation, traditional: d.traditional, evidence: d.evidence }}
                citationIds={d.citationIds}
                onOpenCitation={onOpenCitation}
              />
            ))}
          </div>
        </div>
      )}

      {viewTab === 'certainty' && mod && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
            <h4 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              {t('reports:verifiedVsApproxHeading')}
            </h4>
            <div className="divide-y divide-[#EEE8DC] dark:divide-[#262E54] text-xs sm:text-sm">
              {mod.goalPlan.requiredInputsStatus.map((item) => (
                <div key={item.field} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-[#171B35] dark:text-white">{item.label}</div>
                    <div className="text-[#5A5C6E] dark:text-[#B8B5C8] mt-0.5">{item.value}</div>
                    <div className="text-xs text-[#5A5C6E] dark:text-[#9E9AB6]">{item.impactNote}</div>
                  </div>
                  <PolarityBadge tone={CERTAINTY_TONE[item.certainty]} label={certaintyLabel[item.certainty]} />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <h4 className="font-display text-xl font-bold text-[#171B35] dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>{t('reports:honestyChecksHeading')}</span>
              </h4>
              <div className="space-y-2 text-xs">
                {mod.validationChecks.map((vc) => (
                  <div
                    key={vc.check}
                    className={`rounded-xl border p-3 flex items-start justify-between gap-2.5 ${
                      vc.passed
                        ? 'bg-emerald-500/6 border-emerald-500/25'
                        : 'bg-amber-500/8 border-amber-500/30'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {vc.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-bold text-[#171B35] dark:text-white">{vc.check}</div>
                        <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">{vc.note}</div>
                      </div>
                    </div>
                    <PolarityBadge
                      compact
                      tone={vc.passed ? 'positive' : 'caution'}
                      label={vc.passed ? t('common:passed') : t('common:note')}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <h4 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                {t('reports:excludedToolsHeading')}
              </h4>
              <div className="space-y-2 text-xs">
                {mod.goalPlan.excludedSystems.map((ex) => (
                  <div key={ex.domain} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3">
                    <span className="font-mono font-bold uppercase text-[#6957A5] dark:text-[#C5A46D]">
                      {ex.domain}
                    </span>
                    <div className="text-[#5A5C6E] dark:text-[#B8B5C8] mt-0.5">{ex.reason}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
