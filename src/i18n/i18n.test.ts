import assert from 'node:assert/strict';
import test from 'node:test';
import ar from '../translations/ar';
import bn from '../translations/bn';
import de from '../translations/de';
import en from '../translations/en';
import es from '../translations/es';
import fr from '../translations/fr';
import hi from '../translations/hi';
import ta from '../translations/ta';
import { getDirectionForLanguage, isRtlLanguage } from './direction';
import { lazyLoadLanguageResources } from './config';
import {
  DEFAULT_LANGUAGE_CATALOG,
  getFallbackChain,
  normalizeLanguageTag,
  searchLanguages,
} from './languageRegistry';
import { formatLocalizedDate, formatLocalizedNumber, formatLocalizedTime } from './localeFormatting';
import { I18N_NAMESPACES, type NamespaceBundle } from './namespaces';

const FULL_BUNDLES: Record<string, NamespaceBundle> = {
  en,
  hi,
  bn,
  ta,
  es,
  fr,
  de,
  ar,
};

function extractPlaceholders(value: string): string[] {
  const matches = value.match(/\{\{\s*[\w.]+\s*\}\}/g) || [];
  return Array.from(new Set(matches.map((m) => m.replace(/[\s{}]/g, '')))).sort();
}

test('all 8 fully supported UI packs match en.ts across every namespace, key, and {{placeholder}}', () => {
  for (const [lang, bundle] of Object.entries(FULL_BUNDLES)) {
    for (const ns of I18N_NAMESPACES) {
      assert.ok(bundle[ns], `${lang} is missing namespace ${ns}`);
      const enKeys = Object.keys(en[ns]).sort();
      const langKeys = Object.keys(bundle[ns]).sort();
      assert.deepEqual(
        langKeys,
        enKeys,
        `${lang}.${ns} keys diverge from en.${ns}`
      );
      for (const key of enKeys) {
        const val = bundle[ns][key];
        assert.ok(typeof val === 'string' && val.trim().length > 0, `${lang}.${ns}.${key} must be non-empty`);
        const expectedVars = extractPlaceholders(en[ns][key]);
        const actualVars = extractPlaceholders(val);
        assert.deepEqual(
          actualVars,
          expectedVars,
          `Placeholder mismatch in ${lang}.${ns}.${key}: expected ${expectedVars.join(',')}, got ${actualVars.join(',')}`
        );
      }
    }
  }
});

test('RTL detection and fallback chains follow BCP 47 standards and legacy compatibility', () => {
  assert.equal(getDirectionForLanguage('ar'), 'rtl');
  assert.equal(getDirectionForLanguage('ur'), 'rtl');
  assert.equal(isRtlLanguage('ar-SA'), true);
  assert.equal(isRtlLanguage('hi'), false);
  assert.equal(isRtlLanguage('en'), false);

  assert.equal(normalizeLanguageTag('Hindi'), 'hi');
  assert.equal(normalizeLanguageTag('English'), 'en');
  assert.equal(normalizeLanguageTag('Urdu-Hindi'), 'ur');
  assert.equal(normalizeLanguageTag('hi-IN'), 'hi');
  assert.equal(normalizeLanguageTag('es-MX'), 'es');

  const urChain = getFallbackChain('ur');
  assert.deepEqual(urChain, ['ur', 'hi', 'en']);

  const esChain = getFallbackChain('es');
  assert.deepEqual(esChain, ['es', 'en']);
});

test('honest rollout metadata marks only verified bundles as fully_supported', () => {
  const fullCodes = new Set(
    DEFAULT_LANGUAGE_CATALOG.filter((l) => l.rolloutStatus === 'fully_supported').map((l) => l.code)
  );
  assert.ok(fullCodes.has('en'));
  assert.ok(fullCodes.has('hi'));
  assert.ok(fullCodes.has('bn'));
  assert.ok(fullCodes.has('ta'));
  assert.ok(fullCodes.has('es'));
  assert.ok(fullCodes.has('fr'));
  assert.ok(fullCodes.has('de'));
  assert.ok(fullCodes.has('ar'));
  assert.equal(fullCodes.has('ur'), false);
  assert.equal(fullCodes.has('sw'), false);
  assert.equal(searchLanguages('العربية').some((l) => l.code === 'ar'), true);
});

test('lazyLoadLanguageResources loads non-English bundles cleanly and supports fallback', async () => {
  const hiRes = await lazyLoadLanguageResources('hi', { fetchAdminOverrides: false });
  assert.equal(hiRes.ok, true);
  assert.equal(hiRes.loadedLanguage, 'hi');

  const arRes = await lazyLoadLanguageResources('ar', { fetchAdminOverrides: false });
  assert.equal(arRes.ok, true);
  assert.equal(arRes.loadedLanguage, 'ar');

  const urRes = await lazyLoadLanguageResources('ur', { fetchAdminOverrides: false });
  assert.equal(urRes.ok, true);
  assert.equal(urRes.loadedLanguage, 'ur');

  // Switch back to English for clean process state
  await lazyLoadLanguageResources('en', { fetchAdminOverrides: false });
});

test('regional date, time, and number formatters preserve UTC date values without drifting day boundaries', () => {
  const dmy = formatLocalizedDate('1994-11-18', { preferredDateFormat: 'DMY', locale: 'en-IN' });
  const mdy = formatLocalizedDate('1994-11-18', { preferredDateFormat: 'MDY', locale: 'en-US' });
  const ymd = formatLocalizedDate('1994-11-18', { preferredDateFormat: 'YMD', locale: 'ja-JP' });
  assert.equal(dmy, '18/11/1994');
  assert.equal(mdy, '11/18/1994');
  assert.equal(ymd, '1994-11-18');

  const time24 = formatLocalizedTime('18:30', { preferredTimeFormat: '24h', locale: 'en-GB' });
  assert.ok(time24.includes('18:30'));

  const num = formatLocalizedNumber(1234.5, { locale: 'de-DE' });
  assert.ok(num.includes('1.234,5') || num.includes('1234,5'));
});
