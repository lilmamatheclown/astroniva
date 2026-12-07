# STAGE 1 — IMPLEMENTATION MASTER PROMPT
## Persistent Storage + Centralized Configuration + Authentication/RBAC + AI Telemetry

You have completed the existing project audit and proposed the five-stage implementation roadmap.

I approve proceeding with Stage 1.

Your task is to implement Stage 1 directly in the EXISTING application, using the audit as the source of truth.

### EXISTING PROJECT CONTEXT

The application currently uses:

- React 19
- TypeScript
- Vite 8
- Tailwind CSS v4
- Express
- tsx server runtime
- Zod
- @google/genai
- Existing deterministic engines in `src/engines/`
- Existing AI integration in `src/server/gemini.ts`
- Existing views and components under `src/views/` and `src/components/`

Important existing components and files include:

- `server.ts`
- `src/App.tsx`
- `src/server/gemini.ts`
- `src/engines/ragEngine.ts`
- `src/engines/orchestrator.ts`
- `src/views/AdminLabView.tsx`
- `src/views/StudioWorkspaceViews.tsx`
- `src/components/ObservatoryShell.tsx`
- `src/index.css`

The existing visual identity must be preserved:

- Celestial Light
- Midnight Indigo
- Gold
- Violet
- Analytical Teal
- Cormorant Garamond
- Lato
- Source Code Pro
- Noto Serif Devanagari

Do not replace the existing application with a new starter template.

---

# PART A — NON-NEGOTIABLE IMPLEMENTATION RULES

1. Inspect the complete existing code before editing.
2. Preserve all working deterministic engines.
3. Preserve existing API behavior wherever possible.
4. Preserve the existing Stitch-aligned visual design.
5. Do not remove existing screens or functionality.
6. Do not introduce unnecessary frameworks.
7. Do not create mock backend operations and present them as functional.
8. Do not use frontend-only role checks as security.
9. Do not expose API keys, passwords, session tokens or private configuration.
10. Use proper database migrations.
11. Keep changes modular and reusable.
12. Test every backend operation.
13. Do not claim success when an operation has not been verified.
14. Maintain backward compatibility or provide a controlled migration path.
15. Do not make unrelated changes to Stages 2–5.

If a proposed feature requires unavailable infrastructure, explain the limitation and implement the strongest reliable version supported by the existing environment.

# PART B — PERSISTENT DATABASE FOUNDATION

## 1. Database selection

Implement SQLite as the initial persistent database unless inspection reveals a concrete incompatibility with the runtime.

Use a mature, compatible SQLite driver already installed if suitable. Otherwise, select and install a well-maintained compatible dependency.

Do not create an entire transactional database using individual JSON files.

JSON may be used for:
- Configuration imports and exports.
- Backups.
- Debugging snapshots.
- Seed data.

SQLite must remain the single source of truth for application data.

Keep a clean storage abstraction so that a future PostgreSQL implementation can replace SQLite without rewriting the business logic.

Before implementing, inspect:
- Node version
- Existing dependencies
- Deployment/runtime constraints
- Filesystem permissions
- Existing package scripts

Use a database location that is configurable through environment variables.

Never assume that a deployment platform's filesystem is permanently writable. Document the persistent-volume requirement and the conditions under which SQLite is appropriate.

## 2. Database migration system

Create a proper migration system.

Suggested structure:

`src/server/store.ts`

`src/server/migrations/`

`src/server/repositories/`

`data/observatory.sqlite`

Implement:
- Migration version tracking.
- Ordered migrations.
- Transactional schema changes.
- Safe initialization.
- Duplicate migration prevention.
- Migration failure handling.
- Database integrity checks.
- Backup support before destructive migrations.

Do not drop existing tables or data without explicit justification.

## 3. Initial database schema

Create appropriate normalized tables for:

### Identity and security
- users
- roles
- permissions
- role_permissions
- user_roles
- sessions

### Application configuration
- config_entries
- config_versions
- config_version_items

### Administration
- audit_logs

### AI telemetry
- ai_usage_events
- model_pricing_versions

### Existing user workspace
Inspect the real data structures and persist the existing:
- Birth profiles
- Bookmarks
- Reports
- Habit logs

Add user ownership to user-specific records.

### Existing knowledge system

Inspect `ragEngine.ts` and persist its existing important data:
- Knowledge collections
- Volumes
- Citation passages
- Source metadata
- OCR review status
- Rights classification
- Ingestion records

