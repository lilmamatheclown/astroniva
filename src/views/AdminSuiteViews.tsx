import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Database,
  Download,
  Eye,
  Filter,
  History,
  Layers,
  Plus,
  RotateCcw,
  Save,
  Shield,
  Sliders,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { CosmicSelect } from '../components/CosmicSelect';
import { CosmicSlider } from '../components/CosmicSlider';
import { PolarityBadge } from '../components/SemanticIndicators';
import { ALL_PERMISSIONS, ALL_REPORT_SECTIONS } from '../server/defaultConfig';
import type {
  AdminRole,
  AyanamsaSystem,
  CmsContentConfig,
  ConfigDomainKey,
  CouponConfig,
  DynamicModuleConfig,
  ExplanationLevel,
  FeatureFlagsConfig,
  MethodologyConfig,
  ModelPricingVersion,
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

const CONFIG_DOMAIN_LIST: ConfigDomainKey[] = [
  'navigation',
  'modules',
  'reportPresets',
  'flags',
  'plans',
  'coupons',
  'prompts',
  'ai',
  'methodology',
  'cms',
  'general',
  'rolePermissions',
];

export interface AdminOverviewPayload {
  kpis: {
    totalUsers: number;
    activeUsers: number;
    billingIntegrated: boolean;
    estimatedMrrUsd: number | null;
    totalReportsGenerated: number;
    totalTokens: number;
    totalCostUsd: number;
    avgLatencyMs?: number;
    tokensAvailableCount?: number;
    totalAiRequests?: number;
    failedAiCalls: number;
    failedJobs: number;
    booksIndexed: number;
    pendingOcrBooks: number;
    configVersion: number;
  };
  planDistribution: Record<string, number>;
  recentTelemetry: TelemetryRecord[];
  configHistory: {
    versionId?: string;
    version: number;
    domain?: string;
    savedAt: string;
    savedBy: string;
    summary: string;
    validationOk?: boolean;
  }[];
}

export interface AdminTelemetryPayload {
  events: TelemetryRecord[];
  summary: {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    totalTokens: number;
    tokensAvailableCount: number;
    estimatedCostUsd: number;
    avgLatencyMs: number;
  };
  pricing: ModelPricingVersion[];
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
  telemetryData,
  fullConfig,
  canRollback,
  canManagePricing = false,
  canBackupDb = false,
  canManageConfig = false,
  onRollback,
  onFilterTelemetry,
  onCreatePricing,
  onBackupDb,
  onPreviewConfigDomain,
  onApplyConfigDomain,
}: {
  overview: AdminOverviewPayload | null;
  telemetryData?: AdminTelemetryPayload | null;
  fullConfig?: PlatformConfig;
  canRollback: boolean;
  canManagePricing?: boolean;
  canBackupDb?: boolean;
  canManageConfig?: boolean;
  onRollback: (version: number) => Promise<void>;
  onFilterTelemetry?: (filters: { model: string; operation: string; status: string }) => Promise<void>;
  onCreatePricing?: (payload: {
    version: string;
    provider: string;
    model: string;
    inputPer1mUsd: number;
    outputPer1mUsd: number;
  }) => Promise<void>;
  onBackupDb?: () => Promise<void>;
  onPreviewConfigDomain?: (
    domain: ConfigDomainKey,
    value: unknown
  ) => Promise<{ valid: boolean; changed?: boolean; nextVersion?: number; error?: string }>;
  onApplyConfigDomain?: (
    domain: ConfigDomainKey,
    value: unknown,
    expectedVersion: number,
    summary: string
  ) => Promise<void>;
}) {
  const [filterModel, setFilterModel] = useState('');
  const [filterOperation, setFilterOperation] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [pricingVersion, setPricingVersion] = useState('2026-12-v2');
  const [pricingModel, setPricingModel] = useState('gemini-2.5-flash');
  const [pricingIn, setPricingIn] = useState(0.15);
  const [pricingOut, setPricingOut] = useState(0.6);

  const [selectedDomain, setSelectedDomain] = useState<ConfigDomainKey>('general');
  const [domainDraftJson, setDomainDraftJson] = useState('');
  const [domainSummary, setDomainSummary] = useState('Validated config update');
  const [domainPreviewNote, setDomainPreviewNote] = useState<string | null>(null);

  useEffect(() => {
    if (fullConfig) {
      const val = (fullConfig as unknown as Record<string, unknown>)[selectedDomain];
      setDomainDraftJson(JSON.stringify(val ?? {}, null, 2));
      setDomainPreviewNote(null);
    }
  }, [selectedDomain, fullConfig]);

  if (!overview) {
    return <p className="text-xs text-[#5A5C6E]">Loading live telemetry and overview KPIs...</p>;
  }

  const activeEvents = telemetryData?.events ?? overview.recentTelemetry;
  const pricingRows = telemetryData?.pricing ?? [];

  const exportCsv = () => {
    const header =
      'timestamp,correlationId,operation,module,provider,model,inputTokens,outputTokens,tokenUsageAvailable,costUsd,pricingVersion,latencyMs,status,errorCategory\n';
    const rows = activeEvents
      .map(
        (t) =>
          `${t.timestamp},${t.correlationId || ''},${t.operation},${t.module},${t.provider || 'google-genai'},${t.model},${t.inputTokens ?? 'unavailable'},${t.outputTokens ?? 'unavailable'},${t.tokenUsageAvailable},${t.estimatedCostUsd ?? 'unavailable'},${t.pricingVersion || ''},${t.latencyMs},${t.status},${t.errorCategory || ''}`
      )
      .join('\n');
    downloadFile('cosmic_telemetry.csv', header + rows, 'text/csv');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', val: `${overview.kpis.totalUsers} (${overview.kpis.activeUsers} active)` },
          {
            label: 'Billing Status',
            val:
              overview.kpis.billingIntegrated && overview.kpis.estimatedMrrUsd !== null
                ? `$${overview.kpis.estimatedMrrUsd}`
                : 'Not Integrated',
          },
          { label: 'Reports Generated', val: String(overview.kpis.totalReportsGenerated) },
          { label: 'AI Tokens / Cost', val: `${overview.kpis.totalTokens.toLocaleString()} · $${overview.kpis.totalCostUsd.toFixed(4)}` },
          { label: 'Indexed Volumes', val: `${overview.kpis.booksIndexed} (${overview.kpis.pendingOcrBooks} pending)` },
          { label: 'Failed AI Calls', val: `${overview.kpis.failedAiCalls} / ${overview.kpis.totalAiRequests ?? activeEvents.length}` },
          { label: 'Avg AI Latency', val: `${overview.kpis.avgLatencyMs ?? 0} ms` },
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
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              AI Telemetry & Operations Ledger
            </h3>
            <p className="text-[11px] text-[#5A5C6E] dark:text-[#B8B5C8]">
              Captures only real provider usageMetadata. Missing provider token counts render as Unavailable without estimation.
            </p>
          </div>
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
              onClick={() =>
                downloadFile(
                  'cosmic_overview.json',
                  JSON.stringify({ overview, telemetry: telemetryData }, null, 2),
                  'application/json'
                )
              }
              className="h-8 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        {onFilterTelemetry && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onFilterTelemetry({
                model: filterModel.trim(),
                operation: filterOperation.trim(),
                status: filterStatus,
              });
            }}
            className="flex flex-wrap items-center gap-2 text-xs"
          >
            <input
              type="text"
              value={filterModel}
              onChange={(e) => setFilterModel(e.target.value)}
              placeholder="Filter model (e.g. gemini)"
              className="h-8 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
            <input
              type="text"
              value={filterOperation}
              onChange={(e) => setFilterOperation(e.target.value)}
              placeholder="Operation (e.g. chat_qa)"
              className="h-8 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
            <div className="w-40">
              <CosmicSelect
                ariaLabel="Filter Telemetry Status"
                size="sm"
                value={filterStatus}
                leadingIcon={<Filter className="w-3 h-3" />}
                onChange={(val) => setFilterStatus(val)}
                options={[
                  { value: '', label: 'All Statuses', tone: 'neutral' },
                  { value: 'success', label: 'Success', tone: 'positive' },
                  { value: 'failed', label: 'Failed', tone: 'negative' },
                ]}
              />
            </div>
            <button type="submit" className="h-8 px-3 rounded-lg bg-[#6957A5] text-white font-semibold cursor-pointer">
              Filter
            </button>
            {(filterModel || filterOperation || filterStatus) && (
              <button
                type="button"
                onClick={() => {
                  setFilterModel('');
                  setFilterOperation('');
                  setFilterStatus('');
                  onFilterTelemetry({ model: '', operation: '', status: '' });
                }}
                className="h-8 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] font-semibold cursor-pointer"
              >
                Reset
              </button>
            )}
          </form>
        )}

        {activeEvents.length === 0 ? (
          <p className="text-xs text-[#5A5C6E]">
            No AI telemetry recorded yet. Run Ask Library or Gemini Synthesis to capture real usageMetadata and latency.
          </p>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#DDD6C7] dark:border-[#2C345E] text-[#5A5C6E]">
                <th className="py-2 pr-3">Operation</th>
                <th className="py-2 pr-3">Provider / Model</th>
                <th className="py-2 pr-3">Tokens</th>
                <th className="py-2 pr-3">Cost USD</th>
                <th className="py-2 pr-3">Latency</th>
                <th className="py-2">Status & Trace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEE8DC] dark:divide-[#262E54]">
              {activeEvents.map((t) => {
                const tokensKnown = t.tokenUsageAvailable && t.totalTokens !== null;
                return (
                  <tr key={t.id} className="h-10">
                    <td className="py-2 pr-3 font-semibold">{t.operation} ({t.module})</td>
                    <td className="py-2 pr-3 font-mono">{t.provider || 'google-genai'} / {t.model}</td>
                    <td className="py-2 pr-3 font-mono-tabular">
                      {tokensKnown ? (
                        <span>
                          {t.totalTokens!.toLocaleString()} ({t.inputTokens ?? 0}/{t.outputTokens ?? 0})
                        </span>
                      ) : (
                        <PolarityBadge compact tone="caution" label="Unavailable" />
                      )}
                    </td>
                    <td className="py-2 pr-3 font-mono-tabular">
                      {t.estimatedCostUsd !== null ? (
                        <span>
                          ${t.estimatedCostUsd.toFixed(6)}{' '}
                          {t.pricingVersion && <span className="text-[10px] text-[#5A5C6E]">({t.pricingVersion})</span>}
                        </span>
                      ) : (
                        <span className="text-[#5A5C6E]">Unavailable</span>
                      )}
                    </td>
                    <td className="py-2 pr-3 font-mono-tabular">{t.latencyMs}ms</td>
                    <td className="py-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <PolarityBadge
                          compact
                          tone={t.status === 'success' ? 'positive' : 'negative'}
                          label={t.status === 'success' ? 'Success' : 'Failed'}
                        />
                        {t.errorCategory && (
                          <span className="font-mono text-[10px] text-rose-600 dark:text-rose-300">[{t.errorCategory}]</span>
                        )}
                      </div>
                      {t.correlationId && (
                        <div className="font-mono text-[10px] text-[#5A5C6E] mt-0.5">{t.correlationId.slice(0, 12)}</div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Model Pricing Versions */}
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3 text-xs">
        <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
          Versioned Model Pricing Table ({pricingRows.length})
        </h3>
        {pricingRows.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {pricingRows.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-mono font-bold text-[#171B35] dark:text-white">
                    {p.provider} · {p.model} ({p.version})
                  </div>
                  <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">
                    In: ${p.inputPer1mUsd}/1M · Out: ${p.outputPer1mUsd}/1M
                  </div>
                </div>
                <PolarityBadge
                  compact
                  tone={p.active ? 'positive' : 'neutral'}
                  label={p.active ? 'Active' : 'Archived'}
                />
              </div>
            ))}
          </div>
        )}
        {canManagePricing && onCreatePricing && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onCreatePricing({
                version: pricingVersion,
                provider: 'google-genai',
                model: pricingModel,
                inputPer1mUsd: pricingIn,
                outputPer1mUsd: pricingOut,
              });
            }}
            className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2 border-t border-[#EEE8DC] dark:border-[#262E54]"
          >
            <input
              required
              type="text"
              value={pricingVersion}
              onChange={(e) => setPricingVersion(e.target.value)}
              placeholder="Version"
              className="h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
            <input
              required
              type="text"
              value={pricingModel}
              onChange={(e) => setPricingModel(e.target.value)}
              placeholder="Model"
              className="h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
            <input
              required
              type="number"
              step="0.01"
              min={0}
              value={pricingIn}
              onChange={(e) => setPricingIn(Number(e.target.value))}
              placeholder="In $/1M"
              className="h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
            <input
              required
              type="number"
              step="0.01"
              min={0}
              value={pricingOut}
              onChange={(e) => setPricingOut(Number(e.target.value))}
              placeholder="Out $/1M"
              className="h-9 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
            <button type="submit" className="h-9 px-3 rounded-lg bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer">
              Activate Rate
            </button>
          </form>
        )}
      </div>

      {/* Config Domain Inspector & Dry-Run Preview */}
      {canManageConfig && fullConfig && onPreviewConfigDomain && onApplyConfigDomain && (
        <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-[#6957A5]" />
              <span>Centralized Configuration Domain Preview & Optimistic Update (v{fullConfig.configVersion})</span>
            </h3>
            <div className="w-52 shrink-0">
              <CosmicSelect
                ariaLabel="Config Domain"
                size="sm"
                value={selectedDomain}
                leadingIcon={<Layers className="w-3 h-3" />}
                onChange={(val) => setSelectedDomain(val as ConfigDomainKey)}
                options={CONFIG_DOMAIN_LIST.map((d) => ({
                  value: d,
                  label: d,
                }))}
              />
            </div>
          </div>
          <textarea
            rows={7}
            value={domainDraftJson}
            onChange={(e) => setDomainDraftJson(e.target.value)}
            className="w-full p-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] font-mono text-[11px]"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={domainSummary}
              onChange={(e) => setDomainSummary(e.target.value)}
              placeholder="Revision summary..."
              className="flex-1 min-w-[200px] h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
            <button
              type="button"
              onClick={async () => {
                try {
                  const parsedVal = JSON.parse(domainDraftJson);
                  const res = await onPreviewConfigDomain(selectedDomain, parsedVal);
                  setDomainPreviewNote(
                    res.valid
                      ? `Preview valid -> target v${res.nextVersion} (changed: ${res.changed})`
                      : `Validation failed: ${res.error}`
                  );
                } catch {
                  setDomainPreviewNote('Invalid JSON syntax in draft editor.');
                }
              }}
              className="h-9 px-3.5 rounded-lg border border-[#6957A5] text-[#6957A5] dark:text-[#C5A46D] font-semibold cursor-pointer"
            >
              Dry-Run Preview
            </button>
            <button
              type="button"
              onClick={async () => {
                try {
                  const parsedVal = JSON.parse(domainDraftJson);
                  await onApplyConfigDomain(selectedDomain, parsedVal, fullConfig.configVersion, domainSummary);
                  setDomainPreviewNote(null);
                } catch {
                  setDomainPreviewNote('Invalid JSON syntax in draft editor.');
                }
              }}
              className="h-9 px-4 rounded-lg bg-[#0F766E] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Commit Revision</span>
            </button>
          </div>
          {domainPreviewNote && (
            <div className="rounded-lg bg-[#EEE8DC] dark:bg-[#222A4A] p-2.5 font-semibold">{domainPreviewNote}</div>
          )}
        </div>
      )}

      {/* Config Version History & Rollback + SQLite Backup */}
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white flex items-center gap-2">
            <History className="w-5 h-5 text-[#6957A5]" />
            <span>Configuration Snapshots & Rollback</span>
          </h3>
          {canBackupDb && onBackupDb && (
            <button
              type="button"
              onClick={onBackupDb}
              className="h-9 px-3.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-[#0F766E]" />
              <span>Verify SQLite Integrity & Create Backup</span>
            </button>
          )}
        </div>
        {overview.configHistory.length === 0 ? (
          <p className="text-xs text-[#5A5C6E]">Snapshots appear here automatically whenever modules, CMS, plans, or flags are updated.</p>
        ) : (
          <div className="space-y-2 text-xs">
            {overview.configHistory.map((h) => (
              <div
                key={`${h.versionId || h.version}-${h.savedAt}`}
                className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <span className="font-mono font-bold text-[#6957A5] dark:text-[#C5A46D]">v{h.version}</span>
                  {h.domain && (
                    <span className="ml-1.5 px-1.5 py-0.5 rounded bg-[#EEE8DC] dark:bg-[#222A4A] font-mono text-[10px]">
                      {h.domain}
                    </span>
                  )}{' '}
                  · <span className="font-semibold text-[#171B35] dark:text-white">{h.summary}</span>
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
            <CosmicSelect
              ariaLabel="Account Role"
              value={newRole}
              leadingIcon={<Shield className="w-3.5 h-3.5" />}
              onChange={(val) => setNewRole(val as AdminRole)}
              options={ADMIN_ROLES.map((r) => ({
                value: r,
                label: r,
                tone: r === 'super_admin' || r === 'admin' ? 'cosmic' : r === 'member' ? 'neutral' : 'analytical',
              }))}
            />
            <div className="flex gap-2 items-center">
              <div className="flex-1 min-w-[120px]">
                <CosmicSelect
                  ariaLabel="Subscription Plan"
                  value={newPlan}
                  onChange={(val) => setNewPlan(val as PlanTierId)}
                  options={[
                    { value: 'seeker', label: 'Seeker', tone: 'neutral' },
                    { value: 'scholar', label: 'Scholar', tone: 'cosmic' },
                    { value: 'institution', label: 'Institution', tone: 'positive' },
                  ]}
                />
              </div>
              <button type="submit" className="h-10 px-4 rounded-lg bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer shrink-0">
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
                <td className="py-2 pr-3 min-w-[165px]">
                  <CosmicSelect
                    ariaLabel={`Role for ${u.email}`}
                    size="sm"
                    disabled={!canWriteUsers}
                    value={u.role}
                    onChange={(val) => onUpdateUser(u.id, { role: val as AdminRole })}
                    options={ADMIN_ROLES.map((r) => ({
                      value: r,
                      label: r,
                      tone: r === 'super_admin' || r === 'admin' ? 'cosmic' : r === 'member' ? 'neutral' : 'analytical',
                    }))}
                  />
                </td>
                <td className="py-2 pr-3 min-w-[140px]">
                  <CosmicSelect
                    ariaLabel={`Plan for ${u.email}`}
                    size="sm"
                    disabled={!canWriteUsers}
                    value={u.planId}
                    onChange={(val) => onUpdateUser(u.id, { planId: val as PlanTierId })}
                    options={[
                      { value: 'seeker', label: 'Seeker', tone: 'neutral' },
                      { value: 'scholar', label: 'Scholar', tone: 'cosmic' },
                      { value: 'institution', label: 'Institution', tone: 'positive' },
                    ]}
                  />
                </td>
                <td className="py-2 pr-3 font-mono-tabular">
                  {u.monthlyReportsUsed} reports · {u.monthlyAiTokensUsed} tok
                </td>
                <td className="py-2">
                  <button
                    type="button"
                    disabled={!canWriteUsers}
                    onClick={() => onUpdateUser(u.id, { status: u.status === 'active' ? 'suspended' : 'active' })}
                    className={`h-7 px-2.5 rounded-md border font-bold inline-flex items-center gap-1 cursor-pointer ${
                      u.status === 'active'
                        ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-500/12 border-rose-500/35 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {u.status === 'active' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    <span>{u.status === 'active' ? 'Active' : 'Suspended'}</span>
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
            <div className="w-52">
              <CosmicSelect
                ariaLabel="Editing Role Permissions"
                size="sm"
                value={editingRole}
                leadingIcon={<Shield className="w-3 h-3" />}
                onChange={(val) => setEditingRole(val as AdminRole)}
                options={ADMIN_ROLES.filter((r) => r !== 'super_admin').map((r) => ({
                  value: r,
                  label: r,
                }))}
              />
            </div>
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
              <div className="sm:col-span-2">
                <CosmicSelect
                  ariaLabel={`Minimum Tier for ${mod.title}`}
                  size="sm"
                  value={mod.minTier}
                  onChange={(val) => {
                    const copy = [...draftMods];
                    copy[idx] = { ...copy[idx], minTier: val as PlanTierId };
                    setDraftMods(copy);
                  }}
                  options={[
                    { value: 'seeker', label: 'Seeker', tone: 'neutral' },
                    { value: 'scholar', label: 'Scholar', tone: 'cosmic' },
                    { value: 'institution', label: 'Institution', tone: 'positive' },
                  ]}
                />
              </div>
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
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
                <CosmicSelect
                  ariaLabel={`Default Explanation Level for ${pr.name}`}
                  size="sm"
                  value={pr.defaultExplanationLevel}
                  onChange={(val) => {
                    const copy = [...draftPresets];
                    copy[pIdx] = { ...copy[pIdx], defaultExplanationLevel: val as ExplanationLevel };
                    setDraftPresets(copy);
                  }}
                  options={[
                    { value: 'simple', label: 'Simple', tone: 'positive' },
                    { value: 'standard', label: 'Standard', tone: 'cosmic' },
                    { value: 'advanced', label: 'Advanced', tone: 'analytical' },
                    { value: 'expert', label: 'Expert', tone: 'caution' },
                  ]}
                />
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
          <CosmicSelect
            label="Target Pipeline"
            size="sm"
            value={target}
            onChange={(val) => {
              const t = val as PromptVersionEntry['target'];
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
            options={[
              { value: 'system_grounded_qa', label: 'Ask Library QA', description: 'Grounded scripture & text answers', tone: 'cosmic' },
              { value: 'combined_synthesis', label: 'Combined Studio Synthesis', description: 'Multi-system report writer', tone: 'analytical' },
              { value: 'goal_classifier', label: 'Goal Classifier', description: 'Intent extraction & module routing', tone: 'positive' },
            ]}
          />
          <CosmicSelect
            label="Primary Model"
            size="sm"
            value={model}
            leadingIcon={<Cpu className="w-3 h-3" />}
            onChange={(val) => setModel(val)}
            options={[
              { value: 'gemini-4-hydrogen', label: 'gemini-4-hydrogen', description: 'High-precision frontier reasoning', tone: 'cosmic' },
              { value: 'gemini-2.5-flash', label: 'gemini-2.5-flash', description: 'Fast low-latency synthesis', tone: 'positive' },
              { value: 'gemini-2.5-pro', label: 'gemini-2.5-pro', description: 'Deep analytical deliberation', tone: 'analytical' },
            ]}
          />
          <label className="font-semibold space-y-1">
            <span>Fallback Model</span>
            <input
              type="text"
              value={fallbackModel}
              onChange={(e) => setFallbackModel(e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#F8F6F0]/70 dark:bg-[#161B34] border border-[#EEE8DC] dark:border-[#262E54] p-3.5">
          <CosmicSlider
            label="Temperature"
            value={temperature}
            min={0}
            max={1.5}
            step={0.05}
            onChange={setTemperature}
            tone={temperature <= 0.35 ? 'positive' : temperature <= 0.8 ? 'cosmic' : 'caution'}
            formatValue={(v) => `${v.toFixed(2)} · ${v <= 0.35 ? 'Deterministic' : v <= 0.8 ? 'Balanced' : 'Exploratory'}`}
            ticks={['0.0 Strict', '0.75 Balanced', '1.5 Creative']}
          />
          <CosmicSlider
            label="RAG Abstention Threshold"
            value={retrievalThreshold}
            min={0.05}
            max={0.8}
            step={0.02}
            onChange={setRetrievalThreshold}
            tone={retrievalThreshold >= 0.3 ? 'positive' : 'analytical'}
            formatValue={(v) => `${v.toFixed(2)} min score`}
            ticks={['0.05 Broad', '0.40 Standard', '0.80 Strict']}
          />
          <CosmicSlider
            label="Lexical BM25 Weight"
            value={bm25Weight}
            min={0}
            max={1}
            step={0.05}
            onChange={setBm25Weight}
            tone="cosmic"
            formatValue={(v) => `${(v * 100).toFixed(0)}%`}
          />
          <CosmicSlider
            label="Semantic Vector Weight"
            value={semanticWeight}
            min={0}
            max={1}
            step={0.05}
            onChange={setSemanticWeight}
            tone="analytical"
            formatValue={(v) => `${(v * 100).toFixed(0)}%`}
          />
          <label className="sm:col-span-2 font-semibold flex items-center justify-between gap-3 pt-1 border-t border-[#EEE8DC] dark:border-[#262E54]">
            <span>Max Output Tokens Budget</span>
            <input
              type="number"
              value={maxOutputTokens}
              onChange={(e) => setMaxOutputTokens(Number(e.target.value))}
              className="w-32 h-8 px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] font-mono-tabular font-bold"
            />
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
                  <PolarityBadge compact tone="positive" label="ACTIVE" />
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
            <CosmicSelect
              label="Default Ayanamsa"
              size="sm"
              value={methDraft.defaultAyanamsa}
              onChange={(val) => setMethDraft({ ...methDraft, defaultAyanamsa: val as AyanamsaSystem })}
              options={[
                { value: 'lahiri', label: 'Lahiri (Chitrapaksha)', tone: 'cosmic' },
                { value: 'kp', label: 'KP (Krishnamurti)', tone: 'analytical' },
                { value: 'raman', label: 'B.V. Raman', tone: 'caution' },
              ]}
            />
            <CosmicSelect
              label="House System"
              size="sm"
              value={methDraft.houseSystem}
              onChange={(val) => setMethDraft({ ...methDraft, houseSystem: val as MethodologyConfig['houseSystem'] })}
              options={[
                { value: 'whole_sign', label: 'Whole Sign (Rashi Bhava)', tone: 'cosmic' },
                { value: 'equal_bhava', label: 'Equal Bhava', tone: 'analytical' },
              ]}
            />
            <CosmicSelect
              label="Numerology Rule Pack"
              size="sm"
              value={methDraft.defaultRulePack}
              onChange={(val) => setMethDraft({ ...methDraft, defaultRulePack: val as NumerologyRulePack })}
              options={[
                { value: 'pythagorean-v1', label: 'Pythagorean v1', tone: 'cosmic' },
                { value: 'chaldean-v1', label: 'Chaldean v1', tone: 'analytical' },
              ]}
            />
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
                ['allowPublicRegistration', 'Allow Public User Registration'],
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
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-[#171B35] dark:text-white">
                      {t.subject} <span className="font-normal text-[#5A5C6E]">({t.userEmail})</span>
                    </div>
                    <PolarityBadge
                      compact
                      tone={t.status === 'resolved' ? 'positive' : 'caution'}
                      label={t.status === 'resolved' ? 'Resolved' : 'Open'}
                    />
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
