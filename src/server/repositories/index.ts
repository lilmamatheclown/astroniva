import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { withTransaction } from '../migrations/index.ts';
import {
  ALL_PERMISSIONS,
  createDefaultPlatformConfig,
  DEFAULT_COLLECTIONS,
  DEFAULT_MODEL_PRICING,
  DEFAULT_ROLE_PERMISSIONS,
} from '../defaultConfig.ts';
import type {
  AdminAuditEntry,
  AdminRole,
  BirthProfileInput,
  ConfigDomainKey,
  ConfigVersionSnapshot,
  DomainId,
  FailedIngestionJob,
  HabitLogEntry,
  KnowledgeBook,
  KnowledgeCollection,
  KnowledgePassage,
  ModelPricingVersion,
  PermissionKey,
  PlanTierId,
  PlatformConfig,
  SavedReport,
  SupportTicket,
  TelemetryRecord,
  TranslationEntryRecord,
  TranslationQualityStats,
  TranslationStatus,
  TranslationVersionSnapshot,
  UserAccount,
  UserLanguagePreferences,
  UserSessionSummary,
} from '../../types/cosmic.ts';
import { hashPassword } from '../auth.ts';
import {
  ENGLISH_SOURCE_BUNDLE,
  STATIC_TRANSLATION_PACKS,
  findMissingPlaceholders,
} from '../i18nSeed.ts';
import { createDefaultLanguagePreferences } from '../../i18n/languagePreferences.ts';
import { normalizeLanguageTag } from '../../i18n/languageRegistry.ts';

export interface StoredUserRecord extends UserAccount {
  passwordHash?: string;
}

export interface ConsentSettings {
  biometricsOptIn: boolean;
  retainCalculations: boolean;
  defaultAyanamsa: 'lahiri' | 'raman' | 'kp';
  defaultChartStyle: 'north' | 'south';
  defaultRulePack: 'pythagorean-v1' | 'chaldean-v1';
}

export const DEFAULT_CONSENT: ConsentSettings = {
  biometricsOptIn: false,
  retainCalculations: true,
  defaultAyanamsa: 'lahiri',
  defaultChartStyle: 'north',
  defaultRulePack: 'pythagorean-v1',
};

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export const ALL_ADMIN_ROLES: { id: AdminRole; label: string }[] = [
  { id: 'super_admin', label: 'Super Administrator' },
  { id: 'admin', label: 'Administrator' },
  { id: 'content_manager', label: 'Content Manager' },
  { id: 'knowledge_manager', label: 'Knowledge Manager' },
  { id: 'ai_manager', label: 'AI Manager' },
  { id: 'support_agent', label: 'Support Agent' },
  { id: 'analyst', label: 'Analyst' },
  { id: 'auditor', label: 'Read-only Auditor' },
  { id: 'member', label: 'Seeker Member' },
];

export const CONFIG_DOMAINS: ConfigDomainKey[] = [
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
  'languages',
];

export class UserRepository {
  constructor(private db: DatabaseSync) {}

  private rowToRecord(row: Record<string, unknown>): StoredUserRecord {
    const rawLang = String(row.preferred_language || 'English');
    let parsedLangPrefs: UserLanguagePreferences | undefined;
    if (typeof row.language_preferences_json === 'string' && row.language_preferences_json.trim()) {
      try {
        parsedLangPrefs = JSON.parse(row.language_preferences_json) as UserLanguagePreferences;
      } catch {
        parsedLangPrefs = undefined;
      }
    }
    if (!parsedLangPrefs) {
      parsedLangPrefs = createDefaultLanguagePreferences(normalizeLanguageTag(rawLang));
    }

    return {
      id: String(row.id),
      email: String(row.email),
      name: String(row.name),
      passwordHash: row.password_hash ? String(row.password_hash) : undefined,
      role: String(row.primary_role) as AdminRole,
      planId: String(row.plan_id) as PlanTierId,
      status: String(row.status) as 'active' | 'suspended',
      preferredLanguage: rawLang as UserAccount['preferredLanguage'],
      languagePreferences: parsedLangPrefs,
      explanationLevel: String(row.explanation_level) as UserAccount['explanationLevel'],
      analyticalMode: Boolean(row.analytical_mode),
      monthlyReportsUsed: Number(row.monthly_reports_used),
      monthlyAiTokensUsed: Number(row.monthly_ai_tokens_used),
      creditsRemaining: Number(row.credits_remaining),
      createdAt: String(row.created_at),
      lastActiveAt: String(row.last_active_at),
    };
  }

  sanitize(u: StoredUserRecord): UserAccount {
    const { passwordHash: _pw, ...safe } = u;
    return safe;
  }

  getAdminClaimed(): boolean {
    const row = this.db.prepare(`SELECT value FROM app_meta WHERE key = 'admin_claimed'`).get() as
      | { value?: string }
      | undefined;
    return row?.value === 'true';
  }

  setAdminClaimed(claimed: boolean) {
    this.db
      .prepare(`INSERT INTO app_meta (key, value) VALUES ('admin_claimed', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`)
      .run(claimed ? 'true' : 'false');
  }

  findById(id: string): UserAccount | undefined {
    const row = this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    return row ? this.sanitize(this.rowToRecord(row)) : undefined;
  }

  findRecordById(id: string): StoredUserRecord | undefined {
    const row = this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    return row ? this.rowToRecord(row) : undefined;
  }

  findRecordByEmail(email: string): StoredUserRecord | undefined {
    const clean = email.trim().toLowerCase();
    const row = this.db.prepare('SELECT * FROM users WHERE lower(email) = ?').get(clean) as
      | Record<string, unknown>
      | undefined;
    return row ? this.rowToRecord(row) : undefined;
  }

  listAll(): UserAccount[] {
    const rows = this.db.prepare('SELECT * FROM users ORDER BY created_at DESC').all() as Record<string, unknown>[];
    return rows.map((r) => this.sanitize(this.rowToRecord(r)));
  }

