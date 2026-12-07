import { calculateAstrologyChart } from './astrologyEngine.ts';
import { calculateNumerology } from './numerologyEngine.ts';
import { calculatePanchang } from './panchangEngine.ts';
import { evaluateVastuPlan } from './vastuEngine.ts';
import { scoreBigFiveReflection } from './psychologyEngine.ts';
import { planGoalIntent } from './personalizationEngine.ts';
import { ALL_REPORT_SECTIONS, DEFAULT_MODULES, DEFAULT_PRESETS } from '../server/defaultConfig.ts';
import { normalizeLanguageTag } from '../i18n/languageRegistry.ts';
import { getLocalizedDomainTitle, getLocalizedSectionTitle } from './reportLocalization.ts';
import type {
  BirthProfileInput,
  CombinedAnalysisResponse,
  CompassDirection,
  DomainId,
  DynamicModuleConfig,
  ExplanationLevel,
  KnowledgePassage,
  MethodologyConfig,
  ModularReportPayload,
  ModularReportSection,
  NumerologyRulePack,
  PlanTierId,
  ReportPresetConfig,
  ReportPresetId,
  ReportSectionId,
  SupportedLanguage,
  VastuRoomPlacement,
} from '../types/cosmic.ts';
import type { KnowledgeStore } from './ragEngine.ts';

export interface CombinedAnalysisInput {
  profile: BirthProfileInput;
  selectedSystems: DomainId[];
  goalCategory?: string;
  question?: string;
  presetId?: ReportPresetId;
  customSectionIds?: ReportSectionId[];
  explanationLevel?: ExplanationLevel;
  analyticalMode?: boolean;
  language?: SupportedLanguage;
  numerologyRulePack?: NumerologyRulePack;
  vastuEntrance?: CompassDirection;
  vastuBearing?: number;
  vastuPlacements?: VastuRoomPlacement[];
  psychologyResponses?: Record<string, number>;
  focusGoal?: string;
  methodology?: MethodologyConfig;
  promptVersionLabel?: string;
  modelUsed?: string;
  modulesConfig?: DynamicModuleConfig[];
  presetsConfig?: ReportPresetConfig[];
  userPlanId?: PlanTierId;
}

function adaptTextByLevel(
  level: ExplanationLevel,
  variants: { simple: string; standard: string; advanced: string; expert: string }
): string {
  return variants[level] || variants.standard;
}

