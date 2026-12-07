import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  Check,
  Download,
  Edit3,
  FlaskConical,
  History,
  Layers,
  MessageSquarePlus,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { ThreeLensCard } from '../components/ThreeLensCard';
import { ModularReportView } from './ModularReportView';
import { GOAL_BLUEPRINTS } from '../engines/personalizationEngine';
import { ALL_REPORT_SECTIONS } from '../server/defaultConfig';
import type {
  BirthProfileInput,
  CmsContentConfig,
  CombinedAnalysisResponse,
  DomainId,
  DynamicModuleConfig,
  ExplanationLevel,
  FeatureFlagsConfig,
  GoalIntentPlan,
  HabitLogEntry,
  KnowledgePassage,
  MethodologyConfig,
  ProfileType,
  ReportPresetConfig,
  ReportPresetId,
  ReportSectionId,
  SavedReport,
  ScreenId,
  SubscriptionPlanConfig,
  SupportedLanguage,
  SupportTicket,
  TimelineEvent,
  UserAccount,
} from '../types/cosmic';

const DOMAIN_LABELS: { id: DomainId; label: string; desc: string }[] = [
  { id: 'astrology', label: 'Parashari Jyotish', desc: 'Sidereal Lagna, Nakshatra & Dasha' },
  { id: 'numerology', label: 'Numerology & Lo Shu', desc: 'Life Path & Pythagorean/Chaldean matrix' },
  { id: 'vastu', label: 'Vastu Shastra', desc: 'Mandala & daylight alignment' },
  { id: 'panchang', label: 'Panchang & Muhurat', desc: 'Solar-lunar timing & Choghadiya' },
  { id: 'lalkitab', label: 'Lal Kitab', desc: 'Fixed Aries Pakka Ghar contrast' },
  { id: 'psychology', label: 'Behavioral Psychology', desc: 'IPIP Big Five & habit loop' },
  { id: 'scriptures', label: 'Gita & Upanishads', desc: 'Philosophical agency anchor' },
  { id: 'palmistry', label: 'Hastarekha (Opt-In)', desc: 'Cultural motif lens' },
  { id: 'samudrika', label: 'Samudrika (Opt-In)', desc: 'Classical iconography boundaries' },
  { id: 'gemstones', label: 'Gemstones & Upaya', desc: 'Mineralogy & zero-cost habits' },
];

