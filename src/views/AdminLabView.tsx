import React, { useEffect, useState } from 'react';
import {
  Activity,
  Archive,
  BookMarked,
  CheckCircle2,
  Compass,
  Cpu,
  Download,
  FileUp,
  FlaskConical,
  KeyRound,
  Layers,
  Network,
  RefreshCw,
  Scale,
  Search,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Users,
  XCircle,
} from 'lucide-react';
import { ConfirmDialog } from '../components/AccessiblePrimitives';
import { CosmicSelect } from '../components/CosmicSelect';
import { CosmicSlider } from '../components/CosmicSlider';
import { PolarityBadge } from '../components/SemanticIndicators';
import {
  AdminAiPromptsTab,
  AdminCmsFlagsSupportTab,
  AdminMethodologyPlansTab,
  AdminModulesPresetsTab,
  type AdminOverviewPayload,
  AdminOverviewTelemetryTab,
  type AdminTelemetryPayload,
  AdminUsersRolesTab,
} from './AdminSuiteViews';
import type {
  AdminAuditEntry,
  ConfigDomainKey,
  DomainId,
  FailedIngestionJob,
  GoldenEvalResult,
  KnowledgeBook,
  KnowledgeCollection,
  KnowledgeGraphEdge,
  KnowledgeGraphNode,
  PermissionKey,
  PlatformConfig,
  RightsScope,
  ScreenId,
  SearchResultItem,
  SourceReliability,
  SupportTicket,
  UserAccount,
} from '../types/cosmic';

type AdminTab =
  | 'overview'
  | 'users'
  | 'modules'
  | 'ai'
  | 'methodology'
  | 'cms_flags'
  | 'ingestion'
  | 'review'
  | 'graph'
  | 'rag'
  | 'audit';

