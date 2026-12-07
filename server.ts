import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { calculateAstrologyChart, calculateCompatibility } from './src/engines/astrologyEngine.ts';
import { calculateNumerology } from './src/engines/numerologyEngine.ts';
import { calculatePanchang } from './src/engines/panchangEngine.ts';
import { evaluateVastuPlan } from './src/engines/vastuEngine.ts';
import { scoreBigFiveReflection } from './src/engines/psychologyEngine.ts';
import { planGoalIntent } from './src/engines/personalizationEngine.ts';
import { buildDeterministicCombinedAnalysis } from './src/engines/orchestrator.ts';
import { deterministicTranslateReportFallback } from './src/engines/reportLocalization.ts';
import { normalizeLanguageTag } from './src/i18n/languageRegistry.ts';
import {
  GeminiCallError,
  categorizeAiError,
  generateCombinedThreeLensSynthesis,
  generateGroundedLibraryAnswer,
  translateReportContentWithAi,
} from './src/server/gemini.ts';
import { ALL_PERMISSIONS } from './src/server/defaultConfig.ts';
import { CONFIG_DOMAINS } from './src/server/repositories/index.ts';
import { PersistedAppStore } from './src/server/store.ts';
import {
  type AuthenticatedRequest,
  clearSessionCookie,
  createAuthMiddleware,
  hashPassword,
  hasPermission,
  setSessionCookie,
  verifyPassword,
} from './src/server/auth.ts';
import type {
  AdminRole,
  BirthProfileInput,
  CompassDirection,
  ConfigDomainKey,
  DomainId,
  HabitLogEntry,
  KnowledgeCollection,
  ModularReportPayload,
  PermissionKey,
  PlanTierId,
  PlatformConfig,
  SavedReport,
  SavedReportTranslation,
  TranslationStatus,
  UserLanguagePreferences,
} from './src/types/cosmic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const domainEnum = z.enum([
  'astrology', 'numerology', 'vastu', 'palmistry', 'samudrika',
  'lalkitab', 'psychology', 'panchang', 'gemstones', 'scriptures',
]);

const screenEnum = z.enum([
  'welcome', 'auth', 'onboarding', 'home', 'explore', 'ask', 'astrology', 'numerology',
  'vastu', 'panchang', 'compatibility', 'lalkitab', 'palmistry', 'samudrika', 'psychology',
  'gemstones', 'studio', 'workspace', 'settings', 'plans', 'support', 'trust', 'help', 'admin',
]);

const roleEnum = z.enum([
  'super_admin', 'admin', 'content_manager', 'knowledge_manager',
  'ai_manager', 'support_agent', 'analyst', 'auditor', 'member',
]);

const timelineEventSchema = z.object({
  id: z.string(),
  era: z.enum(['past', 'present', 'future']),
  dateOrPeriod: z.string().min(1).max(60),
  title: z.string().min(1).max(120),
  category: z.enum(['career', 'education', 'relationship', 'business', 'relocation', 'health_wellness', 'milestone']),
  notes: z.string().max(500).default(''),
  sourceType: z.enum(['user_recorded', 'user_goal']).default('user_recorded'),
});

const birthProfileSchema = z.object({
  id: z.string().optional(),
  profileType: z.enum(['personal', 'professional', 'business', 'family', 'project']).optional(),
  name: z.string().min(1).max(100),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeOfBirth: z.string().default('12:00'),
  timeAccuracy: z.enum(['exact', 'approximate', 'unknown']).default('exact'),
  city: z.string().min(1).max(120),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timezoneOffsetHours: z.number().min(-12).max(14),
  currentLocation: z.string().max(120).optional(),
  ayanamsa: z.enum(['lahiri', 'raman', 'kp']).optional(),
  chartStyle: z.enum(['north', 'south']).optional(),
  preferredLanguage: z.string().min(1).max(32).optional(),
  explanationLevel: z.enum(['simple', 'standard', 'advanced', 'expert']).optional(),
  analyticalMode: z.boolean().optional(),
  occupation: z.string().max(120).optional(),
  professionalBackground: z.string().max(300).optional(),
  education: z.string().max(160).optional(),
  businessContext: z.string().max(300).optional(),
  relationshipStatus: z.string().max(80).optional(),
  currentChallenges: z.string().max(400).optional(),
  values: z.array(z.string().max(60)).optional(),
  goals: z.array(z.string().max(180)).optional(),
  missionVision: z.string().max(300).optional(),
  constraints: z.string().max(300).optional(),
  availableResources: z.string().max(300).optional(),
  timeline: z.array(timelineEventSchema).optional(),
});

// Domain-specific Zod schemas for centralized config updates & preview
const moduleSchema = z.object({
  id: z.string().min(2),
  screenId: screenEnum,
  domainId: domainEnum.optional(),
  title: z.string().min(2).max(80),
  subtitle: z.string().max(160),
  description: z.string().max(300),
  category: z.enum(['observatory', 'domain', 'workspace']),
  enabled: z.boolean(),
  sortOrder: z.number().int(),
  requiredInputs: z.array(z.string()),
  optionalInputs: z.array(z.string()),
  dependencies: z.array(z.string()),
  minTier: z.enum(['seeker', 'scholar', 'institution']),
  supportedLanguages: z.array(z.string().min(1).max(32)),
  defaultDepth: z.enum(['simple', 'standard', 'advanced', 'expert']),
  outputSections: z.array(z.string()),
  iconName: z.string(),
});

const presetSchema = z.object({
  id: z.enum(['quick_overview', 'essential', 'detailed', 'advanced', 'complete', 'custom']),
  name: z.string().min(2),
  description: z.string(),
  sections: z.array(z.string()).min(1),
  defaultExplanationLevel: z.enum(['simple', 'standard', 'advanced', 'expert']),
  includeCrossDomain: z.boolean(),
  maxTokensBudget: z.number().int().min(200).max(8000),
});

const flagsSchema = z.object({
  maintenanceMode: z.boolean(),
  allowPublicRegistration: z.boolean().default(true),
  enableAiSynthesis: z.boolean(),
  enableAnalyticalMode: z.boolean(),
  enableMultiProfileTypes: z.boolean(),
  enableBetaEpistemicGraph: z.boolean(),
  enabledLanguages: z.array(z.string().min(1).max(32)).min(1),
  rateLimitPerMinute: z.number().int().min(10).max(5000),
  maxPromptChars: z.number().int().min(200).max(8000),
});

const planSchema = z.object({
  id: z.enum(['seeker', 'scholar', 'institution']),
  name: z.string().min(2),
  audience: z.string(),
  priceMonthlyUsd: z.number().min(0).max(5000),
  monthlyReportLimit: z.number().int().min(1).max(100000),
  dailyAiCitationsLimit: z.number().int().min(1).max(100000),
  monthlyTokenLimit: z.number().int().min(1000).max(100000000),
  allowedModules: z.array(z.string()),
  allowPrivateLibrary: z.boolean(),
  allowIngestion: z.boolean(),
  trialDays: z.number().int().min(0).max(365),
  active: z.boolean(),
});

const couponSchema = z.object({
  code: z.string().min(3).max(30),
  discountPercent: z.number().min(0).max(100),
  trialExtensionDays: z.number().int().min(0).max(180),
  maxUses: z.number().int().min(1).max(100000),
  usedCount: z.number().int().min(0).default(0),
  active: z.boolean(),
});

const cmsSchema = z.object({
  heroTagline: z.string().min(2).max(100),
  heroTitle: z.string().min(4).max(160),
  heroSubtitle: z.string().min(4).max(400),
  announcementBanner: z.object({
    enabled: z.boolean(),
    tone: z.enum(['info', 'gold', 'warning']),
    text: z.string().max(260),
  }),
  onboardingTitle: z.string().min(2).max(140),
  onboardingSubtitle: z.string().max(300),
  legalCharterSummary: z.string().min(10).max(600),
  faqs: z.array(z.object({ id: z.string(), question: z.string(), answer: z.string() })),
  footerDisclaimer: z.string().max(300),
  dashboardWidgets: z.object({
    showPanchang: z.boolean(),
    showDailyVerse: z.boolean(),
    showGoalsCard: z.boolean(),
    showRecommendedModules: z.boolean(),
  }),
});

const methodologySchema = z.object({
  version: z.string().min(2).max(32),
  defaultAyanamsa: z.enum(['lahiri', 'raman', 'kp']),
  astroFramework: z.literal('sidereal').default('sidereal'),
  houseSystem: z.enum(['whole_sign', 'equal_bhava']),
  ephemerisSource: z.string().min(4).max(140),
  defaultRulePack: z.enum(['pythagorean-v1', 'chaldean-v1']),
  timezoneHandling: z.literal('iana_explicit_offset').default('iana_explicit_offset'),
  regionalDefault: z.string().min(2).max(120),
  updatedAt: z.string().optional(),
  updatedBy: z.string().optional(),
});

const promptEntrySchema = z.object({
  id: z.string().min(2),
  target: z.enum(['system_grounded_qa', 'combined_synthesis', 'goal_classifier']),
  version: z.number().int().min(1),
  label: z.string().min(2).max(100),
  model: z.string().min(2).max(80),
  fallbackModel: z.string().min(2).max(80),
  temperature: z.number().min(0).max(1.5),
  maxOutputTokens: z.number().int().min(200).max(8192),
  retrievalThreshold: z.number().min(0.05).max(0.8),
  bm25Weight: z.number().min(0).max(1),
  semanticWeight: z.number().min(0).max(1),
  systemInstruction: z.string().min(10).max(2000),
  safetyClause: z.string().min(10).max(1000),
  active: z.boolean(),
  createdBy: z.string(),
  createdAt: z.string(),
  notes: z.string().max(240).default(''),
});

const navigationSchema = z.object({
  showGovernanceGroup: z.boolean(),
  defaultLandingScreen: screenEnum,
  mobileTabIds: z.array(screenEnum).min(2).max(6),
});

const aiConfigSchema = z.object({
  defaultProvider: z.literal('google-genai'),
  defaultModel: z.string().min(2).max(80),
  fallbackModel: z.string().min(2).max(80),
  defaultTemperature: z.number().min(0).max(1.5),
  defaultMaxOutputTokens: z.number().int().min(200).max(8192),
});

const generalSettingsSchema = z.object({
  appName: z.string().min(2).max(80),
  supportEmail: z.string().email(),
  defaultTimezone: z.string().min(2).max(60),
  sessionTtlHours: z.number().int().min(1).max(720),
});

const permissionKeySet = new Set<string>(ALL_PERMISSIONS);
const rolePermissionsSchema = z.record(
  roleEnum,
  z.array(z.string().refine((p) => permissionKeySet.has(p), { message: 'Unknown permission key' }))
);

const languageDefSchema = z.object({
  code: z.string().min(2).max(20),
  nativeName: z.string().min(1).max(80),
  englishName: z.string().min(1).max(80),
  script: z.string().min(2).max(40),
  direction: z.enum(['ltr', 'rtl']),
  region: z.string().min(2).max(10),
  defaultLocale: z.string().min(2).max(20),
  defaultDateFormat: z.enum(['DMY', 'MDY', 'YMD', 'locale']),
  defaultTimeFormat: z.enum(['12h', '24h']),
  defaultCurrency: z.string().min(3).max(6),
  defaultMeasurementSystem: z.enum(['metric', 'imperial']),
  defaultFirstDayOfWeek: z.union([z.literal(0), z.literal(1), z.literal(6)]),
  defaultNumberSystem: z.enum(['latn', 'arab', 'deva', 'beng', 'tamldec']),
  fontStack: z.string().min(2).max(240),
  speechLocale: z.string().min(2).max(20),
  enabled: z.boolean(),
  rolloutStatus: z.enum(['development', 'beta', 'fully_supported', 'unavailable']),
  aiSupported: z.boolean(),
  ocrSupported: z.boolean(),
  allowedPlans: z.array(z.enum(['seeker', 'scholar', 'institution'])).min(1),
  isDefault: z.boolean().optional(),
  fallbackCode: z.string().min(2).max(20),
  commonlySelected: z.boolean().optional(),
  aiInstructions: z.string().max(400).optional(),
});