Do not redesign the RAG retrieval algorithm in this stage.

Preserve its existing hybrid BM25 and synonym search, citation behavior, SHA-256 deduplication, OCR confidence threshold and Golden Eval functionality.

Migrate existing seed data idempotently.

Do not fabricate historical user data that is no longer available in the current runtime.

## 4. Repository architecture

Introduce repository methods for database access.

Avoid scattering raw SQL queries throughout routes and UI components.

Examples of logical repository responsibilities:

- UserRepository
- SessionRepository
- ConfigRepository
- AuditRepository
- UsageRepository
- WorkspaceRepository
- KnowledgeRepository

Use transactions for operations that update related records.

Validate all external inputs with Zod.

Do not allow arbitrary database queries or unvalidated configuration objects from frontend requests.

---

# PART C — AUTHENTICATION AND SESSION MANAGEMENT

Implement actual account authentication.

## 1. Authentication functionality

Support:
- User registration, if enabled by configuration.
- Login.
- Logout.
- Current authenticated user.
- Session validation.
- Session expiration.
- Session revocation.
- Password change.
- Secure password hashing.

Use a well-maintained password hashing algorithm such as Argon2id, or another appropriate secure implementation compatible with the runtime.

Never store plaintext passwords.

Never create hardcoded universal administrator credentials.

## 2. Session security

Use server-managed sessions with secure cookies.

Apply:
- HttpOnly cookies.
- Secure cookies in production.
- Appropriate SameSite policy.
- Session expiration.
- Session invalidation on logout.
- Session revocation.
- Login rate limiting.
- Appropriate CSRF protection for cookie-authenticated mutations.
- Strict production CORS configuration.

Store a cryptographic hash of session tokens where appropriate rather than reusable plaintext session tokens.

Do not place credentials or sensitive session information in localStorage.

## 3. Initial administrator bootstrap

Create a safe first-administrator provisioning mechanism.

Use environment variables or a controlled one-time bootstrap process.

Requirements:
- No hardcoded default password.
- No administrator account exposed through public registration.
- No public role escalation.
- No automatic promotion based on email or frontend input.
- No secrets committed to source control.

Provide `.env.example` with variable names and safe placeholders only.

Record bootstrap activity in the audit log.

Once provisioned, the normal authentication and authorization system must control administrator access.

## 4. User isolation

Every authenticated user's private records must be scoped to that user.

A user must never be able to retrieve another user's profiles, bookmarks, reports, habit logs or private information by modifying a request parameter.

Enforce ownership in backend repository operations and routes.

Frontend filtering alone is not acceptable.

---

# PART D — EIGHT-ROLE RBAC AUTHORIZATION SYSTEM

Implement these roles:

1. Super Administrator
2. Administrator
3. Content Manager
4. Knowledge Manager
5. AI Manager
6. Support Agent
7. Analyst
8. Read-only Auditor

Create a centralized permission registry.

Suggested permissions include:

- users.read
- users.create
- users.update
- users.suspend
- users.roles.manage
- config.read
- config.update
- config.rollback
- modules.manage
- knowledge.read
- knowledge.manage
- ai.prompts.read
- ai.prompts.manage
- ai.models.manage
- methodologies.manage
- subscriptions.manage
- telemetry.read
- audit.read
- audit.export

You may refine this permission structure after inspecting the existing requirements.

## Authorization middleware

Create reusable middleware, for example:

- authenticate
- requirePermission
- requireRole
- requireOwnership

Protect all `/api/v1/admin/*` operations.

Every protected request must be checked server-side.

Return:
- HTTP 401 for unauthenticated access.
- HTTP 403 for authenticated users without permission.

The Super Administrator should have the complete permission set.

Other roles should receive only the permissions assigned to them.

A Read-only Auditor must not be able to modify records, configurations, users or permissions.

Do not implement a fake role-switcher as a replacement for actual RBAC.

For development testing, provide a controlled test mechanism that cannot silently bypass production security.

Document the role-permission matrix.

---

# PART E — CENTRALIZED CONFIGURATION ENGINE

This is one of the most important foundations for future dynamic administration.

The application currently has hardcoded configuration such as:

- NAV_GROUPS
- STUDIO_SYSTEMS
- Static plan definitions
- Product visibility
- Module descriptions
- AI prompt settings

We will make these settings centrally manageable over subsequent stages.

For now, implement the core configuration infrastructure.

## 1. Configuration domains

Create a flexible, validated registry capable of storing:

