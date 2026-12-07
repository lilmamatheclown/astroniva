import React, { useId } from 'react';
import { type SemanticTone, TONE_CLASSES } from './SemanticIndicators';

export function CosmicSlider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  formatValue,
  tone = 'cosmic',
  ticks,
  helperText,
  disabled = false,
  className = '',
}: {
  id?: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (next: number) => void;
  formatValue?: (val: number) => string;
  tone?: SemanticTone;
  ticks?: string[];
  helperText?: string;
  disabled?: boolean;
  className?: string;
}) {
  const autoId = useId();
  const sliderId = id || `cosmic-slider-${autoId}`;
  const pct = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;

  const toneBarHex =
    tone === 'positive'
      ? '#059669'
      : tone === 'negative'
        ? '#E11D48'
        : tone === 'caution'
          ? '#D97706'
          : tone === 'analytical'
            ? '#0E7490'
            : '#6957A5';

  const toneBadge = TONE_CLASSES[tone].badge;
  const formatted = formatValue ? formatValue(value) : String(value);

  return (
    <div className={`space-y-2 text-xs ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={sliderId} className="font-semibold text-[#171B35] dark:text-[#E2DFEC]">
          {label}
        </label>
        <span className={`font-mono-tabular px-2 py-0.5 rounded-md border font-bold text-[11px] ${toneBadge}`}>
          {formatted}
        </span>
      </div>

      <div className="relative pt-1 pb-0.5 flex items-center">
        {/* Visual Precision Track */}
        <div className="w-full h-2 rounded-full bg-[#E5DFD2] dark:bg-[#242B4F] overflow-hidden pointer-events-none">
          <div
            className="h-full rounded-full transition-[width] duration-75"
            style={{
              width: `${pct}%`,
              background: `linear-gradient(90deg, ${toneBarHex}, #C5A46D)`,
            }}
          />
        </div>
        {/* Transparent Accessible Range Input Overlay */}
        <input
          id={sliderId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
          className="cosmic-range-native absolute inset-0 w-full h-full m-0 opacity-100"
          style={{
            background: 'transparent',
          }}
        />
      </div>

      {(ticks || helperText) && (
        <div className="space-y-0.5">
          {ticks && ticks.length > 0 && (
            <div className="flex items-center justify-between font-mono-tabular text-[10px] text-[#5A5C6E] dark:text-[#9E9AB6]">
              {ticks.map((t, i) => (
                <span key={`${t}-${i}`}>{t}</span>
              ))}
            </div>
          )}
          {helperText && (
            <div className="text-[11px] text-[#5A5C6E] dark:text-[#B8B5C8]">{helperText}</div>
          )}
        </div>
      )}
    </div>
  );
}
