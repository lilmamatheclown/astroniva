export type ThemeMode = 'light' | 'dark';

export type LensType = 'observation' | 'traditional' | 'evidence';

export type AyanamsaSystem = 'lahiri' | 'raman' | 'kp';
export type ChartStyle = 'north' | 'south';
export type NumerologyRulePack = 'pythagorean-v1' | 'chaldean-v1';
export type BirthTimeAccuracy = 'exact' | 'approximate' | 'unknown';

export type DomainId =
  | 'astrology'
  | 'numerology'
  | 'vastu'
  | 'palmistry'
  | 'samudrika'
  | 'lalkitab'
  | 'psychology'
  | 'panchang'
  | 'gemstones'
  | 'scriptures';

export type ScreenId =
  | 'welcome'
  | 'auth'
  | 'onboarding'
  | 'home'
  | 'explore'
  | 'ask'
  | 'astrology'
  | 'numerology'
  | 'vastu'
  | 'palmistry'
  | 'samudrika'
  | 'lalkitab'
  | 'psychology'
  | 'panchang'
  | 'compatibility'
  | 'gemstones'
  | 'studio'
  | 'workspace'
  | 'settings'
  | 'plans'
  | 'support'
  | 'trust'
  | 'help'
  | 'admin';

export type ProfileType = 'personal' | 'professional' | 'business' | 'family' | 'project';
export type ExplanationLevel = 'simple' | 'standard' | 'advanced' | 'expert';
export type SupportedLanguage = 'English' | 'Hindi' | 'Bilingual';
export type InputCertainty = 'verified' | 'user_assumption' | 'estimated' | 'missing';

export interface TimelineEvent {
  id: string;
  era: 'past' | 'present' | 'future';
  dateOrPeriod: string;
  title: string;
  category: 'career' | 'education' | 'relationship' | 'business' | 'relocation' | 'health_wellness' | 'milestone';
  notes: string;
  sourceType: 'user_recorded' | 'user_goal';
}

export interface BirthProfileInput {
  id?: string;
  ownerUserId?: string;
  profileType?: ProfileType;
  name: string;
  dateOfBirth: string; // YYYY-MM-DD
  timeOfBirth: string; // HH:MM
  timeAccuracy: BirthTimeAccuracy;
  city: string;
  latitude: number;
  longitude: number;
  timezoneOffsetHours: number;
  currentLocation?: string;
  ayanamsa?: AyanamsaSystem;
  chartStyle?: ChartStyle;
  preferredLanguage?: SupportedLanguage;
  explanationLevel?: ExplanationLevel;
  analyticalMode?: boolean;
  occupation?: string;
  professionalBackground?: string;
  education?: string;
  businessContext?: string;
  relationshipStatus?: string;
  currentChallenges?: string;
  values?: string[];
  goals?: string[];
  missionVision?: string;
  constraints?: string;
  availableResources?: string;
  timeline?: TimelineEvent[];
}

export interface PlanetPosition {
  id: string;
  name: string;
  sanskritName: string;
  symbol: string;
  longitude: number; // 0..360 sidereal
  signIndex: number; // 0..11
  signName: string;
  signSanskrit: string;
  degreeInSign: number;
  degreeFormatted: string;
  nakshatraIndex: number;
  nakshatraName: string;
  pada: number;
  house: number; // 1..12
  retrograde: boolean;
  dignity: 'Exalted' | 'Own Sign' | 'Friendly' | 'Neutral' | 'Debilitated';
}

export interface HouseInfo {
  houseNumber: number;
  signIndex: number;
  signName: string;
  signSanskrit: string;
  lord: string;
  planets: string[];
  karaka: string;
  themes: string[];
}

export interface DashaPeriod {
  planet: string;
  sanskrit: string;
  startDate: string;
  endDate: string;
  years: number;
  isCurrent: boolean;
  antardashas: {
    planet: string;
    startDate: string;
    endDate: string;
    isCurrent: boolean;
  }[];
}

export interface YogaMatch {
  name: string;
  sanskrit: string;
  present: boolean;
  planetsInvolved: string[];
  traditionalNote: string;
  sourceRef: string;
}