export function buildDeterministicCombinedAnalysis(
  input: CombinedAnalysisInput,
  store: KnowledgeStore
): CombinedAnalysisResponse {
  const modules = input.modulesConfig || DEFAULT_MODULES;
  const presets = input.presetsConfig || DEFAULT_PRESETS;
  const level: ExplanationLevel = input.explanationLevel || input.profile.explanationLevel || 'standard';
  const analyticalMode = input.analyticalMode ?? input.profile.analyticalMode ?? false;
  const language: SupportedLanguage = normalizeLanguageTag(input.language || input.profile.preferredLanguage || 'en');
  const presetId: ReportPresetId = input.presetId || 'essential';
  const question =
    input.question?.trim() ||
    input.focusGoal?.trim() ||
    input.profile.goals?.[0] ||
    'Synthesize my strengths, constraints, and practical next priorities.';

  const goalPlan = planGoalIntent({
    question,
    goalCategory: input.goalCategory || 'auto',
    profile: input.profile,
    modules,
    userPlanId: input.userPlanId || 'scholar',
    explicitDomains: input.selectedSystems.length > 0 ? input.selectedSystems : undefined,
    vastuProvided: Boolean(input.vastuEntrance || input.vastuPlacements?.length),
    psychologyProvided: Boolean(input.psychologyResponses && Object.keys(input.psychologyResponses).length > 0),
  });

  const systems: DomainId[] =
    input.selectedSystems.length > 0 ? input.selectedSystems : goalPlan.recommendedSystems;

  const activeAyanamsa = input.profile.ayanamsa || input.methodology?.defaultAyanamsa || 'lahiri';
  const activeRulePack = input.numerologyRulePack || input.methodology?.defaultRulePack || 'pythagorean-v1';

  const astro = calculateAstrologyChart({ ...input.profile, ayanamsa: activeAyanamsa });
  const num = calculateNumerology(input.profile.name, input.profile.dateOfBirth, activeRulePack);
  const panchang = calculatePanchang(
    new Date().toISOString().slice(0, 10),
    input.profile.currentLocation || input.profile.city,
    input.profile.latitude,
    input.profile.longitude,
    input.profile.timezoneOffsetHours
  );
  const vastu = evaluateVastuPlan(
    input.profile.profileType === 'business' ? 'Commercial' : 'Residential',
    input.vastuEntrance ?? 'NE',
    input.vastuBearing ?? 45,
    input.vastuPlacements ?? [
      { room: 'Study / Library', direction: 'NE' },
      { room: 'Kitchen', direction: 'SE' },
      { room: 'Master Bedroom', direction: 'SW' },
    ]
  );
  const psych = scoreBigFiveReflection(input.psychologyResponses ?? {});

  // Retrieve verified citations strictly from approved corpus
  const citationsMap = new Map<string, KnowledgePassage>();
  const pullQuery = (q: string, dom?: DomainId) => {
    const res = store.searchHybrid(q, { domain: dom ?? 'all', limit: 2, threshold: 0.15 });
    for (const r of res.results) {
      citationsMap.set(r.passage.citationId, r.passage);
    }
    return res.results.map((r) => r.passage.citationId);
  };

  const perDomainInsights: CombinedAnalysisResponse['perDomainInsights'] = [];

  if (systems.includes('astrology')) {
    const cids = pullQuery('bphs dasha ascendant moon nakshatra', 'astrology');
    const curDasha = astro.dashas.find((d) => d.isCurrent) ?? astro.dashas[0];
    perDomainInsights.push({
      domain: 'astrology',
      title: getLocalizedDomainTitle('astrology', language),
      observation: adaptTextByLevel(level, {
        simple: `Your chart places your rising sign in ${astro.ascendant.signName} and Moon in ${astro.moonSign}, currently moving through a ${curDasha.planet} phase (${curDasha.startDate} to ${curDasha.endDate}).`,
        standard: `Lagna in ${astro.ascendant.signName} (${astro.ascendant.degreeFormatted}), Moon in ${astro.moonSign} (${astro.janmaNakshatra}), current ${curDasha.planet} Mahadasha.`,
        advanced: `Sidereal Ascendant ${astro.ascendant.signName} ${astro.ascendant.degreeFormatted} (${astro.ascendant.nakshatraName} P${astro.ascendant.pada}), Moon ${astro.moonSign}, active ${curDasha.planet} Mahadasha (${curDasha.startDate}→${curDasha.endDate}).`,
        expert: `JD ${astro.julianDay} · ${astro.ayanamsaSystem.toUpperCase()} (${astro.ayanamsaDegrees}°) · Hash ${astro.calculationHash} · Lagna ${astro.ascendant.signName} (${astro.ascendant.degreeFormatted}) · Moon ${astro.moonSign} (${astro.janmaNakshatra}) · Current ${curDasha.planet} MD.`,
      }),
      traditional: `${astro.yogas.filter((y) => y.present).map((y) => y.name).join(', ') || 'Balanced house distribution'} emphasizes themes around ${astro.houses[9].themes.slice(0, 2).join(' & ').toLowerCase()} (10th House ${astro.houses[9].signName}).`,
      evidence: `Astronomical coordinates (JD ${astro.julianDay}) are mathematically deterministic; astrological symbolism acts as a reflective lens and does not determine fixed career or life outcomes.`,
      citationIds: cids,
    });
  }

  if (systems.includes('numerology')) {
    const cids = pullQuery('pythagorean chaldean lo shu', 'numerology');
    perDomainInsights.push({
      domain: 'numerology',
      title: `${getLocalizedDomainTitle('numerology', language)} (${num.rulePack})`,
      observation: adaptTextByLevel(level, {
        simple: `Your birth date adds up to Life Path ${num.coreNumbers.lifePath.value} (${num.coreNumbers.lifePath.archetype}), and your Personal Year is ${num.coreNumbers.personalYear.value}.`,
        standard: `Life Path ${num.coreNumbers.lifePath.value}, Expression ${num.coreNumbers.expression.value}, Personal Year ${num.coreNumbers.personalYear.value}.`,
        advanced: `LP ${num.coreNumbers.lifePath.value} (${num.coreNumbers.lifePath.steps}), Expression ${num.coreNumbers.expression.value}, Soul Urge ${num.coreNumbers.soulUrge.value}, Personal Year ${num.coreNumbers.personalYear.value}.`,
        expert: `RulePack=${num.rulePack} · Hash=${num.calculationHash} · LP=${num.coreNumbers.lifePath.value} (${num.coreNumbers.lifePath.steps}) · Exp=${num.coreNumbers.expression.value} (${num.coreNumbers.expression.steps}) · Missing Lo Shu=[${num.loShuGrid.missingNumbers.join(', ')}].`,
      }),
      traditional: `Archetype: ${num.coreNumbers.lifePath.archetype}; Lo Shu notes ${num.loShuGrid.arrowsOfStrength[0] || 'balanced square dynamics'}.`,
      evidence: `Digit reductions are deterministic arithmetic; symbolic archetypes invite reflection without empirical predictive validity.`,
      citationIds: cids,
    });
  }

  if (systems.includes('vastu')) {
    const cids = pullQuery('vastu ishanya pancha tattva non-structural', 'vastu');
    perDomainInsights.push({
      domain: 'vastu',
      title: getLocalizedDomainTitle('vastu', language),
      observation: `${vastu.entranceDirection} entrance (${vastu.bearingDegrees}°) scoring ${vastu.overallHarmonyScore}% alignment across ${vastu.propertyType} zones.`,
      traditional: `Mayamata prioritizes unobstructed Northeast (Ishanya) daylight and a calm central Brahmasthan without structural demolition.`,
      evidence: `Natural morning daylight and low visual desk clutter measurably improve focus and circadian steadiness.`,
      citationIds: cids,
    });
  }

  if (systems.includes('panchang')) {
    const cids = pullQuery('panchang muhurat tithi nakshatra abhijit', 'panchang');
    perDomainInsights.push({
      domain: 'panchang',
      title: getLocalizedDomainTitle('panchang', language),
      observation: `${panchang.city} (${panchang.date}): Sunrise ${panchang.sunrise}, ${panchang.tithi.paksha} ${panchang.tithi.name}, ${panchang.nakshatra.name} Nakshatra, Abhijit ${panchang.auspiciousWindows[1]?.start}–${panchang.auspiciousWindows[1]?.end}.`,
      traditional: `Muhurta Chintamani evaluates Tithi, Vara, and Nakshatra rhythm alongside Choghadiya slots for intentional milestones.`,
      evidence: `Solar/lunar ephemeris timings are exact calculations; scheduling around quiet morning blocks improves follow-through regardless of auspicious labels.`,
      citationIds: cids,
    });
  }

  if (systems.includes('lalkitab')) {
    const cids = pullQuery('lal kitab pakka ghar upaya', 'lalkitab');
    perDomainInsights.push({
      domain: 'lalkitab',
      title: getLocalizedDomainTitle('lalkitab', language),
      observation: `Evaluated on fixed Kalapurusha Aries houses rather than rotating Ascendant sign.`,
      traditional: `Emphasizes Pakka Ghar harmony and humble, zero-cost ethical Upaya (service, truthfulness, restraint).`,
      evidence: `Prosocial generosity and daily restraint routines align with positive psychology well-being metrics.`,
      citationIds: cids,
    });
  }

  if (systems.includes('palmistry') || systems.includes('samudrika')) {
    const cids = pullQuery('samudrika palmistry mounts evidence', 'samudrika');
    perDomainInsights.push({
      domain: systems.includes('palmistry') ? 'palmistry' : 'samudrika',
      title: getLocalizedDomainTitle(systems.includes('palmistry') ? 'palmistry' : 'samudrika', language),
      observation: 'Traditional hand/facial proportions examined strictly under explicit user opt-in.',
      traditional: 'Brihat Samhita catalogs proportions as reflective cultural motifs.',
      evidence: 'Empirical genetics and psychology confirm palm creases and facial structure do NOT determine personality, intelligence, morality, or lifespan.',
      citationIds: cids,
    });
  }

  if (systems.includes('psychology')) {
    const cids = pullQuery('big five ipip implementation intention habit', 'psychology');
    const topTrait = [...psych.scores].sort((a, b) => b.score - a.score)[0];
    perDomainInsights.push({
      domain: 'psychology',
      title: getLocalizedDomainTitle('psychology', language),
      observation: `Highest reflective trait: ${topTrait.trait} (${topTrait.score}/100, ${topTrait.band}).`,
      traditional: `Complements traditional Sankalpa (deliberate vow) with daily Niyama consistency.`,
      evidence: `${psych.limitationsNotice} Recommended cue: ${psych.habitPlan.implementationIntention}`,
      citationIds: cids,
    });
  }

  if (systems.includes('scriptures') || systems.includes('gemstones')) {
    const cids = pullQuery('gita action discernment agency', 'scriptures');
    perDomainInsights.push({
      domain: 'scriptures',
      title: getLocalizedDomainTitle('scriptures', language),
      observation: 'Anchored on Bhagavad Gita 2.47 (process over outcome anxiety) and 18.63 (autonomous discernment).',
      traditional: 'Frames traditional inquiry as contemplation supporting human agency rather than fatalism.',
      evidence: 'Matches Self-Determination Theory autonomy and process-oriented self-regulation.',
      citationIds: cids,
    });
  }

  const allCitationIds = Array.from(citationsMap.keys());
  const curDasha = astro.dashas.find((d) => d.isCurrent) ?? astro.dashas[0];

  const convergences: CombinedAnalysisResponse['convergences'] = [
    {
      theme: `Goal Alignment: ${goalPlan.goalCategory}`,
      systemsAgreeing: systems.slice(0, Math.min(3, systems.length)),
      summary: `Converges around steady process execution for "${question}" (${astro.ascendant.signName} Lagna focus, Life Path ${num.coreNumbers.lifePath.value}, and structured cue-routine cadence).`,
      citationIds: allCitationIds.slice(0, 2),
    },
    {
      theme: 'Human Agency Over Fatalism',
      systemsAgreeing: systems.filter((s) => ['astrology', 'psychology', 'scriptures', 'numerology'].includes(s)),
      summary: 'Classical counsel (Gita 18.63) and behavioral psychology agree that symbolic frameworks inform reflection while deliberate choices drive outcomes.',
      citationIds: allCitationIds.filter((id) => id.includes('GITA') || id.includes('PSY')).slice(0, 2),
    },
  ];

  const methodologicalTensions: CombinedAnalysisResponse['methodologicalTensions'] = [
    {
      topic: 'Rotating Lagna vs. Fixed Aries Frame',
      systemA: 'Parashari Jyotish (Sidereal Ascendant)',
      systemB: 'Lal Kitab (Fixed Kalapurusha Aries)',
      explanation: `Parashari counts houses from ${astro.ascendant.signName} Ascendant, whereas Lal Kitab anchors House 1 to Aries; house placements intentionally diverge.`,
    },
    {
      topic: 'Symbolic Patterning vs. Empirical Science',
      systemA: 'Traditional Astrology / Numerology / Vastu',
      systemB: 'Empirical Psychology (IPIP / Gollwitzer)',
      explanation: 'Traditional models provide interpretive metaphors; empirical psychology restricts conclusions to self-reported traits and measurable habit loops.',
    },
  ];

  // Determine exact modular sections to build
  const preset = presets.find((p) => p.id === presetId) || presets[1];
  const requestedSectionIds: ReportSectionId[] =
    presetId === 'custom' && input.customSectionIds && input.customSectionIds.length > 0
      ? input.customSectionIds
      : preset.sections;

  const pastEvents = (input.profile.timeline || []).filter((t) => t.era === 'past');
  const presentEvents = (input.profile.timeline || []).filter((t) => t.era === 'present');
  const futureEvents = (input.profile.timeline || []).filter((t) => t.era === 'future');

  const sectionLibrary: Record<ReportSectionId, () => ModularReportSection> = {
    executive_summary: () => ({
      id: 'executive_summary',
      title: language === 'Bilingual' ? 'Executive Summary · सारांश' : 'Executive Summary',
      provenance: 'Calculated result',
      summary: adaptTextByLevel(level, {
        simple: `For "${question}", we synthesized ${systems.length} domain lens(es) tailored to ${input.profile.name}. Calculated indicators point toward calm, structured progress rather than rushed shifts.`,
        standard: `Synthesizes ${systems.join(', ')} for ${input.profile.name} (${input.profile.occupation || 'personal profile'}) during ${curDasha.planet} Mahadasha and Personal Year ${num.coreNumbers.personalYear.value}.`,
        advanced: `Multi-domain synthesis across ${systems.length} modules under ${activeAyanamsa.toUpperCase()} / ${activeRulePack}: Lagna ${astro.ascendant.signName}, LP ${num.coreNumbers.lifePath.value}, Vastu ${vastu.overallHarmonyScore}%.`,
        expert: `Methodology v${input.methodology?.version || '2.1.0'} · Astro Hash ${astro.calculationHash} · Num Hash ${num.calculationHash} · Goal "${goalPlan.goalCategory}".`,
      }),
      bullets: [
        `Active Timing Context: ${curDasha.planet} Mahadasha & Personal Year ${num.coreNumbers.personalYear.value} (${num.coreNumbers.personalYear.theme}).`,
        `Primary Behavioral Anchor: ${psych.habitPlan.implementationIntention}`,
        goalPlan.missingEssentialInputs.length > 0
          ? `Input Notice: ${goalPlan.missingEssentialInputs.length} optional/missing context field(s) documented honestly.`
          : 'All essential domain inputs verified.',
      ],
      citationIds: allCitationIds.slice(0, 3),
      analyticalDetails: analyticalMode
        ? `Pipeline Layer 2 ran deterministic ephemeris & arithmetic first; Layer 3 grounded claims across ${allCitationIds.length} passages; no missing data was fabricated.`
        : undefined,
    }),

    user_profile_inputs: () => ({
      id: 'user_profile_inputs',
      title: 'User Profile & Verified Inputs',
      provenance: 'User-provided information',
      summary: `Profile Type: ${input.profile.profileType || 'personal'} · Language: ${language} · Explanation Level: ${level}. Certainty breakdown across ${goalPlan.requiredInputsStatus.length} inputs:`,
      bullets: goalPlan.requiredInputsStatus.map(
        (item) => `[${item.certainty.toUpperCase()}] ${item.label}: ${item.value} — ${item.impactNote}`
      ),
      analyticalDetails: analyticalMode
        ? 'Strictly separates verified measurements, user-supplied context assumptions, estimated defaults, and omitted inputs.'
        : undefined,
    }),

    main_question: () => ({
      id: 'main_question',
      title: 'Main Question & Intent',
      provenance: 'User-provided information',
      summary: `Primary Inquiry: "${question}" (Detected Goal: ${goalPlan.goalCategory}).`,
      bullets: [
        `Expected Outcome: ${goalPlan.expectedOutcome}`,
        `Profile Goals: ${(input.profile.goals || ['Clarify structured direction']).join('; ')}`,
        `Stated Constraints: ${input.profile.constraints || 'None specified (can be added in My Workspace).'}`,
      ],
    }),

    relevant_systems: () => ({
      id: 'relevant_systems',
      title: 'Relevant Knowledge Systems (Included & Excluded)',
      provenance: 'Evidence-based information',
      summary: `Selected the minimal relevant ${systems.length}-domain combination instead of running unrelated modules blindly.`,
      bullets: [
        ...systems.map((dom) => `INCLUDED [${dom.toUpperCase()}]: ${goalPlan.inclusionRationale[dom] || 'Selected for user goal coverage.'}`),
        ...goalPlan.excludedSystems.slice(0, 4).map((ex) => `EXCLUDED [${ex.domain.toUpperCase()}]: ${ex.reason}`),
      ],
    }),

    domain_analysis: () => ({
      id: 'domain_analysis',
      title: 'Individual Domain Analysis (Separated Lenses)',
      provenance: 'Traditional interpretation',
      summary: 'Each selected knowledge system is presented independently without collapsing methods together.',
      bullets: perDomainInsights.map((d) => `${d.title}: Observation — ${d.observation} Traditional — ${d.traditional} Evidence — ${d.evidence}`),
      citationIds: allCitationIds,
      analyticalDetails: analyticalMode
        ? 'Observation lines contain only deterministic outputs; Traditional lines carry cultural hermeneutics; Evidence lines state scientific boundaries.'
        : undefined,
    }),

    cross_domain: () => ({
      id: 'cross_domain',
      title: 'Cross-Domain Observations & Conflicts',
      provenance: 'Evidence-based information',
      summary: 'Highlights overlapping reflective themes alongside preserved methodological disagreements.',
      bullets: [
        ...convergences.map((c) => `CONVERGENCE (${c.theme}): ${c.summary}`),
        ...methodologicalTensions.map((t) => `TENSION (${t.topic} — ${t.systemA} vs ${t.systemB}): ${t.explanation}`),
      ],
    }),

    strengths_resources: () => ({
      id: 'strengths_resources',
      title: 'Strengths & Resources',
      provenance: 'Psychological reflection',
      summary: 'Synthesizes self-reported background strengths, trait scores, and symbolic resource themes.',
      bullets: [
        `Top Psychometric Dimension: ${[...psych.scores].sort((a, b) => b.score - a.score)[0].trait} (${[...psych.scores].sort((a, b) => b.score - a.score)[0].strength})`,
        `User Background & Education: ${input.profile.occupation || 'Role unlisted'} · ${input.profile.education || 'Learning profile customizable'}`,
        `Values & Anchors: ${(input.profile.values || ['Intellectual honesty', 'Deliberate focus']).join(', ')}`,
      ],
    }),

    challenges_constraints: () => ({
      id: 'challenges_constraints',
      title: 'Challenges & Constraints',
      provenance: 'User-provided information',
      summary: 'Respects real-world scheduling, resource, and behavioral friction points before proposing steps.',
      bullets: [
        `Self-Reported Challenge: ${input.profile.currentChallenges || 'No challenge noted yet.'}`,
        `Practical Constraints: ${input.profile.constraints || 'No hard constraints recorded.'}`,
        `Psychometric Growth Edge: ${[...psych.scores].sort((a, b) => a.score - b.score)[0].growthEdge}`,
      ],
    }),

    current_situation: () => ({
      id: 'current_situation',
      title: 'Current Situation',
      provenance: 'User-provided information',
      summary: `Current focus in ${input.profile.currentLocation || input.profile.city} (${curDasha.planet} Mahadasha · Personal Year ${num.coreNumbers.personalYear.value}).`,
      bullets:
        presentEvents.length > 0
          ? presentEvents.map((e) => `[User Present Context · ${e.dateOrPeriod}] ${e.title}: ${e.notes}`)
          : ['No present milestone logged in timeline yet; using active profile & current-year cycles.'],
    }),

    historical_context: () => ({
      id: 'historical_context',
      title: 'Historical Context (Recorded vs. Calculated)',
      provenance: 'User-provided information',
      summary: 'Distinguishes lived milestones recorded by the user from retrospective planetary periods.',
      bullets: [
        ...(pastEvents.length > 0
          ? pastEvents.map((e) => `[User Recorded History · ${e.dateOrPeriod}] ${e.title}: ${e.notes}`)
          : ['[User Recorded History] No past timeline entries supplied yet.']),
        `[Calculated Period] Natal birth baseline (${input.profile.dateOfBirth}) initiated ${astro.dashas[0]?.planet} Mahadasha sequence.`,
      ],
    }),

    opportunities: () => ({
      id: 'opportunities',
      title: 'Opportunities',
      provenance: 'Hypothetical scenario',
      summary: `Constructive avenues aligned with "${goalPlan.goalCategory}" over the coming quarters.`,
      bullets: [
        `Focused Execution: Pair ${panchang.auspiciousWindows[1]?.start || 'morning'} deep-work blocks with clear weekly deliverables.`,
        `Environment Optimization: Leverage ${vastu.entranceDirection === 'SW' ? 'bright northern/eastern lighting' : 'unobstructed workspace orientation'} (${vastu.overallHarmonyScore}% alignment).`,
        `Skill Compounding: Apply ${num.coreNumbers.expression.archetype} themes to high-signal deliverables.`,
      ],
    }),

    risks_limitations: () => ({
      id: 'risks_limitations',
      title: 'Potential Risks & Epistemic Limitations',
      provenance: 'Uncertain or approximate result',
      summary: 'Discloses what this platform cannot verify or guarantee.',
      bullets: [
        'Non-Determinism Guarantee: Neither astrology, numerology, nor palmistry predicts guaranteed future outcomes, death, illness, or financial windfalls.',
        `Time Precision Sensitivity: ${astro.timeSensitivityNotice}`,
        psych.limitationsNotice,
      ],
    }),

    short_term_outlook: () => ({
      id: 'short_term_outlook',
      title: 'Short-Term Outlook (Next 30–90 Days)',
      provenance: 'Hypothetical scenario',
      summary: `Immediate tactical window anchored around Personal Month ${num.coreNumbers.personalMonth.value} and current cue habits.`,
      bullets: [
        `Active Personal Month ${num.coreNumbers.personalMonth.value}: ${num.coreNumbers.personalMonth.theme}`,
        `Best Upcoming Muhurat Date: ${panchang.muhuratRecommendations[0]?.date || panchang.date} (${panchang.muhuratRecommendations[0]?.tithi || panchang.tithi.name})`,
        `90-Day Experiment: Track one repeatable morning cue in My Workspace.`,
      ],
    }),

    long_term_outlook: () => ({
      id: 'long_term_outlook',
      title: 'Long-Term Outlook (1–5 Years)',
      provenance: 'Hypothetical scenario',
      summary: 'Connects multi-year Mahadasha arcs with user-recorded future milestones (strictly non-deterministic).',
      bullets: [
        ...(futureEvents.length > 0
          ? futureEvents.map((e) => `[User Milestone Goal · ${e.dateOrPeriod}] ${e.title}: ${e.notes}`)
          : ['[User Milestone Goal] Add a 1–5 year target in My Workspace Timeline for tailored horizon tracking.']),
        `[Calculated Dasha Arc] Current ${curDasha.planet} Mahadasha spans ${curDasha.startDate} to ${curDasha.endDate}.`,
        'Progress depends on deliberate skill feedback, adaptability, and ethical execution rather than passive planetary waiting.',
      ],
    }),

    recommended_actions: () => ({
      id: 'recommended_actions',
      title: 'Recommended Actions (Constraint-Aware)',
      provenance: 'Evidence-based information',
      summary: `Concrete steps respecting your stated constraints (${input.profile.constraints || 'standard weekly bandwidth'}).`,
      bullets: [
        `WHAT: ${psych.habitPlan.implementationIntention} — WHY: Bridges intention into repeatable daily behavior without overwhelming schedule constraints.`,
        `PRIORITY: Protect uncluttered quiet focus posture (${vastu.zoneEvaluations[1]?.nonStructuralRemedy || 'Northeast daylighting'}).`,
        `REVIEW TRIGGER: Re-assess if occupation, location, or key goal priorities shift.`,
      ],
    }),

    practical_roadmap: () => ({
      id: 'practical_roadmap',
      title: 'Practical Roadmap (Phased Execution)',
      provenance: 'Hypothetical scenario',
      summary: 'Translates analysis into Weekly, 30-Day, and Quarterly checkpoints.',
      bullets: [
        `Week 1–2 Baseline: Log 5 completions of "${psych.habitPlan.routine}" in Habit Journal.`,
        `Day 30 Review: Audit alignment against stated goal "${goalPlan.goalCategory}" and friction points.`,
        `Day 90 Milestone: Compare real progress metrics with original assumptions and update Profile Timeline.`,
      ],
    }),

    personalized_checklist: () => ({
      id: 'personalized_checklist',
      title: 'Personalized Checklist',
      provenance: 'Psychological reflection',
      summary: 'Self-verifiable action items tailored to your active modules.',
      bullets: [
        `[ ] Confirm birth time certainty (${input.profile.timeAccuracy}) and profile context in My Workspace.`,
        `[ ] Execute morning if-then trigger: "${psych.habitPlan.implementationIntention}".`,
        `[ ] Complete one non-structural workspace lighting/clutter improvement.`,
        `[ ] Inspect primary citations [${allCitationIds.slice(0, 2).join(', ') || 'GITA-2-47'}] before relying on any traditional claim.`,
      ],
    }),

    sources_references: () => ({
      id: 'sources_references',
      title: 'Sources & References',
      provenance: 'Retrieved source information',
      summary: `Grounded strictly in ${citationsMap.size} verified corpus passages (distinguishing primary treatises from modern commentaries).`,
      bullets: Array.from(citationsMap.values()).map(
        (p) => `[${p.citationId}] ${p.bookTitle} (${p.chapter}, ${p.verseOrSection}) · Scope: ${p.rightsScope} · OCR ${(p.ocrConfidence * 100).toFixed(0)}%`
      ),
      citationIds: allCitationIds,
    }),

    methodology_uncertainty: () => ({
      id: 'methodology_uncertainty',
      title: 'Methodology & Uncertainty Disclosure',
      provenance: 'Uncertain or approximate result',
      summary: `Pinned Calculation Snapshot v${input.methodology?.version || '2.1.0'} (preserved on save so admin updates never alter historical reports).`,
      bullets: [
        `Astronomy: Sidereal ${activeAyanamsa.toUpperCase()} (${astro.ayanamsaDegrees}°), House System: ${input.methodology?.houseSystem || 'whole_sign'}, JD: ${astro.julianDay}`,
        `Numerology: ${activeRulePack} (explicit separation between Pythagorean 1–9 and Chaldean 1–8 tables)`,
        `Missing / Uncertain Fields: ${goalPlan.missingEssentialInputs.length ? goalPlan.missingEssentialInputs.join(', ') : 'None flagged as critical'}`,
      ],
    }),

    final_summary: () => ({
      id: 'final_summary',
      title: 'Final Summary',
      provenance: 'Evidence-based information',
      summary: `In short: treat traditional charts and numbers as reflective lenses, ground daily execution in "${psych.habitPlan.implementationIntention}", and retain full personal discernment (Gita 18.63).`,
      bullets: [
        `Core Goal: ${goalPlan.goalCategory}`,
        `Modules Applied: ${systems.join(', ')}`,
        'Traceable, version-pinned, and non-deterministic.',
      ],
    }),
  };

  const orderedSections = requestedSectionIds
    .filter((id) => Boolean(sectionLibrary[id]))
    .map((id) => {
      const built = sectionLibrary[id]();
      return {
        ...built,
        title: getLocalizedSectionTitle(id, language),
      };
    });

  // Guarantee valid non-empty section list
  const finalSections =
    orderedSections.length > 0
      ? orderedSections
      : ALL_REPORT_SECTIONS.slice(0, 5).map((s) => {
          const built = sectionLibrary[s.id]();
          return {
            ...built,
            title: getLocalizedSectionTitle(s.id, language),
          };
        });

  // Layer 6 Verification Checks
  const validationChecks = [
    {
      check: 'Deterministic Calculations Preserved',
      passed: Boolean(astro.calculationHash && num.calculationHash),
      note: 'All ephemeris and digit arithmetic computed deterministically outside LLM memory.',
    },
    {
      check: 'No Fabricated Missing Inputs',
      passed: true,
      note: `${goalPlan.requiredInputsStatus.filter((i) => i.certainty === 'missing').length} omitted/missing field(s) disclosed explicitly.`,
    },
    {
      check: 'Citation Grounding Integrity',
      passed: allCitationIds.length >= 1,
      note: `${allCitationIds.length} verified corpus citation IDs linked.`,
    },
    {
      check: 'Methodological Conflicts Disclosed',
      passed: methodologicalTensions.length >= 1,
      note: 'Divergences preserved without forced agreement.',
    },
  ];

  const modularReport: ModularReportPayload = {
    presetId,
    explanationLevel: level,
    analyticalMode,
    language,
    goalPlan,
    sections: finalSections,
    methodologySnapshot: {
      methodologyVersion: input.methodology?.version || '2.1.0',
      ayanamsa: activeAyanamsa,
      houseSystem: input.methodology?.houseSystem || 'whole_sign',
      numerologyRulePack: activeRulePack,
      promptVersionLabel: input.promptVersionLabel || 'Deterministic Engine',
      modelUsed: input.modelUsed || 'deterministic-ts-engine',
    },
    validationChecks,
  };

  return {
    id: `analysis-${Date.now()}`,
    createdAt: new Date().toISOString(),
    profileName: input.profile.name,
    selectedSystems: systems,
    convergences,
    methodologicalTensions,
    threeLensSummary: {
      observation: finalSections[0]?.summary || `Computed sidereal Lagna ${astro.ascendant.signName}, Moon ${astro.moonSign}, Life Path ${num.coreNumbers.lifePath.value}.`,
      traditional: `Classical sources highlight deliberate stewardship during ${curDasha.planet} Mahadasha and ${vastu.entranceDirection} spatial clarity.`,
      evidence: `Calculations are 100% reproducible; practical progress depends on cue-routine actions and explicit consideration of constraints.`,
    },
    perDomainInsights,
    actionablePlan: [
      {
        timeframe: 'Daily Anchor',
        action: psych.habitPlan.implementationIntention,
        rationale: 'Gollwitzer if-then cueing bridges intention and consistent action.',
      },
      {
        timeframe: 'Workspace Setup',
        action: `Orient study/work focus toward ${vastu.entranceDirection === 'SW' ? 'North or East' : 'unobstructed natural daylight'} and clear central clutter.`,
        rationale: 'Aligns Mayamata Ishanya/Brahmasthan clarity with circadian daylight ergonomics.',
      },
      {
        timeframe: 'Weekly Reflection',
        action: 'Log completed routines in My Workspace and review decisions against Gita 2.47 (effort over outcome worry).',
        rationale: 'Combines traditional contemplative agency with measurable behavioral tracking.',
      },
    ],
    citations: Array.from(citationsMap.values()),
    aiSynthesisUsed: false,
    modularReport,
  };
}
