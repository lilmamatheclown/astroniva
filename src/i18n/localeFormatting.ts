import type {
  CalendarPreference,
  DateFormatPreference,
  MeasurementSystemPreference,
  TimeFormatPreference,
  UserLanguagePreferences,
} from '../types/cosmic';
import { getLanguageDefinition } from './languageRegistry';

export type FormattingContext = Partial<
  Pick<
    UserLanguagePreferences,
    | 'locale'
    | 'interfaceLanguage'
    | 'timeZone'
    | 'calendarPreference'
    | 'numberSystem'
    | 'preferredDateFormat'
    | 'preferredTimeFormat'
    | 'preferredMeasurementSystem'
  >
>;

function resolveEffectiveLocale(ctx?: FormattingContext, includeNumbering = false): string {
  const def = getLanguageDefinition(ctx?.interfaceLanguage || 'en');
  let baseLocale = ctx?.locale || def.defaultLocale || 'en-IN';
  const extensions: string[] = [];

  if (includeNumbering && ctx?.numberSystem && ctx.numberSystem !== 'latn') {
    extensions.push(`nu-${ctx.numberSystem}`);
  }
  if (ctx?.calendarPreference && ctx.calendarPreference !== 'gregorian') {
    if (ctx.calendarPreference === 'islamic_hijri') extensions.push('ca-islamic-umalqura');
    else if (ctx.calendarPreference === 'hindu_panchang') extensions.push('ca-indian');
    else if (ctx.calendarPreference === 'hebrew') extensions.push('ca-hebrew');
    else if (ctx.calendarPreference === 'iso') extensions.push('ca-iso8601');
  }
  if (extensions.length > 0 && !baseLocale.includes('-u-')) {
    baseLocale = `${baseLocale}-u-${extensions.join('-')}`;
  }
  return baseLocale;
}

function parseInputDate(value: string | Date | number): Date | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === 'number') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const trimmed = String(value || '').trim();
  if (!trimmed) return null;
  // Preserve YYYY-MM-DD calendar date without unexpected local day shifts
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnly) {
    return new Date(Date.UTC(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]), 12, 0, 0));
  }
  const d = new Date(trimmed);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatLocalizedDate(
  value: string | Date | number,
  ctx?: FormattingContext,
  options?: { dateStyle?: 'short' | 'medium' | 'long' | 'full'; forceTimeZone?: string }
): string {
  const date = parseInputDate(value);
  if (!date) return String(value || '');

  const dateFmt: DateFormatPreference = ctx?.preferredDateFormat || 'locale';
  if (options?.dateStyle !== 'full' && options?.dateStyle !== 'long' && dateFmt !== 'locale') {
    const tz = options?.forceTimeZone || (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim()) ? 'UTC' : ctx?.timeZone);
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        timeZone: tz || 'UTC',
      }).formatToParts(date);
      const y = parts.find((p) => p.type === 'year')?.value || '';
      const m = parts.find((p) => p.type === 'month')?.value || '';
      const d = parts.find((p) => p.type === 'day')?.value || '';
      const rawOrder = dateFmt === 'DMY' ? `${d}/${m}/${y}` : dateFmt === 'MDY' ? `${m}/${d}/${y}` : `${y}-${m}-${d}`;
      if (ctx?.numberSystem && ctx.numberSystem !== 'latn') {
        const nf = new Intl.NumberFormat(resolveEffectiveLocale(ctx, true), { useGrouping: false });
        return rawOrder.replace(/\d/g, (digit) => nf.format(Number(digit)));
      }
      return rawOrder;
    } catch {
      // fall through to Intl date formatting
    }
  }

  try {
    const locale = resolveEffectiveLocale(ctx, true);
    return new Intl.DateTimeFormat(locale, {
      dateStyle: options?.dateStyle || 'medium',
      timeZone: options?.forceTimeZone || (/^\d{4}-\d{2}-\d{2}$/.test(String(value).trim()) ? 'UTC' : ctx?.timeZone),
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function formatLocalizedTime(
  value: string | Date | number,
  ctx?: FormattingContext,
  options?: { timeZone?: string }
): string {
  const rawStr = String(value || '').trim();
  const hhmm = /^(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(rawStr);
  const hour12 = (ctx?.preferredTimeFormat || '12h') === '12h';
  const locale = resolveEffectiveLocale(ctx, true);

  if (hhmm && rawStr.length <= 8) {
    const d = new Date(Date.UTC(2026, 0, 1, Number(hhmm[1]), Number(hhmm[2]), Number(hhmm[3] || 0)));
    try {
      return new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
        hour12,
        timeZone: 'UTC',
      }).format(d);
    } catch {
      return rawStr;
    }
  }

  const date = parseInputDate(value);
  if (!date) return rawStr;
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      hour12,
      timeZone: options?.timeZone || ctx?.timeZone,
    }).format(date);
  } catch {
    return date.toISOString().slice(11, 16);
  }
}