  createUser(input: {
    id?: string;
    email: string;
    name: string;
    password?: string;
    passwordHash?: string;
    role?: AdminRole;
    planId?: PlanTierId;
    explanationLevel?: UserAccount['explanationLevel'];
    analyticalMode?: boolean;
    creditsRemaining?: number;
    monthlyReportsUsed?: number;
    monthlyAiTokensUsed?: number;
    createdAt?: string;
    lastActiveAt?: string;
  }): StoredUserRecord {
    const cleanEmail = input.email.trim().toLowerCase();
    if (this.findRecordByEmail(cleanEmail)) {
      throw new Error('An account with this email already exists.');
    }
    const now = input.createdAt || new Date().toISOString();
    const userId = input.id || `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const role: AdminRole = input.role || 'member';
    const planId: PlanTierId = input.planId || 'seeker';
    const pwHash = input.passwordHash ?? (input.password ? hashPassword(input.password) : null);

    withTransaction(this.db, () => {
      this.db
        .prepare(
          `INSERT INTO users (
            id, email, name, password_hash, primary_role, plan_id, status,
            preferred_language, explanation_level, analytical_mode,
            monthly_reports_used, monthly_ai_tokens_used, credits_remaining,
            created_at, last_active_at
          ) VALUES (?, ?, ?, ?, ?, ?, 'active', 'English', ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          userId,
          cleanEmail,
          input.name.trim(),
          pwHash,
          role,
          planId,
          input.explanationLevel || 'standard',
          input.analyticalMode ? 1 : 0,
          input.monthlyReportsUsed ?? 0,
          input.monthlyAiTokensUsed ?? 0,
          input.creditsRemaining ?? 50,
          now,
          input.lastActiveAt || now
        );

      this.db
        .prepare(`INSERT OR IGNORE INTO user_roles (user_id, role_id, assigned_at) VALUES (?, ?, ?)`)
        .run(userId, role, now);

      this.db
        .prepare(`INSERT OR IGNORE INTO consent_settings (owner_user_id, data_json) VALUES (?, ?)`)
        .run(userId, JSON.stringify(DEFAULT_CONSENT));

      this.db
        .prepare(`INSERT OR IGNORE INTO bookmarks (owner_user_id, citation_id, created_at) VALUES (?, ?, ?)`)
        .run(userId, 'GITA-2-47', now);
    });

    return this.findRecordById(userId)!;
  }

  updateUser(
    id: string,
    patch: Partial<{
      role: AdminRole;
      planId: PlanTierId;
      status: 'active' | 'suspended';
      creditsRemaining: number;
      monthlyReportsUsed: number;
      monthlyAiTokensUsed: number;
      preferredLanguage: UserAccount['preferredLanguage'];
      explanationLevel: UserAccount['explanationLevel'];
      analyticalMode: boolean;
      name: string;
      lastActiveAt: string;
    }>
  ): StoredUserRecord | undefined {
    const cur = this.findRecordById(id);
    if (!cur) return undefined;

    withTransaction(this.db, () => {
      this.db
        .prepare(
          `UPDATE users SET
            name = ?, primary_role = ?, plan_id = ?, status = ?,
            preferred_language = ?, explanation_level = ?, analytical_mode = ?,
            monthly_reports_used = ?, monthly_ai_tokens_used = ?, credits_remaining = ?,
            last_active_at = ?
          WHERE id = ?`
        )
        .run(
          patch.name ?? cur.name,
          patch.role ?? cur.role,
          patch.planId ?? cur.planId,
          patch.status ?? cur.status,
          patch.preferredLanguage ?? cur.preferredLanguage,
          patch.explanationLevel ?? cur.explanationLevel,
          (patch.analyticalMode ?? cur.analyticalMode) ? 1 : 0,
          patch.monthlyReportsUsed ?? cur.monthlyReportsUsed,
          patch.monthlyAiTokensUsed ?? cur.monthlyAiTokensUsed,
          patch.creditsRemaining ?? cur.creditsRemaining,
          patch.lastActiveAt ?? cur.lastActiveAt,
          id
        );

      if (patch.role) {
        this.db.prepare('DELETE FROM user_roles WHERE user_id = ?').run(id);
        this.db
          .prepare('INSERT INTO user_roles (user_id, role_id, assigned_at) VALUES (?, ?, ?)')
          .run(id, patch.role, new Date().toISOString());
      }
    });

    return this.findRecordById(id);
  }

  updatePasswordHash(id: string, passwordHash: string) {
    this.db.prepare('UPDATE users SET password_hash = ?, last_active_at = ? WHERE id = ?').run(
      passwordHash,
      new Date().toISOString(),
      id
    );
  }

  updateLanguagePreferences(id: string, prefs: UserLanguagePreferences): StoredUserRecord | undefined {
    const cur = this.findRecordById(id);
    if (!cur) return undefined;
    const now = new Date().toISOString();
    const json = JSON.stringify(prefs);
    withTransaction(this.db, () => {
      this.db
        .prepare('UPDATE users SET language_preferences_json = ?, preferred_language = ?, last_active_at = ? WHERE id = ?')
        .run(json, prefs.interfaceLanguage, now, id);
      this.db
        .prepare(
          `INSERT INTO user_language_preferences (user_id, prefs_json, updated_at)
           VALUES (?, ?, ?)
           ON CONFLICT(user_id) DO UPDATE SET prefs_json = excluded.prefs_json, updated_at = excluded.updated_at`
        )
        .run(id, json, now);
    });
    return this.findRecordById(id);
  }

  claimInitialAdmin(input: { email: string; name: string; password: string }): StoredUserRecord {
    if (this.getAdminClaimed()) {
      throw new Error('Super Administrator account has already been claimed.');
    }
    const existing = this.findRecordByEmail(input.email);
    const now = new Date().toISOString();
    const pwHash = hashPassword(input.password);

    if (existing) {
      withTransaction(this.db, () => {
        this.db
          .prepare(
            `UPDATE users SET name = ?, password_hash = ?, primary_role = 'super_admin', plan_id = 'institution', status = 'active', last_active_at = ? WHERE id = ?`
          )
          .run(input.name.trim(), pwHash, now, existing.id);
        this.db.prepare('DELETE FROM user_roles WHERE user_id = ?').run(existing.id);
        this.db
          .prepare('INSERT INTO user_roles (user_id, role_id, assigned_at) VALUES (?, ?, ?)')
          .run(existing.id, 'super_admin', now);
        this.setAdminClaimed(true);
      });
      return this.findRecordById(existing.id)!;
    }

    const adminId = `user-admin-${Date.now()}`;
    withTransaction(this.db, () => {
      this.createUser({
        id: adminId,
        email: input.email,
        name: input.name,
        passwordHash: pwHash,
        role: 'super_admin',
        planId: 'institution',
        explanationLevel: 'expert',
        analyticalMode: true,
        creditsRemaining: 9999,
        createdAt: now,
        lastActiveAt: now,
      });
      this.setAdminClaimed(true);
    });
    return this.findRecordById(adminId)!;
  }

  syncRolesAndPermissions(rolePermissions: Record<AdminRole, PermissionKey[]>) {
    withTransaction(this.db, () => {
      for (const r of ALL_ADMIN_ROLES) {
        this.db.prepare('INSERT OR IGNORE INTO roles (id, label, is_system) VALUES (?, ?, 1)').run(r.id, r.label);
      }
      for (const p of ALL_PERMISSIONS) {
        this.db.prepare('INSERT OR IGNORE INTO permissions (key, description) VALUES (?, ?)').run(p, p);
      }
      this.db.prepare('DELETE FROM role_permissions').run();
      const stmt = this.db.prepare('INSERT OR IGNORE INTO role_permissions (role_id, permission_key) VALUES (?, ?)');
      for (const [role, perms] of Object.entries(rolePermissions)) {
        for (const perm of perms) {
          stmt.run(role, perm);
        }
      }
    });
  }
}

export class SessionRepository {
  constructor(private db: DatabaseSync) {}

  createSession(input: {
    userId: string;
    ttlHours?: number;
    userAgent?: string | null;
    ipAddress?: string | null;
  }): { session: UserSessionSummary; rawToken: string; csrfToken: string } {
    const rawToken = crypto.randomBytes(32).toString('base64url');
    const tokenHash = hashSessionToken(rawToken);
    const csrfToken = crypto.randomBytes(24).toString('base64url');
    const id = `ses-${crypto.randomUUID()}`;
    const now = Date.now();
    const ttlMs = Math.max(1, input.ttlHours ?? 168) * 3600 * 1000;
    const createdAt = new Date(now).toISOString();
    const expiresAt = new Date(now + ttlMs).toISOString();

    this.db
      .prepare(
        `INSERT INTO sessions (id, user_id, token_hash, csrf_token, created_at, expires_at, revoked_at, user_agent, ip_address)
         VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?)`
      )
      .run(id, input.userId, tokenHash, csrfToken, createdAt, expiresAt, input.userAgent || null, input.ipAddress || null);

    return {
      session: {
        id,
        userId: input.userId,
        createdAt,
        expiresAt,
        revokedAt: null,
        userAgent: input.userAgent || null,
        ipAddress: input.ipAddress || null,
        current: true,
      },
      rawToken,
      csrfToken,
    };
  }

  validateToken(rawToken: string): {
    sessionId: string;
    userId: string;
    csrfToken: string;
    expiresAt: string;
  } | null {
    const tokenHash = hashSessionToken(rawToken);
    const row = this.db
      .prepare('SELECT id, user_id, csrf_token, expires_at, revoked_at FROM sessions WHERE token_hash = ?')
      .get(tokenHash) as
      | { id: string; user_id: string; csrf_token: string; expires_at: string; revoked_at: string | null }
      | undefined;
    if (!row || row.revoked_at) return null;
    if (Date.parse(row.expires_at) <= Date.now()) return null;
    return {
      sessionId: row.id,
      userId: row.user_id,
      csrfToken: row.csrf_token,
      expiresAt: row.expires_at,
    };
  }

  listUserSessions(userId: string, currentSessionId?: string): UserSessionSummary[] {
    const rows = this.db
      .prepare(
        'SELECT id, user_id, created_at, expires_at, revoked_at, user_agent, ip_address FROM sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 25'
      )
      .all(userId) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      createdAt: String(r.created_at),
      expiresAt: String(r.expires_at),
      revokedAt: r.revoked_at ? String(r.revoked_at) : null,
      userAgent: r.user_agent ? String(r.user_agent) : null,
      ipAddress: r.ip_address ? String(r.ip_address) : null,
      current: currentSessionId ? String(r.id) === currentSessionId : false,
    }));
  }

  revokeByToken(rawToken: string): boolean {
    const tokenHash = hashSessionToken(rawToken);
    const res = this.db
      .prepare('UPDATE sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL')
      .run(new Date().toISOString(), tokenHash);
    return Number(res.changes) > 0;
  }

  revokeById(sessionId: string, ownerUserId: string): 'not_found' | 'forbidden' | 'revoked' {
    const row = this.db.prepare('SELECT user_id FROM sessions WHERE id = ?').get(sessionId) as
      | { user_id: string }
      | undefined;
    if (!row) return 'not_found';
    if (row.user_id !== ownerUserId) return 'forbidden';
    this.db.prepare('UPDATE sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL').run(
      new Date().toISOString(),
      sessionId
    );
    return 'revoked';
  }

  revokeOtherSessions(userId: string, keepSessionId?: string) {
    const now = new Date().toISOString();
    if (keepSessionId) {
      this.db
        .prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND id != ? AND revoked_at IS NULL')
        .run(now, userId, keepSessionId);
    } else {
      this.db
        .prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL')
        .run(now, userId);
    }
  }
}

