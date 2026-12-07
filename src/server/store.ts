import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import type {
  AdminAuditEntry,
  AdminRole,
  BirthProfileInput,
  ConfigDomainKey,
  ConfigVersionSnapshot,
  FailedIngestionJob,
  HabitLogEntry,
  KnowledgeBook,
  KnowledgeCollection,
  KnowledgePassage,
  PlanTierId,
  PlatformConfig,
  SavedReport,
  SupportTicket,
  TelemetryRecord,
  UserAccount,
} from '../types/cosmic.ts';
import { createDefaultPlatformConfig } from './defaultConfig.ts';
import { INITIAL_BOOKS, INITIAL_PASSAGES, KnowledgeStore } from '../engines/ragEngine.ts';
import {
  createDatabaseBackup,
  openSqliteConnection,
  runMigrationsSync,
  verifyDatabaseIntegrity,
  withTransaction,
} from './migrations/index.ts';
import {
  AuditRepository,
  ConfigRepository,
  DEFAULT_CONSENT,
  KnowledgeRepository,
  SessionRepository,
  TranslationRepository,
  UsageRepository,
  UserRepository,
  WorkspaceRepository,
  type StoredUserRecord,
} from './repositories/index.ts';

export type { StoredUserRecord };

const SEED_DEMO_PROFILES: BirthProfileInput[] = [
  {
    id: 'prof-aarav',
    ownerUserId: 'user-explorer-demo',
    profileType: 'personal',
    name: 'Aarav Sharma',
    dateOfBirth: '1992-07-14',
    timeOfBirth: '06:30',
    timeAccuracy: 'exact',
    city: 'Varanasi, India',
    latitude: 25.3176,
    longitude: 82.9739,
    timezoneOffsetHours: 5.5,
    currentLocation: 'Bengaluru, India',
    ayanamsa: 'lahiri',
    chartStyle: 'north',
    preferredLanguage: 'English',
    explanationLevel: 'standard',
    analyticalMode: false,
    occupation: 'Systems Product Lead',
    professionalBackground: '8 years in distributed cloud tooling',
    education: 'M.Tech Computer Science',
    relationshipStatus: 'Partnered',
    currentChallenges: 'Balancing leadership expansion with sustainable daily focus',
    values: ['Intellectual honesty', 'Steady craftsmanship', 'Family harmony'],
    goals: ['Launch independent R&D practice within 18 months', 'Maintain 90-min deep work morning block'],
    missionVision: 'Build calm, evidence-respecting decision tools',
    constraints: 'Limited evening availability due to family commitments',
    timeline: [
      {
        id: 'tl-1',
        era: 'past',
        dateOrPeriod: '2018 – 2023',
        title: 'Led core architecture migration',
        category: 'career',
        notes: 'Shifted from individual contributor to technical lead across two product cycles.',
        sourceType: 'user_recorded',
      },
      {
        id: 'tl-2',
        era: 'present',
        dateOrPeriod: '2026',
        title: 'Evaluating strategic transition & R&D advisory',
        category: 'business',
        notes: 'Testing independent advisory work while preserving predictable baseline rhythm.',
        sourceType: 'user_recorded',
      },
      {
        id: 'tl-3',
        era: 'future',
        dateOrPeriod: '2027 – 2030',
        title: '5-year independent studio milestone',
        category: 'milestone',
        notes: 'Sustainable multi-disciplinary research lab and balanced family schedule.',
        sourceType: 'user_goal',
      },
    ],
  },
  {
    id: 'prof-meera',
    ownerUserId: 'user-explorer-demo',
    profileType: 'professional',
    name: 'Meera Iyer',
    dateOfBirth: '1994-11-03',
    timeOfBirth: '14:15',
    timeAccuracy: 'exact',
    city: 'Chennai, India',
    latitude: 13.0827,
    longitude: 80.2707,
    timezoneOffsetHours: 5.5,
    currentLocation: 'Chennai, India',
    ayanamsa: 'lahiri',
    chartStyle: 'south',
    preferredLanguage: 'Bilingual',
    explanationLevel: 'advanced',
    analyticalMode: true,
    occupation: 'Sustainable Architect',
    education: 'B.Arch & Urban Design',
    goals: ['Combine passive solar design with classical Vastu proportion studies'],
    timeline: [
      {
        id: 'tl-m1',
        era: 'present',
        dateOrPeriod: '2026',
        title: 'Studio expansion in South India',
        category: 'business',
        notes: 'Integrating daylight modeling into residential commissions.',
        sourceType: 'user_recorded',
      },
    ],
  },
];

