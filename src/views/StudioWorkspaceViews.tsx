import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  Download,
  Edit3,
  FlaskConical,
  FolderKanban,
  HelpCircle,
  History,
  Languages,
  Layers,
  MapPin,
  MessageSquarePlus,
  Plus,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  ConfirmDialog,
  FriendlyErrorCard,
  PagePurposeHeader,
} from '../components/AccessiblePrimitives';
import { GuidedJourneyWizard } from '../components/GuidedJourneyWizard';
import { LanguageSelector } from '../components/LanguageSelector';
import { ThreeLensCard } from '../components/ThreeLensCard';
import { CosmicSelect } from '../components/CosmicSelect';
import { PolarityBadge } from '../components/SemanticIndicators';
import { ModularReportView } from './ModularReportView';
import { GOAL_BLUEPRINTS } from '../engines/personalizationEngine';
import {
  DEFAULT_LANGUAGE_CATALOG,
  getLanguageDefinition,
  MULTILINGUAL_GLOSSARY,
  normalizeLanguageTag,
} from '../i18n/languageRegistry';
import { createDefaultLanguagePreferences } from '../i18n/languagePreferences';
import {
  formatLocalizedCurrency,
  formatLocalizedDate,
  formatLocalizedDateTime,
  formatLocalizedNumber,
  formatLocalizedTime,
} from '../i18n/localeFormatting';
import { ALL_REPORT_SECTIONS } from '../server/defaultConfig';
import {
  answerAppHelpQuestion,
  GLOSSARY_TERMS,
  HELP_TOPICS,
  searchCities,
} from '../utils/glossary';
import type {
  BirthProfileInput,
  CalendarPreference,
  CmsContentConfig,
  CombinedAnalysisResponse,
  DateFormatPreference,
  DomainId,
  DynamicModuleConfig,
  ExperienceMode,
  ExplanationLevel,
  FeatureFlagsConfig,
  GoalIntentPlan,
  HabitLogEntry,
  KnowledgePassage,
  LanguageCode,
  LanguageDefinition,
  MeasurementSystemPreference,
  MethodologyConfig,
  NumberSystemPreference,
  ProfileType,
  ReportPresetConfig,
  ReportPresetId,
  ReportSectionId,
  SavedReport,
  ScreenId,
  SubscriptionPlanConfig,
  SupportedLanguage,
  SupportTicket,
  TextSizeScale,
  TimeFormatPreference,
  TimelineEvent,
  UserAccount,
  UserLanguagePreferences,
} from '../types/cosmic';

const DOMAIN_LABELS: { id: DomainId; label: string; desc: string }[] = [
  { id: 'astrology', label: 'Parashari Jyotish', desc: 'Sidereal Lagna, Nakshatra & Dasha' },
  { id: 'numerology', label: 'Numerology & Lo Shu', desc: 'Life Path & Pythagorean/Chaldean matrix' },
  { id: 'vastu', label: 'Vastu Shastra', desc: 'Mandala & daylight alignment' },
  { id: 'panchang', label: 'Panchang & Muhurat', desc: 'Solar-lunar timing & Choghadiya' },
  { id: 'lalkitab', label: 'Lal Kitab', desc: 'Fixed Aries Pakka Ghar contrast' },
  { id: 'psychology', label: 'Behavioral Psychology', desc: 'IPIP Big Five & habit loop' },
  { id: 'scriptures', label: 'Gita & Upanishads', desc: 'Philosophical agency anchor' },
  { id: 'palmistry', label: 'Hastarekha (Opt-In)', desc: 'Cultural motif lens' },
  { id: 'samudrika', label: 'Samudrika (Opt-In)', desc: 'Classical iconography boundaries' },
  { id: 'gemstones', label: 'Gemstones & Upaya', desc: 'Mineralogy & zero-cost habits' },
];