const userLanguagePreferencesSchema = z.object({
  interfaceLanguage: z.string().min(2).max(20),
  responseLanguage: z.string().min(2).max(20),
  reportLanguage: z.string().min(2).max(20),
  inputLanguage: z.string().min(2).max(20),
  readingLevel: z.enum(['simple', 'standard', 'advanced', 'expert']),
  region: z.string().min(2).max(16),
  locale: z.string().min(2).max(24),
  timeZone: z.string().min(1).max(80),
  calendarPreference: z.enum(['gregorian', 'hindu_panchang', 'islamic_hijri', 'hebrew', 'iso']),
  numberSystem: z.enum(['latn', 'arab', 'deva', 'beng', 'tamldec']),
  preferredDateFormat: z.enum(['DMY', 'MDY', 'YMD', 'locale']),
  preferredTimeFormat: z.enum(['12h', '24h']),
  preferredMeasurementSystem: z.enum(['metric', 'imperial']),
  firstDayOfWeek: z.union([z.literal(0), z.literal(1), z.literal(6)]),
});

const CONFIG_DOMAIN_SCHEMAS: Record<ConfigDomainKey, z.ZodTypeAny> = {
  navigation: navigationSchema,
  modules: z.array(moduleSchema).min(1),
  reportPresets: z.array(presetSchema).min(1),
  flags: flagsSchema,
  plans: z.array(planSchema).min(1),
  coupons: z.array(couponSchema),
  prompts: z.array(promptEntrySchema).min(1),
  ai: aiConfigSchema,
  methodology: methodologySchema,
  cms: cmsSchema,
  general: generalSettingsSchema,
  rolePermissions: rolePermissionsSchema,
  languages: z.array(languageDefSchema).min(1),
};

function sanitizeCsvCell(v: unknown): string {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  return `"${s.replaceAll('"', '""')}"`;
}

export interface CreateCosmicAppOptions {
  authRateLimitMax?: number;
  authRateLimitWindowMs?: number;
}

