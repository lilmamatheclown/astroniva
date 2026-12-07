/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { ObservatoryShell } from './components/ObservatoryShell';
import { CitationModal } from './components/ThreeLensCard';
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
import type {
  BirthProfileInput,
  DomainId,
  ExplanationLevel,
  HabitLogEntry,
  KnowledgeBook,
  KnowledgeCollection,
  KnowledgePassage,
  PanchangResult,
  PermissionKey,
  PlatformConfig,
  SavedReport,
  ScreenId,
  SupportedLanguage,
  SupportTicket,
  ThemeMode,
  UserAccount,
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
  const initialAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [screen, setScreen] = useState<ScreenId>(initialAutostart ? 'home' : 'welcome');
  const [studioGoalId, setStudioGoalId] = useState<string | undefined>(undefined);
  const [theme, setTheme] = useState<ThemeMode>('light');

  // In-memory Bearer token ONLY (never stored in localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [currentPermissions, setCurrentPermissions] = useState<PermissionKey[]>([]);
  const [adminClaimed, setAdminClaimed] = useState<boolean>(false);
  const [hasEnvPasscode, setHasEnvPasscode] = useState<boolean>(false);

  // Centralized Platform Configuration
  const [config, setConfig] = useState<PlatformConfig>(() => createDefaultPlatformConfig());
  const [collections, setCollections] = useState<KnowledgeCollection[]>(DEFAULT_COLLECTIONS);

  // User Intelligence Preferences
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>('English');
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>('standard');
  const [analyticalMode, setAnalyticalMode] = useState<boolean>(false);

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

  const loadConfig = useCallback(async (tokenOverride?: string | null) => {
    const tok = tokenOverride !== undefined ? tokenOverride : authToken;
    const res = await fetch('/api/v1/config', {
      headers: tok ? { Authorization: `Bearer ${tok}` } : undefined,
    });
    if (res.ok) {
      const data = await res.json();
      setConfig((prev) => ({
        ...prev,
        configVersion: data.configVersion ?? prev.configVersion,
        updatedAt: data.updatedAt ?? prev.updatedAt,
        modules: data.modules || prev.modules,
        reportPresets: data.reportPresets || prev.reportPresets,
        methodology: data.methodology || prev.methodology,
        plans: data.plans || prev.plans,
        cms: data.cms || prev.cms,
        flags: data.flags || prev.flags,
      }));
      if (data.collections) setCollections(data.collections);
      setAdminClaimed(Boolean(data.adminClaimed));
      setHasEnvPasscode(Boolean(data.hasEnvPasscode));
      if (data.currentUser) {
        setCurrentUser(data.currentUser);
        setCurrentPermissions(data.currentPermissions || []);
        setPreferredLanguage(data.currentUser.preferredLanguage || 'English');
        setExplanationLevel(data.currentUser.explanationLevel || 'standard');
        setAnalyticalMode(Boolean(data.currentUser.analyticalMode));
      }
    }
  }, [authToken]);

  const loadBooksAndPassages = useCallback(async () => {
    const [bRes, pRes] = await Promise.all([
      fetch('/api/v1/books'),
      fetch('/api/v1/knowledge/search?q='),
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

  const loadWorkspace = useCallback(async (tokenOverride?: string | null) => {
    const tok = tokenOverride !== undefined ? tokenOverride : authToken;
    const res = await fetch('/api/v1/workspace', {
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
  }, [authToken]);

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

  const authedJsonHeaders = () => {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) h.Authorization = `Bearer ${authToken}`;
    return h;
  };

  const handleAuthSuccess = async (session: AuthSessionPayload) => {
    setAuthToken(session.token);
    setCurrentUser(session.user);
    setCurrentPermissions(session.permissions || []);
    if (session.adminClaimed !== undefined) setAdminClaimed(session.adminClaimed);
    setPreferredLanguage(session.user.preferredLanguage || 'English');
    setExplanationLevel(session.user.explanationLevel || 'standard');
    setAnalyticalMode(Boolean(session.user.analyticalMode));
    await Promise.all([loadConfig(session.token), loadWorkspace(session.token)]);
  };

  const handleSignOut = async () => {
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
    setPreferredLanguage(prefs.preferredLanguage);
    setExplanationLevel(prefs.explanationLevel);
    setAnalyticalMode(prefs.analyticalMode);
    if (authToken) {
      const res = await fetch('/api/v1/auth/preferences', {
        method: 'PATCH',
        headers: authedJsonHeaders(),
        body: JSON.stringify(prefs),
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
  }) => {
    const res = await fetch('/api/v1/workspace/reports', {
      method: 'POST',
      headers: authedJsonHeaders(),
      body: JSON.stringify({ ...rep, profileId: activeProfile.id }),
    });
    if (res.ok) {
      const data = await res.json();
      setSavedReports(data.savedReports || []);
    }
  };

  const addHabitLog = async (entry: { cue: string; routine: string; reflection: string }) => {
    const res = await fetch('/api/v1/workspace/habits', {
      method: 'POST',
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
      headers: authedJsonHeaders(),
      body: JSON.stringify({ biometricsOptIn: val }),
    });
  };

  const clearWorkspaceData = async () => {
    const res = await fetch('/api/v1/workspace/data', {
      method: 'DELETE',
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
        profiles={profiles}
        activeProfileId={activeProfile.id || activeProfile.name}
        onSelectProfile={(id) => setActiveProfileId(id)}
        modules={config.modules}
        cms={config.cms}
        flags={config.flags}
        currentUser={currentUser}
        currentPermissions={currentPermissions}
        adminClaimed={adminClaimed}
      >
        {screen === 'auth' && (
          <AuthView
            currentUser={currentUser}
            currentPermissions={currentPermissions}
            adminClaimed={adminClaimed}
            hasEnvPasscode={hasEnvPasscode}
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
            onNavigate={setScreen}
            onLaunchGoal={(goalId) => {
              setStudioGoalId(goalId);
              setScreen('studio');
            }}
            onOpenCitation={openCitation}
          />
        )}

        {screen === 'explore' && (
          <KnowledgeLibraryView
            books={books}
            bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
            onOpenCitation={openCitation}
          />
        )}

        {screen === 'ask' && (
          <AskLibraryView
            activeProfile={activeProfile}
            authToken={authToken}
            defaultLanguage={preferredLanguage}
            defaultDepth={explanationLevel}
            defaultAnalytical={analyticalMode}
            flags={config.flags}
            onOpenCitation={openCitation}
          />
        )}

        {screen === 'astrology' && (
          <AstrologyView
            activeProfile={activeProfile}
            defaultAyanamsa={config.methodology.defaultAyanamsa}
            onSaveProfile={saveProfile}
            onOpenCitation={openCitation}
          />
        )}

        {screen === 'numerology' && (
          <NumerologyView
            activeProfile={activeProfile}
            defaultRulePack={config.methodology.defaultRulePack}
            onOpenCitation={openCitation}
          />
        )}

        {screen === 'vastu' && <VastuView onOpenCitation={openCitation} />}

        {screen === 'panchang' && <PanchangView onOpenCitation={openCitation} />}

        {screen === 'compatibility' && <CompatibilityView profiles={profiles} />}

        {screen === 'lalkitab' && (
          <LalKitabView activeProfile={activeProfile} onOpenCitation={openCitation} />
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
            defaultLanguage={preferredLanguage}
            defaultDepth={explanationLevel}
            defaultAnalytical={analyticalMode}
            onSaveReport={saveReport}
            onOpenCitation={openCitation}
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
            onSelectProfile={(id) => {
              setActiveProfileId(id);
              setScreen('astrology');
            }}
            onSaveProfile={saveProfile}
            onDeleteProfile={deleteProfile}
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
            onSavePreferences={savePreferences}
            cms={config.cms}
            flags={config.flags}
            methodology={config.methodology}
            plans={config.plans}
            currentUser={currentUser}
            authToken={authToken}
            supportTickets={supportTickets}
            onRefreshSessionAndWorkspace={() => Promise.all([loadConfig(), loadWorkspace()]).then(() => undefined)}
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
