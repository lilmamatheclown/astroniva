/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ObservatoryShell } from './components/ObservatoryShell';
import { CitationModal } from './components/ThreeLensCard';
import { lazyLoadLanguageResources } from './i18n';
import { applyDocumentLanguageAndDirection } from './i18n/direction';
import {
  pushRecentlyUsedLanguage,
  resolveInitialInterfaceLanguage,
  saveGuestLanguagePreferences,
} from './i18n/languagePreferences';
import {
  DEFAULT_LANGUAGE_CATALOG,
  getLanguageDefinition,
  normalizeLanguageTag,
} from './i18n/languageRegistry';
import {
  AskLibraryView,
  HomeDashboardView,
  KnowledgeLibraryView,
  WelcomeView,
} from './views/CoreObservatoryViews';
import {
  AstrologyView,
  CompatibilityView,
  NumerologyView,
} from './views/AstrologyNumerologyViews';
import {
  LalKitabView,
  PanchangView,
  VastuView,
} from './views/SpatialPanchangViews';
import {
  GemstonesRemediesView,
  PalmistrySamudrikaView,
  PsychologyView,
} from './views/BiometricsPsychRemediesViews';
import {
  CombinedStudioView,
  SettingsPlansTrustHelpView,
  WorkspaceView,
} from './views/StudioWorkspaceViews';
import { AdminLabView } from './views/AdminLabView';
import { type AuthSessionPayload, AuthView, OnboardingView } from './views/AuthAndOnboardingView';
import { createDefaultPlatformConfig, DEFAULT_COLLECTIONS } from './server/defaultConfig';
import { loadBootstrapConfig } from './services/configService';
import type {
  BirthProfileInput,
  DomainId,
  ExperienceMode,
  ExplanationLevel,
  HabitLogEntry,
  KnowledgeBook,
  KnowledgeCollection,
  KnowledgePassage,
  LanguageCode,
  PanchangResult,
  PermissionKey,
  PlatformConfig,
  SavedReport,
  ScreenId,
  SupportedLanguage,
  SupportTicket,
  TextSizeScale,
  ThemeMode,
  UserAccount,
  UserLanguagePreferences,
} from './types/cosmic';

const DEFAULT_PROFILE: BirthProfileInput = {
  id: 'prof-aarav',
  profileType: 'personal',
  name: 'Aarav Sharma',
  dateOfBirth: '1992-07-14',
  timeOfBirth: '06:30',
  timeAccuracy: 'exact',
  city: 'Varanasi, India',
  latitude: 25.3176,
  longitude: 82.9739,
  timezoneOffsetHours: 5.5,
  ayanamsa: 'lahiri',
  chartStyle: 'north',
  occupation: 'Software Architect & Researcher',
  goals: ['Deepen technical leadership', 'Build a calm daily study habit'],
  values: ['Clarity', 'Verifiable truth', 'Stewardship'],
};

