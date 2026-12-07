import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../translations/en';
import type { LanguageCode, LanguageDefinition } from '../types/cosmic';
import { applyDocumentLanguageAndDirection } from './direction';
import { DEFAULT_LANGUAGE_CATALOG, getFallbackChain, normalizeLanguageTag } from './languageRegistry';
import { resolveInitialInterfaceLanguage } from './languagePreferences';
import { I18N_NAMESPACES } from './namespaces';

type PartialBundle = Record<string, Record<string, string>>;

const TRANSLATION_LOADERS: Record<string, () => Promise<{ default: PartialBundle }>> = {
  hi: () => import('../translations/hi'),
  bn: () => import('../translations/bn'),
  ta: () => import('../translations/ta'),
  es: () => import('../translations/es'),
  fr: () => import('../translations/fr'),
  de: () => import('../translations/de'),
  ar: () => import('../translations/ar'),
  ur: () => import('../translations/ur'),
};

const loadedCodes = new Set<string>(['en']);

function registerBundle(code: string, bundle: PartialBundle): void {
  for (const ns of I18N_NAMESPACES) {
    const entries = bundle?.[ns];
    if (entries && typeof entries === 'object') {
      i18n.addResourceBundle(code, ns, entries, true, true);
    }
  }
}

const initialResolved = typeof window !== 'undefined'
  ? resolveInitialInterfaceLanguage(DEFAULT_LANGUAGE_CATALOG)
  : { preferences: { interfaceLanguage: 'en' }, wasBrowserSuggested: false };

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: {
      en: en as unknown as PartialBundle,
    },
    lng: 'en',
    fallbackLng: (code) => getFallbackChain(code || 'en', DEFAULT_LANGUAGE_CATALOG),
    ns: [...I18N_NAMESPACES],
    defaultNS: 'common',
    fallbackNS: ['common'],
    interpolation: {
      escapeValue: false,
    },
    returnEmptyString: false,
    returnNull: false,
    react: {
      useSuspense: false,
    },
  });
}

if (typeof window !== 'undefined') {
  applyDocumentLanguageAndDirection(initialResolved.preferences.interfaceLanguage, DEFAULT_LANGUAGE_CATALOG);
}

export interface LoadLanguageResult {
  ok: boolean;
  loadedLanguage: LanguageCode;
  usedFallback: boolean;
  error?: string;
}

export async function lazyLoadLanguageResources(
  rawCode: string,
  options?: {
    catalog?: LanguageDefinition[];
    fetchAdminOverrides?: boolean;
  }
): Promise<LoadLanguageResult> {
  const catalog = options?.catalog?.length ? options.catalog : DEFAULT_LANGUAGE_CATALOG;
  const normalized = normalizeLanguageTag(rawCode, catalog);
  const chain = getFallbackChain(normalized, catalog);

  let usedFallback = false;
  let loadError: string | undefined;

  try {
    for (const candidate of chain) {
      if (candidate === 'en') continue;
      const baseCode = TRANSLATION_LOADERS[candidate]
        ? candidate
        : candidate.split('-')[0];
      const loader = TRANSLATION_LOADERS[baseCode];

      if (!loadedCodes.has(candidate)) {
        if (loader) {
          try {
            const mod = await loader();
            registerBundle(candidate, mod.default);
            loadedCodes.add(candidate);
          } catch (err) {
            usedFallback = true;
            loadError = err instanceof Error ? err.message : 'Failed to fetch static bundle';
          }
        } else {
          usedFallback = true;
        }
      }

      if (options?.fetchAdminOverrides !== false && typeof fetch === 'function' && typeof window !== 'undefined') {
        try {
          const resp = await fetch(`/api/v1/i18n/translations/${encodeURIComponent(candidate)}`);
          if (resp.ok) {
            const data = (await resp.json()) as { bundle?: PartialBundle };
            if (data?.bundle && typeof data.bundle === 'object') {
              registerBundle(candidate, data.bundle);
            }
          }
        } catch {
          // Non-fatal: keep static bundle intact if offline or unauthenticated
        }
      }
    }

    await i18n.changeLanguage(normalized);
    applyDocumentLanguageAndDirection(normalized, catalog);

    if (normalized !== 'en' && !TRANSLATION_LOADERS[normalized] && !TRANSLATION_LOADERS[normalized.split('-')[0]]) {
      usedFallback = true;
    }

    return {
      ok: true,
      loadedLanguage: normalized,
      usedFallback,
      error: loadError,
    };
  } catch (err) {
    applyDocumentLanguageAndDirection('en', catalog);
    return {
      ok: false,
      loadedLanguage: 'en',
      usedFallback: true,
      error: err instanceof Error ? err.message : 'Language load failed',
    };
  }
}

export { i18n };
export default i18n;
