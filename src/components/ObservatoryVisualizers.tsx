import React from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { ElementGlyph, PLANET_VISUALS } from './SemanticIndicators';
import type {
  AstrologyCalculationResult,
  ChartStyle,
  CompassDirection,
  NumerologyCalculationResult,
  VastuAssessmentResult,
} from '../types/cosmic';

export function HeroCelestialAstrolabe({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 220"
      className={className}
      role="img"
      aria-label="Astronomical astrolabe and sidereal mandala illustration"
    >
      <defs>
        <radialGradient id="astrolabeGlow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#C5A46D" stopOpacity="0.28" />
          <stop offset="65%" stopColor="#6957A5" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#171B35" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="360" height="220" fill="none" />
      <circle cx="180" cy="110" r="98" fill="url(#astrolabeGlow)" />
      <circle cx="180" cy="110" r="88" fill="none" stroke="#C5A46D" strokeWidth="1.2" strokeOpacity="0.55" />
      <circle cx="180" cy="110" r="68" fill="none" stroke="#6957A5" strokeWidth="1" strokeDasharray="4 4" strokeOpacity="0.7" />
      <circle cx="180" cy="110" r="44" fill="none" stroke="#C5A46D" strokeWidth="1.1" strokeOpacity="0.75" />
      <ellipse cx="180" cy="110" rx="88" ry="30" fill="none" stroke="#0E7490" strokeWidth="1" strokeOpacity="0.5" transform="rotate(-18 180 110)" />
      <ellipse cx="180" cy="110" rx="88" ry="30" fill="none" stroke="#C5A46D" strokeWidth="0.9" strokeOpacity="0.45" transform="rotate(24 180 110)" />
      <line x1="80" y1="110" x2="280" y2="110" stroke="#C5A46D" strokeWidth="0.8" strokeOpacity="0.4" />
      <line x1="180" y1="12" x2="180" y2="208" stroke="#C5A46D" strokeWidth="0.8" strokeOpacity="0.4" />
      {/* 12 Zodiac divisions ticks */}
      {Array.from({ length: 12 }, (_, idx) => {
        const ang = (idx * 30 * Math.PI) / 180;
        const x1 = 180 + Math.cos(ang) * 82;
        const y1 = 110 + Math.sin(ang) * 82;
        const x2 = 180 + Math.cos(ang) * 88;
        const y2 = 110 + Math.sin(ang) * 88;
        return <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#C5A46D" strokeWidth="1.4" />;
      })}
      {/* Planetary nodes */}
      <circle cx="180" cy="110" r="7" fill="#C5A46D" />
      <circle cx="242" cy="82" r="4.5" fill="#6957A5" />
      <circle cx="122" cy="138" r="4" fill="#0E7490" />
      <circle cx="206" cy="48" r="3.5" fill="#C5A46D" />
      <circle cx="148" cy="52" r="3" fill="#0F766E" />
    </svg>
  );
}

// North Indian Diamond House Coordinates inside 320x320 SVG
const NORTH_HOUSE_BOXES: { house: number; x: number; y: number; path: string }[] = [
  { house: 1, x: 160, y: 78, path: 'M160 16 L232 88 L160 160 L88 88 Z' },
  { house: 2, x: 88, y: 42, path: 'M16 16 L160 16 L88 88 Z' },
  { house: 3, x: 42, y: 88, path: 'M16 16 L88 88 L16 160 Z' },
  { house: 4, x: 88, y: 160, path: 'M88 88 L160 160 L88 232 L16 160 Z' },
  { house: 5, x: 42, y: 232, path: 'M16 160 L88 232 L16 304 Z' },
  { house: 6, x: 88, y: 278, path: 'M16 304 L88 232 L160 304 Z' },
  { house: 7, x: 160, y: 242, path: 'M160 160 L232 232 L160 304 L88 232 Z' },
  { house: 8, x: 232, y: 278, path: 'M160 304 L232 232 L304 304 Z' },
  { house: 9, x: 278, y: 232, path: 'M232 232 L304 160 L304 304 Z' },
  { house: 10, x: 232, y: 160, path: 'M160 160 L232 88 L304 160 L232 232 Z' },
  { house: 11, x: 278, y: 88, path: 'M232 88 L304 16 L304 160 Z' },
  { house: 12, x: 232, y: 42, path: 'M160 16 L304 16 L232 88 Z' },
];