export class ConfigRepository {
  constructor(private db: DatabaseSync) {}

  seedBaselineIfEmpty(baseline: PlatformConfig) {
    const countRow = this.db.prepare('SELECT COUNT(*) as c FROM config_entries').get() as { c: number };
    if (countRow.c > 0) return;

    withTransaction(this.db, () => {
      const insertEntry = this.db.prepare(
        'INSERT INTO config_entries (domain, value_json, version, updated_at, updated_by) VALUES (?, ?, ?, ?, ?)'
      );
      for (const dom of CONFIG_DOMAINS) {
        insertEntry.run(dom, JSON.stringify(baseline[dom]), baseline.configVersion, baseline.updatedAt, baseline.updatedBy);
      }
      this.insertVersionSnapshot(baseline, 'all', 'system', 'Initial platform configuration baseline', true);
    });
  }

  private insertVersionSnapshot(
    cfg: PlatformConfig,
    domain: ConfigDomainKey | 'all',
    adminId: string,
    summary: string,
    validationOk: boolean
  ) {
    const versionId = `cfgv-${cfg.configVersion}-${crypto.randomUUID().slice(0, 8)}`;
    this.db
      .prepare(
        `INSERT INTO config_versions (version_id, revision, domain, created_at, admin_id, summary, snapshot_json, validation_ok)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(versionId, cfg.configVersion, domain, cfg.updatedAt, adminId, summary, JSON.stringify(cfg), validationOk ? 1 : 0);

    const itemStmt = this.db.prepare(
      'INSERT INTO config_version_items (version_id, domain, item_json) VALUES (?, ?, ?)'
    );
    for (const dom of CONFIG_DOMAINS) {
      itemStmt.run(versionId, dom, JSON.stringify(cfg[dom]));
    }
  }

  getFullConfig(): PlatformConfig {
    const base = createDefaultPlatformConfig();
    const rows = this.db.prepare('SELECT domain, value_json, version, updated_at, updated_by FROM config_entries').all() as Array<{
      domain: string;
      value_json: string;
      version: number;
      updated_at: string;
      updated_by: string;
    }>;

    if (rows.length === 0) return base;
    let maxVer = base.configVersion;
    let latestUpdatedAt = base.updatedAt;
    let latestUpdatedBy = base.updatedBy;

    for (const row of rows) {
      const parsed = JSON.parse(row.value_json);
      if (CONFIG_DOMAINS.includes(row.domain as ConfigDomainKey)) {
        (base as unknown as Record<string, unknown>)[row.domain] = parsed;
      }
      if (row.version >= maxVer) {
        maxVer = row.version;
        latestUpdatedAt = row.updated_at;
        latestUpdatedBy = row.updated_by;
      }
    }
    base.configVersion = maxVer;
    base.updatedAt = latestUpdatedAt;
    base.updatedBy = latestUpdatedBy;
    return base;
  }

  updateConfigTransactional(
    mutator: (draft: PlatformConfig) => void,
    actor: string,
    summary: string,
    domain: ConfigDomainKey | 'all' = 'all',
    expectedVersion?: number
  ): PlatformConfig {
    return withTransaction(this.db, () => {
      const current = this.getFullConfig();
      if (expectedVersion !== undefined && current.configVersion !== expectedVersion) {
        throw new Error(`CONFLICT: Expected config version v${expectedVersion}, but active version is v${current.configVersion}.`);
      }
      const draft = structuredClone(current);
      mutator(draft);
      draft.configVersion = current.configVersion + 1;
      draft.updatedAt = new Date().toISOString();
      draft.updatedBy = actor;

      const upsert = this.db.prepare(
        `INSERT INTO config_entries (domain, value_json, version, updated_at, updated_by)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(domain) DO UPDATE SET
           value_json = excluded.value_json,
           version = excluded.version,
           updated_at = excluded.updated_at,
           updated_by = excluded.updated_by`
      );
      for (const dom of CONFIG_DOMAINS) {
        upsert.run(dom, JSON.stringify(draft[dom]), draft.configVersion, draft.updatedAt, actor);
      }

      this.insertVersionSnapshot(draft, domain, actor, summary, true);
      return draft;
    });
  }

  listVersions(limit = 50): ConfigVersionSnapshot[] {
    const rows = this.db
      .prepare('SELECT version_id, revision, domain, created_at, admin_id, summary, snapshot_json, validation_ok FROM config_versions ORDER BY revision DESC LIMIT ?')
      .all(limit) as Array<{
      version_id: string;
      revision: number;
      domain: string;
      created_at: string;
      admin_id: string;
      summary: string;
      snapshot_json: string;
      validation_ok: number;
    }>;

    return rows.map((r) => ({
      versionId: r.version_id,
      version: r.revision,
      domain: r.domain as ConfigDomainKey | 'all',
      savedAt: r.created_at,
      savedBy: r.admin_id,
      summary: r.summary,
      validationOk: Boolean(r.validation_ok),
      config: JSON.parse(r.snapshot_json) as PlatformConfig,
    }));
  }

  rollbackToVersion(revision: number, actor: string): PlatformConfig | null {
    const row = this.db
      .prepare('SELECT snapshot_json FROM config_versions WHERE revision = ? LIMIT 1')
      .get(revision) as { snapshot_json: string } | undefined;
    if (!row) return null;
    const snapCfg = JSON.parse(row.snapshot_json) as PlatformConfig;
    return this.updateConfigTransactional(
      (draft) => {
        Object.assign(draft, structuredClone(snapCfg));
      },
      actor,
      `Rolled back configuration to snapshot v${revision}`,
      'all'
    );
  }
}

export class AuditRepository {
  constructor(private db: DatabaseSync) {}

  append(entry: Omit<AdminAuditEntry, 'id' | 'timestamp'> & { id?: string; timestamp?: string }): AdminAuditEntry {
    const full: AdminAuditEntry = {
      id: entry.id || `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: entry.timestamp || new Date().toISOString(),
      actor: entry.actor,
      actorRole: entry.actorRole,
      action: entry.action,
      target: entry.target,
      detail: entry.detail,
    };
    this.db
      .prepare(
        'INSERT OR IGNORE INTO audit_logs (id, timestamp, actor, actor_role, action, target, detail) VALUES (?, ?, ?, ?, ?, ?, ?)'
      )
      .run(full.id, full.timestamp, full.actor, full.actorRole || null, full.action, full.target, full.detail);
    return full;
  }

  list(limit = 250, filters?: { action?: string; actor?: string }): AdminAuditEntry[] {
    const clauses: string[] = [];
    const params: (string | number)[] = [];
    if (filters?.action) {
      clauses.push('action = ?');
      params.push(filters.action);
    }
    if (filters?.actor) {
      clauses.push('lower(actor) LIKE ?');
      params.push(`%${filters.actor.toLowerCase()}%`);
    }
    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    params.push(limit);
    const rows = this.db
      .prepare(`SELECT id, timestamp, actor, actor_role, action, target, detail FROM audit_logs ${where} ORDER BY timestamp DESC LIMIT ?`)
      .all(...params) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      timestamp: String(r.timestamp),
      actor: String(r.actor),
      actorRole: r.actor_role ? (String(r.actor_role) as AdminRole) : undefined,
      action: String(r.action),
      target: String(r.target),
      detail: String(r.detail),
    }));
  }
}

export class UsageRepository {
  constructor(private db: DatabaseSync) {}