export interface AstrologyCalculationResult {
  engineVersion: string;
  calculationHash: string;
  generatedAt: string;
  profile: BirthProfileInput;
  ayanamsaSystem: AyanamsaSystem;
  ayanamsaDegrees: number;
  julianDay: number;
  ascendant: {
    longitude: number;
    signIndex: number;
    signName: string;
    signSanskrit: string;
    degreeFormatted: string;
    nakshatraName: string;
    pada: number;
  };
  moonSign: string;
  sunSign: string;
  janmaNakshatra: string;
  planets: PlanetPosition[];
  houses: HouseInfo[];
  dashas: DashaPeriod[];
  yogas: YogaMatch[];
  mangalDosha: {
    present: boolean;
    housePlaced: number;
    cancelled: boolean;
    explanation: string;
  };
  timeSensitivityNotice: string;
}

export interface KootaItem {
  name: string;
  maxPoints: number;
  scoredPoints: number;
  personAValue: string;
  personBValue: string;
  note: string;
}

export interface CompatibilityResult {
  engineVersion: string;
  personA: AstrologyCalculationResult;
  personB: AstrologyCalculationResult;
  ashtakootaTotal: number;
  ashtakootaMax: number;
  kootas: KootaItem[];
  mangalSummary: string;
  numerologyHarmony: {
    lifePathA: number;
    lifePathB: number;
    harmonyScore: number;
    summary: string;
  };
  behavioralComplementarity: string;
}

export interface NumerologyCalculationResult {
  engineVersion: string;
  rulePack: NumerologyRulePack;
  calculationHash: string;
  fullName: string;
  dateOfBirth: string;
  targetYear: number;
  targetMonth: number;
  coreNumbers: {
    lifePath: { value: number; rawSum: number; steps: string; archetype: string };
    expression: { value: number; rawSum: number; steps: string; archetype: string };
    soulUrge: { value: number; rawSum: number; steps: string; archetype: string };
    personality: { value: number; rawSum: number; steps: string; archetype: string };
    birthday: { value: number; steps: string; archetype: string };
    personalYear: { value: number; steps: string; theme: string };
    personalMonth: { value: number; steps: string; theme: string };
  };
  letterMatrix: {
    char: string;
    digit: number;
    isVowel: boolean;
  }[];
  loShuGrid: {
    cells: { digit: number; count: number; label: string; element: string }[];
    arrowsOfStrength: string[];
    missingNumbers: number[];
    reflectiveNotes: string[];
  };
}

export interface PanchangResult {
  date: string;
  city: string;
  latitude: number;
  longitude: number;
  sunrise: string;
  sunset: string;
  vara: { name: string; sanskrit: string; ruler: string };
  tithi: { name: string; paksha: 'Shukla' | 'Krishna'; number: number; endTimeApprox: string };
  nakshatra: { name: string; pada: number; ruler: string };
  yoga: { name: string; quality: string };
  karana: { name: string; nature: string };
  auspiciousWindows: { name: string; start: string; end: string; purpose: string }[];
  cautionaryWindows: { name: string; start: string; end: string; note: string }[];
  choghadiyaDay: { slot: number; name: string; quality: 'Amrit' | 'Shubh' | 'Labh' | 'Char' | 'Rog' | 'Kaal' | 'Udveg'; start: string; end: string }[];
  muhuratRecommendations: {
    date: string;
    tithi: string;
    nakshatra: string;
    score: number;
    suitableFor: string[];
  }[];
}

export type CompassDirection = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' | 'Center';

export interface VastuRoomPlacement {
  room: string;
  direction: CompassDirection;
}

export interface VastuAssessmentResult {
  propertyType: 'Residential' | 'Commercial' | 'Workspace';
  entranceDirection: CompassDirection;
  bearingDegrees: number;
  overallHarmonyScore: number;
  elementBalance: {
    element: 'Akasha' | 'Vayu' | 'Agni' | 'Jala' | 'Prithvi';
    english: string;
    percentage: number;
    status: 'Balanced' | 'Excess' | 'Deficit';
  }[];
  zoneEvaluations: {
    direction: CompassDirection;
    deityOrRegent: string;
    element: string;
    assignedRooms: string[];
    status: 'Aligned' | 'Moderate' | 'Needs Adjustment';
    traditionalRule: string;
    nonStructuralRemedy: string;
    environmentalNote: string;
  }[];
}

export interface BigFiveResult {
  scores: {
    trait: 'Openness' | 'Conscientiousness' | 'Extraversion' | 'Agreeableness' | 'Emotional Stability';
    score: number; // 0..100
    band: 'High' | 'Balanced' | 'Reflective';
    strength: string;
    growthEdge: string;
  }[];
  limitationsNotice: string;
  habitPlan: {
    cue: string;
    routine: string;
    reward: string;
    implementationIntention: string;
  };
}