export function AdminLabView({
  books,
  config,
  collections,
  authToken,
  currentUser,
  currentPermissions,
  adminClaimed,
  onBooksChanged,
  onConfigChanged,
  onNavigate,
}: {
  books: KnowledgeBook[];
  config: PlatformConfig;
  collections: KnowledgeCollection[];
  authToken: string | null;
  currentUser: UserAccount | null;
  currentPermissions: PermissionKey[];
  adminClaimed: boolean;
  onBooksChanged: () => Promise<void>;
  onConfigChanged: () => Promise<void>;
  onNavigate: (s: ScreenId) => void;
}) {
  const hasPerm = (p: PermissionKey) => currentPermissions.includes(p);
  const hasAnyPerm = (...perms: PermissionKey[]) => perms.some((p) => currentPermissions.includes(p));
  const canAccessAdmin = Boolean(currentUser && hasAnyPerm('admin.dashboard', 'config.read'));

  const [tab, setTab] = useState<AdminTab>('overview');
  const [tabFilter, setTabFilter] = useState('');
  const [pendingRollbackVersion, setPendingRollbackVersion] = useState<number | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [telemetryData, setTelemetryData] = useState<AdminTelemetryPayload | null>(null);
  const [adminFullConfig, setAdminFullConfig] = useState<PlatformConfig>(config);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [failedJobs, setFailedJobs] = useState<FailedIngestionJob[]>([]);

  // Stage 5 Knowledge Ingestion Form State
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [publisher, setPublisher] = useState('');
  const [edition, setEdition] = useState('');
  const [tradition, setTradition] = useState('Classical Jyotish');
  const [domain, setDomain] = useState<DomainId>('astrology');
  const [collectionId, setCollectionId] = useState(collections[0]?.id || '');
  const [rightsScope, setRightsScope] = useState<RightsScope>('private_licensed');
  const [sourceReliability, setSourceReliability] = useState<SourceReliability>('critical_edition');
  const [fileFormat, setFileFormat] = useState<'txt' | 'md' | 'json' | 'pdf' | 'docx' | 'epub'>('txt');
  const [ocrConfidence, setOcrConfidence] = useState(0.95);
  const [rawContent, setRawContent] = useState('');
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  // Collection creator
  const [newColName, setNewColName] = useState('');
  const [newColDomain, setNewColDomain] = useState<DomainId>('astrology');

  // Graph, RAG, Eval, Audit
  const [graphNodes, setGraphNodes] = useState<KnowledgeGraphNode[]>([]);
  const [graphEdges, setGraphEdges] = useState<KnowledgeGraphEdge[]>([]);
  const [ragQuery, setRagQuery] = useState('Vimshottari Dasha Moon Nakshatra');
  const [includeResearch, setIncludeResearch] = useState(false);
  const [ragResults, setRagResults] = useState<SearchResultItem[]>([]);
  const [ragInsufficient, setRagInsufficient] = useState(false);
  const [evalResults, setEvalResults] = useState<GoldenEvalResult[]>([]);
  const [evalPassRate, setEvalPassRate] = useState<number | null>(null);
  const [auditLog, setAuditLog] = useState<AdminAuditEntry[]>([]);

  const authHeaders = (json = true) => {
    const h: Record<string, string> = {};
    if (json) h['Content-Type'] = 'application/json';
    if (authToken) h.Authorization = `Bearer ${authToken}`;
    return h;
  };

  const fetchTelemetryFiltered = async (filters?: { model: string; operation: string; status: string }) => {
    if (!canAccessAdmin || !hasAnyPerm('telemetry.read', 'admin.dashboard')) return;
    const params = new URLSearchParams();
    if (filters?.model) params.set('model', filters.model);
    if (filters?.operation) params.set('operation', filters.operation);
    if (filters?.status) params.set('status', filters.status);
    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`/api/v1/admin/telemetry${qs}`, {
      credentials: 'include',
      headers: authHeaders(false),
    });
    if (res.ok) {
      const data = await res.json();
      setTelemetryData(data);
    }
  };

  const loadAdminData = async () => {
    if (!canAccessAdmin) return;
    const h = authHeaders(false);
    const reqs: Promise<void>[] = [
      fetch('/api/v1/admin/overview', { credentials: 'include', headers: h })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) setOverview(d);
        }),
      fetch('/api/v1/admin/config', { credentials: 'include', headers: h })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.config) setAdminFullConfig(d.config);
        }),
      fetch('/api/v1/knowledge/graph', { credentials: 'include' })
        .then((r) => r.json())
        .then((d) => {
          setGraphNodes(d.nodes || []);
          setGraphEdges(d.edges || []);
        }),
    ];

    if (hasAnyPerm('telemetry.read', 'admin.dashboard')) {
      reqs.push(fetchTelemetryFiltered());
    }
    if (hasPerm('users.read')) {
      reqs.push(
        fetch('/api/v1/admin/users', { credentials: 'include', headers: h })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => d && setUsers(d.users || []))
      );
    }
    if (hasPerm('audit.read')) {
      reqs.push(
        fetch('/api/v1/admin/audit', { credentials: 'include', headers: h })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => d && setAuditLog(d.auditLog || []))
      );
    }
    if (hasPerm('support.write')) {
      reqs.push(
        fetch('/api/v1/admin/support', { credentials: 'include', headers: h })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => d && setTickets(d.tickets || []))
      );
    }
    if (hasAnyPerm('knowledge.read', 'knowledge.manage', 'knowledge.write')) {
      reqs.push(
        fetch('/api/v1/admin/jobs/failed', { credentials: 'include', headers: h })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => d && setFailedJobs(d.jobs || []))
      );
    }
    await Promise.all(reqs);
  };

  useEffect(() => {
    loadAdminData();
  }, [canAccessAdmin, authToken, currentUser?.id, books.length]);

  if (!canAccessAdmin) {
    return (
      <div className="max-w-2xl mx-auto rounded-3xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-8 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
          <ShieldAlert className="w-4 h-4" />
          <span>Team Access Required</span>
        </div>
        <h2 className="font-display text-3xl font-bold text-[#171B35] dark:text-white">
          Admin Tools Are Protected
        </h2>
        <p className="text-sm text-[#5A5C6E] dark:text-[#C5C2D4] leading-relaxed">
          {!adminClaimed
            ? 'First-time setup: No administrator has signed in yet. You can create the primary Admin account from the Sign In page.'
            : 'These tools manage books, pricing, and system settings. Please sign in with an authorized team account, or return Home anytime.'}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="h-11 px-5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-sm font-semibold cursor-pointer"
          >
            Back to Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="h-11 px-6 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            <span>{!adminClaimed ? 'Claim Super Admin Account' : 'Sign In to Admin Suite'}</span>
          </button>
        </div>
      </div>
    );
  }

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = (file.name.split('.').pop()?.toLowerCase() || 'txt') as typeof fileFormat;
    if (['txt', 'md', 'json', 'pdf', 'docx', 'epub'].includes(ext)) {
      setFileFormat(ext);
    }
    if (!title) {
      setTitle(file.name.replace(/\.[^.]+$/, ''));
    }
    const text = await file.text();
    setRawContent(text);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadStatus(null);
    const res = await fetch('/api/v1/libraries/uploads', {
      method: 'POST',
      credentials: 'include',
      headers: authHeaders(),
      body: JSON.stringify({
        title,
        author,
        publisher: publisher || undefined,
        edition: edition || undefined,
        tradition,
        domain,
        collectionId: collectionId || undefined,
        language: 'English',
        rightsScope,
        sourceReliability,
        fileFormat,
        ocrConfidence,
        rawContent,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setUploadStatus(`Ingestion queued to Failed Jobs: ${data.error || 'Upload failed'}`);
      await loadAdminData();
      return;
    }
    if (data.deduplicated) {
      setUploadStatus(`Deduplicated via SHA-256 (${data.book.sha256}): "${data.book.title}" already exists.`);
    } else {
      setUploadStatus(`Ingested "${data.book.title}" (${data.book.chunkCount} chunks · status: ${data.book.status}).`);
      setTitle('');
      setAuthor('');
      setPublisher('');
      setEdition('');
      setRawContent('');
    }
    await onBooksChanged();
    await loadAdminData();
  };

  const handleReview = async (bookId: string, decision: 'approved_published' | 'rejected' | 'archived') => {
    await fetch(`/api/v1/admin/books/${bookId}/review`, {
      method: 'PATCH',
      credentials: 'include',
      headers: authHeaders(),
      body: JSON.stringify({ decision }),
    });
    await onBooksChanged();
    await loadAdminData();
  };

  const runRagTest = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(
      `/api/v1/knowledge/search?q=${encodeURIComponent(ragQuery)}&includeResearch=${includeResearch}`,
      { credentials: 'include', headers: authHeaders(false) }
    );
    const data = await res.json();
    setRagResults(data.results || []);
    setRagInsufficient(Boolean(data.insufficientEvidence));
  };

  const runGoldenEval = async () => {
    const res = await fetch('/api/v1/admin/eval/run', {
      method: 'POST',
      credentials: 'include',
      headers: authHeaders(),
    });
    const data = await res.json();
    setEvalResults(data.results || []);
    setEvalPassRate(data.passRate ?? null);
  };

  const mutateAndRefresh = async (url: string, method: 'POST' | 'PUT' | 'PATCH', body: unknown, okMsg: string) => {
    const res = await fetch(url, {
      method,
      credentials: 'include',
      headers: authHeaders(),
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusBanner(`Error: ${data.error || 'Update failed'}`);
      return;
    }
    setStatusBanner(okMsg);
    await onConfigChanged();
    await loadAdminData();
  };

  const previewConfigDomain = async (domainKey: ConfigDomainKey, value: unknown) => {
    const res = await fetch(`/api/v1/admin/config/${domainKey}/preview`, {
      method: 'POST',
      credentials: 'include',
      headers: authHeaders(),
      body: JSON.stringify({ value }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { valid: false, error: data.error || 'Validation failed' };
    }
    return data;
  };

  const exportAudit = async (format: 'csv' | 'json') => {
    const res = await fetch(`/api/v1/admin/audit/export?format=${format}`, {
      credentials: 'include',
      headers: authHeaders(false),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Export failed' }));
      setStatusBanner(`Error: ${err.error || 'Audit export failed'}`);
      return;
    }
    const content = await res.text();
    const blob = new Blob([content], { type: format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cosmic_audit_log.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pendingBooks = books.filter((b) => b.status !== 'approved_published');

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; visible: boolean }[] = [
    { id: 'overview', label: 'Overview & Telemetry', icon: Activity, visible: hasAnyPerm('admin.dashboard', 'config.read', 'telemetry.read') },
    { id: 'users', label: 'Users & RBAC', icon: Users, visible: hasAnyPerm('users.read', 'users.create', 'users.suspend', 'users.roles.manage', 'roles.write') },
    { id: 'modules', label: 'Modules & Presets', icon: Layers, visible: hasAnyPerm('modules.manage', 'modules.write') },
    { id: 'ai', label: 'AI & Prompts', icon: Cpu, visible: hasAnyPerm('ai.prompts.manage', 'prompts.write', 'ai.test') },
    { id: 'methodology', label: 'Methodology & Billing', icon: Sliders, visible: hasAnyPerm('methodologies.manage', 'methodology.write', 'subscriptions.manage', 'plans.write') },
    { id: 'cms_flags', label: 'CMS, Flags & Support', icon: Settings2, visible: hasAnyPerm('cms.write', 'flags.write', 'config.update', 'support.write') },
    { id: 'ingestion', label: 'Ingestion & Collections', icon: FileUp, visible: hasAnyPerm('knowledge.manage', 'knowledge.write') },
    { id: 'review', label: `OCR Review (${pendingBooks.length})`, icon: ShieldCheck, visible: hasAnyPerm('knowledge.manage', 'knowledge.write') },
    { id: 'graph', label: 'Knowledge Graph', icon: Network, visible: hasAnyPerm('ai.test', 'knowledge.read', 'knowledge.manage', 'knowledge.write') },
    { id: 'rag', label: 'RAG & Golden Eval', icon: FlaskConical, visible: hasPerm('ai.test') },
    { id: 'audit', label: 'Audit Trail', icon: Search, visible: hasAnyPerm('audit.read', 'audit.export') },
  ];

  return (
    <div className="space-y-6">
      {/* Top Role Status Banner */}
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#171B35] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-widest text-[#C5A46D]">
            Enterprise Observatory Control Center · Config v{adminFullConfig.configVersion}
          </div>
          <div className="text-sm font-semibold mt-0.5">
            Signed in as {currentUser?.name} ({currentUser?.role})
          </div>
        </div>
        <button
          type="button"
          onClick={loadAdminData}
          className="h-9 px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Live Telemetry</span>
        </button>
      </div>

      {statusBanner && (
        <div className="rounded-xl bg-[#0F766E]/12 border border-[#0F766E]/40 px-4 py-3 text-xs font-semibold text-[#0F766E] dark:text-[#34D399]">
          {statusBanner}
        </div>
      )}

      {/* Control Center Navigation Tabs + Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tabs
            .filter((t) => t.visible && (!tabFilter.trim() || t.label.toLowerCase().includes(tabFilter.toLowerCase())))
            .map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                    tab === t.id
                      ? 'bg-[#171B35] dark:bg-[#6957A5] text-white'
                      : 'bg-[#EEE8DC] dark:bg-[#222A4A] text-[#252633] dark:text-[#D5D2E3]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
        </div>
        <input
          type="text"
          value={tabFilter}
          onChange={(e) => setTabFilter(e.target.value)}
          placeholder="Filter admin tools..."
          className="h-9 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] text-xs w-full sm:w-44 shrink-0"
        />
      </div>

      {tab === 'overview' && (
        <AdminOverviewTelemetryTab
          overview={overview}
          telemetryData={telemetryData}
          fullConfig={adminFullConfig}
          canRollback={hasAnyPerm('config.rollback', 'flags.write')}
          canManagePricing={hasPerm('ai.models.manage')}
          canBackupDb={currentUser?.role === 'super_admin' || currentUser?.role === 'admin'}
          canManageConfig={hasAnyPerm('config.update', 'flags.write')}
          onRollback={async (version) => {
            setPendingRollbackVersion(version);
          }}
          onFilterTelemetry={fetchTelemetryFiltered}
          onCreatePricing={(p) =>
            mutateAndRefresh('/api/v1/admin/pricing', 'POST', p, `Activated model pricing ${p.version} for ${p.model}.`)
          }
          onBackupDb={() =>
            mutateAndRefresh('/api/v1/admin/database/backup', 'POST', {}, 'Verified SQLite integrity and created online backup.')
          }
          onPreviewConfigDomain={previewConfigDomain}
          onApplyConfigDomain={(domainKey, value, expectedVersion, summary) =>
            mutateAndRefresh(
              `/api/v1/admin/config/${domainKey}`,
              'PUT',
              { value, expectedVersion, summary },
              `Committed validated config revision for "${domainKey}".`
            )
          }
        />
      )}

      {tab === 'users' && (
        <AdminUsersRolesTab
          users={users}
          rolePermissions={adminFullConfig.rolePermissions}
          canWriteUsers={hasAnyPerm('users.create', 'users.suspend', 'users.update', 'users.write')}
          canWriteRoles={hasAnyPerm('users.roles.manage', 'roles.write')}
          onCreateUser={(p) =>
            mutateAndRefresh('/api/v1/admin/users', 'POST', p, `Created account ${p.email} (${p.role}).`)
          }
          onUpdateUser={(id, patch) =>
            mutateAndRefresh(`/api/v1/admin/users/${id}`, 'PATCH', patch, 'Updated user role/plan/status.')
          }
          onSaveRolePermissions={(role, permissions) =>
            mutateAndRefresh('/api/v1/admin/roles', 'PUT', { role, permissions }, `Saved RBAC permissions for ${role}.`)
          }
        />
      )}

      {tab === 'modules' && (
        <AdminModulesPresetsTab
          modules={adminFullConfig.modules}
          presets={adminFullConfig.reportPresets}
          onSaveModules={(modules) =>
            mutateAndRefresh('/api/v1/admin/modules', 'PUT', { modules }, 'Updated dynamic modules & ordering live.')
          }
          onSavePresets={(reportPresets) =>
            mutateAndRefresh('/api/v1/admin/presets', 'PUT', { reportPresets }, 'Saved modular report presets live.')
          }
        />
      )}

      {tab === 'ai' && (
        <AdminAiPromptsTab
          prompts={adminFullConfig.prompts}
          onPublishPrompt={(p) =>
            mutateAndRefresh('/api/v1/admin/prompts', 'POST', p, `Published new active prompt "${p.label}".`)
          }
          onActivatePrompt={(id) =>
            mutateAndRefresh(`/api/v1/admin/prompts/${id}/activate`, 'POST', {}, `Activated prompt snapshot ${id}.`)
          }
        />
      )}

      {tab === 'methodology' && (
        <AdminMethodologyPlansTab
          methodology={adminFullConfig.methodology}
          plans={adminFullConfig.plans}
          coupons={adminFullConfig.coupons}
          canEditMethodology={hasAnyPerm('methodologies.manage', 'methodology.write')}
          canEditPlans={hasAnyPerm('subscriptions.manage', 'plans.write')}
          onSaveMethodology={(m) =>
            mutateAndRefresh('/api/v1/admin/methodology', 'PUT', m, `Updated methodology to v${m.version}.`)
          }
          onSavePlans={(plans) =>
            mutateAndRefresh('/api/v1/admin/plans', 'PUT', { plans }, 'Saved subscription tiers and token limits.')
          }
          onSaveCoupons={(coupons) =>
            mutateAndRefresh('/api/v1/admin/coupons', 'PUT', { coupons }, 'Saved promotional coupon codes.')
          }
        />
      )}

      {tab === 'cms_flags' && (
        <AdminCmsFlagsSupportTab
          config={adminFullConfig}
          tickets={tickets}
          canEditCms={hasAnyPerm('cms.write', 'config.update')}
          canEditFlags={hasAnyPerm('flags.write', 'config.update')}
          canEditSupport={hasPerm('support.write')}
          onSaveCms={(cms) => mutateAndRefresh('/api/v1/admin/cms', 'PUT', cms, 'Published CMS copy, banner, and widgets.')}
          onSaveFlags={(flags) =>
            mutateAndRefresh('/api/v1/admin/flags', 'PUT', flags, 'Updated platform feature flags & rate limits.')
          }
          onResolveTicket={(id, status, adminReply) =>
            mutateAndRefresh(`/api/v1/admin/support/${id}`, 'PATCH', { status, adminReply }, `Resolved ticket ${id}.`)
          }
        />
      )}

      {tab === 'ingestion' && (
        <div className="space-y-6 text-xs">
          <form
            onSubmit={handleUpload}
            className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
                Multi-Format Ingestion & Provenance Pipeline (SHA-256 Deduplicated)
              </h3>
              <label className="h-9 px-3.5 rounded-xl border border-[#6957A5] text-[#6957A5] dark:text-[#C5A46D] font-bold inline-flex items-center gap-1.5 cursor-pointer">
                <FileUp className="w-3.5 h-3.5" />
                <span>Load File (.txt, .md, .json, .pdf, .docx, .epub)</span>
                <input
                  type="file"
                  accept=".txt,.md,.json,.pdf,.docx,.epub"
                  onChange={handleFilePicked}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <label className="font-semibold space-y-1">
                <span>Volume Title</span>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Brihat Jataka"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Author / Lineage</span>
                <input
                  required
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g., Varahamihira"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
                />
              </label>
              <label className="font-semibold space-y-1">
                <span>Publisher / Edition</span>
                <input
                  type="text"
                  value={publisher}
                  onChange={(e) => setPublisher(e.target.value)}
                  placeholder="Motilal Banarsidass (2nd Ed.)"
                  className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
                />
              </label>
              <CosmicSelect
                label="Collection"
                value={collectionId}
                leadingIcon={<BookMarked className="w-3.5 h-3.5" />}
                onChange={(val) => setCollectionId(val)}
                options={collections.map((c) => ({
                  value: c.id,
                  label: c.name,
                  description: `${c.domain} collection`,
                }))}
              />
              <CosmicSelect
                label="Domain"
                value={domain}
                leadingIcon={<Compass className="w-3.5 h-3.5" />}
                onChange={(val) => setDomain(val as DomainId)}
                options={[
                  { value: 'astrology', label: 'Astrology / Jyotish', tone: 'cosmic' },
                  { value: 'scriptures', label: 'Vedas & Gita', tone: 'caution' },
                  { value: 'lalkitab', label: 'Lal Kitab', tone: 'negative' },
                  { value: 'vastu', label: 'Vastu Shastra', tone: 'positive' },
                  { value: 'numerology', label: 'Numerology', tone: 'analytical' },
                  { value: 'samudrika', label: 'Samudrika', tone: 'cosmic' },
                  { value: 'panchang', label: 'Panchang / Muhurta', tone: 'positive' },
                  { value: 'gemstones', label: 'Gemstones / Ratna', tone: 'caution' },
                  { value: 'psychology', label: 'Behavioral Psychology', tone: 'analytical' },
                ]}
              />
              <CosmicSelect
                label="Source Reliability"
                value={sourceReliability}
                leadingIcon={<ShieldCheck className="w-3.5 h-3.5" />}
                onChange={(val) => setSourceReliability(val as SourceReliability)}
                options={[
                  { value: 'primary_canonical', label: 'Primary Canonical', description: 'Root classical text', tone: 'positive' },
                  { value: 'critical_edition', label: 'Critical Edition', description: 'Peer-collated manuscript edition', tone: 'analytical' },
                  { value: 'peer_reviewed', label: 'Peer-Reviewed Study', description: 'Empirical academic source', tone: 'positive' },
                  { value: 'modern_commentary', label: 'Modern Commentary', description: 'Interpretive synthesis', tone: 'cosmic' },
                ]}
              />
              <CosmicSelect
                label="Rights Scope"
                value={rightsScope}
                leadingIcon={<Scale className="w-3.5 h-3.5" />}
                onChange={(val) => setRightsScope(val as RightsScope)}
                options={[
                  { value: 'public_domain', label: 'Public Domain', description: 'Unrestricted open corpus', tone: 'positive' },
                  { value: 'private_licensed', label: 'Private Licensed', description: 'Curated licensed ingestion', tone: 'cosmic' },
                  { value: 'research_only', label: 'Research Only', description: 'Requires research opt-in', tone: 'caution' },
                ]}
              />
              <div className="sm:col-span-2 lg:col-span-1 pt-0.5">
                <CosmicSlider
                  label="OCR Confidence"
                  value={ocrConfidence}
                  min={0.7}
                  max={1}
                  step={0.01}
                  onChange={setOcrConfidence}
                  tone={ocrConfidence >= 0.95 ? 'positive' : ocrConfidence >= 0.85 ? 'caution' : 'negative'}
                  formatValue={(v) =>
                    `${(v * 100).toFixed(0)}% · ${
                      v >= 0.95 ? 'Auto-Publish' : v >= 0.85 ? 'Staging Review' : 'Manual Check'
                    }`
                  }
                  ticks={['70% Manual', '85% Staging', '95%+ Auto']}
                />
              </div>
            </div>

            <textarea
              required
              rows={5}
              value={rawContent}
              onChange={(e) => setRawContent(e.target.value)}
              placeholder="Paste source text or load a document above (texts < 25 usable chars trigger Failed Ingestion Queue for retry)..."
              className="w-full p-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
            />

            {uploadStatus && (
              <div className="rounded-xl bg-[#EEE8DC] dark:bg-[#222A4A] p-3 font-semibold">{uploadStatus}</div>
            )}

            <button type="submit" className="h-11 px-6 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-bold cursor-pointer">
              Process, Chunk & Index Volume
            </button>
          </form>

          {/* Collections & Failed Jobs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await mutateAndRefresh(
                  '/api/v1/admin/collections',
                  'POST',
                  { name: newColName, domain: newColDomain, description: 'Curated knowledge collection', defaultRights: 'private_licensed', enabled: true },
                  `Created collection "${newColName}".`
                );
                setNewColName('');
              }}
              className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3"
            >
              <h4 className="font-display text-lg font-bold text-[#171B35] dark:text-white">
                Knowledge Collections ({collections.length})
              </h4>
              <div className="flex flex-wrap sm:flex-nowrap gap-2 items-center">
                <input
                  required
                  type="text"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder="New collection name..."
                  className="flex-1 min-w-[160px] h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34]"
                />
                <div className="w-40 shrink-0">
                  <CosmicSelect
                    ariaLabel="New Collection Domain"
                    size="sm"
                    value={newColDomain}
                    onChange={(val) => setNewColDomain(val as DomainId)}
                    options={[
                      { value: 'astrology', label: 'Astrology', tone: 'cosmic' },
                      { value: 'scriptures', label: 'Scriptures', tone: 'caution' },
                      { value: 'vastu', label: 'Vastu', tone: 'positive' },
                      { value: 'psychology', label: 'Psychology', tone: 'analytical' },
                    ]}
                  />
                </div>
                <button type="submit" className="h-9 px-3 rounded-lg bg-[#6957A5] text-white font-bold cursor-pointer shrink-0">
                  Add
                </button>
              </div>
            </form>

            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <h4 className="font-display text-lg font-bold text-[#171B35] dark:text-white">
                Failed Ingestion Retry Queue ({failedJobs.length})
              </h4>
              {failedJobs.length === 0 ? (
                <p className="text-[#5A5C6E]">No failed ingestion jobs.</p>
              ) : (
                failedJobs.map((job) => (
                  <div key={job.id} className="rounded-xl border border-rose-500/35 bg-rose-500/6 p-3 flex items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#171B35] dark:text-white">{job.title} ({job.fileFormat})</span>
                        <PolarityBadge compact tone="negative" label="Failed" />
                      </div>
                      <div className="text-rose-700 dark:text-rose-300">{job.error}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        mutateAndRefresh(
                          `/api/v1/admin/jobs/${job.id}/retry`,
                          'POST',
                          { rawContent: `${job.rawContent} Cleaned fallback passage extracted manually for archival indexing.` },
                          `Retried and indexed "${job.title}".`
                        )
                      }
                      className="h-8 px-3 rounded-lg bg-[#0F766E] text-white font-bold cursor-pointer shrink-0"
                    >
                      Retry Clean Text
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'review' && (
        <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-4">
          <h3 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
            OCR & Metadata Governance Queue
          </h3>
          {pendingBooks.length === 0 ? (
            <p className="text-xs text-[#5A5C6E]">
              All ingested volumes are approved. Upload a text with OCR confidence below 95% to test staging review.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingBooks.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-[#171B35] dark:text-white">{b.title}</span>
                      <PolarityBadge
                        compact
                        tone={b.ocrConfidence >= 0.9 ? 'caution' : 'negative'}
                        label={`OCR ${(b.ocrConfidence * 100).toFixed(0)}% · ${b.status}`}
                      />
                    </div>
                    <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">
                      {b.author} · {b.rightsScope} · {b.sourceReliability || 'edition'}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleReview(b.id, 'approved_published')}
                      className="h-9 px-3 rounded-lg bg-[#0F766E] text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReview(b.id, 'archived')}
                      className="h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>Archive</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReview(b.id, 'rejected')}
                      className="h-9 px-3 rounded-lg border border-rose-500 text-rose-600 font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'graph' && (
        <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-4">
          <h3 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
            Source-Provenance Knowledge Graph
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
                Concept & Volume Nodes ({graphNodes.length})
              </div>
              {graphNodes.map((n) => (
                <div key={n.id} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 flex justify-between">
                  <span className="font-semibold">{n.label}</span>
                  <span className="font-mono text-[#5A5C6E]">{n.type} · {n.domain}</span>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D]">
                Verified Semantic Edges ({graphEdges.length})
              </div>
              {graphEdges.map((e, idx) => (
                <div key={idx} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 space-y-1">
                  <div className="font-mono text-[11px] text-[#0F766E] dark:text-[#34D399]">
                    {e.source} —[{e.relation}]→ {e.target}
                  </div>
                  <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">Citation: [{e.citationId}]</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'rag' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              Hybrid Retrieval Inspector
            </h3>
            <form onSubmit={runRagTest} className="space-y-3">
              <input
                type="text"
                value={ragQuery}
                onChange={(e) => setRagQuery(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-xs"
              />
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeResearch}
                    onChange={(e) => setIncludeResearch(e.target.checked)}
                    className="w-4 h-4 accent-[#6957A5]"
                  />
                  <span>Include Research-Only Rights Scope</span>
                </label>
                <button type="submit" className="h-9 px-4 rounded-lg bg-[#6957A5] text-white text-xs font-bold cursor-pointer">
                  Run Hybrid Query
                </button>
              </div>
            </form>

            {ragInsufficient ? (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/40 p-3 text-xs">
                Abstention Gate Triggered: insufficientEvidence = true
              </div>
            ) : (
              <div className="space-y-2">
                {ragResults.map((r) => (
                  <div key={r.passage.citationId} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 text-xs space-y-1">
                    <div className="flex justify-between font-mono text-[#6957A5] dark:text-[#C5A46D]">
                      <span>[{r.passage.citationId}] {r.passage.rightsScope}</span>
                      <span>BM25 {r.bm25Score} · Sem {r.semanticScore} · Comb {r.combinedScore}</span>
                    </div>
                    <div className="text-[#252633] dark:text-[#E2DFEC] line-clamp-2">{r.passage.englishText}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                Golden Citation & Abstention Suite
              </h3>
              <button
                type="button"
                onClick={runGoldenEval}
                className="h-9 px-4 rounded-lg bg-[#0F766E] text-white text-xs font-bold cursor-pointer"
              >
                Run 7-Case Eval {evalPassRate !== null ? `(${evalPassRate}%)` : ''}
              </button>
            </div>
            <div className="space-y-2">
              {evalResults.map((er) => (
                <div
                  key={er.caseId}
                  className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 text-xs flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-[#171B35] dark:text-white">{er.query}</div>
                    <div className="font-mono text-[11px] text-[#5A5C6E]">
                      Expected: {er.expectedBehavior} · Top Score: {er.topScore}
                    </div>
                  </div>
                  <PolarityBadge
                    compact
                    tone={er.passed ? 'positive' : 'negative'}
                    label={er.passed ? 'PASS' : 'FAIL'}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
              Governance Audit Trail ({auditLog.length})
            </h3>
            {hasPerm('audit.export') && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => exportAudit('csv')}
                  className="h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => exportAudit('json')}
                  className="h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export JSON</span>
                </button>
              </div>
            )}
          </div>
          <div className="divide-y divide-[#EEE8DC] dark:divide-[#262E54] text-xs">
            {auditLog.map((a) => (
              <div key={a.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-[#6957A5] dark:text-[#C5A46D]">{a.action}</span> ·{' '}
                  <span className="font-semibold text-[#171B35] dark:text-white">{a.target}</span>
                  <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">{a.detail}</div>
                </div>
                <div className="font-mono text-[11px] text-[#5A5C6E] shrink-0">
                  {a.actor} ({a.actorRole || 'staff'}) · {a.timestamp.slice(0, 16).replace('T', ' ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingRollbackVersion !== null}
        title={`Restore settings to version ${pendingRollbackVersion ?? ''}?`}
        message="This will revert live platform configuration (flags, modules, and methodology settings) back to the selected snapshot."
        confirmLabel="Yes, restore settings"
        cancelLabel="Cancel"
        destructive
        onCancel={() => setPendingRollbackVersion(null)}
        onConfirm={async () => {
          const target = pendingRollbackVersion;
          setPendingRollbackVersion(null);
          if (target !== null) {
            await mutateAndRefresh(
              '/api/v1/admin/config/rollback',
              'POST',
              { version: target },
              `Restored live platform configuration to v${target}.`
            );
          }
        }}
      />
    </div>
  );
}