  seedPricingIfEmpty() {
    const countRow = this.db.prepare('SELECT COUNT(*) as c FROM model_pricing_versions').get() as { c: number };
    if (countRow.c > 0) return;
    withTransaction(this.db, () => {
      const stmt = this.db.prepare(
        `INSERT INTO model_pricing_versions (id, version, provider, model, input_per_1m_usd, output_per_1m_usd, active, effective_from, updated_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const p of DEFAULT_MODEL_PRICING) {
        stmt.run(p.id, p.version, p.provider, p.model, p.inputPer1mUsd, p.outputPer1mUsd, p.active ? 1 : 0, p.effectiveFrom, p.updatedBy);
      }
    });
  }

  listPricing(activeOnly = false): ModelPricingVersion[] {
    const sql = activeOnly
      ? 'SELECT * FROM model_pricing_versions WHERE active = 1 ORDER BY effective_from DESC'
      : 'SELECT * FROM model_pricing_versions ORDER BY effective_from DESC, model ASC';
    const rows = this.db.prepare(sql).all() as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      version: String(r.version),
      provider: String(r.provider),
      model: String(r.model),
      inputPer1mUsd: Number(r.input_per_1m_usd),
      outputPer1mUsd: Number(r.output_per_1m_usd),
      active: Boolean(r.active),
      effectiveFrom: String(r.effective_from),
      updatedBy: String(r.updated_by),
    }));
  }

  getActivePricingForModel(provider: string, model: string): ModelPricingVersion | undefined {
    const row = this.db
      .prepare('SELECT * FROM model_pricing_versions WHERE provider = ? AND model = ? AND active = 1 ORDER BY effective_from DESC LIMIT 1')
      .get(provider, model) as Record<string, unknown> | undefined;
    if (!row) return undefined;
    return {
      id: String(row.id),
      version: String(row.version),
      provider: String(row.provider),
      model: String(row.model),
      inputPer1mUsd: Number(row.input_per_1m_usd),
      outputPer1mUsd: Number(row.output_per_1m_usd),
      active: Boolean(row.active),
      effectiveFrom: String(row.effective_from),
      updatedBy: String(row.updated_by),
    };
  }

  createPricingVersion(input: {
    version: string;
    provider: string;
    model: string;
    inputPer1mUsd: number;
    outputPer1mUsd: number;
    updatedBy: string;
  }): ModelPricingVersion {
    const id = `prc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    withTransaction(this.db, () => {
      this.db
        .prepare('UPDATE model_pricing_versions SET active = 0 WHERE provider = ? AND model = ? AND active = 1')
        .run(input.provider, input.model);
      this.db
        .prepare(
          `INSERT INTO model_pricing_versions (id, version, provider, model, input_per_1m_usd, output_per_1m_usd, active, effective_from, updated_by)
           VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`
        )
        .run(id, input.version, input.provider, input.model, input.inputPer1mUsd, input.outputPer1mUsd, now, input.updatedBy);
    });
    return {
      id,
      version: input.version,
      provider: input.provider,
      model: input.model,
      inputPer1mUsd: input.inputPer1mUsd,
      outputPer1mUsd: input.outputPer1mUsd,
      active: true,
      effectiveFrom: now,
      updatedBy: input.updatedBy,
    };
  }

  calculateEstimatedCost(
    provider: string,
    model: string,
    inputTokens: number | null,
    outputTokens: number | null
  ): { pricingVersion: string | null; estimatedCostUsd: number | null } {
    if (inputTokens === null || outputTokens === null) {
      return { pricingVersion: null, estimatedCostUsd: null };
    }
    const pricing = this.getActivePricingForModel(provider, model);
    if (!pricing) {
      return { pricingVersion: null, estimatedCostUsd: null };
    }
    const usd = Number((((inputTokens * pricing.inputPer1mUsd) + (outputTokens * pricing.outputPer1mUsd)) / 1_000_000).toFixed(6));
    return { pricingVersion: pricing.version, estimatedCostUsd: usd };
  }

  recordEvent(rec: Omit<TelemetryRecord, 'id' | 'timestamp'> & { id?: string; timestamp?: string }): TelemetryRecord {
    const full: TelemetryRecord = {
      id: rec.id || `tel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: rec.timestamp || new Date().toISOString(),
      userId: rec.userId,
      operation: rec.operation,
      module: rec.module,
      provider: rec.provider,
      model: rec.model,
      promptVersionId: rec.promptVersionId,
      correlationId: rec.correlationId,
      inputTokens: rec.inputTokens,
      outputTokens: rec.outputTokens,
      totalTokens: rec.totalTokens,
      tokenUsageAvailable: rec.tokenUsageAvailable,
      pricingVersion: rec.pricingVersion,
      estimatedCostUsd: rec.estimatedCostUsd,
      latencyMs: rec.latencyMs,
      status: rec.status,
      errorCategory: rec.errorCategory ?? null,
      errorMessage: rec.errorMessage ?? null,
    };

    withTransaction(this.db, () => {
      this.db
        .prepare(
          `INSERT INTO ai_usage_events (
            id, timestamp, user_id, operation, module, provider, model, prompt_version_id,
            correlation_id, input_tokens, output_tokens, total_tokens, token_usage_available,
            pricing_version, estimated_cost_usd, latency_ms, status, error_category, error_message
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          full.id,
          full.timestamp,
          full.userId,
          full.operation,
          full.module,
          full.provider,
          full.model,
          full.promptVersionId,
          full.correlationId,
          full.inputTokens,
          full.outputTokens,
          full.totalTokens,
          full.tokenUsageAvailable ? 1 : 0,
          full.pricingVersion,
          full.estimatedCostUsd,
          full.latencyMs,
          full.status,
          full.errorCategory ?? null,
          full.errorMessage ?? null
        );

      if (full.userId && full.status === 'success' && full.tokenUsageAvailable && full.totalTokens !== null) {
        this.db
          .prepare('UPDATE users SET monthly_ai_tokens_used = monthly_ai_tokens_used + ?, last_active_at = ? WHERE id = ?')
          .run(full.totalTokens, full.timestamp, full.userId);
      }
    });

    return full;
  }

  queryTelemetry(filters?: {
    from?: string;
    to?: string;
    model?: string;
    provider?: string;
    module?: string;
    operation?: string;
    userId?: string;
    status?: string;
    limit?: number;
  }) {
    const clauses: string[] = [];
    const params: (string | number)[] = [];
    if (filters?.from) {
      clauses.push('timestamp >= ?');
      params.push(filters.from);
    }
    if (filters?.to) {
      clauses.push('timestamp <= ?');
      params.push(filters.to);
    }
    if (filters?.model) {
      clauses.push('model = ?');
      params.push(filters.model);
    }
    if (filters?.provider) {
      clauses.push('provider = ?');
      params.push(filters.provider);
    }
    if (filters?.module) {
      clauses.push('module = ?');
      params.push(filters.module);
    }
    if (filters?.operation) {
      clauses.push('operation = ?');
      params.push(filters.operation);
    }
    if (filters?.userId) {
      clauses.push('user_id = ?');
      params.push(filters.userId);
    }
    if (filters?.status) {
      clauses.push('status = ?');
      params.push(filters.status);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const agg = this.db
      .prepare(
        `SELECT
          COUNT(*) as totalRequests,
          SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as successfulRequests,
          SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failedRequests,
          AVG(latency_ms) as avgLatencyMs,
          SUM(CASE WHEN token_usage_available = 1 THEN 1 ELSE 0 END) as tokensAvailableCount,
          SUM(COALESCE(input_tokens, 0)) as totalInputTokens,
          SUM(COALESCE(output_tokens, 0)) as totalOutputTokens,
          SUM(COALESCE(total_tokens, 0)) as totalTokens,
          SUM(COALESCE(estimated_cost_usd, 0)) as estimatedCostUsd
        FROM ai_usage_events ${where}`
      )
      .get(...params) as Record<string, number | null>;

    const limit = Math.min(500, Math.max(1, filters?.limit ?? 100));
    const rows = this.db
      .prepare(`SELECT * FROM ai_usage_events ${where} ORDER BY timestamp DESC LIMIT ?`)
      .all(...params, limit) as Array<Record<string, unknown>>;

    const events: TelemetryRecord[] = rows.map((r) => ({
      id: String(r.id),
      timestamp: String(r.timestamp),
      userId: r.user_id ? String(r.user_id) : null,
      operation: String(r.operation) as TelemetryRecord['operation'],
      module: String(r.module),
      provider: String(r.provider),
      model: String(r.model),
      promptVersionId: String(r.prompt_version_id),
      correlationId: String(r.correlation_id),
      inputTokens: r.input_tokens === null ? null : Number(r.input_tokens),
      outputTokens: r.output_tokens === null ? null : Number(r.output_tokens),
      totalTokens: r.total_tokens === null ? null : Number(r.total_tokens),
      tokenUsageAvailable: Boolean(r.token_usage_available),
      pricingVersion: r.pricing_version ? String(r.pricing_version) : null,
      estimatedCostUsd: r.estimated_cost_usd === null ? null : Number(r.estimated_cost_usd),
      latencyMs: Number(r.latency_ms),
      status: String(r.status) as 'success' | 'failed',
      errorCategory: r.error_category ? String(r.error_category) : null,
      errorMessage: r.error_message ? String(r.error_message) : null,
    }));

    return {
      summary: {
        totalRequests: Number(agg?.totalRequests ?? 0),
        successfulRequests: Number(agg?.successfulRequests ?? 0),
        failedRequests: Number(agg?.failedRequests ?? 0),
        avgLatencyMs: Math.round(Number(agg?.avgLatencyMs ?? 0)),
        tokensAvailableCount: Number(agg?.tokensAvailableCount ?? 0),
        totalInputTokens: Number(agg?.totalInputTokens ?? 0),
        totalOutputTokens: Number(agg?.totalOutputTokens ?? 0),
        totalTokens: Number(agg?.totalTokens ?? 0),
        estimatedCostUsd: Number(Number(agg?.estimatedCostUsd ?? 0).toFixed(6)),
        costDisclaimer: 'Estimated from provider token metadata and active pricing version; unavailable tokens are recorded as null and not billed.',
      },
      events,
    };
  }
}

export class WorkspaceRepository {
  constructor(private db: DatabaseSync) {}

  getProfiles(ownerUserId: string): BirthProfileInput[] {
    const rows = this.db
      .prepare('SELECT data_json FROM birth_profiles WHERE owner_user_id = ? ORDER BY updated_at DESC')
      .all(ownerUserId) as Array<{ data_json: string }>;
    return rows.map((r) => JSON.parse(r.data_json) as BirthProfileInput);
  }

  getProfileById(id: string, ownerUserId: string): { status: 'not_found' | 'forbidden' | 'ok'; profile?: BirthProfileInput } {
    const row = this.db.prepare('SELECT owner_user_id, data_json FROM birth_profiles WHERE id = ?').get(id) as
      | { owner_user_id: string; data_json: string }
      | undefined;
    if (!row) return { status: 'not_found' };
    if (row.owner_user_id !== ownerUserId) return { status: 'forbidden' };
    return { status: 'ok', profile: JSON.parse(row.data_json) as BirthProfileInput };
  }

  upsertProfile(ownerUserId: string, profile: BirthProfileInput): { created: boolean; profile: BirthProfileInput } {
    const profileId = profile.id || `prof-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const existing = this.db.prepare('SELECT owner_user_id FROM birth_profiles WHERE id = ?').get(profileId) as
      | { owner_user_id: string }
      | undefined;
    if (existing && existing.owner_user_id !== ownerUserId) {
      throw new Error('FORBIDDEN: Profile belongs to another user.');
    }

    const full: BirthProfileInput = {
      ...profile,
      id: profileId,
      ownerUserId,
      profileType: profile.profileType || 'personal',
    };

    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO birth_profiles (id, owner_user_id, profile_type, name, data_json, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           profile_type = excluded.profile_type,
           name = excluded.name,
           data_json = excluded.data_json,
           updated_at = excluded.updated_at`
      )
      .run(profileId, ownerUserId, full.profileType || 'personal', full.name, JSON.stringify(full), now);

    return { created: !existing, profile: full };
  }

  deleteProfile(ownerUserId: string, id: string): 'not_found' | 'forbidden' | 'deleted' {
    const existing = this.db.prepare('SELECT owner_user_id FROM birth_profiles WHERE id = ?').get(id) as
      | { owner_user_id: string }
      | undefined;
    if (!existing) return 'not_found';
    if (existing.owner_user_id !== ownerUserId) return 'forbidden';
    this.db.prepare('DELETE FROM birth_profiles WHERE id = ? AND owner_user_id = ?').run(id, ownerUserId);
    return 'deleted';
  }

  getBookmarks(ownerUserId: string): string[] {
    const rows = this.db
      .prepare('SELECT citation_id FROM bookmarks WHERE owner_user_id = ? ORDER BY created_at DESC')
      .all(ownerUserId) as Array<{ citation_id: string }>;
    return rows.map((r) => r.citation_id);
  }

  toggleBookmark(ownerUserId: string, citationId: string): string[] {
    const existing = this.db
      .prepare('SELECT 1 FROM bookmarks WHERE owner_user_id = ? AND citation_id = ?')
      .get(ownerUserId, citationId);
    if (existing) {
      this.db.prepare('DELETE FROM bookmarks WHERE owner_user_id = ? AND citation_id = ?').run(ownerUserId, citationId);
    } else {
      this.db
        .prepare('INSERT INTO bookmarks (owner_user_id, citation_id, created_at) VALUES (?, ?, ?)')
        .run(ownerUserId, citationId, new Date().toISOString());
    }
    return this.getBookmarks(ownerUserId);
  }

  getReports(ownerUserId: string): SavedReport[] {
    const rows = this.db
      .prepare('SELECT data_json FROM reports WHERE owner_user_id = ? ORDER BY created_at DESC')
      .all(ownerUserId) as Array<{ data_json: string }>;
    return rows.map((r) => JSON.parse(r.data_json) as SavedReport);
  }

  countAllReports(): number {
    const r = this.db.prepare('SELECT COUNT(*) as c FROM reports').get() as { c: number };
    return r.c;
  }

  getReportById(ownerUserId: string, reportId: string): { status: 'not_found' | 'forbidden' | 'ok'; report?: SavedReport } {
    const row = this.db.prepare('SELECT owner_user_id, data_json FROM reports WHERE id = ?').get(reportId) as
      | { owner_user_id: string; data_json: string }
      | undefined;
    if (!row) return { status: 'not_found' };
    if (row.owner_user_id !== ownerUserId) return { status: 'forbidden' };
    return { status: 'ok', report: JSON.parse(row.data_json) as SavedReport };
  }

  saveReport(ownerUserId: string, report: SavedReport): SavedReport {
    const full: SavedReport = { ...report, ownerUserId };
    this.db
      .prepare(
        `INSERT INTO reports (id, owner_user_id, profile_id, title, type, created_at, data_json)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           profile_id = excluded.profile_id,
           title = excluded.title,
           type = excluded.type,
           data_json = excluded.data_json`
      )
      .run(full.id, ownerUserId, full.profileId || null, full.title, full.type, full.createdAt, JSON.stringify(full));
    return full;
  }

  deleteReport(ownerUserId: string, reportId: string): 'not_found' | 'forbidden' | 'deleted' {
    const row = this.db.prepare('SELECT owner_user_id FROM reports WHERE id = ?').get(reportId) as
      | { owner_user_id: string }
      | undefined;
    if (!row) return 'not_found';
    if (row.owner_user_id !== ownerUserId) return 'forbidden';
    this.db.prepare('DELETE FROM reports WHERE id = ? AND owner_user_id = ?').run(reportId, ownerUserId);
    return 'deleted';
  }

  getHabits(ownerUserId: string): HabitLogEntry[] {
    const rows = this.db
      .prepare('SELECT id, owner_user_id, date, cue, routine, completed, reflection FROM habit_logs WHERE owner_user_id = ? ORDER BY date DESC, id DESC')
      .all(ownerUserId) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      ownerUserId: String(r.owner_user_id),
      date: String(r.date),
      cue: String(r.cue),
      routine: String(r.routine),
      completed: Boolean(r.completed),
      reflection: String(r.reflection || ''),
    }));
  }

  addHabit(ownerUserId: string, entry: HabitLogEntry): HabitLogEntry {
    const full: HabitLogEntry = { ...entry, ownerUserId };
    this.db
      .prepare(
        'INSERT INTO habit_logs (id, owner_user_id, date, cue, routine, completed, reflection) VALUES (?, ?, ?, ?, ?, ?, ?)'
      )
      .run(full.id, ownerUserId, full.date, full.cue, full.routine, full.completed ? 1 : 0, full.reflection);
    return full;
  }

  deleteHabit(ownerUserId: string, habitId: string): 'not_found' | 'forbidden' | 'deleted' {
    const row = this.db.prepare('SELECT owner_user_id FROM habit_logs WHERE id = ?').get(habitId) as
      | { owner_user_id: string }
      | undefined;
    if (!row) return 'not_found';
    if (row.owner_user_id !== ownerUserId) return 'forbidden';
    this.db.prepare('DELETE FROM habit_logs WHERE id = ? AND owner_user_id = ?').run(habitId, ownerUserId);
    return 'deleted';
  }

  getConsent(ownerUserId: string): ConsentSettings {
    const row = this.db.prepare('SELECT data_json FROM consent_settings WHERE owner_user_id = ?').get(ownerUserId) as
      | { data_json: string }
      | undefined;
    if (!row) return { ...DEFAULT_CONSENT };
    return { ...DEFAULT_CONSENT, ...(JSON.parse(row.data_json) as Partial<ConsentSettings>) };
  }

  updateConsent(ownerUserId: string, patch: Partial<ConsentSettings>): ConsentSettings {
    const next = { ...this.getConsent(ownerUserId), ...patch };
    this.db
      .prepare(
        `INSERT INTO consent_settings (owner_user_id, data_json) VALUES (?, ?)
         ON CONFLICT(owner_user_id) DO UPDATE SET data_json = excluded.data_json`
      )
      .run(ownerUserId, JSON.stringify(next));
    return next;
  }

  getTicketsForUser(ownerUserId: string): SupportTicket[] {
    const rows = this.db
      .prepare('SELECT * FROM support_tickets WHERE user_id = ? ORDER BY created_at DESC')
      .all(ownerUserId) as Array<Record<string, unknown>>;
    return rows.map((r) => this.rowToTicket(r));
  }

  listAllTickets(): SupportTicket[] {
    const rows = this.db.prepare('SELECT * FROM support_tickets ORDER BY created_at DESC').all() as Array<
      Record<string, unknown>
    >;
    return rows.map((r) => this.rowToTicket(r));
  }

  createTicket(ticket: SupportTicket): SupportTicket {
    this.db
      .prepare(
        'INSERT INTO support_tickets (id, user_id, user_email, subject, message, status, admin_reply, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .run(
        ticket.id,
        ticket.userId,
        ticket.userEmail,
        ticket.subject,
        ticket.message,
        ticket.status,
        ticket.adminReply || null,
        ticket.createdAt
      );
    return ticket;
  }

  updateTicket(id: string, patch: { status: 'open' | 'resolved'; adminReply?: string }): SupportTicket | null {
    const row = this.db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!row) return null;
    this.db
      .prepare('UPDATE support_tickets SET status = ?, admin_reply = ? WHERE id = ?')
      .run(patch.status, patch.adminReply ?? (row.admin_reply ? String(row.admin_reply) : null), id);
    const updated = this.db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(id) as Record<string, unknown>;
    return this.rowToTicket(updated);
  }

  private rowToTicket(r: Record<string, unknown>): SupportTicket {
    return {
      id: String(r.id),
      userId: String(r.user_id),
      userEmail: String(r.user_email),
      subject: String(r.subject),
      message: String(r.message),
      status: String(r.status) as 'open' | 'resolved',
      adminReply: r.admin_reply ? String(r.admin_reply) : undefined,
      createdAt: String(r.created_at),
    };
  }

  clearUserData(ownerUserId: string) {
    withTransaction(this.db, () => {
      this.db.prepare('DELETE FROM reports WHERE owner_user_id = ?').run(ownerUserId);
      this.db.prepare('DELETE FROM habit_logs WHERE owner_user_id = ?').run(ownerUserId);
      this.db.prepare('DELETE FROM bookmarks WHERE owner_user_id = ?').run(ownerUserId);
    });
  }
}

