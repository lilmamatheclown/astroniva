import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  Moon,
  Sparkles,
  Sun,
  Sunrise,
  XCircle,
} from 'lucide-react';
import {
  GlossaryTerm,
  PagePurposeHeader,
} from '../components/AccessiblePrimitives';
import { CosmicSelect } from '../components/CosmicSelect';
import { CosmicSlider } from '../components/CosmicSlider';
import { LalKitabChartSvg, VastuMandalaSvg } from '../components/ObservatoryVisualizers';
import { ElementGlyph, PolarityBadge, TONE_CLASSES } from '../components/SemanticIndicators';
import { ThreeLensCard } from '../components/ThreeLensCard';
import type {
  AstrologyCalculationResult,
  BirthProfileInput,
  CompassDirection,
  PanchangResult,
  VastuAssessmentResult,
  VastuRoomPlacement,
} from '../types/cosmic';

const DIRECTIONS: CompassDirection[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'Center'];

function bearingToDirection(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function VastuView({ onOpenCitation }: { onOpenCitation: (cid: string) => void }) {
  const [propertyType, setPropertyType] = useState<'Residential' | 'Commercial' | 'Workspace'>('Residential');
  const [entrance, setEntrance] = useState<CompassDirection>('NE');
  const [bearing, setBearing] = useState(45);
  const [placements, setPlacements] = useState<VastuRoomPlacement[]>([
    { room: 'Study / Library', direction: 'NE' },
    { room: 'Kitchen', direction: 'SE' },
    { room: 'Master Bedroom', direction: 'SW' },
    { room: 'Home Office', direction: 'N' },
    { room: 'Guest Room', direction: 'NW' },
  ]);
  const [selectedZone, setSelectedZone] = useState<CompassDirection>('NE');
  const [result, setResult] = useState<VastuAssessmentResult | null>(null);

  const evaluate = async (
    pt: typeof propertyType,
    ent: CompassDirection,
    br: number,
    pls: VastuRoomPlacement[]
  ) => {
    const res = await fetch('/api/v1/calculations/vastu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        propertyType: pt,
        entranceDirection: ent,
        bearingDegrees: br,
        placements: pls,
      }),
    });
    if (res.ok) setResult(await res.json());
  };

  useEffect(() => {
    evaluate(propertyType, entrance, bearing, placements);
  }, [propertyType, entrance, bearing, placements]);

  const activeZone = result?.zoneEvaluations.find((z) => z.direction === selectedZone);
  const harmonyTone = result
    ? result.overallHarmonyScore >= 75
      ? 'positive'
      : result.overallHarmonyScore >= 55
        ? 'caution'
        : 'negative'
    : 'cosmic';

  return (
    <div className="space-y-6">
      <PagePurposeHeader
        eyebrow="Home & Workspace"
        title="Make Your Home & Desk Feel Calmer (Vastu)"
        whatYouCanDo="Check how rooms and sunlight align with compass directions — focusing on tidy, zero-renovation improvements you can make today."
        nextStepHint="Pick where your rooms sit or tap any zone in the 8-direction circle to see practical tips."
        readAloudText={
          result
            ? `Your current Vastu layout alignment is ${result.overallHarmonyScore} percent. Remember these are gentle no-renovation ideas focused on morning light, airflow, and clutter-free space.`
            : undefined
        }
      />

      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
                Home Compass & Room Placement
              </h2>
              <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
                Key focus areas: keep the <GlossaryTerm term="Home Center (Brahmasthan)" lookup="brahmasthan" /> open and the <GlossaryTerm term="North-East (Ishanya)" lookup="ishanya" /> tidy.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenCitation('MAYA-07-04')}
            className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
          >
            [MAYA-07-04]
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
          <CosmicSelect
            label="Property Type"
            value={propertyType}
            onChange={(val) => setPropertyType(val as typeof propertyType)}
            options={[
              { value: 'Residential', label: 'Residential', description: 'Home & dwelling orientation', icon: <Building2 className="w-3.5 h-3.5" /> },
              { value: 'Workspace', label: 'Workspace / Studio', description: 'Study, desk & daylight focus', icon: <Building2 className="w-3.5 h-3.5" /> },
              { value: 'Commercial', label: 'Commercial', description: 'Retail & client hospitality flow', icon: <Building2 className="w-3.5 h-3.5" /> },
            ]}
          />
          <CosmicSelect
            label="Primary Entrance Facing"
            value={entrance}
            onChange={(val) => setEntrance(val as CompassDirection)}
            options={DIRECTIONS.filter((d) => d !== 'Center').map((d) => ({
              value: d,
              label: `${d} Sector`,
              description:
                d === 'NE' || d === 'N' || d === 'E'
                  ? 'Morning daylight / auspicious entry'
                  : d === 'SW'
                    ? 'Heavy structural / grounding quadrant'
                    : 'Balanced directional sector',
              tone: d === 'NE' || d === 'N' || d === 'E' ? 'positive' : d === 'SW' ? 'caution' : 'neutral',
              icon: <Compass className="w-3.5 h-3.5" />,
            }))}
          />
          <CosmicSlider
            label="Compass Bearing"
            value={bearing}
            min={0}
            max={359}
            step={1}
            onChange={setBearing}
            tone={harmonyTone}
            formatValue={(v) => `${v}° · ${bearingToDirection(v)}`}
            ticks={['0° N', '90° E', '180° S', '270° W', '359°']}
          />
        </div>

        {/* Room Placement Editors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-[#EEE8DC] dark:border-[#262E54]">
          {placements.map((pl, idx) => (
            <CosmicSelect
              key={pl.room}
              label={pl.room}
              size="sm"
              value={pl.direction}
              onChange={(val) => {
                const next = [...placements];
                next[idx] = { ...pl, direction: val as CompassDirection };
                setPlacements(next);
              }}
              options={DIRECTIONS.map((d) => ({
                value: d,
                label: d,
                icon: <Compass className="w-3 h-3" />,
              }))}
            />
          ))}
        </div>
      </div>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                Interactive 8-Zone Mandala
              </h3>
              <PolarityBadge
                tone={harmonyTone}
                label={`Alignment ${result.overallHarmonyScore}%`}
              />
            </div>
            <VastuMandalaSvg
              assessment={result}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
            />
            <div className="flex items-center justify-center gap-4 text-[11px] text-[#5A5C6E] dark:text-[#B8B5C8]">
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Aligned
              </span>
              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" /> Moderate
              </span>
              <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300 font-semibold">
                <XCircle className="w-3.5 h-3.5" /> Needs Adjustment
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            {activeZone && (
              <ThreeLensCard
                title={`Zone ${activeZone.direction} · ${activeZone.deityOrRegent}`}
                lens={{
                  observation: `Assigned rooms: ${activeZone.assignedRooms.join(', ') || 'Open space'} · Status: ${activeZone.status}`,
                  traditional: `${activeZone.traditionalRule} Non-structural adjustment: ${activeZone.nonStructuralRemedy}`,
                  evidence: activeZone.environmentalNote,
                }}
                citationIds={['MAYA-07-04', 'MAYA-09-18']}
                onOpenCitation={onOpenCitation}
              />
            )}

            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <h4 className="font-display text-lg font-bold text-[#171B35] dark:text-white">
                Pancha Tattva (5-Element) Balance
              </h4>
              {result.elementBalance.map((el) => {
                const elTone = el.status === 'Balanced' ? 'positive' : el.status === 'Excess' ? 'caution' : 'negative';
                return (
                  <div key={el.element} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#171B35] dark:text-white">
                        <ElementGlyph element={el.english} className="w-3.5 h-3.5" />
                        <span>
                          {el.element} ({el.english})
                        </span>
                      </span>
                      <div className="flex items-center gap-2">
                        <PolarityBadge tone={elTone} label={el.status} compact />
                        <span className="font-mono-tabular font-bold w-9 text-right">{el.percentage}%</span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-[#EEE8DC] dark:bg-[#222A4A] overflow-hidden">
                      <div
                        className={`h-full ${TONE_CLASSES[elTone].bar}`}
                        style={{ width: `${el.percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function PanchangView({ onOpenCitation }: { onOpenCitation: (cid: string) => void }) {
  const [date, setDate] = useState('2026-12-07');
  const [city, setCity] = useState('Varanasi, India');
  const [purpose, setPurpose] = useState('Study & Initiation');
  const [result, setResult] = useState<PanchangResult | null>(null);

  useEffect(() => {
    const coords: Record<string, [number, number, number]> = {
      'Varanasi, India': [25.3176, 82.9739, 5.5],
      'New Delhi, India': [28.6139, 77.209, 5.5],
      'Mumbai, India': [19.076, 72.8777, 5.5],
      'London, UK': [51.5072, -0.1276, 0],
      'New York, USA': [40.7128, -74.006, -5],
    };
    const [latitude, longitude, timezoneOffsetHours] = coords[city] || coords['Varanasi, India'];
    fetch('/api/v1/calculations/panchang', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, city, latitude, longitude, timezoneOffsetHours }),
    })
      .then((r) => r.json())
      .then(setResult);
  }, [date, city]);

  return (
    <div className="space-y-6">
      <PagePurposeHeader
        eyebrow="Time & Planning"
        title="Today’s Time Guide & Upcoming Dates"
        whatYouCanDo="See today’s sunrise/sunset, good windows for starting work (green), quiet pause hours like Rahu Kaal (red), and scan the next 10 days."
        nextStepHint="Pick a date or city below to check good hours and pause times."
        readAloudText={
          result
            ? `Today's guide for ${result.city} on ${date}: Sunrise is ${result.sunrise}, sunset is ${result.sunset}. Good midday window is ${result.auspiciousWindows[1]?.start} to ${result.auspiciousWindows[1]?.end}.`
            : undefined
        }
      />

      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 flex flex-wrap items-end justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 min-w-[260px]">
          <label className="text-xs font-semibold space-y-1">
            <span>Date</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <CosmicSelect
            label="Observatory Location"
            value={city}
            onChange={setCity}
            options={[
              { value: 'Varanasi, India', label: 'Varanasi, India', description: 'UTC+5:30 · Classical Kashi meridian', icon: <MapPin className="w-3.5 h-3.5" /> },
              { value: 'New Delhi, India', label: 'New Delhi, India', description: 'UTC+5:30 · 28.61°N 77.21°E', icon: <MapPin className="w-3.5 h-3.5" /> },
              { value: 'Mumbai, India', label: 'Mumbai, India', description: 'UTC+5:30 · 19.08°N 72.88°E', icon: <MapPin className="w-3.5 h-3.5" /> },
              { value: 'London, UK', label: 'London, UK', description: 'UTC+0:00 · 51.51°N 0.13°W', icon: <MapPin className="w-3.5 h-3.5" /> },
              { value: 'New York, USA', label: 'New York, USA', description: 'UTC-5:00 · 40.71°N 74.01°W', icon: <MapPin className="w-3.5 h-3.5" /> },
            ]}
          />
          <CosmicSelect
            label="Muhurat Filter"
            value={purpose}
            onChange={setPurpose}
            options={[
              { value: 'Study & Initiation', label: 'Study & Initiation', description: 'Vidyarambha & research launches', icon: <Sparkles className="w-3.5 h-3.5" />, tone: 'cosmic' },
              { value: 'Business Launch', label: 'Business Launch', description: 'Ventures & formal agreements', icon: <Sparkles className="w-3.5 h-3.5" />, tone: 'positive' },
              { value: 'Griha Pravesh', label: 'Griha Pravesh', description: 'Home & spatial transitions', icon: <Sparkles className="w-3.5 h-3.5" />, tone: 'analytical' },
              { value: 'Travel', label: 'Travel', description: 'Journeys & directional departure', icon: <Compass className="w-3.5 h-3.5" />, tone: 'caution' },
            ]}
          />
        </div>

        <button
          type="button"
          onClick={() => onOpenCitation('MUH-01-09')}
          className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer shrink-0"
        >
          [MUH-01-09] Muhurta Chintamani
        </button>
      </div>

      {result && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { k: 'Vara (Weekday)', v: `${result.vara.name} (${result.vara.sanskrit})`, icon: Sun },
              { k: 'Tithi', v: `${result.tithi.paksha} ${result.tithi.name}`, icon: Moon },
              { k: 'Nakshatra', v: `${result.nakshatra.name} · P${result.nakshatra.pada}`, icon: Sparkles },
              { k: 'Yoga', v: result.yoga.name, icon: Compass },
              { k: 'Karana', v: result.karana.name, icon: Calendar },
              { k: 'Sunrise / Sunset', v: `${result.sunrise} / ${result.sunset}`, icon: Sunrise },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.k}
                  className="rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-4"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.k}</span>
                  </div>
                  <div className="text-sm font-bold text-[#171B35] dark:text-white mt-1.5">{item.v}</div>
                </div>
              );
            })}
          </div>

          {/* Dedicated Auspicious (Green) vs Cautionary (Red) Windows */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-emerald-500/35 bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Auspicious Muhurta Windows</span>
                </h3>
                <PolarityBadge tone="positive" label="Favorable" compact />
              </div>
              <div className="space-y-2 text-xs">
                {result.auspiciousWindows.map((w) => (
                  <div
                    key={w.name + w.start}
                    className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 dark:bg-emerald-500/12 p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-[#171B35] dark:text-white">{w.name}</div>
                      <div className="text-[#5A5C6E] dark:text-[#C5C2D4]">{w.purpose}</div>
                    </div>
                    <div className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                      {w.start}–{w.end}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-rose-500/35 bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-rose-800 dark:text-rose-300 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  <span>
                    Pause / Routine Hours (<GlossaryTerm term="Rahu Kaal" lookup="rahu_kaal" />)
                  </span>
                </h3>
                <PolarityBadge tone="negative" label="Quiet Routine Time" compact />
              </div>
              <div className="space-y-2 text-xs">
                {result.cautionaryWindows.map((w) => (
                  <div
                    key={w.name + w.start}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/8 dark:bg-rose-500/12 p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-[#171B35] dark:text-white">{w.name}</div>
                      <div className="text-[#5A5C6E] dark:text-[#C5C2D4]">{w.note}</div>
                    </div>
                    <div className="font-mono-tabular font-bold text-rose-700 dark:text-rose-300 shrink-0">
                      {w.start}–{w.end}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#6957A5] dark:text-[#C5A46D]" />
                  <span>Daytime Choghadiya Windows</span>
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {result.choghadiyaDay.map((slot) => {
                  const isGood = ['Amrit', 'Shubh', 'Labh'].includes(slot.quality);
                  const isBad = ['Rog', 'Kaal', 'Udveg'].includes(slot.quality);
                  const slotTone = isGood ? 'positive' : isBad ? 'negative' : 'caution';
                  const slotLabel = isGood ? 'Auspicious' : isBad ? 'Caution' : 'Dynamic';
                  return (
                    <div
                      key={slot.slot}
                      className={`rounded-xl border p-3 flex items-center justify-between gap-2 ${TONE_CLASSES[slotTone].border} ${TONE_CLASSES[slotTone].surface}`}
                    >
                      <div>
                        <div className="font-bold text-[#171B35] dark:text-white">{slot.name}</div>
                        <div className="font-mono-tabular text-[#5A5C6E] dark:text-[#B8B5C8]">
                          {slot.start}–{slot.end}
                        </div>
                      </div>
                      <PolarityBadge tone={slotTone} label={slotLabel} compact />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                10-Day Muhurat Finder ({purpose})
              </h3>
              <div className="space-y-2">
                {result.muhuratRecommendations
                  .filter((m) => m.suitableFor.some((s) => s.includes(purpose.split(' ')[0])) || m.score >= 70)
                  .slice(0, 5)
                  .map((m) => {
                    const mTone = m.score >= 80 ? 'positive' : m.score >= 65 ? 'caution' : 'negative';
                    return (
                      <div
                        key={m.date}
                        className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-mono-tabular font-bold text-[#171B35] dark:text-white">{m.date}</span>{' '}
                          · {m.tithi} · {m.nakshatra}
                        </div>
                        <PolarityBadge tone={mTone} label={`Score ${m.score}`} compact />
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function LalKitabView({
  activeProfile,
  onOpenCitation,
}: {
  activeProfile: BirthProfileInput;
  onOpenCitation: (cid: string) => void;
}) {
  const [chart, setChart] = useState<AstrologyCalculationResult | null>(null);

  useEffect(() => {
    fetch('/api/v1/calculations/astrology', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(activeProfile),
    })
      .then((r) => r.json())
      .then(setChart);
  }, [activeProfile]);

  return (
    <div className="space-y-6">
      <PagePurposeHeader
        eyebrow="Everyday Habits"
        title="Simple Everyday Habits (Lal Kitab)"
        whatYouCanDo="Explore the Lal Kitab perspective, which focuses on kind, zero-cost daily habits rather than scary predictions or expensive rituals."
        nextStepHint="Read the reflection card beside the chart to learn about Pakka Ghar and practical Upaya."
      />
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
            <GlossaryTerm term="Pakka Ghar" lookup="pakka_ghar" /> & Kind <GlossaryTerm term="Upaya" lookup="upaya" />
          </h2>
          <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
            Houses follow fixed Aries order (House 1 = Aries), contrasting transparently with your rotated Birth Chart.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenCitation('LK-1952-01')}
          className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
        >
          [LK-1952-01]
        </button>
      </div>

      {chart && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white mb-3">
              Fixed Kalapurusha Chart
            </h3>
            <LalKitabChartSvg chart={chart} />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <ThreeLensCard
              title="Pakka Ghar & Karmic Conduct Frame"
              lens={{
                observation: `In ${activeProfile.name}'s natal coordinates, Sun sits in Fixed House ${chart.planets[0].signIndex + 1} (${chart.planets[0].signName}) and Saturn in Fixed House ${chart.planets[6].signIndex + 1}.`,
                traditional:
                  'Lal Kitab evaluates each planet relative to its traditional Pakka Ghar (e.g., Sun H1, Jupiter H2/H5/H9/H12, Saturn H8) and prescribes humble, zero-cost ethical Upaya.',
                evidence:
                  'Methodological divergence from Parashari Lagna charts is documented transparently; prosocial generosity and truthfulness foster measurable psychological well-being.',
              }}
              citationIds={['LK-1952-01', 'LK-1952-08']}
              onOpenCitation={onOpenCitation}
            />
          </div>
        </div>
      )}
    </div>
  );
}
