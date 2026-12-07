import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Droplets,
  Flame,
  MinusCircle,
  Mountain,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wind,
  XCircle,
} from 'lucide-react';

export type SemanticTone = 'positive' | 'negative' | 'caution' | 'cosmic' | 'analytical' | 'neutral';

export const TONE_CLASSES: Record<
  SemanticTone,
  {
    badge: string;
    text: string;
    border: string;
    surface: string;
    bar: string;
    dot: string;
  }
> = {
  positive: {
    badge:
      'bg-emerald-500/12 dark:bg-emerald-400/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/35 dark:border-emerald-400/35',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-500/35 dark:border-emerald-400/35',
    surface: 'bg-emerald-500/8 dark:bg-emerald-500/12',
    bar: 'bg-emerald-600 dark:bg-emerald-400',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
  },
  negative: {
    badge:
      'bg-rose-500/12 dark:bg-rose-400/15 text-rose-800 dark:text-rose-300 border-rose-500/35 dark:border-rose-400/35',
    text: 'text-rose-700 dark:text-rose-300',
    border: 'border-rose-500/35 dark:border-rose-400/35',
    surface: 'bg-rose-500/8 dark:bg-rose-500/12',
    bar: 'bg-rose-600 dark:bg-rose-400',
    dot: 'bg-rose-600 dark:bg-rose-400',
  },
  caution: {
    badge:
      'bg-amber-500/14 dark:bg-amber-400/15 text-amber-800 dark:text-amber-300 border-amber-500/35 dark:border-amber-400/35',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-500/35 dark:border-amber-400/35',
    surface: 'bg-amber-500/8 dark:bg-amber-500/12',
    bar: 'bg-amber-500 dark:bg-amber-400',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  cosmic: {
    badge:
      'bg-[#6957A5]/12 dark:bg-[#C5A46D]/16 text-[#574494] dark:text-[#E5C996] border-[#6957A5]/35 dark:border-[#C5A46D]/40',
    text: 'text-[#6957A5] dark:text-[#C5A46D]',
    border: 'border-[#6957A5]/35 dark:border-[#C5A46D]/40',
    surface: 'bg-[#6957A5]/8 dark:bg-[#C5A46D]/12',
    bar: 'bg-[#6957A5] dark:bg-[#C5A46D]',
    dot: 'bg-[#6957A5] dark:bg-[#C5A46D]',
  },
  analytical: {
    badge:
      'bg-cyan-600/12 dark:bg-sky-400/15 text-cyan-800 dark:text-sky-300 border-cyan-600/35 dark:border-sky-400/35',
    text: 'text-cyan-800 dark:text-sky-300',
    border: 'border-cyan-600/35 dark:border-sky-400/35',
    surface: 'bg-cyan-600/8 dark:bg-sky-400/12',
    bar: 'bg-cyan-700 dark:bg-sky-400',
    dot: 'bg-cyan-700 dark:bg-sky-400',
  },
  neutral: {
    badge:
      'bg-[#EEE8DC] dark:bg-[#222A4A] text-[#5A5C6E] dark:text-[#C5C2D4] border-[#DDD6C7] dark:border-[#2C345E]',
    text: 'text-[#5A5C6E] dark:text-[#B8B5C8]',
    border: 'border-[#DDD6C7] dark:border-[#2C345E]',
    surface: 'bg-[#F8F6F0] dark:bg-[#161B34]',
    bar: 'bg-slate-500 dark:bg-slate-400',
    dot: 'bg-slate-500 dark:bg-slate-400',
  },
};

export function PolarityBadge({
  tone,
  label,
  compact = false,
  icon,
}: {
  tone: SemanticTone;
  label: string;
  compact?: boolean;
  icon?: React.ReactNode;
}) {
  const styles = TONE_CLASSES[tone];
  const defaultIcon =
    tone === 'positive' ? (
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
    ) : tone === 'negative' ? (
      <XCircle className="w-3.5 h-3.5 shrink-0" />
    ) : tone === 'caution' ? (
      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
    ) : tone === 'cosmic' ? (
      <Sparkles className="w-3.5 h-3.5 shrink-0" />
    ) : tone === 'analytical' ? (
      <Compass className="w-3.5 h-3.5 shrink-0" />
    ) : (
      <MinusCircle className="w-3.5 h-3.5 shrink-0" />
    );

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border font-semibold whitespace-nowrap ${
        compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
      } ${styles.badge}`}
    >
      {icon ?? defaultIcon}
      <span>{label}</span>
    </span>
  );
}

export interface PlanetVisualMeta {
  glyph: string;
  sanskrit: string;
  nature: 'Benefic' | 'Malefic' | 'Dual / Node';
  tone: SemanticTone;
  accentClass: string;
}

export const PLANET_VISUALS: Record<string, PlanetVisualMeta> = {
  sun: {
    glyph: '☉',
    sanskrit: 'Surya',
    nature: 'Malefic',
    tone: 'caution',
    accentClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
  },
  moon: {
    glyph: '☽',
    sanskrit: 'Chandra',
    nature: 'Benefic',
    tone: 'analytical',
    accentClass: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/35',
  },
  mars: {
    glyph: '♂',
    sanskrit: 'Mangala',
    nature: 'Malefic',
    tone: 'negative',
    accentClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
  },
  mercury: {
    glyph: '☿',
    sanskrit: 'Budha',
    nature: 'Benefic',
    tone: 'positive',
    accentClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  },
  jupiter: {
    glyph: '♃',
    sanskrit: 'Guru',
    nature: 'Benefic',
    tone: 'positive',
    accentClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-200 border-amber-500/40',
  },
  venus: {
    glyph: '♀',
    sanskrit: 'Shukra',
    nature: 'Benefic',
    tone: 'cosmic',
    accentClass: 'bg-[#6957A5]/15 text-[#5D4999] dark:text-[#D5C3FF] border-[#6957A5]/35',
  },
  saturn: {
    glyph: '♄',
    sanskrit: 'Shani',
    nature: 'Malefic',
    tone: 'neutral',
    accentClass: 'bg-indigo-950/12 dark:bg-indigo-400/15 text-indigo-900 dark:text-indigo-200 border-indigo-500/30',
  },
  rahu: {
    glyph: '☊',
    sanskrit: 'Rahu',
    nature: 'Dual / Node',
    tone: 'caution',
    accentClass: 'bg-violet-500/15 text-violet-800 dark:text-violet-300 border-violet-500/35',
  },
  ketu: {
    glyph: '☋',
    sanskrit: 'Ketu',
    nature: 'Dual / Node',
    tone: 'caution',
    accentClass: 'bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-500/35',
  },
};

export function dignityToTone(dignity: string): { tone: SemanticTone; icon: React.ReactNode } {
  const d = dignity.toLowerCase();
  if (d.includes('exalt') || d.includes('own') || d.includes('moola')) {
    return { tone: 'positive', icon: <TrendingUp className="w-3 h-3 shrink-0" /> };
  }
  if (d.includes('friend')) {
    return { tone: 'positive', icon: <CheckCircle2 className="w-3 h-3 shrink-0" /> };
  }
  if (d.includes('debilit')) {
    return { tone: 'negative', icon: <TrendingDown className="w-3 h-3 shrink-0" /> };
  }
  if (d.includes('enemy') || d.includes('inimical')) {
    return { tone: 'negative', icon: <AlertTriangle className="w-3 h-3 shrink-0" /> };
  }
  return { tone: 'caution', icon: <MinusCircle className="w-3 h-3 shrink-0" /> };
}

export function ElementGlyph({ element, className = 'w-3.5 h-3.5' }: { element: string; className?: string }) {
  const e = element.toLowerCase();
  if (e.includes('water') || e.includes('jala')) {
    return <Droplets className={`${className} text-cyan-600 dark:text-sky-400`} />;
  }
  if (e.includes('fire') || e.includes('agni')) {
    return <Flame className={`${className} text-rose-600 dark:text-orange-400`} />;
  }
  if (e.includes('air') || e.includes('vayu')) {
    return <Wind className={`${className} text-indigo-600 dark:text-indigo-300`} />;
  }
  if (e.includes('earth') || e.includes('prithvi') || e.includes('wood')) {
    return <Mountain className={`${className} text-emerald-700 dark:text-emerald-400`} />;
  }
  return <Sparkles className={`${className} text-[#C5A46D]`} />;
}
