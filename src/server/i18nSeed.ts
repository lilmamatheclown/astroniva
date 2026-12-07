import en from '../translations/en.ts';
import hi from '../translations/hi.ts';
import bn from '../translations/bn.ts';
import ta from '../translations/ta.ts';
import es from '../translations/es.ts';
import fr from '../translations/fr.ts';
import de from '../translations/de.ts';
import ar from '../translations/ar.ts';
import ur from '../translations/ur.ts';
import { I18N_NAMESPACES } from '../i18n/namespaces.ts';

export const ENGLISH_SOURCE_BUNDLE = en;

export const STATIC_TRANSLATION_PACKS: Record<string, Record<string, Record<string, string>>> = {
  en: en as unknown as Record<string, Record<string, string>>,
  hi: hi as unknown as Record<string, Record<string, string>>,
  bn: bn as unknown as Record<string, Record<string, string>>,
  ta: ta as unknown as Record<string, Record<string, string>>,
  es: es as unknown as Record<string, Record<string, string>>,
  fr: fr as unknown as Record<string, Record<string, string>>,
  de: de as unknown as Record<string, Record<string, string>>,
  ar: ar as unknown as Record<string, Record<string, string>>,
  ur: ur as unknown as Record<string, Record<string, string>>,
};

export function extractPlaceholderVars(text: string): string[] {
  const matches = String(text || '').match(/\{\{\s*[\w.]+\s*\}\}/g) || [];
  return Array.from(new Set(matches.map((m) => m.replace(/[\s{}]/g, '')))).sort();
}

export function findMissingPlaceholders(sourceText: string, translatedText: string): string[] {
  if (!translatedText.trim()) return [];
  const expected = extractPlaceholderVars(sourceText);
  if (expected.length === 0) return [];
  const actualSet = new Set(extractPlaceholderVars(translatedText));
  return expected.filter((v) => !actualSet.has(v));
}

export { I18N_NAMESPACES };