export function createCosmicApp(store?: PersistedAppStore, options?: CreateCosmicAppOptions) {
  const db = store || new PersistedAppStore();
  const knowledgeStore = db.knowledgeStore;

  const getAllowedOrigins = (): string[] => {
    const raw = [process.env.CORS_ALLOWED_ORIGINS || '', process.env.APP_URL || '']
      .join(',')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return Array.from(new Set(raw));
  };

  const { authenticate, requireAuth, requirePermission, requireRole } = createAuthMiddleware({
    findUserById: (id) => db.getUserById(id),
    validateSessionTokenDb: (rawToken) => db.sessionsRepo.validateToken(rawToken),
    getConfig: () => db.getConfig(),
    getAllowedOrigins,
  });

  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Strict CORS configuration (never wildcard when credentials are enabled)
  app.use((req, res, next) => {
    const origin = req.headers.origin ? String(req.headers.origin).trim() : '';
    const allowed = getAllowedOrigins();
    const host = String(req.headers.host || '').trim();
    let originAllowed = false;

    if (origin) {
      try {
        const originUrl = new URL(origin);
        if (allowed.includes(origin) || (host && originUrl.host === host)) {
          originAllowed = true;
        }
      } catch {
        originAllowed = false;
      }

      if (originAllowed) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-CSRF-Token');
      } else if (process.env.NODE_ENV === 'production') {
        if (req.method === 'OPTIONS' || req.path.startsWith('/api/')) {
          return res.status(403).json({ error: 'Origin not permitted by strict CORS policy.' });
        }
      }
    }

    if (req.method === 'OPTIONS') {
      return res.status(origin && !originAllowed ? 403 : 204).end();
    }
    return next();
  });

  app.use(authenticate);

  // Global API rate limiter honoring admin-configured rateLimitPerMinute
  const ipWindow = new Map<string, { count: number; resetAt: number }>();
  app.use('/api/v1', (req, res, next) => {
    const cfg = db.getConfig();
    const limit = Math.max(20, cfg.flags.rateLimitPerMinute || 90);
    const key = req.ip || 'local';
    const now = Date.now();
    const bucket = ipWindow.get(key);
    if (!bucket || bucket.resetAt < now) {
      ipWindow.set(key, { count: 1, resetAt: now + 60_000 });
      return next();
    }
    bucket.count += 1;
    if (bucket.count > limit) {
      return res.status(429).json({ error: 'Rate limit exceeded. Please wait a moment.' });
    }
    return next();
  });

  // Dedicated auth brute-force rate limiter for login & claim-admin
  const authWindow = new Map<string, { count: number; resetAt: number }>();
  const authLimitMax = options?.authRateLimitMax ?? 15;
  const authLimitWindowMs = options?.authRateLimitWindowMs ?? 60_000;
  const authRateLimit = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = `${req.ip || 'local'}:${req.path}`;
    const now = Date.now();
    const bucket = authWindow.get(key);
    if (!bucket || bucket.resetAt < now) {
      authWindow.set(key, { count: 1, resetAt: now + authLimitWindowMs });
      return next();
    }
    bucket.count += 1;
    if (bucket.count > authLimitMax) {
      return res.status(429).json({ error: 'Too many authentication attempts. Please retry shortly.' });
    }
    return next();
  };

  // Strict per-user scoping: authenticated users NEVER access demo explorer records
  const activeUserId = (req: AuthenticatedRequest) => req.authUser?.id || 'user-explorer-demo';
  const activeUserPlan = (req: AuthenticatedRequest): PlanTierId => {
    if (req.authUser) return req.authUser.planId;
    const demo = db.getUserById('user-explorer-demo');
    return demo?.planId || 'seeker';
  };

  // ==================== HEALTH & CENTRAL CONFIG ====================
  app.get('/api/v1/health', (_req, res) => {
    const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
    const cfg = db.getConfig();
    const integrity = db.verifyIntegrity();
    res.json({
      ok: true,
      storage: 'sqlite',
      integrityOk: integrity.ok,
      booksCount: knowledgeStore.books.length,
      passagesCount: knowledgeStore.passages.length,
      geminiConfigured: hasKey,
      configVersion: cfg.configVersion,
      methodologyVersion: cfg.methodology.version,
      adminClaimed: db.getAdminClaimed(),
    });
  });

  // Strictly filtered public bootstrap config (never returns prompts, coupons, ai keys, general internal settings, or rolePermissions)
  app.get('/api/v1/config', (req: AuthenticatedRequest, res) => {
    const cfg = db.getConfig();
    const role = req.authUser?.role || 'member';
    res.json({
      configVersion: cfg.configVersion,
      updatedAt: cfg.updatedAt,
      navigation: cfg.navigation,
      modules: [...cfg.modules].sort((a, b) => a.sortOrder - b.sortOrder),
      reportPresets: cfg.reportPresets,
      methodology: cfg.methodology,
      plans: cfg.plans.filter((p) => p.active),
      activeCouponsCount: cfg.coupons.filter((c) => c.active).length,
      cms: cfg.cms,
      flags: cfg.flags,
      languages: cfg.languages || [],
      collections: db.getCollections(true),
      adminClaimed: db.getAdminClaimed(),
      hasEnvPasscode: Boolean(process.env.ADMIN_PASSCODE?.trim()),
      currentUser: req.authUser || null,
      currentPermissions: req.authUser ? cfg.rolePermissions[role] || [] : [],
    });
  });

  // ==================== PUBLIC / USER I18N CATALOG & BUNDLES ====================
  app.get('/api/v1/i18n/languages', (_req, res) => {
    const cfg = db.getConfig();
    const stats = db.translationsRepo.getQualityStats();
    const statMap = new Map(stats.map((s) => [s.languageCode, s]));
    const languages = (cfg.languages || [])
      .filter((l) => l.rolloutStatus !== 'unavailable')
      .map((l) => ({
        ...l,
        qualityStats: statMap.get(l.code) || null,
      }));
    return res.json({ languages, qualityStats: stats });
  });

  app.get('/api/v1/i18n/translations/:lang', (req, res) => {
    const cfg = db.getConfig();
    const code = normalizeLanguageTag(String(req.params.lang || 'en'), cfg.languages);
    const bundle = db.translationsRepo.getPublishedBundle(code);
    return res.json({ languageCode: code, bundle });
  });

  // ==================== AUTHENTICATION & SESSIONS ====================
  app.get('/api/v1/auth/session', (req: AuthenticatedRequest, res) => {
    const cfg = db.getConfig();
    const role = req.authUser?.role || 'member';
    res.json({
      authenticated: Boolean(req.authUser),
      sessionId: req.authSessionId || null,
      csrfToken: req.authCsrfToken || null,
      user: req.authUser || null,
      permissions: req.authUser ? cfg.rolePermissions[role] || [] : [],
      adminClaimed: db.getAdminClaimed(),
      hasEnvPasscode: Boolean(process.env.ADMIN_PASSCODE?.trim()),
      allowPublicRegistration: cfg.flags.allowPublicRegistration !== false,
    });
  });

  app.post('/api/v1/auth/register', (req, res) => {
    const cfg = db.getConfig();
    if (cfg.flags.allowPublicRegistration === false) {
      return res.status(403).json({ error: 'Public registration is currently disabled by administrator configuration.' });
    }
    const schema = z.object({
      email: z.string().email().max(120),
      name: z.string().min(2).max(100),
      password: z.string().min(8).max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Valid email, name, and 8+ character password are required.' });
    }
    try {
      // Public registration NEVER accepts role escalation
      const user = db.registerUser({
        email: parsed.data.email,
        name: parsed.data.name,
        password: parsed.data.password,
        role: 'member',
        planId: 'seeker',
      });
      const ttlHours = cfg.general?.sessionTtlHours || 168;
      const { rawToken, csrfToken, session } = db.sessionsRepo.createSession({
        userId: user.id,
        ttlHours,
        userAgent: String(req.headers['user-agent'] || ''),
        ipAddress: req.ip || null,
      });
      setSessionCookie(res, req, rawToken, ttlHours);
      return res.status(201).json({
        token: rawToken,
        csrfToken,
        sessionId: session.id,
        user: db.sanitizeUser(user),
        permissions: cfg.rolePermissions[user.role] || [],
      });
    } catch (err) {
      return res.status(409).json({ error: err instanceof Error ? err.message : 'Registration failed' });
    }
  });

  app.post('/api/v1/auth/login', authRateLimit, (req, res) => {
    const schema = z.object({
      email: z.string().email(),
      password: z.string().min(1),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const record = db.getUserRecordByEmail(parsed.data.email);
    if (!record || !record.passwordHash || !verifyPassword(parsed.data.password, record.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (record.status === 'suspended') {
      return res.status(403).json({ error: 'Account is suspended. Contact an administrator.' });
    }
    const now = new Date().toISOString();
    db.usersRepo.updateUser(record.id, { lastActiveAt: now });
    const cfg = db.getConfig();
    const ttlHours = cfg.general?.sessionTtlHours || 168;
    const { rawToken, csrfToken, session } = db.sessionsRepo.createSession({
      userId: record.id,
      ttlHours,
      userAgent: String(req.headers['user-agent'] || ''),
      ipAddress: req.ip || null,
    });
    if (record.role !== 'member') {
      db.appendAudit({
        actor: record.email,
        actorRole: record.role,
        action: 'ADMIN_LOGIN',
        target: session.id,
        detail: `Session started for role ${record.role}`,
      });
    }
    setSessionCookie(res, req, rawToken, ttlHours);
    return res.json({
      token: rawToken,
      csrfToken,
      sessionId: session.id,
      user: db.sanitizeUser(record),
      permissions: cfg.rolePermissions[record.role] || [],
    });
  });

  app.post('/api/v1/auth/logout', requireAuth, (req: AuthenticatedRequest, res) => {
    if (req.authRawToken) {
      db.sessionsRepo.revokeByToken(req.authRawToken);
    }
    clearSessionCookie(res, req);
    db.appendAudit({
      actor: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'AUTH_LOGOUT',
      target: req.authSessionId || 'session',
      detail: 'User logged out and server session revoked.',
    });
    return res.json({ loggedOut: true });
  });

  app.get('/api/v1/auth/sessions', requireAuth, (req: AuthenticatedRequest, res) => {
    const sessions = db.sessionsRepo.listUserSessions(req.authUser!.id, req.authSessionId);
    return res.json({ sessions });
  });

  app.post('/api/v1/auth/sessions/:id/revoke', requireAuth, (req: AuthenticatedRequest, res) => {
    if (req.params.id === 'others') {
      db.sessionsRepo.revokeOtherSessions(req.authUser!.id, req.authSessionId);
      return res.json({ revoked: true, sessions: db.sessionsRepo.listUserSessions(req.authUser!.id, req.authSessionId) });
    }
    const status = db.sessionsRepo.revokeById(req.params.id, req.authUser!.id);
    if (status === 'not_found') return res.status(404).json({ error: 'Session not found.' });
    if (status === 'forbidden') return res.status(403).json({ error: 'Cannot revoke another user session.' });
    return res.json({ revoked: true, sessions: db.sessionsRepo.listUserSessions(req.authUser!.id, req.authSessionId) });
  });

  app.post('/api/v1/auth/change-password', requireAuth, (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(8).max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Current password and an 8+ character new password are required.' });
    }
    const rec = db.getUserRecordById(req.authUser!.id);
    if (!rec || !rec.passwordHash || !verifyPassword(parsed.data.currentPassword, rec.passwordHash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    db.usersRepo.updatePasswordHash(rec.id, hashPassword(parsed.data.newPassword));
    db.sessionsRepo.revokeOtherSessions(rec.id, req.authSessionId);
    db.appendAudit({
      actor: rec.email,
      actorRole: rec.role,
      action: 'PASSWORD_CHANGE',
      target: rec.email,
      detail: 'Password rotated and all other active sessions revoked.',
    });
    return res.json({ changed: true });
  });

  app.post('/api/v1/auth/claim-admin', authRateLimit, (req, res) => {
    const schema = z.object({
      email: z.string().email().max(120),
      name: z.string().min(2).max(100),
      password: z.string().min(8).max(128),
      passcode: z.string().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Valid admin email, name, and 8+ char password are required.' });
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      const provided = parsed.data.passcode?.trim() || '';
      const a = Buffer.from(provided);
      const b = Buffer.from(envPasscode);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return res.status(403).json({ error: 'Invalid ADMIN_PASSCODE secret.' });
      }
    } else if (db.getAdminClaimed()) {
      return res.status(409).json({
        error: 'Super Administrator credentials are already claimed. Please sign in with your password.',
      });
    }

    try {
      const admin = db.claimInitialAdmin({
        email: parsed.data.email,
        name: parsed.data.name,
        password: parsed.data.password,
      });
      const cfg = db.getConfig();
      const ttlHours = cfg.general?.sessionTtlHours || 168;
      const { rawToken, csrfToken, session } = db.sessionsRepo.createSession({
        userId: admin.id,
        ttlHours,
        userAgent: String(req.headers['user-agent'] || ''),
        ipAddress: req.ip || null,
      });
      setSessionCookie(res, req, rawToken, ttlHours);
      return res.status(201).json({
        token: rawToken,
        csrfToken,
        sessionId: session.id,
        user: db.sanitizeUser(admin),
        permissions: cfg.rolePermissions[admin.role] || [],
        adminClaimed: true,
      });
    } catch (err) {
      return res.status(409).json({ error: err instanceof Error ? err.message : 'Unable to claim admin' });
    }
  });

  app.patch('/api/v1/auth/preferences', requireAuth, (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      preferredLanguage: z.string().min(1).max(32).optional(),
      explanationLevel: z.enum(['simple', 'standard', 'advanced', 'expert']).optional(),
      analyticalMode: z.boolean().optional(),
      name: z.string().min(2).max(100).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid preference update.' });
    const updated = db.usersRepo.updateUser(req.authUser!.id, parsed.data);
    if (!updated) return res.status(404).json({ error: 'User not found' });
    return res.json({ user: db.sanitizeUser(updated) });
  });

  app.patch('/api/v1/auth/language-preferences', requireAuth, (req: AuthenticatedRequest, res) => {
    const parsed = userLanguagePreferencesSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid language preferences payload', issues: parsed.error.issues });
    }
    const cfg = db.getConfig();
    const normalized: UserLanguagePreferences = {
      ...parsed.data,
      interfaceLanguage: normalizeLanguageTag(parsed.data.interfaceLanguage, cfg.languages),
      responseLanguage: normalizeLanguageTag(parsed.data.responseLanguage, cfg.languages),
      reportLanguage: normalizeLanguageTag(parsed.data.reportLanguage, cfg.languages),
      inputLanguage: normalizeLanguageTag(parsed.data.inputLanguage, cfg.languages),
    };
    const updated = db.usersRepo.updateLanguagePreferences(req.authUser!.id, normalized);
    if (!updated) return res.status(404).json({ error: 'User not found' });
    return res.json({
      user: db.sanitizeUser(updated),
      languagePreferences: updated.languagePreferences,
    });
  });

  // ==================== KNOWLEDGE LIBRARY & PUBLIC SEARCH ====================
  app.get('/api/v1/books', (_req, res) => {
    res.json({ books: knowledgeStore.books });
  });

  app.get('/api/v1/knowledge/search', (req: AuthenticatedRequest, res) => {
    const cfg = db.getConfig();
    const q = String(req.query.q || '').trim();
    const domain = String(req.query.domain || 'all') as DomainId | 'all';
    const includeResearch =
      req.query.includeResearch === 'true' &&
      Boolean(req.authUser && hasPermission(cfg, req.authUser.role, 'ai.test'));
    const qaPrompt = cfg.prompts.find((p) => p.target === 'system_grounded_qa' && p.active);
    const threshold = req.query.threshold ? Number(req.query.threshold) : qaPrompt?.retrievalThreshold ?? 0.22;

    if (!q) {
      return res.json({
        query: '',
        insufficientEvidence: false,
        threshold,
        results: knowledgeStore.passages
          .filter((p) => (domain === 'all' || p.domain === domain) && (includeResearch || p.rightsScope !== 'research_only'))
          .slice(0, 14)
          .map((passage) => ({
            passage,
            bm25Score: 1,
            semanticScore: 1,
            combinedScore: 1,
            matchedTerms: [],
          })),
        totalCorpusPassages: knowledgeStore.passages.length,
      });
    }

    const response = knowledgeStore.searchHybrid(q, {
      domain,
      allowedRights: includeResearch
        ? ['public_domain', 'private_licensed', 'research_only']
        : ['public_domain', 'private_licensed'],
      threshold: Number.isFinite(threshold) ? threshold : 0.22,
      limit: 8,
      bm25Weight: qaPrompt?.bm25Weight ?? 0.6,
      semanticWeight: qaPrompt?.semanticWeight ?? 0.4,
    });
    return res.json(response);
  });

  app.get('/api/v1/knowledge/graph', (req, res) => {
    const domain = String(req.query.domain || 'all') as DomainId | 'all';
    res.json(knowledgeStore.getKnowledgeGraph(domain));
  });

  app.get('/api/v1/knowledge/passage/:citationId', (req, res) => {
    const passage = knowledgeStore.passages.find((p) => p.citationId === req.params.citationId);
    if (!passage) return res.status(404).json({ error: 'Citation ID not found in library' });
    return res.json({ passage });
  });

  // ==================== PERSONALIZATION INTENT ENGINE ====================
  app.post('/api/v1/personalization/plan', (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      question: z.string().max(1200).default(''),
      goalCategory: z.string().max(80).default('auto'),
      profile: birthProfileSchema,
      explicitDomains: z.array(domainEnum).optional(),
      vastuProvided: z.boolean().optional(),
      psychologyProvided: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid personalization plan payload', issues: parsed.error.issues });
    }
    const cfg = db.getConfig();
    const plan = planGoalIntent({
      question: parsed.data.question,
      goalCategory: parsed.data.goalCategory,
      profile: parsed.data.profile,
      modules: cfg.modules,
      userPlanId: activeUserPlan(req),
      explicitDomains: parsed.data.explicitDomains,
      vastuProvided: parsed.data.vastuProvided,
      psychologyProvided: parsed.data.psychologyProvided,
    });
    return res.json(plan);
  });

  // ==================== DETERMINISTIC DOMAIN CALCULATIONS ====================
  app.post('/api/v1/calculations/astrology', (req, res) => {
    const parsed = birthProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid birth details', issues: parsed.error.issues });
    }
    const cfg = db.getConfig();
    const profileWithDefault = {
      ...parsed.data,
      ayanamsa: parsed.data.ayanamsa || cfg.methodology.defaultAyanamsa,
    };
    return res.json(calculateAstrologyChart(profileWithDefault));
  });

  app.post('/api/v1/calculations/numerology', (req, res) => {
    const schema = z.object({
      fullName: z.string().min(1).max(120),
      dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      rulePack: z.enum(['pythagorean-v1', 'chaldean-v1']).optional(),
      targetYear: z.number().int().min(1900).max(2100).default(2026),
      targetMonth: z.number().int().min(1).max(12).default(12),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid numerology input', issues: parsed.error.issues });
    }
    const cfg = db.getConfig();
    return res.json(
      calculateNumerology(
        parsed.data.fullName,
        parsed.data.dateOfBirth,
        parsed.data.rulePack || cfg.methodology.defaultRulePack,
        parsed.data.targetYear,
        parsed.data.targetMonth
      )
    );
  });

  app.post('/api/v1/calculations/compatibility', (req, res) => {
    const schema = z.object({
      personA: birthProfileSchema,
      personB: birthProfileSchema,
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid compatibility profiles' });
    }
    return res.json(calculateCompatibility(parsed.data.personA, parsed.data.personB));
  });

  app.post('/api/v1/calculations/panchang', (req, res) => {
    const schema = z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      city: z.string().default('Varanasi, India'),
      latitude: z.number().min(-90).max(90).default(25.3176),
      longitude: z.number().min(-180).max(180).default(82.9739),
      timezoneOffsetHours: z.number().min(-12).max(14).default(5.5),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid Panchang input' });
    }
    return res.json(
      calculatePanchang(
        parsed.data.date,
        parsed.data.city,
        parsed.data.latitude,
        parsed.data.longitude,
        parsed.data.timezoneOffsetHours
      )
    );
  });

  app.post('/api/v1/calculations/vastu', (req, res) => {
    const schema = z.object({
      propertyType: z.enum(['Residential', 'Commercial', 'Workspace']).default('Residential'),
      entranceDirection: z.enum(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'Center']).default('NE'),
      bearingDegrees: z.number().min(0).max(360).default(45),
      placements: z
        .array(
          z.object({
            room: z.string().min(1),
            direction: z.enum(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'Center']),
          })
        )
        .default([]),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid Vastu layout payload' });
    }
    return res.json(
      evaluateVastuPlan(
        parsed.data.propertyType,
        parsed.data.entranceDirection as CompassDirection,
        parsed.data.bearingDegrees,
        parsed.data.placements
      )
    );
  });

  app.post('/api/v1/calculations/psychology', (req, res) => {
    const schema = z.object({
      responses: z.record(z.string(), z.number().min(1).max(5)),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid questionnaire responses' });
    }
    return res.json(scoreBigFiveReflection(parsed.data.responses));
  });

  // ==================== COMBINED MODULAR REPORT ORCHESTRATOR ====================
  app.post('/api/v1/analyses', async (req: AuthenticatedRequest, res) => {
    const cfg = db.getConfig();
    if (cfg.flags.maintenanceMode && (!req.authUser || req.authUser.role === 'member')) {
      return res.status(503).json({ error: 'Platform is temporarily in maintenance mode.' });
    }

    const uid = activeUserId(req);
    const planId = activeUserPlan(req);
    const plan = cfg.plans.find((p) => p.id === planId) || cfg.plans[0];
    const userRec = db.getUserById(uid);
    if (userRec && userRec.monthlyReportsUsed >= plan.monthlyReportLimit) {
      return res.status(403).json({
        error: `Monthly report quota reached (${plan.monthlyReportLimit} reports on ${plan.name}). Upgrade plan or ask an admin to adjust quota.`,
      });
    }

    const schema = z.object({
      profile: birthProfileSchema,
      selectedSystems: z.array(domainEnum).default([]),
      goalCategory: z.string().max(80).optional(),
      question: z.string().max(1200).optional(),
      presetId: z.enum(['quick_overview', 'essential', 'detailed', 'advanced', 'complete', 'custom']).optional(),
      customSectionIds: z.array(z.string()).optional(),
      explanationLevel: z.enum(['simple', 'standard', 'advanced', 'expert']).optional(),
      analyticalMode: z.boolean().optional(),
      language: z.string().min(1).max(32).optional(),
      numerologyRulePack: z.enum(['pythagorean-v1', 'chaldean-v1']).optional(),
      vastuEntrance: z.enum(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'Center']).optional(),
      vastuBearing: z.number().min(0).max(360).optional(),
      psychologyResponses: z.record(z.string(), z.number().min(1).max(5)).optional(),
      useAiSynthesis: z.boolean().default(false),
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid Combined Analysis request', issues: parsed.error.issues });
    }

    const activePrompt = cfg.prompts.find((p) => p.target === 'combined_synthesis' && p.active);
    const resolvedReportLang = normalizeLanguageTag(
      parsed.data.language || userRec?.languagePreferences?.reportLanguage || userRec?.preferredLanguage || 'en',
      cfg.languages
    );

    const baseAnalysis = buildDeterministicCombinedAnalysis(
      {
        ...parsed.data,
        language: resolvedReportLang,
        customSectionIds: parsed.data.customSectionIds as never,
        methodology: cfg.methodology,
        modulesConfig: cfg.modules,
        presetsConfig: cfg.reportPresets,
        userPlanId: planId,
        promptVersionLabel: activePrompt?.label || 'Deterministic Engine',
        modelUsed: parsed.data.useAiSynthesis ? activePrompt?.model || cfg.ai?.defaultModel || 'gemini-4-hydrogen' : 'deterministic-ts-engine',
      },
      knowledgeStore
    );

    if (parsed.data.useAiSynthesis && cfg.flags.enableAiSynthesis) {
      try {
        const domainText = baseAnalysis.perDomainInsights
          .map((d) => `${d.title}: Obs=${d.observation} | Trad=${d.traditional}`)
          .join('\n');
        const aiResult = await generateCombinedThreeLensSynthesis(
          parsed.data.profile.name,
          domainText,
          baseAnalysis.citations,
          {
            promptConfig: activePrompt,
            explanationLevel: baseAnalysis.modularReport?.explanationLevel,
            analyticalMode: baseAnalysis.modularReport?.analyticalMode,
            language: resolvedReportLang,
            languagesCatalog: cfg.languages,
            goalSummary: baseAnalysis.modularReport?.goalPlan.goalCategory,
          }
        );
        const telemetry = db.recordTelemetry({
          userId: req.authUser?.id ?? null,
          operation: 'combined_synthesis',
          module: 'Combined Studio',
          provider: aiResult.usage.provider,
          model: aiResult.usage.modelUsed,
          promptVersionId: activePrompt?.id || 'prm-synth-v1',
          correlationId: aiResult.usage.correlationId,
          inputTokens: aiResult.usage.inputTokens,
          outputTokens: aiResult.usage.outputTokens,
          totalTokens: aiResult.usage.totalTokens,
          tokenUsageAvailable: aiResult.usage.tokenUsageAvailable,
          latencyMs: aiResult.usage.latencyMs,
          status: 'success',
        });

        baseAnalysis.threeLensSummary = aiResult.threeLens;
        baseAnalysis.aiSynthesisUsed = true;
        if (baseAnalysis.modularReport) {
          baseAnalysis.modularReport.methodologySnapshot.modelUsed = aiResult.usage.modelUsed;
          baseAnalysis.modularReport.telemetryCostUsd = telemetry.estimatedCostUsd ?? undefined;
          baseAnalysis.modularReport.tokensUsed = telemetry.totalTokens ?? undefined;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'AI synthesis unavailable';
        const ge = err instanceof GeminiCallError ? err : null;
        baseAnalysis.aiSynthesisError = msg;
        db.recordTelemetry({
          userId: req.authUser?.id ?? null,
          operation: 'combined_synthesis',
          module: 'Combined Studio',
          provider: 'google-genai',
          model: ge?.modelUsed || activePrompt?.model || cfg.ai?.defaultModel || 'gemini-4-hydrogen',
          promptVersionId: activePrompt?.id || 'prm-synth-v1',
          correlationId: ge?.correlationId || crypto.randomUUID(),
          inputTokens: null,
          outputTokens: null,
          totalTokens: null,
          tokenUsageAvailable: false,
          latencyMs: ge?.latencyMs ?? 0,
          status: 'failed',
          errorCategory: ge?.errorCategory || categorizeAiError(err),
          errorMessage: msg.slice(0, 220),
        });
      }
    }

    if (userRec) {
      db.usersRepo.updateUser(uid, { monthlyReportsUsed: userRec.monthlyReportsUsed + 1 });
    }

    return res.json(baseAnalysis);
  });

  // ==================== CITATION-GROUNDED AI RESEARCH CHAT ====================
  app.post('/api/v1/chat/messages', async (req: AuthenticatedRequest, res) => {
    const cfg = db.getConfig();
    if (cfg.flags.maintenanceMode && (!req.authUser || req.authUser.role === 'member')) {
      return res.status(503).json({ error: 'Platform is temporarily in maintenance mode.' });
    }

    const uid = activeUserId(req);
    const planId = activeUserPlan(req);
    const plan = cfg.plans.find((p) => p.id === planId) || cfg.plans[0];
    const userRec = db.getUserById(uid);
    if (userRec && userRec.monthlyAiTokensUsed >= plan.monthlyTokenLimit) {
      return res.status(403).json({ error: `Monthly AI token limit (${plan.monthlyTokenLimit}) reached for plan ${plan.name}.` });
    }

    const maxChars = cfg.flags.maxPromptChars || 1600;
    const schema = z.object({
      question: z.string().min(2).max(maxChars),
      domain: z.enum([
        'all', 'astrology', 'numerology', 'vastu', 'palmistry', 'samudrika',
        'lalkitab', 'psychology', 'panchang', 'gemstones', 'scriptures',
      ]).default('all'),
      activeProfileSummary: z.string().max(400).optional(),
      explanationLevel: z.enum(['simple', 'standard', 'advanced', 'expert']).optional(),
      analyticalMode: z.boolean().optional(),
      language: z.string().min(1).max(32).optional(),
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid chat message payload' });
    }

    const qaPrompt = cfg.prompts.find((p) => p.target === 'system_grounded_qa' && p.active);
    const requestedResponseLang = normalizeLanguageTag(
      parsed.data.language || userRec?.languagePreferences?.responseLanguage || userRec?.preferredLanguage || 'en',
      cfg.languages
    );

    const search = knowledgeStore.searchHybrid(parsed.data.question, {
      domain: parsed.data.domain,
      limit: 5,
      threshold: qaPrompt?.retrievalThreshold ?? 0.22,
      bm25Weight: qaPrompt?.bm25Weight ?? 0.6,
      semanticWeight: qaPrompt?.semanticWeight ?? 0.4,
    });

    if (search.insufficientEvidence) {
      return res.json({
        id: `msg-${Date.now()}`,
        role: 'assistant',
        timestamp: new Date().toISOString(),
        responseLanguage: requestedResponseLang,
        insufficientEvidence: true,
        content:
          'Insufficient evidence in the curated library: no approved primary texts or peer-reviewed behavioral passages match this query cleanly. Try narrowing your question to Vedic scriptures, Jyotish, Lal Kitab, Vastu, Numerology, Samudrika, Panchang, Gemstones, or Big Five psychology.',
        citations: [],
      });
    }

    const passages = search.results.map((r) => r.passage);

    try {
      const grounded = await generateGroundedLibraryAnswer(
        parsed.data.question,
        passages,
        parsed.data.activeProfileSummary,
        {
          promptConfig: qaPrompt,
          explanationLevel: parsed.data.explanationLevel || userRec?.explanationLevel || 'standard',
          analyticalMode: parsed.data.analyticalMode ?? userRec?.analyticalMode ?? false,
          language: requestedResponseLang,
          languagesCatalog: cfg.languages,
        }
      );
      const citations = passages
        .filter((p) => grounded.citedIds.includes(p.citationId))
        .map((p) => {
          const baseLang = requestedResponseLang.split('-')[0];
          const localized = p.localizedSummaries?.[requestedResponseLang] || p.localizedSummaries?.[baseLang];
          return {
            citationId: p.citationId,
            bookTitle: p.bookTitle,
            author: p.author,
            originalLanguage: p.originalLanguage || 'English/Sanskrit',
            pageNumber: p.pageNumber,
            chapter: p.chapter,
            verseOrSection: p.verseOrSection,
            snippet: p.englishText,
            translatedSnippet: localized,
            isTranslated: Boolean(localized || baseLang !== 'en'),
          };
        });

      db.recordTelemetry({
        userId: req.authUser?.id ?? null,
        operation: 'chat_qa',
        module: 'Ask Library',
        provider: grounded.usage.provider,
        model: grounded.usage.modelUsed,
        promptVersionId: qaPrompt?.id || 'prm-qa-v1',
        correlationId: grounded.usage.correlationId,
        inputTokens: grounded.usage.inputTokens,
        outputTokens: grounded.usage.outputTokens,
        totalTokens: grounded.usage.totalTokens,
        tokenUsageAvailable: grounded.usage.tokenUsageAvailable,
        latencyMs: grounded.usage.latencyMs,
        status: 'success',
      });

      return res.json({
        id: `msg-${Date.now()}`,
        role: 'assistant',
        timestamp: new Date().toISOString(),
        insufficientEvidence: false,
        content: grounded.answer,
        citations,
        threeLensBreakdown: grounded.threeLensBreakdown,
        modelUsed: grounded.modelUsed,
        responseLanguage: grounded.responseLanguage,
        usedFallbackLanguage: grounded.usedFallbackLanguage,
        languageNotice: grounded.languageNotice,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini synthesis request failed';
      const ge = err instanceof GeminiCallError ? err : null;
      db.recordTelemetry({
        userId: req.authUser?.id ?? null,
        operation: 'chat_qa',
        module: 'Ask Library',
        provider: 'google-genai',
        model: ge?.modelUsed || qaPrompt?.model || cfg.ai?.defaultModel || 'gemini-4-hydrogen',
        promptVersionId: qaPrompt?.id || 'prm-qa-v1',
        correlationId: ge?.correlationId || crypto.randomUUID(),
        inputTokens: null,
        outputTokens: null,
        totalTokens: null,
        tokenUsageAvailable: false,
        latencyMs: ge?.latencyMs ?? 0,
        status: 'failed',
        errorCategory: ge?.errorCategory || categorizeAiError(err),
        errorMessage: message.slice(0, 220),
      });
      return res.status(502).json({
        error: message,
        retrievedPassages: passages.map((p) => ({
          citationId: p.citationId,
          bookTitle: p.bookTitle,
          chapter: p.chapter,
          verseOrSection: p.verseOrSection,
          snippet: p.englishText,
        })),
      });
    }
  });

  // ==================== USER WORKSPACE (SQLITE OWNED & ISOLATED PER USER) ====================
  app.get('/api/v1/workspace', (req: AuthenticatedRequest, res) => {
    const uid = activeUserId(req);
    res.json({
      birthProfiles: db.workspaceRepo.getProfiles(uid),
      bookmarks: db.workspaceRepo.getBookmarks(uid),
      savedReports: db.workspaceRepo.getReports(uid),
      habitLogs: db.workspaceRepo.getHabits(uid),
      consentSettings: db.workspaceRepo.getConsent(uid),
      supportTickets: db.workspaceRepo.getTicketsForUser(uid),
    });
  });

  app.post('/api/v1/workspace/profiles', (req: AuthenticatedRequest, res) => {
    const parsed = birthProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid profile data', issues: parsed.error.issues });
    }
    const uid = activeUserId(req);
    try {
      const { created, profile } = db.workspaceRepo.upsertProfile(uid, parsed.data as BirthProfileInput);
      return res.status(created ? 201 : 200).json({
        profile,
        birthProfiles: db.workspaceRepo.getProfiles(uid),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save profile';
      if (msg.startsWith('FORBIDDEN:')) {
        return res.status(403).json({ error: 'Cannot overwrite another user profile.' });
      }
      return res.status(400).json({ error: msg });
    }
  });

  app.delete('/api/v1/workspace/profiles/:id', (req: AuthenticatedRequest, res) => {
    const uid = activeUserId(req);
    const status = db.workspaceRepo.deleteProfile(uid, req.params.id);
    if (status === 'not_found') return res.status(404).json({ error: 'Profile not found' });
    if (status === 'forbidden') return res.status(403).json({ error: 'Cannot delete another user profile' });
    return res.json({
      deleted: true,
      birthProfiles: db.workspaceRepo.getProfiles(uid),
    });
  });

  app.get('/api/v1/workspace/profiles/:id/export', (req: AuthenticatedRequest, res) => {
    const uid = activeUserId(req);
    const found = db.workspaceRepo.getProfileById(req.params.id, uid);
    if (found.status === 'not_found') return res.status(404).json({ error: 'Profile not found' });
    if (found.status === 'forbidden') return res.status(403).json({ error: 'Cannot export another user profile' });
    res.setHeader('Content-Disposition', `attachment; filename="${found.profile!.id}.json"`);
    return res.json(found.profile);
  });

  app.post('/api/v1/workspace/bookmarks/toggle', (req: AuthenticatedRequest, res) => {
    const schema = z.object({ citationId: z.string().min(2) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid citationId' });
    const uid = activeUserId(req);
    const bookmarks = db.workspaceRepo.toggleBookmark(uid, parsed.data.citationId);
    return res.json({ bookmarks });
  });

  app.get('/api/v1/workspace/reports/:id', (req: AuthenticatedRequest, res) => {
    const uid = activeUserId(req);
    const found = db.workspaceRepo.getReportById(uid, req.params.id);
    if (found.status === 'not_found') return res.status(404).json({ error: 'Report not found' });
    if (found.status === 'forbidden') return res.status(403).json({ error: 'Cannot view another user report' });
    return res.json({ report: found.report });
  });

  app.delete('/api/v1/workspace/reports/:id', (req: AuthenticatedRequest, res) => {
    const uid = activeUserId(req);
    const status = db.workspaceRepo.deleteReport(uid, req.params.id);
    if (status === 'not_found') return res.status(404).json({ error: 'Report not found' });
    if (status === 'forbidden') return res.status(403).json({ error: 'Cannot delete another user report' });
    return res.json({ deleted: true, savedReports: db.workspaceRepo.getReports(uid) });
  });

  app.post('/api/v1/workspace/reports', (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      parentReportId: z.string().optional(),
      profileId: z.string().optional(),
      title: z.string().min(2).max(160),
      type: z.enum(['Combined Analysis', 'Astrology Kundali', 'Numerology', 'Vastu Audit', 'Compatibility', 'Research Note']),
      summary: z.string().min(4).max(1600),
      systems: z.array(domainEnum),
      citationIds: z.array(z.string()).default([]),
      payload: z.unknown().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid report payload' });

    const uid = activeUserId(req);
    const cfg = db.getConfig();
    const modPayload = parsed.data.payload as {
      modularReport?: {
        presetId: NonNullable<SavedReport['versions']>[number]['presetId'];
        explanationLevel: NonNullable<SavedReport['versions']>[number]['explanationLevel'];
        methodologySnapshot?: { methodologyVersion?: string };
      };
    } | undefined;
    const pinnedMethodology =
      modPayload?.modularReport?.methodologySnapshot?.methodologyVersion || cfg.methodology.version;
    const activePrompt = cfg.prompts.find((p) => p.target === 'combined_synthesis' && p.active);

    if (parsed.data.parentReportId) {
      const lookup = db.workspaceRepo.getReportById(uid, parsed.data.parentReportId);
      if (lookup.status === 'forbidden') {
        return res.status(403).json({ error: 'Cannot append revision to another user report.' });
      }
      if (lookup.status === 'ok' && lookup.report) {
        const existing = lookup.report;
        const nextVer = (existing.versions?.length || 1) + 1;
        existing.versions = existing.versions || [
          {
            version: 1,
            createdAt: existing.createdAt,
            note: 'Initial baseline snapshot',
            presetId: 'essential',
            explanationLevel: 'standard',
            summary: existing.summary,
          },
        ];
        existing.versions.unshift({
          version: nextVer,
          createdAt: new Date().toISOString(),
          note: `Updated under methodology v${pinnedMethodology}`,
          presetId: modPayload?.modularReport?.presetId || 'essential',
          explanationLevel: modPayload?.modularReport?.explanationLevel || 'standard',
          summary: parsed.data.summary,
          payload: modPayload?.modularReport as never,
        });
        existing.summary = parsed.data.summary;
        existing.payload = parsed.data.payload;
        db.workspaceRepo.saveReport(uid, existing);
        return res.status(200).json({
          report: existing,
          savedReports: db.workspaceRepo.getReports(uid),
        });
      }
    }

    const report: SavedReport = {
      id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      ownerUserId: uid,
      profileId: parsed.data.profileId,
      title: parsed.data.title,
      type: parsed.data.type,
      createdAt: new Date().toISOString(),
      originalLanguage: normalizeLanguageTag(
        (parsed.data.payload as { modularReport?: { language?: string } } | undefined)?.modularReport?.language || 'en'
      ),
      summary: parsed.data.summary,
      systems: parsed.data.systems,
      citationIds: parsed.data.citationIds,
      methodologyVersion: pinnedMethodology,
      promptVersionId: activePrompt?.id,
      payload: parsed.data.payload,
      versions: [
        {
          version: 1,
          createdAt: new Date().toISOString(),
          note: `Pinned methodology v${pinnedMethodology}`,
          presetId: modPayload?.modularReport?.presetId || 'essential',
          explanationLevel: modPayload?.modularReport?.explanationLevel || 'standard',
          summary: parsed.data.summary,
          payload: modPayload?.modularReport as never,
        },
      ],
    };
    db.workspaceRepo.saveReport(uid, report);
    return res.status(201).json({
      report,
      savedReports: db.workspaceRepo.getReports(uid),
    });
  });

  app.post('/api/v1/workspace/reports/:id/translate', async (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      targetLanguage: z.string().min(2).max(24),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Valid targetLanguage code is required.' });

    const uid = activeUserId(req);
    const lookup = db.workspaceRepo.getReportById(uid, req.params.id);
    if (lookup.status === 'not_found' || !lookup.report) {
      return res.status(404).json({ error: 'Saved report not found.' });
    }
    if (lookup.status === 'forbidden') {
      return res.status(403).json({ error: 'Cannot translate another user report.' });
    }

    const report = lookup.report;
    const cfg = db.getConfig();
    const targetCode = normalizeLanguageTag(parsed.data.targetLanguage, cfg.languages);
    const modReport = (report.payload as { modularReport?: ModularReportPayload } | undefined)?.modularReport;
    const origSections = modReport?.sections;

    let translatedTitle = report.title;
    let translatedSummary = report.summary;
    let translatedSections = origSections;
    let usedFallback = false;

    try {
      const aiRes = await translateReportContentWithAi({
        title: report.title,
        summary: report.summary,
        sections: origSections,
        targetLanguage: targetCode,
        catalog: cfg.languages,
      });
      translatedTitle = aiRes.title;
      translatedSummary = aiRes.summary;
      translatedSections = aiRes.sections;
    } catch {
      const fallback = deterministicTranslateReportFallback(report.title, report.summary, origSections, targetCode);
      translatedTitle = fallback.title;
      translatedSummary = fallback.summary;
      translatedSections = fallback.sections;
      usedFallback = true;
    }

    const entry: SavedReportTranslation = {
      languageCode: targetCode,
      translatedAt: new Date().toISOString(),
      translatedBy: usedFallback ? 'deterministic-section-translator' : 'gemini-4-hydrogen',
      isTranslation: true,
      title: translatedTitle,
      summary: translatedSummary,
      sections: translatedSections,
    };

    report.translations = {
      ...(report.translations || {}),
      [targetCode]: entry,
    };
    db.workspaceRepo.saveReport(uid, report);

    return res.json({
      translation: entry,
      report,
      savedReports: db.workspaceRepo.getReports(uid),
      usedFallback,
    });
  });

  app.post('/api/v1/workspace/habits', (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      cue: z.string().min(2),
      routine: z.string().min(2),
      completed: z.boolean().default(true),
      reflection: z.string().default(''),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid habit log entry' });
    const uid = activeUserId(req);
    const entry: HabitLogEntry = {
      id: `hab-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      ownerUserId: uid,
      date: new Date().toISOString().slice(0, 10),
      ...parsed.data,
    };
    db.workspaceRepo.addHabit(uid, entry);
    return res.status(201).json({
      entry,
      habitLogs: db.workspaceRepo.getHabits(uid),
    });
  });

  app.delete('/api/v1/workspace/habits/:id', (req: AuthenticatedRequest, res) => {
    const uid = activeUserId(req);
    const status = db.workspaceRepo.deleteHabit(uid, req.params.id);
    if (status === 'not_found') return res.status(404).json({ error: 'Habit log not found' });
    if (status === 'forbidden') return res.status(403).json({ error: 'Cannot delete another user habit log' });
    return res.json({ deleted: true, habitLogs: db.workspaceRepo.getHabits(uid) });
  });

  app.patch('/api/v1/workspace/settings', (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      biometricsOptIn: z.boolean().optional(),
      retainCalculations: z.boolean().optional(),
      defaultAyanamsa: z.enum(['lahiri', 'raman', 'kp']).optional(),
      defaultChartStyle: z.enum(['north', 'south']).optional(),
      defaultRulePack: z.enum(['pythagorean-v1', 'chaldean-v1']).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid settings update' });
    const uid = activeUserId(req);
    const consentSettings = db.workspaceRepo.updateConsent(uid, parsed.data);
    return res.json({ consentSettings });
  });

  app.post('/api/v1/workspace/plans/activate', (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      planId: z.enum(['seeker', 'scholar', 'institution']),
      couponCode: z.string().max(40).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid plan selection' });
    const cfg = db.getConfig();
    const plan = cfg.plans.find((p) => p.id === parsed.data.planId && p.active);
    if (!plan) return res.status(404).json({ error: 'Plan unavailable' });

    let appliedCoupon: { code: string; discountPercent: number; trialExtensionDays: number } | null = null;
    if (parsed.data.couponCode?.trim()) {
      const codeUpper = parsed.data.couponCode.trim().toUpperCase();
      const coupon = cfg.coupons.find(
        (c) => c.code.toUpperCase() === codeUpper && c.active && c.usedCount < c.maxUses
      );
      if (!coupon) {
        return res.status(400).json({ error: 'Coupon code is invalid, inactive, or exhausted.' });
      }
      db.updateConfig(
        (draft) => {
          const target = draft.coupons.find((c) => c.code.toUpperCase() === codeUpper);
          if (target) target.usedCount += 1;
        },
        req.authUser?.email || 'explorer@observatory.local',
        req.authUser?.role || 'member',
        `Coupon "${coupon.code}" redeemed`,
        'coupons'
      );
      appliedCoupon = {
        code: coupon.code,
        discountPercent: coupon.discountPercent,
        trialExtensionDays: coupon.trialExtensionDays,
      };
    }

    const uid = activeUserId(req);
    const updatedUser = db.usersRepo.updateUser(uid, { planId: plan.id });
    return res.json({
      planId: plan.id,
      plan,
      appliedCoupon,
      user: updatedUser ? db.sanitizeUser(updatedUser) : null,
    });
  });

  app.post('/api/v1/workspace/support', (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      subject: z.string().min(3).max(140),
      message: z.string().min(5).max(1200),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Subject and message required.' });
    const uid = activeUserId(req);
    const ticket = db.workspaceRepo.createTicket({
      id: `tkt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId: uid,
      userEmail: req.authUser?.email || 'explorer@observatory.local',
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: 'open',
      createdAt: new Date().toISOString(),
    });
    return res.status(201).json({ ticket });
  });

  app.delete('/api/v1/workspace/data', (req: AuthenticatedRequest, res) => {
    const uid = activeUserId(req);
    db.workspaceRepo.clearUserData(uid);
    return res.json({
      cleared: true,
      workspace: {
        birthProfiles: db.workspaceRepo.getProfiles(uid),
        bookmarks: [],
        savedReports: [],
        habitLogs: [],
        consentSettings: db.workspaceRepo.getConsent(uid),
      },
    });
  });

  // ==================== ADMIN KNOWLEDGE INGESTION (RBAC PROTECTED) ====================
  app.post('/api/v1/libraries/uploads', requirePermission('knowledge.manage'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      title: z.string().min(2).max(160),
      sanskritTitle: z.string().max(160).optional(),
      author: z.string().min(2).max(120),
      publisher: z.string().max(120).optional(),
      edition: z.string().max(80).optional(),
      tradition: z.string().min(2).max(120),
      domain: domainEnum,
      collectionId: z.string().optional(),
      language: z.string().min(2).max(40).default('English'),
      rightsScope: z.enum(['public_domain', 'private_licensed', 'research_only']).default('private_licensed'),
      sourceReliability: z
        .enum(['primary_canonical', 'critical_edition', 'modern_commentary', 'peer_reviewed', 'unverified_upload'])
        .optional(),
      fileFormat: z.enum(['txt', 'md', 'json', 'pdf', 'docx', 'epub']).optional(),
      rawContent: z.string().min(5).max(150000),
      ocrConfidence: z.number().min(0.4).max(1).optional(),
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid upload metadata or text payload', issues: parsed.error.issues });
    }

    const start = Date.now();
    const extracted = knowledgeStore.extractReadableText(parsed.data.rawContent, parsed.data.fileFormat || 'txt');
    if (extracted.trim().length < 25) {
      const jobId = `job-${Date.now()}`;
      const errorMsg = 'Extracted text was shorter than 25 usable characters (possibly scanned/encrypted binary).';
      db.knowledgeRepo.recordIngestion({
        id: jobId,
        title: parsed.data.title,
        domain: parsed.data.domain,
        fileFormat: parsed.data.fileFormat || 'txt',
        status: 'failed',
        error: errorMsg,
        attempts: 1,
        actor: req.authUser!.email,
        rawContent: parsed.data.rawContent,
      });
      db.recordTelemetry({
        userId: req.authUser!.id,
        operation: 'ingestion',
        module: 'Knowledge Ingestion',
        provider: 'local-ocr-chunker',
        model: 'sha256-chunker',
        promptVersionId: 'none',
        correlationId: crypto.randomUUID(),
        inputTokens: null,
        outputTokens: null,
        totalTokens: null,
        tokenUsageAvailable: false,
        latencyMs: Date.now() - start,
        status: 'failed',
        errorCategory: 'validation_error',
        errorMessage: errorMsg,
      });
      return res.status(422).json({
        error: errorMsg,
        failedJob: db.knowledgeRepo.getFailedJobById(jobId),
      });
    }

    const result = knowledgeStore.ingestBookDocument({
      ...parsed.data,
      actor: req.authUser!.email,
    });
    db.save();
    db.knowledgeRepo.recordIngestion({
      id: `ing-${Date.now()}`,
      bookId: result.book.id,
      title: result.book.title,
      domain: result.book.domain,
      fileFormat: parsed.data.fileFormat || 'txt',
      sha256: result.book.sha256,
      status: result.deduplicated ? 'deduplicated' : 'completed',
      actor: req.authUser!.email,
    });
    return res.status(result.deduplicated ? 200 : 201).json(result);
  });

  app.patch('/api/v1/admin/books/:id/review', requirePermission('knowledge.manage'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      decision: z.enum(['approved_published', 'rejected', 'archived']),
      updatedSummary: z.string().max(400).optional(),
      rightsScope: z.enum(['public_domain', 'private_licensed', 'research_only']).optional(),
      sourceReliability: z
        .enum(['primary_canonical', 'critical_edition', 'modern_commentary', 'peer_reviewed', 'unverified_upload'])
        .optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid review decision payload' });
    }
    const updated = knowledgeStore.reviewBookDocument(
      req.params.id,
      parsed.data.decision,
      parsed.data.updatedSummary,
      req.authUser?.email || 'Reviewer',
      {
        rightsScope: parsed.data.rightsScope,
        sourceReliability: parsed.data.sourceReliability,
      }
    );
    if (!updated) {
      return res.status(404).json({ error: 'Book not found' });
    }
    db.save();
    return res.json({ book: updated });
  });

  app.post('/api/v1/admin/collections', requirePermission('knowledge.manage'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      name: z.string().min(2).max(100),
      domain: domainEnum,
      description: z.string().max(300),
      defaultRights: z.enum(['public_domain', 'private_licensed', 'research_only']),
      enabled: z.boolean().default(true),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid collection payload' });
    const col: KnowledgeCollection = {
      id: `col-${Date.now()}`,
      ...parsed.data,
    };
    db.knowledgeRepo.createCollection(col);
    db.appendAudit({
      actor: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'CREATE_COLLECTION',
      target: col.name,
      detail: `${col.domain} (${col.defaultRights})`,
    });
    return res.status(201).json({ collection: col, collections: db.getCollections() });
  });

  app.get('/api/v1/admin/jobs/failed', requirePermission('knowledge.read'), (_req, res) => {
    res.json({ jobs: db.listFailedJobs() });
  });

  app.post('/api/v1/admin/jobs/:id/retry', requirePermission('knowledge.manage'), (req: AuthenticatedRequest, res) => {
    const job = db.knowledgeRepo.getFailedJobById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Failed job not found' });
    const overrideText = typeof req.body?.rawContent === 'string' ? req.body.rawContent : job.rawContent;
    if (overrideText.trim().length < 25) {
      db.knowledgeRepo.incrementJobAttempt(job.id);
      return res.status(422).json({
        error: 'Retry text still below minimum 25 characters.',
        job: db.knowledgeRepo.getFailedJobById(job.id),
      });
    }
    const result = knowledgeStore.ingestBookDocument({
      title: job.title,
      author: 'Retried Upload',
      tradition: 'Curated Upload',
      domain: job.domain,
      language: 'English',
      rightsScope: 'private_licensed',
      rawContent: overrideText,
      actor: req.authUser!.email,
    });
    db.save();
    db.knowledgeRepo.markJobRetriedSuccess(job.id, result.book.id);
    return res.json({ retried: true, result });
  });

  // ==================== ADMIN TELEMETRY, PRICING, CONFIG, USERS, AUDIT ====================
  app.get('/api/v1/admin/overview', requirePermission('config.read'), (_req, res) => {
    const users = db.usersRepo.listAll();
    const cfg = db.getConfig();
    const tel = db.usageRepo.queryTelemetry({ limit: 50 });
    const planDist: Record<string, number> = { seeker: 0, scholar: 0, institution: 0 };
    users.forEach((u) => {
      planDist[u.planId] = (planDist[u.planId] || 0) + 1;
    });

    res.json({
      kpis: {
        totalUsers: users.length,
        activeUsers: users.filter((u) => u.status === 'active').length,
        billingIntegrated: false,
        estimatedMrrUsd: null,
        totalReportsGenerated: db.workspaceRepo.countAllReports(),
        totalTokens: tel.summary.totalTokens,
        totalCostUsd: tel.summary.estimatedCostUsd,
        avgLatencyMs: tel.summary.avgLatencyMs,
        tokensAvailableCount: tel.summary.tokensAvailableCount,
        totalAiRequests: tel.summary.totalRequests,
        failedAiCalls: tel.summary.failedRequests,
        failedJobs: db.listFailedJobs().length,
        booksIndexed: knowledgeStore.books.length,
        pendingOcrBooks: knowledgeStore.books.filter((b) => b.status === 'needs_review').length,
        configVersion: cfg.configVersion,
      },
      planDistribution: planDist,
      recentTelemetry: tel.events.slice(0, 25),
      collections: db.getCollections(),
      failedIngestionJobs: db.listFailedJobs(),
      configHistory: db.getConfigHistory(25).map((h) => ({
        versionId: h.versionId,
        version: h.version,
        domain: h.domain || 'all',
        savedAt: h.savedAt,
        savedBy: h.savedBy,
        summary: h.summary,
        validationOk: h.validationOk ?? true,
      })),
    });
  });

  app.get('/api/v1/admin/telemetry', requirePermission('telemetry.read'), (req, res) => {
    const result = db.usageRepo.queryTelemetry({
      from: req.query.from ? String(req.query.from) : undefined,
      to: req.query.to ? String(req.query.to) : undefined,
      model: req.query.model ? String(req.query.model) : undefined,
      provider: req.query.provider ? String(req.query.provider) : undefined,
      module: req.query.module ? String(req.query.module) : undefined,
      operation: req.query.operation ? String(req.query.operation) : undefined,
      userId: req.query.userId ? String(req.query.userId) : undefined,
      status: req.query.status ? String(req.query.status) : undefined,
      limit: req.query.limit ? Number(req.query.limit) : 100,
    });
    res.json({
      ...result,
      pricing: db.usageRepo.listPricing(),
    });
  });

  app.get('/api/v1/admin/pricing', requirePermission('telemetry.read'), (_req, res) => {
    res.json({ pricing: db.usageRepo.listPricing() });
  });

  app.post('/api/v1/admin/pricing', requirePermission('ai.models.manage'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      version: z.string().min(2).max(40),
      provider: z.string().min(2).max(60).default('google-genai'),
      model: z.string().min(2).max(80),
      inputPer1mUsd: z.number().min(0).max(500),
      outputPer1mUsd: z.number().min(0).max(500),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid model pricing payload', issues: parsed.error.issues });
    }
    const created = db.usageRepo.createPricingVersion({
      version: parsed.data.version,
      provider: parsed.data.provider,
      model: parsed.data.model,
      inputPer1mUsd: parsed.data.inputPer1mUsd,
      outputPer1mUsd: parsed.data.outputPer1mUsd,
      updatedBy: req.authUser!.email,
    });
    db.appendAudit({
      actor: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'MODEL_PRICING_UPDATE',
      target: `${created.provider}:${created.model} (${created.version})`,
      detail: `In=$${created.inputPer1mUsd}/1M, Out=$${created.outputPer1mUsd}/1M`,
    });
    return res.status(201).json({ pricing: created, allPricing: db.usageRepo.listPricing() });
  });

  app.get('/api/v1/admin/config', requirePermission('config.read'), (_req, res) => {
    res.json({ config: db.getConfig() });
  });

  app.get('/api/v1/admin/config/versions', requirePermission('config.read'), (req, res) => {
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 35));
    const domainFilter = req.query.domain ? String(req.query.domain) : null;
    const versions = db
      .getConfigHistory(limit)
      .filter((v) => !domainFilter || v.domain === domainFilter)
      .map((v) => ({
        versionId: v.versionId,
        version: v.version,
        domain: v.domain || 'all',
        savedAt: v.savedAt,
        savedBy: v.savedBy,
        summary: v.summary,
        validationOk: v.validationOk ?? true,
      }));
    res.json({ versions });
  });

  const validateDomainMutationPermission = (
    cfg: PlatformConfig,
    role: AdminRole,
    domain: ConfigDomainKey
  ): boolean => {
    if (domain === 'rolePermissions') return hasPermission(cfg, role, 'users.roles.manage');
    if (domain === 'prompts') return hasPermission(cfg, role, 'ai.prompts.manage');
    if (domain === 'ai') return hasPermission(cfg, role, 'ai.models.manage');
    if (domain === 'methodology') return hasPermission(cfg, role, 'methodologies.manage');
    if (domain === 'plans' || domain === 'coupons') return hasPermission(cfg, role, 'subscriptions.manage');
    if (domain === 'modules' || domain === 'reportPresets') return hasPermission(cfg, role, 'modules.manage');
    if (domain === 'languages') return hasPermission(cfg, role, 'languages.manage');
    return hasPermission(cfg, role, 'config.update');
  };

  app.post('/api/v1/admin/config/:domain/preview', requirePermission('config.update'), (req: AuthenticatedRequest, res) => {
    const domain = req.params.domain as ConfigDomainKey;
    if (!CONFIG_DOMAINS.includes(domain)) {
      return res.status(400).json({ error: `Unsupported configuration domain "${req.params.domain}".` });
    }
    const cfg = db.getConfig();
    if (!validateDomainMutationPermission(cfg, req.authUser!.role, domain)) {
      return res.status(403).json({ error: `Role "${req.authUser!.role}" lacks permission for domain "${domain}".` });
    }
    const payload = req.body && typeof req.body === 'object' && 'value' in req.body ? req.body.value : req.body;
    const schema = CONFIG_DOMAIN_SCHEMAS[domain];
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      return res.status(400).json({ valid: false, error: `Schema validation failed for "${domain}"`, issues: parsed.error.issues });
    }
    const prevJson = JSON.stringify((cfg as unknown as Record<string, unknown>)[domain]);
    const nextJson = JSON.stringify(parsed.data);
    return res.json({
      valid: true,
      domain,
      currentVersion: cfg.configVersion,
      nextVersion: cfg.configVersion + 1,
      changed: prevJson !== nextJson,
      validatedValue: parsed.data,
    });
  });

  app.put('/api/v1/admin/config/:domain', requirePermission('config.update'), (req: AuthenticatedRequest, res) => {
    const domain = req.params.domain as ConfigDomainKey;
    if (!CONFIG_DOMAINS.includes(domain)) {
      return res.status(400).json({ error: `Unsupported configuration domain "${req.params.domain}".` });
    }
    const cfg = db.getConfig();
    if (!validateDomainMutationPermission(cfg, req.authUser!.role, domain)) {
      return res.status(403).json({ error: `Role "${req.authUser!.role}" lacks permission to update "${domain}".` });
    }
    const hasWrapper = req.body && typeof req.body === 'object' && 'value' in req.body;
    const payload = hasWrapper ? req.body.value : req.body;
    const expectedVersion =
      hasWrapper && typeof req.body.expectedVersion === 'number' ? req.body.expectedVersion : undefined;
    const summary =
      hasWrapper && typeof req.body.summary === 'string' && req.body.summary.trim()
        ? req.body.summary.trim().slice(0, 200)
        : `Updated configuration domain "${domain}"`;

    const schema = CONFIG_DOMAIN_SCHEMAS[domain];
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      return res.status(400).json({ error: `Invalid configuration payload for "${domain}"`, issues: parsed.error.issues });
    }

    try {
      const nextCfg = db.updateConfig(
        (draft) => {
          (draft as unknown as Record<string, unknown>)[domain] = parsed.data;
        },
        req.authUser!.email,
        req.authUser!.role,
        summary,
        domain,
        expectedVersion
      );
      return res.json({ config: nextCfg });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Config update failed';
      if (msg.startsWith('CONFLICT:')) {
        return res.status(409).json({ error: msg.replace('CONFLICT: ', ''), currentVersion: cfg.configVersion });
      }
      return res.status(400).json({ error: msg });
    }
  });

  app.get('/api/v1/admin/users', requirePermission('users.read'), (_req, res) => {
    res.json({ users: db.usersRepo.listAll() });
  });

  app.post('/api/v1/admin/users', requirePermission('users.create'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      email: z.string().email(),
      name: z.string().min(2).max(100),
      password: z.string().min(8).max(128),
      role: roleEnum,
      planId: z.enum(['seeker', 'scholar', 'institution']).default('scholar'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid user creation payload' });
    if (parsed.data.role === 'super_admin' && req.authUser!.role !== 'super_admin') {
      return res.status(403).json({ error: 'Only a Super Administrator can create another Super Administrator.' });
    }
    try {
      const created = db.registerUser(parsed.data);
      db.appendAudit({
        actor: req.authUser!.email,
        actorRole: req.authUser!.role,
        action: 'CREATE_USER',
        target: created.email,
        detail: `Role=${created.role}, Plan=${created.planId}`,
      });
      return res.status(201).json({ user: db.sanitizeUser(created) });
    } catch (err) {
      return res.status(409).json({ error: err instanceof Error ? err.message : 'User exists' });
    }
  });

  app.patch('/api/v1/admin/users/:id', requirePermission('users.suspend'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      role: roleEnum.optional(),
      planId: z.enum(['seeker', 'scholar', 'institution']).optional(),
      status: z.enum(['active', 'suspended']).optional(),
      creditsRemaining: z.number().int().min(0).max(100000).optional(),
      monthlyReportsUsed: z.number().int().min(0).max(10000).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid user update' });

    const cfg = db.getConfig();
    const touchesProfileOrPlan =
      parsed.data.planId !== undefined ||
      parsed.data.creditsRemaining !== undefined ||
      parsed.data.monthlyReportsUsed !== undefined;
    if (touchesProfileOrPlan && !hasPermission(cfg, req.authUser!.role, 'users.update')) {
      return res.status(403).json({ error: `Role "${req.authUser!.role}" lacks "users.update".` });
    }
    if (parsed.data.role !== undefined && !hasPermission(cfg, req.authUser!.role, 'users.roles.manage') && !hasPermission(cfg, req.authUser!.role, 'users.update')) {
      return res.status(403).json({ error: `Role "${req.authUser!.role}" cannot reassign roles.` });
    }

    const target = db.getUserById(req.params.id);
    if (!target) return res.status(404).json({ error: 'User not found' });
    if ((parsed.data.role === 'super_admin' || target.role === 'super_admin') && req.authUser!.role !== 'super_admin') {
      return res.status(403).json({ error: 'Only Super Administrator can promote or modify super_admin.' });
    }

    const updated = db.usersRepo.updateUser(req.params.id, parsed.data)!;
    if (parsed.data.status === 'suspended') {
      db.sessionsRepo.revokeOtherSessions(updated.id);
    }
    db.appendAudit({
      actor: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'UPDATE_USER',
      target: updated.email,
      detail: JSON.stringify(parsed.data),
    });
    return res.json({ user: db.sanitizeUser(updated) });
  });

  app.put('/api/v1/admin/modules', requirePermission('modules.manage'), (req: AuthenticatedRequest, res) => {
    const parsed = z.object({ modules: z.array(moduleSchema).min(1) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid modules array' });
    const nextCfg = db.updateConfig(
      (draft) => {
        draft.modules = parsed.data.modules as never;
      },
      req.authUser!.email,
      req.authUser!.role,
      `Updated ${parsed.data.modules.length} module definitions & order`,
      'modules'
    );
    return res.json({ config: nextCfg });
  });

  app.put('/api/v1/admin/presets', requirePermission('modules.manage'), (req: AuthenticatedRequest, res) => {
    const parsed = z.object({ reportPresets: z.array(presetSchema).min(1) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid report presets' });
    const nextCfg = db.updateConfig(
      (draft) => {
        draft.reportPresets = parsed.data.reportPresets as never;
      },
      req.authUser!.email,
      req.authUser!.role,
      'Updated modular report presets',
      'reportPresets'
    );
    return res.json({ config: nextCfg });
  });

  app.get('/api/v1/admin/prompts', requirePermission('ai.prompts.read'), (_req, res) => {
    res.json({ prompts: db.getConfig().prompts });
  });

  app.post('/api/v1/admin/prompts', requirePermission('ai.prompts.manage'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      target: z.enum(['system_grounded_qa', 'combined_synthesis', 'goal_classifier']),
      label: z.string().min(2).max(100),
      model: z.string().min(2).max(80),
      fallbackModel: z.string().min(2).max(80),
      temperature: z.number().min(0).max(1.5),
      maxOutputTokens: z.number().int().min(200).max(8192),
      retrievalThreshold: z.number().min(0.05).max(0.8),
      bm25Weight: z.number().min(0).max(1),
      semanticWeight: z.number().min(0).max(1),
      systemInstruction: z.string().min(10).max(2000),
      safetyClause: z.string().min(10).max(1000),
      notes: z.string().max(240).default('Admin prompt revision'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid prompt version payload' });

    const nextCfg = db.updateConfig(
      (draft) => {
        const existingVersions = draft.prompts.filter((p) => p.target === parsed.data.target);
        const maxVer = existingVersions.reduce((m, p) => Math.max(m, p.version), 0);
        draft.prompts.forEach((p) => {
          if (p.target === parsed.data.target) p.active = false;
        });
        draft.prompts.unshift({
          id: `prm-${parsed.data.target}-v${maxVer + 1}`,
          version: maxVer + 1,
          active: true,
          createdBy: req.authUser!.email,
          createdAt: new Date().toISOString(),
          ...parsed.data,
        });
      },
      req.authUser!.email,
      req.authUser!.role,
      `Published new active prompt "${parsed.data.label}" for ${parsed.data.target}`,
      'prompts'
    );
    return res.status(201).json({ prompts: nextCfg.prompts, configVersion: nextCfg.configVersion });
  });

  app.post('/api/v1/admin/prompts/:id/activate', requirePermission('ai.prompts.manage'), (req: AuthenticatedRequest, res) => {
    const cfg = db.getConfig();
    const targetPrompt = cfg.prompts.find((p) => p.id === req.params.id);
    if (!targetPrompt) return res.status(404).json({ error: 'Prompt version not found' });
    const nextCfg = db.updateConfig(
      (draft) => {
        draft.prompts.forEach((p) => {
          if (p.target === targetPrompt.target) {
            p.active = p.id === targetPrompt.id;
          }
        });
      },
      req.authUser!.email,
      req.authUser!.role,
      `Activated / rolled back prompt to ${targetPrompt.id} (v${targetPrompt.version})`,
      'prompts'
    );
    return res.json({ prompts: nextCfg.prompts, configVersion: nextCfg.configVersion });
  });

  app.put('/api/v1/admin/methodology', requirePermission('methodologies.manage'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      version: z.string().min(2).max(32),
      defaultAyanamsa: z.enum(['lahiri', 'raman', 'kp']),
      houseSystem: z.enum(['whole_sign', 'equal_bhava']),
      ephemerisSource: z.string().min(4).max(140),
      defaultRulePack: z.enum(['pythagorean-v1', 'chaldean-v1']),
      regionalDefault: z.string().min(2).max(120),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid methodology payload' });

    const nextCfg = db.updateConfig(
      (draft) => {
        draft.methodology = {
          ...draft.methodology,
          ...parsed.data,
          updatedAt: new Date().toISOString(),
          updatedBy: req.authUser!.email,
        };
      },
      req.authUser!.email,
      req.authUser!.role,
      `Methodology updated to v${parsed.data.version} (${parsed.data.defaultAyanamsa} / ${parsed.data.defaultRulePack})`,
      'methodology'
    );
    return res.json({ methodology: nextCfg.methodology, configVersion: nextCfg.configVersion });
  });

  app.put('/api/v1/admin/plans', requirePermission('subscriptions.manage'), (req: AuthenticatedRequest, res) => {
    const parsed = z.object({ plans: z.array(planSchema).min(1) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid plans payload' });
    const nextCfg = db.updateConfig(
      (draft) => {
        draft.plans = parsed.data.plans;
      },
      req.authUser!.email,
      req.authUser!.role,
      'Updated subscription tiers & quotas',
      'plans'
    );
    return res.json({ plans: nextCfg.plans, configVersion: nextCfg.configVersion });
  });

  app.put('/api/v1/admin/coupons', requirePermission('subscriptions.manage'), (req: AuthenticatedRequest, res) => {
    const parsed = z.object({ coupons: z.array(couponSchema) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid coupons payload' });
    const nextCfg = db.updateConfig(
      (draft) => {
        draft.coupons = parsed.data.coupons;
      },
      req.authUser!.email,
      req.authUser!.role,
      `Updated ${parsed.data.coupons.length} promotional coupon(s)`,
      'coupons'
    );
    return res.json({ coupons: nextCfg.coupons });
  });

  app.put('/api/v1/admin/cms', requirePermission('cms.write'), (req: AuthenticatedRequest, res) => {
    const parsed = cmsSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid CMS payload' });
    const nextCfg = db.updateConfig(
      (draft) => {
        draft.cms = parsed.data;
      },
      req.authUser!.email,
      req.authUser!.role,
      'Published CMS copy, announcement banner, widgets, and FAQs',
      'cms'
    );
    return res.json({ cms: nextCfg.cms, configVersion: nextCfg.configVersion });
  });

  app.put('/api/v1/admin/flags', requirePermission('flags.write'), (req: AuthenticatedRequest, res) => {
    const parsed = flagsSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid feature flags payload' });
    const nextCfg = db.updateConfig(
      (draft) => {
        draft.flags = parsed.data;
      },
      req.authUser!.email,
      req.authUser!.role,
      `Updated feature flags (maintenance=${parsed.data.maintenanceMode})`,
      'flags'
    );
    return res.json({ flags: nextCfg.flags, configVersion: nextCfg.configVersion });
  });

  app.put('/api/v1/admin/roles', requirePermission('users.roles.manage'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      role: z.enum([
        'admin', 'content_manager', 'knowledge_manager',
        'ai_manager', 'support_agent', 'analyst', 'auditor', 'member',
      ]),
      permissions: z.array(z.string().refine((p) => permissionKeySet.has(p), 'Invalid permission key')),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid role permission update' });
    const nextCfg = db.updateConfig(
      (draft) => {
        draft.rolePermissions[parsed.data.role as AdminRole] = parsed.data.permissions as PermissionKey[];
      },
      req.authUser!.email,
      req.authUser!.role,
      `Updated permissions for role "${parsed.data.role}"`,
      'rolePermissions'
    );
    return res.json({ rolePermissions: nextCfg.rolePermissions, configVersion: nextCfg.configVersion });
  });

  app.post('/api/v1/admin/config/rollback', requirePermission('config.rollback'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({ version: z.number().int().min(1) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid config version' });
    const rolled = db.rollbackConfig(parsed.data.version, req.authUser!.email, req.authUser!.role);
    if (!rolled) return res.status(404).json({ error: 'Snapshot version not found' });
    return res.json({ config: rolled });
  });

  app.post('/api/v1/admin/database/backup', requireRole(['super_admin', 'admin']), async (req: AuthenticatedRequest, res) => {
    try {
      const integrity = db.verifyIntegrity();
      const backupPath = await db.createBackup();
      db.appendAudit({
        actor: req.authUser!.email,
        actorRole: req.authUser!.role,
        action: 'DATABASE_BACKUP',
        target: backupPath ? path.basename(backupPath) : ':memory:',
        detail: `SQLite integrity=${integrity.ok ? 'ok' : integrity.details}`,
      });
      return res.json({ ok: integrity.ok, integrity, backupPath });
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Database backup failed' });
    }
  });

  app.post('/api/v1/admin/eval/run', requirePermission('ai.test'), (req: AuthenticatedRequest, res) => {
    const results = knowledgeStore.runGoldenEvalSuite();
    const passCount = results.filter((r) => r.passed).length;
    db.appendAudit({
      actor: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'RUN_GOLDEN_EVAL',
      target: '7-Case RAG Eval Suite',
      detail: `${passCount}/${results.length} passed`,
    });
    res.json({
      total: results.length,
      passed: passCount,
      passRate: Math.round((passCount / results.length) * 100),
      results,
    });
  });

  app.get('/api/v1/admin/audit', requirePermission('audit.read'), (req, res) => {
    const action = req.query.action ? String(req.query.action) : undefined;
    const actor = req.query.actor ? String(req.query.actor) : undefined;
    const limit = Math.min(500, Math.max(1, Number(req.query.limit) || 250));
    res.json({ auditLog: db.auditRepo.list(limit, { action, actor }) });
  });

  app.get('/api/v1/admin/audit/export', requirePermission('audit.export'), (req, res) => {
    const format = String(req.query.format || 'json').toLowerCase();
    const entries = db.auditRepo.list(500);
    if (format === 'csv') {
      const header = 'id,timestamp,actor,actorRole,action,target,detail\n';
      const rows = entries
        .map((e) =>
          [e.id, e.timestamp, e.actor, e.actorRole || '', e.action, e.target, e.detail]
            .map(sanitizeCsvCell)
            .join(',')
        )
        .join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="cosmic_audit_log.csv"');
      return res.send(header + rows);
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="cosmic_audit_log.json"');
    return res.json({ auditLog: entries, exportedAt: new Date().toISOString() });
  });

  app.get('/api/v1/admin/support', requirePermission('support.write'), (_req, res) => {
    res.json({ tickets: db.workspaceRepo.listAllTickets() });
  });

  app.patch('/api/v1/admin/support/:id', requirePermission('support.write'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      status: z.enum(['open', 'resolved']),
      adminReply: z.string().max(1000).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid support ticket update' });
    const updated = db.workspaceRepo.updateTicket(req.params.id, parsed.data);
    if (!updated) return res.status(404).json({ error: 'Ticket not found' });
    db.appendAudit({
      actor: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'RESOLVE_SUPPORT_TICKET',
      target: updated.id,
      detail: `Status=${updated.status}`,
    });
    return res.json({ ticket: updated });
  });

  // ==================== ADMIN MULTILINGUAL CATALOG & TRANSLATION STUDIO ====================
  app.get('/api/v1/admin/languages', requirePermission('languages.read'), (_req, res) => {
    const cfg = db.getConfig();
    return res.json({
      languages: cfg.languages || [],
      qualityStats: db.translationsRepo.getQualityStats(),
    });
  });

  app.put('/api/v1/admin/languages', requirePermission('languages.manage'), (req: AuthenticatedRequest, res) => {
    const parsed = z.object({ languages: z.array(languageDefSchema).min(1) }).safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid languages catalog payload', issues: parsed.error.issues });
    }
    const enabledCount = parsed.data.languages.filter((l) => l.enabled && l.rolloutStatus !== 'unavailable').length;
    if (enabledCount === 0) {
      return res.status(400).json({ error: 'At least one enabled, available language must remain active.' });
    }
    const nextCfg = db.updateConfig(
      (draft) => {
        draft.languages = parsed.data.languages as LanguageDefinition[];
        draft.flags.enabledLanguages = parsed.data.languages
          .filter((l) => l.enabled && l.rolloutStatus !== 'unavailable')
          .map((l) => l.code);
      },
      req.authUser!.email,
      req.authUser!.role,
      `Updated ${parsed.data.languages.length} language catalog definition(s)`,
      'languages'
    );
    for (const lang of nextCfg.languages || []) {
      db.translationsRepo.ensureLanguageScaffold(lang.code, req.authUser!.email);
    }
    return res.json({
      languages: nextCfg.languages,
      configVersion: nextCfg.configVersion,
      qualityStats: db.translationsRepo.getQualityStats(),
    });
  });

  app.post('/api/v1/admin/languages', requirePermission('languages.manage'), (req: AuthenticatedRequest, res) => {
    const parsed = languageDefSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid new language payload', issues: parsed.error.issues });
    }
    const cfg = db.getConfig();
    const existing = (cfg.languages || []).some((l) => l.code.toLowerCase() === parsed.data.code.toLowerCase());
    if (existing) {
      return res.status(409).json({ error: `Language code "${parsed.data.code}" already exists in catalog.` });
    }
    const nextCfg = db.updateConfig(
      (draft) => {
        draft.languages = [...(draft.languages || []), parsed.data as LanguageDefinition];
        if (parsed.data.enabled && parsed.data.rolloutStatus !== 'unavailable') {
          draft.flags.enabledLanguages = Array.from(new Set([...draft.flags.enabledLanguages, parsed.data.code]));
        }
      },
      req.authUser!.email,
      req.authUser!.role,
      `Added language "${parsed.data.englishName}" (${parsed.data.code}) [${parsed.data.rolloutStatus}]`,
      'languages'
    );
    const scaffoldedCount = db.translationsRepo.ensureLanguageScaffold(parsed.data.code, req.authUser!.email);
    return res.status(201).json({
      language: parsed.data,
      languages: nextCfg.languages,
      scaffoldedCount,
      qualityStats: db.translationsRepo.getQualityStats(),
    });
  });

  app.get('/api/v1/admin/translations', requirePermission('languages.read'), (req, res) => {
    const languageCode = req.query.languageCode ? String(req.query.languageCode) : undefined;
    const namespace = req.query.namespace ? String(req.query.namespace) : undefined;
    const status = req.query.status ? (String(req.query.status) as TranslationStatus | 'all') : 'all';
    const search = req.query.search ? String(req.query.search) : undefined;
    const missingOnly = req.query.missingOnly === 'true';
    const limit = req.query.limit ? Number(req.query.limit) : 400;

    if (languageCode) {
      db.translationsRepo.ensureLanguageScaffold(languageCode, 'system');
    }

    const translations = db.translationsRepo.listTranslations({
      languageCode,
      namespace,
      status,
      search,
      missingOnly,
      limit,
    });
    const qualityStats = db.translationsRepo.getQualityStats(languageCode);
    const versions = languageCode ? db.translationsRepo.listVersions(languageCode, 20) : [];

    return res.json({
      translations,
      qualityStats,
      versions,
    });
  });

  app.put('/api/v1/admin/translations/:id', requirePermission('translations.manage'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      translatedText: z.string().optional(),
      status: z.enum(['missing', 'machine_draft', 'human_review_required', 'approved', 'published', 'needs_revision']).optional(),
      notes: z.string().max(400).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid translation update payload' });

    const result = db.translationsRepo.updateTranslationEntry(req.params.id, parsed.data, req.authUser!.email);
    if (result.error || !result.entry) {
      return res.status(result.error?.includes('not found') ? 404 : 400).json({
        error: result.error || 'Unable to update translation entry.',
        warnings: result.warnings,
      });
    }

    if (parsed.data.status === 'approved' || parsed.data.status === 'published') {
      db.appendAudit({
        actor: req.authUser!.email,
        actorRole: req.authUser!.role,
        action: 'TRANSLATION_WORKFLOW_UPDATE',
        target: `${result.entry.languageCode}:${result.entry.namespace}.${result.entry.keyPath}`,
        detail: `Status=${result.entry.status} (v${result.entry.version})`,
      });
    }

    return res.json({
      entry: result.entry,
      warnings: result.warnings,
      qualityStats: db.translationsRepo.getQualityStats(result.entry.languageCode),
    });
  });

  app.post('/api/v1/admin/translations/import', requirePermission('translations.manage'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      languageCode: z.string().min(2).max(20),
      targetStatus: z.enum(['machine_draft', 'human_review_required', 'approved', 'published']).default('approved'),
      bundle: z.record(z.string(), z.record(z.string(), z.string())),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid translation JSON import payload', issues: parsed.error.issues });
    }
    const result = db.translationsRepo.importJsonBundle(
      parsed.data.languageCode,
      parsed.data.bundle,
      req.authUser!.email,
      parsed.data.targetStatus
    );
    db.appendAudit({
      actor: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'IMPORT_TRANSLATIONS',
      target: parsed.data.languageCode,
      detail: `Imported ${result.updatedCount} keys (${parsed.data.targetStatus})`,
    });
    return res.json({
      ...result,
      qualityStats: db.translationsRepo.getQualityStats(parsed.data.languageCode),
      versions: db.translationsRepo.listVersions(parsed.data.languageCode, 20),
    });
  });

  app.get('/api/v1/admin/translations/export', requirePermission('languages.read'), (req, res) => {
    const languageCode = String(req.query.languageCode || 'en');
    const data = db.translationsRepo.exportJsonBundle(languageCode);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="astroniva_i18n_${languageCode}.json"`);
    return res.json(data);
  });

  app.post('/api/v1/admin/translations/rollback', requirePermission('translations.manage'), (req: AuthenticatedRequest, res) => {
    const schema = z.object({
      languageCode: z.string().min(2).max(20),
      versionId: z.string().min(3).max(80),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'languageCode and versionId are required.' });
    const rolled = db.translationsRepo.rollbackToVersion(parsed.data.languageCode, parsed.data.versionId, req.authUser!.email);
    if (!rolled.ok) return res.status(404).json({ error: 'Translation snapshot version not found.' });
    db.appendAudit({
      actor: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'TRANSLATION_ROLLBACK',
      target: `${parsed.data.languageCode} -> ${parsed.data.versionId}`,
      detail: `Restored ${rolled.updatedCount} entries`,
    });
    return res.json({
      ...rolled,
      qualityStats: db.translationsRepo.getQualityStats(parsed.data.languageCode),
      versions: db.translationsRepo.listVersions(parsed.data.languageCode, 20),
    });
  });

  return { app, db };
}

async function startServer() {
  const { app } = createCosmicApp();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Cosmic Intelligence observatory listening on http://localhost:${port}`);
  });
}

// Only start HTTP server if executed directly (not imported by unit tests)
const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('server.ts') || process.argv[1].endsWith('server.js'));

if (isDirectRun) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
