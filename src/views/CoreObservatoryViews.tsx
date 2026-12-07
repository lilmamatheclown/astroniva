import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Brain,
  Calendar,
  Compass,
  FlaskConical,
  Gem,
  Hand,
  HelpCircle,
  Home as HomeIcon,
  Languages,
  Layers,
  MessageSquareText,
  Orbit,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  User,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  FriendlyErrorCard,
  GlossaryTerm,
  GuidedTourBanner,
  PagePurposeHeader,
  ReadAloudBar,
  VoiceMicButton,
} from '../components/AccessiblePrimitives';
import { CosmicSelect } from '../components/CosmicSelect';
import { LanguageSelector } from '../components/LanguageSelector';
import { HeroCelestialAstrolabe } from '../components/ObservatoryVisualizers';
import { PolarityBadge } from '../components/SemanticIndicators';
import { ThreeLensCard } from '../components/ThreeLensCard';
import {
  DEFAULT_LANGUAGE_CATALOG,
  getLanguageDefinition,
  normalizeLanguageTag,
} from '../i18n/languageRegistry';
import {
  formatLocalizedDate,
  formatLocalizedNumber,
  formatLocalizedTime,
} from '../i18n/localeFormatting';
import { EXPLORE_CATEGORIES } from '../utils/glossary';
import type {
  BirthProfileInput,
  ChatMessage,
  CmsContentConfig,
  DomainId,
  DynamicModuleConfig,
  ExperienceMode,
  ExplanationLevel,
  FeatureFlagsConfig,
  KnowledgeBook,
  KnowledgePassage,
  LanguageCode,
  LanguageDefinition,
  PanchangResult,
  SavedReport,
  ScreenId,
  SearchResultItem,
  SupportedLanguage,
  UserLanguagePreferences,
} from '../types/cosmic';

export function WelcomeView({
  cms,
  languagePreferences,
  languagesCatalog,
  onChangeInterfaceLanguage,
  languageSwitching,
  onEnter,
  onAuth,
}: {
  cms?: CmsContentConfig;
  languagePreferences?: UserLanguagePreferences;
  languagesCatalog?: LanguageDefinition[];
  onChangeInterfaceLanguage?: (code: LanguageCode) => void | Promise<void>;
  languageSwitching?: boolean;
  onEnter: () => void;
  onAuth?: () => void;
}) {
  const { t, i18n } = useTranslation(['home', 'common']);
  const currentLang = languagePreferences?.interfaceLanguage || i18n.language || 'en';

  return (
    <div className="min-h-screen bg-[#F8F6F0] dark:bg-[#12152A] flex items-center justify-center p-4 sm:p-8 text-start">
      <div className="w-full max-w-4xl rounded-3xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#171B35] overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-[#171B35] text-white p-7 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-[#C5A46D]">
              {t('home:welcomeEyebrow')}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight mt-3">
              {t('home:welcomeHeroTitle')}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#D8D4E6] leading-relaxed">
              {t('home:welcomeHeroDesc')}
            </p>
          </div>
          <div className="mt-6">
            <HeroCelestialAstrolabe className="w-full max-w-[240px] mx-auto" />
          </div>
        </div>

        <div className="lg:col-span-7 p-7 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171B35] dark:text-[#F8F6F0]">
                {t('home:welcomePromisesTitle')}
              </h2>
              {onChangeInterfaceLanguage && (
                <LanguageSelector
                  variant="pill"
                  align="end"
                  currentLanguage={currentLang}
                  languages={languagesCatalog}
                  isLoading={languageSwitching}
                  onSelectLanguage={onChangeInterfaceLanguage}
                />
              )}
            </div>

            <div className="space-y-3 text-sm text-[#252633] dark:text-[#D5D2E3]">
              <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#222A4A] p-4 border border-[#E5DFD2] dark:border-[#313B6B]">
                <span className="font-bold text-[#0E7490] dark:text-[#38BDF8]">{t('home:promise1Title')}</span>{' '}
                {t('home:promise1Body')}
              </div>
              <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#222A4A] p-4 border border-[#E5DFD2] dark:border-[#313B6B]">
                <span className="font-bold text-[#755A2A] dark:text-[#C5A46D]">{t('home:promise2Title')}</span>{' '}
                {t('home:promise2Body')}
              </div>
              <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#222A4A] p-4 border border-[#E5DFD2] dark:border-[#313B6B]">
                <span className="font-bold text-[#0F766E] dark:text-[#34D399]">{t('home:promise3Title')}</span>{' '}
                {t('home:promise3Body')}
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onEnter}
              className="flex-1 min-h-[48px] px-6 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-semibold text-base flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
            >
              <span>{t('common:getStarted')}</span>
              <ArrowRight className="w-5 h-5 rtl:rotate-180" />
            </button>
            {onAuth && (
              <button
                type="button"
                onClick={onAuth}
                className="min-h-[48px] px-5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-[#171B35] dark:text-[#F8F6F0] font-semibold text-sm hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
              >
                {t('common:signIn')}
              </button>
            )}
          </div>
          <p className="text-[11px] text-[#5A5C6E] dark:text-[#9E9AB6]">
            {normalizeLanguageTag(currentLang) === 'en' && cms?.footerDisclaimer
              ? cms.footerDisclaimer
              : t('home:disclaimerNote')}
          </p>
        </div>
      </div>
    </div>
  );
}