export class KnowledgeRepository {
  constructor(private db: DatabaseSync) {}

  seedCollectionsIfEmpty() {
    const countRow = this.db.prepare('SELECT COUNT(*) as c FROM knowledge_collections').get() as { c: number };
    if (countRow.c > 0) return;
    withTransaction(this.db, () => {
      const stmt = this.db.prepare(
        'INSERT INTO knowledge_collections (id, name, domain, description, default_rights, enabled) VALUES (?, ?, ?, ?, ?, ?)'
      );
      for (const c of DEFAULT_COLLECTIONS) {
        stmt.run(c.id, c.name, c.domain, c.description, c.defaultRights, c.enabled ? 1 : 0);
      }
    });
  }

  listCollections(enabledOnly = false): KnowledgeCollection[] {
    const sql = enabledOnly
      ? 'SELECT * FROM knowledge_collections WHERE enabled = 1 ORDER BY name ASC'
      : 'SELECT * FROM knowledge_collections ORDER BY name ASC';
    const rows = this.db.prepare(sql).all() as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      domain: String(r.domain) as DomainId,
      description: String(r.description),
      defaultRights: String(r.default_rights) as KnowledgeCollection['defaultRights'],
      enabled: Boolean(r.enabled),
    }));
  }

  createCollection(col: KnowledgeCollection): KnowledgeCollection {
    this.db
      .prepare(
        'INSERT INTO knowledge_collections (id, name, domain, description, default_rights, enabled) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(col.id, col.name, col.domain, col.description, col.defaultRights, col.enabled ? 1 : 0);
    return col;
  }

  listBooks(): KnowledgeBook[] {
    const rows = this.db
      .prepare('SELECT data_json FROM knowledge_volumes ORDER BY created_at DESC')
      .all() as Array<{ data_json: string }>;
    return rows.map((r) => JSON.parse(r.data_json) as KnowledgeBook);
  }

  listPassages(): KnowledgePassage[] {
    const rows = this.db.prepare('SELECT data_json FROM citation_passages').all() as Array<{ data_json: string }>;
    return rows.map((r) => JSON.parse(r.data_json) as KnowledgePassage);
  }

  syncVolumesAndPassages(books: KnowledgeBook[], passages: KnowledgePassage[]) {
    withTransaction(this.db, () => {
      const upsertBook = this.db.prepare(
        `INSERT INTO knowledge_volumes (
          id, title, author, domain, collection_id, rights_scope, status, sha256, ocr_confidence, created_at, data_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          title = excluded.title,
          rights_scope = excluded.rights_scope,
          status = excluded.status,
          ocr_confidence = excluded.ocr_confidence,
          data_json = excluded.data_json`
      );
      for (const b of books) {
        upsertBook.run(
          b.id,
          b.title,
          b.author,
          b.domain,
          b.collectionId || null,
          b.rightsScope,
          b.status,
          b.sha256,
          b.ocrConfidence,
          b.createdAt,
          JSON.stringify(b)
        );
      }

      const upsertPassage = this.db.prepare(
        `INSERT INTO citation_passages (citation_id, book_id, domain, rights_scope, ocr_confidence, data_json)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(citation_id) DO UPDATE SET
           rights_scope = excluded.rights_scope,
           ocr_confidence = excluded.ocr_confidence,
           data_json = excluded.data_json`
      );
      for (const p of passages) {
        upsertPassage.run(p.citationId, p.bookId, p.domain, p.rightsScope, p.ocrConfidence, JSON.stringify(p));
      }
    });
  }

  recordIngestion(rec: {
    id: string;
    bookId?: string | null;
    title: string;
    domain: DomainId;
    fileFormat: string;
    sha256?: string | null;
    status: string;
    error?: string | null;
    attempts?: number;
    actor?: string | null;
    rawContent?: string;
  }) {
    this.db
      .prepare(
        `INSERT INTO ingestion_records (id, book_id, title, domain, file_format, sha256, status, error, attempts, actor, created_at, raw_content)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET status = excluded.status, error = excluded.error, attempts = excluded.attempts`
      )
      .run(
        rec.id,
        rec.bookId || null,
        rec.title,
        rec.domain,
        rec.fileFormat,
        rec.sha256 || null,
        rec.status,
        rec.error || null,
        rec.attempts ?? 1,
        rec.actor || null,
        new Date().toISOString(),
        rec.rawContent || ''
      );
  }

  listFailedJobs(): FailedIngestionJob[] {
    const rows = this.db
      .prepare(`SELECT * FROM ingestion_records WHERE status = 'failed' ORDER BY created_at DESC`)
      .all() as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      domain: String(r.domain) as DomainId,
      fileFormat: String(r.file_format),
      rawContent: String(r.raw_content || ''),
      error: String(r.error || 'Ingestion error'),
      attempts: Number(r.attempts || 1),
      createdAt: String(r.created_at),
    }));
  }

  getFailedJobById(id: string): FailedIngestionJob | undefined {
    const r = this.db
      .prepare(`SELECT * FROM ingestion_records WHERE id = ? AND status = 'failed'`)
      .get(id) as Record<string, unknown> | undefined;
    if (!r) return undefined;
    return {
      id: String(r.id),
      title: String(r.title),
      domain: String(r.domain) as DomainId,
      fileFormat: String(r.file_format),
      rawContent: String(r.raw_content || ''),
      error: String(r.error || 'Ingestion error'),
      attempts: Number(r.attempts || 1),
      createdAt: String(r.created_at),
    };
  }

  markJobRetriedSuccess(id: string, bookId: string) {
    this.db
      .prepare(`UPDATE ingestion_records SET status = 'completed', book_id = ?, error = NULL WHERE id = ?`)
      .run(bookId, id);
  }

  incrementJobAttempt(id: string) {
    this.db.prepare('UPDATE ingestion_records SET attempts = attempts + 1 WHERE id = ?').run(id);
  }
}

