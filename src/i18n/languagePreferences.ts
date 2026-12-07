import type {
  LanguageCode,
  LanguageDefinition,
  UserLanguagePreferences,
} from '../types/cosmic';
import { DEFAULT_LANGUAGE_CATALOG, getLanguageDefinition, normalizeLanguageTag } from './languageRegistry';

const STORAGE_PREFS_KEY = 'astroniva_lang_preferences_v1';
const STORAGE_EXPLICIT_KEY = 'astroniva_lang_explicit_v1';
const STORAGE_RECENT_KEY = 'astroniva_lang_recent_v1';

export function createDefaultLanguagePreferences(
  langCode: LanguageCode = 'en',
  catalog: LanguageDefinition[] = DEFAULT_LANGUAGE_CATALOG
): UserLanguagePreferences {
  const def = getLanguageDefinition(langCode, catalog);
  let browserTz = 'UTC';
  try {
    browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    browserTz = 'UTC';
  }

  return {
    interfaceLanguage: def.code,
    responseLanguage: def.code,
    reportLanguage: def.code,
    inputLanguage: def.code,
    readingLevel: 'simple',
    region: def.region,
    locale: def.defaultLocale,
    timeZone: browserTz,
    calendarPreference: 'gregorian',
    numberSystem: def.defaultNumberSystem,
    preferredDateFormat: def.defaultDateFormat,
    preferredTimeFormat: def.defaultTimeFormat,
    preferredMeasurementSystem: def.defaultMeasurementSystem,
    firstDayOfWeek: def.defaultFirstDayOfWeek,
  };
}

export function loadGuestLanguagePreferences(
  catalog: LanguageDefinition[] = DEFAULT_LANGUAGE_CATALOG
): { preferences: UserLanguagePreferences; explicitChoice: boolean } {
  if (typeof window === 'undefined') {
    return { preferences: createDefaultLanguagePreferences('en', catalog), explicitChoice: false };
  }
  try {
    const explicitChoice = localStorage.getItem(STORAGE_EXPLICIT_KEY) === '1';
    const raw = localStorage.getItem(STORAGE_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserLanguagePreferences>;
      const iface = normalizeLanguageTag(parsed.interfaceLanguage || 'en', catalog);
      const base = createDefaultLanguagePreferences(iface, catalog);
      return {
        explicitChoice,
        preferences: {
          ...base,
          ...parsed,
          interfaceLanguage: iface,
          responseLanguage: normalizeLanguageTag(parsed.responseLanguage || iface, catalog),
          reportLanguage: normalizeLanguageTag(parsed.reportLanguage || iface, catalog),
          inputLanguage: normalizeLanguageTag(parsed.inputLanguage || iface, catalog),
        },
      };
    }
  } catch {
    // ignore corrupted local storage
  }
  return { preferences: createDefaultLanguagePreferences('en', catalog), explicitChoice: false };
}

export function saveGuestLanguagePreferences(
  prefs: UserLanguagePreferences,
  options?: { markExplicit?: boolean }
): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
    if (options?.markExplicit !== false) {
      localStorage.setItem(STORAGE_EXPLICIT_KEY, '1');
    }
  } catch {
    // ignore storage unavailable
  }
}

export function resolveInitialInterfaceLanguage(
  catalog: LanguageDefinition[] = DEFAULT_LANGUAGE_CATALOG
): { preferences: UserLanguagePreferences; wasBrowserSuggested: boolean } {
  const { preferences, explicitChoice } = loadGuestLanguagePreferences(catalog);
  if (explicitChoice) {
    return { preferences, wasBrowserSuggested: false };
  }
  if (typeof navigator !== 'undefined') {
    const candidates = [...(navigator.languages || []), navigator.language].filter(Boolean);
    for (const candidate of candidates) {
      const normalized = normalizeLanguageTag(candidate, catalog);
      const match = catalog.find(
        (l) => l.enabled && l.rolloutStatus !== 'unavailable' && l.code.toLowerCase() === normalized.toLowerCase()
      );
      if (match) {
        return {
          preferences: createDefaultLanguagePreferences(match.code, catalog),
          wasBrowserSuggested: match.code !== 'en',
        };
      }
    }
  }
  return { preferences, wasBrowserSuggested: false };
}

export function getRecentlyUsedLanguages(): LanguageCode[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string').slice(0, 5) : [];
  } catch {
    return [];
  }
}

export function pushRecentlyUsedLanguage(code: LanguageCode): LanguageCode[] {
  const current = getRecentlyUsedLanguages().filter((c) => c !== code);
  const updated = [code, ...current].slice(0, 5);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }
  return updated;
}