export function HomeDashboardView({
  activeProfile,
  panchang,
  savedReports,
  booksCount,
  passagesCount,
  cms,
  modules,
  experienceMode = 'easy',
  tourDismissed = true,
  languagePreferences,
  languagesCatalog,
  onDismissTour,
  onNavigate,
  onLaunchGoal,
  onAskQuestion,
  onOpenCitation,
}: {
  activeProfile: BirthProfileInput;
  panchang: PanchangResult | null;
  savedReports: SavedReport[];
  booksCount: number;
  passagesCount: number;
  cms: CmsContentConfig;
  modules: DynamicModuleConfig[];
  experienceMode?: ExperienceMode;
  tourDismissed?: boolean;
  languagePreferences?: UserLanguagePreferences;
  languagesCatalog?: LanguageDefinition[];
  onDismissTour?: () => void;
  onNavigate: (s: ScreenId) => void;
  onLaunchGoal: (goalId: string) => void;
  onAskQuestion?: (question: string) => void;
  onOpenCitation: (cid: string) => void;
}) {
  const { t, i18n } = useTranslation(['home', 'common', 'navigation']);
  const [homeQuestion, setHomeQuestion] = useState('');

  const inputSpeechLocale = useMemo(
    () =>
      getLanguageDefinition(
        languagePreferences?.inputLanguage || i18n.language || 'en',
        languagesCatalog
      ).speechLocale,
    [languagePreferences?.inputLanguage, i18n.language, languagesCatalog]
  );

  const outputSpeechLocale = useMemo(
    () =>
      getLanguageDefinition(
        languagePreferences?.interfaceLanguage || i18n.language || 'en',
        languagesCatalog
      ).speechLocale,
    [languagePreferences?.interfaceLanguage, i18n.language, languagesCatalog]
  );

  const starterCards: {
    id: string;
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    screen: ScreenId;
    goalId?: string;
  }[] = [
    {
      id: 'start-myself',
      title: t('home:cardMyselfTitle'),
      description: t('home:cardMyselfDesc'),
      icon: User,
      screen: 'studio',
      goalId: 'self_understanding',
    },
    {
      id: 'start-career',
      title: t('home:cardCareerTitle'),
      description: t('home:cardCareerDesc'),
      icon: Layers,
      screen: 'studio',
      goalId: 'career_growth',
    },
    {
      id: 'start-chart',
      title: t('home:cardChartTitle'),
      description: t('home:cardChartDesc'),
      icon: Orbit,
      screen: 'astrology',
    },
    {
      id: 'start-numbers',
      title: t('home:cardNumbersTitle'),
      description: t('home:cardNumbersDesc'),
      icon: Sparkles,
      screen: 'numerology',
    },
    {
      id: 'start-home',
      title: t('home:cardHomeTitle'),
      description: t('home:cardHomeDesc'),
      icon: HomeIcon,
      screen: 'vastu',
    },
    {
      id: 'start-dates',
      title: t('home:cardDatesTitle'),
      description: t('home:cardDatesDesc'),
      icon: Calendar,
      screen: 'panchang',
    },
  ];

  const starterQuestions = [t('home:starterQ1'), t('home:starterQ2'), t('home:starterQ3')];

  const handleSubmitQuestion = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    if (onAskQuestion) {
      onAskQuestion(trimmed);
    } else {
      onNavigate('ask');
    }
  };

  const dailyQuoteSpeech = t('home:dailyVersePlain');
  const goodWindowText = panchang?.auspiciousWindows?.[1]
    ? `${formatLocalizedTime(panchang.auspiciousWindows[1].start, languagePreferences)}–${formatLocalizedTime(panchang.auspiciousWindows[1].end, languagePreferences)}`
    : '—';

  const panchangSpeech = panchang
    ? `${t('home:todayGlanceTitle')}: ${panchang.city}. ${panchang.tithi.paksha} ${panchang.tithi.name}, ${panchang.nakshatra.name}. ${goodWindowText}.`
    : '';

  return (
    <div className="space-y-6 text-start">
      {!tourDismissed && onDismissTour && (
        <GuidedTourBanner visible={!tourDismissed} onDismiss={onDismissTour} />
      )}

      <section className="rounded-3xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#171B35] text-white p-6 sm:p-8 shadow-md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#C5A46D]">
              <span>{t('home:activeProfileBanner', { name: activeProfile.name })}</span>
              <span aria-hidden="true">·</span>
              <span>{activeProfile.city}</span>
              {experienceMode === 'advanced' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t('home:booksPassagesCount', {
                      books: formatLocalizedNumber(booksCount, languagePreferences),
                      passages: formatLocalizedNumber(passagesCount, languagePreferences),
                    })}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              {t('home:heroTitle')}
            </h1>
            <p className="text-sm sm:text-base text-[#D8D4E6] max-w-2xl leading-relaxed">
              {t('home:heroSubtitle', { name: activeProfile.name })}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmitQuestion(homeQuestion);
              }}
              className="flex flex-col sm:flex-row gap-2.5 pt-1"
            >
              <label htmlFor="home-question-input" className="sr-only">
                {t('home:askPlaceholder')}
              </label>
              <input
                id="home-question-input"
                type="text"
                value={homeQuestion}
                onChange={(e) => setHomeQuestion(e.target.value)}
                placeholder={t('home:askPlaceholder')}
                className="flex-1 min-h-[48px] px-4 rounded-xl bg-white text-[#171B35] placeholder:text-[#5A5C6E] text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
              />
              <div className="flex items-center gap-2 shrink-0">
                <VoiceMicButton
                  speechLocale={inputSpeechLocale}
                  onTranscript={(spoken) =>
                    setHomeQuestion((prev) => (prev ? `${prev} ${spoken}` : spoken))
                  }
                />
                <button
                  type="submit"
                  className="min-h-[48px] px-5 rounded-xl bg-[#C5A46D] text-[#171B35] font-bold text-sm inline-flex items-center gap-2 hover:bg-[#d8ba84] transition-colors cursor-pointer"
                >
                  <span>{t('home:askSubmit')}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              </div>
            </form>

            <div className="flex flex-wrap gap-2 pt-1">
              {starterQuestions.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => handleSubmitQuestion(sample)}
                  className="min-h-[38px] text-xs px-3 py-1.5 rounded-xl border border-white/20 bg-white/8 text-[#EFEBF7] hover:bg-white/15 transition-colors cursor-pointer text-start"
                >
                  “{sample}”
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="min-h-[44px] px-4 rounded-xl bg-white/12 border border-white/25 text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-white/20 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-[#C5A46D]" />
                <span>{t('home:startGuidedReport')}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="min-h-[44px] px-4 rounded-xl text-[#D8D4E6] text-sm font-medium inline-flex items-center gap-1.5 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>{t('home:browseAllTopics')}</span>
              </button>
            </div>
          </div>

          <div className="hidden lg:flex lg:col-span-4 justify-center">
            <HeroCelestialAstrolabe className="w-full max-w-[230px]" />
          </div>
        </div>
      </section>

      <section className="space-y-3" aria-labelledby="home-starters-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="home-starters-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#171B35] dark:text-[#F8F6F0]"
            >
              {t('home:chooseWhereTitle')}
            </h2>
            <p className="text-sm text-[#5A5C6E] dark:text-[#B8B5C8]">
              {t('home:chooseWhereSubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="min-h-[40px] px-3 rounded-xl text-sm font-semibold text-[#6957A5] dark:text-[#C5A46D] hover:bg-[#6957A5]/10 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>{t('home:seeAllCategories')}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {starterCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => (card.goalId ? onLaunchGoal(card.goalId) : onNavigate(card.screen))}
                className="min-h-[108px] rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 text-start hover:border-[#6957A5] dark:hover:border-[#C5A46D] hover:shadow-sm transition-all cursor-pointer flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-[#EEE8DC] dark:bg-[#222A4A] flex items-center justify-center text-[#171B35] dark:text-[#C5A46D] shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-base text-[#171B35] dark:text-white flex items-center justify-between gap-2">
                    <span>{card.title}</span>
                    <ArrowRight className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D] shrink-0 rtl:rotate-180" />
                  </div>
                  <p className="text-xs sm:text-sm text-[#5A5C6E] dark:text-[#C5C2D4] mt-1 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#171B35] dark:text-[#F8F6F0]">
              {t('home:continueTitle')}
            </h2>
            <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-4 border border-[#E5DFD2] dark:border-[#2C345E] space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D]">
                {t('home:currentProfileLabel')}
              </div>
              <div className="text-base font-semibold text-[#171B35] dark:text-white">
                {activeProfile.name}
              </div>
              <div className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
                {t('home:bornLabel', {
                  date: formatLocalizedDate(activeProfile.dateOfBirth, languagePreferences),
                  city: activeProfile.city,
                })}
                {activeProfile.timeAccuracy === 'unknown' ? ` · ${t('home:birthTimeUnknown')}` : ''}
              </div>
            </div>

            {savedReports.length > 0 ? (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#5A5C6E] dark:text-[#B8B5C8]">
                  {t('home:latestReportLabel')}
                </div>
                <div className="rounded-xl border border-[#EEE8DC] dark:border-[#2C345E] p-3.5">
                  <div className="font-semibold text-sm text-[#171B35] dark:text-white">
                    {savedReports[0].title}
                  </div>
                  <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] mt-1 line-clamp-2">
                    {savedReports[0].summary}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-[#5A5C6E] dark:text-[#C5C2D4] leading-relaxed">
                {t('home:noReportsYet')}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="min-h-[44px] px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs sm:text-sm font-semibold hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
            >
              {t('home:myDetailsSaved', { count: savedReports.length })}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="min-h-[44px] px-4 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-xs sm:text-sm font-semibold hover:opacity-95 cursor-pointer"
            >
              {t('home:newGuidedReport')}
            </button>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 sm:p-6 space-y-5">
          {cms.dashboardWidgets.showPanchang && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#171B35] dark:text-[#F8F6F0]">
                  {t('home:todayGlanceTitle')}
                </h2>
                <div className="flex items-center gap-2">
                  {panchangSpeech && (
                    <ReadAloudBar text={panchangSpeech} speechLocale={outputSpeechLocale} compact />
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate('panchang')}
                    className="min-h-[38px] px-3 rounded-xl text-xs font-semibold text-[#6957A5] dark:text-[#C5A46D] hover:bg-[#6957A5]/10 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{t('home:seeFullCalendar')}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </button>
                </div>
              </div>

              {panchang ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                  <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-3.5 border border-black/5 dark:border-white/5">
                    <div className="text-xs text-[#5A5C6E] dark:text-[#B4BAD2]">
                      {t('home:moonHalfLabel')} (<GlossaryTerm term="Paksha" lookup="paksha" />)
                    </div>
                    <div className="font-semibold text-[#171B35] dark:text-white mt-1">
                      {panchang.tithi.paksha} {panchang.tithi.name}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-3.5 border border-black/5 dark:border-white/5">
                    <div className="text-xs text-[#5A5C6E] dark:text-[#B4BAD2]">
                      {t('home:daysStarLabel')} (<GlossaryTerm term="Nakshatra" lookup="nakshatra" />)
                    </div>
                    <div className="font-semibold text-[#171B35] dark:text-white mt-1">
                      {panchang.nakshatra.name}
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 p-3.5 border border-emerald-200 dark:border-emerald-500/25">
                    <div className="text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                      {t('home:goodWindowLabel')} (<GlossaryTerm term="Abhijit" lookup="muhurat" />)
                    </div>
                    <div className="font-mono-tabular font-semibold text-emerald-900 dark:text-emerald-200 mt-1 ltr-preserve">
                      {goodWindowText}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#5A5C6E]">{t('home:loadingCalendar')}</p>
              )}
            </div>
          )}

          {cms.dashboardWidgets.showDailyVerse && (
            <div className="pt-4 border-t border-[#EEE8DC] dark:border-[#2C345E] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
                  {t('home:dailyReflectionTitle')}
                </span>
                <div className="flex items-center gap-2">
                  <ReadAloudBar
                    text={dailyQuoteSpeech}
                    speechLocale={outputSpeechLocale}
                    compact
                    label={t('common:listen')}
                  />
                  <button
                    type="button"
                    onClick={() => onOpenCitation('GITA-2-47')}
                    className="text-xs font-semibold text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
                  >
                    {t('home:readSourceVerse')}
                  </button>
                </div>
              </div>
              <p className="text-sm sm:text-base text-[#252633] dark:text-[#E2E4F0] leading-relaxed">
                {t('home:dailyVersePlain')}
              </p>
              {experienceMode === 'advanced' && (
                <p className="font-devanagari text-base text-[#5A5C6E] dark:text-[#B8B5C8]">
                  कर्मण्येवाधिकारस्ते मा फलेषु कदाचन । मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥
                </p>
              )}
            </div>
          )}
        </section>
      </div>

      {experienceMode === 'advanced' && cms.dashboardWidgets.showRecommendedModules && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#171B35] dark:text-[#F8F6F0]">
              {t('home:allModulesTitle')}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('trust')}
              className="text-xs font-semibold text-[#6957A5] dark:text-[#C5A46D] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t('home:methodologyEthics')}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {modules
              .filter((m) => m.enabled && (m.category === 'domain' || m.screenId === 'explore'))
              .map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onNavigate(mod.screenId)}
                  className="rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-4 text-start hover:border-[#6957A5] dark:hover:border-[#C5A46D] cursor-pointer"
                >
                  <div className="font-semibold text-sm text-[#171B35] dark:text-white">{mod.title}</div>
                  <div className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] mt-1">{mod.subtitle}</div>
                </button>
              ))}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#EEE8DC]/60 dark:bg-[#171B35] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <HelpCircle className="w-5 h-5 text-[#6957A5] dark:text-[#C5A46D] shrink-0" />
          <p className="text-xs sm:text-sm text-[#252633] dark:text-[#D9DCEF]">
            {t('home:helpStripText')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('help')}
          className="min-h-[42px] px-4 rounded-xl bg-white dark:bg-[#222A4A] border border-[#DDD6C7] dark:border-[#313B6B] text-xs sm:text-sm font-semibold text-[#171B35] dark:text-white hover:border-[#6957A5] shrink-0 cursor-pointer"
        >
          {t('home:helpStripCta')}
        </button>
      </section>
    </div>
  );
}

