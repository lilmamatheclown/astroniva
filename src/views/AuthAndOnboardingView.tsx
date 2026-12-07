import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  KeyRound,
  LogIn,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LanguageSelector } from '../components/LanguageSelector';
import { DEFAULT_LANGUAGE_CATALOG, normalizeLanguageTag } from '../i18n/languageRegistry';
import { formatLocalizedDateTime } from '../i18n/localeFormatting';
import type {
  CmsContentConfig,
  ExplanationLevel,
  FeatureFlagsConfig,
  LanguageCode,
  LanguageDefinition,
  PermissionKey,
  ScreenId,
  SupportedLanguage,
  UserAccount,
  UserLanguagePreferences,
} from '../types/cosmic';

export interface AuthSessionPayload {
  token: string;
  csrfToken?: string;
  sessionId?: string;
  user: UserAccount;
  permissions: PermissionKey[];
  adminClaimed?: boolean;
}

export function AuthView({
  currentUser,
  currentPermissions,
  authToken,
  adminClaimed,
  hasEnvPasscode,
  allowPublicRegistration = true,
  languagePreferences,
  languagesCatalog,
  onChangeInterfaceLanguage,
  languageSwitching = false,
  onAuthSuccess,
  onSignOut,
  onNavigate,
}: {
  currentUser: UserAccount | null;
  currentPermissions: PermissionKey[];
  authToken: string | null;
  adminClaimed: boolean;
  hasEnvPasscode: boolean;
  allowPublicRegistration?: boolean;
  languagePreferences?: UserLanguagePreferences;
  languagesCatalog?: LanguageDefinition[];
  onChangeInterfaceLanguage?: (code: LanguageCode) => void | Promise<void>;
  languageSwitching?: boolean;
  onAuthSuccess: (session: AuthSessionPayload) => void;
  onSignOut: () => void;
  onNavigate: (s: ScreenId) => void;
}) {
  const { t } = useTranslation(['onboarding', 'common', 'forms', 'navigation']);
  const [mode, setMode] = useState<'login' | 'register' | 'claim'>(!adminClaimed ? 'claim' : 'login');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Active sessions & password change state when authenticated
  const [sessions, setSessions] = useState<import('../types/cosmic').UserSessionSummary[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionMsg, setSessionMsg] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwStatus, setPwStatus] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwLoading, setPwLoading] = useState(false);

  const authHeaders = () => {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) h.Authorization = `Bearer ${authToken}`;
    return h;
  };

  const fetchSessions = React.useCallback(async () => {
    if (!currentUser) return;
    setSessionsLoading(true);
    try {
      const res = await fetch('/api/v1/auth/sessions', {
        credentials: 'include',
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });
      if (res.ok) {
        const d = await res.json();
        setSessions(d.sessions || []);
      }
    } finally {
      setSessionsLoading(false);
    }
  }, [currentUser, authToken]);

  React.useEffect(() => {
    if (currentUser) {
      fetchSessions();
    } else {
      setSessions([]);
    }
  }, [currentUser, fetchSessions]);

  const revokeSession = async (id: string) => {
    setSessionMsg(null);
    const res = await fetch(`/api/v1/auth/sessions/${encodeURIComponent(id)}/revoke`, {
      method: 'POST',
      credentials: 'include',
      headers: authHeaders(),
    });
    const d = await res.json();
    if (res.ok) {
      setSessions(d.sessions || []);
      setSessionMsg(id === 'others' ? 'Revoked all other active sessions.' : `Revoked session ${id}.`);
    } else {
      setSessionMsg(d.error || 'Could not revoke session.');
    }
  };

  const submitPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwStatus(null);
    setPwLoading(true);
    try {
      const res = await fetch('/api/v1/auth/change-password', {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders(),
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const d = await res.json();
      if (!res.ok) {
        setPwError(d.error || 'Unable to change password.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setPwStatus(t('onboarding:passwordChanged'));
      await fetchSessions();
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Network error.');
    } finally {
      setPwLoading(false);
    }
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint =
        mode === 'login'
          ? '/api/v1/auth/login'
          : mode === 'register'
            ? '/api/v1/auth/register'
            : '/api/v1/auth/claim-admin';

      const body =
        mode === 'login'
          ? { email, password }
          : mode === 'register'
            ? { email, name, password }
            : { email, name, password, passcode: passcode || undefined };

      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      onAuthSuccess(data as AuthSessionPayload);
      setPassword('');
      setPasscode('');
      if (data.permissions?.includes('admin.dashboard') || data.permissions?.includes('config.read')) {
        onNavigate('admin');
      } else {
        onNavigate('home');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {currentUser && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#0F766E]/40 bg-[#0F766E]/8 dark:bg-[#0F766E]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#34D399]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{t('onboarding:activeSession')}</span>
              </div>
              <div className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                {currentUser.name} (<bdi className="ltr-preserve">{currentUser.email}</bdi>)
              </div>
              <div className="text-xs text-[#5A5C6E] dark:text-[#C5C2D4] flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#171B35] text-white font-mono">
                  {t('onboarding:roleLabel')}: {currentUser.role}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#C5A46D]/25 text-[#755A2A] dark:text-[#C5A46D] font-mono">
                  {t('onboarding:planLabel')}: {currentUser.planId}
                </span>
                <span>{t('onboarding:permissionsGranted', { count: currentPermissions.length })}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {(currentPermissions.includes('admin.dashboard') || currentPermissions.includes('config.read')) && (
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="h-10 px-4 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-xs font-bold cursor-pointer"
                >
                  {t('onboarding:openAdminConsole')}
                </button>
              )}
              <button
                type="button"
                onClick={onSignOut}
                className="h-10 px-4 rounded-xl border border-rose-500/50 text-rose-600 dark:text-rose-400 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>{t('common:signOut')}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Active Sessions Management */}
            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="font-display text-lg font-bold text-[#171B35] dark:text-white">
                  {t('onboarding:sessionsTitle', { count: sessions.length })}
                </div>
                <button
                  type="button"
                  onClick={() => revokeSession('others')}
                  className="h-8 px-3 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 font-semibold cursor-pointer"
                >
                  {t('onboarding:revokeOthers')}
                </button>
              </div>
              {sessionMsg && (
                <div className="rounded-lg bg-[#0F766E]/10 px-3 py-2 text-[#0F766E] dark:text-[#34D399] font-semibold">
                  {sessionMsg}
                </div>
              )}
              {sessionsLoading ? (
                <p className="text-[#5A5C6E]">{t('common:loading')}</p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {sessions.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-mono font-semibold text-[#171B35] dark:text-white truncate ltr-preserve">
                          {s.id} {s.current ? `(${t('common:active')})` : ''}
                        </div>
                        <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">
                          {t('onboarding:expiresLabel')}{' '}
                          {languagePreferences
                            ? formatLocalizedDateTime(s.expiresAt, languagePreferences)
                            : s.expiresAt.slice(0, 16).replace('T', ' ')}
                          {s.revokedAt ? ` · ${t('onboarding:revokedLabel')} ${s.revokedAt.slice(0, 16).replace('T', ' ')}` : ''}
                        </div>
                      </div>
                      {!s.revokedAt && !s.current && (
                        <button
                          type="button"
                          onClick={() => revokeSession(s.id)}
                          className="h-7 px-2.5 rounded border border-rose-500/40 text-rose-600 font-semibold cursor-pointer shrink-0"
                        >
                          {t('onboarding:revoke')}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Password Change */}
            <form
              onSubmit={submitPasswordChange}
              className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3"
            >
              <div className="font-display text-lg font-bold text-[#171B35] dark:text-white">
                {t('onboarding:changePasswordTitle')}
              </div>
              <input
                required
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder={t('onboarding:currentPassword')}
                className="w-full h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              />
              <input
                required
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t('onboarding:newPassword')}
                className="w-full h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              />
              {pwError && <div className="text-rose-600 font-semibold">{pwError}</div>}
              {pwStatus && <div className="text-[#0F766E] dark:text-[#34D399] font-semibold">{pwStatus}</div>}
              <button
                type="submit"
                disabled={pwLoading}
                className="h-9 px-4 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer disabled:opacity-50"
              >
                {pwLoading ? t('onboarding:updatingPassword') : t('onboarding:updatePassword')}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-[#171B35] text-white p-6 lg:p-8 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-widest text-[#C5A46D]">
                {t('navigation:workspaceAndTrust')}
              </div>
              {onChangeInterfaceLanguage && languagePreferences && (
                <LanguageSelector
                  currentLanguage={languagePreferences.interfaceLanguage}
                  languages={languagesCatalog}
                  onSelectLanguage={onChangeInterfaceLanguage}
                  isLoading={languageSwitching}
                  variant="compact"
                  align="start"
                />
              )}
            </div>
            <h2 className="font-display text-3xl font-bold leading-tight">
              {t('onboarding:authTitle')}
            </h2>
            <p className="text-xs text-[#D8D4E6] leading-relaxed">
              {t('onboarding:authDesc')}
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="rounded-xl bg-white/8 border border-white/15 p-3">
              <div className="font-bold text-[#C5A46D]">HttpOnly + SQLite</div>
              <div className="text-[#D8D4E6] mt-0.5">
                {t('subscriptions:auditGuarantee')}
              </div>
            </div>
            <div className="rounded-xl bg-white/8 border border-white/15 p-3">
              <div className="font-bold text-[#34D399]">RBAC</div>
              <div className="text-[#D8D4E6] mt-0.5">
                {adminClaimed
                  ? t('onboarding:claimNoticeBody')
                  : t('onboarding:claimNoticeTitle')}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 lg:p-8 space-y-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#171B35] dark:bg-[#6957A5] text-white'
                  : 'bg-[#EEE8DC] dark:bg-[#222A4A] text-[#252633] dark:text-[#D5D2E3]'
              }`}
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>{t('onboarding:tabSignIn')}</span>
            </button>
            {allowPublicRegistration && (
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  mode === 'register'
                    ? 'bg-[#171B35] dark:bg-[#6957A5] text-white'
                    : 'bg-[#EEE8DC] dark:bg-[#222A4A] text-[#252633] dark:text-[#D5D2E3]'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5 shrink-0" />
                <span>{t('onboarding:tabRegister')}</span>
              </button>
            )}
            {(!adminClaimed || hasEnvPasscode) && (
              <button
                type="button"
                onClick={() => {
                  setMode('claim');
                  setError(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  mode === 'claim'
                    ? 'bg-[#755A2A] dark:bg-[#C5A46D] text-white dark:text-[#171B35]'
                    : 'bg-[#C5A46D]/20 text-[#755A2A] dark:text-[#C5A46D]'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5 shrink-0" />
                <span>{t('onboarding:tabClaimAdmin')}</span>
              </button>
            )}
          </div>

          {mode === 'claim' && (
            <div className="rounded-xl bg-[#C5A46D]/15 border border-[#C5A46D]/40 p-3.5 text-xs text-[#252633] dark:text-[#F8F6F0] flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#755A2A] dark:text-[#C5A46D] shrink-0 mt-0.5" />
              <div>
                <strong>{t('onboarding:claimNoticeTitle')}</strong> {t('onboarding:claimNoticeBody')}
              </div>
            </div>
          )}

          <form onSubmit={submitForm} className="space-y-4 text-xs">
            {(mode === 'register' || mode === 'claim') && (
              <label className="block font-semibold space-y-1">
                <span>{t('onboarding:fullName')}</span>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Meera Nair"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
                />
              </label>
            )}

            <label className="block font-semibold space-y-1">
              <span>{t('onboarding:emailAddress')}</span>
              <input
                required
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.org"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm text-start"
              />
            </label>

            <label className="block font-semibold space-y-1">
              <span>
                {t('onboarding:passwordLabel')} {mode !== 'login' ? t('onboarding:min8Chars') : ''}
              </span>
              <input
                required
                type="password"
                minLength={mode === 'login' ? 1 : 8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
              />
            </label>

            {mode === 'claim' && hasEnvPasscode && (
              <label className="block font-semibold space-y-1">
                <span>{t('onboarding:adminPasscode')}</span>
                <input
                  required
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="ADMIN_PASSCODE"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
                />
              </label>
            )}

            {error && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/40 p-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold text-sm inline-flex items-center justify-center gap-2 hover:opacity-95 cursor-pointer disabled:opacity-50"
            >
              <span>
                {loading
                  ? t('onboarding:authenticating')
                  : mode === 'login'
                    ? t('onboarding:submitSignIn')
                    : mode === 'register'
                      ? t('onboarding:submitRegister')
                      : t('onboarding:submitClaim')}
              </span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function OnboardingView({
  flags,
  language,
  explanationLevel,
  analyticalMode,
  languagePreferences,
  languagesCatalog,
  onChangeInterfaceLanguage,
  onSavePreferences,
  onLaunchStudioWithGoal,
  onFinish,
}: {
  cms?: CmsContentConfig;
  flags: FeatureFlagsConfig;
  language: SupportedLanguage;
  explanationLevel: ExplanationLevel;
  analyticalMode: boolean;
  languagePreferences?: UserLanguagePreferences;
  languagesCatalog?: LanguageDefinition[];
  onChangeInterfaceLanguage?: (code: LanguageCode) => void | Promise<void>;
  onSavePreferences: (prefs: {
    preferredLanguage: SupportedLanguage;
    explanationLevel: ExplanationLevel;
    analyticalMode: boolean;
  }) => Promise<void>;
  onLaunchStudioWithGoal: (goalId: string) => void;
  onFinish: () => void;
}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const catalog = languagesCatalog && languagesCatalog.length > 0 ? languagesCatalog : DEFAULT_LANGUAGE_CATALOG;
  const activeLanguages = catalog.filter((l) => l.enabled && l.rolloutStatus !== 'unavailable');
  const [selLang, setSelLang] = useState<SupportedLanguage>(
    normalizeLanguageTag(languagePreferences?.interfaceLanguage || language, catalog)
  );
  const [selDepth, setSelDepth] = useState<ExplanationLevel>(explanationLevel);
  const [selAnalytical, setSelAnalytical] = useState<boolean>(analyticalMode);
  const [saving, setSaving] = useState(false);

  const depthOptions: { id: ExplanationLevel; title: string; desc: string }[] = [
    { id: 'simple', title: t('onboarding:depthSimple'), desc: t('onboarding:depthSimpleDesc') },
    { id: 'standard', title: t('onboarding:depthStandard'), desc: t('onboarding:depthStandardDesc') },
    { id: 'advanced', title: t('onboarding:depthAdvanced'), desc: t('onboarding:depthAdvancedDesc') },
    { id: 'expert', title: t('onboarding:depthExpert'), desc: t('onboarding:depthExpertDesc') },
  ];

  const starterGoals = [
    { id: 'career_direction', label: t('onboarding:goalCareer') },
    { id: 'start_business', label: t('onboarding:goalBusiness') },
    { id: 'strengths_weaknesses', label: t('onboarding:goalStrengths') },
    { id: 'five_year_plan', label: t('onboarding:goalFiveYear') },
  ];

  const handleLanguagePick = async (code: LanguageCode) => {
    setSelLang(code);
    if (onChangeInterfaceLanguage) {
      await onChangeInterfaceLanguage(code);
    }
  };

  const handleSave = async (targetGoal?: string) => {
    setSaving(true);
    try {
      await onSavePreferences({
        preferredLanguage: selLang,
        explanationLevel: selDepth,
        analyticalMode: selAnalytical,
      });
      if (targetGoal) {
        onLaunchStudioWithGoal(targetGoal);
      } else {
        onFinish();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-3xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-[#755A2A] dark:text-[#C5A46D]">
              {t('onboarding:eyebrow')}
            </div>
            <h2 className="font-display text-3xl font-bold text-[#171B35] dark:text-white mt-1">
              {t('onboarding:title')}
            </h2>
            <p className="text-sm text-[#5A5C6E] dark:text-[#B8B5C8] mt-1">{t('onboarding:subtitle')}</p>
          </div>
          <LanguageSelector
            currentLanguage={selLang}
            languages={catalog}
            onSelectLanguage={handleLanguagePick}
            variant="pill"
          />
        </div>

        {/* Language Catalog Picker */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#171B35] dark:text-white">
            {t('onboarding:step1Lang')}
          </div>
          <div className="flex flex-wrap gap-2">
            {activeLanguages.slice(0, 12).map((langDef) => {
              const selected = normalizeLanguageTag(selLang, catalog) === langDef.code;
              return (
                <button
                  key={langDef.code}
                  type="button"
                  onClick={() => handleLanguagePick(langDef.code)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer border inline-flex items-center gap-2 transition-colors ${
                    selected
                      ? 'border-[#6957A5] bg-[#6957A5] text-white'
                      : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] hover:border-[#6957A5]'
                  }`}
                >
                  <span>{langDef.nativeName}</span>
                  <span className="text-[10px] opacity-75">({langDef.englishName})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Explanation Depth */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#171B35] dark:text-white">
            {t('onboarding:step2Depth')}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {depthOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelDepth(opt.id)}
                className={`rounded-xl border p-3.5 text-start cursor-pointer ${
                  selDepth === opt.id
                    ? 'border-[#6957A5] bg-[#6957A5]/10 dark:border-[#C5A46D] dark:bg-[#6957A5]/25'
                    : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0]/60 dark:bg-[#161B34]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#171B35] dark:text-white">{opt.title}</span>
                  {selDepth === opt.id && <CheckCircle2 className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D] shrink-0" />}
                </div>
                <div className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] mt-1">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Analytical Mode */}
        {flags.enableAnalyticalMode && (
          <div className="rounded-2xl border border-[#0F766E]/40 bg-[#0F766E]/8 dark:bg-[#0F766E]/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-bold text-sm text-[#0F766E] dark:text-[#34D399] flex items-center gap-1.5">
                <Compass className="w-4 h-4 shrink-0" />
                <span>{t('onboarding:analyticalTitle')}</span>
              </div>
              <p className="text-xs text-[#252633] dark:text-[#D5D2E3]">
                {t('onboarding:analyticalDesc')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelAnalytical((a) => !a)}
              className={`h-10 px-4 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
                selAnalytical
                  ? 'bg-[#0F766E] text-white'
                  : 'border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240]'
              }`}
            >
              {selAnalytical ? t('onboarding:analyticalOn') : t('onboarding:analyticalOff')}
            </button>
          </div>
        )}

        {/* Quick Goal Launch */}
        <div className="space-y-2.5 pt-2 border-t border-[#EEE8DC] dark:border-[#262E54]">
          <div className="text-xs font-bold uppercase tracking-wider text-[#171B35] dark:text-white">
            {t('onboarding:step3Goal')}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {starterGoals.map((g) => (
              <button
                key={g.id}
                type="button"
                disabled={saving}
                onClick={() => handleSave(g.id)}
                className="rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] hover:border-[#6957A5] p-3 text-start text-xs font-semibold flex items-center justify-between cursor-pointer"
              >
                <span>{g.label}</span>
                <Sparkles className="w-3.5 h-3.5 text-[#6957A5] dark:text-[#C5A46D] shrink-0" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave()}
            className="h-11 px-6 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>{saving ? t('onboarding:savingBtn') : t('onboarding:saveFinishBtn')}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
}

