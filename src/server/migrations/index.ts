import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { backup, DatabaseSync } from 'node:sqlite';

export interface MigrationDefinition {
  version: number;
  name: string;
  destructive?: boolean;
  up: (db: DatabaseSync) => void;
}

export interface MigrationRecord {
  version: number;
  name: string;
  applied_at: string;
  checksum: string;
}

const txDepth = new WeakMap<DatabaseSync, number>();

export function withTransaction<T>(db: DatabaseSync, fn: () => T): T {
  const depth = txDepth.get(db) || 0;
  if (depth === 0) {
    txDepth.set(db, 1);
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      db.exec('COMMIT');
      return result;
    } catch (err) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // ignore rollback failure if connection already aborted
      }
      throw err;
    } finally {
      txDepth.set(db, 0);
    }
  }

  const sp = `sp_tx_${depth}`;
  txDepth.set(db, depth + 1);
  db.exec(`SAVEPOINT ${sp}`);
  try {
    const result = fn();
    db.exec(`RELEASE SAVEPOINT ${sp}`);
    return result;
  } catch (err) {
    try {
      db.exec(`ROLLBACK TO SAVEPOINT ${sp}`);
      db.exec(`RELEASE SAVEPOINT ${sp}`);
    } catch {
      // ignore savepoint rollback error if aborted
    }
    throw err;
  } finally {
    txDepth.set(db, depth);
  }
}

export function verifyDatabaseIntegrity(db: DatabaseSync): { ok: boolean; details: string } {
  const rows = db.prepare('PRAGMA integrity_check').all() as Array<{ integrity_check?: string }>;
  const details = rows.map((r) => r.integrity_check || '').join('; ') || 'unknown';
  return {
    ok: rows.length === 1 && rows[0]?.integrity_check === 'ok',
    details,
  };
}

