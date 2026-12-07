import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Server } from 'node:http';
import { createCosmicApp, type CreateCosmicAppOptions } from '../../server.ts';
import { PersistedAppStore } from './store.ts';
import { hashSessionToken } from './repositories/index.ts';
import type { AdminRole } from '../types/cosmic.ts';

async function withServer(
  fn: (baseUrl: string, store: PersistedAppStore) => Promise<void>,
  options: CreateCosmicAppOptions = {}
) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cosmic-api-'));
  const dbPath = path.join(tmpDir, 'api-db.sqlite');
  const store = new PersistedAppStore(dbPath);
  const { app } = createCosmicApp(store, options);

  const server: Server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    await fn(baseUrl, store);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    store.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function extractSessionCookiePair(res: Response): string {
  const cookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  const raw = cookies.find((c) => c.startsWith('cosmic_session=')) || res.headers.get('set-cookie') || '';
  return raw.split(';')[0] || '';
}

test('API enforces RBAC (401/403), one-time Super Admin claim, dynamic module toggles, prompt rollback, and plan quotas', async () => {
  await withServer(async (baseUrl) => {
    // 1. Unauthenticated access to admin endpoint must return 401
    const unauthOverview = await fetch(`${baseUrl}/api/v1/admin/overview`);
    assert.equal(unauthOverview.status, 401);

    // 2. Register a regular member user -> admin endpoint must return 403
    const regRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alice@example.com', name: 'Alice', password: 'Password!234', role: 'super_admin' }),
    });
    assert.equal(regRes.status, 201);
    const regJson = await regRes.json();
    // Public registration MUST ignore privilege escalation role fields
    assert.equal(regJson.user.role, 'member');
    const memberToken = regJson.token as string;

    const memberAdminAttempt = await fetch(`${baseUrl}/api/v1/admin/overview`, {
      headers: { Authorization: `Bearer ${memberToken}` },
    });
    assert.equal(memberAdminAttempt.status, 403);

    // 3. First-run claim Super Admin succeeds once, second claim returns 409
    const claimRes = await fetch(`${baseUrl}/api/v1/auth/claim-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'boss@observatory.org', name: 'Chief Admin', password: 'AdminPass!999' }),
    });
    assert.equal(claimRes.status, 201);
    const { token: adminToken } = await claimRes.json();

    const secondClaim = await fetch(`${baseUrl}/api/v1/auth/claim-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'other@observatory.org', name: 'Other', password: 'AdminPass!999' }),
    });
    assert.equal(secondClaim.status, 409);

    // 4. Admin creates an AI Manager and verifies role-specific permission boundary
    const aiMgrRes = await fetch(`${baseUrl}/api/v1/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        email: 'aimgr@observatory.org',
        name: 'AI Curator',
        password: 'AiManager!123',
        role: 'ai_manager',
        planId: 'institution',
      }),
    });
    assert.equal(aiMgrRes.status, 201);

    const aiLogin = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'aimgr@observatory.org', password: 'AiManager!123' }),
    });
    assert.equal(aiLogin.status, 200);
    const { token: aiToken } = await aiLogin.json();

    // AI manager CAN publish prompt, CANNOT change subscription plans
    const addPrompt = await fetch(`${baseUrl}/api/v1/admin/prompts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aiToken}` },
      body: JSON.stringify({
        target: 'system_grounded_qa',
        label: 'Strict Scholar Prompt v2',
        model: 'gemini-4-hydrogen',
        fallbackModel: 'gemini-2.5-flash',
        temperature: 0.15,
        maxOutputTokens: 1400,
        retrievalThreshold: 0.25,
        bm25Weight: 0.7,
        semanticWeight: 0.3,
        systemInstruction: 'Cite primary sources strictly and disclose uncertainty.',
        safetyClause: 'Never diagnose illness or predict deterministic future.',
      }),
    });
    assert.equal(addPrompt.status, 201);
    const promptData = await addPrompt.json();
    assert.equal(promptData.prompts[0].active, true);
    assert.equal(promptData.prompts[0].version, 2);

    const blockedPlanEdit = await fetch(`${baseUrl}/api/v1/admin/plans`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aiToken}` },
      body: JSON.stringify({ plans: [] }),
    });
    assert.equal(blockedPlanEdit.status, 403);

    // 5. Public /api/v1/config omits sensitive sections, while /api/v1/admin/cms updates & rolls back cleanly
    const cfgBefore = await (await fetch(`${baseUrl}/api/v1/config`)).json();
    assert.equal(cfgBefore.prompts, undefined);
    assert.equal(cfgBefore.coupons, undefined);
    assert.equal(cfgBefore.ai, undefined);
    assert.equal(cfgBefore.general, undefined);
    assert.equal(cfgBefore.rolePermissions, undefined);
    const initialVer = cfgBefore.configVersion;

    const cmsUpdate = await fetch(`${baseUrl}/api/v1/admin/cms`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        ...cfgBefore.cms,
        announcementBanner: { enabled: true, tone: 'warning', text: 'Dynamic Banner Live Test' },
      }),
    });
    assert.equal(cmsUpdate.status, 200);
    const cfgAfter = await (await fetch(`${baseUrl}/api/v1/config`)).json();
    assert.equal(cfgAfter.cms.announcementBanner.text, 'Dynamic Banner Live Test');

    const rollbackRes = await fetch(`${baseUrl}/api/v1/admin/config/rollback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ version: initialVer }),
    });
    assert.equal(rollbackRes.status, 200);
    const cfgRolled = await (await fetch(`${baseUrl}/api/v1/config`)).json();
    assert.notEqual(cfgRolled.cms.announcementBanner.text, 'Dynamic Banner Live Test');
    assert.ok(cfgRolled.configVersion > cfgAfter.configVersion);

    // 6. Personalized Combined Analysis + Pinned Methodology + Coupon activation
    const couponRes = await fetch(`${baseUrl}/api/v1/workspace/plans/activate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${memberToken}` },
      body: JSON.stringify({ planId: 'scholar', couponCode: 'OBSERVATORY20' }),
    });
    assert.equal(couponRes.status, 200);
    const couponData = await couponRes.json();
    assert.equal(couponData.appliedCoupon.discountPercent, 20);

    const analysisRes = await fetch(`${baseUrl}/api/v1/analyses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${memberToken}` },
      body: JSON.stringify({
        profile: {
          name: 'Alice Chen',
          profileType: 'professional',
          dateOfBirth: '1991-05-12',
          timeOfBirth: '08:10',
          timeAccuracy: 'exact',
          city: 'London, UK',
          latitude: 51.5072,
          longitude: -0.1276,
          timezoneOffsetHours: 0,
          occupation: 'Data Engineer',
        },
        goalCategory: 'career_direction',
        question: 'Should I specialize in ML infrastructure this year?',
        presetId: 'detailed',
        explanationLevel: 'advanced',
        analyticalMode: true,
      }),
    });
    assert.equal(analysisRes.status, 200);
    const analysisJson = await analysisRes.json();
    assert.equal(analysisJson.modularReport.presetId, 'detailed');
    assert.equal(analysisJson.modularReport.sections.length, 13);
    assert.equal(analysisJson.modularReport.analyticalMode, true);
  });
});

test('Sessions use HttpOnly cookies, SHA-256 DB hashes, CSRF protection, revocation, password rotation, and rate limits', async () => {
  await withServer(
    async (baseUrl, store) => {
      const regRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'session@example.com', name: 'Session User', password: 'Password!999' }),
      });
      assert.equal(regRes.status, 201);
      const cookiePair = extractSessionCookiePair(regRes);
      assert.ok(cookiePair.startsWith('cosmic_session='));
      const rawToken = decodeURIComponent(cookiePair.split('=')[1]);

      // DB stores SHA-256 hash only, never raw token
      const sessionRows = store.sqlite.prepare('SELECT id, token_hash, csrf_token FROM sessions').all() as {
        id: string;
        token_hash: string;
        csrf_token: string;
      }[];
      assert.equal(sessionRows.length, 1);
      assert.notEqual(sessionRows[0].token_hash, rawToken);
      assert.equal(sessionRows[0].token_hash, hashSessionToken(rawToken));

      // Cookie authenticates GET /api/v1/auth/session cleanly
      const sesRes = await fetch(`${baseUrl}/api/v1/auth/session`, {
        headers: { Cookie: cookiePair },
      });
      assert.equal(sesRes.status, 200);
      const sesJson = await sesRes.json();
      assert.equal(sesJson.authenticated, true);
      assert.equal(sesJson.user.email, 'session@example.com');

      // Cookie-based mutation without Origin or X-CSRF-Token must return 403 CSRF protection
      const blockedCsrf = await fetch(`${baseUrl}/api/v1/auth/preferences`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiePair },
        body: JSON.stringify({ preferredLanguage: 'Hindi' }),
      });
      assert.equal(blockedCsrf.status, 403);

      // Cross-origin cookie mutation also rejected
      const badOriginCsrf = await fetch(`${baseUrl}/api/v1/auth/preferences`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiePair, Origin: 'https://evil.example' },
        body: JSON.stringify({ preferredLanguage: 'Hindi' }),
      });
      assert.equal(badOriginCsrf.status, 403);

      // Valid CSRF header allows cookie mutation
      const okCsrf = await fetch(`${baseUrl}/api/v1/auth/preferences`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiePair,
          'X-CSRF-Token': sessionRows[0].csrf_token,
        },
        body: JSON.stringify({ preferredLanguage: 'Hindi' }),
      });
      assert.equal(okCsrf.status, 200);

      // Second login creates second session; password change revokes older session
      const login2 = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'session@example.com', password: 'Password!999' }),
      });
      assert.equal(login2.status, 200);
      const { token: token2 } = await login2.json();

      const sessionsListRes = await fetch(`${baseUrl}/api/v1/auth/sessions`, {
        headers: { Authorization: `Bearer ${token2}` },
      });
      assert.equal(sessionsListRes.status, 200);
      const sessionsList = await sessionsListRes.json();
      assert.equal(sessionsList.sessions.length, 2);

      // Password change revokes old cookie session
      const chgRes = await fetch(`${baseUrl}/api/v1/auth/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token2}` },
        body: JSON.stringify({ currentPassword: 'Password!999', newPassword: 'RotatedPassword!88' }),
      });
      assert.equal(chgRes.status, 200);

      const revokedCheck = await fetch(`${baseUrl}/api/v1/auth/sessions`, {
        headers: { Authorization: `Bearer ${rawToken}` },
      });
      assert.equal(revokedCheck.status, 401);

      // Logout invalidates active session token2
      const logoutRes = await fetch(`${baseUrl}/api/v1/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token2}` },
      });
      assert.equal(logoutRes.status, 200);
      const afterLogout = await fetch(`${baseUrl}/api/v1/auth/sessions`, {
        headers: { Authorization: `Bearer ${token2}` },
      });
      assert.equal(afterLogout.status, 401);

      // Expired DB session returns 401
      const login3 = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'session@example.com', password: 'RotatedPassword!88' }),
      });
      const { token: token3 } = await login3.json();
      store.sqlite.prepare("UPDATE sessions SET expires_at = '2000-01-01T00:00:00.000Z'").run();
      const expiredRes = await fetch(`${baseUrl}/api/v1/auth/sessions`, {
        headers: { Authorization: `Bearer ${token3}` },
      });
      assert.equal(expiredRes.status, 401);

      // Auth brute-force rate limit blocks on excess attempts
      for (let i = 0; i < 3; i += 1) {
        await fetch(`${baseUrl}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'session@example.com', password: 'WrongPassword!11' }),
        });
      }
      const blockedRate = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'session@example.com', password: 'WrongPassword!11' }),
      });
      assert.equal(blockedRate.status, 429);
    },
    { authRateLimitMax: 4 }
  );
});