export class TranslationRepository {
  constructor(private db: DatabaseSync) {}

  private rowToEntry(r: Record<string, unknown>): TranslationEntryRecord {
    return {
      id: String(r.id),
      languageCode: String(r.language_code),
      namespace: String(r.namespace),
      keyPath: String(r.key_path),
      sourceText: String(r.source_text),
      translatedText: String(r.translated_text || ''),
      status: String(r.status) as TranslationStatus,
      version: Number(r.version || 1),
      updatedAt: String(r.updated_at),
      updatedBy: String(r.updated_by),
      approvedAt: r.approved_at ? String(r.approved_at) : undefined,
      approvedBy: r.approved_by ? String(r.approved_by) : undefined,
      notes: r.notes ? String(r.notes) : undefined,
    };
  }

  seedBaselineIfEmpty() {
    const countRow = this.db.prepare('SELECT COUNT(*) as c FROM translations').get() as { c: number };
    if (countRow.c > 0) return;

    const now = '2026-12-07T00:00:00Z';
    withTransaction(this.db, () => {
      const stmt = this.db.prepare(
        `INSERT INTO translations (
          id, language_code, namespace, key_path, source_text, translated_text,
          status, version, updated_at, updated_by, approved_at, approved_by, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, 'system', ?, ?, NULL)`
      );

      for (const [langCode, pack] of Object.entries(STATIC_TRANSLATION_PACKS)) {
        const snapshot: Record<string, Record<string, string>> = {};
        for (const [ns, entries] of Object.entries(ENGLISH_SOURCE_BUNDLE)) {
          snapshot[ns] = {};
          for (const [keyPath, sourceText] of Object.entries(entries)) {
            const translated = pack?.[ns]?.[keyPath] || '';
            const hasValue = translated.trim().length > 0;
            const status: TranslationStatus = !hasValue
              ? 'missing'
              : langCode === 'ur'
                ? 'human_review_required'
                : 'published';
            stmt.run(
              `tr-${langCode}-${ns}-${keyPath}`,
              langCode,
              ns,
              keyPath,
              sourceText,
              translated,
              status,
              now,
              status === 'published' ? now : null,
              status === 'published' ? 'system' : null
            );
            if (hasValue) snapshot[ns][keyPath] = translated;
          }
        }
        this.insertVersionSnapshot(langCode, 'system', `Initial ${langCode} baseline pack`, snapshot);
      }
    });
  }

