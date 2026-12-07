import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { AdminRole, PermissionKey, PlatformConfig, UserAccount } from '../types/cosmic.ts';

export const SESSION_COOKIE_NAME = 'cosmic_session';

// Process-scoped random fallback avoids any hardcoded literal secret while reading env when configured
const RUNTIME_SIGNING_SECRET =
  process.env.SESSION_SIGNING_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  uid: string;
  role: AdminRole;
  iat: number;
  exp: number;
}

export interface ValidatedDbSession {
  sessionId: string;
  userId: string;
  csrfToken: string;
  expiresAt: string;
}

export interface AuthenticatedRequest extends Request {
  authUser?: UserAccount;
  authSessionId?: string;
  authCsrfToken?: string;
  authRawToken?: string;
  authSource?: 'bearer' | 'cookie';
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const originalBuf = Buffer.from(originalHex, 'hex');
  if (derivedBuf.length !== originalBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, originalBuf);
}

export function signSessionToken(user: { id: string; role: AdminRole }): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    uid: user.id,
    role: user.role,
    iat: now,
    exp: now + TOKEN_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', RUNTIME_SIGNING_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', RUNTIME_SIGNING_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!parsed.uid || !parsed.role || parsed.exp < now) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookies(header?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

function isSecureRequest(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  return req.secure || proto === 'https' || process.env.NODE_ENV === 'production';
}

export function setSessionCookie(res: Response, req: Request, rawToken: string, ttlHours = 168) {
  const maxAge = Math.max(60, Math.floor(ttlHours * 3600));
  const secure = isSecureRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    `Max-Age=${maxAge}`,
    'HttpOnly',
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res: Response, req: Request) {
  const secure = isSecureRequest(req);
  const parts = [`${SESSION_COOKIE_NAME}=`, 'Path=/', 'Max-Age=0', 'HttpOnly'];
  if (secure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

const PERMISSION_EQUIVALENTS: Partial<Record<PermissionKey, PermissionKey[]>> = {
  'admin.dashboard': ['config.read'],
  'config.read': ['admin.dashboard'],
  'config.update': ['cms.write', 'flags.write', 'modules.write'],
  'config.rollback': ['flags.write'],
  'users.create': ['users.write'],
  'users.update': ['users.write'],
  'users.suspend': ['users.write'],
  'users.write': ['users.update', 'users.create'],
  'users.roles.manage': ['roles.write'],
  'roles.write': ['users.roles.manage'],
  'modules.write': ['modules.manage'],
  'modules.manage': ['modules.write'],
  'prompts.write': ['ai.prompts.manage'],
  'ai.prompts.manage': ['prompts.write'],
  'ai.prompts.read': ['ai.test', 'ai.prompts.manage', 'prompts.write'],
  'ai.test': ['ai.prompts.read'],
  'knowledge.read': ['knowledge.manage', 'knowledge.write'],
  'knowledge.write': ['knowledge.manage'],
  'knowledge.manage': ['knowledge.write'],
  'methodology.write': ['methodologies.manage'],
  'methodologies.manage': ['methodology.write'],
  'plans.write': ['subscriptions.manage'],
  'subscriptions.manage': ['plans.write'],
};

export function hasPermission(
  config: PlatformConfig,
  role: AdminRole,
  permission: PermissionKey
): boolean {
  if (role === 'super_admin') return true;
  const perms = config.rolePermissions[role] || [];
  if (perms.includes(permission)) return true;
  const alts = PERMISSION_EQUIVALENTS[permission] || [];
  return alts.some((alt) => perms.includes(alt));
}

export function isAdminAreaRole(role: AdminRole): boolean {
  return role !== 'member';
}

const MUTATION_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function verifyCsrfForCookieRequest(req: AuthenticatedRequest, allowedOrigins: string[]): boolean {
  if (req.authSource !== 'cookie') return true;
  if (!MUTATION_METHODS.has(req.method.toUpperCase())) return true;

  const csrfHeader = String(req.headers['x-csrf-token'] || '').trim();
  if (csrfHeader && req.authCsrfToken) {
    const a = Buffer.from(csrfHeader);
    const b = Buffer.from(req.authCsrfToken);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return true;
    }
    return false;
  }

  const origin = req.headers.origin ? String(req.headers.origin).trim() : '';
  const referer = req.headers.referer ? String(req.headers.referer).trim() : '';
  const host = String(req.headers.host || '').trim();

  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (host && originUrl.host === host) return true;
      if (allowedOrigins.includes(originUrl.origin)) return true;
    } catch {
      return false;
    }
    return false;
  }

  if (referer) {
    try {
      const refUrl = new URL(referer);
      if (host && refUrl.host === host) return true;
      if (allowedOrigins.includes(refUrl.origin)) return true;
    } catch {
      return false;
    }
    return false;
  }

  // Cookie mutation with no Origin, no Referer, and no valid X-CSRF-Token must be rejected
  return false;
}

