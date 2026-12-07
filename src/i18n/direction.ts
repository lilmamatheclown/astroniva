import type { LanguageDefinition, TextDirection } from '../types/cosmic';
import { DEFAULT_LANGUAGE_CATALOG, getLanguageDefinition, normalizeLanguageTag } from './languageRegistry';

const RTL_PRIMARY_SUBTAGS = new Set(['ar', 'ur', 'fa', 'he', 'iw', 'ps', 'sd', 'yi', 'ckb', 'dv']);

export function getDirectionForLanguage(
  code?: string | null,
  catalog: LanguageDefinition[] = DEFAULT_LANGUAGE_CATALOG
): TextDirection {
  const normalized = normalizeLanguageTag(code, catalog);
  const def = catalog.find((l) => l.code.toLowerCase() === normalized.toLowerCase());
  if (def) return def.direction;
  const primary = normalized.toLowerCase().split('-')[0];
  return RTL_PRIMARY_SUBTAGS.has(primary) ? 'rtl' : 'ltr';
}

export function isRtlLanguage(
  code?: string | null,
  catalog: LanguageDefinition[] = DEFAULT_LANGUAGE_CATALOG
): boolean {
  return getDirectionForLanguage(code, catalog) === 'rtl';
}

export function applyDocumentLanguageAndDirection(
  code: string,
  catalog: LanguageDefinition[] = DEFAULT_LANGUAGE_CATALOG
): LanguageDefinition {
  const def = getLanguageDefinition(code, catalog);
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.lang = def.code;
    root.dir = def.direction;
    root.setAttribute('data-script', def.script);
    root.style.setProperty('--font-active-script', def.fontStack);
    if (def.script === 'Devanagari') {
      root.style.setProperty('--font-active-display', '"Cormorant Garamond", "Noto Serif Devanagari", Georgia, serif');
    } else if (def.script === 'Arabic') {
      root.style.setProperty('--font-active-display', '"Noto Sans Arabic", "Cormorant Garamond", sans-serif');
    } else {
      root.style.setProperty('--font-active-display', '"Cormorant Garamond", Georgia, serif');
    }
  }
  return def;
}