export type RightsScope = 'public_domain' | 'private_licensed' | 'research_only';
export type SourceReliability = 'primary_canonical' | 'critical_edition' | 'modern_commentary' | 'peer_reviewed' | 'unverified_upload';
export type BookStatus = 'pending_ocr' | 'needs_review' | 'approved_published' | 'rejected' | 'archived' | 'failed';

export interface KnowledgeBook {
  id: string;
  title: string;
  sanskritTitle?: string;
  author: string;
  publisher?: string;
  edition?: string;
  tradition: string;
  domain: DomainId;
  collectionId?: string;
  language: 'Sanskrit' | 'English' | 'Hindi' | 'Urdu-Hindi' | 'Bilingual';
  rightsScope: RightsScope;
  status: BookStatus;
  sha256: string;
  ocrConfidence: number; // 0..1
  chunkCount: number;
  yearOrEra: string;
  summary: string;
  sourceReliability?: SourceReliability;
  fileFormat?: 'txt' | 'md' | 'json' | 'pdf' | 'docx' | 'epub';
  processingError?: string;
  createdAt: string;
}

export interface KnowledgePassage {
  citationId: string;
  bookId: string;
  bookTitle: string;
  author: string;
  domain: DomainId;
  tradition: string;
  chapter: string;
  verseOrSection: string;
  sanskritDevanagari?: string;
  iastTransliteration?: string;
  englishText: string;
  traditionalCommentary: string;
  evidenceContext: string;
  keywords: string[];
  rightsScope: RightsScope;
  ocrConfidence: number;
}

export interface KnowledgeGraphNode {
  id: string;
  label: string;
  type: 'concept' | 'book' | 'planet' | 'element' | 'principle';
  domain: DomainId;
  citationCount: number;
}

export interface KnowledgeGraphEdge {
  source: string;
  target: string;
  relation: string;
  citationId: string;
}

export interface SearchResultItem {
  passage: KnowledgePassage;
  bm25Score: number;
  semanticScore: number;
  combinedScore: number;
  matchedTerms: string[];
}

export interface RetrievedSearchResponse {
  query: string;
  insufficientEvidence: boolean;
  threshold: number;
  results: SearchResultItem[];
  totalCorpusPassages: number;
}

export interface ThreeLensContent {
  observation: string;
  traditional: string;
  evidence: string;
}

export interface CombinedAnalysisResponse {
  id: string;
  createdAt: string;
  profileName: string;
  selectedSystems: DomainId[];
  convergences: {
    theme: string;
    systemsAgreeing: DomainId[];
    summary: string;
    citationIds: string[];
  }[];
  methodologicalTensions: {
    topic: string;
    systemA: string;
    systemB: string;
    explanation: string;
  }[];
  threeLensSummary: ThreeLensContent;
  perDomainInsights: {
    domain: DomainId;
    title: string;
    observation: string;
    traditional: string;
    evidence: string;
    citationIds: string[];
  }[];
  actionablePlan: {
    timeframe: string;
    action: string;
    rationale: string;
  }[];
  citations: KnowledgePassage[];
  aiSynthesisUsed: boolean;
  aiSynthesisError?: string;
  modularReport?: ModularReportPayload;
}

export interface ChatCitation {
  citationId: string;
  bookTitle: string;
  chapter: string;
  verseOrSection: string;
  snippet: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  insufficientEvidence?: boolean;
  citations?: ChatCitation[];
  threeLensBreakdown?: ThreeLensContent;
  modelUsed?: string;
  error?: string;
}

export type ProvenanceLabel =
  | 'Calculated result'
  | 'Retrieved source information'
  | 'Traditional interpretation'
  | 'Psychological reflection'
  | 'User-provided information'
  | 'Evidence-based information'
  | 'Hypothetical scenario'
  | 'Uncertain or approximate result';

export type ReportSectionId =
  | 'executive_summary'
  | 'user_profile_inputs'
  | 'main_question'
  | 'relevant_systems'
  | 'domain_analysis'
  | 'cross_domain'
  | 'strengths_resources'
  | 'challenges_constraints'
  | 'current_situation'
  | 'historical_context'
  | 'opportunities'
  | 'risks_limitations'
  | 'short_term_outlook'
  | 'long_term_outlook'
  | 'recommended_actions'
  | 'practical_roadmap'
  | 'personalized_checklist'
  | 'sources_references'
  | 'methodology_uncertainty'
  | 'final_summary';

