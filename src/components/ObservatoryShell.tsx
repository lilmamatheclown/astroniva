import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Brain,
  Briefcase,
  Building2,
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
  Info,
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
  Type,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CosmicSelect } from './CosmicSelect';
import { LanguageSelector } from './LanguageSelector';
import type {
  BirthProfileInput,
  CmsContentConfig,
  DynamicModuleConfig,
  ExperienceMode,
  FeatureFlagsConfig,
  LanguageCode,
  LanguageDefinition,
  PermissionKey,
  ScreenId,
  TextSizeScale,
  ThemeMode,
  UserAccount,
  UserLanguagePreferences,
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
  experienceMode,
  onChangeExperienceMode,
  textSizeScale,
  onChangeTextSizeScale,
  profiles,
  activeProfileId,
  onSelectProfile,
  modules,
  cms,
  flags,
  currentUser,
  currentPermissions,
  adminClaimed,
  languagePreferences,
  languagesCatalog,
  onChangeInterfaceLanguage,
  languageSwitching = false,
  languageNotice = null,
  onDismissLanguageNotice,
  children,
}: {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  experienceMode: ExperienceMode;
  onChangeExperienceMode: (mode: ExperienceMode) => void;
  textSizeScale: TextSizeScale;
  onChangeTextSizeScale: (scale: TextSizeScale) => void;
  profiles: BirthProfileInput[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  modules: DynamicModuleConfig[];
  cms: CmsContentConfig;
  flags: FeatureFlagsConfig;
  currentUser: UserAccount | null;
  currentPermissions: PermissionKey[];
  adminClaimed: boolean;
  languagePreferences: UserLanguagePreferences;
  languagesCatalog: LanguageDefinition[];
  onChangeInterfaceLanguage: (code: LanguageCode) => Promise<void> | void;
  languageSwitching?: boolean;
  languageNotice?: string | null;
  onDismissLanguageNotice?: () => void;
  children: React.ReactNode;
}) {
  const { t } = useTranslation(['common', 'navigation']);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [textMenuOpen, setTextMenuOpen] = useState(false);
  const textMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!textMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (textMenuRef.current && !textMenuRef.current.contains(e.target as Node)) {
        setTextMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [textMenuOpen]);

  const screenTitle = (id: ScreenId, fallback?: string): string => {
    const key = `navigation:${id}`;
    const translated = t(key);
    return translated === key && fallback ? fallback : translated;
  };

  const enabledModules = modules.filter((m) => m.enabled).sort((a, b) => a.sortOrder - b.sortOrder);

  const mapGroup = (cat: DynamicModuleConfig['category']) =>
    enabledModules
      .filter((m) => m.category === cat)
      .map((m) => ({
        id: m.screenId,
        label: screenTitle(m.screenId, m.title),
        minTier: m.minTier,
        icon: ICON_MAP[m.iconName] || BookOpen,
      }));

  const easyNavGroups: {
    label: string;
    items: { id: ScreenId; label: string; icon: React.ComponentType<{ className?: string }> }[];
  }[] = [
    {
      label: t('navigation:startHere'),
      items: [
        { id: 'home', label: t('navigation:home'), icon: Home },
        { id: 'ask', label: t('navigation:ask'), icon: MessageSquareText },
        { id: 'explore', label: t('navigation:explore'), icon: BookOpen },
        { id: 'studio', label: t('navigation:studio'), icon: Layers },
        { id: 'workspace', label: t('navigation:workspace'), icon: FolderKanban },
        { id: 'help', label: t('navigation:help'), icon: HelpCircle },
      ],
    },
    {
      label: t('navigation:moreAndAccount'),
      items: [
        { id: 'settings', label: t('navigation:settings'), icon: Settings },
        { id: 'trust', label: t('navigation:trust'), icon: ShieldCheck },
        { id: 'support', label: t('navigation:support'), icon: MessageSquareText },
        { id: 'plans', label: t('navigation:plans'), icon: CreditCard },
        {
          id: 'auth',
          label: currentUser ? t('navigation:accountRole', { role: currentUser.role }) : t('navigation:auth'),
          icon: KeyRound,
        },
        {
          id: 'admin',
          label: currentPermissions.includes('admin.dashboard')
            ? t('navigation:adminControlCenter')
            : t('navigation:admin'),
          icon: UserCheck,
        },
      ],
    },
  ];

  const advancedNavGroups: {
    label: string;
    items: { id: ScreenId; label: string; minTier?: string; icon: React.ComponentType<{ className?: string }> }[];
  }[] = [
    { label: t('navigation:observatory'), items: mapGroup('observatory') },
    { label: t('navigation:domainModules'), items: mapGroup('domain') },
    {
      label: t('navigation:workspaceAndTrust'),
      items: [
        ...mapGroup('workspace'),
        { id: 'onboarding' as ScreenId, label: t('navigation:onboarding'), icon: Sparkles },
        {
          id: 'auth' as ScreenId,
          label: currentUser
            ? t('navigation:accountRole', { role: currentUser.role })
            : t('navigation:auth'),
          icon: KeyRound,
        },
      ],
    },
    {
      label: t('navigation:governance'),
      items: [
        {
          id: 'admin' as ScreenId,
          label: currentPermissions.includes('admin.dashboard')
            ? t('navigation:adminControlCenter')
            : t('navigation:adminProtected'),
          icon: UserCheck,
        },
      ],
    },
  ].filter((g) => g.items.length > 0);

  const navGroups = experienceMode === 'easy' ? easyNavGroups : advancedNavGroups;

  const currentNavLabel =
    screenTitle(activeScreen) ||
    navGroups.flatMap((g) => g.items).find((i) => i.id === activeScreen)?.label ||
    t('common:appName');

  const mobileTabs: { id: ScreenId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: t('navigation:home'), icon: Home },
    { id: 'ask', label: t('navigation:ask').split(' ')[0], icon: MessageSquareText },
    { id: 'explore', label: t('navigation:explore').split(' ')[0], icon: BookOpen },
    { id: 'studio', label: t('navigation:studio').split(' ')[0], icon: Layers },
    { id: 'help', label: t('common:openHelp'), icon: HelpCircle },
  ];

  const renderProfileSelector = (idPrefix: string) => (
    <CosmicSelect
      id={`${idPrefix}-profile-select`}
      ariaLabel={t('navigation:activeProfileLabel')}
      size="sm"
      value={activeProfileId}
      onChange={onSelectProfile}
      options={profiles.map((p) => {
        const pType = p.profileType || 'personal';
        const pIcon =
          pType === 'business' ? (
            <Building2 className="w-3.5 h-3.5" />
          ) : pType === 'professional' ? (
            <Briefcase className="w-3.5 h-3.5" />
          ) : pType === 'family' ? (
            <Users className="w-3.5 h-3.5" />
          ) : pType === 'project' ? (
            <FolderKanban className="w-3.5 h-3.5" />
          ) : (
            <User className="w-3.5 h-3.5" />
          );
        return {
          value: p.id || p.name,
          label: p.name,
          description: `${pType} · ${p.city}`,
          icon: pIcon,
          tone: 'cosmic',
        };
      })}
    />
  );

  return (
    <div className="min-h-screen flex bg-[#F8F6F0] dark:bg-[#12152A] text-[#252633] dark:text-[#F2EFE9]">
      {/* Desktop Sidebar (logical border-e respects both LTR and RTL cleanly) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-e border-[#DDD6C7] dark:border-[#262E54] bg-[#FFFFFF] dark:bg-[#171B35] sticky top-0 h-screen overflow-y-auto">
        <div className="px-5 py-4 border-b border-[#EEE8DC] dark:border-[#262E54]">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-start cursor-pointer flex items-center gap-2.5 w-full min-h-[44px]"
          >
            <div className="w-9 h-9 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-[#C5A46D] dark:text-white flex items-center justify-center shrink-0 shadow-xs">
              <Orbit className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-xl font-bold tracking-tight text-[#171B35] dark:text-[#F8F6F0] leading-tight truncate">
                {t('common:appName')}
              </div>
              <div className="text-[11px] text-[#755A2A] dark:text-[#C5A46D] tracking-wide truncate">
                {experienceMode === 'easy' ? t('common:easyModeDesc') : t('common:tagline')}
              </div>
            </div>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-5" aria-label={t('navigation:observatory')}>
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="px-3 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5C6E] dark:text-[#9FA6C4]">
                {group.label}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-start transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#171B35] dark:bg-[#6957A5] text-white shadow-xs'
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

      {/* Main Workspace Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-[56px] lg:h-[60px] px-3 sm:px-4 lg:px-6 border-b border-[#DDD6C7] dark:border-[#262E54] bg-[#FFFFFF]/95 dark:bg-[#171B35]/95 backdrop-blur-md flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t('navigation:openMenu')}
              className="lg:hidden min-h-[44px] min-w-[44px] -ms-1 flex items-center justify-center rounded-xl text-[#171B35] dark:text-[#F8F6F0] hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="font-display text-lg lg:text-xl font-bold text-[#171B35] dark:text-[#F8F6F0] truncate">
                {currentNavLabel}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Global Language Selector — always accessible across breakpoints */}
            <LanguageSelector
              currentLanguage={languagePreferences.interfaceLanguage}
              languages={languagesCatalog}
              onSelectLanguage={onChangeInterfaceLanguage}
              isLoading={languageSwitching}
              variant="compact"
            />

            {/* Easy / Advanced Mode Switch */}
            <div
              role="group"
              aria-label={t('navigation:experienceModeLabel')}
              className="hidden sm:inline-flex items-center rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#12152A] p-0.5"
            >
              <button
                type="button"
                onClick={() => onChangeExperienceMode('easy')}
                aria-pressed={experienceMode === 'easy'}
                className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  experienceMode === 'easy'
                    ? 'bg-[#171B35] text-white dark:bg-[#C5A46D] dark:text-[#171B35] shadow-xs'
                    : 'text-[#5A5C6E] dark:text-[#B4BAD2] hover:text-[#171B35] dark:hover:text-white'
                }`}
              >
                {t('common:easyMode')}
              </button>
              <button
                type="button"
                onClick={() => onChangeExperienceMode('advanced')}
                aria-pressed={experienceMode === 'advanced'}
                className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  experienceMode === 'advanced'
                    ? 'bg-[#171B35] text-white dark:bg-[#6957A5] dark:text-white shadow-xs'
                    : 'text-[#5A5C6E] dark:text-[#B4BAD2] hover:text-[#171B35] dark:hover:text-white'
                }`}
              >
                {t('common:advancedMode')}
              </button>
            </div>

            {/* Text Size Accessibility Control */}
            <div ref={textMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setTextMenuOpen((o) => !o)}
                aria-expanded={textMenuOpen}
                aria-label={`${t('common:textSize')}: ${textSizeScale}`}
                title={t('common:textSize')}
                className="min-h-[40px] px-2.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] flex items-center gap-1 text-xs font-semibold text-[#171B35] dark:text-[#F2EFE9] hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer whitespace-nowrap"
              >
                <Type className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D]" />
                <span className="hidden md:inline">
                  {textSizeScale === 'normal'
                    ? t('common:textSize')
                    : textSizeScale === 'large'
                      ? `${t('common:textSize')} +`
                      : `${t('common:textSize')} ++`}
                </span>
              </button>
              {textMenuOpen && (
                <div
                  role="menu"
                  aria-label={t('common:textSize')}
                  className="animate-cosmic-dropdown absolute end-0 top-full mt-2 z-50 w-56 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#171B35] p-2 shadow-xl space-y-1"
                >
                  <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#5A5C6E] dark:text-[#9FA6C4]">
                    {t('common:textSize')}
                  </div>
                  {(
                    [
                      { id: 'normal', label: t('common:textNormal') },
                      { id: 'large', label: t('common:textLarge') },
                      { id: 'xlarge', label: t('common:textXlarge') },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={textSizeScale === opt.id}
                      onClick={() => {
                        onChangeTextSizeScale(opt.id);
                        setTextMenuOpen(false);
                      }}
                      className={`w-full min-h-[40px] px-3 rounded-xl text-start text-xs font-semibold flex items-center justify-between cursor-pointer ${
                        textSizeScale === opt.id
                          ? 'bg-[#6957A5] text-white'
                          : 'text-[#252633] dark:text-[#E2E4F0] hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {textSizeScale === opt.id && <span>{t('common:active')}</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Active Person Switcher */}
            {(experienceMode === 'advanced' || profiles.length > 1) && (
              <div className="hidden xl:block w-44">{renderProfileSelector('active')}</div>
            )}

            {/* Quick Help */}
            <button
              type="button"
              onClick={() => onNavigate('help')}
              aria-label={t('common:openHelp')}
              className={`hidden sm:inline-flex min-h-[40px] items-center gap-1.5 px-3 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                activeScreen === 'help'
                  ? 'border-[#6957A5] bg-[#6957A5]/10 text-[#4E3C86] dark:border-[#C5A46D] dark:text-[#EAD8B0]'
                  : 'border-[#DDD6C7] dark:border-[#2C345E] hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A]'
              }`}
            >
              <HelpCircle className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D]" />
              <span>{t('common:openHelp')}</span>
            </button>

            {/* Sign In / Account */}
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="hidden md:inline-flex min-h-[40px] items-center gap-1.5 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#6957A5] dark:text-[#C5A46D]" />
              <span>{currentUser ? currentUser.name.split(' ')[0] : t('common:signIn')}</span>
            </button>

            {/* Light / Dark Theme */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? t('common:dark') : t('common:light')}
              className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] flex items-center justify-center gap-1.5 text-xs font-semibold text-[#171B35] dark:text-[#C5A46D] hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span className="hidden lg:inline">{theme === 'light' ? t('common:dark') : t('common:light')}</span>
            </button>
          </div>
        </header>

        {/* Honest Language Fallback / Beta Notice Banner */}
        {languageNotice && (
          <div className="bg-[#6957A5]/10 dark:bg-[#C5A46D]/15 border-b border-[#6957A5]/20 dark:border-[#C5A46D]/25 px-4 lg:px-8 py-2 text-xs font-medium text-[#171B35] dark:text-[#EAD8B0] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 shrink-0 text-[#6957A5] dark:text-[#C5A46D]" />
              <span>{languageNotice}</span>
            </div>
            {onDismissLanguageNotice && (
              <button
                type="button"
                onClick={onDismissLanguageNotice}
                aria-label={t('common:dismiss')}
                className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Maintenance & Dynamic Announcement Banners */}
        {flags.maintenanceMode && (
          <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 lg:px-8 py-2 text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{t('errors:serverUnavailable')}</span>
          </div>
        )}
        {experienceMode === 'advanced' && cms.announcementBanner.enabled && cms.announcementBanner.text && (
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
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-24 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label={t('navigation:mobileNavLabel')}
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-[58px] bg-[#FFFFFF]/95 dark:bg-[#171B35]/95 backdrop-blur-md border-t border-[#DDD6C7] dark:border-[#262E54] grid grid-cols-5 items-center"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeScreen === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
                active ? 'text-[#6957A5] dark:text-[#C5A46D]' : 'text-[#5A5C6E] dark:text-[#9E9AB6]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-full px-1">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Full Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={t('navigation:openMenu')}>
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-80 max-w-[88vw] h-full overflow-y-auto bg-white dark:bg-[#171B35] border-e border-[#DDD6C7] dark:border-[#2C345E] p-4 space-y-5 z-10">
            <div className="flex items-center justify-between border-b border-[#EEE8DC] dark:border-[#262E54] pb-3">
              <div>
                <div className="font-display text-lg font-bold text-[#171B35] dark:text-white">
                  {t('common:appName')}
                </div>
                <div className="text-[11px] text-[#755A2A] dark:text-[#C5A46D]">
                  {experienceMode === 'easy' ? t('common:easyModeDesc') : t('common:advancedModeDesc')}
                </div>
              </div>
              <button
                type="button"
                aria-label={t('navigation:closeMenu')}
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Language Selector */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#5A5C6E] dark:text-[#9FA6C4] mb-1.5">
                {t('common:selectLanguage')}
              </div>
              <LanguageSelector
                currentLanguage={languagePreferences.interfaceLanguage}
                languages={languagesCatalog}
                onSelectLanguage={onChangeInterfaceLanguage}
                isLoading={languageSwitching}
                variant="full"
                align="start"
              />
            </div>

            {/* Mobile Easy/Advanced Mode & Text Size Controls */}
            <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#12152A] p-3 space-y-3 border border-black/8 dark:border-white/10">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#5A5C6E] dark:text-[#9FA6C4] mb-1.5">
                  {t('navigation:experienceModeLabel')}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeExperienceMode('easy')}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer ${
                      experienceMode === 'easy'
                        ? 'bg-[#171B35] text-white dark:bg-[#C5A46D] dark:text-[#171B35]'
                        : 'bg-white dark:bg-[#171B35] border border-black/10 dark:border-white/15'
                    }`}
                  >
                    {t('common:easyMode')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeExperienceMode('advanced')}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer ${
                      experienceMode === 'advanced'
                        ? 'bg-[#171B35] text-white dark:bg-[#6957A5] dark:text-white'
                        : 'bg-white dark:bg-[#171B35] border border-black/10 dark:border-white/15'
                    }`}
                  >
                    {t('common:advancedMode')}
                  </button>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#5A5C6E] dark:text-[#9FA6C4] mb-1.5">
                  {t('common:textSize')}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'normal', label: t('common:textNormal').split(' ')[0] },
                      { id: 'large', label: t('common:textLarge').split(' ')[0] },
                      { id: 'xlarge', label: 'XL' },
                    ] as const
                  ).map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => onChangeTextSizeScale(sz.id)}
                      className={`min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer ${
                        textSizeScale === sz.id
                          ? 'bg-[#6957A5] text-white'
                          : 'bg-white dark:bg-[#171B35] border border-black/10 dark:border-white/15'
                      }`}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1">{renderProfileSelector('mobile')}</div>

            {navGroups.map((group) => (
              <div key={group.label}>
                <div className="px-2 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5C6E] dark:text-[#9FA6C4]">
                  {group.label}
                </div>
                <div className="space-y-1">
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
                        className={`w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-start cursor-pointer ${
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