function resolveDbPath(explicitPath?: string): string {
  const configured =
    explicitPath ||
    process.env.OBSERVATORY_DB_PATH?.trim() ||
    process.env.DATABASE_PATH?.trim() ||
    path.resolve(process.cwd(), 'data', 'observatory.sqlite');
  if (configured === ':memory:') return configured;
  return configured.replace(/\.json$/i, '.sqlite');
}

export class PersistedAppStore {
  readonly filePath: string;
  readonly sqlite: DatabaseSync;
  readonly usersRepo: UserRepository;
  readonly sessionsRepo: SessionRepository;
  readonly configRepo: ConfigRepository;
  readonly auditRepo: AuditRepository;
  readonly usageRepo: UsageRepository;
  readonly workspaceRepo: WorkspaceRepository;
  readonly knowledgeRepo: KnowledgeRepository;
  readonly translationsRepo: TranslationRepository;
  readonly knowledgeStore: KnowledgeStore;
  private closed = false;

  constructor(filePath?: string) {
    this.filePath = resolveDbPath(filePath);
    this.sqlite = openSqliteConnection(this.filePath);
    runMigrationsSync(this.sqlite);

    this.usersRepo = new UserRepository(this.sqlite);
    this.sessionsRepo = new SessionRepository(this.sqlite);
    this.configRepo = new ConfigRepository(this.sqlite);
    this.auditRepo = new AuditRepository(this.sqlite);
    this.usageRepo = new UsageRepository(this.sqlite);
    this.workspaceRepo = new WorkspaceRepository(this.sqlite);
    this.knowledgeRepo = new KnowledgeRepository(this.sqlite);
    this.translationsRepo = new TranslationRepository(this.sqlite);

    this.seedInitialStateIdempotently();

    this.knowledgeStore = new KnowledgeStore();
    this.syncKnowledgeStoreFromDb();
  }

