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
import type {
  CmsContentConfig,
  ExplanationLevel,
  FeatureFlagsConfig,
  PermissionKey,
  ScreenId,
  SupportedLanguage,
  UserAccount,
} from '../types/cosmic';

export interface AuthSessionPayload {
  token: string;
  user: UserAccount;
  permissions: PermissionKey[];
  adminClaimed?: boolean;
}

export function AuthView({
  currentUser,
  currentPermissions,
  adminClaimed,
  hasEnvPasscode,
  onAuthSuccess,
  onSignOut,
  onNavigate,
}: {
  currentUser: UserAccount | null;
  currentPermissions: PermissionKey[];
  adminClaimed: boolean;
  hasEnvPasscode: boolean;
  onAuthSuccess: (session: AuthSessionPayload) => void;
  onSignOut: () => void;
  onNavigate: (s: ScreenId) => void;
}) {
  const [mode, setMode] = useState<'login' | 'register' | 'claim'>(!adminClaimed ? 'claim' : 'login');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
      if (data.permissions?.includes('admin.dashboard')) {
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
        <div className="rounded-2xl border border-[#0F766E]/40 bg-[#0F766E]/8 dark:bg-[#0F766E]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#34D399]">
              <ShieldCheck className="w-4 h-4" />
              <span>Active Authenticated Session</span>
            </div>
            <div className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              {currentUser.name} ({currentUser.email})
            </div>
            <div className="text-xs text-[#5A5C6E] dark:text-[#C5C2D4] flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[#171B35] text-white font-mono">
                Role: {currentUser.role}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#C5A46D]/25 text-[#755A2A] dark:text-[#C5A46D] font-mono">
                Plan: {currentUser.planId}
              </span>
              <span>{currentPermissions.length} RBAC permissions granted</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {currentPermissions.includes('admin.dashboard') && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="h-10 px-4 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-xs font-bold cursor-pointer"
              >
                Open Admin Console
              </button>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="h-10 px-4 rounded-xl border border-rose-500/50 text-rose-600 dark:text-rose-400 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-[#171B35] text-white p-6 lg:p-8 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-widest text-[#C5A46D]">
              Workspace & Governance Access
            </div>
            <h2 className="font-display text-3xl font-bold leading-tight">
              Secure Personalization & RBAC
            </h2>
            <p className="text-xs text-[#D8D4E6] leading-relaxed">
              Sign in to isolate your personal, business, and family profiles, persist custom intelligence preferences, or access role-gated observatory governance tools.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="rounded-xl bg-white/8 border border-white/15 p-3">
              <div className="font-bold text-[#C5A46D]">In-Memory Session Tokens</div>
              <div className="text-[#D8D4E6] mt-0.5">
                Signed HMAC-SHA256 tokens stay in memory only — never written to browser storage.
              </div>
            </div>
            <div className="rounded-xl bg-white/8 border border-white/15 p-3">
              <div className="font-bold text-[#34D399]">Role-Based Access Control</div>
              <div className="text-[#D8D4E6] mt-0.5">
                {adminClaimed
                  ? 'Super Administrator has been provisioned. Additional team roles can be created in Users & Roles.'
                  : 'Initial Super Administrator setup is unclaimed. Claim ownership safely on first launch.'}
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
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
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
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Seeker Account</span>
            </button>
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
                <KeyRound className="w-3.5 h-3.5" />
                <span>Claim Super Admin</span>
              </button>
            )}
          </div>

          {mode === 'claim' && (
            <div className="rounded-xl bg-[#C5A46D]/15 border border-[#C5A46D]/40 p-3.5 text-xs text-[#252633] dark:text-[#F8F6F0] flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#755A2A] dark:text-[#C5A46D] shrink-0 mt-0.5" />
              <div>
                <strong>First-Run Governance Provisioning:</strong> Create your private Super Administrator email and password. Once claimed, this setup locks permanently so unauthenticated visitors cannot hijack admin controls.
              </div>
            </div>
          )}

          <form onSubmit={submitForm} className="space-y-4 text-xs">
            {(mode === 'register' || mode === 'claim') && (
              <label className="block font-semibold space-y-1">
                <span>Full Name</span>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={mode === 'claim' ? 'e.g., Chief Observatory Admin' : 'e.g., Meera Nair'}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
                />
              </label>
            )}

            <label className="block font-semibold space-y-1">
              <span>Email Address</span>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.org"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
              />
            </label>

            <label className="block font-semibold space-y-1">
              <span>Password {mode !== 'login' ? '(minimum 8 characters)' : ''}</span>
              <input
                required
                type="password"
                minLength={mode === 'login' ? 1 : 8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter secure password"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm"
              />
            </label>

            {mode === 'claim' && hasEnvPasscode && (
              <label className="block font-semibold space-y-1">
                <span>Server ADMIN_PASSCODE Secret</span>
                <input
                  required
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Configured ADMIN_PASSCODE"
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
                  ? 'Authenticating...'
                  : mode === 'login'
                    ? 'Sign In'
                    : mode === 'register'
                      ? 'Create Account & Continue'
                      : 'Provision Super Administrator'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const DEPTH_OPTIONS: {
  id: ExplanationLevel;
  title: string;
  desc: string;
}[] = [
  { id: 'simple', title: 'Simple', desc: 'Plain-language takeaways with minimal jargon.' },
  { id: 'standard', title: 'Standard', desc: 'Balanced terminology, citations, and next steps.' },
  { id: 'advanced', title: 'Advanced', desc: 'Cross-system mechanics, rule packs, and nuances.' },
  { id: 'expert', title: 'Expert Research', desc: 'Full methodology, uncertainty limits, and ephemeris notes.' },
];

export function OnboardingView({
  cms,
  flags,
  language,
  explanationLevel,
  analyticalMode,
  onSavePreferences,
  onLaunchStudioWithGoal,
  onFinish,
}: {
  cms: CmsContentConfig;
  flags: FeatureFlagsConfig;
  language: SupportedLanguage;
  explanationLevel: ExplanationLevel;
  analyticalMode: boolean;
  onSavePreferences: (prefs: {
    preferredLanguage: SupportedLanguage;
    explanationLevel: ExplanationLevel;
    analyticalMode: boolean;
  }) => Promise<void>;
  onLaunchStudioWithGoal: (goalId: string) => void;
  onFinish: () => void;
}) {
  const [selLang, setSelLang] = useState<SupportedLanguage>(language);
  const [selDepth, setSelDepth] = useState<ExplanationLevel>(explanationLevel);
  const [selAnalytical, setSelAnalytical] = useState<boolean>(analyticalMode);
  const [saving, setSaving] = useState(false);

  const starterGoals = [
    { id: 'career_direction', label: 'Understand my career direction' },
    { id: 'start_business', label: 'Start or expand a business' },
    { id: 'strengths_weaknesses', label: 'Understand my strengths & weaknesses' },
    { id: 'five_year_plan', label: 'Plan my next five years' },
  ];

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
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-[#755A2A] dark:text-[#C5A46D]">
            Guided Setup
          </div>
          <h2 className="font-display text-3xl font-bold text-[#171B35] dark:text-white mt-1">
            {cms.onboardingTitle}
          </h2>
          <p className="text-sm text-[#5A5C6E] dark:text-[#B8B5C8] mt-1">{cms.onboardingSubtitle}</p>
        </div>

        {/* Language */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#171B35] dark:text-white">
            1. Preferred Reading Language
          </div>
          <div className="flex flex-wrap gap-2">
            {flags.enabledLanguages.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setSelLang(lang)}
                className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border ${
                  selLang === lang
                    ? 'border-[#6957A5] bg-[#6957A5] text-white'
                    : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Explanation Depth */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#171B35] dark:text-white">
            2. Explanation Level (Reading Depth)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {DEPTH_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelDepth(opt.id)}
                className={`rounded-xl border p-3.5 text-left cursor-pointer ${
                  selDepth === opt.id
                    ? 'border-[#6957A5] bg-[#6957A5]/10 dark:border-[#C5A46D] dark:bg-[#6957A5]/25'
                    : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0]/60 dark:bg-[#161B34]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#171B35] dark:text-white">{opt.title}</span>
                  {selDepth === opt.id && <CheckCircle2 className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D]" />}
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
                <Compass className="w-4 h-4" />
                <span>Analytical / Research Perspective Mode</span>
              </div>
              <p className="text-xs text-[#252633] dark:text-[#D5D2E3]">
                When enabled, every report section exposes explicit calculation formulas, input certainty grading, historical vs. empirical distinctions, and zero mystical framing.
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
              {selAnalytical ? 'Analytical Mode: ON' : 'Analytical Mode: OFF'}
            </button>
          </div>
        )}

        {/* Quick Goal Launch */}
        <div className="space-y-2.5 pt-2 border-t border-[#EEE8DC] dark:border-[#262E54]">
          <div className="text-xs font-bold uppercase tracking-wider text-[#171B35] dark:text-white">
            3. Optional: Launch Directly Into a Concrete Goal
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {starterGoals.map((g) => (
              <button
                key={g.id}
                type="button"
                disabled={saving}
                onClick={() => handleSave(g.id)}
                className="rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] hover:border-[#6957A5] p-3 text-left text-xs font-semibold flex items-center justify-between cursor-pointer"
              >
                <span>{g.label}</span>
                <Sparkles className="w-3.5 h-3.5 text-[#6957A5] dark:text-[#C5A46D]" />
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
            <span>{saving ? 'Saving Preferences...' : 'Save & Enter Home Dashboard'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
