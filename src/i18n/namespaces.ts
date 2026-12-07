export const I18N_NAMESPACES = [
  'common',
  'navigation',
  'home',
  'onboarding',
  'profile',
  'forms',
  'astrology',
  'numerology',
  'panchang',
  'vastu',
  'psychology',
  'palmistry',
  'reports',
  'knowledge',
  'subscriptions',
  'help',
  'admin',
  'notifications',
  'errors',
  'validation',
] as const;

export type I18nNamespace = (typeof I18N_NAMESPACES)[number];

export type NamespaceBundle = Record<I18nNamespace, Record<string, string>>;