export function CombinedStudioView({
  activeProfile,
  initialGoalId,
  authToken,
  modules,
  reportPresets,
  flags,
  defaultLanguage,
  defaultDepth,
  defaultAnalytical,
  onSaveReport,
  onOpenCitation,
  onNavigate,
}: {
  activeProfile: BirthProfileInput;
  initialGoalId?: string;
  authToken: string | null;
  modules: DynamicModuleConfig[];
  reportPresets: ReportPresetConfig[];
  flags: FeatureFlagsConfig;
  defaultLanguage: SupportedLanguage;
  defaultDepth: ExplanationLevel;
  defaultAnalytical: boolean;
  onSaveReport: (rep: {
    parentReportId?: string;
    title: string;
    type: SavedReport['type'];
    summary: string;
    systems: DomainId[];
    citationIds: string[];
    payload?: unknown;
  }) => Promise<void>;
  onOpenCitation: (cid: string) => void;
  onNavigate: (s: ScreenId) => void;
}) {
  const [goalCategory, setGoalCategory] = useState<string>(initialGoalId || 'career_direction');
  const [question, setQuestion] = useState<string>('');
  const [intentPlan, setIntentPlan] = useState<GoalIntentPlan | null>(null);
  const [selectedSystems, setSelectedSystems] = useState<DomainId[]>([
    'astrology',
    'numerology',
    'psychology',
    'scriptures',
  ]);
  const [presetId, setPresetId] = useState<ReportPresetId>('detailed');
  const [customSections, setCustomSections] = useState<ReportSectionId[]>([
    'executive_summary',
    'user_profile_inputs',
    'main_question',
    'domain_analysis',
    'recommended_actions',
    'sources_references',
  ]);
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>(defaultDepth);
  const [language, setLanguage] = useState<SupportedLanguage>(defaultLanguage);
  const [analyticalMode, setAnalyticalMode] = useState<boolean>(defaultAnalytical);
  const [useAiSynthesis, setUseAiSynthesis] = useState(false);

  const [planning, setPlanning] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<CombinedAnalysisResponse | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [parentReportId, setParentReportId] = useState<string | undefined>(undefined);

  const runPlanner = async (goalId: string, qText: string, explicit?: DomainId[]) => {
    setPlanning(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/v1/personalization/plan', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          goalCategory: goalId,
          question: qText,
          profile: activeProfile,
          explicitDomains: explicit,
        }),
      });
      if (res.ok) {
        const data: GoalIntentPlan = await res.json();
        setIntentPlan(data);
        if (!explicit) {
          setSelectedSystems(data.recommendedSystems);
          setPresetId(data.suggestedPreset);
        }
      }
    } finally {
      setPlanning(false);
    }
  };

  useEffect(() => {
    const bp = GOAL_BLUEPRINTS.find((b) => b.id === (initialGoalId || 'career_direction'));
    if (initialGoalId) {
      setGoalCategory(initialGoalId);
    }
    runPlanner(initialGoalId || 'career_direction', bp?.promptHint || question);
  }, [activeProfile.id, initialGoalId]);

  const toggleSystem = (id: DomainId) => {
    setSelectedSystems((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const toggleCustomSection = (id: ReportSectionId) => {
    setCustomSections((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const runAnalysis = async () => {
    setRunning(true);
    setSavedNotice(false);
    setError(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/v1/analyses', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          profile: activeProfile,
          selectedSystems,
          goalCategory,
          question: question.trim() || undefined,
          presetId,
          customSectionIds: presetId === 'custom' ? customSections : undefined,
          explanationLevel,
          analyticalMode,
          language,
          useAiSynthesis,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not generate report.');
        return;
      }
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error.');
    } finally {
      setRunning(false);
    }
  };

  const enabledDomains = new Set(modules.filter((m) => m.enabled && m.domainId).map((m) => m.domainId!));
  const activePreset = reportPresets.find((p) => p.id === presetId) || reportPresets[0];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-5 no-print">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D] flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" />
              <span>Intent-First Intelligence Builder</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white mt-0.5">
              Modular Multi-System Report Studio
            </h2>
            <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] mt-1">
              Active Profile: <strong>{activeProfile.name}</strong> ({activeProfile.profileType || 'personal'}) · Occupation:{' '}
              {activeProfile.occupation || 'Not specified'} ·{' '}
              <button
                type="button"
                onClick={() => onNavigate('workspace')}
                className="text-[#6957A5] dark:text-[#C5A46D] font-semibold underline cursor-pointer"
              >
                Edit context & timeline
              </button>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {flags.enableAnalyticalMode && (
              <button
                type="button"
                onClick={() => setAnalyticalMode((a) => !a)}
                className={`h-10 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  analyticalMode
                    ? 'bg-[#0F766E] border-[#0F766E] text-white'
                    : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>Analytical Mode: {analyticalMode ? 'ON' : 'OFF'}</span>
              </button>
            )}
            {flags.enableAiSynthesis && (
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer bg-[#F8F6F0] dark:bg-[#222A4A] px-3.5 h-10 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E]">
                <input
                  type="checkbox"
                  checked={useAiSynthesis}
                  onChange={(e) => setUseAiSynthesis(e.target.checked)}
                  className="w-4 h-4 accent-[#6957A5]"
                />
                <Sparkles className="w-3.5 h-3.5 text-[#6957A5] dark:text-[#C5A46D]" />
                <span>Gemini Synthesis</span>
              </label>
            )}
          </div>
        </div>

        {/* Step 1: Goal & Question */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 text-xs">
          <label className="lg:col-span-4 font-semibold space-y-1">
            <span>1. Primary Goal Category</span>
            <select
              value={goalCategory}
              onChange={(e) => {
                const next = e.target.value;
                setGoalCategory(next);
                runPlanner(next, question);
              }}
              className="w-full h-11 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              {GOAL_BLUEPRINTS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
              <option value="auto">Custom Question (Auto-Detect)</option>
            </select>
          </label>
          <label className="lg:col-span-6 font-semibold space-y-1">
            <span>Specific Question or Decision Context (optional)</span>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., Should I transition into product architecture over the next 18 months?"
              className="w-full h-11 px-3.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <div className="lg:col-span-2 flex items-end">
            <button
              type="button"
              disabled={planning}
              onClick={() => runPlanner(goalCategory, question)}
              className="w-full h-11 rounded-xl border border-[#6957A5] text-[#6957A5] dark:text-[#C5A46D] dark:border-[#C5A46D] font-bold hover:bg-[#6957A5]/10 cursor-pointer"
            >
              {planning ? 'Planning...' : 'Plan Modules'}
            </button>
          </div>
        </div>

        {/* Intent Plan Diagnostics */}
        {intentPlan && (
          <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] border border-[#E5DFD2] dark:border-[#2C345E] p-4 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#171B35] dark:text-white">
                Intent Plan · {intentPlan.goalCategory}
              </span>
              <span className="text-[#0F766E] dark:text-[#34D399] font-semibold">
                Target Outcome: {intentPlan.expectedOutcome}
              </span>
            </div>
            {intentPlan.missingEssentialInputs.length > 0 && (
              <div className="text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Missing / Uncertain Inputs ({intentPlan.missingEssentialInputs.join(', ')}) — the report will label these honestly rather than fabricating data.
                </span>
              </div>
            )}
          </div>
        )}

        {/* Domain System Selector */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#5A5C6E] dark:text-[#9E9AB6]">
            2. Selected Knowledge Systems ({selectedSystems.length} active — auto-pruned for clarity, toggle to override)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {DOMAIN_LABELS.filter((sys) => enabledDomains.size === 0 || enabledDomains.has(sys.id)).map((sys) => {
              const active = selectedSystems.includes(sys.id);
              const reason = intentPlan?.inclusionRationale[sys.id];
              return (
                <button
                  key={sys.id}
                  type="button"
                  onClick={() => toggleSystem(sys.id)}
                  title={reason || sys.desc}
                  className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[#6957A5] bg-[#6957A5]/10 dark:bg-[#6957A5]/25 dark:border-[#C5A46D]'
                      : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0]/50 dark:bg-[#161B34] opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold text-xs text-[#171B35] dark:text-white">{sys.label}</span>
                    {active && <Check className="w-3.5 h-3.5 text-[#6957A5] dark:text-[#C5A46D] shrink-0" />}
                  </div>
                  <div className="text-[11px] text-[#5A5C6E] dark:text-[#B8B5C8] mt-1 line-clamp-2">
                    {reason || sys.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Preset, Depth, Language */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-[#EEE8DC] dark:border-[#262E54]">
          <label className="font-semibold space-y-1">
            <span>3. Report Depth Preset</span>
            <select
              value={presetId}
              onChange={(e) => setPresetId(e.target.value as ReportPresetId)}
              className="w-full h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              {reportPresets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.id === 'custom' ? customSections.length : p.sections.length} sections)
                </option>
              ))}
            </select>
          </label>
          <label className="font-semibold space-y-1">
            <span>Explanation Level</span>
            <select
              value={explanationLevel}
              onChange={(e) => setExplanationLevel(e.target.value as ExplanationLevel)}
              className="w-full h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              <option value="simple">Simple (Plain English)</option>
              <option value="standard">Standard</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert / Methodology</option>
            </select>
          </label>
          <label className="font-semibold space-y-1">
            <span>Output Language</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="w-full h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              {flags.enabledLanguages.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        </div>

        {activePreset && (
          <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
            <strong>{activePreset.name}:</strong> {activePreset.description}
          </p>
        )}

        {presetId === 'custom' && (
          <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] border border-[#DDD6C7] dark:border-[#2C345E] p-4 space-y-2">
            <div className="text-xs font-bold text-[#171B35] dark:text-white">
              Custom Report Section Selection ({customSections.length} / {ALL_REPORT_SECTIONS.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_REPORT_SECTIONS.map((sec) => {
                const chosen = customSections.includes(sec.id);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => toggleCustomSection(sec.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      chosen
                        ? 'bg-[#171B35] dark:bg-[#6957A5] text-white'
                        : 'bg-white dark:bg-[#1D2240] border border-[#DDD6C7] dark:border-[#2C345E]'
                    }`}
                  >
                    {sec.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/40 p-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={runAnalysis}
            disabled={running}
            className="h-11 px-6 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer hover:opacity-95 disabled:opacity-50"
          >
            <Layers className="w-4 h-4" />
            <span>{running ? 'Generating Modular Report...' : 'Generate Modular Intelligence Report'}</span>
          </button>
        </div>
      </section>

      {report && (
        <ModularReportView
          report={report}
          savedNotice={savedNotice}
          parentReportId={parentReportId}
          onSaveReport={async (rep) => {
            await onSaveReport(rep);
            setSavedNotice(true);
            setParentReportId(undefined);
          }}
          onOpenCitation={onOpenCitation}
        />
      )}
    </div>
  );
}

const PROFILE_TYPES: { id: ProfileType; label: string }[] = [
  { id: 'personal', label: 'Personal' },
  { id: 'professional', label: 'Professional' },
  { id: 'business', label: 'Business / Startup' },
  { id: 'family', label: 'Family' },
  { id: 'project', label: 'Project' },
];

export function WorkspaceView({
  profiles,
  bookmarks,
  passages,
  savedReports,
  habitLogs,
  authToken,
  flags,
  onSelectProfile,
  onSaveProfile,
  onDeleteProfile,
  onOpenCitation,
  onClearData,
}: {
  profiles: BirthProfileInput[];
  bookmarks: string[];
  passages: KnowledgePassage[];
  savedReports: SavedReport[];
  habitLogs: HabitLogEntry[];
  authToken: string | null;
  flags: FeatureFlagsConfig;
  onSelectProfile: (id: string) => void;
  onSaveProfile: (p: BirthProfileInput) => Promise<void>;
  onDeleteProfile: (id: string) => Promise<void>;
  onOpenCitation: (cid: string) => void;
  onClearData: () => Promise<void>;
}) {
  const [typeFilter, setTypeFilter] = useState<ProfileType | 'all'>('all');
  const [editingProfile, setEditingProfile] = useState<BirthProfileInput | null>(null);
  const [goalsDraft, setGoalsDraft] = useState('');
  const [valuesDraft, setValuesDraft] = useState('');
  const [newMilestone, setNewMilestone] = useState<{
    era: TimelineEvent['era'];
    dateOrPeriod: string;
    title: string;
    category: TimelineEvent['category'];
    notes: string;
  }>({
    era: 'present',
    dateOrPeriod: '2026-12',
    title: '',
    category: 'career',
    notes: '',
  });
  const [inspectReport, setInspectReport] = useState<SavedReport | null>(null);

  const bookmarkedPassages = passages.filter((p) => bookmarks.includes(p.citationId));
  const filteredProfiles =
    typeFilter === 'all' ? profiles : profiles.filter((p) => (p.profileType || 'personal') === typeFilter);

  const openEditor = (p?: BirthProfileInput) => {
    const base: BirthProfileInput = p
      ? structuredClone(p)
      : {
          profileType: 'personal',
          name: '',
          dateOfBirth: '1994-05-15',
          timeOfBirth: '09:00',
          timeAccuracy: 'exact',
          city: 'New Delhi, India',
          latitude: 28.6139,
          longitude: 77.209,
          timezoneOffsetHours: 5.5,
          ayanamsa: 'lahiri',
          chartStyle: 'north',
          occupation: '',
          education: '',
          goals: [],
          values: [],
          timeline: [],
        };
    setEditingProfile(base);
    setGoalsDraft((base.goals || []).join(', '));
    setValuesDraft((base.values || []).join(', '));
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile) return;
    const payload: BirthProfileInput = {
      ...editingProfile,
      goals: goalsDraft
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      values: valuesDraft
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    await onSaveProfile(payload);
    setEditingProfile(null);
  };

  const addTimelineMilestone = () => {
    if (!editingProfile || !newMilestone.title.trim()) return;
    const item: TimelineEvent = {
      id: `tl-${Date.now()}`,
      era: newMilestone.era,
      dateOrPeriod: newMilestone.dateOrPeriod || '2026',
      title: newMilestone.title.trim(),
      category: newMilestone.category,
      notes: newMilestone.notes.trim(),
      sourceType: newMilestone.era === 'future' ? 'user_goal' : 'user_recorded',
    };
    setEditingProfile({
      ...editingProfile,
      timeline: [...(editingProfile.timeline || []), item],
    });
    setNewMilestone({ ...newMilestone, title: '', notes: '' });
  };

  const exportProfileJson = async (id: string) => {
    const headers: Record<string, string> = {};
    if (authToken) headers.Authorization = `Bearer ${authToken}`;
    const res = await fetch(`/api/v1/workspace/profiles/${encodeURIComponent(id)}/export`, { headers });
    if (res.ok) {
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${id}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Multi-Type Profile Manager */}
        <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              Intelligence Profiles ({filteredProfiles.length})
            </h3>
            <button
              type="button"
              onClick={() => openEditor()}
              className="h-9 px-3.5 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Profile</span>
            </button>
          </div>

          {flags.enableMultiProfileTypes && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTypeFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  typeFilter === 'all' ? 'bg-[#6957A5] text-white' : 'bg-[#EEE8DC] dark:bg-[#222A4A]'
                }`}
              >
                All
              </button>
              {PROFILE_TYPES.map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setTypeFilter(pt.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    typeFilter === pt.id ? 'bg-[#6957A5] text-white' : 'bg-[#EEE8DC] dark:bg-[#222A4A]'
                  }`}
                >
                  {pt.label}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-2.5">
            {filteredProfiles.map((p) => {
              const pid = p.id || p.name;
              return (
                <div
                  key={pid}
                  className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3.5 text-xs space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#171B35] dark:text-white">{p.name}</span>
                        <span className="px-2 py-0.5 rounded bg-[#C5A46D]/20 text-[#755A2A] dark:text-[#C5A46D] text-[10px] font-bold uppercase">
                          {p.profileType || 'personal'}
                        </span>
                      </div>
                      <div className="text-[#5A5C6E] dark:text-[#B8B5C8] mt-0.5">
                        {p.dateOfBirth} · {p.timeOfBirth} ({p.timeAccuracy}) · {p.city}
                      </div>
                      {p.occupation && (
                        <div className="text-[#252633] dark:text-[#D5D2E3] mt-0.5">
                          Role: {p.occupation} {p.timeline?.length ? `· ${p.timeline.length} timeline events` : ''}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectProfile(pid)}
                        className="h-8 px-2.5 rounded-lg bg-[#6957A5] text-white font-semibold cursor-pointer"
                      >
                        Activate
                      </button>
                      <button
                        type="button"
                        aria-label={`Edit ${p.name}`}
                        onClick={() => openEditor(p)}
                        className="h-8 w-8 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] flex items-center justify-center cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {p.id && (
                        <button
                          type="button"
                          aria-label={`Export ${p.name}`}
                          onClick={() => exportProfileJson(p.id!)}
                          className="h-8 w-8 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] flex items-center justify-center cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {p.id && profiles.length > 1 && (
                        <button
                          type="button"
                          aria-label={`Delete ${p.name}`}
                          onClick={() => onDeleteProfile(p.id!)}
                          className="h-8 w-8 rounded-lg border border-rose-500/40 text-rose-600 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bookmarked Passages */}
        <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
          <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
            Bookmarked Citations ({bookmarkedPassages.length})
          </h3>
          {bookmarkedPassages.length === 0 ? (
            <p className="text-xs text-[#5A5C6E]">No verses bookmarked yet. Save verses from the Knowledge Library.</p>
          ) : (
            <div className="space-y-2">
              {bookmarkedPassages.map((bp) => (
                <button
                  key={bp.citationId}
                  type="button"
                  onClick={() => onOpenCitation(bp.citationId)}
                  className="w-full text-left rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 hover:border-[#6957A5] cursor-pointer text-xs"
                >
                  <div className="font-mono text-[#6957A5] dark:text-[#C5A46D]">
                    [{bp.citationId}] · {bp.bookTitle}
                  </div>
                  <div className="text-[#252633] dark:text-[#E2DFEC] mt-1 line-clamp-2">{bp.englishText}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Saved Reports (with Version History) & Habit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
          <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
            Saved Reports & Version Snapshots ({savedReports.length})
          </h3>
          {savedReports.length === 0 ? (
            <p className="text-xs text-[#5A5C6E]">Generate a Combined Analysis and click Save Report to pin a snapshot here.</p>
          ) : (
            <div className="space-y-2.5">
              {savedReports.map((rep) => (
                <div key={rep.id} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3.5 text-xs space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-sm text-[#171B35] dark:text-white">{rep.title}</div>
                    <button
                      type="button"
                      onClick={() => setInspectReport(rep)}
                      className="h-7 px-2.5 rounded-lg bg-[#EEE8DC] dark:bg-[#222A4A] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <History className="w-3 h-3" />
                      <span>Versions ({rep.versions?.length || 1})</span>
                    </button>
                  </div>
                  <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">{rep.summary}</div>
                  <div className="font-mono text-[11px] text-[#755A2A] dark:text-[#C5A46D]">
                    {rep.type} · Method v{rep.methodologyVersion || '2.1.0'} · {rep.citationIds.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              Habit Log ({habitLogs.length})
            </h3>
            <button
              type="button"
              onClick={onClearData}
              className="text-xs text-rose-600 dark:text-rose-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Purge History</span>
            </button>
          </div>
          {habitLogs.map((h) => (
            <div key={h.id} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 text-xs space-y-0.5">
              <div className="font-semibold text-[#171B35] dark:text-white">{h.date} · {h.cue}</div>
              <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">{h.reflection}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit / Create Multi-Type Profile + Past-Present-Future Timeline Modal */}
      {editingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveEditor}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#171B35] p-6 space-y-5 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#EEE8DC] dark:border-[#262E54] pb-3">
              <h3 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
                {editingProfile.id ? `Edit Profile · ${editingProfile.name}` : 'Create Intelligence Profile'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProfile(null)}
                className="h-9 w-9 rounded-lg flex items-center justify-center hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="font-semibold space-y-1">
                <span>Profile Type</span>
                <select
                  value={editingProfile.profileType || 'personal'}
                  onChange={(e) => setEditingProfile({ ...editingProfile, profileType: e.target.value as ProfileType })}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                >
                  {PROFILE_TYPES.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {pt.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="font-semibold space-y-1">
                <span>Full Name / Entity Title</span>
                <input
                  required
                  type="text"
                  value={editingProfile.name}
                  onChange={(e) => setEditingProfile({ ...editingProfile, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Birth / Founding Date</span>
                <input
                  required
                  type="date"
                  value={editingProfile.dateOfBirth}
                  onChange={(e) => setEditingProfile({ ...editingProfile, dateOfBirth: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Time (HH:MM)</span>
                <input
                  type="time"
                  value={editingProfile.timeOfBirth}
                  onChange={(e) => setEditingProfile({ ...editingProfile, timeOfBirth: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Time Accuracy</span>
                <select
                  value={editingProfile.timeAccuracy}
                  onChange={(e) => setEditingProfile({ ...editingProfile, timeAccuracy: e.target.value as BirthProfileInput['timeAccuracy'] })}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                >
                  <option value="exact">Exact</option>
                  <option value="approximate">Approximate</option>
                  <option value="unknown">Unknown</option>
                </select>
              </label>
              <label className="font-semibold space-y-1">
                <span>Birth / Founding City</span>
                <input
                  required
                  type="text"
                  value={editingProfile.city}
                  onChange={(e) => setEditingProfile({ ...editingProfile, city: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="font-semibold space-y-1">
                <span>Occupation / Role</span>
                <input
                  type="text"
                  value={editingProfile.occupation || ''}
                  onChange={(e) => setEditingProfile({ ...editingProfile, occupation: e.target.value })}
                  placeholder="e.g., Systems Architect, Founder"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Current City / Residence</span>
                <input
                  type="text"
                  value={editingProfile.currentLocation || ''}
                  onChange={(e) => setEditingProfile({ ...editingProfile, currentLocation: e.target.value })}
                  placeholder="e.g., Bengaluru, India"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Goals (comma-separated)</span>
                <input
                  type="text"
                  value={goalsDraft}
                  onChange={(e) => setGoalsDraft(e.target.value)}
                  placeholder="Scale studio, strengthen focus"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Core Values (comma-separated)</span>
                <input
                  type="text"
                  value={valuesDraft}
                  onChange={(e) => setValuesDraft(e.target.value)}
                  placeholder="Clarity, craftsmanship, family time"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Current Challenges</span>
                <input
                  type="text"
                  value={editingProfile.currentChallenges || ''}
                  onChange={(e) => setEditingProfile({ ...editingProfile, currentChallenges: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Constraints & Resources</span>
                <input
                  type="text"
                  value={editingProfile.constraints || ''}
                  onChange={(e) => setEditingProfile({ ...editingProfile, constraints: e.target.value })}
                  placeholder="Limited evenings, bootstrapping"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]"
                />
              </label>
            </div>

            {/* Past-Present-Future Timeline Editor */}
            <div className="rounded-2xl border border-[#EEE8DC] dark:border-[#262E54] bg-[#F8F6F0]/70 dark:bg-[#161B34] p-4 space-y-3">
              <div className="font-bold text-sm text-[#171B35] dark:text-white flex items-center gap-1.5">
                <CalendarPlus className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D]" />
                <span>Past–Present–Future Timeline ({editingProfile.timeline?.length || 0} events)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <select
                  value={newMilestone.era}
                  onChange={(e) => setNewMilestone({ ...newMilestone, era: e.target.value as TimelineEvent['era'] })}
                  className="sm:col-span-2 h-9 px-2 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240]"
                >
                  <option value="past">Past</option>
                  <option value="present">Present</option>
                  <option value="future">Future</option>
                </select>
                <input
                  type="text"
                  value={newMilestone.dateOrPeriod}
                  onChange={(e) => setNewMilestone({ ...newMilestone, dateOrPeriod: e.target.value })}
                  placeholder="2027-Q2"
                  className="sm:col-span-2 h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240]"
                />
                <input
                  type="text"
                  value={newMilestone.title}
                  onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
                  placeholder="Milestone title (e.g., Launch Studio)"
                  className="sm:col-span-6 h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240]"
                />
                <button
                  type="button"
                  onClick={addTimelineMilestone}
                  className="sm:col-span-2 h-9 rounded-lg bg-[#6957A5] text-white font-bold cursor-pointer"
                >
                  Add Event
                </button>
              </div>
              {(editingProfile.timeline || []).length > 0 && (
                <div className="space-y-1.5">
                  {(editingProfile.timeline || []).map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-lg bg-white dark:bg-[#1D2240] px-3 py-2 flex items-center justify-between gap-2 border border-[#EEE8DC] dark:border-[#262E54]"
                    >
                      <div>
                        <span className="font-mono uppercase text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EEE8DC] dark:bg-[#222A4A] mr-2">
                          {ev.era}
                        </span>
                        <span className="font-semibold">{ev.dateOrPeriod}:</span> {ev.title}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProfile({
                            ...editingProfile,
                            timeline: (editingProfile.timeline || []).filter((x) => x.id !== ev.id),
                          })
                        }
                        className="text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProfile(null)}
                className="h-10 px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer"
              >
                Save Profile & Context
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Report Version Snapshot Modal */}
      {inspectReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#171B35] p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#EEE8DC] dark:border-[#262E54] pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                  {inspectReport.title}
                </h3>
                <p className="text-[#5A5C6E]">Version History & Methodology Provenance</p>
              </div>
              <button
                type="button"
                onClick={() => setInspectReport(null)}
                className="h-9 w-9 rounded-lg flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {(inspectReport.versions || []).map((v) => (
              <div key={v.version} className="rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] p-4 space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[11px] text-[#6957A5] dark:text-[#C5A46D]">
                  <span>Version {v.version} · {v.presetId} ({v.explanationLevel})</span>
                  <span>{v.createdAt.slice(0, 16).replace('T', ' ')}</span>
                </div>
                <div className="font-semibold text-[#0F766E] dark:text-[#34D399]">{v.note}</div>
                <p className="text-[#252633] dark:text-[#D9D6E6] leading-relaxed">{v.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function SettingsPlansTrustHelpView({
  screen,
  theme,
  onToggleTheme,
  language,
  explanationLevel,
  analyticalMode,
  onSavePreferences,
  cms,
  flags,
  methodology,
  plans,
  currentUser,
  authToken,
  supportTickets,
  onRefreshSessionAndWorkspace,
}: {
  screen: 'settings' | 'plans' | 'support' | 'trust' | 'help';
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  language: SupportedLanguage;
  explanationLevel: ExplanationLevel;
  analyticalMode: boolean;
  onSavePreferences: (prefs: {
    preferredLanguage: SupportedLanguage;
    explanationLevel: ExplanationLevel;
    analyticalMode: boolean;
  }) => Promise<void>;
  cms: CmsContentConfig;
  flags: FeatureFlagsConfig;
  methodology: MethodologyConfig;
  plans: SubscriptionPlanConfig[];
  currentUser: UserAccount | null;
  authToken: string | null;
  supportTickets: SupportTicket[];
  onRefreshSessionAndWorkspace: () => Promise<void>;
}) {
  const [couponCode, setCouponCode] = useState('');
  const [planNotice, setPlanNotice] = useState<string | null>(null);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketNotice, setTicketNotice] = useState<string | null>(null);

  if (screen === 'trust') {
    return (
      <div className="space-y-6 max-w-4xl">
        <ThreeLensCard
          title="Cosmic Intelligence Trust & Methodology Charter"
          lens={{
            observation: `Current Active Methodology v${methodology.version}: ${methodology.ephemerisSource}, default Ayanamsa "${methodology.defaultAyanamsa.toUpperCase()}", House system "${methodology.houseSystem}", Numerology rule pack "${methodology.defaultRulePack}".`,
            traditional: cms.legalCharterSummary,
            evidence:
              'Psychological insights draw strictly on public-domain IPIP Big Five research and Gollwitzer implementation intentions. Biometric determinism, medical diagnosis, and fear-based upsells are permanently prohibited.',
          }}
        />
      </div>
    );
  }

  if (screen === 'plans') {
    const activatePlan = async (planId: SubscriptionPlanConfig['id']) => {
      setPlanNotice(null);
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/v1/workspace/plans/activate', {
        method: 'POST',
        headers,
        body: JSON.stringify({ planId, couponCode: couponCode.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPlanNotice(`Error: ${data.error || 'Could not update plan'}`);
        return;
      }
      setPlanNotice(
        `Activated "${data.plan.name}"${data.appliedCoupon ? ` with coupon ${data.appliedCoupon.code} (${data.appliedCoupon.discountPercent}% off + ${data.appliedCoupon.trialExtensionDays} trial days)` : ''}.`
      );
      setCouponCode('');
      await onRefreshSessionAndWorkspace();
    };

    const currentPlanId = currentUser?.planId || 'seeker';
    const currentPlan = plans.find((p) => p.id === currentPlanId) || plans[0];

    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <div className="font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D]">
              Active Usage & Entitlements ({currentPlan?.name || currentPlanId})
            </div>
            <div className="text-sm font-semibold text-[#171B35] dark:text-white">
              Reports Used: {currentUser?.monthlyReportsUsed ?? 0} / {currentPlan?.monthlyReportLimit ?? 12} · AI Tokens:{' '}
              {(currentUser?.monthlyAiTokensUsed ?? 0).toLocaleString()} / {(currentPlan?.monthlyTokenLimit ?? 45000).toLocaleString()}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Promo code (e.g. OBSERVATORY20)"
              className="h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-xs"
            />
          </div>
        </div>

        {planNotice && (
          <div className="rounded-xl bg-[#EEE8DC] dark:bg-[#222A4A] p-3.5 text-xs font-semibold">{planNotice}</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((tier) => {
            const isCurrent = tier.id === currentPlanId;
            return (
              <div
                key={tier.id}
                className={`rounded-2xl border p-6 space-y-4 flex flex-col justify-between ${
                  isCurrent
                    ? 'border-[#6957A5] dark:border-[#C5A46D] bg-white dark:bg-[#1D2240]'
                    : 'border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240]'
                }`}
              >
                <div className="space-y-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
                      {tier.audience}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#171B35] dark:text-white mt-1">{tier.name}</h3>
                    <div className="font-sans text-3xl font-bold text-[#6957A5] dark:text-[#C5A46D] mt-2 tabular-nums">
                      {tier.priceMonthlyUsd === 0 ? 'Free' : `$${tier.priceMonthlyUsd} / mo`}
                    </div>
                  </div>
                  <ul className="space-y-2 text-xs text-[#252633] dark:text-[#D9D6E6]">
                    <li className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>{tier.monthlyReportLimit} modular reports / month</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>{tier.monthlyTokenLimit.toLocaleString()} AI tokens / month</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>{tier.allowedModules.length} enabled observatory modules</span>
                    </li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => activatePlan(tier.id)}
                  className={`w-full h-10 rounded-xl text-xs font-bold cursor-pointer ${
                    isCurrent
                      ? 'bg-[#0F766E] text-white'
                      : 'bg-[#171B35] dark:bg-[#6957A5] text-white'
                  }`}
                >
                  {isCurrent ? 'Current Active Plan (Re-apply Coupon)' : `Switch to ${tier.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (screen === 'support') {
    const submitTicket = async (e: React.FormEvent) => {
      e.preventDefault();
      setTicketNotice(null);
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/v1/workspace/support', {
        method: 'POST',
        headers,
        body: JSON.stringify({ subject: ticketSubject, message: ticketMessage }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTicketNotice(`Error: ${data.error || 'Could not submit ticket'}`);
        return;
      }
      setTicketNotice(`Support ticket ${data.ticket.id} submitted to Observatory Governance Queue.`);
      setTicketSubject('');
      setTicketMessage('');
      await onRefreshSessionAndWorkspace();
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-5xl">
        <form
          onSubmit={submitTicket}
          className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-4 text-xs"
        >
          <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white flex items-center gap-2">
            <MessageSquarePlus className="w-5 h-5 text-[#6957A5]" />
            <span>Submit Support or Methodology Inquiry</span>
          </h2>
          <label className="block font-semibold space-y-1">
            <span>Subject</span>
            <input
              required
              type="text"
              value={ticketSubject}
              onChange={(e) => setTicketSubject(e.target.value)}
              placeholder="e.g., Clarify Ayanamsa offset or missing city timezone"
              className="w-full h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <label className="block font-semibold space-y-1">
            <span>Details</span>
            <textarea
              required
              rows={4}
              value={ticketMessage}
              onChange={(e) => setTicketMessage(e.target.value)}
              placeholder="Include your calculation context or question..."
              className="w-full p-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          {ticketNotice && <div className="rounded-xl bg-[#EEE8DC] dark:bg-[#222A4A] p-3 font-semibold">{ticketNotice}</div>}
          <button type="submit" className="h-10 px-5 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer">
            Submit Ticket
          </button>
        </form>

        <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-3 text-xs">
          <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
            My Support Tickets ({supportTickets.length})
          </h3>
          {supportTickets.length === 0 ? (
            <p className="text-[#5A5C6E]">No support tickets submitted yet.</p>
          ) : (
            <div className="space-y-2.5">
              {supportTickets.map((t) => (
                <div key={t.id} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#171B35] dark:text-white">{t.subject}</span>
                    <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${t.status === 'resolved' ? 'bg-[#0F766E]/15 text-[#0F766E]' : 'bg-amber-500/15 text-amber-700'}`}>
                      {t.status}
                    </span>
                  </div>
                  <p className="text-[#5A5C6E] dark:text-[#B8B5C8]">{t.message}</p>
                  {t.adminReply && (
                    <div className="rounded-lg bg-[#0F766E]/10 p-2 text-[#0F766E] dark:text-[#34D399]">
                      <strong>Observatory Reply:</strong> {t.adminReply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (screen === 'help') {
    return (
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-4 max-w-3xl text-sm">
        <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
          Observatory Guide & Dynamic FAQ
        </h2>
        <div className="space-y-4 text-xs leading-relaxed text-[#252633] dark:text-[#D9D6E6]">
          {cms.faqs.map((f) => (
            <div key={f.id} className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-4">
              <strong className="text-sm text-[#171B35] dark:text-white">{f.question}</strong>
              <p className="mt-1">{f.answer}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-5 max-w-2xl text-xs">
      <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
        Observatory Preferences & Personalization Defaults
      </h2>

      <div className="flex items-center justify-between border-b border-[#EEE8DC] dark:border-[#262E54] pb-4">
        <div>
          <div className="font-semibold text-sm">Visual Theme</div>
          <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">Switch between Celestial Light Ivory and Cosmic Dark Indigo</div>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          className="h-10 px-4 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer"
        >
          Current: {theme === 'light' ? 'Celestial Light' : 'Cosmic Dark'}
        </button>
      </div>

      <div className="flex items-center justify-between border-b border-[#EEE8DC] dark:border-[#262E54] pb-4">
        <div>
          <div className="font-semibold text-sm">Default Language</div>
          <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">Applies to Ask Library and Modular Reports</div>
        </div>
        <select
          value={language}
          onChange={(e) =>
            onSavePreferences({
              preferredLanguage: e.target.value as SupportedLanguage,
              explanationLevel,
              analyticalMode,
            })
          }
          className="h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A] font-semibold"
        >
          {flags.enabledLanguages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between border-b border-[#EEE8DC] dark:border-[#262E54] pb-4">
        <div>
          <div className="font-semibold text-sm">Explanation Level</div>
          <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">Simple, Standard, Advanced, or Expert research depth</div>
        </div>
        <select
          value={explanationLevel}
          onChange={(e) =>
            onSavePreferences({
              preferredLanguage: language,
              explanationLevel: e.target.value as ExplanationLevel,
              analyticalMode,
            })
          }
          className="h-10 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A] font-semibold"
        >
          <option value="simple">Simple</option>
          <option value="standard">Standard</option>
          <option value="advanced">Advanced</option>
          <option value="expert">Expert</option>
        </select>
      </div>

      {flags.enableAnalyticalMode && (
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold text-sm">Analytical / Research Perspective Mode</div>
            <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">Exposes methodology formulas and certainty checks by default</div>
          </div>
          <button
            type="button"
            onClick={() =>
              onSavePreferences({
                preferredLanguage: language,
                explanationLevel,
                analyticalMode: !analyticalMode,
              })
            }
            className={`h-10 px-4 rounded-xl font-bold cursor-pointer ${
              analyticalMode ? 'bg-[#0F766E] text-white' : 'border border-[#DDD6C7] dark:border-[#2C345E]'
            }`}
          >
            {analyticalMode ? 'Enabled' : 'Disabled'}
          </button>
        </div>
      )}
    </div>
  );
}
