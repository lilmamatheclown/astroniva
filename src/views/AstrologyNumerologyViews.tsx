import React, { useEffect, useState } from 'react';
import { KundaliChartSvg, LoShuGridSvg } from '../components/ObservatoryVisualizers';
import { ThreeLensCard } from '../components/ThreeLensCard';
import type {
  AstrologyCalculationResult,
  AyanamsaSystem,
  BirthProfileInput,
  BirthTimeAccuracy,
  ChartStyle,
  CompatibilityResult,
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
  onSaveProfile,
  onOpenCitation,
}: {
  activeProfile: BirthProfileInput;
  defaultAyanamsa?: AyanamsaSystem;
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

  return (
    <div className="space-y-6">
      {/* Birth Data & Ayanamsa Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          computeChart(form);
        }}
        className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
            Sidereal Kundali Workbench
          </h2>
          {result && (
            <span className="font-mono text-xs text-[#5A5C6E] dark:text-[#C5A46D]">
              {result.engineVersion} · Hash {result.calculationHash} · JD {result.julianDay}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <label className="block text-xs font-semibold space-y-1">
            <span>Name</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <label className="block text-xs font-semibold space-y-1">
            <span>Birth Date</span>
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <label className="block text-xs font-semibold space-y-1">
            <span>Birth Time</span>
            <input
              type="time"
              value={form.timeOfBirth}
              onChange={(e) => setForm({ ...form, timeOfBirth: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <label className="block text-xs font-semibold space-y-1">
            <span>Time Accuracy</span>
            <select
              value={form.timeAccuracy}
              onChange={(e) => setForm({ ...form, timeAccuracy: e.target.value as BirthTimeAccuracy })}
              className="w-full h-10 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              <option value="exact">Exact</option>
              <option value="approximate">Approximate</option>
              <option value="unknown">Unknown</option>
            </select>
          </label>
          <label className="block text-xs font-semibold space-y-1">
            <span>City Preset</span>
            <select
              value={form.city}
              onChange={(e) => {
                const found = CITY_PRESETS.find((c) => c.city === e.target.value);
                if (found) setForm({ ...form, ...found });
              }}
              className="w-full h-10 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              {CITY_PRESETS.map((c) => (
                <option key={c.city} value={c.city}>
                  {c.city}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-semibold space-y-1">
            <span>Ayanamsa</span>
            <select
              value={form.ayanamsa || 'lahiri'}
              onChange={(e) => setForm({ ...form, ayanamsa: e.target.value as AyanamsaSystem })}
              className="w-full h-10 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              <option value="lahiri">Lahiri (Chitrapaksha)</option>
              <option value="kp">KP (Krishnamurti)</option>
              <option value="raman">B.V. Raman</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="h-10 px-5 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-xs font-bold cursor-pointer"
          >
            {loading ? 'Calculating...' : 'Recalculate Sidereal Chart'}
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
          <div className="rounded-xl bg-[#EEE8DC]/80 dark:bg-[#222A4A] border border-[#DDD6C7] dark:border-[#313B6B] px-4 py-3 text-xs text-[#252633] dark:text-[#E2DFEC]">
            <strong>Time Sensitivity:</strong> {result.timeSensitivityNotice} · Ayanamsa: {result.ayanamsaDegrees}° ({result.ayanamsaSystem.toUpperCase()})
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Interactive North / South Kundali Chart */}
            <div className="lg:col-span-5 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                  Lagna Kundali
                </h3>
                <div className="inline-flex rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] overflow-hidden text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setChartStyle('north')}
                    className={`px-3 py-1.5 cursor-pointer ${
                      chartStyle === 'north' ? 'bg-[#171B35] text-white' : 'bg-transparent'
                    }`}
                  >
                    North Indian
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartStyle('south')}
                    className={`px-3 py-1.5 cursor-pointer ${
                      chartStyle === 'south' ? 'bg-[#171B35] text-white' : 'bg-transparent'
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
                    <th className="py-2 pr-3">Planet</th>
                    <th className="py-2 pr-3">Rashi (Sign)</th>
                    <th className="py-2 pr-3">Degree</th>
                    <th className="py-2 pr-3">Nakshatra</th>
                    <th className="py-2 pr-3">House</th>
                    <th className="py-2">Dignity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEE8DC] dark:divide-[#262E54]">
                  {result.planets.map((p) => (
                    <tr key={p.id} className="h-9">
                      <td className="py-2 pr-3 font-semibold text-[#171B35] dark:text-white">
                        {p.name} {p.retrograde && !['rahu', 'ketu'].includes(p.id) ? '(R)' : ''}
                      </td>
                      <td className="py-2 pr-3">{p.signName}</td>
                      <td className="py-2 pr-3 font-mono-tabular">{p.degreeFormatted}</td>
                      <td className="py-2 pr-3">
                        {p.nakshatraName} · P{p.pada}
                      </td>
                      <td className="py-2 pr-3 font-mono-tabular">H{p.house}</td>
                      <td className="py-2">{p.dignity}</td>
                    </tr>
                  ))}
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
                    className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between text-xs ${
                      d.isCurrent
                        ? 'border-[#6957A5] bg-[#6957A5]/10 dark:bg-[#C5A46D]/15 dark:border-[#C5A46D]'
                        : 'border-[#EEE8DC] dark:border-[#262E54]'
                    }`}
                  >
                    <div>
                      <span className="font-bold text-[#171B35] dark:text-white">{d.planet}</span>{' '}
                      <span className="font-devanagari text-[#5A5C6E] dark:text-[#B8B5C8]">({d.sanskrit})</span>
                      {d.isCurrent && (
                        <span className="ml-2 text-[11px] font-bold text-[#6957A5] dark:text-[#C5A46D]">
                          Active Period
                        </span>
                      )}
                    </div>
                    <div className="font-mono-tabular text-[#5A5C6E] dark:text-[#D5D2E3]">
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
                    className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#171B35] dark:text-white">{y.name}</span>
                      <span
                        className={`font-semibold ${
                          y.present ? 'text-[#0F766E] dark:text-[#34D399]' : 'text-[#5A5C6E]'
                        }`}
                      >
                        {y.present ? 'Present' : 'Inactive'}
                      </span>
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
                  className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                    lifeTab === t.id
                      ? 'bg-[#171B35] dark:bg-[#6957A5] text-white'
                      : 'bg-[#EEE8DC] dark:bg-[#222A4A] text-[#252633] dark:text-[#D5D2E3]'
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
      <form
        onSubmit={(e) => {
          e.preventDefault();
          compute(fullName, dob, rulePack);
        }}
        className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
            Numerology & Lo Shu Grid Calculator
          </h2>
          <div className="inline-flex rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] overflow-hidden text-xs font-semibold">
            <button
              type="button"
              onClick={() => setRulePack('pythagorean-v1')}
              className={`px-3 py-1.5 cursor-pointer ${
                rulePack === 'pythagorean-v1' ? 'bg-[#171B35] text-white' : ''
              }`}
            >
              Pythagorean v1
            </button>
            <button
              type="button"
              onClick={() => setRulePack('chaldean-v1')}
              className={`px-3 py-1.5 cursor-pointer ${
                rulePack === 'chaldean-v1' ? 'bg-[#171B35] text-white' : ''
              }`}
            >
              Chaldean v1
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
              className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <label className="text-xs font-semibold space-y-1">
            <span>Date of Birth</span>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full h-10 rounded-xl bg-[#6957A5] text-white text-xs font-bold cursor-pointer"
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
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-2"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
                  {item.title}
                </div>
                <div className="font-sans text-4xl font-bold text-[#171B35] dark:text-white tabular-nums">
                  {item.data.value}
                </div>
                <div className="text-xs font-semibold text-[#6957A5] dark:text-[#C5A46D]">
                  {item.data.archetype}
                </div>
                <div className="font-mono text-[11px] text-[#5A5C6E] dark:text-[#B8B5C8] break-words">
                  {item.data.steps}
                </div>
              </div>
            ))}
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
                        ? 'border-[#6957A5] bg-[#6957A5]/10 dark:border-[#C5A46D]'
                        : 'border-[#DDD6C7] dark:border-[#2C345E]'
                    }`}
                  >
                    <div className="text-xs font-bold">{l.char}</div>
                    <div className="font-mono text-xs text-[#755A2A] dark:text-[#C5A46D]">{l.digit}</div>
                  </div>
                ))}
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
              <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                3×3 Lo Shu Birth Square
              </h3>
              <LoShuGridSvg result={result} />
              <div className="text-xs space-y-1.5 text-[#252633] dark:text-[#D9D6E6]">
                <div>
                  <strong>Active Planes:</strong> {result.loShuGrid.arrowsOfStrength.join(' · ')}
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

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="text-xs font-semibold space-y-1">
          <span>Profile A</span>
          <select
            value={personAId}
            onChange={(e) => setPersonAId(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
          >
            {profiles.map((p) => (
              <option key={p.id || p.name} value={p.id || p.name}>
                {p.name} ({p.dateOfBirth})
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold space-y-1">
          <span>Profile B</span>
          <select
            value={personBId}
            onChange={(e) => setPersonBId(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
          >
            {profiles.map((p) => (
              <option key={p.id || p.name} value={p.id || p.name}>
                {p.name} ({p.dateOfBirth})
              </option>
            ))}
          </select>
        </label>
      </div>

      {result && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
                Ashtakoota Guna Milan
              </div>
              <div className="font-sans text-4xl font-bold text-[#171B35] dark:text-white mt-2 tabular-nums">
                {result.ashtakootaTotal} / {result.ashtakootaMax}
              </div>
              <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] mt-2">{result.mangalSummary}</p>
            </div>
            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D]">
                Numerology Resonance
              </div>
              <div className="font-sans text-4xl font-bold text-[#171B35] dark:text-white mt-2 tabular-nums">
                {result.numerologyHarmony.harmonyScore}%
              </div>
              <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] mt-2">{result.numerologyHarmony.summary}</p>
            </div>
            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#34D399]">
                Empirical Evidence Lens
              </div>
              <p className="text-xs text-[#252633] dark:text-[#E2DFEC] mt-3 leading-relaxed">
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
                <tr className="border-b border-[#DDD6C7] dark:border-[#2C345E] text-[#5A5C6E]">
                  <th className="py-2 pr-3">Koota</th>
                  <th className="py-2 pr-3">{result.personA.profile.name}</th>
                  <th className="py-2 pr-3">{result.personB.profile.name}</th>
                  <th className="py-2 pr-3">Score</th>
                  <th className="py-2">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE8DC] dark:divide-[#262E54]">
                {result.kootas.map((k) => (
                  <tr key={k.name} className="h-9">
                    <td className="py-2 pr-3 font-semibold">{k.name}</td>
                    <td className="py-2 pr-3">{k.personAValue}</td>
                    <td className="py-2 pr-3">{k.personBValue}</td>
                    <td className="py-2 pr-3 font-mono-tabular font-bold">
                      {k.scoredPoints} / {k.maxPoints}
                    </td>
                    <td className="py-2 text-[#5A5C6E] dark:text-[#B8B5C8]">{k.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