export function formatLocalizedDateTime(value: string | Date | number, ctx?: FormattingContext): string {
  return `${formatLocalizedDate(value, ctx, { dateStyle: 'medium' })} · ${formatLocalizedTime(value, ctx)}`;
}

export function formatLocalizedNumber(
  value: number,
  ctx?: FormattingContext,
  options?: { maximumFractionDigits?: number; minimumFractionDigits?: number }
): string {
  if (!Number.isFinite(value)) return '—';
  try {
    const locale = resolveEffectiveLocale(ctx, true);
    return new Intl.NumberFormat(locale, {
      maximumFractionDigits: options?.maximumFractionDigits ?? 2,
      minimumFractionDigits: options?.minimumFractionDigits,
    }).format(value);
  } catch {
    return String(value);
  }
}

export function formatLocalizedPercent(value0to100: number, ctx?: FormattingContext): string {
  if (!Number.isFinite(value0to100)) return '—';
  try {
    const locale = resolveEffectiveLocale(ctx, true);
    return new Intl.NumberFormat(locale, {
      style: 'percent',
      maximumFractionDigits: 1,
    }).format(value0to100 / 100);
  } catch {
    return `${value0to100}%`;
  }
}

export function formatLocalizedCurrency(
  amount: number,
  currencyCode = 'USD',
  ctx?: FormattingContext
): string {
  if (!Number.isFinite(amount)) return '—';
  try {
    const locale = resolveEffectiveLocale(ctx, true);
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: currencyCode === 'JPY' || currencyCode === 'INR' ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currencyCode} ${amount.toFixed(2)}`;
  }
}

export function formatLocalizedRelativeDays(daysOffset: number, ctx?: FormattingContext): string {
  try {
    const locale = resolveEffectiveLocale(ctx, false);
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    return rtf.format(Math.round(daysOffset), 'day');
  } catch {
    return `${daysOffset}d`;
  }
}

export function formatMeasurement(
  metersOrSqMeters: number,
  kind: 'length' | 'area',
  unitPref: MeasurementSystemPreference = 'metric',
  ctx?: FormattingContext
): string {
  const locale = resolveEffectiveLocale(ctx, true);
  if (kind === 'length') {
    const val = unitPref === 'imperial' ? metersOrSqMeters * 3.28084 : metersOrSqMeters;
    const unit = unitPref === 'imperial' ? 'ft' : 'm';
    return `${formatLocalizedNumber(val, { ...ctx, locale }, { maximumFractionDigits: 1 })} ${unit}`;
  }
  const val = unitPref === 'imperial' ? metersOrSqMeters * 10.7639 : metersOrSqMeters;
  const unit = unitPref === 'imperial' ? 'sq ft' : 'm²';
  return `${formatLocalizedNumber(val, { ...ctx, locale }, { maximumFractionDigits: 1 })} ${unit}`;
}

export function formatTraditionalCalendarSummary(
  isoDate: string,
  calendarPref: CalendarPreference,
  ctx?: FormattingContext
): string | null {
  if (calendarPref === 'gregorian') return null;
  const date = parseInputDate(isoDate);
  if (!date) return null;
  const calExt =
    calendarPref === 'islamic_hijri'
      ? 'islamic-umalqura'
      : calendarPref === 'hindu_panchang'
        ? 'indian'
        : calendarPref === 'hebrew'
          ? 'hebrew'
          : 'iso8601';
  const def = getLanguageDefinition(ctx?.interfaceLanguage || 'en');
  try {
    return new Intl.DateTimeFormat(`${def.defaultLocale}-u-ca-${calExt}`, {
      dateStyle: 'long',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return null;
  }
}