export async function createDatabaseBackup(
  db: DatabaseSync,
  dbPath: string,
  destinationPath?: string
): Promise<string | null> {
  if (dbPath === ':memory:') return null;
  const resolvedSrc = path.resolve(dbPath);
  const backupDir = path.join(path.dirname(resolvedSrc), 'backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }
  const dest =
    destinationPath ||
    path.join(backupDir, `observatory-${new Date().toISOString().replace(/[:.]/g, '-')}.sqlite`);
  await backup(db, dest);
  return dest;
}

const MIGRATIONS: MigrationDefinition[] = [
  {
    version: 1,
    name: '001_initial_normalized_schema',
    up: (db) => {
      db.exec(`
        -- System metadata
        CREATE TABLE IF NOT EXISTS app_meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );

        -- Identity & RBAC
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          password_hash TEXT,
          primary_role TEXT NOT NULL,
          plan_id TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'active',
          preferred_language TEXT NOT NULL DEFAULT 'English',
          explanation_level TEXT NOT NULL DEFAULT 'standard',
          analytical_mode INTEGER NOT NULL DEFAULT 0,
          monthly_reports_used INTEGER NOT NULL DEFAULT 0,
          monthly_ai_tokens_used INTEGER NOT NULL DEFAULT 0,
          credits_remaining INTEGER NOT NULL DEFAULT 50,
          created_at TEXT NOT NULL,
          last_active_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS roles (
          id TEXT PRIMARY KEY,
          label TEXT NOT NULL,
          is_system INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS permissions (
          key TEXT PRIMARY KEY,
          description TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS role_permissions (
          role_id TEXT NOT NULL,
          permission_key TEXT NOT NULL,
          PRIMARY KEY (role_id, permission_key),
          FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
          FOREIGN KEY (permission_key) REFERENCES permissions(key) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS user_roles (
          user_id TEXT NOT NULL,
          role_id TEXT NOT NULL,
          assigned_at TEXT NOT NULL,
          PRIMARY KEY (user_id, role_id),
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS sessions (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          token_hash TEXT NOT NULL UNIQUE,
          csrf_token TEXT NOT NULL,
          created_at TEXT NOT NULL,
          expires_at TEXT NOT NULL,
          revoked_at TEXT,
          user_agent TEXT,
          ip_address TEXT,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        -- Centralized Configuration & Immutable Revision History
        CREATE TABLE IF NOT EXISTS config_entries (
          domain TEXT PRIMARY KEY,
          value_json TEXT NOT NULL,
          version INTEGER NOT NULL DEFAULT 1,
          updated_at TEXT NOT NULL,
          updated_by TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS config_versions (
          version_id TEXT PRIMARY KEY,
          revision INTEGER NOT NULL,
          domain TEXT NOT NULL,
          created_at TEXT NOT NULL,
          admin_id TEXT NOT NULL,
          summary TEXT NOT NULL,
          snapshot_json TEXT NOT NULL,
          validation_ok INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS config_version_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          version_id TEXT NOT NULL,
          domain TEXT NOT NULL,
          item_json TEXT NOT NULL,
          FOREIGN KEY (version_id) REFERENCES config_versions(version_id) ON DELETE CASCADE
        );

        -- Governance Audit Trail
        CREATE TABLE IF NOT EXISTS audit_logs (
          id TEXT PRIMARY KEY,
          timestamp TEXT NOT NULL,
          actor TEXT NOT NULL,
          actor_role TEXT,
          action TEXT NOT NULL,
          target TEXT NOT NULL,
          detail TEXT NOT NULL
        );

        -- Versioned Model Pricing & AI Telemetry
        CREATE TABLE IF NOT EXISTS model_pricing_versions (
          id TEXT PRIMARY KEY,
          version TEXT NOT NULL,
          provider TEXT NOT NULL,
          model TEXT NOT NULL,
          input_per_1m_usd REAL NOT NULL,
          output_per_1m_usd REAL NOT NULL,
          active INTEGER NOT NULL DEFAULT 1,
          effective_from TEXT NOT NULL,
          updated_by TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS ai_usage_events (
          id TEXT PRIMARY KEY,
          timestamp TEXT NOT NULL,
          user_id TEXT,
          operation TEXT NOT NULL,
          module TEXT NOT NULL,
          provider TEXT NOT NULL,
          model TEXT NOT NULL,
          prompt_version_id TEXT NOT NULL,
          correlation_id TEXT NOT NULL,
          input_tokens INTEGER,
          output_tokens INTEGER,
          total_tokens INTEGER,
          token_usage_available INTEGER NOT NULL DEFAULT 0,
          pricing_version TEXT,
          estimated_cost_usd REAL,
          latency_ms INTEGER NOT NULL,
          status TEXT NOT NULL,
          error_category TEXT,
          error_message TEXT
        );

        -- User Workspace (Owned per user)
        CREATE TABLE IF NOT EXISTS birth_profiles (
          id TEXT PRIMARY KEY,
          owner_user_id TEXT NOT NULL,
          profile_type TEXT NOT NULL DEFAULT 'personal',
          name TEXT NOT NULL,
          data_json TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS bookmarks (
          owner_user_id TEXT NOT NULL,
          citation_id TEXT NOT NULL,
          created_at TEXT NOT NULL,
          PRIMARY KEY (owner_user_id, citation_id)
        );

        CREATE TABLE IF NOT EXISTS reports (
          id TEXT PRIMARY KEY,
          owner_user_id TEXT NOT NULL,
          profile_id TEXT,
          title TEXT NOT NULL,
          type TEXT NOT NULL,
          created_at TEXT NOT NULL,
          data_json TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS habit_logs (
          id TEXT PRIMARY KEY,
          owner_user_id TEXT NOT NULL,
          date TEXT NOT NULL,
          cue TEXT NOT NULL,
          routine TEXT NOT NULL,
          completed INTEGER NOT NULL DEFAULT 1,
          reflection TEXT NOT NULL DEFAULT ''
        );

        CREATE TABLE IF NOT EXISTS consent_settings (
          owner_user_id TEXT PRIMARY KEY,
          data_json TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS support_tickets (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          user_email TEXT NOT NULL,
          subject TEXT NOT NULL,
          message TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'open',
          admin_reply TEXT,
          created_at TEXT NOT NULL
        );

        -- Knowledge Corpus & Ingestion Governance
        CREATE TABLE IF NOT EXISTS knowledge_collections (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          domain TEXT NOT NULL,
          description TEXT NOT NULL,
          default_rights TEXT NOT NULL,
          enabled INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS knowledge_volumes (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          author TEXT NOT NULL,
          domain TEXT NOT NULL,
          collection_id TEXT,
          rights_scope TEXT NOT NULL,
          status TEXT NOT NULL,
          sha256 TEXT NOT NULL,
          ocr_confidence REAL NOT NULL,
          created_at TEXT NOT NULL,
          data_json TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS citation_passages (
          citation_id TEXT PRIMARY KEY,
          book_id TEXT NOT NULL,
          domain TEXT NOT NULL,
          rights_scope TEXT NOT NULL,
          ocr_confidence REAL NOT NULL,
          data_json TEXT NOT NULL,
          FOREIGN KEY (book_id) REFERENCES knowledge_volumes(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS ingestion_records (
          id TEXT PRIMARY KEY,
          book_id TEXT,
          title TEXT NOT NULL,
          domain TEXT NOT NULL,
          file_format TEXT NOT NULL,
          sha256 TEXT,
          status TEXT NOT NULL,
          error TEXT,
          attempts INTEGER NOT NULL DEFAULT 1,
          actor TEXT,
          created_at TEXT NOT NULL,
          raw_content TEXT NOT NULL DEFAULT ''
        );
      `);
    },
  },
  {
    version: 2,
    name: '002_operational_indexes',
    up: (db) => {
      db.exec(`
        CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash);
        CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
        CREATE INDEX IF NOT EXISTS idx_telemetry_filters ON ai_usage_events(timestamp, model, provider, status, user_id);
        CREATE INDEX IF NOT EXISTS idx_config_versions_rev ON config_versions(revision DESC);
        CREATE INDEX IF NOT EXISTS idx_profiles_owner ON birth_profiles(owner_user_id);
        CREATE INDEX IF NOT EXISTS idx_reports_owner ON reports(owner_user_id);
        CREATE INDEX IF NOT EXISTS idx_habits_owner ON habit_logs(owner_user_id);
        CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp DESC);
      `);
    },
  },
  {
    version: 3,
    name: '003_multilingual_i18n',
    up: (db) => {
      db.exec(`
        ALTER TABLE users ADD COLUMN language_preferences_json TEXT;

        CREATE TABLE IF NOT EXISTS user_language_preferences (
          user_id TEXT PRIMARY KEY,
          prefs_json TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS translations (
          id TEXT PRIMARY KEY,
          language_code TEXT NOT NULL,
          namespace TEXT NOT NULL,
          key_path TEXT NOT NULL,
          source_text TEXT NOT NULL,
          translated_text TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'missing',
          version INTEGER NOT NULL DEFAULT 1,
          updated_at TEXT NOT NULL,
          updated_by TEXT NOT NULL,
          approved_at TEXT,
          approved_by TEXT,
          notes TEXT,
          UNIQUE(language_code, namespace, key_path)
        );

        CREATE TABLE IF NOT EXISTS translation_versions (
          version_id TEXT PRIMARY KEY,
          language_code TEXT NOT NULL,
          revision INTEGER NOT NULL,
          created_at TEXT NOT NULL,
          created_by TEXT NOT NULL,
          summary TEXT NOT NULL,
          snapshot_json TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_translations_lang_ns ON translations(language_code, namespace);
        CREATE INDEX IF NOT EXISTS idx_translations_status ON translations(language_code, status);
        CREATE INDEX IF NOT EXISTS idx_translation_versions_lang_rev ON translation_versions(language_code, revision DESC);
      `);
    },
  },
];

export function openSqliteConnection(dbPath: string): DatabaseSync {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(path.resolve(dbPath));
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }
  db.exec('PRAGMA busy_timeout = 5000;');
  return db;
}