export function CombinedStudioView({
  activeProfile,
  initialGoalId,
  authToken,
  modules,
  reportPresets,
  flags,
  defaultLanguage,
  defaultDepth,
  defaultAnalytical,
  experienceMode = 'easy',
  languagePreferences,
  languagesCatalog,
  onSaveProfile,
  onSaveReport,
  onOpenCitation,
  onAskFollowUp,
  onNavigate,
}: {
  activeProfile: BirthProfileInput;
  initialGoalId?: string;
  authToken: string | null;
  modules: DynamicModuleConfig[];
  reportPresets: ReportPresetConfig[];
  flags: FeatureFlagsConfig;
  defaultLanguage: SupportedLanguage;
  defaultDepth: ExplanationLevel;
  defaultAnalytical: boolean;
  experienceMode?: ExperienceMode;
  languagePreferences?: UserLanguagePreferences;
  languagesCatalog?: LanguageDefinition[];
  onSaveProfile?: (p: BirthProfileInput) => Promise<void>;
  onSaveReport: (rep: {
    parentReportId?: string;
    title: string;
    type: SavedReport['type'];
    summary: string;
    systems: DomainId[];
    citationIds: string[];
    payload?: unknown;
  }) => Promise<SavedReport | undefined | void>;
  onOpenCitation: (cid: string) => void;
  onAskFollowUp?: (q: string) => void;
  onNavigate: (s: ScreenId) => void;
}) {
  const { t, i18n } = useTranslation(['reports', 'forms', 'common', 'notifications']);
  const catalog = useMemo(
    () => (languagesCatalog && languagesCatalog.length > 0 ? languagesCatalog : DEFAULT_LANGUAGE_CATALOG),
    [languagesCatalog]
  );
  const enabledLangDefs = useMemo(
    () => catalog.filter((l) => l.enabled && l.rolloutStatus !== 'unavailable'),
    [catalog]
  );

  const [studioViewMode, setStudioViewMode] = useState<'wizard' | 'advanced'>(
    experienceMode === 'easy' ? 'wizard' : 'advanced'
  );
  const [wizardCollapsed, setWizardCollapsed] = useState(false);
  const [goalCategory, setGoalCategory] = useState<string>(initialGoalId || 'career_direction');
  const [question, setQuestion] = useState<string>('');
  const [intentPlan, setIntentPlan] = useState<GoalIntentPlan | null>(null);
  const [selectedSystems, setSelectedSystems] = useState<DomainId[]>([
    'astrology',
    'numerology',
    'psychology',
    'scriptures',
  ]);
  const [presetId, setPresetId] = useState<ReportPresetId>('detailed');
  const [customSections, setCustomSections] = useState<ReportSectionId[]>([
    'executive_summary',
    'user_profile_inputs',
    'main_question',
    'domain_analysis',
    'recommended_actions',
    'sources_references',
  ]);
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>(defaultDepth);
  const [language, setLanguage] = useState<SupportedLanguage>(() =>
    normalizeLanguageTag(languagePreferences?.reportLanguage || defaultLanguage || i18n.language, catalog)
  );
  const [analyticalMode, setAnalyticalMode] = useState<boolean>(defaultAnalytical);
  const [useAiSynthesis, setUseAiSynthesis] = useState(false);

  const [planning, setPlanning] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<CombinedAnalysisResponse | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [savedReportId, setSavedReportId] = useState<string | undefined>(undefined);
  const [parentReportId, setParentReportId] = useState<string | undefined>(undefined);

  useEffect(() => {
    setStudioViewMode(experienceMode === 'easy' ? 'wizard' : 'advanced');
  }, [experienceMode]);

  useEffect(() => {
    const nextLang = normalizeLanguageTag(languagePreferences?.reportLanguage || defaultLanguage, catalog);
    setLanguage(nextLang);
  }, [languagePreferences?.reportLanguage, defaultLanguage, catalog]);

  const runPlanner = async (goalId: string, qText: string, explicit?: DomainId[]) => {
    setPlanning(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/v1/personalization/plan', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          goalCategory: goalId,
          question: qText,
          profile: activeProfile,
          explicitDomains: explicit,
        }),
      });
      if (res.ok) {
        const data: GoalIntentPlan = await res.json();
        setIntentPlan(data);
        if (!explicit) {
          setSelectedSystems(data.recommendedSystems);
          setPresetId(data.suggestedPreset);
        }
      }
    } finally {
      setPlanning(false);
    }
  };

  useEffect(() => {
    const bp = GOAL_BLUEPRINTS.find((b) => b.id === (initialGoalId || 'career_direction'));
    if (initialGoalId) {
      setGoalCategory(initialGoalId);
    }
    runPlanner(initialGoalId || 'career_direction', bp?.promptHint || question);
  }, [activeProfile.id, initialGoalId]);

  const toggleSystem = (id: DomainId) => {
    setSelectedSystems((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const toggleCustomSection = (id: ReportSectionId) => {
    setCustomSections((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const runAnalysis = async () => {
    setRunning(true);
    setSavedNotice(false);
    setSavedReportId(undefined);
    setError(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/v1/analyses', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          profile: activeProfile,
          selectedSystems,
          goalCategory,
          question: question.trim() || undefined,
          presetId,
          customSectionIds: presetId === 'custom' ? customSections : undefined,
          explanationLevel,
          analyticalMode,
          language,
          useAiSynthesis,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not generate report.');
        return;
      }
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error.');
    } finally {
      setRunning(false);
    }
  };

  const runWizardAnalysis = async (params: {
    profile: BirthProfileInput;
    goalCategory: string;
    question: string;
    selectedSystems: DomainId[];
    presetId: ReportPresetId;
    explanationLevel: ExplanationLevel;
  }) => {
    setRunning(true);
    setSavedNotice(false);
    setSavedReportId(undefined);
    setError(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/v1/analyses', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          profile: params.profile,
          selectedSystems: params.selectedSystems,
          goalCategory: params.goalCategory,
          question: params.question.trim() || undefined,
          presetId: params.presetId,
          explanationLevel: params.explanationLevel,
          analyticalMode: false,
          language,
          useAiSynthesis,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not generate report.');
        return;
      }
      setReport(data);
      setWizardCollapsed(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error.');
    } finally {
      setRunning(false);
    }
  };

  const enabledDomains = new Set(modules.filter((m) => m.enabled && m.domainId).map((m) => m.domainId!));
  const activePreset = reportPresets.find((p) => p.id === presetId) || reportPresets[0];

  return (
    <div className="space-y-6">
      <PagePurposeHeader
        eyebrow={t('navigation:studio')}
        title={t('reports:generateReportBtn')}
        whatYouCanDo={t('reports:pickTopicHint')}
      />

      {studioViewMode === 'wizard' ? (
        <>
          {wizardCollapsed && report ? (
            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 no-print">
              <div className="text-xs sm:text-sm text-[#353749] dark:text-[#D5D2E3]">
                <strong className="text-[#171B35] dark:text-white">
                  {t('reports:reportTitlePrefix', { name: activeProfile.name })}
                </strong>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setWizardCollapsed(false)}
                  className="min-h-[38px] px-3.5 rounded-xl border border-[#6957A5]/40 text-xs font-semibold text-[#4E3C86] dark:text-[#EAD8B0] hover:bg-[#6957A5]/10 cursor-pointer"
                >
                  {t('reports:wizardStep2')}
                </button>
                <button
                  type="button"
                  onClick={() => setStudioViewMode('advanced')}
                  className="min-h-[38px] px-3.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold text-[#5A5C6E] dark:text-[#C5C2D4] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  {t('reports:switchFullStudio')}
                </button>
              </div>
            </div>
          ) : (
            <GuidedJourneyWizard
              activeProfile={activeProfile}
              initialGoalId={initialGoalId}
              running={running}
              languagePreferences={languagePreferences}
              languagesCatalog={catalog}
              onSaveProfile={onSaveProfile}
              onGenerate={runWizardAnalysis}
              onSwitchToAdvancedBuilder={() => setStudioViewMode('advanced')}
            />
          )}
          {error && <FriendlyErrorCard error={error} onDismiss={() => setError(null)} />}
        </>
      ) : (
        <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-5 no-print">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D] flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" />
                <span>{t('reports:switchFullStudio')}</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white mt-0.5">
                {t('navigation:studio')}
              </h2>
              <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] mt-1">
                {t('common:activeProfile')}: <strong>{activeProfile.name}</strong> ({activeProfile.profileType || 'personal'}) ·{' '}
                {activeProfile.occupation || t('common:notProvided')} ·{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('workspace')}
                  className="text-[#6957A5] dark:text-[#C5A46D] font-semibold underline cursor-pointer"
                >
                  {t('profile:editProfile')}
                </button>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStudioViewMode('wizard')}
              className="min-h-[38px] px-3.5 rounded-xl border border-[#6957A5]/40 text-xs font-semibold text-[#4E3C86] dark:text-[#EAD8B0] hover:bg-[#6957A5]/10 cursor-pointer"
            >
              {t('home:startGuidedReport')}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {flags.enableAnalyticalMode && (
              <button
                type="button"
                onClick={() => setAnalyticalMode((a) => !a)}
                className={`h-10 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  analyticalMode
                    ? 'bg-[#0F766E] border-[#0F766E] text-white'
                    : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>{analyticalMode ? t('onboarding:analyticalOn') : t('onboarding:analyticalOff')}</span>
              </button>
            )}
            {flags.enableAiSynthesis && (
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer bg-[#F8F6F0] dark:bg-[#222A4A] px-3.5 h-10 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E]">
                <input
                  type="checkbox"
                  checked={useAiSynthesis}
                  onChange={(e) => setUseAiSynthesis(e.target.checked)}
                  className="w-4 h-4 accent-[#6957A5]"
                />
                <Sparkles className="w-3.5 h-3.5 text-[#6957A5] dark:text-[#C5A46D]" />
                <span>{t('reports:aiSynthesisToggle')}</span>
              </label>
            )}
          </div>

          {/* Step 1: Goal & Question */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 text-xs">
            <div className="lg:col-span-4">
              <CosmicSelect
                label={t('reports:wizardStep1')}
                size="lg"
                value={goalCategory}
                leadingIcon={<Target className="w-3.5 h-3.5" />}
                onChange={(next) => {
                  setGoalCategory(next);
                  runPlanner(next, question);
                }}
                options={[
                  ...GOAL_BLUEPRINTS.map((g) => ({
                    value: g.id,
                    label: g.label,
                    description: g.expectedOutcome,
                    tone: 'cosmic' as const,
                  })),
                  {
                    value: 'auto',
                    label: t('reports:goalCustom'),
                    description: t('reports:goalCustomDesc'),
                    tone: 'analytical' as const,
                  },
                ]}
              />
            </div>
            <label className="lg:col-span-6 font-semibold space-y-1">
              <span>{t('reports:optionalQuestionLabel')}</span>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={t('reports:questionPlaceholder')}
                className="w-full h-11 px-3.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              />
            </label>
            <div className="lg:col-span-2 flex items-end">
              <button
                type="button"
                disabled={planning}
                onClick={() => runPlanner(goalCategory, question)}
                className="w-full h-11 rounded-xl border border-[#6957A5] text-[#6957A5] dark:text-[#C5A46D] dark:border-[#C5A46D] font-bold hover:bg-[#6957A5]/10 cursor-pointer"
              >
                {planning ? t('common:loading') : t('forms:submitCalculate')}
              </button>
            </div>
          </div>

          {/* Intent Plan Diagnostics */}
          {intentPlan && (
            <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] border border-[#E5DFD2] dark:border-[#2C345E] p-4 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#171B35] dark:text-white">
                  {intentPlan.goalCategory}
                </span>
                <span className="text-[#0F766E] dark:text-[#34D399] font-semibold">
                  {intentPlan.expectedOutcome}
                </span>
              </div>
              {intentPlan.missingEssentialInputs.length > 0 && (
                <div className="text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t('reports:verifiedVsApproxHeading')}: {intentPlan.missingEssentialInputs.join(', ')}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Domain System Selector */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[#5A5C6E] dark:text-[#9E9AB6]">
              {t('reports:relevantSystems', { defaultValue: 'Knowledge Systems' })} ({formatLocalizedNumber(selectedSystems.length, languagePreferences)})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {DOMAIN_LABELS.filter((sys) => enabledDomains.size === 0 || enabledDomains.has(sys.id)).map((sys) => {
                const active = selectedSystems.includes(sys.id);
                const reason = intentPlan?.inclusionRationale[sys.id];
                return (
                  <button
                    key={sys.id}
                    type="button"
                    onClick={() => toggleSystem(sys.id)}
                    title={reason || sys.desc}
                    className={`rounded-xl border p-3 text-start transition-colors cursor-pointer ${
                      active
                        ? 'border-[#6957A5] bg-[#6957A5]/10 dark:bg-[#6957A5]/25 dark:border-[#C5A46D]'
                        : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0]/50 dark:bg-[#161B34] opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-xs text-[#171B35] dark:text-white">{sys.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-[#6957A5] dark:text-[#C5A46D] shrink-0" />}
                    </div>
                    <div className="text-[11px] text-[#5A5C6E] dark:text-[#B8B5C8] mt-1 line-clamp-2">
                      {reason || sys.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Preset, Depth, Language */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-[#EEE8DC] dark:border-[#262E54]">
            <CosmicSelect
              label={t('reports:presetsLabel')}
              value={presetId}
              leadingIcon={<Layers className="w-3.5 h-3.5" />}
              onChange={(val) => setPresetId(val as ReportPresetId)}
              options={reportPresets.map((p) => ({
                value: p.id,
                label: `${p.name} (${p.id === 'custom' ? customSections.length : p.sections.length})`,
                description: p.description,
                tone: p.id === 'custom' ? 'analytical' : 'cosmic',
              }))}
            />
            <CosmicSelect
              label={t('forms:readingDepthLabel')}
              value={explanationLevel}
              leadingIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
              onChange={(val) => setExplanationLevel(val as ExplanationLevel)}
              options={[
                { value: 'simple', label: t('onboarding:depthSimple'), description: t('onboarding:depthSimpleDesc'), tone: 'positive' },
                { value: 'standard', label: t('onboarding:depthStandard'), description: t('onboarding:depthStandardDesc'), tone: 'cosmic' },
                { value: 'advanced', label: t('onboarding:depthAdvanced'), description: t('onboarding:depthAdvancedDesc'), tone: 'analytical' },
                { value: 'expert', label: t('onboarding:depthExpert'), description: t('onboarding:depthExpertDesc'), tone: 'caution' },
              ]}
            />
            <CosmicSelect
              label={t('forms:reportLangLabel')}
              value={language}
              leadingIcon={<Languages className="w-3.5 h-3.5" />}
              onChange={(val) => setLanguage(val as SupportedLanguage)}
              options={enabledLangDefs.map((l) => ({
                value: l.code,
                label: `${l.nativeName} (${l.englishName})`,
                description: `${l.script} · ${
                  l.rolloutStatus === 'fully_supported'
                    ? t('common:fullySupportedNotice')
                    : l.rolloutStatus === 'beta'
                      ? t('common:betaNotice')
                      : t('common:developmentNotice')
                }`,
              }))}
            />
          </div>

          {activePreset && (
            <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
              <strong>{activePreset.name}:</strong> {activePreset.description}
            </p>
          )}

          {presetId === 'custom' && (
            <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] border border-[#DDD6C7] dark:border-[#2C345E] p-4 space-y-2">
              <div className="text-xs font-bold text-[#171B35] dark:text-white">
                {t('reports:customSectionsLabel')} ({customSections.length} / {ALL_REPORT_SECTIONS.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ALL_REPORT_SECTIONS.map((sec) => {
                  const chosen = customSections.includes(sec.id);
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => toggleCustomSection(sec.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        chosen
                          ? 'bg-[#171B35] dark:bg-[#6957A5] text-white'
                          : 'bg-white dark:bg-[#1D2240] border border-[#DDD6C7] dark:border-[#2C345E]'
                      }`}
                    >
                      {sec.title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {error && <FriendlyErrorCard error={error} onDismiss={() => setError(null)} />}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={runAnalysis}
              disabled={running}
              className="h-11 px-6 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer hover:opacity-95 disabled:opacity-50"
            >
              <Layers className="w-4 h-4" />
              <span>{running ? t('reports:generatingReport') : t('reports:generateReportBtn')}</span>
            </button>
          </div>
        </section>
      )}

      {report && (
        <ModularReportView
          report={report}
          savedNotice={savedNotice}
          parentReportId={parentReportId}
          reportId={savedReportId}
          authToken={authToken}
          experienceMode={experienceMode}
          languagePreferences={languagePreferences}
          languagesCatalog={catalog}
          onSaveReport={async (rep) => {
            const created = await onSaveReport(rep);
            if (created && typeof created === 'object' && 'id' in created) {
              setSavedReportId(created.id);
            }
            setSavedNotice(true);
            setParentReportId(undefined);
            return created;
          }}
          onOpenCitation={onOpenCitation}
          onAskFollowUp={onAskFollowUp}
        />
      )}
    </div>
  );
}

const PROFILE_TYPES: { id: ProfileType; label: string }[] = [
  { id: 'personal', label: 'Personal' },
  { id: 'professional', label: 'Professional' },
  { id: 'business', label: 'Business / Startup' },
  { id: 'family', label: 'Family' },
  { id: 'project', label: 'Project' },
];

export function WorkspaceView({
  profiles,
  bookmarks,
  passages,
  savedReports,
  habitLogs,
  authToken,
  flags,
  languagePreferences,
  languagesCatalog,
  onSelectProfile,
  onSaveProfile,
  onDeleteProfile,
  onRefreshWorkspace,
  onOpenCitation,
  onClearData,
}: {
  profiles: BirthProfileInput[];
  bookmarks: string[];
  passages: KnowledgePassage[];
  savedReports: SavedReport[];
  habitLogs: HabitLogEntry[];
  authToken: string | null;
  flags: FeatureFlagsConfig;
  languagePreferences?: UserLanguagePreferences;
  languagesCatalog?: LanguageDefinition[];
  onSelectProfile: (id: string) => void;
  onSaveProfile: (p: BirthProfileInput) => Promise<void>;
  onDeleteProfile: (id: string) => Promise<void>;
  onRefreshWorkspace?: () => Promise<void>;
  onOpenCitation: (cid: string) => void;
  onClearData: () => Promise<void>;
}) {
  const { t, i18n } = useTranslation(['profile', 'forms', 'common', 'reports']);
  const catalog = useMemo(
    () => (languagesCatalog && languagesCatalog.length > 0 ? languagesCatalog : DEFAULT_LANGUAGE_CATALOG),
    [languagesCatalog]
  );
  const fmtCtx = useMemo(
    () =>
      languagePreferences || {
        interfaceLanguage: i18n.language,
        locale: getLanguageDefinition(i18n.language, catalog).defaultLocale,
      },
    [languagePreferences, i18n.language, catalog]
  );
  const [typeFilter, setTypeFilter] = useState<ProfileType | 'all'>('all');
  const [editingProfile, setEditingProfile] = useState<BirthProfileInput | null>(null);
  const [goalsDraft, setGoalsDraft] = useState('');
  const [valuesDraft, setValuesDraft] = useState('');
  const [newMilestone, setNewMilestone] = useState<{
    era: TimelineEvent['era'];
    dateOrPeriod: string;
    title: string;
    category: TimelineEvent['category'];
    notes: string;
  }>({
    era: 'present',
    dateOrPeriod: '2026-12',
    title: '',
    category: 'career',
    notes: '',
  });
  const [inspectReport, setInspectReport] = useState<SavedReport | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmPurgeOpen, setConfirmPurgeOpen] = useState(false);
  const [cityPickerQuery, setCityPickerQuery] = useState('');

  const bookmarkedPassages = passages.filter((p) => bookmarks.includes(p.citationId));
  const filteredProfiles =
    typeFilter === 'all' ? profiles : profiles.filter((p) => (p.profileType || 'personal') === typeFilter);
  const suggestedCities = useMemo(() => searchCities(cityPickerQuery), [cityPickerQuery]);

  const openEditor = (p?: BirthProfileInput) => {
    const base: BirthProfileInput = p
      ? structuredClone(p)
      : {
          profileType: 'personal',
          name: '',
          dateOfBirth: '1994-05-15',
          timeOfBirth: '09:00',
          timeAccuracy: 'exact',
          city: 'New Delhi, India',
          latitude: 28.6139,
          longitude: 77.209,
          timezoneOffsetHours: 5.5,
          ayanamsa: 'lahiri',
          chartStyle: 'north',
          occupation: '',
          education: '',
          goals: [],
          values: [],
          timeline: [],
        };
    setEditingProfile(base);
    setGoalsDraft((base.goals || []).join(', '));
    setValuesDraft((base.values || []).join(', '));
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile) return;
    const payload: BirthProfileInput = {
      ...editingProfile,
      goals: goalsDraft
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      values: valuesDraft
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    await onSaveProfile(payload);
    setEditingProfile(null);
  };

  const addTimelineMilestone = () => {
    if (!editingProfile || !newMilestone.title.trim()) return;
    const item: TimelineEvent = {
      id: `tl-${Date.now()}`,
      era: newMilestone.era,
      dateOrPeriod: newMilestone.dateOrPeriod || '2026',
      title: newMilestone.title.trim(),
      category: newMilestone.category,
      notes: newMilestone.notes.trim(),
      sourceType: newMilestone.era === 'future' ? 'user_goal' : 'user_recorded',
    };
    setEditingProfile({
      ...editingProfile,
      timeline: [...(editingProfile.timeline || []), item],
    });
    setNewMilestone({ ...newMilestone, title: '', notes: '' });
  };

  const exportProfileJson = async (id: string) => {
    const headers: Record<string, string> = {};
    if (authToken) headers.Authorization = `Bearer ${authToken}`;
    const res = await fetch(`/api/v1/workspace/profiles/${encodeURIComponent(id)}/export`, {
      credentials: 'include',
      headers,
    });
    if (res.ok) {
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${id}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="space-y-6">
      <PagePurposeHeader
        eyebrow={t('profile:eyebrow')}
        title={t('profile:title')}
        whatYouCanDo={t('profile:subtitle')}
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Multi-Type Profile Manager */}
        <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              {t('common:activeProfile')} ({formatLocalizedNumber(filteredProfiles.length, fmtCtx)})
            </h3>
            <button
              type="button"
              onClick={() => openEditor()}
              className="h-9 px-3.5 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('profile:createNew')}</span>
            </button>
          </div>

          {flags.enableMultiProfileTypes && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTypeFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  typeFilter === 'all' ? 'bg-[#6957A5] text-white' : 'bg-[#EEE8DC] dark:bg-[#222A4A]'
                }`}
              >
                All
              </button>
              {PROFILE_TYPES.map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setTypeFilter(pt.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    typeFilter === pt.id ? 'bg-[#6957A5] text-white' : 'bg-[#EEE8DC] dark:bg-[#222A4A]'
                  }`}
                >
                  {t(`profile:${pt.id}`, pt.label)}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-2.5">
            {filteredProfiles.map((p) => {
              const pid = p.id || p.name;
              const pType = p.profileType || 'personal';
              return (
                <div
                  key={pid}
                  className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3.5 text-xs space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#171B35] dark:text-white">{p.name}</span>
                        <span className="px-2 py-0.5 rounded bg-[#C5A46D]/20 text-[#755A2A] dark:text-[#C5A46D] text-[10px] font-bold uppercase">
                          {t(`profile:${pType}`, pType)}
                        </span>
                      </div>
                      <div className="text-[#5A5C6E] dark:text-[#B8B5C8] mt-0.5">
                        {formatLocalizedDate(p.dateOfBirth, fmtCtx)} · {formatLocalizedTime(p.timeOfBirth, fmtCtx)} ({p.timeAccuracy}) · {p.city}
                      </div>
                      {p.occupation && (
                        <div className="text-[#252633] dark:text-[#D5D2E3] mt-0.5">
                          {p.occupation} {p.timeline?.length ? `· ${formatLocalizedNumber(p.timeline.length, fmtCtx)} ${t('profile:timelineTitle')}` : ''}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectProfile(pid)}
                        className="h-8 px-2.5 rounded-lg bg-[#6957A5] text-white font-semibold cursor-pointer"
                      >
                        {t('profile:selectProfile')}
                      </button>
                      <button
                        type="button"
                        aria-label={`${t('profile:editProfile')} ${p.name}`}
                        onClick={() => openEditor(p)}
                        className="h-8 w-8 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] flex items-center justify-center cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {p.id && (
                        <button
                          type="button"
                          aria-label={`${t('profile:exportData')} ${p.name}`}
                          onClick={() => exportProfileJson(p.id!)}
                          className="h-8 w-8 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] flex items-center justify-center cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {p.id && profiles.length > 1 && (
                        <button
                          type="button"
                          aria-label={`${t('profile:deleteProfile')} ${p.name}`}
                          onClick={() => setConfirmDeleteId(p.id!)}
                          className="h-9 w-9 rounded-lg border border-rose-500/40 text-rose-600 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bookmarked Passages */}
        <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
          <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
            {t('profile:savedPassagesTitle', { count: bookmarkedPassages.length })}
          </h3>
          {bookmarkedPassages.length === 0 ? (
            <p className="text-xs text-[#5A5C6E]">{t('common:notProvided')}</p>
          ) : (
            <div className="space-y-2">
              {bookmarkedPassages.map((bp) => (
                <button
                  key={bp.citationId}
                  type="button"
                  onClick={() => onOpenCitation(bp.citationId)}
                  className="w-full text-start rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 hover:border-[#6957A5] cursor-pointer text-xs"
                >
                  <div className="font-mono text-[#6957A5] dark:text-[#C5A46D] ltr-preserve inline-block">
                    [{bp.citationId}] · {bp.bookTitle}
                  </div>
                  <div className="text-[#252633] dark:text-[#E2DFEC] mt-1 line-clamp-2">{bp.englishText}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Saved Reports (with Version History + Independent Report Translation) & Habit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              {t('profile:savedReportsTitle', { count: savedReports.length })}
            </h3>
            <span className="text-[11px] text-[#5A5C6E] dark:text-[#B8B5C8]">
              {t('profile:independentReportHint')}
            </span>
          </div>
          {savedReports.length === 0 ? (
            <p className="text-xs text-[#5A5C6E]">{t('profile:noSavedReports')}</p>
          ) : (
            <div className="space-y-2.5">
              {savedReports.map((rep) => {
                const origCode = rep.originalLanguage || 'en';
                const origDef = getLanguageDefinition(origCode, catalog);
                const translatedCodes = Object.keys(rep.translations || {});
                return (
                  <div key={rep.id} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3.5 text-xs space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm text-[#171B35] dark:text-white">{rep.title}</div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span className="px-2 py-0.5 rounded bg-[#6957A5]/10 text-[#6957A5] dark:text-[#C5A46D] text-[10px] font-semibold">
                            {t('profile:originalReportBadge', { lang: origDef.nativeName })}
                          </span>
                          {translatedCodes.map((tc) => (
                            <span
                              key={tc}
                              className="px-2 py-0.5 rounded bg-[#0F766E]/10 text-[#0F766E] dark:text-[#34D399] text-[10px] font-semibold"
                            >
                              {t('profile:translatedViewBadge', {
                                lang: getLanguageDefinition(tc, catalog).nativeName,
                              })}
                            </span>
                          ))}
                          <span className="text-[11px] text-[#5A5C6E] dark:text-[#B8B5C8]">
                            {formatLocalizedDateTime(rep.createdAt, fmtCtx)}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectReport(rep)}
                        className="h-8 px-3 rounded-lg bg-[#6957A5] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <History className="w-3 h-3" />
                        <span>
                          {t('profile:viewReport')} ({formatLocalizedNumber(rep.versions?.length || 1, fmtCtx)})
                        </span>
                      </button>
                    </div>
                    <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">{rep.summary}</div>
                    <div className="font-mono text-[11px] text-[#755A2A] dark:text-[#C5A46D] ltr-preserve">
                      {rep.type} · Method v{rep.methodologyVersion || '2.1.0'} · {rep.citationIds.join(', ')}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              {t('profile:habitLogsTitle', { count: habitLogs.length })}
            </h3>
            <button
              type="button"
              onClick={() => setConfirmPurgeOpen(true)}
              className="min-h-[36px] px-2.5 text-xs text-rose-600 dark:text-rose-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('profile:clearAllData')}</span>
            </button>
          </div>
          {habitLogs.map((h) => (
            <div key={h.id} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 text-xs space-y-0.5">
              <div className="font-semibold text-[#171B35] dark:text-white">
                {formatLocalizedDate(h.date, fmtCtx)} · {h.cue}
              </div>
              <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">{h.reflection}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit / Create Multi-Type Profile + Past-Present-Future Timeline Modal */}
      {editingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveEditor}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#171B35] p-6 space-y-5 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#EEE8DC] dark:border-[#262E54] pb-3">
              <h3 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
                {editingProfile.id ? `Edit Profile · ${editingProfile.name}` : 'Create Intelligence Profile'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProfile(null)}
                className="h-9 w-9 rounded-lg flex items-center justify-center hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <CosmicSelect
                label="Profile Type"
                value={editingProfile.profileType || 'personal'}
                onChange={(val) => setEditingProfile({ ...editingProfile, profileType: val as ProfileType })}
                options={PROFILE_TYPES.map((pt) => ({
                  value: pt.id,
                  label: pt.label,
                  icon:
                    pt.id === 'personal' ? (
                      <User className="w-3.5 h-3.5" />
                    ) : pt.id === 'professional' ? (
                      <Briefcase className="w-3.5 h-3.5" />
                    ) : pt.id === 'business' ? (
                      <Building2 className="w-3.5 h-3.5" />
                    ) : pt.id === 'family' ? (
                      <Users className="w-3.5 h-3.5" />
                    ) : (
                      <FolderKanban className="w-3.5 h-3.5" />
                    ),
                }))}
              />
              <label className="font-semibold space-y-1">
                <span>Full Name / Entity Title</span>
                <input
                  required
                  type="text"
                  value={editingProfile.name}
                  onChange={(e) => setEditingProfile({ ...editingProfile, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Birth / Founding Date</span>
                <input
                  required
                  type="date"
                  value={editingProfile.dateOfBirth}
                  onChange={(e) => setEditingProfile({ ...editingProfile, dateOfBirth: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Time (HH:MM)</span>
                <input
                  type="time"
                  value={editingProfile.timeOfBirth}
                  onChange={(e) => setEditingProfile({ ...editingProfile, timeOfBirth: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <CosmicSelect
                label="Time Accuracy"
                value={editingProfile.timeAccuracy}
                leadingIcon={<Clock className="w-3.5 h-3.5" />}
                onChange={(val) =>
                  setEditingProfile({ ...editingProfile, timeAccuracy: val as BirthProfileInput['timeAccuracy'] })
                }
                options={[
                  { value: 'exact', label: 'Exact (±2 min)', description: 'Lagna & Bhava degrees fully reliable', tone: 'positive' },
                  { value: 'approximate', label: 'Approximate (±30 min)', description: 'Ascendant cusp may shift slightly', tone: 'caution' },
                  { value: 'unknown', label: 'Unknown (Noon fallback)', description: 'Moon & Nakshatra grounded safely', tone: 'negative' },
                ]}
              />
              <div className="font-semibold space-y-1">
                <span>Birth / Founding City</span>
                <input
                  required
                  type="text"
                  value={editingProfile.city}
                  onChange={(e) => {
                    setEditingProfile({ ...editingProfile, city: e.target.value });
                    setCityPickerQuery(e.target.value);
                  }}
                  placeholder="Type city name..."
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
                {cityPickerQuery.trim().length > 0 && suggestedCities.length > 0 && (
                  <div className="rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#171B35] max-h-32 overflow-y-auto divide-y divide-black/5 dark:divide-white/5">
                    {suggestedCities.slice(0, 5).map((c) => (
                      <button
                        key={c.city}
                        type="button"
                        onClick={() => {
                          setEditingProfile({
                            ...editingProfile,
                            city: c.city,
                            latitude: c.latitude,
                            longitude: c.longitude,
                            timezoneOffsetHours: c.timezoneOffsetHours,
                          });
                          setCityPickerQuery('');
                        }}
                        className="w-full px-2.5 py-1.5 text-start text-[11px] hover:bg-[#EEE8DC]/60 dark:hover:bg-[#222A4A] flex items-center justify-between"
                      >
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#6957A5]" />
                          {c.city}
                        </span>
                        <span className="text-[#5A5C6E]">{c.region}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="font-semibold space-y-1">
                <span>Occupation / Role</span>
                <input
                  type="text"
                  value={editingProfile.occupation || ''}
                  onChange={(e) => setEditingProfile({ ...editingProfile, occupation: e.target.value })}
                  placeholder="e.g., Systems Architect, Founder"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Current City / Residence</span>
                <input
                  type="text"
                  value={editingProfile.currentLocation || ''}
                  onChange={(e) => setEditingProfile({ ...editingProfile, currentLocation: e.target.value })}
                  placeholder="e.g., Bengaluru, India"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Goals (comma-separated)</span>
                <input
                  type="text"
                  value={goalsDraft}
                  onChange={(e) => setGoalsDraft(e.target.value)}
                  placeholder="Scale studio, strengthen focus"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Core Values (comma-separated)</span>
                <input
                  type="text"
                  value={valuesDraft}
                  onChange={(e) => setValuesDraft(e.target.value)}
                  placeholder="Clarity, craftsmanship, family time"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Current Challenges</span>
                <input
                  type="text"
                  value={editingProfile.currentChallenges || ''}
                  onChange={(e) => setEditingProfile({ ...editingProfile, currentChallenges: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Constraints & Resources</span>
                <input
                  type="text"
                  value={editingProfile.constraints || ''}
                  onChange={(e) => setEditingProfile({ ...editingProfile, constraints: e.target.value })}
                  placeholder="Limited evenings, bootstrapping"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
            </div>

            {/* Past-Present-Future Timeline Editor */}
            <div className="rounded-2xl border border-[#EEE8DC] dark:border-[#262E54] bg-[#F8F6F0]/70 dark:bg-[#161B34] p-4 space-y-3">
              <div className="font-bold text-sm text-[#171B35] dark:text-white flex items-center gap-1.5">
                <CalendarPlus className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D]" />
                <span>Past–Present–Future Timeline ({editingProfile.timeline?.length || 0} events)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-2">
                  <CosmicSelect
                    ariaLabel="Milestone Era"
                    size="sm"
                    value={newMilestone.era}
                    leadingIcon={<Calendar className="w-3 h-3" />}
                    onChange={(val) => setNewMilestone({ ...newMilestone, era: val as TimelineEvent['era'] })}
                    options={[
                      { value: 'past', label: 'Past', tone: 'neutral' },
                      { value: 'present', label: 'Present', tone: 'positive' },
                      { value: 'future', label: 'Future', tone: 'cosmic' },
                    ]}
                  />
                </div>
                <input
                  type="text"
                  value={newMilestone.dateOrPeriod}
                  onChange={(e) => setNewMilestone({ ...newMilestone, dateOrPeriod: e.target.value })}
                  placeholder="2027-Q2"
                  className="sm:col-span-2 h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240]"
                />
                <input
                  type="text"
                  value={newMilestone.title}
                  onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
                  placeholder="Milestone title (e.g., Launch Studio)"
                  className="sm:col-span-6 h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240]"
                />
                <button
                  type="button"
                  onClick={addTimelineMilestone}
                  className="sm:col-span-2 h-9 rounded-lg bg-[#6957A5] text-white font-bold cursor-pointer"
                >
                  Add Event
                </button>
              </div>
              {(editingProfile.timeline || []).length > 0 && (
                <div className="space-y-1.5">
                  {(editingProfile.timeline || []).map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-lg bg-white dark:bg-[#1D2240] px-3 py-2 flex items-center justify-between gap-2 border border-[#EEE8DC] dark:border-[#262E54]"
                    >
                      <div>
                        <span className="font-mono uppercase text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EEE8DC] dark:bg-[#222A4A] me-2">
                          {ev.era}
                        </span>
                        <span className="font-semibold">{ev.dateOrPeriod}:</span> {ev.title}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProfile({
                            ...editingProfile,
                            timeline: (editingProfile.timeline || []).filter((x) => x.id !== ev.id),
                          })
                        }
                        className="text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProfile(null)}
                className="h-10 px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] font-semibold cursor-pointer"
              >
                {t('common:cancel')}
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer"
              >
                {t('common:save')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Report Version Snapshot + Live Translation Modal */}
      {inspectReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#171B35] p-6 space-y-5 text-xs">
            <div className="flex items-center justify-between border-b border-[#EEE8DC] dark:border-[#262E54] pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                  {inspectReport.title}
                </h3>
                <p className="text-[#5A5C6E] dark:text-[#B8B5C8]">
                  {t('profile:originalReportBadge', {
                    lang: getLanguageDefinition(inspectReport.originalLanguage || 'en', catalog).nativeName,
                  })}{' '}
                  · {formatLocalizedDateTime(inspectReport.createdAt, fmtCtx)}
                </p>
              </div>
              <button
                type="button"
                aria-label={t('common:close')}
                onClick={() => setInspectReport(null)}
                className="h-9 w-9 rounded-lg flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inspectReport.payload &&
              typeof inspectReport.payload === 'object' &&
              'threeLensSummary' in inspectReport.payload &&
              'selectedSystems' in inspectReport.payload && (
                <ModularReportView
                  report={inspectReport.payload as CombinedAnalysisResponse}
                  savedNotice={true}
                  reportId={inspectReport.id}
                  authToken={authToken}
                  languagePreferences={languagePreferences}
                  languagesCatalog={catalog}
                  savedTranslations={inspectReport.translations}
                  onSaveReport={async () => undefined}
                  onTranslatedSaved={(updated) => {
                    setInspectReport(updated);
                    onRefreshWorkspace?.();
                  }}
                  onOpenCitation={onOpenCitation}
                />
              )}

            <div className="space-y-2.5 pt-2 border-t border-[#EEE8DC] dark:border-[#262E54]">
              {(inspectReport.versions || []).map((v) => (
                <div key={v.version} className="rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] p-4 space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#6957A5] dark:text-[#C5A46D]">
                    <span>Version {v.version} · {v.presetId} ({v.explanationLevel})</span>
                    <span>{formatLocalizedDateTime(v.createdAt, fmtCtx)}</span>
                  </div>
                  <div className="font-semibold text-[#0F766E] dark:text-[#34D399]">{v.note}</div>
                  <p className="text-[#252633] dark:text-[#D9D6E6] leading-relaxed">{v.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title={t('profile:confirmDeleteTitle')}
        message={t('profile:confirmDeleteMsg')}
        confirmLabel={t('profile:deleteProfile')}
        cancelLabel={t('common:cancel')}
        destructive
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          const target = confirmDeleteId;
          setConfirmDeleteId(null);
          if (target) await onDeleteProfile(target);
        }}
      />

      <ConfirmDialog
        open={confirmPurgeOpen}
        title={t('profile:confirmClearTitle')}
        message={t('profile:confirmClearMsg')}
        confirmLabel={t('profile:clearAllData')}
        cancelLabel={t('common:cancel')}
        destructive
        onCancel={() => setConfirmPurgeOpen(false)}
        onConfirm={async () => {
          setConfirmPurgeOpen(false);
          await onClearData();
        }}
      />
    </div>
  );
}

export function SettingsPlansTrustHelpView({
  screen,
  theme,
  onToggleTheme,
  language,
  explanationLevel,
  analyticalMode,
  experienceMode = 'easy',
  onChangeExperienceMode,
  textSizeScale = 'normal',
  onChangeTextSizeScale,
  languagePreferences,
  languagesCatalog,
  onChangeInterfaceLanguage,
  onUpdateLanguagePreferences,
  languageSwitching = false,
  onSavePreferences,
  cms,
  flags,
  methodology,
  plans,
  currentUser,
  authToken,
  supportTickets,
  onRefreshSessionAndWorkspace,
  onNavigate,
}: {
  screen: 'settings' | 'plans' | 'support' | 'trust' | 'help';
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  language: SupportedLanguage;
  explanationLevel: ExplanationLevel;
  analyticalMode: boolean;
  experienceMode?: ExperienceMode;
  onChangeExperienceMode?: (m: ExperienceMode) => void;
  textSizeScale?: TextSizeScale;
  onChangeTextSizeScale?: (s: TextSizeScale) => void;
  languagePreferences?: UserLanguagePreferences;
  languagesCatalog?: LanguageDefinition[];
  onChangeInterfaceLanguage?: (code: LanguageCode) => void | Promise<void>;
  onUpdateLanguagePreferences?: (next: UserLanguagePreferences) => Promise<void>;
  languageSwitching?: boolean;
  onSavePreferences: (prefs: {
    preferredLanguage: SupportedLanguage;
    explanationLevel: ExplanationLevel;
    analyticalMode: boolean;
  }) => Promise<void>;
  cms: CmsContentConfig;
  flags: FeatureFlagsConfig;
  methodology: MethodologyConfig;
  plans: SubscriptionPlanConfig[];
  currentUser: UserAccount | null;
  authToken: string | null;
  supportTickets: SupportTicket[];
  onRefreshSessionAndWorkspace: () => Promise<void>;
  onNavigate?: (s: ScreenId) => void;
}) {
  const { t, i18n } = useTranslation(['help', 'forms', 'common', 'subscriptions', 'notifications']);
  const catalog = useMemo(
    () => (languagesCatalog && languagesCatalog.length > 0 ? languagesCatalog : DEFAULT_LANGUAGE_CATALOG),
    [languagesCatalog]
  );
  const enabledLangDefs = useMemo(
    () => catalog.filter((l) => l.enabled && l.rolloutStatus !== 'unavailable'),
    [catalog]
  );
  const activeInterfaceLang = normalizeLanguageTag(
    languagePreferences?.interfaceLanguage || i18n.language || 'en',
    catalog
  );
  const fmtCtx = useMemo(
    () => languagePreferences || createDefaultLanguagePreferences(activeInterfaceLang, catalog),
    [languagePreferences, activeInterfaceLang, catalog]
  );

  const [draftPrefs, setDraftPrefs] = useState<UserLanguagePreferences>(
    () => languagePreferences || createDefaultLanguagePreferences(activeInterfaceLang, catalog)
  );
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsSavedBanner, setPrefsSavedBanner] = useState(false);

  useEffect(() => {
    if (languagePreferences) {
      setDraftPrefs(languagePreferences);
    }
  }, [languagePreferences]);

  const [couponCode, setCouponCode] = useState('');
  const [planNotice, setPlanNotice] = useState<string | null>(null);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketNotice, setTicketNotice] = useState<string | null>(null);
  const [helpQuery, setHelpQuery] = useState('');
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantAnswer, setAssistantAnswer] = useState(() => answerAppHelpQuestion(''));
  const [glossaryFilter, setGlossaryFilter] = useState('');

  if (screen === 'trust') {
    return (
      <div className="space-y-6 max-w-4xl">
        <PagePurposeHeader
          eyebrow={t('navigation:trust')}
          title={t('subscriptions:trustTitle')}
          whatYouCanDo={t('subscriptions:trustSubtitle')}
          nextStepHint={t('subscriptions:auditGuarantee')}
        />
        <ThreeLensCard
          title={t('subscriptions:charterHeading')}
          lens={{
            observation: `Calculations run deterministically using ${methodology.ephemerisSource}, ${methodology.defaultAyanamsa.toUpperCase()} sky alignment, and ${methodology.defaultRulePack} numbers (Method v${methodology.version}).`,
            traditional: cms.legalCharterSummary,
            evidence: t('subscriptions:auditGuarantee'),
          }}
        />
      </div>
    );
  }

  if (screen === 'plans') {
    const activatePlan = async (planId: SubscriptionPlanConfig['id']) => {
      setPlanNotice(null);
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/v1/workspace/plans/activate', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({ planId, couponCode: couponCode.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPlanNotice(`Error: ${data.error || 'Could not update plan'}`);
        return;
      }
      setPlanNotice(
        `Activated "${data.plan.name}"${data.appliedCoupon ? ` with coupon ${data.appliedCoupon.code} (${data.appliedCoupon.discountPercent}% off + ${data.appliedCoupon.trialExtensionDays} trial days)` : ''}.`
      );
      setCouponCode('');
      await onRefreshSessionAndWorkspace();
    };

    const currentPlanId = currentUser?.planId || 'seeker';
    const currentPlan = plans.find((p) => p.id === currentPlanId) || plans[0];

    return (
      <div className="space-y-6">
        <PagePurposeHeader
          eyebrow={t('navigation:plans')}
          title={t('subscriptions:plansTitle')}
          whatYouCanDo={t('subscriptions:plansSubtitle')}
        />

        <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <div className="font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D]">
              {t('subscriptions:activePlan')} ({currentPlan?.name || currentPlanId})
            </div>
            <div className="text-sm font-semibold text-[#171B35] dark:text-white">
              {t('subscriptions:monthlyLimit')}: {formatLocalizedNumber(currentUser?.monthlyReportsUsed ?? 0, fmtCtx)} /{' '}
              {formatLocalizedNumber(currentPlan?.monthlyReportLimit ?? 12, fmtCtx)} · AI:{' '}
              {formatLocalizedNumber(currentUser?.monthlyAiTokensUsed ?? 0, fmtCtx)} /{' '}
              {formatLocalizedNumber(currentPlan?.monthlyTokenLimit ?? 45000, fmtCtx)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="OBSERVATORY20"
              className="h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-xs"
            />
          </div>
        </div>

        {planNotice && (
          <div className="rounded-xl bg-[#EEE8DC] dark:bg-[#222A4A] p-3.5 text-xs font-semibold">{planNotice}</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((tier) => {
            const isCurrent = tier.id === currentPlanId;
            return (
              <div
                key={tier.id}
                className={`rounded-2xl border p-6 space-y-4 flex flex-col justify-between ${
                  isCurrent
                    ? 'border-[#6957A5] dark:border-[#C5A46D] bg-white dark:bg-[#1D2240]'
                    : 'border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240]'
                }`}
              >
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
                        {tier.audience}
                      </span>
                      {isCurrent && <PolarityBadge compact tone="positive" label={t('subscriptions:activePlan')} />}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#171B35] dark:text-white mt-1">{tier.name}</h3>
                    <div className="font-sans text-3xl font-bold text-[#6957A5] dark:text-[#C5A46D] mt-2 tabular-nums">
                      {tier.priceMonthlyUsd === 0
                        ? t('subscriptions:seekerName')
                        : `${formatLocalizedCurrency(tier.priceMonthlyUsd, 'USD', fmtCtx)} / mo`}
                    </div>
                  </div>
                  <ul className="space-y-2 text-xs text-[#252633] dark:text-[#D9D6E6]">
                    <li className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>
                        {formatLocalizedNumber(tier.monthlyReportLimit, fmtCtx)} · {t('subscriptions:monthlyLimit')}
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>{formatLocalizedNumber(tier.monthlyTokenLimit, fmtCtx)} AI tokens / mo</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>{formatLocalizedNumber(tier.allowedModules.length, fmtCtx)} {t('navigation:domainModules')}</span>
                    </li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => activatePlan(tier.id)}
                  className={`w-full h-10 rounded-xl text-xs font-bold cursor-pointer ${
                    isCurrent
                      ? 'bg-[#0F766E] text-white'
                      : 'bg-[#171B35] dark:bg-[#6957A5] text-white'
                  }`}
                >
                  {isCurrent ? t('subscriptions:activePlan') : `${t('subscriptions:upgradePlan')}: ${tier.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (screen === 'support') {
    const submitTicket = async (e: React.FormEvent) => {
      e.preventDefault();
      setTicketNotice(null);
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/v1/workspace/support', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({ subject: ticketSubject, message: ticketMessage }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTicketNotice(`Error: ${data.error || 'Could not submit ticket'}`);
        return;
      }
      setTicketNotice(`${t('subscriptions:ticketSent')} (#${data.ticket.id})`);
      setTicketSubject('');
      setTicketMessage('');
      await onRefreshSessionAndWorkspace();
    };

    return (
      <div className="space-y-6 max-w-5xl">
        <PagePurposeHeader
          eyebrow={t('navigation:support')}
          title={t('subscriptions:supportTitle')}
          whatYouCanDo={t('subscriptions:supportSubtitle')}
        />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={submitTicket}
            className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-4 text-xs"
          >
            <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white flex items-center gap-2">
              <MessageSquarePlus className="w-5 h-5 text-[#6957A5]" />
              <span>{t('subscriptions:supportTitle')}</span>
            </h2>
            <label className="block font-semibold space-y-1">
              <span>{t('subscriptions:ticketSubject')}</span>
              <input
                required
                type="text"
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              />
            </label>
            <label className="block font-semibold space-y-1">
              <span>{t('subscriptions:ticketMessage')}</span>
              <textarea
                required
                rows={4}
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                className="w-full p-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              />
            </label>
            {ticketNotice && <div className="rounded-xl bg-[#EEE8DC] dark:bg-[#222A4A] p-3 font-semibold">{ticketNotice}</div>}
            <button type="submit" className="h-10 px-5 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer">
              {t('subscriptions:submitTicket')}
            </button>
          </form>

          <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-3 text-xs">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              {t('navigation:support')} ({formatLocalizedNumber(supportTickets.length, fmtCtx)})
            </h3>
            {supportTickets.length === 0 ? (
              <p className="text-[#5A5C6E]">{t('common:notProvided')}</p>
            ) : (
              <div className="space-y-2.5">
                {supportTickets.map((tItem) => (
                  <div key={tItem.id} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#171B35] dark:text-white">{tItem.subject}</span>
                      <PolarityBadge
                        compact
                        tone={tItem.status === 'resolved' ? 'positive' : 'caution'}
                        label={tItem.status === 'resolved' ? t('common:verified') : tItem.status}
                      />
                    </div>
                    <p className="text-[#5A5C6E] dark:text-[#B8B5C8]">{tItem.message}</p>
                    {tItem.adminReply && (
                      <div className="rounded-lg bg-[#0F766E]/10 p-2 text-[#0F766E] dark:text-[#34D399]">
                        <strong>{t('common:note')}:</strong> {tItem.adminReply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'help') {
    const filteredTopics = HELP_TOPICS.filter(
      (topic) =>
        !helpQuery.trim() ||
        topic.title.toLowerCase().includes(helpQuery.toLowerCase()) ||
        topic.summary.toLowerCase().includes(helpQuery.toLowerCase())
    );
    const localizedGlossaryCards = MULTILINGUAL_GLOSSARY.map((mg) => {
      const langKey = activeInterfaceLang.split('-')[0];
      const tr = mg.translations[activeInterfaceLang] || mg.translations[langKey] || mg.translations.en;
      return {
        id: `ml-${mg.key}`,
        term: `${tr.term}`,
        sanskrit: mg.sanskrit,
        meaning: tr.explanation,
      };
    }).filter(
      (item) =>
        !glossaryFilter.trim() ||
        item.term.toLowerCase().includes(glossaryFilter.toLowerCase()) ||
        item.meaning.toLowerCase().includes(glossaryFilter.toLowerCase()) ||
        item.sanskrit.includes(glossaryFilter)
    );
    const filteredGlossary = GLOSSARY_TERMS.filter(
      (g) =>
        !glossaryFilter.trim() ||
        g.term.toLowerCase().includes(glossaryFilter.toLowerCase()) ||
        g.shortMeaning.toLowerCase().includes(glossaryFilter.toLowerCase())
    );

    const askAssistant = (q: string) => {
      setAssistantAnswer(answerAppHelpQuestion(q));
    };

    return (
      <div className="space-y-6 max-w-5xl">
        <PagePurposeHeader
          eyebrow={t('help:eyebrow')}
          title={t('help:title')}
          whatYouCanDo={t('help:subtitle')}
        />

        {/* Quick Language & Reading Settings Strip */}
        <section className="rounded-2xl border border-[#6957A5]/30 dark:border-[#C5A46D]/35 bg-white dark:bg-[#1D2240] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              {t('help:languageSettingsQuickTitle')}
            </h2>
            <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">{t('help:languageSettingsQuickDesc')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onChangeInterfaceLanguage && (
              <LanguageSelector
                currentLanguage={activeInterfaceLang}
                languages={catalog}
                onSelectLanguage={onChangeInterfaceLanguage}
                isLoading={languageSwitching}
                variant="pill"
                align="end"
              />
            )}
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="min-h-[38px] px-3.5 rounded-xl border border-[#6957A5]/40 text-xs font-semibold text-[#4E3C86] dark:text-[#EAD8B0] hover:bg-[#6957A5]/10 cursor-pointer"
              >
                {t('navigation:settings')}
              </button>
            )}
          </div>
        </section>

        {/* Interactive App Help Assistant */}
        <section className="rounded-2xl border border-[#6957A5]/30 dark:border-[#C5A46D]/35 bg-white dark:bg-[#1D2240] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#6957A5] dark:text-[#C5A46D]" />
            <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
              {t('help:askHelpTitle')}
            </h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              askAssistant(assistantInput);
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <label htmlFor="help-assistant-input" className="sr-only">
              {t('help:askHelpTitle')}
            </label>
            <input
              id="help-assistant-input"
              type="text"
              value={assistantInput}
              onChange={(e) => setAssistantInput(e.target.value)}
              placeholder={t('help:askHelpPlaceholder')}
              className="flex-1 min-h-[46px] px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
            />
            <button
              type="submit"
              className="min-h-[46px] px-5 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4 rtl:rotate-180" />
              <span>{t('help:askHelpBtn')}</span>
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {[
              'Where are my saved reports?',
              'What does Nakshatra mean?',
              'How do I pick a good date?',
              'How do I make text bigger?',
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setAssistantInput(sample);
                  askAssistant(sample);
                }}
                className="min-h-[36px] text-xs px-3 py-1.5 rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] border border-[#DDD6C7] dark:border-[#2C345E] hover:border-[#6957A5] cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] border border-[#E5DFD2] dark:border-[#2C345E] p-4 space-y-2">
            <p className="text-sm sm:text-base font-semibold text-[#171B35] dark:text-white">
              {assistantAnswer.answer}
            </p>
            <ul className="space-y-1 text-xs sm:text-sm text-[#353749] dark:text-[#D5D2E3] list-disc ps-5">
              {assistantAnswer.steps.map((st, idx) => (
                <li key={idx}>{st}</li>
              ))}
            </ul>
            {assistantAnswer.actionScreen && onNavigate && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate(assistantAnswer.actionScreen!)}
                  className="min-h-[40px] px-4 rounded-xl bg-[#0F766E] text-white text-xs font-bold cursor-pointer hover:opacity-95"
                >
                  {assistantAnswer.actionLabel || t('common:getStarted')} →
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Step-by-Step Help Guides + Dynamic FAQs */}
        <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
              {t('help:commonQuestionsTitle')}
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-[#5A5C6E]" />
              <input
                type="text"
                value={helpQuery}
                onChange={(e) => setHelpQuery(e.target.value)}
                placeholder={t('common:search')}
                className="w-full min-h-[40px] ps-9 pe-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTopics.map((topic) => (
              <div
                key={topic.id}
                className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] bg-[#F8F6F0]/70 dark:bg-[#161B34] p-4 space-y-2"
              >
                <h3 className="font-semibold text-sm sm:text-base text-[#171B35] dark:text-white">
                  {topic.title}
                </h3>
                <p className="text-xs text-[#5A5C6E] dark:text-[#C5C2D4]">{topic.summary}</p>
                <ol className="space-y-1 text-xs text-[#252633] dark:text-[#E2DFEC] list-decimal ps-4">
                  {topic.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
                {topic.actionScreen && onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate(topic.actionScreen!)}
                    className="text-xs font-semibold text-[#6957A5] dark:text-[#C5A46D] hover:underline pt-1 cursor-pointer"
                  >
                    {topic.actionLabel} →
                  </button>
                )}
              </div>
            ))}
          </div>

          {cms.faqs.length > 0 && (
            <div className="pt-3 border-t border-[#EEE8DC] dark:border-[#262E54] space-y-2.5">
              {cms.faqs.map((f) => (
                <div key={f.id} className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-4 text-xs sm:text-sm">
                  <strong className="text-[#171B35] dark:text-white">{f.question}</strong>
                  <p className="mt-1 text-[#353749] dark:text-[#D5D2E3]">{f.answer}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Multilingual Plain-Language Glossary Directory */}
        <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#6957A5] dark:text-[#C5A46D]" />
                <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
                  {t('help:glossaryTitle')} ({formatLocalizedNumber(localizedGlossaryCards.length + filteredGlossary.length, fmtCtx)})
                </h2>
              </div>
              <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] mt-0.5">{t('help:glossarySubtitle')}</p>
            </div>
            <input
              type="text"
              value={glossaryFilter}
              onChange={(e) => setGlossaryFilter(e.target.value)}
              placeholder={t('common:search')}
              className="w-full sm:w-64 min-h-[40px] px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-xs"
            />
          </div>

          {localizedGlossaryCards.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {localizedGlossaryCards.map((mg) => (
                <div
                  key={mg.id}
                  className="rounded-xl border border-[#6957A5]/30 dark:border-[#C5A46D]/35 bg-[#6957A5]/5 dark:bg-[#161B34] p-4 space-y-1.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-display text-lg font-bold text-[#171B35] dark:text-white">
                      {mg.term}
                    </div>
                    <span className="text-xs font-serif text-[#6957A5] dark:text-[#C5A46D]">{mg.sanskrit}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#252633] dark:text-[#E2DFEC] leading-relaxed">
                    {mg.meaning}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredGlossary.map((g) => (
              <div
                key={g.id}
                className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] bg-[#F8F6F0]/70 dark:bg-[#161B34] p-4 space-y-1.5"
              >
                <div className="font-display text-lg font-bold text-[#171B35] dark:text-white">
                  {g.term}
                </div>
                <p className="text-xs sm:text-sm text-[#252633] dark:text-[#E2DFEC] leading-relaxed">
                  {g.shortMeaning}
                </p>
                <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] pt-1 border-t border-black/5 dark:border-white/5">
                  <strong>{t('knowledge:everydayExample')}</strong> {g.everydayExample}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const languageOptions = enabledLangDefs.map((l) => ({
    value: l.code,
    label: `${l.nativeName} (${l.englishName})`,
    description: `${l.script} · ${
      l.rolloutStatus === 'fully_supported'
        ? t('common:fullySupportedNotice')
        : l.rolloutStatus === 'beta'
          ? t('common:betaNotice')
          : t('common:developmentNotice')
    }`,
  }));

  const handleSaveSeparatedPreferences = async () => {
    setSavingPrefs(true);
    setPrefsSavedBanner(false);
    try {
      if (onUpdateLanguagePreferences) {
        await onUpdateLanguagePreferences(draftPrefs);
      }
      await onSavePreferences({
        preferredLanguage: draftPrefs.reportLanguage || language,
        explanationLevel: draftPrefs.readingLevel || explanationLevel,
        analyticalMode,
      });
      setPrefsSavedBanner(true);
    } finally {
      setSavingPrefs(false);
    }
  };

  const applyRegionalDefaults = () => {
    const defaults = createDefaultLanguagePreferences(draftPrefs.interfaceLanguage, catalog);
    setDraftPrefs((prev) => ({
      ...prev,
      region: defaults.region,
      locale: defaults.locale,
      numberSystem: defaults.numberSystem,
      preferredDateFormat: defaults.preferredDateFormat,
      preferredTimeFormat: defaults.preferredTimeFormat,
      preferredMeasurementSystem: defaults.preferredMeasurementSystem,
      firstDayOfWeek: defaults.firstDayOfWeek,
    }));
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PagePurposeHeader
        eyebrow={t('help:settingsEyebrow')}
        title={t('help:settingsTitle')}
        whatYouCanDo={t('help:settingsSubtitle')}
      />

      {/* Display & Comfort Card */}
      <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-5 text-xs">
        <h2 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
          {t('help:displaySectionTitle')}
        </h2>

        {onChangeExperienceMode && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EEE8DC] dark:border-[#262E54] pb-4">
            <div>
              <div className="font-semibold text-sm">{t('help:experienceModeSettingLabel')}</div>
              <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">{t('help:easyModeSettingDesc')}</div>
            </div>
            <div className="inline-flex rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] p-1 bg-[#F8F6F0] dark:bg-[#161B34]">
              <button
                type="button"
                onClick={() => onChangeExperienceMode('easy')}
                className={`min-h-[38px] px-3 rounded-lg font-bold cursor-pointer ${
                  experienceMode === 'easy'
                    ? 'bg-[#171B35] text-white dark:bg-[#C5A46D] dark:text-[#171B35]'
                    : 'text-[#5A5C6E]'
                }`}
              >
                {t('common:easyMode')}
              </button>
              <button
                type="button"
                onClick={() => onChangeExperienceMode('advanced')}
                className={`min-h-[38px] px-3 rounded-lg font-bold cursor-pointer ${
                  experienceMode === 'advanced'
                    ? 'bg-[#171B35] text-white dark:bg-[#6957A5] dark:text-white'
                    : 'text-[#5A5C6E]'
                }`}
              >
                {t('common:advancedMode')}
              </button>
            </div>
          </div>
        )}

        {onChangeTextSizeScale && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EEE8DC] dark:border-[#262E54] pb-4">
            <div>
              <div className="font-semibold text-sm">{t('help:textScaleLabel')}</div>
            </div>
            <div className="inline-flex rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] p-1 bg-[#F8F6F0] dark:bg-[#161B34]">
              {(
                [
                  { id: 'normal', label: t('common:textNormal') },
                  { id: 'large', label: t('common:textLarge') },
                  { id: 'xlarge', label: t('common:textXlarge') },
                ] as const
              ).map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => onChangeTextSizeScale(sz.id)}
                  className={`min-h-[38px] px-3 rounded-lg font-bold cursor-pointer ${
                    textSizeScale === sz.id ? 'bg-[#6957A5] text-white' : 'text-[#5A5C6E] dark:text-[#B4BAD2]'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between border-b border-[#EEE8DC] dark:border-[#262E54] pb-4">
          <div>
            <div className="font-semibold text-sm">{t('help:themeSettingLabel')}</div>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[40px] px-4 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer"
          >
            {theme === 'light' ? t('common:light') : t('common:dark')}
          </button>
        </div>

        {flags.enableAnalyticalMode && (
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm">{t('onboarding:analyticalTitle')}</div>
              <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">{t('onboarding:analyticalDesc')}</div>
            </div>
            <button
              type="button"
              onClick={() =>
                onSavePreferences({
                  preferredLanguage: language,
                  explanationLevel,
                  analyticalMode: !analyticalMode,
                })
              }
              className={`min-h-[40px] px-4 rounded-xl font-bold cursor-pointer shrink-0 ${
                analyticalMode ? 'bg-[#0F766E] text-white' : 'border border-[#DDD6C7] dark:border-[#2C345E]'
              }`}
            >
              {analyticalMode ? t('onboarding:analyticalOn') : t('onboarding:analyticalOff')}
            </button>
          </div>
        )}
      </section>

      {/* Separated Language Preferences Card */}
      <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#171B35] dark:text-white flex items-center gap-2">
            <Languages className="w-5 h-5 text-[#6957A5] dark:text-[#C5A46D]" />
            <span>{t('help:languagePrefsSectionTitle')}</span>
          </h2>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EEE8DC] dark:border-[#262E54] pb-4">
            <div>
              <div className="font-semibold text-sm">{t('forms:interfaceLangLabel')}</div>
            </div>
            <div className="shrink-0">
              {onChangeInterfaceLanguage && (
                <LanguageSelector
                  currentLanguage={activeInterfaceLang}
                  languages={catalog}
                  onSelectLanguage={onChangeInterfaceLanguage}
                  isLoading={languageSwitching}
                  variant="full"
                  align="end"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CosmicSelect
              label={t('forms:responseLangLabel')}
              value={draftPrefs.responseLanguage}
              leadingIcon={<Languages className="w-3.5 h-3.5" />}
              onChange={(val) => setDraftPrefs((p) => ({ ...p, responseLanguage: val }))}
              options={languageOptions}
            />
            <CosmicSelect
              label={t('forms:reportLangLabel')}
              value={draftPrefs.reportLanguage}
              leadingIcon={<Languages className="w-3.5 h-3.5" />}
              onChange={(val) => setDraftPrefs((p) => ({ ...p, reportLanguage: val }))}
              options={languageOptions}
            />
            <CosmicSelect
              label={t('forms:inputLangLabel')}
              value={draftPrefs.inputLanguage}
              leadingIcon={<Languages className="w-3.5 h-3.5" />}
              onChange={(val) => setDraftPrefs((p) => ({ ...p, inputLanguage: val }))}
              options={languageOptions}
            />
            <CosmicSelect
              label={t('forms:readingLangLabel')}
              value={draftPrefs.readingLevel}
              leadingIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
              onChange={(val) => setDraftPrefs((p) => ({ ...p, readingLevel: val as ExplanationLevel }))}
              options={[
                { value: 'simple', label: t('onboarding:depthSimple'), description: t('onboarding:depthSimpleDesc'), tone: 'positive' },
                { value: 'standard', label: t('onboarding:depthStandard'), description: t('onboarding:depthStandardDesc'), tone: 'cosmic' },
                { value: 'advanced', label: t('onboarding:depthAdvanced'), description: t('onboarding:depthAdvancedDesc'), tone: 'analytical' },
                { value: 'expert', label: t('onboarding:depthExpert'), description: t('onboarding:depthExpertDesc'), tone: 'caution' },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Regional Date, Time, Number & Calendar Formatting Card */}
      <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
            {t('help:regionalFormatsSectionTitle')}
          </h2>
          <button
            type="button"
            onClick={applyRegionalDefaults}
            className="min-h-[34px] px-3 rounded-xl border border-[#6957A5]/40 text-[11px] font-semibold text-[#4E3C86] dark:text-[#EAD8B0] hover:bg-[#6957A5]/10 cursor-pointer"
          >
            {t('forms:regionalDefaultsBtn', {
              lang: getLanguageDefinition(draftPrefs.interfaceLanguage, catalog).nativeName,
            })}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <CosmicSelect
            label={t('forms:dateFormatLabel')}
            value={draftPrefs.preferredDateFormat}
            onChange={(val) =>
              setDraftPrefs((p) => ({ ...p, preferredDateFormat: val as DateFormatPreference }))
            }
            options={[
              { value: 'locale', label: 'Locale Automatic' },
              { value: 'DMY', label: 'DD/MM/YYYY' },
              { value: 'MDY', label: 'MM/DD/YYYY' },
              { value: 'YMD', label: 'YYYY-MM-DD' },
            ]}
          />
          <CosmicSelect
            label={t('forms:timeFormatLabel')}
            value={draftPrefs.preferredTimeFormat}
            onChange={(val) =>
              setDraftPrefs((p) => ({ ...p, preferredTimeFormat: val as TimeFormatPreference }))
            }
            options={[
              { value: '12h', label: '12-Hour (AM / PM)' },
              { value: '24h', label: '24-Hour (00:00–23:59)' },
            ]}
          />
          <CosmicSelect
            label={t('forms:numberSystemLabel')}
            value={draftPrefs.numberSystem}
            onChange={(val) =>
              setDraftPrefs((p) => ({ ...p, numberSystem: val as NumberSystemPreference }))
            }
            options={[
              { value: 'latn', label: 'Western (0–9)' },
              { value: 'deva', label: 'Devanagari (०–९)' },
              { value: 'beng', label: 'Bengali (০–৯)' },
              { value: 'tamldec', label: 'Tamil (௦–௯)' },
              { value: 'arab', label: 'Eastern Arabic (٠–٩)' },
            ]}
          />
          <CosmicSelect
            label={t('forms:calendarPrefLabel')}
            value={draftPrefs.calendarPreference}
            onChange={(val) =>
              setDraftPrefs((p) => ({ ...p, calendarPreference: val as CalendarPreference }))
            }
            options={[
              { value: 'gregorian', label: 'Gregorian' },
              { value: 'hindu_panchang', label: 'Indian / Panchang' },
              { value: 'islamic_hijri', label: 'Islamic (Hijri)' },
              { value: 'hebrew', label: 'Hebrew' },
              { value: 'iso', label: 'ISO-8601' },
            ]}
          />
          <CosmicSelect
            label={t('forms:measurementLabel')}
            value={draftPrefs.preferredMeasurementSystem}
            onChange={(val) =>
              setDraftPrefs((p) => ({
                ...p,
                preferredMeasurementSystem: val as MeasurementSystemPreference,
              }))
            }
            options={[
              { value: 'metric', label: 'Metric (m, m²)' },
              { value: 'imperial', label: 'Imperial (ft, sq ft)' },
            ]}
          />
          <CosmicSelect
            label={t('forms:firstDayLabel')}
            value={String(draftPrefs.firstDayOfWeek)}
            onChange={(val) =>
              setDraftPrefs((p) => ({ ...p, firstDayOfWeek: Number(val) as 0 | 1 | 6 }))
            }
            options={[
              { value: '0', label: 'Sunday' },
              { value: '1', label: 'Monday' },
              { value: '6', label: 'Saturday' },
            ]}
          />
          <label className="font-semibold space-y-1">
            <span>{t('forms:regionLabel')}</span>
            <input
              type="text"
              value={draftPrefs.region}
              onChange={(e) => setDraftPrefs((p) => ({ ...p, region: e.target.value.toUpperCase() }))}
              placeholder="IN / US / SA"
              className="w-full h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <label className="font-semibold space-y-1 sm:col-span-2">
            <span>{t('forms:timeZoneLabel')}</span>
            <input
              type="text"
              value={draftPrefs.timeZone}
              onChange={(e) => setDraftPrefs((p) => ({ ...p, timeZone: e.target.value }))}
              placeholder="Asia/Kolkata"
              className="w-full h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
        </div>

        {/* Live Formatting Preview */}
        <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] border border-[#E5DFD2] dark:border-[#2C345E] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#5A5C6E] dark:text-[#B8B5C8]">
            {formatLocalizedDate(new Date(), draftPrefs)} · {formatLocalizedTime(new Date(), draftPrefs)} ·{' '}
            {formatLocalizedNumber(12345.67, draftPrefs)}
          </span>
          {prefsSavedBanner && (
            <span className="text-[#0F766E] dark:text-[#34D399] font-bold inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              {t('forms:preferencesSaved')}
            </span>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            disabled={savingPrefs}
            onClick={handleSaveSeparatedPreferences}
            className="h-10 px-5 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer disabled:opacity-50"
          >
            {savingPrefs ? t('common:loading') : t('forms:savePreferencesBtn')}
          </button>
        </div>
      </section>
    </div>
  );
}
