import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HeartHandshake,
  MapPin,
  MinusCircle,
  Orbit,
  Sparkles,
  User,
} from 'lucide-react';
import {
  GlossaryTerm,
  PagePurposeHeader,
  ReadAloudBar,
} from '../components/AccessiblePrimitives';
import { CosmicSelect } from '../components/CosmicSelect';
import { KundaliChartSvg, LoShuGridSvg } from '../components/ObservatoryVisualizers';
import {
  dignityToTone,
  PLANET_VISUALS,
  PolarityBadge,
  TONE_CLASSES,
} from '../components/SemanticIndicators';
import { ThreeLensCard } from '../components/ThreeLensCard';
import { CITY_CATALOG } from '../utils/glossary';
import type {
  AstrologyCalculationResult,
  AyanamsaSystem,
  BirthProfileInput,
  BirthTimeAccuracy,
  ChartStyle,
  CompatibilityResult,
  ExperienceMode,
  NumerologyCalculationResult,
  NumerologyRulePack,
} from '../types/cosmic';

const CITY_PRESETS = [
  { city: 'Varanasi, India', latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5 },
  { city: 'New Delhi, India', latitude: 28.6139, longitude: 77.209, timezoneOffsetHours: 5.5 },
  { city: 'Chennai, India', latitude: 13.0827, longitude: 80.2707, timezoneOffsetHours: 5.5 },
  { city: 'Mumbai, India', latitude: 19.076, longitude: 72.8777, timezoneOffsetHours: 5.5 },
  { city: 'London, UK', latitude: 51.5072, longitude: -0.1276, timezoneOffsetHours: 0 },
  { city: 'New York, USA', latitude: 40.7128, longitude: -74.006, timezoneOffsetHours: -5 },
];

