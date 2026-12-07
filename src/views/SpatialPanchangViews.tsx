import React, { useEffect, useState } from 'react';
import { LalKitabChartSvg, VastuMandalaSvg } from '../components/ObservatoryVisualizers';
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

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
            Vastu Purusha Mandala & Non-Structural Auditor
          </h2>
          <button
            type="button"
            onClick={() => onOpenCitation('MAYA-07-04')}
            className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
          >
            [MAYA-07-04]
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="text-xs font-semibold space-y-1">
            <span>Property Type</span>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value as typeof propertyType)}
              className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              <option value="Residential">Residential</option>
              <option value="Workspace">Workspace / Studio</option>
              <option value="Commercial">Commercial</option>
            </select>
          </label>
          <label className="text-xs font-semibold space-y-1">
            <span>Primary Entrance Facing</span>
            <select
              value={entrance}
              onChange={(e) => setEntrance(e.target.value as CompassDirection)}
              className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              {DIRECTIONS.filter((d) => d !== 'Center').map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold space-y-1">
            <span>Compass Bearing ({bearing}°)</span>
            <input
              type="range"
              min={0}
              max={359}
              value={bearing}
              onChange={(e) => setBearing(Number(e.target.value))}
              className="w-full mt-2"
            />
          </label>
        </div>

        {/* Room Placement Editors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2">
          {placements.map((pl, idx) => (
            <label key={pl.room} className="text-xs space-y-1">
              <span className="font-semibold text-[#5A5C6E] dark:text-[#C5C2D4]">{pl.room}</span>
              <select
                value={pl.direction}
                onChange={(e) => {
                  const next = [...placements];
                  next[idx] = { ...pl, direction: e.target.value as CompassDirection };
                  setPlacements(next);
                }}
                className="w-full h-9 px-2 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              >
                {DIRECTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </div>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                Interactive 8-Zone Mandala
              </h3>
              <span className="font-mono-tabular text-sm font-bold text-[#0F766E] dark:text-[#34D399]">
                Alignment {result.overallHarmonyScore}%
              </span>
            </div>
            <VastuMandalaSvg
              assessment={result}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
            />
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
              {result.elementBalance.map((el) => (
                <div key={el.element} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold">
                      {el.element} ({el.english})
                    </span>
                    <span className="font-mono-tabular">{el.percentage}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EEE8DC] dark:bg-[#222A4A] overflow-hidden">
                    <div
                      className="h-full bg-[#0F766E] dark:bg-[#C5A46D]"
                      style={{ width: `${el.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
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
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          <label className="text-xs font-semibold space-y-1">
            <span>Date</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <label className="text-xs font-semibold space-y-1">
            <span>Observatory Location</span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              <option value="Varanasi, India">Varanasi, India</option>
              <option value="New Delhi, India">New Delhi, India</option>
              <option value="Mumbai, India">Mumbai, India</option>
              <option value="London, UK">London, UK</option>
              <option value="New York, USA">New York, USA</option>
            </select>
          </label>
          <label className="text-xs font-semibold space-y-1">
            <span>Muhurat Filter</span>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              <option value="Study & Initiation">Study & Initiation</option>
              <option value="Business Launch">Business Launch</option>
              <option value="Griha Pravesh">Griha Pravesh</option>
              <option value="Travel">Travel</option>
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={() => onOpenCitation('MUH-01-09')}
          className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
        >
          [MUH-01-09] Muhurta Chintamani
        </button>
      </div>

      {result && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { k: 'Vara (Weekday)', v: `${result.vara.name} (${result.vara.sanskrit})` },
              { k: 'Tithi', v: `${result.tithi.paksha} ${result.tithi.name}` },
              { k: 'Nakshatra', v: `${result.nakshatra.name} · P${result.nakshatra.pada}` },
              { k: 'Yoga', v: result.yoga.name },
              { k: 'Karana', v: result.karana.name },
              { k: 'Sunrise / Sunset', v: `${result.sunrise} / ${result.sunset}` },
            ].map((item) => (
              <div
                key={item.k}
                className="rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-4"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
                  {item.k}
                </div>
                <div className="text-sm font-bold text-[#171B35] dark:text-white mt-1">{item.v}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                Daytime Choghadiya Windows
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {result.choghadiyaDay.map((slot) => (
                  <div
                    key={slot.slot}
                    className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-[#171B35] dark:text-white">{slot.name}</div>
                      <div className="font-mono-tabular text-[#5A5C6E] dark:text-[#B8B5C8]">
                        {slot.start}–{slot.end}
                      </div>
                    </div>
                    <span
                      className={`font-semibold ${
                        ['Amrit', 'Shubh', 'Labh'].includes(slot.quality)
                          ? 'text-[#0F766E] dark:text-[#34D399]'
                          : 'text-[#755A2A] dark:text-[#C5A46D]'
                      }`}
                    >
                      {['Amrit', 'Shubh', 'Labh'].includes(slot.quality) ? 'Favorable' : 'Neutral/Caution'}
                    </span>
                  </div>
                ))}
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
                  .map((m) => (
                    <div
                      key={m.date}
                      className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] px-3.5 py-2.5 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-mono-tabular font-bold text-[#171B35] dark:text-white">{m.date}</span>{' '}
                        · {m.tithi} · {m.nakshatra}
                      </div>
                      <span className="font-mono-tabular font-bold text-[#0F766E] dark:text-[#34D399]">
                        Score {m.score}
                      </span>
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
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
            Lal Kitab (1952) Fixed-Aries System
          </h2>
          <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
            Houses remain anchored to Kalapurusha Aries (House 1 = Aries), contrasting intentionally with Parashari Lagna rotation.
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