export type ReportPresetId = 'quick_overview' | 'essential' | 'detailed' | 'advanced' | 'complete' | 'custom';

export interface ModularReportSection {
  id: ReportSectionId;
  title: string;
  provenance: ProvenanceLabel;
  summary: string;
  bullets: string[];
  citationIds?: string[];
  analyticalDetails?: string;
}

export interface InputFieldAssessment {
  field: string;
  label: string;
  value: string;
  certainty: InputCertainty;
  impactNote: string;
}

export interface GoalIntentPlan {
  goalCategory: string;
  question: string;
  expectedOutcome: string;
  recommendedSystems: DomainId[];
  excludedSystems: { domain: DomainId; reason: string }[];
  inclusionRationale: Record<string, string>;
  requiredInputsStatus: InputFieldAssessment[];
  missingEssentialInputs: string[];
  suggestedPreset: ReportPresetId;
}

export interface ModularReportPayload {
  presetId: ReportPresetId;
  explanationLevel: ExplanationLevel;
  analyticalMode: boolean;
  language: SupportedLanguage;
  goalPlan: GoalIntentPlan;
  sections: ModularReportSection[];
  methodologySnapshot: {
    methodologyVersion: string;
    ayanamsa: AyanamsaSystem;
    houseSystem: string;
    numerologyRulePack: NumerologyRulePack;
    promptVersionLabel: string;
    modelUsed: string;
  };
  validationChecks: {
    check: string;
    passed: boolean;
    note: string;
  }[];
  telemetryCostUsd?: number;
  tokensUsed?: number;
}

export interface ReportVersionSnapshot {
  version: number;
  createdAt: string;
  note: string;
  presetId: ReportPresetId;
  explanationLevel: ExplanationLevel;
  summary: string;
  payload?: ModularReportPayload;
}

export interface SavedReport {
  id: string;
  ownerUserId?: string;
  profileId?: string;
  title: string;
  type: 'Combined Analysis' | 'Astrology Kundali' | 'Numerology' | 'Vastu Audit' | 'Compatibility' | 'Research Note';
  createdAt: string;
  summary: string;
  systems: DomainId[];
  citationIds: string[];
  methodologyVersion?: string;
  promptVersionId?: string;
  payload?: unknown;
  versions?: ReportVersionSnapshot[];
}

export interface HabitLogEntry {
  id: string;
  ownerUserId?: string;
  date: string;
  cue: string;
  routine: string;
  completed: boolean;
  reflection: string;
}

export interface AdminAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorRole?: AdminRole;
  action: string;
  target: string;
  detail: string;
}

export interface GoldenEvalResult {
  caseId: string;
  query: string;
  expectedBehavior: 'grounded_citation' | 'insufficient_evidence';
  passed: boolean;
  topScore: number;
  matchedCitationIds: string[];
}

export type AdminRole =
  | 'super_admin'
  | 'admin'
  | 'content_manager'
  | 'knowledge_manager'
  | 'ai_manager'
  | 'support_agent'
  | 'analyst'
  | 'auditor'
  | 'member';

export type PermissionKey =
  | 'admin.dashboard'
  | 'users.read'
  | 'users.write'
  | 'modules.write'
  | 'prompts.write'
  | 'knowledge.write'
  | 'methodology.write'
  | 'plans.write'
  | 'cms.write'
  | 'flags.write'
  | 'roles.write'
  | 'audit.read'
  | 'ai.test'
  | 'support.write';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  planId: PlanTierId;
  status: 'active' | 'suspended';
  preferredLanguage: SupportedLanguage;
  explanationLevel: ExplanationLevel;
  analyticalMode: boolean;
  monthlyReportsUsed: number;
  monthlyAiTokensUsed: number;
  creditsRemaining: number;
  createdAt: string;
  lastActiveAt: string;
}

export type PlanTierId = 'seeker' | 'scholar' | 'institution';

export interface DynamicModuleConfig {
  id: string;
  screenId: ScreenId;
  domainId?: DomainId;
  title: string;
  subtitle: string;
  description: string;
  category: 'observatory' | 'domain' | 'workspace';
  enabled: boolean;
  sortOrder: number;
  requiredInputs: string[];
  optionalInputs: string[];
  dependencies: string[];
  minTier: PlanTierId;
  supportedLanguages: SupportedLanguage[];
  defaultDepth: ExplanationLevel;
  outputSections: ReportSectionId[];
  iconName: string;
}

