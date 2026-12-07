import { createDefaultPlatformConfig, DEFAULT_COLLECTIONS } from '../server/defaultConfig';
import type { KnowledgeCollection, PermissionKey, PlatformConfig, UserAccount } from '../types/cosmic';

export interface BootstrapConfigPayload {
  config: PlatformConfig;
  collections: KnowledgeCollection[];
  adminClaimed: boolean;
  hasEnvPasscode: boolean;
  currentUser: UserAccount | null;
  currentPermissions: PermissionKey[];
  degradedFallback: boolean;
}

export async function loadBootstrapConfig(authToken?: string | null): Promise<BootstrapConfigPayload> {
  const fallbackConfig = createDefaultPlatformConfig();
  try {
    const res = await fetch('/api/v1/config', {
      credentials: 'include',
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
    });
    if (!res.ok) {
      return {
        config: fallbackConfig,
        collections: DEFAULT_COLLECTIONS,
        adminClaimed: false,
        hasEnvPasscode: false,
        currentUser: null,
        currentPermissions: [],
        degradedFallback: true,
      };
    }
    const data = await res.json();
    return {
      config: {
        ...fallbackConfig,
        configVersion: data.configVersion ?? fallbackConfig.configVersion,
        updatedAt: data.updatedAt ?? fallbackConfig.updatedAt,
        navigation: data.navigation || fallbackConfig.navigation,
        modules: data.modules || fallbackConfig.modules,
        reportPresets: data.reportPresets || fallbackConfig.reportPresets,
        methodology: data.methodology || fallbackConfig.methodology,
        plans: data.plans || fallbackConfig.plans,
        cms: data.cms || fallbackConfig.cms,
        flags: data.flags || fallbackConfig.flags,
        languages: data.languages || fallbackConfig.languages,
      },
      collections: data.collections || DEFAULT_COLLECTIONS,
      adminClaimed: Boolean(data.adminClaimed),
      hasEnvPasscode: Boolean(data.hasEnvPasscode),
      currentUser: data.currentUser || null,
      currentPermissions: data.currentPermissions || [],
      degradedFallback: false,
    };
  } catch {
    return {
      config: fallbackConfig,
      collections: DEFAULT_COLLECTIONS,
      adminClaimed: false,
      hasEnvPasscode: false,
      currentUser: null,
      currentPermissions: [],
      degradedFallback: true,
    };
  }
}