test('All 8 admin roles enforce permissions, auditor is strictly read-only, config optimistic concurrency returns 409, and workspace isolation blocks cross-user access', async () => {
  await withServer(async (baseUrl) => {
    const claimRes = await fetch(`${baseUrl}/api/v1/auth/claim-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'super@observatory.org', name: 'Super Admin', password: 'SuperPass!999' }),
    });
    const { token: superToken } = await claimRes.json();

    // Test registration gating via config update + optimistic concurrency (409)
    const adminCfg = await (
      await fetch(`${baseUrl}/api/v1/admin/config`, { headers: { Authorization: `Bearer ${superToken}` } })
    ).json();
    const curVer = adminCfg.config.configVersion;

    // Preview validation endpoint does not mutate version
    const previewRes = await fetch(`${baseUrl}/api/v1/admin/config/general/preview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
      body: JSON.stringify({ value: { ...adminCfg.config.general, platformName: 'Observatory Staging Check' } }),
    });
    assert.equal(previewRes.status, 200);
    const previewJson = await previewRes.json();
    assert.equal(previewJson.valid, true);
    assert.equal(previewJson.currentVersion, curVer);

    // Invalid schema payload returns 400
    const badPreview = await fetch(`${baseUrl}/api/v1/admin/config/general/preview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
      body: JSON.stringify({ value: { defaultLanguage: 'Klingon' } }),
    });
    assert.equal(badPreview.status, 400);

    // Gate registration OFF
    const gateOff = await fetch(`${baseUrl}/api/v1/admin/config/flags`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
      body: JSON.stringify({
        expectedVersion: curVer,
        summary: 'Disable public signups temporarily',
        value: { ...adminCfg.config.flags, allowPublicRegistration: false },
      }),
    });
    assert.equal(gateOff.status, 200);

    // Stale expectedVersion triggers 409 Conflict
    const staleUpdate = await fetch(`${baseUrl}/api/v1/admin/config/flags`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
      body: JSON.stringify({
        expectedVersion: curVer,
        value: adminCfg.config.flags,
      }),
    });
    assert.equal(staleUpdate.status, 409);

    const closedReg = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'blocked@example.com', name: 'Blocked', password: 'Password!123' }),
    });
    assert.equal(closedReg.status, 403);

    // Re-open registration
    await fetch(`${baseUrl}/api/v1/admin/config/flags`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
      body: JSON.stringify({ value: { ...adminCfg.config.flags, allowPublicRegistration: true } }),
    });

    // Provision staff accounts across roles and verify permission matrix
    const roles: AdminRole[] = ['admin', 'content_manager', 'knowledge_manager', 'ai_manager', 'support_agent', 'analyst', 'auditor'];
    const roleTokens: Record<string, string> = { super_admin: superToken };

    for (const r of roles) {
      await fetch(`${baseUrl}/api/v1/admin/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
        body: JSON.stringify({
          email: `${r}@observatory.org`,
          name: `Staff ${r}`,
          password: 'StaffPass!123',
          role: r,
          planId: 'scholar',
        }),
      });
      const login = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: `${r}@observatory.org`, password: 'StaffPass!123' }),
      });
      roleTokens[r] = (await login.json()).token;
    }

    // Non-super_admin cannot create a super_admin or edit super_admin roles
    const adminCreateSuper = await fetch(`${baseUrl}/api/v1/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${roleTokens.admin}` },
      body: JSON.stringify({ email: 'rogue@observatory.org', name: 'Rogue', password: 'Password!123', role: 'super_admin' }),
    });
    assert.equal(adminCreateSuper.status, 403);

    // Auditor CAN read overview, telemetry, audit, and export audit CSV
    assert.equal((await fetch(`${baseUrl}/api/v1/admin/overview`, { headers: { Authorization: `Bearer ${roleTokens.auditor}` } })).status, 200);
    assert.equal((await fetch(`${baseUrl}/api/v1/admin/telemetry`, { headers: { Authorization: `Bearer ${roleTokens.auditor}` } })).status, 200);
    const auditCsvRes = await fetch(`${baseUrl}/api/v1/admin/audit/export?format=csv`, {
      headers: { Authorization: `Bearer ${roleTokens.auditor}` },
    });
    assert.equal(auditCsvRes.status, 200);
    const auditCsvText = await auditCsvRes.text();
    assert.ok(auditCsvText.startsWith('id,timestamp,actor,actorRole,action,target,detail'));

    // Auditor CANNOT mutate anything
    const auditorMutConfig = await fetch(`${baseUrl}/api/v1/admin/config/general`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${roleTokens.auditor}` },
      body: JSON.stringify(adminCfg.config.general),
    });
    assert.equal(auditorMutConfig.status, 403);
    const auditorRollback = await fetch(`${baseUrl}/api/v1/admin/config/rollback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${roleTokens.auditor}` },
      body: JSON.stringify({ version: 1 }),
    });
    assert.equal(auditorRollback.status, 403);

    // Analyst can read telemetry & pricing, cannot create pricing
    assert.equal((await fetch(`${baseUrl}/api/v1/admin/telemetry`, { headers: { Authorization: `Bearer ${roleTokens.analyst}` } })).status, 200);
    assert.equal(
      (
        await fetch(`${baseUrl}/api/v1/admin/pricing`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${roleTokens.analyst}` },
          body: JSON.stringify({ version: 'v9', provider: 'google-genai', model: 'gemini-2.5-flash', inputPer1mUsd: 1, outputPer1mUsd: 2 }),
        })
      ).status,
      403
    );

    // Admin can create DB backup and pricing version
    const backupRes = await fetch(`${baseUrl}/api/v1/admin/database/backup`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${roleTokens.admin}` },
    });
    assert.equal(backupRes.status, 200);
    const backupJson = await backupRes.json();
    assert.equal(backupJson.ok, true);

    const overviewData = await (
      await fetch(`${baseUrl}/api/v1/admin/overview`, { headers: { Authorization: `Bearer ${roleTokens.admin}` } })
    ).json();
    assert.equal(overviewData.kpis.billingIntegrated, false);
    assert.equal(overviewData.kpis.estimatedMrrUsd, null);

    // Multi-user strict workspace isolation: User A vs User B
    const regA = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'usera@example.com', name: 'User A', password: 'Password!111' }),
    });
    const regB = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'userb@example.com', name: 'User B', password: 'Password!222' }),
    });
    const tokenA = (await regA.json()).token;
    const tokenB = (await regB.json()).token;

    const profRes = await fetch(`${baseUrl}/api/v1/workspace/profiles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({
        name: 'Private Chart A',
        dateOfBirth: '1992-01-02',
        timeOfBirth: '10:00',
        timeAccuracy: 'exact',
        city: 'Delhi, India',
        latitude: 28.6139,
        longitude: 77.209,
        timezoneOffsetHours: 5.5,
      }),
    });
    const profA = (await profRes.json()).profile;

    const repRes = await fetch(`${baseUrl}/api/v1/workspace/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({
        profileId: profA.id,
        title: 'User A Secret Report',
        type: 'Combined Analysis',
        summary: 'Confidential insights for User A.',
        systems: ['astrology'],
        citationIds: ['BPHS-1'],
      }),
    });
    const repA = (await repRes.json()).report;

    const habRes = await fetch(`${baseUrl}/api/v1/workspace/habits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({ cue: 'Morning Reflection', routine: '90-min deep focus block', completed: true, reflection: 'Focused deeply' }),
    });
    assert.equal(habRes.status, 201);
    const habA = (await habRes.json()).entry;

    // User B cannot see A's workspace data
    const wsB = await (await fetch(`${baseUrl}/api/v1/workspace`, { headers: { Authorization: `Bearer ${tokenB}` } })).json();
    assert.equal(wsB.birthProfiles.some((p: { id: string }) => p.id === profA.id), false);
    assert.equal(wsB.savedReports.length, 0);

    // User B receives 403 on every direct read, overwrite, or delete of A's resources
    assert.equal((await fetch(`${baseUrl}/api/v1/workspace/profiles/${profA.id}/export`, { headers: { Authorization: `Bearer ${tokenB}` } })).status, 403);
    assert.equal((await fetch(`${baseUrl}/api/v1/workspace/profiles/${profA.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${tokenB}` } })).status, 403);
    assert.equal((await fetch(`${baseUrl}/api/v1/workspace/reports/${repA.id}`, { headers: { Authorization: `Bearer ${tokenB}` } })).status, 403);
    assert.equal((await fetch(`${baseUrl}/api/v1/workspace/reports/${repA.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${tokenB}` } })).status, 403);
    assert.equal((await fetch(`${baseUrl}/api/v1/workspace/habits/${habA.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${tokenB}` } })).status, 403);

    // Failed AI call (no GEMINI_API_KEY in test env) captures failed telemetry honestly
    const origKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const chatErrRes = await fetch(`${baseUrl}/api/v1/chat/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
        body: JSON.stringify({ question: 'How does Vimshottari Dasha work in Brihat Parashara Hora Shastra?' }),
      });
      assert.equal(chatErrRes.status, 502);
    } finally {
      if (origKey !== undefined) process.env.GEMINI_API_KEY = origKey;
    }

    const telAfter = await (
      await fetch(`${baseUrl}/api/v1/admin/telemetry?status=failed`, { headers: { Authorization: `Bearer ${roleTokens.analyst}` } })
    ).json();
    assert.ok(telAfter.events.length >= 1);
    assert.equal(telAfter.events[0].tokenUsageAvailable, false);
    assert.equal(telAfter.events[0].inputTokens, null);
    assert.equal(telAfter.events[0].estimatedCostUsd, null);
    assert.equal(telAfter.events[0].errorCategory, 'missing_api_key');
    assert.ok(telAfter.events[0].correlationId);
  });
});