const LIBRARY_DOMAINS: {
  id: DomainId | 'all';
  labelKey: string;
  fallbackLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'all', labelKey: 'common:allLanguages', fallbackLabel: 'All Topics', icon: BookOpen },
  { id: 'scriptures', labelKey: 'navigation:explore', fallbackLabel: 'Vedic Books & Gita', icon: Sparkles },
  { id: 'astrology', labelKey: 'navigation:astrology', fallbackLabel: 'Birth Charts', icon: Orbit },
  { id: 'lalkitab', labelKey: 'navigation:lalkitab', fallbackLabel: 'Everyday Habits', icon: Compass },
  { id: 'vastu', labelKey: 'navigation:vastu', fallbackLabel: 'Home & Space', icon: Compass },
  { id: 'numerology', labelKey: 'navigation:numerology', fallbackLabel: 'Numbers', icon: Sparkles },
  { id: 'samudrika', labelKey: 'navigation:samudrika', fallbackLabel: 'Self-Observation', icon: Hand },
  { id: 'panchang', labelKey: 'navigation:panchang', fallbackLabel: 'Timing & Dates', icon: Calendar },
  { id: 'gemstones', labelKey: 'navigation:gemstones', fallbackLabel: 'Gemstones & Care', icon: Gem },
  { id: 'psychology', labelKey: 'navigation:psychology', fallbackLabel: 'Mind & Habits', icon: Brain },
];

