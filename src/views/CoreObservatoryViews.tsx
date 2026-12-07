import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookMarked,
  BookOpen,
  Brain,
  Calendar,
  Compass,
  FlaskConical,
  Layers,
  MessageSquareText,
  Orbit,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { HeroCelestialAstrolabe } from '../components/ObservatoryVisualizers';
import { ThreeLensCard } from '../components/ThreeLensCard';
import { GOAL_BLUEPRINTS } from '../engines/personalizationEngine';
import type {
  BirthProfileInput,
  ChatMessage,
  CmsContentConfig,
  DomainId,
  DynamicModuleConfig,
  ExplanationLevel,
  FeatureFlagsConfig,
  KnowledgeBook,
  KnowledgePassage,
  PanchangResult,
  SavedReport,
  ScreenId,
  SearchResultItem,
  SupportedLanguage,
} from '../types/cosmic';

export function WelcomeView({
  cms,
  onEnter,
  onAuth,
}: {
  cms?: CmsContentConfig;
  onEnter: () => void;
  onAuth?: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#F8F6F0] dark:bg-[#12152A] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl rounded-3xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#171B35] overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-[#171B35] text-white p-8 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-[#C5A46D]">
              {cms?.heroTagline || 'Cosmic Intelligence'}
            </div>
            <h1 className="font-display text-4xl font-bold leading-tight mt-3">
              Where Ancient Wisdom Meets Verifiable Inquiry
            </h1>
            <p className="mt-4 text-sm text-[#D8D4E6] leading-relaxed">
              An integrative personal intelligence observatory uniting canonical Vedic texts, sidereal calculations, numerology, Vastu architecture, and peer-reviewed behavioral psychology.
            </p>
          </div>
          <div className="mt-8">
            <HeroCelestialAstrolabe className="w-full max-w-[260px] mx-auto" />
          </div>
        </div>

        <div className="lg:col-span-7 p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-[#F8F6F0]">
              Our Three-Lens Commitment
            </h2>
            <div className="space-y-3 text-sm text-[#252633] dark:text-[#D5D2E3]">
              <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#222A4A] p-3.5 border border-[#E5DFD2] dark:border-[#313B6B]">
                <span className="font-bold text-[#0E7490] dark:text-[#38BDF8]">1. Deterministic Observation:</span>{' '}
                Astronomical longitudes, Ayanamsa offsets, and numerological reductions run on transparent, reproducible algorithms.
              </div>
              <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#222A4A] p-3.5 border border-[#E5DFD2] dark:border-[#313B6B]">
                <span className="font-bold text-[#755A2A] dark:text-[#C5A46D]">2. Traditional Citations:</span>{' '}
                Interpretations link directly to chapter-and-verse passages from primary texts rather than vague generalizations.
              </div>
              <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#222A4A] p-3.5 border border-[#E5DFD2] dark:border-[#313B6B]">
                <span className="font-bold text-[#0F766E] dark:text-[#34D399]">3. Empirical & Ethical Boundaries:</span>{' '}
                We never fabricate missing data, diagnose medical conditions, or claim deterministic fate from palm or facial traits.
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onEnter}
              className="flex-1 min-h-[48px] px-6 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
            >
              <span>Enter Observatory</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {onAuth && (
              <button
                type="button"
                onClick={onAuth}
                className="min-h-[48px] px-5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-[#171B35] dark:text-[#F8F6F0] font-semibold text-sm hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
              >
                Sign In / Admin Setup
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const MODULE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Orbit,
  Sparkles,
  Compass,
  Calendar,
  Brain,
  BookOpen,
  Layers,
  MessageSquareText,
};

export function HomeDashboardView({
  activeProfile,
  panchang,
  savedReports,
  booksCount,
  passagesCount,
  cms,
  modules,
  onNavigate,
  onLaunchGoal,
  onOpenCitation,
}: {
  activeProfile: BirthProfileInput;
  panchang: PanchangResult | null;
  savedReports: SavedReport[];
  booksCount: number;
  passagesCount: number;
  cms: CmsContentConfig;
  modules: DynamicModuleConfig[];
  onNavigate: (s: ScreenId) => void;
  onLaunchGoal: (goalId: string) => void;
  onOpenCitation: (cid: string) => void;
}) {
  const domainModules = modules
    .filter((m) => m.enabled && (m.category === 'domain' || m.screenId === 'explore'))
    .slice(0, 6);

  const futureTimeline = (activeProfile.timeline || []).filter((t) => t.era === 'future');

  return (
    <div className="space-y-6">
      {/* Hero Signature Multi-System Banner (CMS Driven) */}
      <section className="rounded-3xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#171B35] text-white p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#C5A46D]">
            {cms.heroTagline} · {activeProfile.name} ({activeProfile.profileType || 'personal'}) · {activeProfile.city}
          </div>
          <h2 className="font-display text-3xl lg:text-4xl font-bold leading-tight">
            {cms.heroTitle}
          </h2>
          <p className="text-sm text-[#D8D4E6] max-w-2xl leading-relaxed">
            {cms.heroSubtitle}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="min-h-[44px] px-5 rounded-xl bg-[#C5A46D] text-[#171B35] font-bold text-sm inline-flex items-center gap-2 hover:bg-[#d4b681] transition-colors cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Launch Intent-Driven Report</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ask')}
              className="min-h-[44px] px-5 rounded-xl border border-[#C5A46D]/50 text-white font-semibold text-sm inline-flex items-center gap-2 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <MessageSquareText className="w-4 h-4" />
              <span>Ask the Library</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('onboarding')}
              className="min-h-[44px] px-4 rounded-xl border border-white/20 text-[#D8D4E6] text-xs font-semibold hover:bg-white/10 transition-colors cursor-pointer"
            >
              Personalize Depth
            </button>
          </div>
        </div>
        <div className="lg:col-span-4 flex justify-center">
          <HeroCelestialAstrolabe className="w-full max-w-[260px]" />
        </div>
      </section>

      {/* Personalized Goal Quick-Launch Widget */}
      {cms.dashboardWidgets.showGoalsCard && (
        <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D] flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" />
                <span>Start From Your Goal (Automatic Domain Selection)</span>
              </div>
              <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] mt-0.5">
                Pick a concrete question — Cosmic Intelligence selects only relevant engines and labels verified vs. uncertain inputs.
              </p>
            </div>
            {activeProfile.goals && activeProfile.goals.length > 0 && (
              <span className="text-xs font-semibold text-[#0F766E] dark:text-[#34D399]">
                Profile Goals: {activeProfile.goals.slice(0, 2).join(' · ')}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {GOAL_BLUEPRINTS.slice(0, 6).map((bp) => (
              <button
                key={bp.id}
                type="button"
                onClick={() => onLaunchGoal(bp.id)}
                className="rounded-xl border border-[#EEE8DC] dark:border-[#2C345E] bg-[#F8F6F0]/70 dark:bg-[#161B34] hover:border-[#6957A5] dark:hover:border-[#C5A46D] p-3 text-left transition-colors cursor-pointer"
              >
                <div className="font-semibold text-xs text-[#171B35] dark:text-white flex items-center justify-between gap-1">
                  <span>{bp.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#6957A5] dark:text-[#C5A46D] shrink-0" />
                </div>
                <div className="text-[11px] text-[#5A5C6E] dark:text-[#9E9AB6] mt-1">
                  Modules: {bp.defaultDomains.join(', ')}
                </div>
              </button>
            ))}
          </div>
          {futureTimeline.length > 0 && (
            <div className="pt-2 border-t border-[#EEE8DC] dark:border-[#262E54] text-xs text-[#5A5C6E] dark:text-[#C5C2D4]">
              <strong>Upcoming Profile Milestone:</strong> {futureTimeline[0].dateOrPeriod} — {futureTimeline[0].title}
            </div>
          )}
        </section>
      )}

      {/* Daily Verse + Panchang Snapshot (Controlled by CMS Widget toggles) */}
      {(cms.dashboardWidgets.showDailyVerse || cms.dashboardWidgets.showPanchang) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {cms.dashboardWidgets.showDailyVerse && (
            <div
              className={`${
                cms.dashboardWidgets.showPanchang ? 'lg:col-span-7' : 'lg:col-span-12'
              } rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-3`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
                  Daily Canonical Anchor · Bhagavad Gita 2.47
                </span>
                <button
                  type="button"
                  onClick={() => onOpenCitation('GITA-2-47')}
                  className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
                >
                  [GITA-2-47]
                </button>
              </div>
              <p className="font-devanagari text-lg text-[#171B35] dark:text-[#F8F6F0]">
                कर्मण्येवाधिकारस्ते मा फलेषु कदाचन । मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥
              </p>
              <p className="text-sm text-[#252633] dark:text-[#D9D6E6] leading-relaxed">
                “Your jurisdiction extends strictly to deliberate action itself, never to unilateral control over outcomes.” Paired with empirical Locus of Control research, process discipline outperforms outcome anxiety.
              </p>
            </div>
          )}

          {cms.dashboardWidgets.showPanchang && (
            <div
              className={`${
                cms.dashboardWidgets.showDailyVerse ? 'lg:col-span-5' : 'lg:col-span-12'
              } rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-3`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0E7490] dark:text-[#38BDF8]">
                  Today’s Ephemeris & Panchang
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('panchang')}
                  className="text-xs font-semibold text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
                >
                  Full Panchang
                </button>
              </div>
              {panchang ? (
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-3">
                    <div className="text-[#5A5C6E] dark:text-[#9E9AB6]">Tithi & Paksha</div>
                    <div className="font-semibold text-sm text-[#171B35] dark:text-white mt-0.5">
                      {panchang.tithi.paksha} {panchang.tithi.name}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-3">
                    <div className="text-[#5A5C6E] dark:text-[#9E9AB6]">Nakshatra</div>
                    <div className="font-semibold text-sm text-[#171B35] dark:text-white mt-0.5">
                      {panchang.nakshatra.name} (P{panchang.nakshatra.pada})
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-3">
                    <div className="text-[#5A5C6E] dark:text-[#9E9AB6]">Sunrise / Sunset</div>
                    <div className="font-mono-tabular font-semibold text-sm text-[#171B35] dark:text-white mt-0.5">
                      {panchang.sunrise} · {panchang.sunset}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-3">
                    <div className="text-[#5A5C6E] dark:text-[#9E9AB6]">Abhijit Muhurat</div>
                    <div className="font-mono-tabular font-semibold text-sm text-[#0F766E] dark:text-[#34D399] mt-0.5">
                      {panchang.auspiciousWindows[1]?.start}–{panchang.auspiciousWindows[1]?.end}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#5A5C6E]">Loading ephemeris...</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Dynamic Active Modules */}
      {cms.dashboardWidgets.showRecommendedModules && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl font-bold text-[#171B35] dark:text-[#F8F6F0]">
              Active Observatory Modules
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('trust')}
              className="text-xs font-semibold text-[#6957A5] dark:text-[#C5A46D] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Methodology & Ethics</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {domainModules.map((mod) => {
              const Icon = MODULE_ICON_MAP[mod.iconName] || Orbit;
              const sub =
                mod.screenId === 'explore'
                  ? `${booksCount} indexed volumes · ${passagesCount} passages`
                  : mod.subtitle;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onNavigate(mod.screenId)}
                  className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 text-left hover:border-[#6957A5] dark:hover:border-[#C5A46D] transition-colors cursor-pointer flex items-start gap-3.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EEE8DC] dark:bg-[#222A4A] flex items-center justify-center text-[#171B35] dark:text-[#C5A46D] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-base text-[#171B35] dark:text-white">{mod.title}</span>
                      {mod.minTier !== 'seeker' && (
                        <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-[#C5A46D]/20 text-[#755A2A] dark:text-[#C5A46D]">
                          {mod.minTier}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] mt-1">{sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Saved Reports Preview */}
      {savedReports.length > 0 && (
        <section className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-[#F8F6F0]">
              Recent Workspace Reports
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="text-xs font-semibold text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
            >
              Open Workspace
            </button>
          </div>
          <div className="divide-y divide-[#EEE8DC] dark:divide-[#2C345E]">
            {savedReports.slice(0, 3).map((rep) => (
              <div key={rep.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-sm text-[#171B35] dark:text-white">{rep.title}</div>
                  <div className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] mt-0.5">
                    {rep.type} · {rep.systems.join(', ')}
                    {rep.methodologyVersion ? ` · Method v${rep.methodologyVersion}` : ''}
                  </div>
                </div>
                <span className="font-mono text-xs text-[#755A2A] dark:text-[#C5A46D] shrink-0">
                  {rep.citationIds.length} citations
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {cms.footerDisclaimer && (
        <p className="text-[11px] text-center text-[#5A5C6E] dark:text-[#9E9AB6] pt-2">
          {cms.footerDisclaimer}
        </p>
      )}
    </div>
  );
}

const LIBRARY_DOMAINS: { id: DomainId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Traditions' },
  { id: 'scriptures', label: 'Vedas & Gita' },
  { id: 'astrology', label: 'Jyotish' },
  { id: 'lalkitab', label: 'Lal Kitab' },
  { id: 'vastu', label: 'Vastu' },
  { id: 'numerology', label: 'Numerology' },
  { id: 'samudrika', label: 'Samudrika' },
  { id: 'panchang', label: 'Muhurta' },
  { id: 'gemstones', label: 'Ratna' },
  { id: 'psychology', label: 'Psychology' },
];

export function KnowledgeLibraryView({
  books,
  bookmarks,
  onToggleBookmark,
  onOpenCitation,
}: {
  books: KnowledgeBook[];
  bookmarks: string[];
  onToggleBookmark: (cid: string) => void;
  onOpenCitation: (cid: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState<DomainId | 'all'>('all');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [insufficient, setInsufficient] = useState(false);
  const [selectedPassage, setSelectedPassage] = useState<KnowledgePassage | null>(null);
  const [loading, setLoading] = useState(false);

  const runSearch = async (qStr: string, dom: DomainId | 'all') => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/v1/knowledge/search?q=${encodeURIComponent(qStr)}&domain=${encodeURIComponent(dom)}`
      );
      const data = await res.json();
      setResults(data.results || []);
      setInsufficient(Boolean(data.insufficientEvidence));
      if (data.results?.length > 0 && !selectedPassage) {
        setSelectedPassage(data.results[0].passage);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch(query, domain);
  }, [domain]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query, domain);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A5C6E]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Sanskrit concepts, Vimshottari Dasha, Ishanya, Gollwitzer habits..."
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-sm text-[#171B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6957A5]"
            />
          </div>
          <button
            type="submit"
            className="h-11 px-5 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-sm font-semibold hover:opacity-95 cursor-pointer shrink-0"
          >
            {loading ? 'Searching...' : 'Hybrid Search'}
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {LIBRARY_DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDomain(d.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                domain === d.id
                  ? 'bg-[#6957A5] text-white'
                  : 'bg-[#EEE8DC] dark:bg-[#222A4A] text-[#252633] dark:text-[#D5D2E3] hover:bg-[#DDD6C7]'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {books
          .filter((b) => b.status === 'approved_published' && (domain === 'all' || b.domain === domain))
          .slice(0, 4)
          .map((book) => (
            <div
              key={book.id}
              className="rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-4 space-y-1.5"
            >
              <div className="text-[11px] font-mono text-[#755A2A] dark:text-[#C5A46D]">
                {book.tradition} · {book.chunkCount} chunks
              </div>
              <div className="font-display text-lg font-bold text-[#171B35] dark:text-white leading-snug">
                {book.title}
              </div>
              {book.sanskritTitle && (
                <div className="font-devanagari text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">{book.sanskritTitle}</div>
              )}
              <div className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] line-clamp-2">{book.summary}</div>
            </div>
          ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-3">
          <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-[#F8F6F0]">
            Indexed Passages ({results.length})
          </h3>
          {insufficient ? (
            <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-[#171B35] dark:text-[#F8F6F0]">
              Insufficient evidence in approved library passages for “{query}”. Try broader domain terms or check the Admin Ingestion Lab.
            </div>
          ) : (
            results.map((item) => {
              const p = item.passage;
              const active = selectedPassage?.citationId === p.citationId;
              return (
                <button
                  key={p.citationId}
                  type="button"
                  onClick={() => setSelectedPassage(p)}
                  className={`w-full text-left rounded-2xl border p-4 transition-colors cursor-pointer space-y-1.5 ${
                    active
                      ? 'border-[#6957A5] bg-[#6957A5]/8 dark:bg-[#6957A5]/20 dark:border-[#C5A46D]'
                      : 'border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] hover:border-[#6957A5]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#6957A5] dark:text-[#C5A46D]">
                    <span>[{p.citationId}]</span>
                    {query && <span>Score {item.combinedScore.toFixed(2)}</span>}
                  </div>
                  <div className="font-semibold text-sm text-[#171B35] dark:text-white">{p.bookTitle}</div>
                  <div className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8] line-clamp-2">{p.englishText}</div>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-7">
          {selectedPassage ? (
            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-[#EEE8DC] dark:border-[#2C345E] pb-4">
                <div>
                  <div className="text-xs font-mono text-[#6957A5] dark:text-[#C5A46D]">
                    [{selectedPassage.citationId}] · {selectedPassage.chapter} · {selectedPassage.verseOrSection}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#171B35] dark:text-white mt-1">
                    {selectedPassage.bookTitle}
                  </h3>
                  <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
                    {selectedPassage.author} · {selectedPassage.tradition}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleBookmark(selectedPassage.citationId)}
                  className="min-h-[40px] px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#EEE8DC] dark:hover:bg-[#222A4A] cursor-pointer"
                >
                  <BookMarked className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D]" />
                  <span>{bookmarks.includes(selectedPassage.citationId) ? 'Bookmarked' : 'Save Verse'}</span>
                </button>
              </div>

              {selectedPassage.sanskritDevanagari && (
                <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-4 space-y-2 border border-[#E5DFD2] dark:border-[#2C345E]">
                  <p className="font-devanagari text-xl leading-relaxed text-[#171B35] dark:text-[#F8F6F0]">
                    {selectedPassage.sanskritDevanagari}
                  </p>
                  {selectedPassage.iastTransliteration && (
                    <p className="text-xs italic text-[#755A2A] dark:text-[#C5A46D]">
                      {selectedPassage.iastTransliteration}
                    </p>
                  )}
                </div>
              )}

              <ThreeLensCard
                lens={{
                  observation: selectedPassage.englishText,
                  traditional: selectedPassage.traditionalCommentary,
                  evidence: selectedPassage.evidenceContext,
                }}
                citationIds={[selectedPassage.citationId]}
                onOpenCitation={onOpenCitation}
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-8 text-center text-sm text-[#5A5C6E]">
              Select a passage to open the bilingual editorial reader.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function AskLibraryView({
  activeProfile,
  authToken,
  defaultLanguage,
  defaultDepth,
  defaultAnalytical,
  flags,
  onOpenCitation,
}: {
  activeProfile: BirthProfileInput;
  authToken: string | null;
  defaultLanguage: SupportedLanguage;
  defaultDepth: ExplanationLevel;
  defaultAnalytical: boolean;
  flags: FeatureFlagsConfig;
  onOpenCitation: (cid: string) => void;
}) {
  const [question, setQuestion] = useState('');
  const [domain, setDomain] = useState<DomainId | 'all'>('all');
  const [language, setLanguage] = useState<SupportedLanguage>(defaultLanguage);
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>(defaultDepth);
  const [analyticalMode, setAnalyticalMode] = useState<boolean>(defaultAnalytical);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      timestamp: new Date().toISOString(),
      content:
        'Ask any question grounded in our indexed texts (Vedic scriptures, Parashari Jyotish, Lal Kitab, Vastu Shastra, Numerology, Samudrika, or Big Five Behavioral Science). Every claim returns clickable source citation IDs or states clearly when evidence is insufficient.',
      citations: [],
    },
  ]);
  const [sending, setSending] = useState(false);

  const samplePrompts = [
    'How does Vimshottari Dasha work in Brihat Parashara Hora Shastra?',
    'What is the methodological difference between Parashari Jyotish and Lal Kitab?',
    'What does empirical science say about palmistry and Big Five traits?',
    'Which lottery numbers should I play next Friday?',
  ];

  const submitQuestion = async (qText: string) => {
    const trimmed = qText.trim();
    if (!trimmed || sending) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');
    setSending(true);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/v1/chat/messages', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          question: trimmed,
          domain,
          activeProfileSummary: `${activeProfile.name} (${activeProfile.city})`,
          explanationLevel,
          analyticalMode,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            timestamp: new Date().toISOString(),
            content: `AI synthesis could not complete: ${data.error || 'Upstream error'}. Retrieved library passages remain inspectable below.`,
            error: data.error,
            citations: data.retrievedPassages || [],
          },
        ]);
      } else {
        setMessages((prev) => [...prev, data as ChatMessage]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          timestamp: new Date().toISOString(),
          content: err instanceof Error ? err.message : 'Network error reaching research assistant.',
          error: 'Network error',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#5A5C6E] dark:text-[#C5C2D4]">
          Strict citation verification · Reading depth & Analytical controls
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Scope question to collection"
            value={domain}
            onChange={(e) => setDomain(e.target.value as DomainId | 'all')}
            className="h-9 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A] px-2.5 text-xs font-semibold"
          >
            {LIBRARY_DOMAINS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Explanation Depth"
            value={explanationLevel}
            onChange={(e) => setExplanationLevel(e.target.value as ExplanationLevel)}
            className="h-9 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A] px-2.5 text-xs font-semibold"
          >
            <option value="simple">Simple</option>
            <option value="standard">Standard</option>
            <option value="advanced">Advanced</option>
            <option value="expert">Expert</option>
          </select>
          <select
            aria-label="Language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
            className="h-9 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A] px-2.5 text-xs font-semibold"
          >
            {flags.enabledLanguages.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          {flags.enableAnalyticalMode && (
            <button
              type="button"
              onClick={() => setAnalyticalMode((a) => !a)}
              className={`h-9 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border ${
                analyticalMode
                  ? 'bg-[#0F766E] border-[#0F766E] text-white'
                  : 'border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#222A4A]'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Analytical</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {samplePrompts.map((sp) => (
          <button
            key={sp}
            type="button"
            onClick={() => submitQuestion(sp)}
            className="text-xs px-3 py-1.5 rounded-full border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] hover:border-[#6957A5] dark:hover:border-[#C5A46D] cursor-pointer text-left"
          >
            {sp}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-2xl border p-5 space-y-3 ${
              msg.role === 'user'
                ? 'bg-[#171B35] text-white border-[#171B35] ml-auto max-w-2xl'
                : msg.insufficientEvidence
                  ? 'bg-amber-500/10 border-amber-500/40 text-[#252633] dark:text-[#F8F6F0]'
                  : 'bg-white dark:bg-[#1D2240] border-[#DDD6C7] dark:border-[#2C345E]'
            }`}
          >
            {msg.error && (
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{msg.error}</span>
              </div>
            )}

            <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>

            {msg.threeLensBreakdown && <ThreeLensCard lens={msg.threeLensBreakdown} />}

            {msg.citations && msg.citations.length > 0 && (
              <div className="pt-2 border-t border-[#EEE8DC] dark:border-[#2C345E] space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#755A2A] dark:text-[#C5A46D]">
                  Verified Source Citations (Click to inspect passage)
                </div>
                <div className="flex flex-wrap gap-2">
                  {msg.citations.map((cit) => (
                    <button
                      key={cit.citationId}
                      type="button"
                      onClick={() => onOpenCitation(cit.citationId)}
                      className="text-xs px-3 py-1.5 rounded-xl bg-[#EEE8DC] dark:bg-[#222A4A] text-[#171B35] dark:text-[#C5A46D] hover:bg-[#6957A5] hover:text-white transition-colors cursor-pointer font-mono"
                    >
                      [{cit.citationId}] {cit.bookTitle}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitQuestion(question);
        }}
        className="flex gap-2.5 pt-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about classical texts, astrological frameworks, Vastu, or psychology..."
          className="flex-1 h-12 px-4 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] text-sm focus:outline-none focus:ring-2 focus:ring-[#6957A5]"
        />
        <button
          type="submit"
          disabled={sending || !question.trim()}
          className="h-12 px-5 rounded-xl bg-[#6957A5] text-white font-semibold text-sm inline-flex items-center gap-2 hover:bg-[#574691] disabled:opacity-50 cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
          <span>{sending ? 'Grounding...' : 'Ask'}</span>
        </button>
      </form>
    </div>
  );
}