export function runMigrationsSync(
  db: DatabaseSync,
  migrations: MigrationDefinition[] = MIGRATIONS
): { appliedVersions: number[]; integrityOk: boolean } {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL,
      checksum TEXT NOT NULL
    );
  `);

  const sorted = [...migrations].sort((a, b) => a.version - b.version);
  const existingRows = db
    .prepare('SELECT version, name, applied_at, checksum FROM schema_migrations ORDER BY version ASC')
    .all() as unknown as MigrationRecord[];

  const appliedMap = new Map<number, MigrationRecord>();
  for (const row of existingRows) {
    appliedMap.set(row.version, row);
  }

  const appliedVersions: number[] = [];

  for (const mig of sorted) {
    const checksum = crypto.createHash('sha256').update(`${mig.version}:${mig.name}:${mig.up.toString()}`).digest('hex').slice(0, 16);
    const prev = appliedMap.get(mig.version);
    if (prev) {
      if (prev.name !== mig.name) {
        throw new Error(`Migration version conflict for v${mig.version}: expected "${prev.name}", got "${mig.name}".`);
      }
      continue;
    }

    withTransaction(db, () => {
      mig.up(db);
      db.prepare('INSERT INTO schema_migrations (version, name, applied_at, checksum) VALUES (?, ?, ?, ?)').run(
        mig.version,
        mig.name,
        new Date().toISOString(),
        checksum
      );
    });
    appliedVersions.push(mig.version);
  }

  const integrity = verifyDatabaseIntegrity(db);
  if (!integrity.ok) {
    throw new Error(`SQLite integrity check failed: ${integrity.details}`);
  }

  return { appliedVersions, integrityOk: integrity.ok };
}

export async function runMigrations(
  db: DatabaseSync,
  dbPath: string,
  migrations: MigrationDefinition[] = MIGRATIONS
): Promise<{ appliedVersions: number[]; integrityOk: boolean }> {
  const sorted = [...migrations].sort((a, b) => a.version - b.version);
  for (const mig of sorted) {
    if (mig.destructive && dbPath !== ':memory:') {
      await createDatabaseBackup(db, dbPath);
      break;
    }
  }
  return runMigrationsSync(db, migrations);
}

export function getAppliedMigrations(db: DatabaseSync): MigrationRecord[] {
  return db
    .prepare('SELECT version, name, applied_at, checksum FROM schema_migrations ORDER BY version ASC')
    .all() as unknown as MigrationRecord[];
}
