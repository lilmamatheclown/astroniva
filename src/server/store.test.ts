import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PersistedAppStore } from './store.ts';
import { getAppliedMigrations, withTransaction } from './migrations/index.ts';
import { hashSessionToken } from './repositories/index.ts';
import { extractRealUsageMetadata } from './gemini.ts';
import {
  hashPassword,
  hasPermission,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './auth.ts';

test('PersistedAppStore runs idempotent migrations, persists across restarts, supports transactions, and rolls back cleanly', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cosmic-store-'));
  const dbPath = path.join(tmpDir, 'test-db.sqlite');

  const store1 = new PersistedAppStore(dbPath);
  try {
    assert.equal(store1.getConfig().configVersion, 1);
    const applied1 = getAppliedMigrations(store1.sqlite);
    assert.ok(applied1.some((m) => m.version === 1 && m.name === '001_initial_normalized_schema'));
    assert.ok(applied1.some((m) => m.version === 2 && m.name === '002_operational_indexes'));

    const initialBooksCount = store1.knowledgeStore.books.length;
    const initialPassagesCount = store1.knowledgeStore.passages.length;
    assert.ok(initialBooksCount >= 1);
    assert.ok(initialPassagesCount >= 1);

    // Transaction rollback test: error must revert partial insert
    assert.throws(() => {
      withTransaction(store1.sqlite, () => {
        store1.sqlite
          .prepare('INSERT INTO knowledge_collections (id, name, domain, description, default_rights, enabled) VALUES (?, ?, ?, ?, ?, ?)')
          .run('col-rollback-test', 'Temp Collection', 'astrology', 'Will roll back', 'private_licensed', 1);
        throw new Error('Intentional transaction failure');
      });
    }, /Intentional transaction failure/);
    const rolledRow = store1.sqlite.prepare('SELECT id FROM knowledge_collections WHERE id = ?').get('col-rollback-test');
    assert.equal(rolledRow, undefined);

    store1.workspaceRepo.upsertProfile('user-explorer-demo', {
      id: 'prof-test',
      profileType: 'business',
      name: 'Kiran Rao',
      dateOfBirth: '1988-03-21',
      timeOfBirth: '09:15',
      timeAccuracy: 'exact',
      city: 'Mumbai, India',
      latitude: 19.076,
      longitude: 72.8777,
      timezoneOffsetHours: 5.5,
      occupation: 'Founder',
    });

    store1.updateConfig(
      (draft) => {
        draft.flags.maintenanceMode = true;
        draft.cms.heroTitle = 'Updated Hero Title';
      },
      'admin@test.local',
      'super_admin',
      'Enabled maintenance mode for test',
      'flags'
    );
    assert.equal(store1.getConfig().configVersion, 2);
  } finally {
    store1.close();
  }

  // Simulate process restart with new PersistedAppStore instance reading same SQLite file
  const store2 = new PersistedAppStore(dbPath);
  try {
    const cfg2 = store2.getConfig();
    assert.equal(cfg2.configVersion, 2);
    assert.equal(cfg2.flags.maintenanceMode, true);
    assert.equal(cfg2.cms.heroTitle, 'Updated Hero Title');
    assert.ok(store2.workspaceRepo.getProfiles('user-explorer-demo').some((p) => p.id === 'prof-test' && p.profileType === 'business'));
    assert.equal(store2.getConfigHistory(20).length, 2);

    // Rollback creates a NEW higher version (never rewrites history)
    const rolledBack = store2.rollbackConfig(1, 'admin@test.local', 'super_admin');
    assert.ok(rolledBack);
    assert.equal(rolledBack.configVersion, 3);
    assert.equal(rolledBack.flags.maintenanceMode, false);
    assert.notEqual(rolledBack.cms.heroTitle, 'Updated Hero Title');
    assert.equal(store2.getConfigHistory(20).length, 3);

    // Integrity check
    const integrity = store2.verifyIntegrity();
    assert.equal(integrity.ok, true);
  } finally {
    store2.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Auth, SHA-256 session storage, one-time admin claim, and all 8 admin RBAC roles enforce boundaries', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cosmic-auth-'));
  const dbPath = path.join(tmpDir, 'auth-db.sqlite');
  const store = new PersistedAppStore(dbPath);

  try {
    assert.equal(store.getAdminClaimed(), false);
    const admin = store.claimInitialAdmin({
      email: 'owner@observatory.org',
      name: 'Platform Owner',
      password: 'StrongPassword!99',
    });
    assert.equal(admin.role, 'super_admin');
    assert.equal(store.getAdminClaimed(), true);
    assert.ok(admin.passwordHash && verifyPassword('StrongPassword!99', admin.passwordHash));
    assert.equal(verifyPassword('WrongPassword', admin.passwordHash!), false);

    // Second claim must fail cleanly
    assert.throws(() => {
      store.claimInitialAdmin({
        email: 'attacker@observatory.org',
        name: 'Attacker',
        password: 'Password123',
      });
    }, /already been claimed/i);

    const member = store.registerUser({
      email: 'reader@observatory.org',
      name: 'Reader User',
      password: 'ReaderPass!22',
    });
    assert.equal(member.role, 'member');

    const { rawToken, session } = store.sessionsRepo.createSession({
      userId: member.id,
      ipAddress: '127.0.0.1',
      userAgent: 'test-agent',
    });
    const row = store.sqlite.prepare('SELECT token_hash FROM sessions WHERE id = ?').get(session.id) as { token_hash: string };
    assert.notEqual(row.token_hash, rawToken);
    assert.equal(row.token_hash, hashSessionToken(rawToken));

    // Legacy JWT helpers remain verifiable
    const jwt = signSessionToken({ id: member.id, role: member.role });
    const verified = verifySessionToken(jwt);
    assert.ok(verified && verified.uid === member.id && verified.role === 'member');
    assert.equal(verifySessionToken(`${jwt}tampered`), null);

    // Password change rotates hash and revokes sessions
    store.usersRepo.updatePasswordHash(member.id, hashPassword('RotatedPass!45'));
    store.sessionsRepo.revokeOtherSessions(member.id);
    assert.equal(store.sessionsRepo.validateToken(rawToken), null);

    // Verify RBAC permissions across roles including read-only auditor
    const cfg = store.getConfig();
    assert.equal(hasPermission(cfg, 'super_admin', 'roles.write'), true);
    assert.equal(hasPermission(cfg, 'member', 'admin.dashboard'), false);
    assert.equal(hasPermission(cfg, 'knowledge_manager', 'knowledge.manage'), true);
    assert.equal(hasPermission(cfg, 'knowledge_manager', 'plans.write'), false);
    assert.equal(hasPermission(cfg, 'ai_manager', 'ai.prompts.manage'), true);
    assert.equal(hasPermission(cfg, 'analyst', 'telemetry.read'), true);
    assert.equal(hasPermission(cfg, 'analyst', 'config.update'), false);
    assert.equal(hasPermission(cfg, 'auditor', 'audit.read'), true);
    assert.equal(hasPermission(cfg, 'auditor', 'audit.export'), true);
    assert.equal(hasPermission(cfg, 'auditor', 'users.write'), false);
    assert.equal(hasPermission(cfg, 'auditor', 'config.update'), false);
    assert.equal(hasPermission(cfg, 'auditor', 'config.rollback'), false);
  } finally {
    store.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('AI telemetry captures real usageMetadata, renders null/unavailable when missing, and computes cost from versioned pricing', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cosmic-tel-'));
  const dbPath = path.join(tmpDir, 'tel-db.sqlite');
  const store = new PersistedAppStore(dbPath);

  try {
    // 1. Real usageMetadata extraction
    const present = extractRealUsageMetadata(
      { usageMetadata: { promptTokenCount: 1000, candidatesTokenCount: 500, totalTokenCount: 1500 } },
      'gemini-2.5-flash',
      250,
      'corr-1'
    );
    assert.equal(present.tokenUsageAvailable, true);
    assert.equal(present.inputTokens, 1000);
    assert.equal(present.outputTokens, 500);
    assert.equal(present.totalTokens, 1500);

    // 2. Missing usageMetadata NEVER fabricates estimates
    const absent = extractRealUsageMetadata({}, 'gemini-2.5-flash', 250, 'corr-2');
    assert.equal(absent.tokenUsageAvailable, false);
    assert.equal(absent.inputTokens, null);
    assert.equal(absent.outputTokens, null);
    assert.equal(absent.totalTokens, null);

    // 3. Pricing computation + unavailability handling
    const priced = store.recordTelemetry({
      userId: 'user-explorer-demo',
      operation: 'chat_qa',
      module: 'Ask Library',
      provider: 'google-genai',
      model: 'gemini-2.5-flash',
      promptVersionId: 'prm-qa-v1',
      correlationId: 'corr-real-1',
      inputTokens: 100000,
      outputTokens: 50000,
      totalTokens: 150000,
      tokenUsageAvailable: true,
      latencyMs: 312,
      status: 'success',
    });
    assert.ok(priced.estimatedCostUsd !== null && priced.estimatedCostUsd > 0);
    assert.ok(priced.pricingVersion);

    const unavailable = store.recordTelemetry({
      userId: 'user-explorer-demo',
      operation: 'chat_qa',
      module: 'Ask Library',
      provider: 'google-genai',
      model: 'gemini-2.5-flash',
      promptVersionId: 'prm-qa-v1',
      correlationId: 'corr-missing-1',
      inputTokens: null,
      outputTokens: null,
      totalTokens: null,
      tokenUsageAvailable: false,
      latencyMs: 225,
      status: 'failed',
      errorCategory: 'missing_api_key',
      errorMessage: 'GEMINI_API_KEY not configured',
    });
    assert.equal(unavailable.inputTokens, null);
    assert.equal(unavailable.outputTokens, null);
    assert.equal(unavailable.totalTokens, null);
    assert.equal(unavailable.estimatedCostUsd, null);
    assert.equal(unavailable.tokenUsageAvailable, false);
    assert.equal(unavailable.errorCategory, 'missing_api_key');

    const report = store.usageRepo.queryTelemetry({});
    assert.equal(report.summary.totalRequests, 2);
    assert.equal(report.summary.failedRequests, 1);
    assert.equal(report.summary.tokensAvailableCount, 1);
    assert.equal(report.summary.totalTokens, 150000);
  } finally {
    store.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