  ensureLanguageScaffold(languageCode: string, actor = 'system'): number {
    const existingCount = (
      this.db.prepare('SELECT COUNT(*) as c FROM translations WHERE language_code = ?').get(languageCode) as { c: number }
    ).c;
    if (existingCount > 0) return 0;

    const now = new Date().toISOString();
    let inserted = 0;
    const pack = STATIC_TRANSLATION_PACKS[languageCode] || STATIC_TRANSLATION_PACKS[languageCode.split('-')[0]];
    withTransaction(this.db, () => {
      const stmt = this.db.prepare(
        `INSERT OR IGNORE INTO translations (
          id, language_code, namespace, key_path, source_text, translated_text,
          status, version, updated_at, updated_by, approved_at, approved_by, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, NULL)`
      );
      for (const [ns, entries] of Object.entries(ENGLISH_SOURCE_BUNDLE)) {
        for (const [keyPath, sourceText] of Object.entries(entries)) {
          const translated = pack?.[ns]?.[keyPath] || '';
          const status: TranslationStatus = translated.trim() ? 'human_review_required' : 'missing';
          stmt.run(
            `tr-${languageCode}-${ns}-${keyPath}`,
            languageCode,
            ns,
            keyPath,
            sourceText,
            translated,
            status,
            now,
            actor,
            null,
            null
          );
          inserted += 1;
        }
      }
    });
    return inserted;
  }

