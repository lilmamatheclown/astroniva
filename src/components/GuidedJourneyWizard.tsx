import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  MapPin,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ContextualHelpTip, VoiceMicButton } from './AccessiblePrimitives';
import { GOAL_BLUEPRINTS } from '../engines/personalizationEngine';
import { getLanguageDefinition } from '../i18n/languageRegistry';
import { formatLocalizedDate, formatLocalizedTime } from '../i18n/localeFormatting';
import { searchCities } from '../utils/glossary';
import type {
  BirthProfileInput,
  BirthTimeAccuracy,
  DomainId,
  ExplanationLevel,
  LanguageDefinition,
  ReportPresetId,
  UserLanguagePreferences,
} from '../types/cosmic';

interface FriendlyGoalDef {
  id: string;
  titleKey: string;
  descKey: string;
  suggestedSystems: DomainId[];
}

const FRIENDLY_GOALS: FriendlyGoalDef[] = [
  {
    id: 'self_understanding',
    titleKey: 'reports:goalSelf',
    descKey: 'reports:goalSelfDesc',
    suggestedSystems: ['astrology', 'numerology', 'psychology', 'scriptures'],
  },
  {
    id: 'career_growth',
    titleKey: 'reports:goalCareer',
    descKey: 'reports:goalCareerDesc',
    suggestedSystems: ['astrology', 'numerology', 'psychology', 'scriptures'],
  },
  {
    id: 'timing_year_ahead',
    titleKey: 'reports:goalTiming',
    descKey: 'reports:goalTimingDesc',
    suggestedSystems: ['astrology', 'panchang', 'numerology'],
  },
  {
    id: 'home_vastu',
    titleKey: 'reports:goalHome',
    descKey: 'reports:goalHomeDesc',
    suggestedSystems: ['vastu', 'psychology'],
  },
  {
    id: 'relationship_harmony',
    titleKey: 'reports:goalRelations',
    descKey: 'reports:goalRelationsDesc',
    suggestedSystems: ['astrology', 'psychology', 'lalkitab'],
  },
  {
    id: 'auto',
    titleKey: 'reports:goalCustom',
    descKey: 'reports:goalCustomDesc',
    suggestedSystems: ['astrology', 'psychology', 'scriptures'],
  },
];