export interface ReportPresetConfig {
  id: ReportPresetId;
  name: string;
  description: string;
  sections: ReportSectionId[];
  defaultExplanationLevel: ExplanationLevel;
  includeCrossDomain: boolean;
  maxTokensBudget: number;
}

export interface PromptVersionEntry {
  id: string;
  target: 'system_grounded_qa' | 'combined_synthesis' | 'goal_classifier';
  version: number;
  label: string;
  model: string;
  fallbackModel: string;
  temperature: number;
  maxOutputTokens: number;
  retrievalThreshold: number;
  bm25Weight: number;
  semanticWeight: number;
  systemInstruction: string;
  safetyClause: string;
  active: boolean;
  createdBy: string;
  createdAt: string;
  notes: string;
}

export interface MethodologyConfig {
  version: string;
  defaultAyanamsa: AyanamsaSystem;
  astroFramework: 'sidereal';
  houseSystem: 'whole_sign' | 'equal_bhava';
  ephemerisSource: string;
  defaultRulePack: NumerologyRulePack;
  timezoneHandling: 'iana_explicit_offset';
  regionalDefault: string;
  updatedAt: string;
  updatedBy: string;
}

export interface SubscriptionPlanConfig {
  id: PlanTierId;
  name: string;
  audience: string;
  priceMonthlyUsd: number;
  monthlyReportLimit: number;
  dailyAiCitationsLimit: number;
  monthlyTokenLimit: number;
  allowedModules: string[];
  allowPrivateLibrary: boolean;
  allowIngestion: boolean;
  trialDays: number;
  active: boolean;
}

export interface CouponConfig {
  code: string;
  discountPercent: number;
  trialExtensionDays: number;
  maxUses: number;
  usedCount: number;
  active: boolean;
}

export interface CmsContentConfig {
  heroTagline: string;
  heroTitle: string;
  heroSubtitle: string;
  announcementBanner: {
    enabled: boolean;
    tone: 'info' | 'gold' | 'warning';
    text: string;
  };
  onboardingTitle: string;
  onboardingSubtitle: string;
  legalCharterSummary: string;
  faqs: { id: string; question: string; answer: string }[];
  footerDisclaimer: string;
  dashboardWidgets: {
    showPanchang: boolean;
    showDailyVerse: boolean;
    showGoalsCard: boolean;
    showRecommendedModules: boolean;
  };
}

export interface FeatureFlagsConfig {
  maintenanceMode: boolean;
  enableAiSynthesis: boolean;
  enableAnalyticalMode: boolean;
  enableMultiProfileTypes: boolean;
  enableBetaEpistemicGraph: boolean;
  enabledLanguages: SupportedLanguage[];
  rateLimitPerMinute: number;
  maxPromptChars: number;
}

export interface PlatformConfig {
  configVersion: number;
  updatedAt: string;
  updatedBy: string;
  modules: DynamicModuleConfig[];
  reportPresets: ReportPresetConfig[];
  prompts: PromptVersionEntry[];
  methodology: MethodologyConfig;
  plans: SubscriptionPlanConfig[];
  coupons: CouponConfig[];
  cms: CmsContentConfig;
  flags: FeatureFlagsConfig;
  rolePermissions: Record<AdminRole, PermissionKey[]>;
}

export interface ConfigVersionSnapshot {
  version: number;
  savedAt: string;
  savedBy: string;
  summary: string;
  config: PlatformConfig;
}

export interface TelemetryRecord {
  id: string;
  timestamp: string;
  userId: string;
  operation: 'chat_qa' | 'combined_synthesis' | 'eval_run' | 'ingestion';
  module: string;
  model: string;
  promptVersionId: string;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  latencyMs: number;
  status: 'success' | 'failed';
  errorMessage?: string;
}

export interface KnowledgeCollection {
  id: string;
  name: string;
  domain: DomainId;
  description: string;
  defaultRights: RightsScope;
  enabled: boolean;
}

export interface FailedIngestionJob {
  id: string;
  title: string;
  domain: DomainId;
  fileFormat: string;
  rawContent: string;
  error: string;
  attempts: number;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userEmail: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved';
  adminReply?: string;
  createdAt: string;
}

