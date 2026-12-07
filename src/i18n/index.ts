export { i18n, lazyLoadLanguageResources, type LoadLanguageResult } from './config';
export { I18N_NAMESPACES, type I18nNamespace, type NamespaceBundle } from './namespaces';
export {
  DEFAULT_LANGUAGE_CATALOG,
  FULLY_TRANSLATED_UI_LANGUAGES,
  MULTILINGUAL_GLOSSARY,
  getCommonlySelectedLanguages,
  getFallbackChain,
  getLanguageDefinition,
  normalizeLanguageTag,
  searchLanguages,
  type MultilingualGlossaryEntry,
} from './languageRegistry';
export { applyDocumentLanguageAndDirection, getDirectionForLanguage, isRtlLanguage } from './direction';
export {
  createDefaultLanguagePreferences,
  getRecentlyUsedLanguages,
  loadGuestLanguagePreferences,
  pushRecentlyUsedLanguage,
  resolveInitialInterfaceLanguage,
  saveGuestLanguagePreferences,
} from './languagePreferences';
export {
  formatLocalizedCurrency,
  formatLocalizedDate,
  formatLocalizedDateTime,
  formatLocalizedNumber,
  formatLocalizedPercent,
  formatLocalizedRelativeDays,
  formatLocalizedTime,
  formatMeasurement,
  formatTraditionalCalendarSummary,
  type FormattingContext,
} from './localeFormatting';
export { useTranslation, Trans } from 'react-i18next';