export function AstrologyView({
  activeProfile,
  defaultAyanamsa,
  experienceMode = 'easy',
  onSaveProfile,
  onOpenCitation,
}: {
  activeProfile: BirthProfileInput;
  defaultAyanamsa?: AyanamsaSystem;
  experienceMode?: ExperienceMode;
  onSaveProfile: (p: BirthProfileInput) => Promise<void>;
  onOpenCitation: (cid: string) => void;
}) {
  const [form, setForm] = useState<BirthProfileInput>({
    ...activeProfile,
    ayanamsa: activeProfile.ayanamsa || defaultAyanamsa || 'lahiri',
  });
  const [chartStyle, setChartStyle] = useState<ChartStyle>(activeProfile.chartStyle || 'north');
  const [selectedHouse, setSelectedHouse] = useState(1);
  const [lifeTab, setLifeTab] = useState<'personality' | 'career' | 'relationships' | 'growth'>('personality');
  const [result, setResult] = useState<AstrologyCalculationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [showTechOptions, setShowTechOptions] = useState(experienceMode === 'advanced');

  const computeChart = async (payload: BirthProfileInput) => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/calculations/astrology', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setResult(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const hydrated = {
      ...activeProfile,
      ayanamsa: activeProfile.ayanamsa || defaultAyanamsa || 'lahiri',
    };
    setForm(hydrated);
    computeChart(hydrated);
  }, [activeProfile, defaultAyanamsa]);

  const activeHouse = result?.houses[selectedHouse - 1];

  const domainInsights: Record<typeof lifeTab, { obs: string; trad: string; ev: string }> = {
    personality: {
      obs: result
        ? `${result.ascendant.signName} Lagna (${result.ascendant.degreeFormatted}) with Moon in ${result.moonSign} (${result.janmaNakshatra}).`
        : '',
      trad: 'Brihat Parashara Hora Shastra treats Lagna and Moon Nakshatra as twin pillars of vitality and inner temperament.',
      ev: 'Birth chart configurations serve as structured metaphors for self-inquiry, never fixed personality determinants.',
    },
    career: {
      obs: result
        ? `10th House (${result.houses[9].signName}, Lord ${result.houses[9].lord}) hosts ${result.houses[9].planets.join(', ') || 'open transit focus'}.`
        : '',
      trad: 'Kendra and Trikona house lordships highlight vocation themes alongside current Mahadasha pacing.',
      ev: 'Career mastery correlates measurably with deliberate practice, skill feedback, and conscientious routines.',
    },
    relationships: {
      obs: result
        ? `7th House (${result.houses[6].signName}, Lord ${result.houses[6].lord}) · ${result.mangalDosha.explanation}`
        : '',
      trad: 'Traditional partnership texts balance Mars placement against Jupiter aspects and emotional Nakshatra harmony.',
      ev: 'Healthy partnerships depend on mutual communication, repair attempts, and shared values.',
    },
    growth: {
      obs: result
        ? `9th & 12th houses (${result.houses[8].signName} / ${result.houses[11].signName}) frame philosophical study and rest cycles.`
        : '',
      trad: 'Dharma (9th) and Moksha/Contemplation (12th) invite measured reflection rather than impulsive shifts.',
      ev: 'Reflective journaling and autonomy-aligned goals foster sustainable personal growth.',
    },
  };

  const timeAccuracyTone =
    form.timeAccuracy === 'exact' ? 'positive' : form.timeAccuracy === 'approximate' ? 'caution' : 'negative';

  const currentDasha = result?.dashas.find((d) => d.isCurrent);
  const plainChartSummary = result
    ? `${form.name}'s Rising Sign is ${result.ascendant.signName}, Moon Sign is ${result.moonSign}, and Birth Star is ${result.janmaNakshatra}.${currentDasha ? ` Your current main life chapter is ${currentDasha.planet} Dasha.` : ''}`
    : '';

  return (
    <div className="space-y-6">
      <PagePurposeHeader
        eyebrow="My Birth Chart"
        title="Your Birth Chart in Simple Words"
        whatYouCanDo="See your Rising Sign, Moon Sign, Birth Star, and current life chapter — calculated cleanly from your birth details."
        nextStepHint="Check your key takeaways below, or tap any house in the chart to read what that area of life covers."
        readAloudText={plainChartSummary}
      />

      {/* Plain-Language Takeaways Card */}
      {result && (
        <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D]">
            Your 4 Key Chart Highlights
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm">
            <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-3.5">
              <div className="text-xs text-[#5A5C6E] dark:text-[#B4BAD2]">
                <GlossaryTerm term="Rising Sign" lookup="lagna" />
              </div>
              <div className="font-semibold text-[#171B35] dark:text-white mt-1">
                {result.ascendant.signName}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-3.5">
              <div className="text-xs text-[#5A5C6E] dark:text-[#B4BAD2]">
                <GlossaryTerm term="Moon Sign" lookup="rashi" />
              </div>
              <div className="font-semibold text-[#171B35] dark:text-white mt-1">
                {result.moonSign}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-3.5">
              <div className="text-xs text-[#5A5C6E] dark:text-[#B4BAD2]">
                <GlossaryTerm term="Birth Star" lookup="nakshatra" />
              </div>
              <div className="font-semibold text-[#171B35] dark:text-white mt-1">
                {result.janmaNakshatra}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-3.5">
              <div className="text-xs text-[#5A5C6E] dark:text-[#B4BAD2]">
                <GlossaryTerm term="Life Chapter" lookup="dasha" />
              </div>
              <div className="font-semibold text-[#171B35] dark:text-white mt-1">
                {currentDasha ? `${currentDasha.planet} (${currentDasha.startDate.slice(0, 4)}–${currentDasha.endDate.slice(0, 4)})` : 'Available'}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Birth Data & Ayanamsa Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          computeChart(form);
        }}
        className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#6957A5]/12 dark:bg-[#C5A46D]/15 text-[#6957A5] dark:text-[#C5A46D] flex items-center justify-center shrink-0">
              <Orbit className="w-5 h-5" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
              {experienceMode === 'easy' ? 'Update Birth Details' : 'Sidereal Kundali Workbench'}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(experienceMode === 'advanced' || showTechOptions) && result && (
              <span className="font-mono text-xs text-[#5A5C6E] dark:text-[#C5A46D]">
                {result.engineVersion} · Hash {result.calculationHash} · JD {result.julianDay}
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowTechOptions((v) => !v)}
              className="text-xs font-semibold text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
            >
              {showTechOptions ? 'Hide technical settings' : 'Show technical chart settings'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <label className="block text-xs font-semibold space-y-1">
            <span>Name</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <label className="block text-xs font-semibold space-y-1">
            <span>Birth Date</span>
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <label className="block text-xs font-semibold space-y-1">
            <span>Birth Time</span>
            <input
              type="time"
              value={form.timeOfBirth}
              onChange={(e) => setForm({ ...form, timeOfBirth: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <CosmicSelect
            label="Time Accuracy"
            value={form.timeAccuracy}
            onChange={(val) => setForm({ ...form, timeAccuracy: val as BirthTimeAccuracy })}
            options={[
              { value: 'exact', label: 'Exact', description: 'Verified birth certificate', tone: 'positive', icon: <Clock className="w-3.5 h-3.5" /> },
              { value: 'approximate', label: 'Approximate', description: '±15–60 min window', tone: 'caution', icon: <Clock className="w-3.5 h-3.5" /> },
              { value: 'unknown', label: 'Unknown', description: 'Houses treated as provisional', tone: 'negative', icon: <AlertTriangle className="w-3.5 h-3.5" /> },
            ]}
          />
          <CosmicSelect
            label="City"
            value={form.city}
            onChange={(val) => {
              const found = CITY_CATALOG.find((c) => c.city === val) || CITY_PRESETS.find((c) => c.city === val);
              if (found) setForm({ ...form, ...found });
            }}
            options={CITY_CATALOG.map((c) => ({
              value: c.city,
              label: c.city,
              description: experienceMode === 'advanced' || showTechOptions
                ? `${c.latitude.toFixed(2)}°N, ${c.longitude.toFixed(2)}°E (UTC${c.timezoneOffsetHours >= 0 ? `+${c.timezoneOffsetHours}` : c.timezoneOffsetHours})`
                : c.region,
              icon: <MapPin className="w-3.5 h-3.5" />,
            }))}
          />
          {(experienceMode === 'advanced' || showTechOptions) && (
            <CosmicSelect
              label="Sky Alignment (Ayanamsa)"
              value={form.ayanamsa || 'lahiri'}
              onChange={(val) => setForm({ ...form, ayanamsa: val as AyanamsaSystem })}
              options={[
                { value: 'lahiri', label: 'Lahiri (Standard)', description: 'Default Indian astronomical standard', tone: 'cosmic', icon: <Orbit className="w-3.5 h-3.5" /> },
                { value: 'kp', label: 'KP (Krishnamurti)', description: 'Sub-lord & cuspal precision', tone: 'analytical', icon: <Orbit className="w-3.5 h-3.5" /> },
                { value: 'raman', label: 'B.V. Raman', description: 'Classical Raman ayanamsa', tone: 'neutral', icon: <Orbit className="w-3.5 h-3.5" /> },
              ]}
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="h-10 px-5 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-2 hover:opacity-95"
          >
            <Orbit className="w-3.5 h-3.5" />
            <span>{loading ? 'Calculating...' : 'Recalculate Sidereal Chart'}</span>
          </button>
          <button
            type="button"
            onClick={() => onSaveProfile(form)}
            className="h-10 px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
          >
            Save to Workspace Profiles
          </button>
        </div>
      </form>

      {result && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className={`rounded-xl border px-4 py-3 text-xs flex items-center justify-between gap-3 ${TONE_CLASSES[timeAccuracyTone].surface} ${TONE_CLASSES[timeAccuracyTone].border}`}>
              <div>
                <strong>Time Sensitivity:</strong> {result.timeSensitivityNotice} · Ayanamsa: {result.ayanamsaDegrees}° ({result.ayanamsaSystem.toUpperCase()})
              </div>
              <PolarityBadge
                tone={timeAccuracyTone}
                label={form.timeAccuracy === 'exact' ? 'Exact Lagna' : form.timeAccuracy === 'approximate' ? 'Provisional' : 'No Birth Time'}
                compact
              />
            </div>

            <div
              className={`rounded-xl border px-4 py-3 text-xs flex items-center justify-between gap-3 ${
                !result.mangalDosha.present || result.mangalDosha.cancelled
                  ? `${TONE_CLASSES.positive.surface} ${TONE_CLASSES.positive.border}`
                  : `${TONE_CLASSES.caution.surface} ${TONE_CLASSES.caution.border}`
              }`}
            >
              <div>
                <strong>Mangal Placement (H{result.mangalDosha.housePlaced}):</strong> {result.mangalDosha.explanation}
              </div>
              <PolarityBadge
                tone={!result.mangalDosha.present ? 'positive' : result.mangalDosha.cancelled ? 'cosmic' : 'caution'}
                label={!result.mangalDosha.present ? 'Balanced' : result.mangalDosha.cancelled ? 'Cancelled' : 'Present'}
                compact
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Interactive North / South Kundali Chart */}
            <div className="lg:col-span-5 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                    Lagna Kundali
                  </h3>
                  <div className="text-[11px] font-mono text-[#755A2A] dark:text-[#C5A46D]">
                    {result.ascendant.signName} ({result.ascendant.degreeFormatted})
                  </div>
                </div>
                <div className="inline-flex rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] overflow-hidden text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setChartStyle('north')}
                    className={`px-3 py-1.5 cursor-pointer ${
                      chartStyle === 'north' ? 'bg-[#171B35] dark:bg-[#6957A5] text-white' : 'bg-transparent'
                    }`}
                  >
                    North Indian
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartStyle('south')}
                    className={`px-3 py-1.5 cursor-pointer ${
                      chartStyle === 'south' ? 'bg-[#171B35] dark:bg-[#6957A5] text-white' : 'bg-transparent'
                    }`}
                  >
                    South Indian
                  </button>
                </div>
              </div>

              <KundaliChartSvg
                chart={result}
                style={chartStyle}
                selectedHouse={selectedHouse}
                onSelectHouse={setSelectedHouse}
              />

              {activeHouse && (
                <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] border border-[#E5DFD2] dark:border-[#2C345E] p-3.5 text-xs space-y-1">
                  <div className="font-bold text-[#171B35] dark:text-[#C5A46D]">
                    House {activeHouse.houseNumber} · {activeHouse.signName} ({activeHouse.signSanskrit})
                  </div>
                  <div className="text-[#5A5C6E] dark:text-[#D5D2E3]">
                    Lord: {activeHouse.lord} · Natural Karaka: {activeHouse.karaka} · Planets:{' '}
                    {activeHouse.planets.join(', ') || 'None'}
                  </div>
                  <div className="text-[#252633] dark:text-[#E2DFEC]">
                    Themes: {activeHouse.themes.join(' · ')}
                  </div>
                </div>
              )}
            </div>

            {/* Planetary Ephemeris Table */}
            <div className="lg:col-span-7 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4 overflow-x-auto">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                  Planetary Degrees & Nakshatras
                </h3>
                <button
                  type="button"
                  onClick={() => onOpenCitation('BPHS-03-11')}
                  className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
                >
                  [BPHS-03-11]
                </button>
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#DDD6C7] dark:border-[#2C345E] text-[#5A5C6E] dark:text-[#9E9AB6]">
                    <th className="py-2 pr-3">Graha (Planet)</th>
                    <th className="py-2 pr-3">Rashi (Sign)</th>
                    <th className="py-2 pr-3">Degree</th>
                    <th className="py-2 pr-3">Nakshatra</th>
                    <th className="py-2 pr-3">House</th>
                    <th className="py-2">Dignity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEE8DC] dark:divide-[#262E54]">
                  {result.planets.map((p) => {
                    const pVisual = PLANET_VISUALS[p.id];
                    const dTone = dignityToTone(p.dignity);
                    const isRetro = p.retrograde && !['rahu', 'ketu'].includes(p.id);
                    return (
                      <tr key={p.id} className="h-10 hover:bg-[#F8F6F0]/60 dark:hover:bg-[#161B34]/60">
                        <td className="py-2 pr-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-6 h-6 rounded-md border flex items-center justify-center text-sm font-bold shrink-0 ${
                                pVisual?.accentClass || 'bg-[#EEE8DC] border-[#DDD6C7]'
                              }`}
                              aria-hidden="true"
                            >
                              {pVisual?.glyph || p.symbol}
                            </span>
                            <div>
                              <span className="font-semibold text-[#171B35] dark:text-white">{p.name}</span>
                              {isRetro && (
                                <span className="ml-1.5 px-1 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 font-mono text-[10px] font-bold">
                                  R
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-2 pr-3 font-medium">{p.signName}</td>
                        <td className="py-2 pr-3 font-mono-tabular">{p.degreeFormatted}</td>
                        <td className="py-2 pr-3">
                          {p.nakshatraName} · <span className="font-mono text-[#755A2A] dark:text-[#C5A46D]">P{p.pada}</span>
                        </td>
                        <td className="py-2 pr-3 font-mono-tabular font-semibold">H{p.house}</td>
                        <td className="py-2">
                          <PolarityBadge tone={dTone.tone} label={p.dignity} icon={dTone.icon} compact />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Vimshottari Mahadasha & Yogas */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                  Vimshottari Mahadasha Timeline
                </h3>
                <button
                  type="button"
                  onClick={() => onOpenCitation('BPHS-46-02')}
                  className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
                >
                  [BPHS-46-02]
                </button>
              </div>
              <div className="space-y-2">
                {result.dashas.map((d) => (
                  <div
                    key={d.planet + d.startDate}
                    className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs ${
                      d.isCurrent
                        ? 'border-[#6957A5] bg-[#6957A5]/10 dark:bg-[#C5A46D]/15 dark:border-[#C5A46D]'
                        : 'border-[#EEE8DC] dark:border-[#262E54]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#171B35] dark:text-white">{d.planet}</span>
                      <span className="font-devanagari text-[#5A5C6E] dark:text-[#B8B5C8]">({d.sanskrit})</span>
                      {d.isCurrent && <PolarityBadge tone="cosmic" label="Active Dasha" compact />}
                    </div>
                    <div className="font-mono-tabular text-[#5A5C6E] dark:text-[#D5D2E3] shrink-0">
                      {d.startDate} → {d.endDate}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                  Classical Yogas & Combinations
                </h3>
                <button
                  type="button"
                  onClick={() => onOpenCitation('BPHS-41-12')}
                  className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
                >
                  [BPHS-41-12]
                </button>
              </div>
              <div className="space-y-2.5">
                {result.yogas.map((y) => (
                  <div
                    key={y.name}
                    className={`rounded-xl border p-3 text-xs space-y-1 ${
                      y.present
                        ? 'border-emerald-500/35 bg-emerald-500/5 dark:bg-emerald-500/10'
                        : 'border-[#EEE8DC] dark:border-[#262E54] opacity-85'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-[#171B35] dark:text-white">{y.name}</span>
                      <PolarityBadge
                        tone={y.present ? 'positive' : 'neutral'}
                        label={y.present ? 'Active Yoga' : 'Inactive'}
                        icon={y.present ? <CheckCircle2 className="w-3 h-3" /> : <MinusCircle className="w-3 h-3" />}
                        compact
                      />
                    </div>
                    <p className="text-[#5A5C6E] dark:text-[#C5C2D4] leading-relaxed">{y.traditionalNote}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4-Tab Life Domain Three-Lens Insights */}
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'personality', label: 'Temperament' },
                  { id: 'career', label: 'Vocation & Karma' },
                  { id: 'relationships', label: 'Partnerships' },
                  { id: 'growth', label: 'Study & Growth' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setLifeTab(t.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer border transition-colors ${
                    lifeTab === t.id
                      ? 'bg-[#171B35] dark:bg-[#6957A5] border-[#171B35] dark:border-[#6957A5] text-white'
                      : 'bg-white dark:bg-[#1D2240] border-[#DDD6C7] dark:border-[#2C345E] text-[#252633] dark:text-[#D5D2E3] hover:border-[#6957A5]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <ThreeLensCard
              title="Structured Jyotish Reflection"
              lens={{
                observation: domainInsights[lifeTab].obs,
                traditional: domainInsights[lifeTab].trad,
                evidence: domainInsights[lifeTab].ev,
              }}
              citationIds={['BPHS-03-11', 'BPHS-46-02']}
              onOpenCitation={onOpenCitation}
            />
          </div>
        </>
      )}
    </div>
  );
}

export function NumerologyView({
  activeProfile,
  defaultRulePack,
  onOpenCitation,
}: {
  activeProfile: BirthProfileInput;
  defaultRulePack?: NumerologyRulePack;
  onOpenCitation: (cid: string) => void;
}) {
  const [fullName, setFullName] = useState(activeProfile.name);
  const [dob, setDob] = useState(activeProfile.dateOfBirth);
  const [rulePack, setRulePack] = useState<NumerologyRulePack>(defaultRulePack || 'pythagorean-v1');
  const [result, setResult] = useState<NumerologyCalculationResult | null>(null);

  const compute = async (n: string, d: string, rp: NumerologyRulePack) => {
    const res = await fetch('/api/v1/calculations/numerology', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: n, dateOfBirth: d, rulePack: rp }),
    });
    if (res.ok) setResult(await res.json());
  };

  useEffect(() => {
    if (defaultRulePack) setRulePack(defaultRulePack);
  }, [defaultRulePack]);

  useEffect(() => {
    setFullName(activeProfile.name);
    setDob(activeProfile.dateOfBirth);
    compute(activeProfile.name, activeProfile.dateOfBirth, rulePack);
  }, [activeProfile, rulePack]);

  return (
    <div className="space-y-6">
      <PagePurposeHeader
        eyebrow="My Numbers"
        title="Your Birth & Name Numbers"
        whatYouCanDo="Calculate your Life Path number, name numbers, and 3×3 Lo Shu birth-date grid, with clear meanings for each digit."
        nextStepHint="Review your numbers below, or switch between Pythagorean and Chaldean traditions to compare."
        readAloudText={
          result
            ? `Numerology summary for ${result.fullName}: Life Path number is ${result.coreNumbers.lifePath.value}, meaning ${result.coreNumbers.lifePath.archetype}. Expression number is ${result.coreNumbers.expression.value}.`
            : undefined
        }
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          compute(fullName, dob, rulePack);
        }}
        className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#C5A46D]/18 text-[#755A2A] dark:text-[#C5A46D] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
                Numerology & <GlossaryTerm term="Lo Shu Grid" lookup="lo_shu" /> Calculator
              </h2>
              <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
                Pythagorean maps A–Z sequentially (1–9); Chaldean assigns sound-based letter values (1–8).
              </p>
            </div>
          </div>
          <div className="inline-flex rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] overflow-hidden text-xs font-semibold">
            <button
              type="button"
              onClick={() => setRulePack('pythagorean-v1')}
              className={`min-h-[38px] px-3 py-1.5 cursor-pointer ${
                rulePack === 'pythagorean-v1' ? 'bg-[#171B35] dark:bg-[#6957A5] text-white' : ''
              }`}
            >
              Pythagorean
            </button>
            <button
              type="button"
              onClick={() => setRulePack('chaldean-v1')}
              className={`min-h-[38px] px-3 py-1.5 cursor-pointer ${
                rulePack === 'chaldean-v1' ? 'bg-[#171B35] dark:bg-[#6957A5] text-white' : ''
              }`}
            >
              Chaldean
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="text-xs font-semibold space-y-1">
            <span>Full Name (as spelled)</span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <label className="text-xs font-semibold space-y-1">
            <span>Date of Birth</span>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full h-10 rounded-xl bg-[#6957A5] text-white text-xs font-bold cursor-pointer hover:bg-[#574691]"
            >
              Calculate Core Numbers
            </button>
          </div>
        </div>
      </form>

      {result && (
        <>
          {/* Core Numbers Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: 'Life Path', data: result.coreNumbers.lifePath },
              { title: 'Expression / Destiny', data: result.coreNumbers.expression },
              { title: 'Soul Urge (Vowels)', data: result.coreNumbers.soulUrge },
              { title: 'Personality (Consonants)', data: result.coreNumbers.personality },
            ].map((item) => {
              const isMaster = [11, 22, 33].includes(item.data.value);
              return (
                <div
                  key={item.title}
                  className={`rounded-2xl border p-5 space-y-2 ${
                    isMaster
                      ? 'border-[#C5A46D] bg-[#C5A46D]/8 dark:bg-[#1D2240]'
                      : 'border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
                      {item.title}
                    </div>
                    {isMaster && <PolarityBadge tone="cosmic" label="Master" compact />}
                  </div>
                  <div className="font-display text-5xl font-bold text-[#171B35] dark:text-white tabular-nums leading-none">
                    {item.data.value}
                  </div>
                  <div className="text-xs font-semibold text-[#6957A5] dark:text-[#C5A46D]">
                    {item.data.archetype}
                  </div>
                  <div className="font-mono text-[11px] text-[#5A5C6E] dark:text-[#B8B5C8] break-words">
                    {item.data.steps}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Name Letter Matrix */}
            <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                  Letter-to-Digit Matrix ({result.rulePack})
                </h3>
                <button
                  type="button"
                  onClick={() => onOpenCitation('NUM-COMP-01')}
                  className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
                >
                  [NUM-COMP-01]
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.letterMatrix.map((l, idx) => (
                  <div
                    key={`${l.char}-${idx}`}
                    className={`w-10 py-2 rounded-lg border text-center ${
                      l.isVowel
                        ? 'border-[#6957A5] bg-[#6957A5]/10 dark:border-[#C5A46D] dark:bg-[#C5A46D]/15'
                        : 'border-[#DDD6C7] dark:border-[#2C345E]'
                    }`}
                  >
                    <div className="text-xs font-bold">{l.char}</div>
                    <div className="font-mono text-xs text-[#755A2A] dark:text-[#C5A46D]">{l.digit}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-4 text-[11px] text-[#5A5C6E] dark:text-[#B8B5C8]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#6957A5]/25 border border-[#6957A5]" />
                  Vowel (Soul Urge)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm border border-[#DDD6C7] dark:border-[#2C345E]" />
                  Consonant (Outer Expression)
                </span>
              </div>
              <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-3.5 text-xs space-y-1">
                <div>
                  <strong>Personal Year ({result.targetYear}):</strong> {result.coreNumbers.personalYear.value} —{' '}
                  {result.coreNumbers.personalYear.theme}
                </div>
                <div className="font-mono text-[#5A5C6E]">{result.coreNumbers.personalYear.steps}</div>
              </div>
            </div>

            {/* Lo Shu Grid */}
            <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                  3×3 Lo Shu Birth Square
                </h3>
                <div className="flex items-center gap-2 text-[10px] font-semibold">
                  <span className="text-emerald-700 dark:text-emerald-300">● Present</span>
                  <span className="text-[#6957A5] dark:text-[#C5A46D]">● Amplified</span>
                  <span className="text-rose-700 dark:text-rose-300">● Missing</span>
                </div>
              </div>
              <LoShuGridSvg result={result} />
              <div className="text-xs space-y-1.5 text-[#252633] dark:text-[#D9D6E6]">
                <div>
                  <strong>Active Planes:</strong> {result.loShuGrid.arrowsOfStrength.join(' · ') || 'None fully formed'}
                </div>
                {result.loShuGrid.reflectiveNotes.slice(0, 2).map((note) => (
                  <div key={note} className="text-[#5A5C6E] dark:text-[#B8B5C8]">
                    {note}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function CompatibilityView({
  profiles,
}: {
  profiles: BirthProfileInput[];
}) {
  const [personAId, setPersonAId] = useState(profiles[0]?.id || profiles[0]?.name || '');
  const [personBId, setPersonBId] = useState(profiles[1]?.id || profiles[0]?.id || '');
  const [result, setResult] = useState<CompatibilityResult | null>(null);

  const pA = profiles.find((p) => (p.id || p.name) === personAId) || profiles[0];
  const pB = profiles.find((p) => (p.id || p.name) === personBId) || profiles[1] || profiles[0];

  useEffect(() => {
    if (!pA || !pB) return;
    fetch('/api/v1/calculations/compatibility', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ personA: pA, personB: pB }),
    })
      .then((r) => r.json())
      .then(setResult);
  }, [personAId, personBId, profiles]);

  const gunaTone = result
    ? result.ashtakootaTotal >= 24
      ? 'positive'
      : result.ashtakootaTotal >= 18
        ? 'caution'
        : 'negative'
    : 'neutral';

  const numTone = result
    ? result.numerologyHarmony.harmonyScore >= 75
      ? 'positive'
      : result.numerologyHarmony.harmonyScore >= 50
        ? 'caution'
        : 'negative'
    : 'neutral';

  return (
    <div className="space-y-6">
      <PagePurposeHeader
        eyebrow="Relationships"
        title="Relationship & Partner Comparison"
        whatYouCanDo="Compare two saved birth profiles across traditional 8-point compatibility, Life Path numbers, and communication themes — framed as gentle reflection, never a strict pass/fail verdict."
        nextStepHint="Pick Person A and Person B below to view the comparison."
      />
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#6957A5]/12 dark:bg-[#C5A46D]/16 text-[#6957A5] dark:text-[#C5A46D] flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
            <GlossaryTerm term="8-Point Match" lookup="ashtakoota" /> & Number Harmony
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CosmicSelect
            label="Profile A"
            value={personAId}
            onChange={setPersonAId}
            options={profiles.map((p) => ({
              value: p.id || p.name,
              label: `${p.name} (${p.dateOfBirth})`,
              description: `${p.city} · ${p.profileType || 'personal'}`,
              icon: <User className="w-3.5 h-3.5" />,
              tone: 'cosmic',
            }))}
          />
          <CosmicSelect
            label="Profile B"
            value={personBId}
            onChange={setPersonBId}
            options={profiles.map((p) => ({
              value: p.id || p.name,
              label: `${p.name} (${p.dateOfBirth})`,
              description: `${p.city} · ${p.profileType || 'personal'}`,
              icon: <User className="w-3.5 h-3.5" />,
              tone: 'analytical',
            }))}
          />
        </div>
      </div>

      {result && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className={`rounded-2xl border p-5 space-y-2.5 ${TONE_CLASSES[gunaTone].border} bg-white dark:bg-[#1D2240]`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
                  Ashtakoota Guna Milan
                </span>
                <PolarityBadge
                  tone={gunaTone}
                  label={
                    gunaTone === 'positive'
                      ? 'High Harmony'
                      : gunaTone === 'caution'
                        ? 'Workable Balance'
                        : 'Sensitive Match'
                  }
                  compact
                />
              </div>
              <div className="font-display text-4xl font-bold text-[#171B35] dark:text-white tabular-nums">
                {result.ashtakootaTotal} / {result.ashtakootaMax}
              </div>
              <div className="h-2 rounded-full bg-[#EEE8DC] dark:bg-[#222A4A] overflow-hidden">
                <div
                  className={`h-full ${TONE_CLASSES[gunaTone].bar}`}
                  style={{ width: `${Math.min(100, (result.ashtakootaTotal / result.ashtakootaMax) * 100)}%` }}
                />
              </div>
              <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">{result.mangalSummary}</p>
            </div>

            <div className={`rounded-2xl border p-5 space-y-2.5 ${TONE_CLASSES[numTone].border} bg-white dark:bg-[#1D2240]`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D]">
                  Numerology Resonance
                </span>
                <PolarityBadge
                  tone={numTone}
                  label={
                    numTone === 'positive'
                      ? 'Aligned'
                      : numTone === 'caution'
                        ? 'Complementary'
                        : 'Contrasting'
                  }
                  compact
                />
              </div>
              <div className="font-display text-4xl font-bold text-[#171B35] dark:text-white tabular-nums">
                {result.numerologyHarmony.harmonyScore}%
              </div>
              <div className="h-2 rounded-full bg-[#EEE8DC] dark:bg-[#222A4A] overflow-hidden">
                <div
                  className={`h-full ${TONE_CLASSES[numTone].bar}`}
                  style={{ width: `${result.numerologyHarmony.harmonyScore}%` }}
                />
              </div>
              <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">{result.numerologyHarmony.summary}</p>
            </div>

            <div className="rounded-2xl border border-emerald-500/35 bg-white dark:bg-[#1D2240] p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Empirical Evidence Lens
                </span>
                <PolarityBadge tone="analytical" label="Behavioral Science" compact />
              </div>
              <p className="text-xs text-[#252633] dark:text-[#E2DFEC] mt-2 leading-relaxed">
                {result.behavioralComplementarity}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 overflow-x-auto">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white mb-3">
              8-Koota Breakdown
            </h3>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#DDD6C7] dark:border-[#2C345E] text-[#5A5C6E] dark:text-[#9E9AB6]">
                  <th className="py-2 pr-3">Koota</th>
                  <th className="py-2 pr-3">{result.personA.profile.name}</th>
                  <th className="py-2 pr-3">{result.personB.profile.name}</th>
                  <th className="py-2 pr-3">Alignment</th>
                  <th className="py-2">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE8DC] dark:divide-[#262E54]">
                {result.kootas.map((k) => {
                  const ratio = k.maxPoints > 0 ? k.scoredPoints / k.maxPoints : 0;
                  const rowTone = ratio >= 0.7 ? 'positive' : ratio >= 0.4 ? 'caution' : 'negative';
                  return (
                    <tr key={k.name} className="h-10">
                      <td className="py-2 pr-3 font-semibold text-[#171B35] dark:text-white">{k.name}</td>
                      <td className="py-2 pr-3">{k.personAValue}</td>
                      <td className="py-2 pr-3">{k.personBValue}</td>
                      <td className="py-2 pr-3">
                        <div className="flex items-center gap-2">
                          <PolarityBadge
                            tone={rowTone}
                            label={`${k.scoredPoints} / ${k.maxPoints}`}
                            compact
                          />
                        </div>
                      </td>
                      <td className="py-2 text-[#5A5C6E] dark:text-[#B8B5C8]">{k.note}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