- Navigation settings
- Module registry
- Feature flags
- Subscription plan definitions
- AI configuration metadata
- Prompt configuration metadata
- Calculation methodology metadata
- CMS settings
- General application settings

Do not attempt to finish every advanced admin screen in Stage 1.

Build the reliable foundation first.

## 2. Configuration API

Implement a public configuration bootstrap endpoint:

`GET /api/v1/config`

It should return only configuration that is safe for the currently accessible application experience.

It must never expose:
- Private API keys
- Secrets
- Passwords
- Internal credentials
- Private prompts or provider configuration unless explicitly authorized

Implement protected administrative endpoints for:

- Retrieving configuration.
- Updating configuration.
- Retrieving configuration versions.
- Previewing validated changes.
- Rolling back to a previous version.

Use Zod validation and allowlisted configuration domains.

## 3. Version history

Every successful configuration change must create an immutable version.

Each version should contain:
- Version ID
- Configuration domain
- Revision number
- Timestamp
- Administrator ID
- Change summary
- Configuration snapshot
- Validation result

A rollback must create a NEW version based on an earlier snapshot.

Never rewrite historical version records.

Perform changes transactionally so that partially saved configuration is not visible.

## 4. Existing frontend integration

Introduce a centralized config-loading service.

Begin migrating the appropriate existing hardcoded application settings to configuration-driven values.

Preserve the current interface and navigation.

Do not change every existing screen unnecessarily.

Use safe defaults and graceful fallback behavior if configuration retrieval fails.

The application must not become unusable if the config API is temporarily unavailable.

---

# PART F — AI TOKEN, COST AND PERFORMANCE TELEMETRY

Implement real telemetry for AI operations.

Inspect the existing functions in:

`src/server/gemini.ts`

Track relevant information for every AI operation.

Fields should include:

- Event ID
- User ID when authenticated
- Operation type
- Module
- Provider
- Model
- Input tokens
- Output tokens
- Total tokens
- Request duration
- Success/failure
- Error category
- Timestamp
- Request correlation ID
- Pricing version
- Estimated cost when calculable

Capture actual usage information returned by the AI provider.

Do not invent token usage.

If the provider does not return reliable usage information, store it as unavailable rather than manufacturing a value.

## Cost calculation

Create versioned model-pricing configuration.

Pricing should be editable by authorized administrators in future admin screens.

Calculate estimated cost using:
- Provider
- Model
- Actual token counts
- Applicable pricing version

Clearly label costs as estimated when actual billing information is unavailable.

Never describe token-based estimates as verified provider invoices.

## Operational telemetry

Also capture:
- API response duration
- Failed requests
- Failed background operations where applicable
- Operation type
- Error classification

Do not store raw sensitive prompts, full private user inputs, passwords, secrets or unnecessary personal information in telemetry.

## Telemetry API

Create authenticated, permission-protected endpoints for administrative analytics.

Support filtering by:
- Date range
- Model
- Provider
- Module
- Operation type
- User
- Status

Provide:
- Usage totals
- Token totals
- Estimated cost
- Request counts
- Average response time
- Failure counts

Do not create fabricated revenue, subscription or user counts.

Where a metric is not yet available, show an explicit unavailable or not-yet-integrated state.

---

# PART G — ADMIN PANEL INTEGRATION

Update the existing AdminLabView and related application navigation carefully.

Do not redesign the whole admin panel in this stage.

Establish the foundations for the future unified Admin Control Center.

Add the necessary screens or sections for:

1. Authentication and administrator access.
2. Configuration overview.
3. Configuration version history.
4. Administrator activity and audit logs.
5. AI usage and telemetry.
6. Session/account management where appropriate.

Preserve the existing:
- Knowledge Base tools
- OCR review
- Knowledge Graph
- RAG testing
- Golden Evaluation interface

These existing functions must continue to operate.

For every new control:
- Connect it to a real API.
- Display loading states.
- Display validation errors.
- Display success and failure feedback.
- Refresh the displayed persisted state.
- Enforce permissions on the backend.

A disabled, decorative or nonfunctional control must not be presented as a working feature.

Maintain the existing Celestial Light and Midnight Indigo design language.

---

# PART H — STAGE 1 IMPLEMENTATION SEQUENCE

Execute the stage in the following checkpoints.

## Checkpoint 1: Storage foundation

- Inspect runtime and packages.
- Implement SQLite connection.
- Implement migrations.
- Implement repositories.
- Create backups and integrity checks.
- Persist initial configuration and existing relevant application data.

