import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Brain,
  Calendar,
  Compass,
  CreditCard,
  Eye,
  FolderKanban,
  Gem,
  Hand,
  HeartHandshake,
  HelpCircle,
  Home,
  KeyRound,
  Layers,
  Menu,
  MessageSquareText,
  Moon,
  Orbit,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  BirthProfileInput,
  CmsContentConfig,
  DynamicModuleConfig,
  FeatureFlagsConfig,
  PermissionKey,
  ScreenId,
  ThemeMode,
  UserAccount,
} from '../types/cosmic';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Home,
  BookOpen,
  MessageSquareText,
  Layers,
  Orbit,
  Sparkles,
  Compass,
  Calendar,
  HeartHandshake,
  Hand,
  Eye,
  Brain,
  Gem,
  FolderKanban,
  Settings,
  CreditCard,
  ShieldCheck,
  HelpCircle,
};

export function ObservatoryShell({
  activeScreen,
  onNavigate,
  theme,
  onToggleTheme,
  profiles,
  activeProfileId,
  onSelectProfile,
  modules,
  cms,
  flags,
  currentUser,
  currentPermissions,
  adminClaimed,
  children,
}: {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  profiles: BirthProfileInput[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  modules: DynamicModuleConfig[];
  cms: CmsContentConfig;
  flags: FeatureFlagsConfig;
  currentUser: UserAccount | null;
  currentPermissions: PermissionKey[];
  adminClaimed: boolean;
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const enabledModules = modules.filter((m) => m.enabled).sort((a, b) => a.sortOrder - b.sortOrder);

  const mapGroup = (cat: DynamicModuleConfig['category']) =>
    enabledModules
      .filter((m) => m.category === cat)
      .map((m) => ({
        id: m.screenId,
        label: m.title,
        minTier: m.minTier,
        icon: ICON_MAP[m.iconName] || BookOpen,
      }));

  const navGroups: {
    label: string;
    items: { id: ScreenId; label: string; minTier?: string; icon: React.ComponentType<{ className?: string }> }[];
  }[] = [
    { label: 'Observatory', items: mapGroup('observatory') },
    { label: 'Domain Modules', items: mapGroup('domain') },
    {
      label: 'Workspace & Trust',
      items: [
        ...mapGroup('workspace'),
        { id: 'onboarding' as ScreenId, label: 'Personalize Lens', icon: Sparkles },
        { id: 'auth' as ScreenId, label: currentUser ? `Account (${currentUser.role})` : adminClaimed ? 'Sign In / Account' : 'Sign In / Claim Admin', icon: KeyRound },
      ],
    },
    {
      label: 'Governance',
      items: [
        {
          id: 'admin' as ScreenId,
          label: currentPermissions.includes('admin.dashboard') ? 'Admin Control Center' : 'Admin Suite (Protected)',
          icon: UserCheck,
        },
      ],
    },
  ].filter((g) => g.items.length > 0);

  const currentNavLabel =
    navGroups.flatMap((g) => g.items).find((i) => i.id === activeScreen)?.label || 'Observatory';

  const mobileTabs: { id: ScreenId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: BookOpen },
    { id: 'studio', label: 'Analyze', icon: Layers },
    { id: 'ask', label: 'Ask AI', icon: MessageSquareText },
    { id: 'workspace', label: 'Workspace', icon: FolderKanban },
  ];

  return (
    <div className="min-h-screen flex bg-[#F8F6F0] dark:bg-[#12152A] text-[#252633] dark:text-[#F2EFE9]">
      {/* Desktop Observatory Sidebar (Dynamic from Admin Config) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[#DDD6C7] dark:border-[#262E54] bg-[#FFFFFF] dark:bg-[#171B35] sticky top-0 h-screen overflow-y-auto">
        <div className="px-5 py-5 border-b border-[#EEE8DC] dark:border-[#262E54] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-left cursor-pointer"
          >
            <div className="font-display text-xl font-bold tracking-tight text-[#171B35] dark:text-[#F8F6F0]">
              Cosmic Intelligence
            </div>
            <div className="text-[11px] text-[#755A2A] dark:text-[#C5A46D] tracking-wide">
              {cms.heroTagline}
            </div>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-5" aria-label="Primary Observatory Navigation">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#5A5C6E] dark:text-[#908CA8]">
                {group.label}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#171B35] dark:bg-[#6957A5] text-white'
                          : 'text-[#252633] dark:text-[#D5D2E3] hover:bg-[#EEE8DC]/70 dark:hover:bg-[#222A4A]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (compact <= 56px mobile, 60px desktop) */}
        <header className="sticky top-0 z-30 h-[52px] lg:h-[60px] px-4 lg:px-8 border-b border-[#DDD6C7] dark:border-[#262E54] bg-[#FFFFFF]/90 dark:bg-[#171B35]/90 backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open observatory modules menu"
              className="lg:hidden min-h-[40px] min-w-[40px] -ml-1 flex items-center justify-center rounded-lg text-[#171B35] dark:text-[#F8F6F0] hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg lg:text-xl font-bold text-[#171B35] dark:text-[#F8F6F0] truncate">
                {currentNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="active-profile-select" className="sr-only">
              Active Profile
            </label>
            <select
              id="active-profile-select"
              value={activeProfileId}
              onChange={(e) => onSelectProfile(e.target.value)}
              className="hidden sm:block h-9 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A] px-2.5 text-xs font-semibold text-[#171B35] dark:text-[#F8F6F0] cursor-pointer"
            >
              {profiles.map((p) => (
                <option key={p.id || p.name} value={p.id || p.name}>
                  {p.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#6957A5] dark:text-[#C5A46D]" />
              <span>{currentUser ? currentUser.role : 'Sign In'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('ask')}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#6957A5] text-white text-xs font-semibold hover:bg-[#574691] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              <span>Ask Library</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'Cosmic Dark' : 'Celestial Light'} theme`}
              className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] flex items-center justify-center gap-1.5 text-xs font-semibold text-[#171B35] dark:text-[#C5A46D] hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span className="hidden md:inline">{theme === 'light' ? 'Cosmic Dark' : 'Light Mode'}</span>
            </button>
          </div>
        </header>

        {/* Maintenance & Dynamic Announcement Banners */}
        {flags.maintenanceMode && (
          <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 lg:px-8 py-2 text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Maintenance Mode is enabled: interactive AI queries and reports are restricted to administrators.</span>
          </div>
        )}
        {cms.announcementBanner.enabled && cms.announcementBanner.text && (
          <div
            className={`px-4 lg:px-8 py-2 text-xs font-medium border-b border-[#DDD6C7] dark:border-[#262E54] ${
              cms.announcementBanner.tone === 'warning'
                ? 'bg-amber-500/10 text-amber-800 dark:text-amber-300'
                : cms.announcementBanner.tone === 'gold'
                  ? 'bg-[#C5A46D]/15 text-[#755A2A] dark:text-[#E5C996]'
                  : 'bg-[#6957A5]/10 text-[#171B35] dark:text-[#D5D2E3]'
            }`}
          >
            {cms.announcementBanner.text}
          </div>
        )}

        {/* Scrollable Workspace Viewport */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-[58px] bg-[#FFFFFF]/95 dark:bg-[#171B35]/95 backdrop-blur-md border-t border-[#DDD6C7] dark:border-[#262E54] grid grid-cols-5 items-center"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeScreen === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                active ? 'text-[#6957A5] dark:text-[#C5A46D]' : 'text-[#5A5C6E] dark:text-[#9E9AB6]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Full Module Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] h-full overflow-y-auto bg-white dark:bg-[#171B35] border-r border-[#DDD6C7] dark:border-[#2C345E] p-4 space-y-5 z-10">
            <div className="flex items-center justify-between border-b border-[#EEE8DC] dark:border-[#262E54] pb-3">
              <div>
                <div className="font-display text-lg font-bold text-[#171B35] dark:text-white">
                  Cosmic Intelligence
                </div>
                <div className="text-[11px] text-[#755A2A] dark:text-[#C5A46D]">All Domains & Governance</div>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-1">
              <label
                htmlFor="mobile-profile-select"
                className="text-[10px] font-bold uppercase tracking-widest text-[#5A5C6E] dark:text-[#908CA8]"
              >
                Active Profile
              </label>
              <select
                id="mobile-profile-select"
                value={activeProfileId}
                onChange={(e) => onSelectProfile(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A] px-3 text-xs font-semibold text-[#171B35] dark:text-[#F8F6F0]"
              >
                {profiles.map((p) => (
                  <option key={p.id || p.name} value={p.id || p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            {navGroups.map((group) => (
              <div key={group.label}>
                <div className="px-2 mb-1 text-[10px] font-bold uppercase tracking-widest text-[#5A5C6E] dark:text-[#908CA8]">
                  {group.label}
                </div>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeScreen === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onNavigate(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium ${
                          active ? 'bg-[#171B35] dark:bg-[#6957A5] text-white' : 'text-[#252633] dark:text-[#D5D2E3]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