export function createAuthMiddleware(options: {
  findUserById: (id: string) => UserAccount | undefined;
  validateSessionTokenDb: (rawToken: string) => ValidatedDbSession | null;
  getConfig: () => PlatformConfig;
  getAllowedOrigins?: () => string[];
}) {
  const { findUserById, validateSessionTokenDb, getConfig, getAllowedOrigins } = options;

  const authenticate = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    let rawToken: string | null = null;
    let source: 'bearer' | 'cookie' | undefined;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      rawToken = authHeader.slice('Bearer '.length).trim();
      source = 'bearer';
    } else {
      const cookies = parseCookies(req.headers.cookie);
      if (cookies[SESSION_COOKIE_NAME]) {
        rawToken = cookies[SESSION_COOKIE_NAME];
        source = 'cookie';
      }
    }

    if (rawToken && source) {
      const session = validateSessionTokenDb(rawToken);
      if (session) {
        const user = findUserById(session.userId);
        if (user && user.status === 'active') {
          req.authUser = user;
          req.authSessionId = session.sessionId;
          req.authCsrfToken = session.csrfToken;
          req.authRawToken = rawToken;
          req.authSource = source;
        }
      }
    }
    next();
  };

  const verifyCsrf = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const origins = getAllowedOrigins ? getAllowedOrigins() : [];
    if (!verifyCsrfForCookieRequest(req, origins)) {
      return res.status(403).json({ error: 'CSRF validation failed for cookie-authenticated mutation.' });
    }
    return next();
  };

  const requireAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }
    return verifyCsrf(req, res, next);
  };

  const requirePermission = (permission: PermissionKey) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      if (!req.authUser) {
        return res.status(401).json({ error: 'Authentication required for administrative operations.' });
      }
      if (!verifyCsrfForCookieRequest(req, getAllowedOrigins ? getAllowedOrigins() : [])) {
        return res.status(403).json({ error: 'CSRF validation failed for cookie-authenticated mutation.' });
      }
      if (!hasPermission(getConfig(), req.authUser.role, permission)) {
        return res.status(403).json({
          error: `Permission denied: role "${req.authUser.role}" lacks "${permission}".`,
        });
      }
      return next();
    };
  };

  const requireRole = (allowedRoles: AdminRole[]) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      if (!req.authUser) {
        return res.status(401).json({ error: 'Authentication required.' });
      }
      if (!verifyCsrfForCookieRequest(req, getAllowedOrigins ? getAllowedOrigins() : [])) {
        return res.status(403).json({ error: 'CSRF validation failed.' });
      }
      if (req.authUser.role !== 'super_admin' && !allowedRoles.includes(req.authUser.role)) {
        return res.status(403).json({
          error: `Role "${req.authUser.role}" is not permitted to access this resource.`,
        });
      }
      return next();
    };
  };

  const requireOwnership = (resolveOwnerId: (req: AuthenticatedRequest) => string | undefined | null) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      if (!req.authUser) {
        return res.status(401).json({ error: 'Authentication required.' });
      }
      const ownerId = resolveOwnerId(req);
      if (ownerId === undefined || ownerId === null) {
        return res.status(404).json({ error: 'Resource not found.' });
      }
      if (ownerId !== req.authUser.id) {
        return res.status(403).json({ error: 'Forbidden: resource belongs to another user.' });
      }
      return next();
    };
  };

  return {
    authenticate,
    attachSession: authenticate,
    verifyCsrf,
    requireAuth,
    requirePermission,
    requireRole,
    requireOwnership,
  };
}