  private seedInitialStateIdempotently() {
    const defaultConfig = createDefaultPlatformConfig();
    this.configRepo.seedBaselineIfEmpty(defaultConfig);
    this.usersRepo.syncRolesAndPermissions(this.configRepo.getFullConfig().rolePermissions);
    this.usageRepo.seedPricingIfEmpty();
    this.knowledgeRepo.seedCollectionsIfEmpty();
    this.translationsRepo.seedBaselineIfEmpty();

    // Seed initial books & passages only when empty
    if (this.knowledgeRepo.listBooks().length === 0) {
      this.knowledgeRepo.syncVolumesAndPassages(
        structuredClone(INITIAL_BOOKS),
        structuredClone(INITIAL_PASSAGES)
      );
    }

    // Seed non-privileged demo explorer account & showcase workspace only once on virgin database
    if (this.usersRepo.listAll().length === 0) {
      withTransaction(this.sqlite, () => {
        this.usersRepo.createUser({
          id: 'user-explorer-demo',
          email: 'explorer@observatory.local',
          name: 'Seeker Explorer',
          role: 'member',
          planId: 'scholar',
          explanationLevel: 'standard',
          analyticalMode: false,
          monthlyReportsUsed: 1,
          monthlyAiTokensUsed: 0,
          creditsRemaining: 100,
          createdAt: '2026-12-01T08:00:00Z',
          lastActiveAt: '2026-12-06T12:00:00Z',
        });

        for (const prof of SEED_DEMO_PROFILES) {
          this.workspaceRepo.upsertProfile('user-explorer-demo', prof);
        }

        for (const cid of ['BPHS-46-02', 'MAYA-07-04', 'PSY-GOLL-1999']) {
          this.sqlite
            .prepare('INSERT OR IGNORE INTO bookmarks (owner_user_id, citation_id, created_at) VALUES (?, ?, ?)')
            .run('user-explorer-demo', cid, '2026-12-06T09:00:00Z');
        }

        this.workspaceRepo.updateConsent('user-explorer-demo', DEFAULT_CONSENT);

        this.workspaceRepo.saveReport('user-explorer-demo', {
          id: 'rep-seed-1',
          ownerUserId: 'user-explorer-demo',
          profileId: 'prof-aarav',
          title: 'Aarav Sharma — Multi-System Career & Focus Synthesis',
          type: 'Combined Analysis',
          createdAt: '2026-12-05T14:20:00Z',
          summary:
            'Converges Parashari Dasha discipline, Life Path 6 stewardship, and Gollwitzer 90-minute focus anchoring.',
          systems: ['astrology', 'numerology', 'vastu', 'psychology'],
          citationIds: ['BPHS-46-02', 'NUM-COMP-01', 'MAYA-07-04', 'PSY-GOLL-1999'],
          methodologyVersion: defaultConfig.methodology.version,
          promptVersionId: 'prm-synth-v1',
        });

        this.workspaceRepo.addHabit('user-explorer-demo', {
          id: 'hab-1',
          ownerUserId: 'user-explorer-demo',
          date: '2026-12-06',
          cue: 'When I open my desk notebook at 08:30',
          routine: 'Define 2 verifiable deliverables for deep focus',
          completed: true,
          reflection: 'Quiet Northeast desk lighting reduced distractions noticeably.',
        });

        this.workspaceRepo.createTicket({
          id: 'tkt-seed-1',
          userId: 'user-explorer-demo',
          userEmail: 'explorer@observatory.local',
          subject: 'Question on Lahiri vs KP Ayanamsa display',
          message: 'Can I switch default Ayanamsa in Preferences and keep old reports pinned to Lahiri?',
          status: 'resolved',
          adminReply:
            'Yes — calculation methodology versions are pinned per saved report so historical charts never silently mutate.',
          createdAt: '2026-12-05T16:10:00Z',
        });

        if (this.auditRepo.list(1).length === 0) {
          this.auditRepo.append({
            id: 'aud-1',
            timestamp: '2026-12-06T09:15:00Z',
            actor: 'Chief Librarian',
            actorRole: 'knowledge_manager',
            action: 'PUBLISH_CORPUS_BATCH',
            target: '10 Core Canonical & Behavioral Volumes',
            detail: 'Verified OCR confidence >= 0.92 and attached public_domain / private_licensed rights scopes.',
          });
          this.auditRepo.append({
            id: 'aud-2',
            timestamp: '2026-12-06T11:40:00Z',
            actor: 'Evaluation Lead',
            actorRole: 'ai_manager',
            action: 'GOLDEN_SUITE_BASELINE',
            target: 'Citation Grounding & Abstention Gate',
            detail: 'Verified insufficient-evidence rejection on unsupported medical/lottery queries.',
          });
        }
      });
    }
  }

  syncKnowledgeStoreFromDb() {
    this.knowledgeStore.books = this.knowledgeRepo.listBooks();
    this.knowledgeStore.passages = this.knowledgeRepo.listPassages();
    this.knowledgeStore.auditLog = this.auditRepo.list(250);
  }

  save() {
    this.knowledgeRepo.syncVolumesAndPassages(this.knowledgeStore.books, this.knowledgeStore.passages);
    // Sync any newly added audit entries created directly inside knowledgeStore (e.g., ingestion/review)
    for (const a of this.knowledgeStore.auditLog) {
      this.auditRepo.append(a);
    }
  }

  getConfig(): PlatformConfig {
    return this.configRepo.getFullConfig();
  }

  getConfigHistory(limit = 50): ConfigVersionSnapshot[] {
    return this.configRepo.listVersions(limit);
  }

  getAdminClaimed(): boolean {
    return this.usersRepo.getAdminClaimed();
  }

  getCollections(enabledOnly = false): KnowledgeCollection[] {
    return this.knowledgeRepo.listCollections(enabledOnly);
  }

  sanitizeUser(u: StoredUserRecord): UserAccount {
    return this.usersRepo.sanitize(u);
  }

  getUserById(id: string): UserAccount | undefined {
    return this.usersRepo.findById(id);
  }