export default function App() {
  const { t } = useTranslation(['common', 'notifications', 'errors']);
  const initialAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [screen, setScreen] = useState<ScreenId>(initialAutostart ? 'home' : 'welcome');
  const [studioGoalId, setStudioGoalId] = useState<string | undefined>(undefined);
  const [askDraftQuestion, setAskDraftQuestion] = useState<string>('');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [experienceMode, setExperienceMode] = useState<ExperienceMode>(() => {
    try {
      const saved = localStorage.getItem('cosmic_ui_experience_mode');
      return saved === 'advanced' ? 'advanced' : 'easy';
    } catch {
      return 'easy';
    }
  });
  const [textSizeScale, setTextSizeScale] = useState<TextSizeScale>(() => {
    try {
      const saved = localStorage.getItem('cosmic_ui_text_scale');
      return saved === 'large' || saved === 'xlarge' ? saved : 'normal';
    } catch {
      return 'normal';
    }
  });
  const [tourDismissed, setTourDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cosmic_ui_tour_dismissed') === '1';
    } catch {
      return false;
    }
  });

  // In-memory Bearer token ONLY (never stored in localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [currentPermissions, setCurrentPermissions] = useState<PermissionKey[]>([]);
  const [adminClaimed, setAdminClaimed] = useState<boolean>(false);
  const [hasEnvPasscode, setHasEnvPasscode] = useState<boolean>(false);

  // Centralized Platform Configuration
  const [config, setConfig] = useState<PlatformConfig>(() => createDefaultPlatformConfig());
  const [collections, setCollections] = useState<KnowledgeCollection[]>(DEFAULT_COLLECTIONS);

  const languagesCatalog = useMemo(
    () => (config.languages && config.languages.length > 0 ? config.languages : DEFAULT_LANGUAGE_CATALOG),
    [config.languages]
  );

  // Multilingual & Regional Preferences
  const [languagePreferences, setLanguagePreferences] = useState<UserLanguagePreferences>(
    () => resolveInitialInterfaceLanguage(DEFAULT_LANGUAGE_CATALOG).preferences
  );
  const [languageSwitching, setLanguageSwitching] = useState<boolean>(false);
  const [languageNotice, setLanguageNotice] = useState<string | null>(null);
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>('simple');
  const [analyticalMode, setAnalyticalMode] = useState<boolean>(false);

  const preferredLanguage = languagePreferences.interfaceLanguage;

  // Domain & Workspace Data
  const [books, setBooks] = useState<KnowledgeBook[]>([]);
  const [passages, setPassages] = useState<KnowledgePassage[]>([]);
  const [totalPassagesCount, setTotalPassagesCount] = useState<number>(0);
  const [profiles, setProfiles] = useState<BirthProfileInput[]>([DEFAULT_PROFILE]);
  const [activeProfileId, setActiveProfileId] = useState<string>('prof-aarav');
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
  const [habitLogs, setHabitLogs] = useState<HabitLogEntry[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [biometricsOptIn, setBiometricsOptIn] = useState(false);
  const [todayPanchang, setTodayPanchang] = useState<PanchangResult | null>(null);
  const [modalPassage, setModalPassage] = useState<KnowledgePassage | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('text-scale-large', 'text-scale-xlarge');
    if (textSizeScale === 'large') root.classList.add('text-scale-large');
    if (textSizeScale === 'xlarge') root.classList.add('text-scale-xlarge');
    try {
      localStorage.setItem('cosmic_ui_text_scale', textSizeScale);
    } catch {
      // ignore storage unavailable
    }
  }, [textSizeScale]);

  useEffect(() => {
    let active = true;
    const code = languagePreferences.interfaceLanguage;
    applyDocumentLanguageAndDirection(code, languagesCatalog);
    lazyLoadLanguageResources(code, languagesCatalog).then((res) => {
      if (!active) return;
      const def = getLanguageDefinition(code, languagesCatalog);
      if (res.failed) {
        setLanguageNotice(t('common:languageLoadFailed'));
      } else if (res.fallbackUsed || def.rolloutStatus === 'beta' || def.rolloutStatus === 'development') {
        setLanguageNotice(t('common:fallbackNotice'));
      }
    });
    return () => {
      active = false;
    };
  }, [languagePreferences.interfaceLanguage, languagesCatalog, t]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  const authedJsonHeaders = useCallback(
    (tokenOverride?: string | null) => {
      const tok = tokenOverride !== undefined ? tokenOverride : authToken;
      const h: Record<string, string> = { 'Content-Type': 'application/json' };
      if (tok) h.Authorization = `Bearer ${tok}`;
      return h;
    },
    [authToken]
  );

  const changeInterfaceLanguage = useCallback(
    async (code: LanguageCode) => {
      const norm = normalizeLanguageTag(code, languagesCatalog);
      const def = getLanguageDefinition(norm, languagesCatalog);
      setLanguageSwitching(true);
      setLanguageNotice(null);
      try {
        const res = await lazyLoadLanguageResources(norm, languagesCatalog);
        applyDocumentLanguageAndDirection(norm, languagesCatalog);
        pushRecentlyUsedLanguage(norm);

        let nextPrefsSnapshot: UserLanguagePreferences | null = null;
        setLanguagePreferences((prev) => {
          const next: UserLanguagePreferences = {
            ...prev,
            interfaceLanguage: norm,
            responseLanguage: prev.responseLanguage === prev.interfaceLanguage ? norm : prev.responseLanguage,
            reportLanguage: prev.reportLanguage === prev.interfaceLanguage ? norm : prev.reportLanguage,
            inputLanguage: prev.inputLanguage === prev.interfaceLanguage ? norm : prev.inputLanguage,
            locale: def.defaultLocale,
            region: def.region,
            preferredDateFormat: def.defaultDateFormat,
            preferredTimeFormat: def.defaultTimeFormat,
            preferredMeasurementSystem: def.defaultMeasurementSystem,
            firstDayOfWeek: def.defaultFirstDayOfWeek,
            numberSystem: def.defaultNumberSystem,
          };
          nextPrefsSnapshot = next;
          saveGuestLanguagePreferences(next, { markExplicit: true });
          return next;
        });

        if (res.failed) {
          setLanguageNotice(t('common:languageLoadFailed'));
        } else if (res.fallbackUsed || def.rolloutStatus === 'beta' || def.rolloutStatus === 'development') {
          setLanguageNotice(t('common:fallbackNotice'));
        }

        if ((authToken || currentUser) && nextPrefsSnapshot) {
          fetch('/api/v1/auth/language-preferences', {
            method: 'PATCH',
            credentials: 'include',
            headers: authedJsonHeaders(),
            body: JSON.stringify(nextPrefsSnapshot),
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
              if (d?.user) setCurrentUser(d.user);
            })
            .catch(() => {});
        }
      } finally {
        setLanguageSwitching(false);
      }
    },
    [languagesCatalog, authToken, currentUser, authedJsonHeaders, t]
  );

  const updateLanguagePreferences = useCallback(
    async (next: UserLanguagePreferences) => {
      const normIface = normalizeLanguageTag(next.interfaceLanguage, languagesCatalog);
      const normalized: UserLanguagePreferences = {
        ...next,
        interfaceLanguage: normIface,
        responseLanguage: normalizeLanguageTag(next.responseLanguage, languagesCatalog),
        reportLanguage: normalizeLanguageTag(next.reportLanguage, languagesCatalog),
        inputLanguage: normalizeLanguageTag(next.inputLanguage, languagesCatalog),
      };

      const changedUi = normalized.interfaceLanguage !== languagePreferences.interfaceLanguage;
      if (changedUi) {
        setLanguageSwitching(true);
        const res = await lazyLoadLanguageResources(normIface, languagesCatalog);
        applyDocumentLanguageAndDirection(normIface, languagesCatalog);
        pushRecentlyUsedLanguage(normIface);
        const def = getLanguageDefinition(normIface, languagesCatalog);
        if (res.failed) setLanguageNotice(t('common:languageLoadFailed'));
        else if (res.fallbackUsed || def.rolloutStatus === 'beta' || def.rolloutStatus === 'development') {
          setLanguageNotice(t('common:fallbackNotice'));
        } else {
          setLanguageNotice(null);
        }
        setLanguageSwitching(false);
      }

      setLanguagePreferences(normalized);
      setExplanationLevel(normalized.readingLevel);
      saveGuestLanguagePreferences(normalized, { markExplicit: true });

      if (authToken || currentUser) {
        const res = await fetch('/api/v1/auth/language-preferences', {
          method: 'PATCH',
          credentials: 'include',
          headers: authedJsonHeaders(),
          body: JSON.stringify(normalized),
        });
        if (res.ok) {
          const d = await res.json();
          if (d?.user) setCurrentUser(d.user);
        }
      }
    },
    [languagesCatalog, languagePreferences.interfaceLanguage, authToken, currentUser, authedJsonHeaders, t]
  );

  const handleChangeExperienceMode = (nextMode: ExperienceMode) => {
    setExperienceMode(nextMode);
    if (nextMode === 'easy' && explanationLevel !== 'simple') {
      setExplanationLevel('simple');
    } else if (nextMode === 'advanced' && explanationLevel === 'simple') {
      setExplanationLevel('standard');
    }
    try {
      localStorage.setItem('cosmic_ui_experience_mode', nextMode);
    } catch {
      // ignore
    }
  };

  const handleDismissTour = () => {
    setTourDismissed(true);
    try {
      localStorage.setItem('cosmic_ui_tour_dismissed', '1');
    } catch {
      // ignore
    }
  };

  const applyAccountLanguagePrefs = useCallback(
    async (user: UserAccount, catalog: typeof languagesCatalog) => {
      if (user.languagePreferences) {
        const iface = normalizeLanguageTag(user.languagePreferences.interfaceLanguage, catalog);
        setLanguagePreferences({
          ...user.languagePreferences,
          interfaceLanguage: iface,
          responseLanguage: normalizeLanguageTag(user.languagePreferences.responseLanguage, catalog),
          reportLanguage: normalizeLanguageTag(user.languagePreferences.reportLanguage, catalog),
          inputLanguage: normalizeLanguageTag(user.languagePreferences.inputLanguage, catalog),
        });
        applyDocumentLanguageAndDirection(iface, catalog);
        await lazyLoadLanguageResources(iface, catalog);
      } else if (user.preferredLanguage) {
        const iface = normalizeLanguageTag(user.preferredLanguage, catalog);
        setLanguagePreferences((prev) => ({
          ...prev,
          interfaceLanguage: iface,
          readingLevel: user.explanationLevel || prev.readingLevel,
        }));
        applyDocumentLanguageAndDirection(iface, catalog);
        await lazyLoadLanguageResources(iface, catalog);
      }
    },
    []
  );

  const loadConfig = useCallback(
    async (tokenOverride?: string | null) => {
      const tok = tokenOverride !== undefined ? tokenOverride : authToken;
      const bootstrap = await loadBootstrapConfig(tok);
      const nextCatalog =
        bootstrap.config.languages && bootstrap.config.languages.length > 0
          ? bootstrap.config.languages
          : DEFAULT_LANGUAGE_CATALOG;
      setConfig((prev) => ({
        ...prev,
        ...bootstrap.config,
      }));
      setCollections(bootstrap.collections);
      setAdminClaimed(bootstrap.adminClaimed);
      setHasEnvPasscode(bootstrap.hasEnvPasscode);
      if (bootstrap.currentUser) {
        setCurrentUser(bootstrap.currentUser);
        setCurrentPermissions(bootstrap.currentPermissions);
        setExplanationLevel(bootstrap.currentUser.explanationLevel || 'standard');
        setAnalyticalMode(Boolean(bootstrap.currentUser.analyticalMode));
        await applyAccountLanguagePrefs(bootstrap.currentUser, nextCatalog);
      } else if (!bootstrap.degradedFallback) {
        setCurrentUser(null);
        setCurrentPermissions([]);
      }
    },
    [authToken, applyAccountLanguagePrefs]
  );

  const loadBooksAndPassages = useCallback(async () => {
    const [bRes, pRes] = await Promise.all([
      fetch('/api/v1/books', { credentials: 'include' }),
      fetch('/api/v1/knowledge/search?q=', { credentials: 'include' }),
    ]);
    const [bData, pData] = await Promise.all([
      bRes.ok ? bRes.json() : Promise.resolve(null),
      pRes.ok ? pRes.json() : Promise.resolve(null),
    ]);
    if (bData) {
      setBooks(bData.books || []);
    }
    if (pData) {
      const list = (pData.results || []).map((r: { passage: KnowledgePassage }) => r.passage);
      setPassages(list);
      setTotalPassagesCount(pData.totalCorpusPassages ?? list.length);
    }
  }, []);

  const loadWorkspace = useCallback(
    async (tokenOverride?: string | null) => {
      const tok = tokenOverride !== undefined ? tokenOverride : authToken;
      const res = await fetch('/api/v1/workspace', {
        credentials: 'include',
        headers: tok ? { Authorization: `Bearer ${tok}` } : undefined,
      });
      if (res.ok) {
        const data = await res.json();
        if (data.birthProfiles?.length > 0) {
          setProfiles(data.birthProfiles);
          setActiveProfileId((prev) =>
            data.birthProfiles.some((p: BirthProfileInput) => (p.id || p.name) === prev)
              ? prev
              : data.birthProfiles[0].id || data.birthProfiles[0].name
          );
        } else {
          setProfiles([DEFAULT_PROFILE]);
          setActiveProfileId(DEFAULT_PROFILE.id!);
        }
        setBookmarks(data.bookmarks || []);
        setSavedReports(data.savedReports || []);
        setHabitLogs(data.habitLogs || []);
        setSupportTickets(data.supportTickets || []);
        setBiometricsOptIn(Boolean(data.consentSettings?.biometricsOptIn));
      }
    },
    [authToken]
  );

  useEffect(() => {
    loadConfig();
    loadBooksAndPassages();
    loadWorkspace();
    fetch('/api/v1/calculations/panchang', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: '2026-12-07',
        city: 'Varanasi, India',
        latitude: 25.3176,
        longitude: 82.9739,
        timezoneOffsetHours: 5.5,
      }),
    })
      .then((r) => r.json())
      .then(setTodayPanchang)
      .catch(() => {});
  }, []);

  const activeProfile =
    profiles.find((p) => (p.id || p.name) === activeProfileId) || profiles[0] || DEFAULT_PROFILE;

  const handleAuthSuccess = async (session: AuthSessionPayload) => {
    setAuthToken(session.token);
    setCurrentUser(session.user);
    setCurrentPermissions(session.permissions || []);
    if (session.adminClaimed !== undefined) setAdminClaimed(session.adminClaimed);
    setExplanationLevel(session.user.explanationLevel || 'standard');
    setAnalyticalMode(Boolean(session.user.analyticalMode));
    await applyAccountLanguagePrefs(session.user, languagesCatalog);
    await Promise.all([loadConfig(session.token), loadWorkspace(session.token)]);
  };

  const handleSignOut = async () => {
    try {
      await fetch('/api/v1/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });
    } catch {
      // ignore network error during sign-out cleanup
    }
    setAuthToken(null);
    setCurrentUser(null);
    setCurrentPermissions([]);
    await Promise.all([loadConfig(null), loadWorkspace(null)]);
    setScreen('home');
  };

  const savePreferences = async (prefs: {
    preferredLanguage: SupportedLanguage;
    explanationLevel: ExplanationLevel;
    analyticalMode: boolean;
  }) => {
    const norm = normalizeLanguageTag(prefs.preferredLanguage, languagesCatalog);
    setExplanationLevel(prefs.explanationLevel);
    setAnalyticalMode(prefs.analyticalMode);
    await updateLanguagePreferences({
      ...languagePreferences,
      interfaceLanguage: norm,
      responseLanguage: norm,
      reportLanguage: norm,
      inputLanguage: norm,
      readingLevel: prefs.explanationLevel,
    });
    if (authToken || currentUser) {
      const res = await fetch('/api/v1/auth/preferences', {
        method: 'PATCH',
        credentials: 'include',
        headers: authedJsonHeaders(),
        body: JSON.stringify({ ...prefs, preferredLanguage: norm }),
      });
      if (res.ok) {
        const d = await res.json();
        if (d.user) setCurrentUser(d.user);
      }
    }
  };

  const openCitation = async (citationId: string) => {
    const local = passages.find((p) => p.citationId === citationId);
    if (local) {
      setModalPassage(local);
      return;
    }
    const res = await fetch(`/api/v1/knowledge/passage/${encodeURIComponent(citationId)}`);
    if (res.ok) {
      const data = await res.json();
      setModalPassage(data.passage);
    }
  };

  const toggleBookmark = async (citationId: string) => {
    const res = await fetch('/api/v1/workspace/bookmarks/toggle', {
      method: 'POST',
      credentials: 'include',
      headers: authedJsonHeaders(),
      body: JSON.stringify({ citationId }),
    });
    if (res.ok) {
      const data = await res.json();
      setBookmarks(data.bookmarks || []);
    }
  };

  const saveProfile = async (profile: BirthProfileInput) => {
    const res = await fetch('/api/v1/workspace/profiles', {
      method: 'POST',
      credentials: 'include',
      headers: authedJsonHeaders(),
      body: JSON.stringify(profile),
    });
    if (res.ok) {
      const data = await res.json();
      setProfiles(data.birthProfiles || []);
      if (data.profile?.id) setActiveProfileId(data.profile.id);
    }
  };

  const deleteProfile = async (id: string) => {
    const res = await fetch(`/api/v1/workspace/profiles/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
    });
    if (res.ok) {
      const data = await res.json();
      const nextList = data.birthProfiles || [];
      setProfiles(nextList);
      if (activeProfileId === id && nextList[0]) {
        setActiveProfileId(nextList[0].id || nextList[0].name);
      }
    }
  };

  const saveReport = async (rep: {
    parentReportId?: string;
    title: string;
    type: SavedReport['type'];
    summary: string;
    systems: DomainId[];
    citationIds: string[];
    payload?: unknown;
  }): Promise<SavedReport | undefined> => {
    const res = await fetch('/api/v1/workspace/reports', {
      method: 'POST',
      credentials: 'include',
      headers: authedJsonHeaders(),
      body: JSON.stringify({ ...rep, profileId: activeProfile.id }),
    });
    if (res.ok) {
      const data = await res.json();
      setSavedReports(data.savedReports || []);
      return data.report as SavedReport | undefined;
    }
    return undefined;
  };

  const addHabitLog = async (entry: { cue: string; routine: string; reflection: string }) => {
    const res = await fetch('/api/v1/workspace/habits', {
      method: 'POST',
      credentials: 'include',
      headers: authedJsonHeaders(),
      body: JSON.stringify({ ...entry, completed: true }),
    });
    if (res.ok) {
      const data = await res.json();
      setHabitLogs(data.habitLogs || []);
    }
  };

  const toggleBiometricsConsent = async (val: boolean) => {
    setBiometricsOptIn(val);
    await fetch('/api/v1/workspace/settings', {
      method: 'PATCH',
      credentials: 'include',
      headers: authedJsonHeaders(),
      body: JSON.stringify({ biometricsOptIn: val }),
    });
  };

  const clearWorkspaceData = async () => {
    const res = await fetch('/api/v1/workspace/data', {
      method: 'DELETE',
      credentials: 'include',
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
    });
    if (res.ok) {
      const data = await res.json();
      setSavedReports(data.workspace?.savedReports || []);
      setHabitLogs(data.workspace?.habitLogs || []);
      setBookmarks(data.workspace?.bookmarks || []);
    }
  };

  if (screen === 'welcome') {
    return (
      <WelcomeView
        cms={config.cms}
        languagePreferences={languagePreferences}
        languagesCatalog={languagesCatalog}
        onChangeInterfaceLanguage={changeInterfaceLanguage}
        languageSwitching={languageSwitching}
        onEnter={() => setScreen('home')}
        onAuth={() => setScreen('auth')}
      />
    );
  }

  return (
    <>
      <ObservatoryShell
        activeScreen={screen}
        onNavigate={(next) => {
          if (next !== 'studio') setStudioGoalId(undefined);
          setScreen(next);
        }}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        experienceMode={experienceMode}
        onChangeExperienceMode={handleChangeExperienceMode}
        textSizeScale={textSizeScale}
        onChangeTextSizeScale={setTextSizeScale}
        profiles={profiles}
        activeProfileId={activeProfile.id || activeProfile.name}
        onSelectProfile={(id) => setActiveProfileId(id)}
        modules={config.modules}
        cms={config.cms}
        flags={config.flags}
        currentUser={currentUser}
        currentPermissions={currentPermissions}
        adminClaimed={adminClaimed}
        languagePreferences={languagePreferences}
        languagesCatalog={languagesCatalog}
        onChangeInterfaceLanguage={changeInterfaceLanguage}
        languageSwitching={languageSwitching}
        languageNotice={languageNotice}
        onDismissLanguageNotice={() => setLanguageNotice(null)}
      >
        {screen === 'auth' && (
          <AuthView
            currentUser={currentUser}
            currentPermissions={currentPermissions}
            authToken={authToken}
            adminClaimed={adminClaimed}
            hasEnvPasscode={hasEnvPasscode}
            allowPublicRegistration={config.flags.allowPublicRegistration !== false}
            languagePreferences={languagePreferences}
            languagesCatalog={languagesCatalog}
            onChangeInterfaceLanguage={changeInterfaceLanguage}
            languageSwitching={languageSwitching}
            onAuthSuccess={handleAuthSuccess}
            onSignOut={handleSignOut}
            onNavigate={setScreen}
          />
        )}

        {screen === 'onboarding' && (
          <OnboardingView
            cms={config.cms}
            flags={config.flags}
            language={preferredLanguage}
            explanationLevel={explanationLevel}
            analyticalMode={analyticalMode}
            languagePreferences={languagePreferences}
            languagesCatalog={languagesCatalog}
            onChangeInterfaceLanguage={changeInterfaceLanguage}
            onSavePreferences={savePreferences}
            onLaunchStudioWithGoal={(goalId) => {
              setStudioGoalId(goalId);
              setScreen('studio');
            }}
            onFinish={() => setScreen('home')}
          />
        )}

        {screen === 'home' && (
          <HomeDashboardView
            activeProfile={activeProfile}
            panchang={todayPanchang}
            savedReports={savedReports}
            booksCount={books.length}
            passagesCount={totalPassagesCount || passages.length}
            cms={config.cms}
            modules={config.modules}
            experienceMode={experienceMode}
            tourDismissed={tourDismissed}
            languagePreferences={languagePreferences}
            languagesCatalog={languagesCatalog}
            onDismissTour={handleDismissTour}
            onNavigate={setScreen}
            onLaunchGoal={(goalId) => {
              setStudioGoalId(goalId);
              setScreen('studio');
            }}
            onAskQuestion={(q) => {
              setAskDraftQuestion(q);
              setScreen('ask');
            }}
            onOpenCitation={openCitation}
          />
        )}

        {screen === 'explore' && (
          <KnowledgeLibraryView
            books={books}
            bookmarks={bookmarks}
            experienceMode={experienceMode}
            languagePreferences={languagePreferences}
            languagesCatalog={languagesCatalog}
            onNavigate={setScreen}
            onLaunchGoal={(goalId) => {
              setStudioGoalId(goalId);
              setScreen('studio');
            }}
            onToggleBookmark={toggleBookmark}
            onOpenCitation={openCitation}
          />
        )}

        {screen === 'ask' && (
          <AskLibraryView
            activeProfile={activeProfile}
            authToken={authToken}
            defaultLanguage={languagePreferences.responseLanguage || preferredLanguage}
            defaultDepth={explanationLevel}
            defaultAnalytical={analyticalMode}
            flags={config.flags}
            experienceMode={experienceMode}
            languagePreferences={languagePreferences}
            languagesCatalog={languagesCatalog}
            initialQuestion={askDraftQuestion}
            onClearInitialQuestion={() => setAskDraftQuestion('')}
            onOpenCitation={openCitation}
          />
        )}

        {screen === 'astrology' && (
          <AstrologyView
            activeProfile={activeProfile}
            defaultAyanamsa={config.methodology.defaultAyanamsa}
            experienceMode={experienceMode}
            languagePreferences={languagePreferences}
            onSaveProfile={saveProfile}
            onOpenCitation={openCitation}
          />
        )}

        {screen === 'numerology' && (
          <NumerologyView
            activeProfile={activeProfile}
            defaultRulePack={config.methodology.defaultRulePack}
            languagePreferences={languagePreferences}
            onOpenCitation={openCitation}
          />
        )}

        {screen === 'vastu' && (
          <VastuView languagePreferences={languagePreferences} onOpenCitation={openCitation} />
        )}

        {screen === 'panchang' && (
          <PanchangView languagePreferences={languagePreferences} onOpenCitation={openCitation} />
        )}

        {screen === 'compatibility' && (
          <CompatibilityView profiles={profiles} languagePreferences={languagePreferences} />
        )}

        {screen === 'lalkitab' && (
          <LalKitabView
            activeProfile={activeProfile}
            languagePreferences={languagePreferences}
            onOpenCitation={openCitation}
          />
        )}

        {(screen === 'palmistry' || screen === 'samudrika') && (
          <PalmistrySamudrikaView
            mode={screen}
            biometricsOptIn={biometricsOptIn}
            onToggleBiometricsConsent={toggleBiometricsConsent}
            onOpenCitation={openCitation}
          />
        )}

        {screen === 'psychology' && (
          <PsychologyView
            habitLogs={habitLogs}
            languagePreferences={languagePreferences}
            onAddHabitLog={addHabitLog}
            onOpenCitation={openCitation}
          />
        )}

        {screen === 'gemstones' && <GemstonesRemediesView onOpenCitation={openCitation} />}

        {screen === 'studio' && (
          <CombinedStudioView
            activeProfile={activeProfile}
            initialGoalId={studioGoalId}
            authToken={authToken}
            modules={config.modules}
            reportPresets={config.reportPresets}
            flags={config.flags}
            defaultLanguage={languagePreferences.reportLanguage || preferredLanguage}
            defaultDepth={explanationLevel}
            defaultAnalytical={analyticalMode}
            experienceMode={experienceMode}
            languagePreferences={languagePreferences}
            languagesCatalog={languagesCatalog}
            onSaveProfile={saveProfile}
            onSaveReport={saveReport}
            onOpenCitation={openCitation}
            onAskFollowUp={(q) => {
              setAskDraftQuestion(q);
              setScreen('ask');
            }}
            onNavigate={setScreen}
          />
        )}

        {screen === 'workspace' && (
          <WorkspaceView
            profiles={profiles}
            bookmarks={bookmarks}
            passages={passages}
            savedReports={savedReports}
            habitLogs={habitLogs}
            authToken={authToken}
            flags={config.flags}
            languagePreferences={languagePreferences}
            languagesCatalog={languagesCatalog}
            onSelectProfile={(id) => {
              setActiveProfileId(id);
              setScreen('astrology');
            }}
            onSaveProfile={saveProfile}
            onDeleteProfile={deleteProfile}
            onRefreshWorkspace={() => loadWorkspace()}
            onOpenCitation={openCitation}
            onClearData={clearWorkspaceData}
          />
        )}

        {(screen === 'settings' ||
          screen === 'plans' ||
          screen === 'support' ||
          screen === 'trust' ||
          screen === 'help') && (
          <SettingsPlansTrustHelpView
            screen={screen}
            theme={theme}
            onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            language={preferredLanguage}
            explanationLevel={explanationLevel}
            analyticalMode={analyticalMode}
            experienceMode={experienceMode}
            onChangeExperienceMode={handleChangeExperienceMode}
            textSizeScale={textSizeScale}
            onChangeTextSizeScale={setTextSizeScale}
            languagePreferences={languagePreferences}
            languagesCatalog={languagesCatalog}
            onChangeInterfaceLanguage={changeInterfaceLanguage}
            onUpdateLanguagePreferences={updateLanguagePreferences}
            languageSwitching={languageSwitching}
            onSavePreferences={savePreferences}
            cms={config.cms}
            flags={config.flags}
            methodology={config.methodology}
            plans={config.plans}
            currentUser={currentUser}
            authToken={authToken}
            supportTickets={supportTickets}
            onRefreshSessionAndWorkspace={() => Promise.all([loadConfig(), loadWorkspace()]).then(() => undefined)}
            onNavigate={setScreen}
          />
        )}

        {screen === 'admin' && (
          <AdminLabView
            books={books}
            config={config}
            collections={collections}
            authToken={authToken}
            currentUser={currentUser}
            currentPermissions={currentPermissions}
            adminClaimed={adminClaimed}
            languagesCatalog={languagesCatalog}
            onBooksChanged={loadBooksAndPassages}
            onConfigChanged={() => loadConfig()}
            onNavigate={setScreen}
          />
        )}
      </ObservatoryShell>

      <CitationModal
        passage={modalPassage}
        isBookmarked={modalPassage ? bookmarks.includes(modalPassage.citationId) : false}
        onToggleBookmark={toggleBookmark}
        onClose={() => setModalPassage(null)}
      />
    </>
  );
}