Verification:
- Database survives application restart.
- Migrations run exactly once.
- Repeated initialization does not duplicate seeded data.
- Transactions roll back correctly.

## Checkpoint 2: Authentication and RBAC

- Implement users.
- Implement password hashing.
- Implement sessions.
- Implement administrator bootstrap.
- Implement the eight roles.
- Implement permissions and middleware.
- Protect administrative endpoints.
- Enforce data ownership.

Verification:
- Anonymous request returns 401.
- Authenticated unauthorized request returns 403.
- Authorized request succeeds.
- Session logout actually invalidates the session.
- Role changes take effect server-side.
- One user's private data cannot be accessed by another.

## Checkpoint 3: Centralized configuration

- Implement config repository.
- Implement configuration registry.
- Implement validation.
- Implement public config bootstrap endpoint.
- Implement protected mutation endpoints.
- Implement immutable version history.
- Implement rollback.

Verification:
- Configuration survives restart.
- Invalid configuration is rejected.
- Unauthorized mutations are blocked.
- Rollback restores the selected snapshot through a new revision.
- Existing navigation and application views remain usable.

## Checkpoint 4: AI telemetry

- Integrate usage collection with real Gemini calls.
- Track real token usage where available.
- Calculate estimates using versioned pricing.
- Add analytics endpoints.
- Add error and latency tracking.

Verification:
- Successful requests generate usage records.
- Failed requests generate failure records.
- Missing provider usage metadata is not invented.
- Cost estimates use the recorded pricing version.
- Sensitive information is not written to telemetry.

## Checkpoint 5: Integration and regression testing

Run the complete existing and newly added test suites.

Check:
- Existing deterministic engines.
- Astrology calculations.
- Numerology.
- Panchang.
- Vastu.
- Psychology.
- RAG search.
- Citation filtering.
- OCR review behavior.
- Three-Lens synthesis.
- Existing routes.
- Existing frontend navigation.

Confirm no existing feature was accidentally removed.

---

# PART I — TESTING REQUIREMENTS

Create automated tests for the important backend operations.

At minimum:

### Storage
- Initial migration.
- Repeat migration.
- Database restart persistence.
- Transaction rollback.
- Seed idempotency.

### Authentication
- Valid login.
- Invalid login.
- Expired session.
- Revoked session.
- Logout.
- Protected endpoint.

### RBAC
- All eight roles.
- Permission matrix.
- 401 behavior.
- 403 behavior.
- Super Administrator authorization.
- Read-only Auditor restrictions.
- Privilege escalation attempts.

### Configuration
- Public config filtering.
- Admin updates.
- Schema validation.
- Version creation.
- Rollback.
- Concurrent update handling.

### Telemetry
- Successful AI usage event.
- Failed AI usage event.
- Token metadata absence.
- Pricing version consistency.
- Unauthorized analytics access.

### Multi-user isolation
- Cross-user record access.
- Cross-user modification.
- Cross-user deletion.
- Session isolation.

Use the existing test conventions, including node:test where appropriate.

Do not replace or weaken existing Golden Eval tests to make the new test suite pass.

---

# PART J — FINAL DELIVERY REPORT

After implementation, provide a detailed completion report.

Include:

1. Final architecture.
2. New files created.
3. Existing files modified.
4. Dependencies added and why.
5. Database schema.
6. Migration details.
7. Authentication implementation.
8. Complete RBAC permission matrix.
9. New API endpoint documentation.
10. Configuration versioning behavior.
11. Telemetry data structure.
12. Security controls.
13. Tests executed.
14. Test results.
15. Known limitations.
16. Features deliberately deferred to Stages 2–5.
17. Exact instructions for running the application.
18. Required environment variables.
19. Backup and database recovery procedure.

Use this status for each requirement:

- Implemented and tested.
- Implemented but not fully tested.
- Partially implemented.
- Not implemented.
- Blocked by infrastructure.

Never claim an operation was tested when it was not.

## FINAL EXECUTION INSTRUCTION

Start implementing Stage 1 now.

Do not return another high-level proposal unless a genuine technical blocker prevents implementation.

Work checkpoint by checkpoint.

After each checkpoint:
1. Explain the changes.
2. List files modified.
3. Run relevant tests.
4. Fix any regression.
5. Proceed to the next checkpoint.

Preserve the existing project and its working features.

**The goal is to establish a secure, persistent and configuration-driven foundation for the existing Cosmic Intelligence platform without breaking its current functionality.**