// South Indian 4x4 Fixed-Sign Grid (Aries top-second cell clockwise)
const SOUTH_SIGN_CELLS: { signIndex: number; row: number; col: number; abbr: string }[] = [
  { signIndex: 11, row: 0, col: 0, abbr: 'Pis' },
  { signIndex: 0, row: 0, col: 1, abbr: 'Ari' },
  { signIndex: 1, row: 0, col: 2, abbr: 'Tau' },
  { signIndex: 2, row: 0, col: 3, abbr: 'Gem' },
  { signIndex: 3, row: 1, col: 3, abbr: 'Can' },
  { signIndex: 4, row: 2, col: 3, abbr: 'Leo' },
  { signIndex: 5, row: 3, col: 3, abbr: 'Vir' },
  { signIndex: 6, row: 3, col: 2, abbr: 'Lib' },
  { signIndex: 7, row: 3, col: 1, abbr: 'Sco' },
  { signIndex: 8, row: 3, col: 0, abbr: 'Sag' },
  { signIndex: 9, row: 2, col: 0, abbr: 'Cap' },
  { signIndex: 10, row: 1, col: 0, abbr: 'Aqu' },
];

export function KundaliChartSvg({
  chart,
  style,
  selectedHouse,
  onSelectHouse,
}: {
  chart: AstrologyCalculationResult;
  style: ChartStyle;
  selectedHouse: number;
  onSelectHouse: (house: number) => void;
}) {
  const planetSymbolsByHouse = (houseNum: number) =>
    chart.planets
      .filter((p) => p.house === houseNum)
      .map((p) => {
        const g = PLANET_VISUALS[p.id]?.glyph || p.symbol;
        const retro = p.retrograde && !['rahu', 'ketu'].includes(p.id) ? '®' : '';
        return `${g}${p.symbol}${retro}`;
      })
      .join(' ');

  if (style === 'north') {
    return (
      <svg viewBox="0 0 320 320" className="w-full max-w-[340px] mx-auto select-none" role="img" aria-label="North Indian Kundali Chart">
        <rect x="16" y="16" width="288" height="288" rx="6" className="fill-ivory dark:fill-[#161B34] stroke-[#755A2A] dark:stroke-[#C5A46D]" strokeWidth="1.6" />
        {NORTH_HOUSE_BOXES.map((box) => {
          const hInfo = chart.houses[box.house - 1];
          const isSelected = selectedHouse === box.house;
          const planetsText = planetSymbolsByHouse(box.house);
          return (
            <g key={box.house} onClick={() => onSelectHouse(box.house)} className="cursor-pointer">
              <path
                d={box.path}
                className={
                  isSelected
                    ? 'fill-[#6957A5]/18 dark:fill-[#C5A46D]/22 stroke-[#6957A5] dark:stroke-[#C5A46D]'
                    : 'fill-transparent hover:fill-[#6957A5]/8 stroke-[#755A2A]/50 dark:stroke-[#C5A46D]/40'
                }
                strokeWidth={isSelected ? 1.9 : 1}
              />
              <text
                x={box.x}
                y={box.y - 7}
                textAnchor="middle"
                className="fill-[#755A2A] dark:fill-[#C5A46D] text-[10px] font-mono font-semibold"
              >
                {hInfo.signIndex + 1} · H{box.house}
              </text>
              <text
                x={box.x}
                y={box.y + 9}
                textAnchor="middle"
                className="fill-[#171B35] dark:fill-[#F2EFE9] text-[10.5px] font-semibold"
              >
                {planetsText || '·'}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  // South Indian Fixed-Sign Chart
  return (
    <svg viewBox="0 0 320 320" className="w-full max-w-[340px] mx-auto select-none" role="img" aria-label="South Indian Kundali Chart">
      <rect x="16" y="16" width="288" height="288" rx="6" className="fill-ivory dark:fill-[#161B34] stroke-[#755A2A] dark:stroke-[#C5A46D]" strokeWidth="1.6" />
      <rect x="88" y="88" width="144" height="144" className="fill-[#EEE8DC]/60 dark:fill-[#222A4A]/80 stroke-[#755A2A]/50 dark:stroke-[#C5A46D]/40" strokeWidth="1" />
      <text x="160" y="152" textAnchor="middle" className="fill-[#171B35] dark:fill-[#F2EFE9] text-[14px] font-display font-bold">
        Rashi Chakra
      </text>
      <text x="160" y="172" textAnchor="middle" className="fill-[#5A5C6E] dark:fill-[#C5A46D] text-[10px] font-mono font-semibold">
        Lagna: {chart.ascendant.signName}
      </text>
      {SOUTH_SIGN_CELLS.map((cell) => {
        const houseNum = ((cell.signIndex - chart.ascendant.signIndex + 12) % 12) + 1;
        const x = 16 + cell.col * 72;
        const y = 16 + cell.row * 72;
        const isSelected = selectedHouse === houseNum;
        const isLagna = houseNum === 1;
        const planetsText = planetSymbolsByHouse(houseNum);
        return (
          <g key={cell.signIndex} onClick={() => onSelectHouse(houseNum)} className="cursor-pointer">
            <rect
              x={x}
              y={y}
              width="72"
              height="72"
              className={
                isSelected
                  ? 'fill-[#6957A5]/18 dark:fill-[#C5A46D]/22 stroke-[#6957A5] dark:stroke-[#C5A46D]'
                  : 'fill-transparent hover:fill-[#6957A5]/8 stroke-[#755A2A]/50 dark:stroke-[#C5A46D]/40'
              }
              strokeWidth={isSelected ? 1.9 : 1}
            />
            {isLagna && (
              <line x1={x} y1={y + 18} x2={x + 18} y2={y} stroke="#C5A46D" strokeWidth="1.8" />
            )}
            <text x={x + 6} y={y + 15} className="fill-[#755A2A] dark:fill-[#C5A46D] text-[9.5px] font-mono font-semibold">
              {cell.abbr} (H{houseNum})
            </text>
            <text x={x + 36} y={y + 42} textAnchor="middle" className="fill-[#171B35] dark:fill-[#F2EFE9] text-[10px] font-semibold">
              {planetsText || '·'}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function LoShuGridSvg({ result }: { result: NumerologyCalculationResult }) {
  return (
    <div className="grid grid-cols-3 gap-2.5 max-w-[360px] mx-auto">
      {result.loShuGrid.cells.map((cell) => {
        const status = cell.count === 0 ? 'missing' : cell.count >= 3 ? 'amplified' : 'balanced';
        const cardStyle =
          status === 'balanced'
            ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/45 dark:border-emerald-400/40'
            : status === 'amplified'
              ? 'bg-[#6957A5]/12 dark:bg-[#C5A46D]/16 border-[#6957A5]/50 dark:border-[#C5A46D]/55'
              : 'bg-rose-500/6 dark:bg-rose-500/10 border-dashed border-rose-500/35 dark:border-rose-400/35';

        const statusLabelColor =
          status === 'balanced'
            ? 'text-emerald-700 dark:text-emerald-300'
            : status === 'amplified'
              ? 'text-[#6957A5] dark:text-[#C5A46D]'
              : 'text-rose-700 dark:text-rose-300';

        return (
          <div key={cell.digit} className={`rounded-xl border p-3 text-center transition-colors ${cardStyle}`}>
            <div className="flex items-center justify-between text-[10px] font-bold">
              <span className={statusLabelColor}>
                {status === 'balanced' ? 'Present' : status === 'amplified' ? 'Amplified' : 'Missing'}
              </span>
              <ElementGlyph element={cell.element} className="w-3 h-3" />
            </div>
            <div className="font-mono-tabular text-xl font-bold text-[#171B35] dark:text-[#F8F6F0] mt-1">
              {cell.count > 0 ? String(cell.digit).repeat(Math.min(cell.count, 4)) : `(${cell.digit})`}
            </div>
            <div className="text-[11px] font-semibold text-[#252633] dark:text-[#E2DFEC] mt-0.5 truncate">
              {cell.label.split(' & ')[0]}
            </div>
            <div className="text-[10px] font-mono text-[#5A5C6E] dark:text-[#B8B5C8]">
              {cell.element} · {cell.count}×
            </div>
          </div>
        );
      })}
    </div>
  );
}

const VASTU_GRID_ORDER: CompassDirection[] = ['NW', 'N', 'NE', 'W', 'Center', 'E', 'SW', 'S', 'SE'];

export function VastuMandalaSvg({
  assessment,
  selectedZone,
  onSelectZone,
}: {
  assessment: VastuAssessmentResult;
  selectedZone: CompassDirection;
  onSelectZone: (dir: CompassDirection) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2.5 max-w-[400px] mx-auto">
      {VASTU_GRID_ORDER.map((dir) => {
        const zone = assessment.zoneEvaluations.find((z) => z.direction === dir)!;
        const isSel = selectedZone === dir;
        const isAligned = zone.status === 'Aligned';
        const isModerate = zone.status === 'Moderate';

        const statusTone = isAligned
          ? 'border-emerald-500/45 bg-emerald-500/10 dark:bg-emerald-500/16'
          : isModerate
            ? 'border-amber-500/50 bg-amber-500/10 dark:bg-amber-500/16'
            : 'border-rose-500/55 bg-rose-500/10 dark:bg-rose-500/18';

        const statusBadgeColor = isAligned
          ? 'text-emerald-700 dark:text-emerald-300'
          : isModerate
            ? 'text-amber-700 dark:text-amber-300'
            : 'text-rose-700 dark:text-rose-300';

        return (
          <button
            type="button"
            key={dir}
            onClick={() => onSelectZone(dir)}
            className={`min-h-[96px] rounded-xl border p-2.5 text-left transition-all cursor-pointer flex flex-col justify-between ${statusTone} ${
              isSel ? 'ring-2 ring-[#6957A5] dark:ring-[#C5A46D] shadow-md' : 'hover:shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="font-mono text-xs font-bold text-[#171B35] dark:text-white">{dir}</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5A5C6E] dark:text-[#D1CEE0]">
                <ElementGlyph element={zone.element} className="w-3 h-3" />
                <span>{zone.element}</span>
              </span>
            </div>
            <div className="mt-1 text-xs font-medium text-[#252633] dark:text-[#F2EFE9] line-clamp-2">
              {zone.assignedRooms.length > 0 ? zone.assignedRooms.join(', ') : 'Open / Unassigned'}
            </div>
            <div className={`mt-1 inline-flex items-center gap-1 text-[10px] font-bold ${statusBadgeColor}`}>
              {isAligned ? (
                <CheckCircle2 className="w-3 h-3 shrink-0" />
              ) : isModerate ? (
                <AlertTriangle className="w-3 h-3 shrink-0" />
              ) : (
                <XCircle className="w-3 h-3 shrink-0" />
              )}
              <span>{zone.status}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function PalmDiagramSvg({
  selectedFeature,
  onSelectFeature,
}: {
  selectedFeature: string;
  onSelectFeature: (id: string) => void;
}) {
  const hotspots = [
    { id: 'jupiter-mount', label: 'Jupiter Mount', x: 96, y: 120 },
    { id: 'saturn-mount', label: 'Saturn Mount', x: 132, y: 112 },
    { id: 'apollo-mount', label: 'Apollo Mount', x: 168, y: 118 },
    { id: 'mercury-mount', label: 'Mercury Mount', x: 202, y: 132 },
    { id: 'heart-line', label: 'Heart Line', x: 165, y: 152 },
    { id: 'head-line', label: 'Head Line', x: 145, y: 178 },
    { id: 'life-line', label: 'Life Line', x: 105, y: 205 },
  ];

  return (
    <svg viewBox="0 0 280 300" className="w-full max-w-[270px] mx-auto select-none" role="img" aria-label="Anatomical Palm Diagram">
      {/* Stylized anatomical hand silhouette */}
      <path
        d="M84 268 L76 196 C58 175 44 156 54 146 C64 137 78 152 88 164 L84 82 C84 72 98 72 99 82 L106 130 L118 52 C119 42 135 42 136 53 L138 124 L154 58 C156 48 171 50 170 61 L166 130 L188 82 C192 73 205 78 202 89 L186 154 L196 205 C194 236 178 262 168 268 Z"
        className="fill-[#EEE8DC] dark:fill-[#222A4A] stroke-[#755A2A] dark:stroke-[#C5A46D]"
        strokeWidth="1.6"
      />
      {/* Crease paths */}
      <path d="M192 146 Q150 158 102 138" fill="none" stroke="#6957A5" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M90 160 Q145 174 185 186" fill="none" stroke="#0E7490" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M92 162 Q122 195 118 252" fill="none" stroke="#0F766E" strokeWidth="2.2" strokeLinecap="round" />
      {hotspots.map((spot) => {
        const active = selectedFeature === spot.id;
        return (
          <g key={spot.id} onClick={() => onSelectFeature(spot.id)} className="cursor-pointer">
            <circle
              cx={spot.x}
              cy={spot.y}
              r={active ? 9 : 6.5}
              className={active ? 'fill-[#6957A5] stroke-white' : 'fill-[#C5A46D] stroke-[#171B35]'}
              strokeWidth="1.5"
            />
          </g>
        );
      })}
    </svg>
  );
}

export function SamudrikaFaceSvg({
  selectedZone,
  onSelectZone,
}: {
  selectedZone: string;
  onSelectZone: (id: string) => void;
}) {
  const zones = [
    { id: 'forehead', label: 'Lalata (Forehead)', y: 74 },
    { id: 'brows', label: 'Bhru-Madhya (Brow Axis)', y: 112 },
    { id: 'nasal', label: 'Nasika (Nasal Proportion)', y: 152 },
    { id: 'jaw', label: 'Hanuka (Jaw & Chin)', y: 205 },
  ];

  return (
    <svg viewBox="0 0 240 260" className="w-full max-w-[230px] mx-auto select-none" role="img" aria-label="Samudrika Classical Proportion Guide">
      <path
        d="M120 34 C168 34 184 74 184 118 C184 166 158 218 120 226 C82 218 56 166 56 118 C56 74 72 34 120 34 Z"
        className="fill-[#EEE8DC] dark:fill-[#222A4A] stroke-[#755A2A] dark:stroke-[#C5A46D]"
        strokeWidth="1.6"
      />
      <line x1="120" y1="30" x2="120" y2="230" stroke="#6957A5" strokeDasharray="3 3" strokeOpacity="0.55" />
      <line x1="56" y1="98" x2="184" y2="98" stroke="#C5A46D" strokeOpacity="0.45" />
      <line x1="60" y1="162" x2="180" y2="162" stroke="#C5A46D" strokeOpacity="0.45" />
      {zones.map((z) => {
        const active = selectedZone === z.id;
        return (
          <g key={z.id} onClick={() => onSelectZone(z.id)} className="cursor-pointer">
            <circle
              cx="120"
              cy={z.y}
              r={active ? 8 : 6}
              className={active ? 'fill-[#6957A5] stroke-white' : 'fill-[#0E7490] stroke-white'}
              strokeWidth="1.5"
            />
          </g>
        );
      })}
    </svg>
  );
}

export function LalKitabChartSvg({ chart }: { chart: AstrologyCalculationResult }) {
  // Lal Kitab places planets onto Fixed Aries houses (House 1 = Aries = signIndex 0)
  const planetsByFixedHouse = (h: number) =>
    chart.planets
      .filter((p) => p.signIndex + 1 === h)
      .map((p) => p.symbol)
      .join(' ');

  return (
    <svg viewBox="0 0 320 320" className="w-full max-w-[330px] mx-auto select-none" role="img" aria-label="Lal Kitab Fixed Aries Chart">
      <rect x="16" y="16" width="288" height="288" rx="4" className="fill-ivory dark:fill-[#1B203E] stroke-[#9E3A2B] dark:stroke-[#C5A46D]" strokeWidth="1.6" />
      {NORTH_HOUSE_BOXES.map((box) => {
        const planetsText = planetsByFixedHouse(box.house);
        return (
          <g key={box.house}>
            <path d={box.path} className="fill-transparent stroke-[#9E3A2B]/55 dark:stroke-[#C5A46D]/45" strokeWidth="1" />
            <text x={box.x} y={box.y - 7} textAnchor="middle" className="fill-[#9E3A2B] dark:fill-[#C5A46D] text-[10px] font-mono font-semibold">
              H{box.house} (Fixed)
            </text>
            <text x={box.x} y={box.y + 9} textAnchor="middle" className="fill-[#171B35] dark:fill-[#F2EFE9] text-[11px] font-semibold">
              {planetsText || '—'}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