  getUserRecordById(id: string): StoredUserRecord | undefined {
    return this.usersRepo.findRecordById(id);
  }

  getUserRecordByEmail(email: string): StoredUserRecord | undefined {
    return this.usersRepo.findRecordByEmail(email);
  }

  registerUser(input: {
    email: string;
    name: string;
    password: string;
    role?: AdminRole;
    planId?: PlanTierId;
  }): StoredUserRecord {
    return this.usersRepo.createUser(input);
  }

  claimInitialAdmin(input: { email: string; name: string; password: string }): StoredUserRecord {
    const admin = this.usersRepo.claimInitialAdmin(input);
    this.appendAudit({
      actor: admin.email,
      actorRole: 'super_admin',
      action: 'CLAIM_SUPER_ADMIN',
      target: admin.email,
      detail: 'First-run Super Administrator credentials claimed and locked.',
    });
    return admin;
  }

  appendAudit(entry: Omit<AdminAuditEntry, 'id' | 'timestamp'> & { id?: string; timestamp?: string }): AdminAuditEntry {
    const created = this.auditRepo.append(entry);
    this.knowledgeStore.auditLog = this.auditRepo.list(250);
    return created;
  }

  recordTelemetry(
    rec: Omit<TelemetryRecord, 'id' | 'timestamp' | 'pricingVersion' | 'estimatedCostUsd'> & {
      pricingVersion?: string | null;
      estimatedCostUsd?: number | null;
    }
  ): TelemetryRecord {
    const computedCost =
      rec.estimatedCostUsd !== undefined || rec.pricingVersion !== undefined
        ? {
            pricingVersion: rec.pricingVersion ?? null,
            estimatedCostUsd: rec.estimatedCostUsd ?? null,
          }
        : rec.tokenUsageAvailable
          ? this.usageRepo.calculateEstimatedCost(rec.provider, rec.model, rec.inputTokens, rec.outputTokens)
          : { pricingVersion: null, estimatedCostUsd: null };

    return this.usageRepo.recordEvent({
      ...rec,
      pricingVersion: computedCost.pricingVersion,
      estimatedCostUsd: computedCost.estimatedCostUsd,
    });
  }

  updateConfig(
    mutator: (draft: PlatformConfig) => void,
    actor: string,
    actorRole: AdminRole,
    summary: string,
    domain: ConfigDomainKey | 'all' = 'all',
    expectedVersion?: number
  ): PlatformConfig {
    const updated = this.configRepo.updateConfigTransactional(mutator, actor, summary, domain, expectedVersion);
    if (domain === 'all' || domain === 'rolePermissions') {
      this.usersRepo.syncRolesAndPermissions(updated.rolePermissions);
    }
    this.appendAudit({
      actor,
      actorRole,
      action: 'CONFIG_UPDATE',
      target: `Config v${updated.configVersion} (${domain})`,
      detail: summary,
    });
    return updated;
  }

  rollbackConfig(version: number, actor: string, actorRole: AdminRole): PlatformConfig | null {
    const rolled = this.configRepo.rollbackToVersion(version, actor);
    if (!rolled) return null;
    this.usersRepo.syncRolesAndPermissions(rolled.rolePermissions);
    this.appendAudit({
      actor,
      actorRole,
      action: 'CONFIG_ROLLBACK',
      target: `Config v${rolled.configVersion} (from v${version})`,
      detail: `Rolled back configuration to snapshot v${version} as new immutable revision v${rolled.configVersion}`,
    });
    return rolled;
  }

  getConsent(userId: string) {
    return this.workspaceRepo.getConsent(userId);
  }

  getBookmarks(userId: string): string[] {
    return this.workspaceRepo.getBookmarks(userId);
  }

  listFailedJobs(): FailedIngestionJob[] {
    return this.knowledgeRepo.listFailedJobs();
  }

  verifyIntegrity(): { ok: boolean; details: string } {
    return verifyDatabaseIntegrity(this.sqlite);
  }

  async createBackup(destPath?: string): Promise<string | null> {
    return createDatabaseBackup(this.sqlite, this.filePath, destPath);
  }

  close() {
    if (!this.closed) {
      this.closed = true;
      this.sqlite.close();
    }
  }
}
