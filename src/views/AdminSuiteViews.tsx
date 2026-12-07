import React, { useState } from 'react';
import {
  Download,
  History,
  Plus,
  RotateCcw,
  Save,
  Shield,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ALL_PERMISSIONS, ALL_REPORT_SECTIONS } from '../server/defaultConfig';
import type {
  AdminRole,
  AyanamsaSystem,
  CmsContentConfig,
  CouponConfig,
  DynamicModuleConfig,
  ExplanationLevel,
  FeatureFlagsConfig,
  MethodologyConfig,
  NumerologyRulePack,
  PermissionKey,
  PlanTierId,
  PlatformConfig,
  PromptVersionEntry,
  ReportPresetConfig,
  ReportSectionId,
  SubscriptionPlanConfig,
  SupportedLanguage,
  SupportTicket,
  TelemetryRecord,
  UserAccount,
} from '../types/cosmic';

const ADMIN_ROLES: AdminRole[] = [
  'super_admin',
  'admin',
  'content_manager',
  'knowledge_manager',
  'ai_manager',
  'support_agent',
  'analyst',
  'auditor',
  'member',
];

export interface AdminOverviewPayload {
  kpis: {
    totalUsers: number;
    activeUsers: number;
    estimatedMrrUsd: number;
    totalReportsGenerated: number;
    totalTokens: number;
    totalCostUsd: number;
    failedAiCalls: number;
    failedJobs: number;
    booksIndexed: number;
    pendingOcrBooks: number;
    configVersion: number;
  };
  planDistribution: Record<string, number>;
  recentTelemetry: TelemetryRecord[];
  configHistory: { version: number; savedAt: string; savedBy: string; summary: string }[];
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminOverviewTelemetryTab({
  overview,
  canRollback,
  onRollback,
}: {
  overview: AdminOverviewPayload | null;
  canRollback: boolean;
  onRollback: (version: number) => Promise<void>;
}) {
  if (!overview) {
    return <p className="text-xs text-[#5A5C6E]">Loading live telemetry and overview KPIs...</p>;
  }

  const exportCsv = () => {
    const header = 'timestamp,operation,module,model,inputTokens,outputTokens,costUsd,latencyMs,status\n';
    const rows = overview.recentTelemetry
      .map(
        (t) =>
          `${t.timestamp},${t.operation},${t.module},${t.model},${t.inputTokens},${t.outputTokens},${t.estimatedCostUsd},${t.latencyMs},${t.status}`
      )
      .join('\n');
    downloadFile('cosmic_telemetry.csv', header + rows, 'text/csv');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', val: `${overview.kpis.totalUsers} (${overview.kpis.activeUsers} active)` },
          { label: 'Estimated MRR', val: `$${overview.kpis.estimatedMrrUsd}` },
          { label: 'Reports Generated', val: String(overview.kpis.totalReportsGenerated) },
          { label: 'AI Tokens / Cost', val: `${overview.kpis.totalTokens.toLocaleString()} · $${overview.kpis.totalCostUsd.toFixed(4)}` },
          { label: 'Indexed Volumes', val: `${overview.kpis.booksIndexed} (${overview.kpis.pendingOcrBooks} pending)` },
          { label: 'Failed AI Calls', val: String(overview.kpis.failedAiCalls) },
          { label: 'Failed Ingestion Jobs', val: String(overview.kpis.failedJobs) },
          { label: 'Live Config Version', val: `v${overview.kpis.configVersion}` },
        ].map((k) => (
          <div
            key={k.label}
            className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-4"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
              {k.label}
            </div>
            <div className="font-sans text-xl font-bold text-[#171B35] dark:text-white mt-1 tabular-nums">
              {k.val}
            </div>
          </div>
        ))}
      </div>