export function KnowledgeLibraryView({
  books,
  bookmarks,
  experienceMode = 'easy',
  languagePreferences,
  languagesCatalog,
  onNavigate,
  onLaunchGoal,
  onToggleBookmark,
  onOpenCitation,
}: {
  books: KnowledgeBook[];
  bookmarks: string[];
  experienceMode?: ExperienceMode;
  languagePreferences?: UserLanguagePreferences;
  languagesCatalog?: LanguageDefinition[];
  onNavigate?: (s: ScreenId) => void;
  onLaunchGoal?: (goalId: string) => void;
  onToggleBookmark: (cid: string) => void;
  onOpenCitation: (cid: string) => void;
}) {
  const { t, i18n } = useTranslation(['knowledge', 'common', 'navigation']);
  const [exploreTab, setExploreTab] = useState<'topics' | 'library'>(
    experienceMode === 'easy' ? 'topics' : 'library'
  );
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState<DomainId | 'all'>('all');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [insufficient, setInsufficient] = useState(false);
  const [selectedPassage, setSelectedPassage] = useState<KnowledgePassage | null>(null);
  const [loading, setLoading] = useState(false);

  const activeLang = normalizeLanguageTag(
    languagePreferences?.interfaceLanguage || i18n.language || 'en',
    languagesCatalog
  );
  const activeBase = activeLang.split('-')[0];
  const speechLocale = getLanguageDefinition(activeLang, languagesCatalog).speechLocale;

  const runSearch = async (qStr: string, dom: DomainId | 'all') => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/v1/knowledge/search?q=${encodeURIComponent(qStr)}&domain=${encodeURIComponent(dom)}&lang=${encodeURIComponent(activeLang)}`
      );
      const data = await res.json();
      setResults(data.results || []);
      setInsufficient(Boolean(data.insufficientEvidence));
      if (data.results?.length > 0) {
        setSelectedPassage((prev) =>
          prev && (data.results as SearchResultItem[]).some((r) => r.passage.citationId === prev.citationId)
            ? prev
            : data.results[0].passage
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch(query, domain);
  }, [domain]);

  const selectedLocalizedSummary = selectedPassage
    ? selectedPassage.localizedSummaries?.[activeLang] || selectedPassage.localizedSummaries?.[activeBase]
    : undefined;

  const passageReadAloud = selectedPassage
    ? `${selectedPassage.bookTitle}, ${selectedPassage.chapter}. ${selectedLocalizedSummary || selectedPassage.englishText}`
    : '';

  return (
    <div className="space-y-6 text-start">
      <PagePurposeHeader
        eyebrow={t('knowledge:eyebrow')}
        title={t('knowledge:title')}
        whatYouCanDo={t('knowledge:subtitle')}
        nextStepHint={t('knowledge:pickPassageHint')}
        rightSlot={
          <div className="inline-flex rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] p-1">
            <button
              type="button"
              onClick={() => setExploreTab('topics')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold cursor-pointer ${
                exploreTab === 'topics'
                  ? 'bg-[#171B35] text-white dark:bg-[#C5A46D] dark:text-[#171B35]'
                  : 'text-[#5A5C6E] dark:text-[#B4BAD2]'
              }`}
            >
              {t('knowledge:tabTopics')}
            </button>
            <button
              type="button"
              onClick={() => setExploreTab('library')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold cursor-pointer ${
                exploreTab === 'library'
                  ? 'bg-[#171B35] text-white dark:bg-[#C5A46D] dark:text-[#171B35]'
                  : 'text-[#5A5C6E] dark:text-[#B4BAD2]'
              }`}
            >
              {t('knowledge:tabLibrary', { count: books.length })}
            </button>
          </div>
        }
      />

      {exploreTab === 'topics' && (
        <div className="space-y-6">
          {EXPLORE_CATEGORIES.map((group) => (
            <section
              key={group.id}
              className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 sm:p-6 space-y-4"
            >
              <div>
                <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-[#F8F6F0]">
                  {group.title}
                </h2>
                <p className="text-sm text-[#5A5C6E] dark:text-[#C5C2D4] mt-0.5">{group.subtitle}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'know-library') {
                        setExploreTab('library');
                      } else if (item.goalId && onLaunchGoal) {
                        onLaunchGoal(item.goalId);
                      } else if (onNavigate) {
                        onNavigate(item.screen);
                      }
                    }}
                    className="min-h-[96px] rounded-xl border border-[#E5DFD2] dark:border-[#2C345E] bg-[#F8F6F0]/75 dark:bg-[#161B34] p-4 text-start hover:border-[#6957A5] dark:hover:border-[#C5A46D] transition-all cursor-pointer flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-sm sm:text-base text-[#171B35] dark:text-white">
                        {item.title}
                      </span>
                      {item.badge && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#6957A5]/12 dark:bg-[#C5A46D]/20 text-[#4E3C86] dark:text-[#EAD8B0] shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] leading-relaxed">
                      {item.plainDescription}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {exploreTab === 'library' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runSearch(query, domain);
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-[#5A5C6E]" />
                <label htmlFor="library-search-input" className="sr-only">
                  {t('knowledge:searchBtn')}
                </label>
                <input
                  id="library-search-input"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('knowledge:searchPlaceholder')}
                  className="w-full min-h-[46px] ps-10 pe-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm text-[#171B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6957A5]"
                />
              </div>
              <button
                type="submit"
                className="min-h-[46px] px-5 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-sm font-semibold hover:opacity-95 cursor-pointer shrink-0"
              >
                {loading ? t('knowledge:searching') : t('knowledge:searchBtn')}
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {LIBRARY_DOMAINS.map((d) => {
                const Icon = d.icon;
                const label = d.id === 'all' ? t('knowledge:tabTopics') : t(d.labelKey);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDomain(d.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                      domain === d.id
                        ? 'bg-[#6957A5] border-[#6957A5] text-white'
                        : 'bg-[#F8F6F0] dark:bg-[#161B34] border-[#DDD6C7] dark:border-[#2C345E] text-[#252633] dark:text-[#D5D2E3] hover:border-[#6957A5]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{label || d.fallbackLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {books
              .filter((b) => b.status === 'approved_published' && (domain === 'all' || b.domain === domain))
              .slice(0, 4)
              .map((book) => (
                <div
                  key={book.id}
                  className="rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-4 space-y-1.5"
                >
                  <div className="text-[11px] font-semibold text-[#755A2A] dark:text-[#C5A46D]">
                    {book.tradition}
                    {experienceMode === 'advanced' ? ` · ${t('knowledge:booksCountLabel', { count: book.chunkCount })}` : ''}
                  </div>
                  <div className="font-display text-lg font-bold text-[#171B35] dark:text-white leading-snug">
                    {book.title}
                  </div>
                  {book.sanskritTitle && (
                    <div className="font-devanagari text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">{book.sanskritTitle}</div>
                  )}
                  <div className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] line-clamp-2">{book.summary}</div>
                </div>
              ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-3">
              <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-[#F8F6F0]">
                {t('knowledge:passagesFound', { count: results.length })}
              </h3>
              {insufficient ? (
                <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-[#171B35] dark:text-[#F8F6F0] space-y-2">
                  <p className="font-semibold">{t('knowledge:noMatchTitle', { query })}</p>
                  <p className="text-xs text-[#5A5C6E] dark:text-[#C5C2D4]">
                    {t('knowledge:noMatchHint')}
                  </p>
                </div>
              ) : (
                results.map((item) => {
                  const p = item.passage;
                  const active = selectedPassage?.citationId === p.citationId;
                  const locPreview =
                    p.localizedSummaries?.[activeLang] || p.localizedSummaries?.[activeBase];
                  return (
                    <button
                      key={p.citationId}
                      type="button"
                      onClick={() => setSelectedPassage(p)}
                      className={`w-full text-start rounded-2xl border p-4 transition-colors cursor-pointer space-y-1.5 ${
                        active
                          ? 'border-[#6957A5] bg-[#6957A5]/8 dark:bg-[#6957A5]/20 dark:border-[#C5A46D]'
                          : 'border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] hover:border-[#6957A5]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#6957A5] dark:text-[#C5A46D]">
                        <span className="font-mono font-semibold ltr-preserve">[{p.citationId}]</span>
                        {p.originalLanguage && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EEE8DC] dark:bg-[#222A4A]">
                            {p.originalLanguage}
                          </span>
                        )}
                      </div>
                      <div className="font-semibold text-sm text-[#171B35] dark:text-white">{p.bookTitle}</div>
                      <div className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] line-clamp-2">
                        {locPreview && activeBase !== 'en' ? locPreview : p.englishText}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-7">
              {selectedPassage ? (
                <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EEE8DC] dark:border-[#2C345E] pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#6957A5] dark:text-[#C5A46D]">
                        <span className="ltr-preserve">[{selectedPassage.citationId}]</span>
                        <span>· {selectedPassage.chapter} · {selectedPassage.verseOrSection}</span>
                        <PolarityBadge
                          compact
                          tone={selectedPassage.ocrConfidence >= 0.94 ? 'positive' : 'caution'}
                          label={t('knowledge:ocrConfidenceMeta', {
                            score: Math.round(selectedPassage.ocrConfidence * 100),
                          })}
                        />
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#171B35] dark:text-white mt-1">
                        {selectedPassage.bookTitle}
                      </h3>
                      <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
                        {selectedPassage.author} · {selectedPassage.tradition}
                      </p>
                      <p className="text-[11px] text-[#5A5C6E] dark:text-[#9FA6C4] mt-0.5">
                        {t('knowledge:originalLangMeta', {
                          lang: selectedPassage.originalLanguage || 'Sanskrit / English',
                          script: selectedPassage.script || 'Devanagari / Latin',
                          page: selectedPassage.pageNumber || '—',
                        })}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <ReadAloudBar text={passageReadAloud} speechLocale={speechLocale} compact />
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(selectedPassage.citationId)}
                        className="min-h-[40px] px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
                      >
                        <BookMarked className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D]" />
                        <span>
                          {bookmarks.includes(selectedPassage.citationId)
                            ? t('knowledge:savedVerse')
                            : t('knowledge:saveVerse')}
                        </span>
                      </button>
                    </div>
                  </div>

                  {selectedPassage.ocrConfidence < 0.88 && (
                    <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
                      {t('knowledge:lowOcrWarning')}
                    </div>
                  )}

                  {selectedLocalizedSummary && activeBase !== 'en' && (
                    <div className="rounded-xl bg-[#6957A5]/8 dark:bg-[#6957A5]/20 border border-[#6957A5]/25 p-4 space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D]">
                        {t('knowledge:translatedSummaryBadge')}
                      </div>
                      <p className="text-sm text-[#171B35] dark:text-[#F8F6F0] leading-relaxed">
                        {selectedLocalizedSummary}
                      </p>
                      <p className="text-[11px] text-[#5A5C6E] dark:text-[#B8B5C8]">
                        {t('knowledge:originalSourceNotice')}
                      </p>
                    </div>
                  )}

                  {selectedPassage.sanskritDevanagari && (
                    <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-4 space-y-2 border border-[#E5DFD2] dark:border-[#2C345E]">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
                        {t('knowledge:originalVerseLabel')}
                      </div>
                      <p className="font-devanagari text-xl leading-relaxed text-[#171B35] dark:text-[#F8F6F0]">
                        {selectedPassage.sanskritDevanagari}
                      </p>
                      {selectedPassage.iastTransliteration && (
                        <p className="text-xs italic text-[#755A2A] dark:text-[#C5A46D]">
                          {selectedPassage.iastTransliteration}
                        </p>
                      )}
                    </div>
                  )}

                  <ThreeLensCard
                    lens={{
                      observation: selectedPassage.englishText,
                      traditional: selectedPassage.traditionalCommentary,
                      evidence: selectedPassage.evidenceContext,
                    }}
                    citationIds={[selectedPassage.citationId]}
                    onOpenCitation={onOpenCitation}
                  />
                </div>
              ) : (
                <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-8 text-center text-sm text-[#5A5C6E]">
                  {t('knowledge:pickPassageHint')}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AskLibraryView({
  activeProfile,
  authToken,
  defaultLanguage,
  defaultDepth,
  defaultAnalytical,
  flags,
  experienceMode = 'easy',
  languagePreferences,
  languagesCatalog,
  initialQuestion,
  onClearInitialQuestion,
  onOpenCitation,
}: {
  activeProfile: BirthProfileInput;
  authToken: string | null;
  defaultLanguage: SupportedLanguage;
  defaultDepth: ExplanationLevel;
  defaultAnalytical: boolean;
  flags: FeatureFlagsConfig;
  experienceMode?: ExperienceMode;
  languagePreferences?: UserLanguagePreferences;
  languagesCatalog?: LanguageDefinition[];
  initialQuestion?: string;
  onClearInitialQuestion?: () => void;
  onOpenCitation: (cid: string) => void;
}) {
  const { t, i18n } = useTranslation(['knowledge', 'common', 'forms', 'home']);
  const catalog = useMemo(
    () => (languagesCatalog && languagesCatalog.length > 0 ? languagesCatalog : DEFAULT_LANGUAGE_CATALOG),
    [languagesCatalog]
  );

  const [question, setQuestion] = useState(initialQuestion || '');
  const [domain, setDomain] = useState<DomainId | 'all'>('all');
  const [language, setLanguage] = useState<SupportedLanguage>(
    normalizeLanguageTag(defaultLanguage || languagePreferences?.responseLanguage || i18n.language, catalog)
  );
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>(defaultDepth);
  const [analyticalMode, setAnalyticalMode] = useState<boolean>(defaultAnalytical);
  const [showAdvancedControls, setShowAdvancedControls] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-msg',
      role: 'assistant',
      timestamp: new Date().toISOString(),
      content: t('knowledge:askWelcomeMsg'),
      citations: [],
    },
  ]);
  const [sending, setSending] = useState(false);
  const [showTranslatedSnippet, setShowTranslatedSnippet] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setLanguage(
      normalizeLanguageTag(defaultLanguage || languagePreferences?.responseLanguage || i18n.language, catalog)
    );
  }, [defaultLanguage, languagePreferences?.responseLanguage, i18n.language, catalog]);

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => (m.id === 'welcome-msg' ? { ...m, content: t('knowledge:askWelcomeMsg') } : m))
    );
  }, [i18n.language, t]);

  const inputSpeechLocale = useMemo(
    () =>
      getLanguageDefinition(languagePreferences?.inputLanguage || language || i18n.language, catalog)
        .speechLocale,
    [languagePreferences?.inputLanguage, language, i18n.language, catalog]
  );

  const samplePrompts = [t('home:starterQ1'), t('home:starterQ2'), t('home:starterQ3')];

  const submitQuestion = async (qText: string) => {
    const trimmed = qText.trim();
    if (!trimmed || sending) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');
    setSending(true);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/v1/chat/messages', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          question: trimmed,
          domain,
          activeProfileSummary: `${activeProfile.name} (${activeProfile.city})`,
          explanationLevel,
          analyticalMode,
          language,
          responseLanguage: language,
          inputLanguage: languagePreferences?.inputLanguage || i18n.language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            timestamp: new Date().toISOString(),
            content: data.error || t('common:languageLoadFailed'),
            error: data.error || 'Request could not complete right now',
            citations: data.retrievedPassages || [],
          },
        ]);
      } else {
        setMessages((prev) => [...prev, data as ChatMessage]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          timestamp: new Date().toISOString(),
          content: 'Network error',
          error: err instanceof Error ? err.message : 'Network error',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (initialQuestion && initialQuestion.trim()) {
      const pending = initialQuestion.trim();
      onClearInitialQuestion?.();
      submitQuestion(pending);
    }
  }, [initialQuestion]);

  const aiEnabledCatalog = useMemo(
    () => catalog.filter((l) => l.enabled && l.rolloutStatus !== 'unavailable' && l.aiSupported),
    [catalog]
  );

  return (
    <div className="space-y-5 max-w-4xl mx-auto text-start">
      <PagePurposeHeader
        eyebrow={t('knowledge:askEyebrow')}
        title={t('knowledge:askTitle')}
        whatYouCanDo={t('knowledge:askSubtitle')}
        nextStepHint={t('knowledge:crossLangHint')}
      />

      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#5A5C6E] dark:text-[#C5C2D4] flex items-center gap-2">
            <PolarityBadge tone="positive" label={t('knowledge:askEyebrow')} compact />
            <span>{t('knowledge:crossLangHint')}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-44">
              <CosmicSelect
                ariaLabel={t('forms:responseLangLabel')}
                size="sm"
                value={language}
                onChange={(val) => setLanguage(val)}
                options={aiEnabledCatalog.map((l) => ({
                  value: l.code,
                  label: `${l.nativeName} (${l.englishName})`,
                  description: `${l.code} · ${l.script}`,
                  icon: <Languages className="w-3.5 h-3.5" />,
                }))}
              />
            </div>

            <div className="w-40">
              <CosmicSelect
                ariaLabel={t('forms:readingDepthLabel')}
                size="sm"
                value={explanationLevel}
                onChange={(val) => setExplanationLevel(val as ExplanationLevel)}
                options={[
                  { value: 'simple', label: t('onboarding:depthSimple'), icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
                  { value: 'standard', label: t('onboarding:depthStandard'), icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
                  { value: 'advanced', label: t('onboarding:depthAdvanced'), icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
                  { value: 'expert', label: t('onboarding:depthExpert'), icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
                ]}
              />
            </div>

            {(experienceMode === 'advanced' || showAdvancedControls) ? (
              <>
                <div className="w-40">
                  <CosmicSelect
                    ariaLabel={t('forms:domainFilterLabel')}
                    size="sm"
                    value={domain}
                    onChange={(val) => setDomain(val as DomainId | 'all')}
                    options={LIBRARY_DOMAINS.map((d) => {
                      const Icon = d.icon;
                      return {
                        value: d.id,
                        label: d.id === 'all' ? t('knowledge:tabTopics') : t(d.labelKey) || d.fallbackLabel,
                        icon: <Icon className="w-3.5 h-3.5" />,
                      };
                    })}
                  />
                </div>
                {flags.enableAnalyticalMode && (
                  <button
                    type="button"
                    onClick={() => setAnalyticalMode((a) => !a)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border transition-colors ${
                      analyticalMode
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-[#252633] dark:text-[#D5D2E3]'
                    }`}
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>{t('forms:analyticalModeLabel')}</span>
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => setShowAdvancedControls(true)}
                className="min-h-[36px] px-3 rounded-lg text-xs font-semibold text-[#6957A5] dark:text-[#C5A46D] hover:bg-[#6957A5]/10 cursor-pointer"
              >
                + {t('forms:domainFilterLabel')}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {samplePrompts.map((sp) => (
          <button
            key={sp}
            type="button"
            onClick={() => submitQuestion(sp)}
            className="min-h-[40px] text-xs px-3.5 py-2 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] hover:border-[#6957A5] dark:hover:border-[#C5A46D] cursor-pointer text-start"
          >
            {sp}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {messages.map((msg) => {
          const respDef = msg.responseLanguage ? getLanguageDefinition(msg.responseLanguage, catalog) : null;
          return (
            <div
              key={msg.id}
              className={`rounded-2xl border p-5 space-y-3 ${
                msg.role === 'user'
                  ? 'bg-[#171B35] text-white border-[#171B35] ms-auto max-w-2xl'
                  : msg.insufficientEvidence
                    ? 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-400/50 text-[#252633] dark:text-[#F8F6F0]'
                    : 'bg-white dark:bg-[#1D2240] border-[#DDD6C7] dark:border-[#2C345E]'
              }`}
            >
              {msg.error && <FriendlyErrorCard error={msg.error} />}

              {!msg.error && (
                <p
                  className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap"
                  dir={respDef?.direction}
                  style={respDef ? { fontFamily: respDef.fontStack } : undefined}
                >
                  {msg.content}
                </p>
              )}

              {msg.role === 'assistant' && !msg.error && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <ReadAloudBar
                    text={msg.content}
                    speechLocale={respDef?.speechLocale || inputSpeechLocale}
                    compact
                    label={t('common:readAloud')}
                  />
                  {respDef && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#6957A5]/10 dark:bg-[#C5A46D]/15 text-[#4E3C86] dark:text-[#EAD8B0]">
                      {t('knowledge:responseLangBadge', { lang: respDef.nativeName })}
                    </span>
                  )}
                  {msg.languageVerification?.fallbackUsed && (
                    <span className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                      {msg.languageVerification.notice || t('knowledge:fallbackLangNotice')}
                    </span>
                  )}
                  {msg.insufficientEvidence && (
                    <span className="text-xs text-amber-800 dark:text-amber-300 font-medium">
                      {t('knowledge:insufficientTitle')}
                    </span>
                  )}
                </div>
              )}

              {msg.threeLensBreakdown && <ThreeLensCard lens={msg.threeLensBreakdown} />}

              {msg.citations && msg.citations.length > 0 && (
                <div className="pt-3 border-t border-[#EEE8DC] dark:border-[#2C345E] space-y-2">
                  <div className="text-xs font-semibold text-[#755A2A] dark:text-[#C5A46D]">
                    {t('knowledge:viewCitations', { count: msg.citations.length })}
                  </div>
                  <div className="space-y-2">
                    {msg.citations.map((cit) => {
                      const key = `${msg.id}-${cit.citationId}`;
                      const showOrig = Boolean(showTranslatedSnippet[key]);
                      return (
                        <div
                          key={cit.citationId}
                          className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] border border-[#DDD6C7] dark:border-[#2C345E] p-3 text-xs space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenCitation(cit.citationId)}
                              className="font-semibold text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
                            >
                              {cit.bookTitle} <span className="font-mono ltr-preserve">[{cit.citationId}]</span>
                            </button>
                            <div className="flex items-center gap-2 text-[10px] text-[#5A5C6E] dark:text-[#9FA6C4]">
                              {cit.originalLanguage && <span>{cit.originalLanguage}</span>}
                              {cit.pageNumber && <span>p.{cit.pageNumber}</span>}
                              {cit.translatedSnippet && cit.translatedSnippet !== cit.snippet && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowTranslatedSnippet((prev) => ({ ...prev, [key]: !prev[key] }))
                                  }
                                  className="px-2 py-0.5 rounded bg-white dark:bg-[#222A4A] border border-black/10 dark:border-white/10 font-semibold cursor-pointer"
                                >
                                  {showOrig ? t('knowledge:translatedSummaryBadge') : t('knowledge:originalVerseLabel')}
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-[#252633] dark:text-[#D5D2E3] leading-relaxed">
                            {showOrig || !cit.translatedSnippet ? cit.snippet : cit.translatedSnippet}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitQuestion(question);
        }}
        className="flex flex-col sm:flex-row gap-2.5 pt-2"
      >
        <label htmlFor="ask-question-input" className="sr-only">
          {t('knowledge:askInputPlaceholder')}
        </label>
        <input
          id="ask-question-input"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t('knowledge:askInputPlaceholder')}
          className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-[#6957A5]"
        />
        <div className="flex items-center gap-2 shrink-0">
          <VoiceMicButton
            disabled={sending}
            speechLocale={inputSpeechLocale}
            onTranscript={(spoken) => setQuestion((prev) => (prev ? `${prev} ${spoken}` : spoken))}
          />
          <button
            type="submit"
            disabled={sending || !question.trim()}
            className="min-h-[48px] px-5 rounded-xl bg-[#6957A5] text-white font-semibold text-sm inline-flex items-center gap-2 hover:bg-[#574691] disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4 rtl:rotate-180" />
            <span>{sending ? t('knowledge:thinking') : t('knowledge:sendBtn')}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