export function GuidedJourneyWizard({
  activeProfile,
  initialGoalId,
  running,
  languagePreferences,
  languagesCatalog,
  onSaveProfile,
  onGenerate,
  onSwitchToAdvancedBuilder,
}: {
  activeProfile: BirthProfileInput;
  initialGoalId?: string;
  running: boolean;
  languagePreferences?: UserLanguagePreferences;
  languagesCatalog?: LanguageDefinition[];
  onSaveProfile?: (p: BirthProfileInput) => Promise<void>;
  onGenerate: (params: {
    profile: BirthProfileInput;
    goalCategory: string;
    question: string;
    selectedSystems: DomainId[];
    presetId: ReportPresetId;
    explanationLevel: ExplanationLevel;
  }) => Promise<void>;
  onSwitchToAdvancedBuilder: () => void;
}) {
  const { t, i18n } = useTranslation(['reports', 'forms', 'common', 'navigation']);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [goalId, setGoalId] = useState<string>(
    FRIENDLY_GOALS.some((g) => g.id === initialGoalId)
      ? initialGoalId!
      : GOAL_BLUEPRINTS.some((g) => g.id === initialGoalId)
        ? initialGoalId!
        : 'self_understanding'
  );
  const [question, setQuestion] = useState('');

  const [draftName, setDraftName] = useState(activeProfile.name);
  const [draftDob, setDraftDob] = useState(activeProfile.dateOfBirth);
  const [draftTime, setDraftTime] = useState(activeProfile.timeOfBirth || '09:00');
  const [draftAccuracy, setDraftAccuracy] = useState<BirthTimeAccuracy>(activeProfile.timeAccuracy || 'exact');
  const [cityQuery, setCityQuery] = useState(activeProfile.city);
  const [selectedCity, setSelectedCity] = useState({
    city: activeProfile.city,
    latitude: activeProfile.latitude,
    longitude: activeProfile.longitude,
    timezoneOffsetHours: activeProfile.timezoneOffsetHours,
  });
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [showCoords, setShowCoords] = useState(false);

  const [draftOccupation, setDraftOccupation] = useState(activeProfile.occupation || '');
  const [draftGoalNote, setDraftGoalNote] = useState(activeProfile.goals?.[0] || '');

  const [depthChoice, setDepthChoice] = useState<'quick' | 'helpful' | 'deep'>('helpful');

  const matchingCities = useMemo(() => searchCities(cityQuery), [cityQuery]);
  const chosenGoal = FRIENDLY_GOALS.find((g) => g.id === goalId) || FRIENDLY_GOALS[0];
  const inputSpeechLocale = useMemo(
    () =>
      getLanguageDefinition(
        languagePreferences?.inputLanguage || i18n.language || 'en',
        languagesCatalog
      ).speechLocale,
    [languagePreferences?.inputLanguage, i18n.language, languagesCatalog]
  );

  const handleFinish = async () => {
    const updatedProfile: BirthProfileInput = {
      ...activeProfile,
      name: draftName.trim() || activeProfile.name,
      dateOfBirth: draftDob || activeProfile.dateOfBirth,
      timeOfBirth: draftAccuracy === 'unknown' ? '12:00' : draftTime || '12:00',
      timeAccuracy: draftAccuracy,
      city: selectedCity.city,
      latitude: selectedCity.latitude,
      longitude: selectedCity.longitude,
      timezoneOffsetHours: selectedCity.timezoneOffsetHours,
      occupation: draftOccupation.trim() || undefined,
      goals: draftGoalNote.trim() ? [draftGoalNote.trim()] : activeProfile.goals,
    };

    if (onSaveProfile) {
      try {
        await onSaveProfile(updatedProfile);
      } catch {
        // Proceed with report generation even if workspace persistence is guest-limited
      }
    }

    const presetId: ReportPresetId =
      depthChoice === 'quick' ? 'quick_overview' : depthChoice === 'deep' ? 'complete' : 'detailed';
    const explanationLevel: ExplanationLevel = depthChoice === 'deep' ? 'standard' : 'simple';

    await onGenerate({
      profile: updatedProfile,
      goalCategory: goalId,
      question: question.trim() || t(chosenGoal.titleKey),
      selectedSystems: chosenGoal.suggestedSystems,
      presetId,
      explanationLevel,
    });
  };

  return (
    <section className="rounded-3xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 sm:p-8 shadow-sm space-y-6 no-print text-start">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EEE8DC] dark:border-[#262E54]">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D]">
            {t('reports:wizardEyebrow', { step })}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171B35] dark:text-white mt-0.5">
            {step === 1 && t('reports:wizardStep1')}
            {step === 2 && t('reports:wizardStep2')}
            {step === 3 && t('reports:wizardStep3')}
            {step === 4 && t('reports:wizardStep4')}
          </h2>
        </div>

        <button
          type="button"
          onClick={onSwitchToAdvancedBuilder}
          className="min-h-[40px] px-3.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold text-[#5A5C6E] dark:text-[#C5C2D4] hover:border-[#6957A5] cursor-pointer self-start sm:self-auto"
        >
          {t('reports:switchFullStudio')}
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2" aria-label={t('reports:wizardEyebrow', { step })}>
        {[1, 2, 3, 4].map((num) => (
          <div
            key={num}
            className={`h-2 rounded-full transition-colors ${
              num <= step ? 'bg-[#6957A5] dark:bg-[#C5A46D]' : 'bg-[#EEE8DC] dark:bg-[#262E54]'
            }`}
          />
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-5">
          <p className="text-sm text-[#353749] dark:text-[#D5D2E3]">
            {t('reports:pickTopicHint')}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {FRIENDLY_GOALS.map((g) => {
              const selected = goalId === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoalId(g.id)}
                  aria-pressed={selected}
                  className={`min-h-[100px] rounded-2xl border p-4 text-start transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    selected
                      ? 'border-[#6957A5] bg-[#6957A5]/10 dark:border-[#C5A46D] dark:bg-[#C5A46D]/15 shadow-xs'
                      : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0]/60 dark:bg-[#161B34] hover:border-[#6957A5]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-sm sm:text-base text-[#171B35] dark:text-white">
                      {t(g.titleKey)}
                    </span>
                    {selected && <CheckCircle2 className="w-5 h-5 text-[#6957A5] dark:text-[#C5A46D] shrink-0" />}
                  </div>
                  <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] leading-relaxed">{t(g.descKey)}</p>
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <label htmlFor="wizard-question" className="block text-sm font-semibold text-[#171B35] dark:text-white">
              {t('reports:optionalQuestionLabel')}
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="wizard-question"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={t('reports:questionPlaceholder')}
                className="flex-1 min-h-[46px] px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
              />
              <VoiceMicButton
                speechLocale={inputSpeechLocale}
                onTranscript={(spoken) => setQuestion((q) => (q ? `${q} ${spoken}` : spoken))}
              />
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-4 border border-[#E5DFD2] dark:border-[#2C345E] text-xs sm:text-sm text-[#353749] dark:text-[#D5D2E3]">
            {t('forms:accuracyUnknown')}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-sm font-semibold text-[#171B35] dark:text-white flex items-center gap-1.5">
                <User className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D]" />
                {t('forms:fullNameLabel')}
              </span>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full min-h-[46px] px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-sm font-semibold text-[#171B35] dark:text-white flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D]" />
                {t('forms:dobLabel')}
              </span>
              <input
                type="date"
                value={draftDob}
                onChange={(e) => setDraftDob(e.target.value)}
                className="w-full min-h-[46px] px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-[#171B35] dark:text-white">
                <span>{t('forms:accuracyLabel')}</span>
                <ContextualHelpTip
                  label={t('forms:accuracyLabel')}
                  explanation={t('forms:accuracyUnknown')}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'exact', label: t('common:verified') },
                    { id: 'approximate', label: t('common:approximate') },
                    { id: 'unknown', label: t('common:notProvided') },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraftAccuracy(opt.id)}
                    className={`min-h-[44px] px-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                      draftAccuracy === opt.id
                        ? 'bg-[#171B35] text-white border-[#171B35] dark:bg-[#C5A46D] dark:text-[#171B35]'
                        : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {draftAccuracy !== 'unknown' && (
                <label className="block pt-1">
                  <span className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">{t('forms:tobLabel')}</span>
                  <input
                    type="time"
                    value={draftTime}
                    onChange={(e) => setDraftTime(e.target.value)}
                    className="mt-1 w-full min-h-[46px] px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
                  />
                </label>
              )}
            </div>

            <div className="space-y-2 relative">
              <label htmlFor="wizard-city-search" className="text-sm font-semibold text-[#171B35] dark:text-white flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D]" />
                <span>{t('forms:cityLabel')}</span>
              </label>
              <div className="relative">
                <Search className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-[#5A5C6E]" />
                <input
                  id="wizard-city-search"
                  type="text"
                  value={cityQuery}
                  onFocus={() => setShowCityDropdown(true)}
                  onChange={(e) => {
                    setCityQuery(e.target.value);
                    setShowCityDropdown(true);
                  }}
                  placeholder={t('forms:citySearchPlaceholder')}
                  className="w-full min-h-[46px] ps-10 pe-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
                />
              </div>

              {showCityDropdown && matchingCities.length > 0 && (
                <div className="rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#171B35] max-h-48 overflow-y-auto shadow-lg divide-y divide-[#EEE8DC] dark:divide-[#262E54]">
                  {matchingCities.map((c) => (
                    <button
                      key={c.city}
                      type="button"
                      onClick={() => {
                        setSelectedCity({
                          city: c.city,
                          latitude: c.latitude,
                          longitude: c.longitude,
                          timezoneOffsetHours: c.timezoneOffsetHours,
                        });
                        setCityQuery(c.city);
                        setShowCityDropdown(false);
                      }}
                      className="w-full min-h-[42px] px-3.5 py-2 text-start text-xs sm:text-sm hover:bg-[#EEE8DC]/60 dark:hover:bg-[#222A4A] flex items-center justify-between cursor-pointer"
                    >
                      <span className="font-medium text-[#171B35] dark:text-white">{c.city}</span>
                      <span className="text-[11px] text-[#5A5C6E] dark:text-[#9E9AB6]">{c.region}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
                <span>{selectedCity.city}</span>
                <button
                  type="button"
                  onClick={() => setShowCoords((s) => !s)}
                  className="text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
                >
                  {showCoords ? t('forms:hideAdvancedCoords') : t('forms:showAdvancedCoords')}
                </button>
              </div>
              {showCoords && (
                <div className="text-[11px] font-mono text-[#5A5C6E] dark:text-[#9E9AB6] ltr-preserve">
                  Lat {selectedCity.latitude.toFixed(2)}, Lng {selectedCity.longitude.toFixed(2)}, UTC{' '}
                  {selectedCity.timezoneOffsetHours >= 0 ? '+' : ''}
                  {selectedCity.timezoneOffsetHours}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <p className="text-sm text-[#353749] dark:text-[#D5D2E3]">
            {t('reports:wizardStep3')}
          </p>

          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-[#171B35] dark:text-white">
              {t('forms:occupationLabel')}
            </span>
            <input
              type="text"
              value={draftOccupation}
              onChange={(e) => setDraftOccupation(e.target.value)}
              placeholder={t('forms:occupationLabel')}
              className="w-full min-h-[46px] px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-[#171B35] dark:text-white">
              {t('forms:goalsLabel')}
            </span>
            <input
              type="text"
              value={draftGoalNote}
              onChange={(e) => setDraftGoalNote(e.target.value)}
              placeholder={t('forms:goalsLabel')}
              className="w-full min-h-[46px] px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
            />
          </label>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-[#F8F6F0] dark:bg-[#161B34] border border-[#E5DFD2] dark:border-[#2C345E] p-4 sm:p-5 space-y-2.5 text-sm">
            <div className="font-semibold text-[#171B35] dark:text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D]" />
              <span>{t('reports:wizardStep4')}</span>
            </div>
            <ul className="space-y-1 text-xs sm:text-sm text-[#353749] dark:text-[#D5D2E3]">
              <li>
                <strong>{t('forms:questionLabel')}:</strong> {t(chosenGoal.titleKey)}
                {question.trim() ? ` — “${question.trim()}”` : ''}
              </li>
              <li>
                <strong>{t('common:activeProfile')}:</strong> {draftName || activeProfile.name} ·{' '}
                {formatLocalizedDate(draftDob, languagePreferences)} · {selectedCity.city}
                {draftAccuracy === 'unknown'
                  ? ` (${t('common:notProvided')})`
                  : ` · ${formatLocalizedTime(draftTime, languagePreferences)}`}
              </li>
              <li>
                <strong>{t('forms:domainFilterLabel')}:</strong>{' '}
                {chosenGoal.suggestedSystems.join(', ')}
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-semibold text-[#171B35] dark:text-white">
              {t('forms:readingDepthLabel')}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  {
                    id: 'quick',
                    title: t('reports:depthQuick'),
                    desc: t('reports:depthQuickDesc'),
                  },
                  {
                    id: 'helpful',
                    title: t('reports:depthHelpful'),
                    desc: t('reports:depthHelpfulDesc'),
                  },
                  {
                    id: 'deep',
                    title: t('reports:depthDeep'),
                    desc: t('reports:depthDeepDesc'),
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDepthChoice(opt.id)}
                  className={`min-h-[86px] rounded-xl border p-3.5 text-start cursor-pointer ${
                    depthChoice === opt.id
                      ? 'border-[#6957A5] bg-[#6957A5]/10 dark:border-[#C5A46D] dark:bg-[#C5A46D]/15'
                      : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0]/60 dark:bg-[#161B34]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-semibold text-sm text-[#171B35] dark:text-white">
                    <span>{opt.title}</span>
                    {depthChoice === opt.id && <Check className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D]" />}
                  </div>
                  <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] mt-1">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EEE8DC] dark:border-[#262E54]">
        <div>
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
              className="min-h-[44px] px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{t('common:back')}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {step === 3 && (
            <button
              type="button"
              onClick={() => setStep(4)}
              className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-[#5A5C6E] dark:text-[#C5C2D4] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              {t('common:next')}
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
              className="min-h-[46px] px-6 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-sm font-semibold inline-flex items-center gap-2 hover:opacity-95 cursor-pointer"
            >
              <span>{t('common:next')}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              disabled={running}
              className="min-h-[48px] px-6 rounded-xl bg-[#0F766E] hover:bg-[#0d655e] text-white text-sm sm:text-base font-bold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              <span>{running ? t('reports:generatingReport') : t('reports:generateReportBtn')}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