  private insertVersionSnapshot(
    languageCode: string,
    actor: string,
    summary: string,
    bundleOverride?: Record<string, Record<string, string>>
  ): TranslationVersionSnapshot {
    const maxRow = this.db
      .prepare('SELECT MAX(revision) as m FROM translation_versions WHERE language_code = ?')
      .get(languageCode) as { m: number | null };
    const nextRev = Number(maxRow?.m || 0) + 1;
    const versionId = `trv-${languageCode}-${nextRev}-${crypto.randomUUID().slice(0, 6)}`;
    const now = new Date().toISOString();
    const bundle = bundleOverride || this.exportJsonBundle(languageCode).bundle;
    this.db
      .prepare(
        `INSERT INTO translation_versions (version_id, language_code, revision, created_at, created_by, summary, snapshot_json)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(versionId, languageCode, nextRev, now, actor, summary, JSON.stringify(bundle));
    return {
      versionId,
      languageCode,
      revision: nextRev,
      createdAt: now,
      createdBy: actor,
      summary,
    };
  }

  listTranslations(filters?: {
    languageCode?: string;
    namespace?: string;
    status?: TranslationStatus | 'all';
    search?: string;
    missingOnly?: boolean;
    limit?: number;
  }): TranslationEntryRecord[] {
    const clauses: string[] = [];
    const params: (string | number)[] = [];
    if (filters?.languageCode) {
      clauses.push('language_code = ?');
      params.push(filters.languageCode);
    }
    if (filters?.namespace && filters.namespace !== 'all') {
      clauses.push('namespace = ?');
      params.push(filters.namespace);
    }
    if (filters?.missingOnly) {
      clauses.push("status IN ('missing', 'machine_draft', 'human_review_required', 'needs_revision')");
    } else if (filters?.status && filters.status !== 'all') {
      clauses.push('status = ?');
      params.push(filters.status);
    }
    if (filters?.search?.trim()) {
      const q = `%${filters.search.trim().toLowerCase()}%`;
      clauses.push('(lower(key_path) LIKE ? OR lower(namespace) LIKE ? OR lower(source_text) LIKE ? OR lower(translated_text) LIKE ?)');
      params.push(q, q, q, q);
    }
    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const limit = Math.min(2000, Math.max(1, filters?.limit ?? 400));
    const rows = this.db
      .prepare(`SELECT * FROM translations ${where} ORDER BY namespace ASC, key_path ASC LIMIT ?`)
      .all(...params, limit) as Array<Record<string, unknown>>;
    return rows.map((r) => this.rowToEntry(r));
  }

  getPublishedBundle(languageCode: string): Record<string, Record<string, string>> {
    const rows = this.db
      .prepare(
        `SELECT namespace, key_path, translated_text FROM translations
         WHERE language_code = ? AND status IN ('approved', 'published') AND length(trim(translated_text)) > 0`
      )
      .all(languageCode) as Array<{ namespace: string; key_path: string; translated_text: string }>;
    const bundle: Record<string, Record<string, string>> = {};
    for (const r of rows) {
      if (!bundle[r.namespace]) bundle[r.namespace] = {};
      bundle[r.namespace][r.key_path] = r.translated_text;
    }
    return bundle;
  }

  getQualityStats(languageCode?: string): TranslationQualityStats[] {
    const langRows = languageCode
      ? [{ language_code: languageCode }]
      : (this.db.prepare('SELECT DISTINCT language_code FROM translations ORDER BY language_code ASC').all() as Array<{
          language_code: string;
        }>);

    return langRows.map((lr) => {
      const entries = this.listTranslations({ languageCode: lr.language_code, limit: 2000 });
      const totalKeys = entries.length;
      const translatedKeys = entries.filter((e) => e.translatedText.trim().length > 0 && e.status !== 'missing').length;
      const missingKeys = entries.filter((e) => e.status === 'missing' || !e.translatedText.trim()).length;
      const approvedKeys = entries.filter((e) => e.status === 'approved').length;
      const publishedKeys = entries.filter((e) => e.status === 'published').length;
      const needsReviewKeys = entries.filter((e) =>
        e.status === 'machine_draft' || e.status === 'human_review_required' || e.status === 'needs_revision'
      ).length;
      const placeholderMismatches = entries.filter(
        (e) => findMissingPlaceholders(e.sourceText, e.translatedText).length > 0
      ).length;
      const dupSeen = new Set<string>();
      let duplicateKeys = 0;
      for (const e of entries) {
        const key = `${e.namespace}.${e.keyPath}`;
        if (dupSeen.has(key)) duplicateKeys += 1;
        else dupSeen.add(key);
      }
      const outdatedEntries = entries.filter((e) => e.status === 'needs_revision' || e.status === 'missing').length;
      const completionPercent = totalKeys > 0 ? Math.round(((approvedKeys + publishedKeys) / totalKeys) * 100) : 0;

      return {
        languageCode: lr.language_code,
        totalKeys,
        translatedKeys,
        missingKeys,
        approvedKeys,
        publishedKeys,
        needsReviewKeys,
        completionPercent,
        duplicateKeys,
        placeholderMismatches,
        outdatedEntries,
      };
    });
  }

  updateTranslationEntry(
    id: string,
    patch: { translatedText?: string; status?: TranslationStatus; notes?: string },
    actor: string
  ): { entry?: TranslationEntryRecord; warnings: string[]; error?: string } {
    const row = this.db.prepare('SELECT * FROM translations WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!row) return { warnings: [], error: 'Translation entry not found.' };

    const cur = this.rowToEntry(row);
    const nextText = patch.translatedText !== undefined ? patch.translatedText : cur.translatedText;
    const nextStatus = patch.status || (nextText.trim() ? cur.status : 'missing');

    if ((nextStatus === 'approved' || nextStatus === 'published') && !nextText.trim()) {
      return { warnings: [], error: 'Cannot approve or publish an empty translation.' };
    }

    const missingVars = findMissingPlaceholders(cur.sourceText, nextText);
    const warnings: string[] = [];
    if (missingVars.length > 0) {
      warnings.push(`Missing English placeholder variable(s): ${missingVars.join(', ')}`);
      if (nextStatus === 'approved' || nextStatus === 'published') {
        return { warnings, error: `Cannot approve or publish with missing placeholders: ${missingVars.join(', ')}` };
      }
    }

    const now = new Date().toISOString();
    const isApproval = nextStatus === 'approved' || nextStatus === 'published';
    const nextVersion = cur.version + 1;

    withTransaction(this.db, () => {
      this.db
        .prepare(
          `UPDATE translations SET
            translated_text = ?, status = ?, version = ?, updated_at = ?, updated_by = ?,
            approved_at = ?, approved_by = ?, notes = ?
          WHERE id = ?`
        )
        .run(
          nextText,
          nextStatus,
          nextVersion,
          now,
          actor,
          isApproval ? now : cur.approvedAt || null,
          isApproval ? actor : cur.approvedBy || null,
          patch.notes !== undefined ? patch.notes : cur.notes || null,
          id
        );

      if (nextStatus === 'published') {
        this.insertVersionSnapshot(
          cur.languageCode,
          actor,
          `Published ${cur.namespace}.${cur.keyPath} (v${nextVersion})`
        );
      }
    });

    const updated = this.db.prepare('SELECT * FROM translations WHERE id = ?').get(id) as Record<string, unknown>;
    return { entry: this.rowToEntry(updated), warnings };
  }

  importJsonBundle(
    languageCode: string,
    bundle: Record<string, Record<string, string>>,
    actor: string,
    targetStatus: TranslationStatus = 'approved'
  ): { updatedCount: number; warnings: string[]; version: TranslationVersionSnapshot } {
    this.ensureLanguageScaffold(languageCode, actor);
    const warnings: string[] = [];
    const seen = new Set<string>();
    let updatedCount = 0;
    const now = new Date().toISOString();

    withTransaction(this.db, () => {
      const updateStmt = this.db.prepare(
        `UPDATE translations SET
          translated_text = ?, status = ?, version = version + 1, updated_at = ?, updated_by = ?,
          approved_at = ?, approved_by = ?
        WHERE language_code = ? AND namespace = ? AND key_path = ?`
      );
      for (const [ns, entries] of Object.entries(bundle || {})) {
        if (!entries || typeof entries !== 'object') continue;
        const sourceNs = (ENGLISH_SOURCE_BUNDLE as Record<string, Record<string, string>>)[ns];
        if (!sourceNs) {
          warnings.push(`Unknown namespace skipped: ${ns}`);
          continue;
        }
        for (const [keyPath, rawValue] of Object.entries(entries)) {
          const fullKey = `${ns}.${keyPath}`;
          if (seen.has(fullKey)) {
            warnings.push(`Duplicate key skipped: ${fullKey}`);
            continue;
          }
          seen.add(fullKey);
          const sourceText = sourceNs[keyPath];
          if (!sourceText) {
            warnings.push(`Unknown key skipped: ${fullKey}`);
            continue;
          }
          const val = String(rawValue ?? '');
          const missingVars = findMissingPlaceholders(sourceText, val);
          let effectiveStatus = targetStatus;
          if (missingVars.length > 0) {
            warnings.push(`${fullKey} flagged needs_revision (missing placeholders: ${missingVars.join(', ')})`);
            effectiveStatus = 'needs_revision';
          } else if (!val.trim()) {
            effectiveStatus = 'missing';
          }
          const isApproval = effectiveStatus === 'approved' || effectiveStatus === 'published';
          const res = updateStmt.run(
            val,
            effectiveStatus,
            now,
            actor,
            isApproval ? now : null,
            isApproval ? actor : null,
            languageCode,
            ns,
            keyPath
          );
          if (Number(res.changes) > 0) updatedCount += 1;
        }
      }
    });

    const version = this.insertVersionSnapshot(
      languageCode,
      actor,
      `Imported ${updatedCount} translation entries (${targetStatus})`
    );
    return { updatedCount, warnings, version };
  }

  exportJsonBundle(languageCode: string): {
    languageCode: string;
    exportedAt: string;
    entriesCount: number;
    bundle: Record<string, Record<string, string>>;
  } {
    const rows = this.db
      .prepare('SELECT namespace, key_path, translated_text FROM translations WHERE language_code = ? ORDER BY namespace ASC, key_path ASC')
      .all(languageCode) as Array<{ namespace: string; key_path: string; translated_text: string }>;
    const bundle: Record<string, Record<string, string>> = {};
    for (const r of rows) {
      if (!bundle[r.namespace]) bundle[r.namespace] = {};
      bundle[r.namespace][r.key_path] = r.translated_text;
    }
    return {
      languageCode,
      exportedAt: new Date().toISOString(),
      entriesCount: rows.length,
      bundle,
    };
  }

  listVersions(languageCode: string, limit = 20): TranslationVersionSnapshot[] {
    const rows = this.db
      .prepare(
        'SELECT version_id, language_code, revision, created_at, created_by, summary FROM translation_versions WHERE language_code = ? ORDER BY revision DESC LIMIT ?'
      )
      .all(languageCode, limit) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      versionId: String(r.version_id),
      languageCode: String(r.language_code),
      revision: Number(r.revision),
      createdAt: String(r.created_at),
      createdBy: String(r.created_by),
      summary: String(r.summary),
    }));
  }

  rollbackToVersion(
    languageCode: string,
    versionId: string,
    actor: string
  ): { ok: boolean; updatedCount: number; version?: TranslationVersionSnapshot } {
    const row = this.db
      .prepare('SELECT revision, snapshot_json FROM translation_versions WHERE version_id = ? AND language_code = ?')
      .get(versionId, languageCode) as { revision: number; snapshot_json: string } | undefined;
    if (!row) return { ok: false, updatedCount: 0 };
    const snapshot = JSON.parse(row.snapshot_json) as Record<string, Record<string, string>>;
    const res = this.importJsonBundle(languageCode, snapshot, actor, 'published');
    return {
      ok: true,
      updatedCount: res.updatedCount,
      version: this.insertVersionSnapshot(languageCode, actor, `Rolled back ${languageCode} to v${row.revision}`, snapshot),
    };
  }
}