      {/* Telemetry Ledger */}
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
            AI Telemetry & Operations Ledger
          </h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="h-8 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => downloadFile('cosmic_overview.json', JSON.stringify(overview, null, 2), 'application/json')}
              className="h-8 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>
        {overview.recentTelemetry.length === 0 ? (
          <p className="text-xs text-[#5A5C6E]">No AI telemetry recorded yet. Run Ask Library or Gemini Synthesis to populate usage.</p>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#DDD6C7] dark:border-[#2C345E] text-[#5A5C6E]">
                <th className="py-2 pr-3">Operation</th>
                <th className="py-2 pr-3">Model</th>
                <th className="py-2 pr-3">Tokens</th>
                <th className="py-2 pr-3">Cost USD</th>
                <th className="py-2 pr-3">Latency</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEE8DC] dark:divide-[#262E54]">
              {overview.recentTelemetry.map((t) => (
                <tr key={t.id} className="h-9">
                  <td className="py-2 pr-3 font-semibold">{t.operation} ({t.module})</td>
                  <td className="py-2 pr-3 font-mono">{t.model}</td>
                  <td className="py-2 pr-3 font-mono-tabular">{t.inputTokens + t.outputTokens}</td>
                  <td className="py-2 pr-3 font-mono-tabular">${t.estimatedCostUsd.toFixed(4)}</td>
                  <td className="py-2 pr-3 font-mono-tabular">{t.latencyMs}ms</td>
                  <td className={`py-2 font-bold ${t.status === 'success' ? 'text-[#0F766E]' : 'text-rose-500'}`}>
                    {t.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Config Version History & Rollback */}
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
        <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white flex items-center gap-2">
          <History className="w-5 h-5 text-[#6957A5]" />
          <span>Configuration Snapshots & Rollback</span>
        </h3>
        {overview.configHistory.length === 0 ? (
          <p className="text-xs text-[#5A5C6E]">Snapshots appear here automatically whenever modules, CMS, plans, or flags are updated.</p>
        ) : (
          <div className="space-y-2 text-xs">
            {overview.configHistory.map((h) => (
              <div
                key={`${h.version}-${h.savedAt}`}
                className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <span className="font-mono font-bold text-[#6957A5] dark:text-[#C5A46D]">v{h.version}</span> ·{' '}
                  <span className="font-semibold text-[#171B35] dark:text-white">{h.summary}</span>
                  <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">
                    By {h.savedBy} · {h.savedAt.slice(0, 16).replace('T', ' ')}
                  </div>
                </div>
                {canRollback && (
                  <button
                    type="button"
                    onClick={() => onRollback(h.version)}
                    className="h-8 px-3 rounded-lg border border-[#6957A5] text-[#6957A5] dark:text-[#C5A46D] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Rollback to v{h.version}</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminUsersRolesTab({
  users,
  rolePermissions,
  canWriteUsers,
  canWriteRoles,
  onCreateUser,
  onUpdateUser,
  onSaveRolePermissions,
}: {
  users: UserAccount[];
  rolePermissions: Record<AdminRole, PermissionKey[]>;
  canWriteUsers: boolean;
  canWriteRoles: boolean;
  onCreateUser: (payload: {
    email: string;
    name: string;
    password: string;
    role: AdminRole;
    planId: PlanTierId;
  }) => Promise<void>;
  onUpdateUser: (id: string, patch: Partial<UserAccount>) => Promise<void>;
  onSaveRolePermissions: (role: AdminRole, perms: PermissionKey[]) => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<AdminRole>('analyst');
  const [newPlan, setNewPlan] = useState<PlanTierId>('scholar');
  const [editingRole, setEditingRole] = useState<AdminRole>('content_manager');

  const filtered = users.filter(
    (u) =>
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  const currentRolePerms = rolePermissions[editingRole] || [];

  const togglePerm = (perm: PermissionKey) => {
    const next = currentRolePerms.includes(perm)
      ? currentRolePerms.filter((p) => p !== perm)
      : [...currentRolePerms, perm];
    onSaveRolePermissions(editingRole, next);
  };

  return (
    <div className="space-y-6 text-xs">
      {canWriteUsers && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await onCreateUser({
              email: newEmail,
              name: newName,
              password: newPassword,
              role: newRole,
              planId: newPlan,
            });
            setNewEmail('');
            setNewName('');
            setNewPassword('');
          }}
          className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3"
        >
          <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#6957A5]" />
            <span>Provision Team Member / User Account</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              required
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Full Name"
              className="h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
            <input
              required
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Email address"
              className="h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
            <input
              required
              type="password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Initial password (8+ chars)"
              className="h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as AdminRole)}
              className="h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              {ADMIN_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <select
                value={newPlan}
                onChange={(e) => setNewPlan(e.target.value as PlanTierId)}
                className="flex-1 h-10 px-2 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              >
                <option value="seeker">Seeker</option>
                <option value="scholar">Scholar</option>
                <option value="institution">Institution</option>
              </select>
              <button type="submit" className="h-10 px-4 rounded-lg bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer">
                Create
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Users Table */}
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
            Registered Accounts & Quotas ({filtered.length})
          </h3>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by email, name, or role..."
            className="h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
          />
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#DDD6C7] dark:border-[#2C345E] text-[#5A5C6E]">
              <th className="py-2 pr-3">User</th>
              <th className="py-2 pr-3">Role</th>
              <th className="py-2 pr-3">Plan</th>
              <th className="py-2 pr-3">Usage</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEE8DC] dark:divide-[#262E54]">
            {filtered.map((u) => (
              <tr key={u.id} className="h-11">
                <td className="py-2 pr-3">
                  <div className="font-bold text-[#171B35] dark:text-white">{u.name}</div>
                  <div className="text-[#5A5C6E]">{u.email}</div>
                </td>
                <td className="py-2 pr-3">
                  <select
                    disabled={!canWriteUsers}
                    value={u.role}
                    onChange={(e) => onUpdateUser(u.id, { role: e.target.value as AdminRole })}
                    className="h-8 px-2 rounded border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
                  >
                    {ADMIN_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-2 pr-3">
                  <select
                    disabled={!canWriteUsers}
                    value={u.planId}
                    onChange={(e) => onUpdateUser(u.id, { planId: e.target.value as PlanTierId })}
                    className="h-8 px-2 rounded border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
                  >
                    <option value="seeker">Seeker</option>
                    <option value="scholar">Scholar</option>
                    <option value="institution">Institution</option>
                  </select>
                </td>
                <td className="py-2 pr-3 font-mono-tabular">
                  {u.monthlyReportsUsed} reports · {u.monthlyAiTokensUsed} tok
                </td>
                <td className="py-2">
                  <button
                    type="button"
                    disabled={!canWriteUsers}
                    onClick={() => onUpdateUser(u.id, { status: u.status === 'active' ? 'suspended' : 'active' })}
                    className={`h-7 px-2.5 rounded font-bold cursor-pointer ${
                      u.status === 'active' ? 'bg-[#0F766E]/15 text-[#0F766E]' : 'bg-rose-500/15 text-rose-600'
                    }`}
                  >
                    {u.status}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Role-Permission Matrix Editor */}
      {canWriteRoles && (
        <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#6957A5]" />
              <span>RBAC Role Permissions Matrix</span>
            </h3>
            <select
              value={editingRole}
              onChange={(e) => setEditingRole(e.target.value as AdminRole)}
              className="h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] font-bold"
            >
              {ADMIN_ROLES.filter((r) => r !== 'super_admin').map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_PERMISSIONS.map((perm) => {
              const active = currentRolePerms.includes(perm);
              return (
                <button
                  key={perm}
                  type="button"
                  onClick={() => togglePerm(perm)}
                  className={`px-3 py-1.5 rounded-lg font-mono font-semibold border cursor-pointer ${
                    active
                      ? 'bg-[#171B35] dark:bg-[#6957A5] border-[#171B35] text-white'
                      : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]'
                  }`}
                >
                  {perm}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminModulesPresetsTab({
  modules,
  presets,
  onSaveModules,
  onSavePresets,
}: {
  modules: DynamicModuleConfig[];
  presets: ReportPresetConfig[];
  onSaveModules: (mods: DynamicModuleConfig[]) => Promise<void>;
  onSavePresets: (presets: ReportPresetConfig[]) => Promise<void>;
}) {
  const [draftMods, setDraftMods] = useState<DynamicModuleConfig[]>(structuredClone(modules));
  const [draftPresets, setDraftPresets] = useState<ReportPresetConfig[]>(structuredClone(presets));

  return (
    <div className="space-y-6 text-xs">
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              Dynamic Module Controls (Visibility, Tier & Ordering)
            </h3>
            <p className="text-[#5A5C6E] dark:text-[#B8B5C8]">Changes immediately update sidebar navigation and Goal Intent planner.</p>
          </div>
          <button
            type="button"
            onClick={() => onSaveModules(draftMods)}
            className="h-10 px-4 rounded-xl bg-[#0F766E] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Modules</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {draftMods.map((mod, idx) => (
            <div
              key={mod.id}
              className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
            >
              <label className="sm:col-span-2 flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={mod.enabled}
                  onChange={(e) => {
                    const copy = [...draftMods];
                    copy[idx] = { ...copy[idx], enabled: e.target.checked };
                    setDraftMods(copy);
                  }}
                  className="w-4 h-4 accent-[#6957A5]"
                />
                <span>{mod.enabled ? 'Enabled' : 'Disabled'}</span>
              </label>
              <input
                type="text"
                value={mod.title}
                onChange={(e) => {
                  const copy = [...draftMods];
                  copy[idx] = { ...copy[idx], title: e.target.value };
                  setDraftMods(copy);
                }}
                className="sm:col-span-3 h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] font-semibold"
              />
              <input
                type="text"
                value={mod.subtitle}
                onChange={(e) => {
                  const copy = [...draftMods];
                  copy[idx] = { ...copy[idx], subtitle: e.target.value };
                  setDraftMods(copy);
                }}
                className="sm:col-span-4 h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              />
              <select
                value={mod.minTier}
                onChange={(e) => {
                  const copy = [...draftMods];
                  copy[idx] = { ...copy[idx], minTier: e.target.value as PlanTierId };
                  setDraftMods(copy);
                }}
                className="sm:col-span-2 h-9 px-2 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              >
                <option value="seeker">seeker</option>
                <option value="scholar">scholar</option>
                <option value="institution">institution</option>
              </select>
              <input
                type="number"
                value={mod.sortOrder}
                onChange={(e) => {
                  const copy = [...draftMods];
                  copy[idx] = { ...copy[idx], sortOrder: Number(e.target.value) };
                  setDraftMods(copy);
                }}
                className="sm:col-span-1 h-9 px-2 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] font-mono-tabular"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Report Presets Editor */}
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
            Modular Report Presets ({draftPresets.length})
          </h3>
          <button
            type="button"
            onClick={() => onSavePresets(draftPresets)}
            className="h-10 px-4 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Report Presets</span>
          </button>
        </div>

        <div className="space-y-3">
          {draftPresets.map((pr, pIdx) => (
            <div key={pr.id} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-4 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={pr.name}
                  onChange={(e) => {
                    const copy = [...draftPresets];
                    copy[pIdx] = { ...copy[pIdx], name: e.target.value };
                    setDraftPresets(copy);
                  }}
                  className="h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] font-bold"
                />
                <select
                  value={pr.defaultExplanationLevel}
                  onChange={(e) => {
                    const copy = [...draftPresets];
                    copy[pIdx] = { ...copy[pIdx], defaultExplanationLevel: e.target.value as ExplanationLevel };
                    setDraftPresets(copy);
                  }}
                  className="h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
                >
                  <option value="simple">simple</option>
                  <option value="standard">standard</option>
                  <option value="advanced">advanced</option>
                  <option value="expert">expert</option>
                </select>
                <div className="flex items-center gap-2 font-mono text-[#6957A5] dark:text-[#C5A46D]">
                  {pr.sections.length} sections · max {pr.maxTokensBudget} tokens
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ALL_REPORT_SECTIONS.map((sec) => {
                  const has = pr.sections.includes(sec.id);
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        const copy = [...draftPresets];
                        const cur = copy[pIdx].sections;
                        const next = has ? (cur.length > 1 ? cur.filter((s) => s !== sec.id) : cur) : [...cur, sec.id];
                        copy[pIdx] = { ...copy[pIdx], sections: next as ReportSectionId[] };
                        setDraftPresets(copy);
                      }}
                      className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                        has ? 'bg-[#6957A5] text-white' : 'bg-[#EEE8DC] dark:bg-[#222A4A]'
                      }`}
                    >
                      {sec.title}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminAiPromptsTab({
  prompts,
  onPublishPrompt,
  onActivatePrompt,
}: {
  prompts: PromptVersionEntry[];
  onPublishPrompt: (payload: Omit<PromptVersionEntry, 'id' | 'version' | 'active' | 'createdBy' | 'createdAt'>) => Promise<void>;
  onActivatePrompt: (id: string) => Promise<void>;
}) {
  const [target, setTarget] = useState<PromptVersionEntry['target']>('system_grounded_qa');
  const currentActive = prompts.find((p) => p.target === target && p.active) || prompts[0];

  const [label, setLabel] = useState(`${currentActive?.label || 'Prompt'} Revision`);
  const [model, setModel] = useState(currentActive?.model || 'gemini-4-hydrogen');
  const [fallbackModel, setFallbackModel] = useState(currentActive?.fallbackModel || 'gemini-2.5-flash');
  const [temperature, setTemperature] = useState(currentActive?.temperature ?? 0.25);
  const [maxOutputTokens, setMaxOutputTokens] = useState(currentActive?.maxOutputTokens ?? 1600);
  const [retrievalThreshold, setRetrievalThreshold] = useState(currentActive?.retrievalThreshold ?? 0.22);
  const [bm25Weight, setBm25Weight] = useState(currentActive?.bm25Weight ?? 0.6);
  const [semanticWeight, setSemanticWeight] = useState(currentActive?.semanticWeight ?? 0.4);
  const [systemInstruction, setSystemInstruction] = useState(currentActive?.systemInstruction || '');
  const [safetyClause, setSafetyClause] = useState(currentActive?.safetyClause || '');
  const [notes, setNotes] = useState('');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await onPublishPrompt({
            target,
            label,
            model,
            fallbackModel,
            temperature,
            maxOutputTokens,
            retrievalThreshold,
            bm25Weight,
            semanticWeight,
            systemInstruction,
            safetyClause,
            notes: notes || 'Admin revision',
          });
          setNotes('');
        }}
        className="lg:col-span-7 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3"
      >
        <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#6957A5]" />
          <span>AI Model, Retrieval & Prompt Version Studio</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="font-semibold space-y-1">
            <span>Target Pipeline</span>
            <select
              value={target}
              onChange={(e) => {
                const t = e.target.value as PromptVersionEntry['target'];
                setTarget(t);
                const found = prompts.find((p) => p.target === t && p.active);
                if (found) {
                  setLabel(`${found.label} v${found.version + 1}`);
                  setModel(found.model);
                  setFallbackModel(found.fallbackModel);
                  setTemperature(found.temperature);
                  setMaxOutputTokens(found.maxOutputTokens);
                  setRetrievalThreshold(found.retrievalThreshold);
                  setBm25Weight(found.bm25Weight);
                  setSemanticWeight(found.semanticWeight);
                  setSystemInstruction(found.systemInstruction);
                  setSafetyClause(found.safetyClause);
                }
              }}
              className="w-full h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              <option value="system_grounded_qa">Ask Library QA</option>
              <option value="combined_synthesis">Combined Studio Synthesis</option>
              <option value="goal_classifier">Goal Classifier</option>
            </select>
          </label>
          <label className="font-semibold space-y-1">
            <span>Primary Model</span>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            >
              <option value="gemini-4-hydrogen">gemini-4-hydrogen</option>
              <option value="gemini-2.5-flash">gemini-2.5-flash</option>
              <option value="gemini-2.5-pro">gemini-2.5-pro</option>
            </select>
          </label>
          <label className="font-semibold space-y-1">
            <span>Fallback Model</span>
            <input
              type="text"
              value={fallbackModel}
              onChange={(e) => setFallbackModel(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <label className="font-semibold space-y-1">
            <span>Temp ({temperature})</span>
            <input
              type="number"
              step={0.05}
              min={0}
              max={1.5}
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="w-full h-9 px-2 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <label className="font-semibold space-y-1">
            <span>Max Tokens</span>
            <input
              type="number"
              value={maxOutputTokens}
              onChange={(e) => setMaxOutputTokens(Number(e.target.value))}
              className="w-full h-9 px-2 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <label className="font-semibold space-y-1">
            <span>RAG Threshold</span>
            <input
              type="number"
              step={0.02}
              min={0.05}
              max={0.8}
              value={retrievalThreshold}
              onChange={(e) => setRetrievalThreshold(Number(e.target.value))}
              className="w-full h-9 px-2 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
          <label className="font-semibold space-y-1">
            <span>BM25 / Sem</span>
            <div className="flex gap-1">
              <input
                type="number"
                step={0.1}
                min={0}
                max={1}
                value={bm25Weight}
                onChange={(e) => setBm25Weight(Number(e.target.value))}
                className="w-1/2 h-9 px-1.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              />
              <input
                type="number"
                step={0.1}
                min={0}
                max={1}
                value={semanticWeight}
                onChange={(e) => setSemanticWeight(Number(e.target.value))}
                className="w-1/2 h-9 px-1.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              />
            </div>
          </label>
        </div>

        <label className="block font-semibold space-y-1">
          <span>Version Label</span>
          <input
            required
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
          />
        </label>

        <label className="block font-semibold space-y-1">
          <span>System Instruction</span>
          <textarea
            required
            rows={3}
            value={systemInstruction}
            onChange={(e) => setSystemInstruction(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
          />
        </label>

        <label className="block font-semibold space-y-1">
          <span>Safety & Non-Fabrication Policy Clause</span>
          <textarea
            required
            rows={2}
            value={safetyClause}
            onChange={(e) => setSafetyClause(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
          />
        </label>

        <button type="submit" className="h-10 px-5 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer">
          Publish New Active Version
        </button>
      </form>

      <div className="lg:col-span-5 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
        <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
          Prompt Version Registry ({prompts.length})
        </h3>
        <div className="space-y-2.5 max-h-[540px] overflow-y-auto">
          {prompts.map((p) => (
            <div
              key={p.id}
              className={`rounded-xl border p-3 space-y-1.5 ${
                p.active ? 'border-[#0F766E] bg-[#0F766E]/8' : 'border-[#EEE8DC] dark:border-[#262E54]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#171B35] dark:text-white">
                  {p.label} (v{p.version})
                </span>
                {p.active ? (
                  <span className="px-2 py-0.5 rounded bg-[#0F766E] text-white font-bold text-[10px]">ACTIVE</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onActivatePrompt(p.id)}
                    className="h-7 px-2.5 rounded bg-[#6957A5] text-white font-semibold cursor-pointer text-[11px]"
                  >
                    Rollback / Activate
                  </button>
                )}
              </div>
              <div className="font-mono text-[11px] text-[#6957A5] dark:text-[#C5A46D]">
                {p.target} · {p.model} · thr {p.retrievalThreshold}
              </div>
              <div className="text-[#5A5C6E] dark:text-[#B8B5C8] line-clamp-2">{p.systemInstruction}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminMethodologyPlansTab({
  methodology,
  plans,
  coupons,
  canEditMethodology,
  canEditPlans,
  onSaveMethodology,
  onSavePlans,
  onSaveCoupons,
}: {
  methodology: MethodologyConfig;
  plans: SubscriptionPlanConfig[];
  coupons: CouponConfig[];
  canEditMethodology: boolean;
  canEditPlans: boolean;
  onSaveMethodology: (m: MethodologyConfig) => Promise<void>;
  onSavePlans: (p: SubscriptionPlanConfig[]) => Promise<void>;
  onSaveCoupons: (c: CouponConfig[]) => Promise<void>;
}) {
  const [methDraft, setMethDraft] = useState<MethodologyConfig>(structuredClone(methodology));
  const [plansDraft, setPlansDraft] = useState<SubscriptionPlanConfig[]>(structuredClone(plans));
  const [couponsDraft, setCouponsDraft] = useState<CouponConfig[]>(structuredClone(coupons));

  return (
    <div className="space-y-6 text-xs">
      {canEditMethodology && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await onSaveMethodology(methDraft);
          }}
          className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#6957A5]" />
              <span>Methodology & Calculation Rule Versions</span>
            </h3>
            <button type="submit" className="h-9 px-4 rounded-xl bg-[#0F766E] text-white font-bold cursor-pointer">
              Save Methodology
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="font-semibold space-y-1">
              <span>Methodology Version</span>
              <input
                type="text"
                value={methDraft.version}
                onChange={(e) => setMethDraft({ ...methDraft, version: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              />
            </label>
            <label className="font-semibold space-y-1">
              <span>Default Ayanamsa</span>
              <select
                value={methDraft.defaultAyanamsa}
                onChange={(e) => setMethDraft({ ...methDraft, defaultAyanamsa: e.target.value as AyanamsaSystem })}
                className="w-full h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              >
                <option value="lahiri">Lahiri</option>
                <option value="kp">KP</option>
                <option value="raman">B.V. Raman</option>
              </select>
            </label>
            <label className="font-semibold space-y-1">
              <span>House System</span>
              <select
                value={methDraft.houseSystem}
                onChange={(e) => setMethDraft({ ...methDraft, houseSystem: e.target.value as MethodologyConfig['houseSystem'] })}
                className="w-full h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              >
                <option value="whole_sign">whole_sign</option>
                <option value="equal_bhava">equal_bhava</option>
              </select>
            </label>
            <label className="font-semibold space-y-1">
              <span>Numerology Rule Pack</span>
              <select
                value={methDraft.defaultRulePack}
                onChange={(e) => setMethDraft({ ...methDraft, defaultRulePack: e.target.value as NumerologyRulePack })}
                className="w-full h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              >
                <option value="pythagorean-v1">pythagorean-v1</option>
                <option value="chaldean-v1">chaldean-v1</option>
              </select>
            </label>
            <label className="sm:col-span-2 font-semibold space-y-1">
              <span>Ephemeris Source Label</span>
              <input
                type="text"
                value={methDraft.ephemerisSource}
                onChange={(e) => setMethDraft({ ...methDraft, ephemerisSource: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              />
            </label>
          </div>
        </form>
      )}

      {canEditPlans && (
        <>
          <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                Subscription Plans & Quota Limits
              </h3>
              <button
                type="button"
                onClick={() => onSavePlans(plansDraft)}
                className="h-9 px-4 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer"
              >
                Save Plans
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {plansDraft.map((pl, idx) => (
                <div key={pl.id} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-4 space-y-2">
                  <div className="font-bold text-sm text-[#171B35] dark:text-white">{pl.name}</div>
                  <label className="block space-y-0.5">
                    <span>Monthly Price (USD)</span>
                    <input
                      type="number"
                      value={pl.priceMonthlyUsd}
                      onChange={(e) => {
                        const c = [...plansDraft];
                        c[idx] = { ...c[idx], priceMonthlyUsd: Number(e.target.value) };
                        setPlansDraft(c);
                      }}
                      className="w-full h-8 px-2 rounded border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
                    />
                  </label>
                  <label className="block space-y-0.5">
                    <span>Monthly Reports Quota</span>
                    <input
                      type="number"
                      value={pl.monthlyReportLimit}
                      onChange={(e) => {
                        const c = [...plansDraft];
                        c[idx] = { ...c[idx], monthlyReportLimit: Number(e.target.value) };
                        setPlansDraft(c);
                      }}
                      className="w-full h-8 px-2 rounded border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
                    />
                  </label>
                  <label className="block space-y-0.5">
                    <span>Monthly AI Token Limit</span>
                    <input
                      type="number"
                      value={pl.monthlyTokenLimit}
                      onChange={(e) => {
                        const c = [...plansDraft];
                        c[idx] = { ...c[idx], monthlyTokenLimit: Number(e.target.value) };
                        setPlansDraft(c);
                      }}
                      className="w-full h-8 px-2 rounded border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                Promo Coupons ({couponsDraft.length})
              </h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCouponsDraft([
                      ...couponsDraft,
                      { code: `NEWCODE${couponsDraft.length + 1}`, discountPercent: 15, trialExtensionDays: 7, maxUses: 100, usedCount: 0, active: true },
                    ])
                  }
                  className="h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] font-semibold cursor-pointer"
                >
                  + Add Coupon
                </button>
                <button
                  type="button"
                  onClick={() => onSaveCoupons(couponsDraft)}
                  className="h-9 px-4 rounded-xl bg-[#0F766E] text-white font-bold cursor-pointer"
                >
                  Save Coupons
                </button>
              </div>
            </div>
            {couponsDraft.map((cp, idx) => (
              <div key={idx} className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3">
                <input
                  type="text"
                  value={cp.code}
                  onChange={(e) => {
                    const c = [...couponsDraft];
                    c[idx] = { ...c[idx], code: e.target.value.toUpperCase() };
                    setCouponsDraft(c);
                  }}
                  className="h-8 px-2 rounded border border-[#DDD6C7] dark:border-[#2C345E] font-mono font-bold"
                />
                <input
                  type="number"
                  value={cp.discountPercent}
                  onChange={(e) => {
                    const c = [...couponsDraft];
                    c[idx] = { ...c[idx], discountPercent: Number(e.target.value) };
                    setCouponsDraft(c);
                  }}
                  placeholder="% off"
                  className="h-8 px-2 rounded border border-[#DDD6C7] dark:border-[#2C345E]"
                />
                <input
                  type="number"
                  value={cp.trialExtensionDays}
                  onChange={(e) => {
                    const c = [...couponsDraft];
                    c[idx] = { ...c[idx], trialExtensionDays: Number(e.target.value) };
                    setCouponsDraft(c);
                  }}
                  placeholder="Trial days"
                  className="h-8 px-2 rounded border border-[#DDD6C7] dark:border-[#2C345E]"
                />
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cp.active}
                    onChange={(e) => {
                      const c = [...couponsDraft];
                      c[idx] = { ...c[idx], active: e.target.checked };
                      setCouponsDraft(c);
                    }}
                  />
                  <span>Active ({cp.usedCount}/{cp.maxUses})</span>
                </label>
                <button
                  type="button"
                  onClick={() => setCouponsDraft(couponsDraft.filter((_, i) => i !== idx))}
                  className="text-rose-500 justify-self-end cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function AdminCmsFlagsSupportTab({
  config,
  tickets,
  canEditCms,
  canEditFlags,
  canEditSupport,
  onSaveCms,
  onSaveFlags,
  onResolveTicket,
}: {
  config: PlatformConfig;
  tickets: SupportTicket[];
  canEditCms: boolean;
  canEditFlags: boolean;
  canEditSupport: boolean;
  onSaveCms: (cms: CmsContentConfig) => Promise<void>;
  onSaveFlags: (flags: FeatureFlagsConfig) => Promise<void>;
  onResolveTicket: (id: string, status: 'open' | 'resolved', reply: string) => Promise<void>;
}) {
  const [cmsDraft, setCmsDraft] = useState<CmsContentConfig>(structuredClone(config.cms));
  const [flagsDraft, setFlagsDraft] = useState<FeatureFlagsConfig>(structuredClone(config.flags));
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6 text-xs">
      {canEditCms && (
        <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              Dynamic CMS Content, Banner & Dashboard Widgets
            </h3>
            <button
              type="button"
              onClick={() => onSaveCms(cmsDraft)}
              className="h-9 px-4 rounded-xl bg-[#0F766E] text-white font-bold cursor-pointer"
            >
              Publish CMS Changes
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="font-semibold space-y-1">
              <span>Hero Tagline</span>
              <input
                type="text"
                value={cmsDraft.heroTagline}
                onChange={(e) => setCmsDraft({ ...cmsDraft, heroTagline: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              />
            </label>
            <label className="font-semibold space-y-1">
              <span>Hero Headline</span>
              <input
                type="text"
                value={cmsDraft.heroTitle}
                onChange={(e) => setCmsDraft({ ...cmsDraft, heroTitle: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
              />
            </label>
            <label className="sm:col-span-2 font-semibold space-y-1">
              <span>Announcement Banner Text</span>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E]">
                  <input
                    type="checkbox"
                    checked={cmsDraft.announcementBanner.enabled}
                    onChange={(e) =>
                      setCmsDraft({
                        ...cmsDraft,
                        announcementBanner: { ...cmsDraft.announcementBanner, enabled: e.target.checked },
                      })
                    }
                  />
                  <span>Show Banner</span>
                </label>
                <input
                  type="text"
                  value={cmsDraft.announcementBanner.text}
                  onChange={(e) =>
                    setCmsDraft({
                      ...cmsDraft,
                      announcementBanner: { ...cmsDraft.announcementBanner, text: e.target.value },
                    })
                  }
                  className="flex-1 h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
                />
              </div>
            </label>
          </div>
          <div className="flex flex-wrap gap-4 pt-1">
            {(
              [
                ['showGoalsCard', 'Goals Widget'],
                ['showDailyVerse', 'Daily Gita Anchor'],
                ['showPanchang', 'Today Panchang'],
                ['showRecommendedModules', 'Recommended Modules'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={cmsDraft.dashboardWidgets[key]}
                  onChange={(e) =>
                    setCmsDraft({
                      ...cmsDraft,
                      dashboardWidgets: { ...cmsDraft.dashboardWidgets, [key]: e.target.checked },
                    })
                  }
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {canEditFlags && (
        <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              Feature Flags, Safety & Rate Limits
            </h3>
            <button
              type="button"
              onClick={() => onSaveFlags(flagsDraft)}
              className="h-9 px-4 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer"
            >
              Update Flags
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(
              [
                ['maintenanceMode', 'Maintenance Mode (blocks member AI/reports)'],
                ['enableAiSynthesis', 'Enable Gemini AI Synthesis'],
                ['enableAnalyticalMode', 'Enable Analytical Perspective Toggle'],
                ['enableMultiProfileTypes', 'Enable Business / Family / Project Profiles'],
                ['enableBetaEpistemicGraph', 'Enable Epistemic Graph Tools'],
              ] as const
            ).map(([k, lbl]) => (
              <label key={k} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={flagsDraft[k]}
                  onChange={(e) => setFlagsDraft({ ...flagsDraft, [k]: e.target.checked })}
                />
                <span>{lbl}</span>
              </label>
            ))}
            <label className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 flex items-center justify-between gap-2 font-semibold">
              <span>API Rate Limit / min</span>
              <input
                type="number"
                value={flagsDraft.rateLimitPerMinute}
                onChange={(e) => setFlagsDraft({ ...flagsDraft, rateLimitPerMinute: Number(e.target.value) })}
                className="w-20 h-8 px-2 rounded border border-[#DDD6C7] dark:border-[#2C345E]"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold">Enabled Output Languages:</span>
            {(['English', 'Hindi', 'Bilingual'] as SupportedLanguage[]).map((lang) => {
              const on = flagsDraft.enabledLanguages.includes(lang);
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    const next = on
                      ? flagsDraft.enabledLanguages.length > 1
                        ? flagsDraft.enabledLanguages.filter((l) => l !== lang)
                        : flagsDraft.enabledLanguages
                      : [...flagsDraft.enabledLanguages, lang];
                    setFlagsDraft({ ...flagsDraft, enabledLanguages: next });
                  }}
                  className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                    on ? 'bg-[#6957A5] text-white' : 'bg-[#EEE8DC] dark:bg-[#222A4A]'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {canEditSupport && (
        <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
          <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
            User Support Ticket Queue ({tickets.length})
          </h3>
          {tickets.length === 0 ? (
            <p className="text-[#5A5C6E]">No pending support tickets.</p>
          ) : (
            <div className="space-y-3">
              {tickets.map((t) => (
                <div key={t.id} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-[#171B35] dark:text-white">
                      {t.subject} <span className="font-normal text-[#5A5C6E]">({t.userEmail})</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${t.status === 'resolved' ? 'bg-[#0F766E]/15 text-[#0F766E]' : 'bg-amber-500/15 text-amber-700'}`}>
                      {t.status}
                    </span>
                  </div>
                  <p className="text-[#252633] dark:text-[#D9D6E6]">{t.message}</p>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={replyDrafts[t.id] ?? t.adminReply ?? ''}
                      onChange={(e) => setReplyDrafts({ ...replyDrafts, [t.id]: e.target.value })}
                      placeholder="Write support response..."
                      className="flex-1 h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
                    />
                    <button
                      type="button"
                      onClick={() => onResolveTicket(t.id, 'resolved', replyDrafts[t.id] || t.adminReply || 'Resolved by Observatory Support.')}
                      className="h-9 px-3.5 rounded-lg bg-[#0F766E] text-white font-bold cursor-pointer"
                    >
                      Reply & Resolve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
