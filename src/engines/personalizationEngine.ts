import type {
  BirthProfileInput,
  DomainId,
  DynamicModuleConfig,
  GoalIntentPlan,
  InputFieldAssessment,
  PlanTierId,
  ReportPresetId,
} from '../types/cosmic.ts';

export interface GoalBlueprint {
  id: string;
  label: string;
  promptHint: string;
  expectedOutcome: string;
  defaultDomains: DomainId[];
  rationale: Record<string, string>;
  keywords: string[];
  suggestedPreset: ReportPresetId;
}

export const GOAL_BLUEPRINTS: GoalBlueprint[] = [
  {
    id: 'career_direction',
    label: 'Understand my career direction',
    promptHint: 'Clarify role fit, timing windows, vocational strengths, and structured action habits.',
    expectedOutcome: 'Role alignment, key constraints, and a 90-day career execution plan.',
    defaultDomains: ['astrology', 'numerology', 'psychology', 'scriptures'],
    rationale: {
      astrology: 'Evaluates 10th-house karma themes and active Vimshottari Mahadasha timing.',
      numerology: 'Checks Expression/Destiny cadence and current Personal Year cycles.',
      psychology: 'Maps Conscientiousness & Openness habits to sustainable daily skill building.',
      scriptures: 'Anchors process-focused effort over outcome anxiety (Gita 2.47).',
    },
    keywords: ['career', 'job', 'vocation', 'promotion', 'switch', 'profession', 'work'],
    suggestedPreset: 'detailed',
  },
  {
    id: 'start_business',
    label: 'Start or expand a business',
    promptHint: 'Evaluate entrepreneurial readiness, timing milestones, workspace setup, and risks.',
    expectedOutcome: 'Venture timing context, environmental setup, behavioral blind spots, and roadmap.',
    defaultDomains: ['astrology', 'numerology', 'vastu', 'panchang', 'psychology'],
    rationale: {
      astrology: 'Assesses Dasha pacing and 7th/10th partnership & enterprise themes.',
      numerology: 'Compares Business/Founder name alignment and Personal Year expansion.',
      vastu: 'Evaluates workspace orientation, North/Northeast focus clarity, and light.',
      panchang: 'Finds favorable solar-lunar launch windows via Muhurat Chintamani.',
      psychology: 'Identifies decision bias, risk tolerance, and execution cues.',
    },
    keywords: ['business', 'startup', 'company', 'venture', 'founder', 'launch', 'enterprise'],
    suggestedPreset: 'detailed',
  },
  {
    id: 'strengths_weaknesses',
    label: 'Understand my strengths & weaknesses',
    promptHint: 'Reflect objectively on temperament, behavioral traits, and growth edges.',
    expectedOutcome: 'Clear separation of psychometric traits, symbolic archetypes, and blind spots.',
    defaultDomains: ['psychology', 'astrology', 'numerology'],
    rationale: {
      psychology: 'Scores empirical Big Five dimensions with non-diagnostic growth edges.',
      astrology: 'Provides traditional Lagna & Nakshatra symbolic mirrors for contemplation.',
      numerology: 'Highlights Lo Shu digit concentration & missing-number reflection themes.',
    },
    keywords: ['strength', 'weakness', 'personality', 'traits', 'blind spot', 'myself'],
    suggestedPreset: 'essential',
  },
  {
    id: 'financial_discipline',
    label: 'Improve my financial discipline',
    promptHint: 'Build repeatable saving/spending routines and examine behavioral triggers.',
    expectedOutcome: 'Practical habit triggers, ethical Upaya restraint, and uncertainty boundaries.',
    defaultDomains: ['psychology', 'lalkitab', 'numerology', 'scriptures'],
    rationale: {
      psychology: 'Creates if-then implementation intentions for spending & review cadence.',
      lalkitab: 'Frames humble stewardship and reducing impulsive excess via Pakka Ghar.',
      numerology: 'Contextualizes stewardship numbers and cycle pacing.',
      scriptures: 'Emphasizes discernment and non-impulsive contentment.',
    },
    keywords: ['finance', 'financial', 'money', 'saving', 'budget', 'debt', 'wealth', 'discipline'],
    suggestedPreset: 'essential',
  },
  {
    id: 'relationship_compatibility',
    label: 'Understand relationship compatibility',
    promptHint: 'Explore communication styles, shared values, and traditional Koota alignment.',
    expectedOutcome: 'Ashtakoota transparency alongside empirical relationship communication principles.',
    defaultDomains: ['astrology', 'psychology', 'numerology'],
    rationale: {
      astrology: 'Evaluates 7th house dynamics and Ashtakoota considerations (time-sensitive).',
      psychology: 'Highlights Agreeableness, Emotional Stability, and constructive repair.',
      numerology: 'Compares Life Path rhythm harmony.',
    },
    keywords: ['relationship', 'marriage', 'partner', 'compatibility', 'family', 'love'],
    suggestedPreset: 'detailed',
  },
  {
    id: 'five_year_plan',
    label: 'Plan my next five years',
    promptHint: 'Connect past milestones, present circumstances, and multi-year Dasha & behavioral pacing.',
    expectedOutcome: 'Structured Past–Present–Future roadmap balancing realistic milestones.',
    defaultDomains: ['astrology', 'psychology', 'numerology', 'scriptures'],
    rationale: {
      astrology: 'Maps 5-year Mahadasha/Antardasha transitions over long-term horizons.',
      psychology: 'Translates 5-year ambitions into concrete annual and weekly habit loops.',
      numerology: 'Charts upcoming Personal Year progression.',
      scriptures: 'Grounds long-term vision in autonomous choice (Gita 18.63).',
    },
    keywords: ['five years', '5 years', 'long term', 'roadmap', 'future', 'timeline'],
    suggestedPreset: 'advanced',
  },
  {
    id: 'vastu_home',
    label: 'Understand traditional Vastu for my space',
    promptHint: 'Audit home or studio orientation with zero-demolition ergonomic adjustments.',
    expectedOutcome: '8-zone Vastu Mandala score, Pancha Tattva balance, and practical lighting/desk steps.',
    defaultDomains: ['vastu', 'psychology'],
    rationale: {
      vastu: 'Evaluates entrance direction, Brahmasthan clarity, and solar zone harmony.',
      psychology: 'Connects physical clutter reduction and daylight to measurable cognitive calm.',
    },
    keywords: ['vastu', 'home', 'house', 'apartment', 'office', 'room', 'direction', 'entrance'],
    suggestedPreset: 'essential',
  },
  {
    id: 'event_timing',
    label: 'Identify suitable dates for an event',
    promptHint: 'Find favorable Panchang, Nakshatra, and Choghadiya windows for your city.',
    expectedOutcome: 'Location-accurate sunrise/sunset windows, Abhijit Muhurat, and cautionary periods.',
    defaultDomains: ['panchang', 'astrology'],
    rationale: {
      panchang: 'Computes local Tithi, Vara, Nakshatra, Yoga, Karana, and 10-day Muhurat.',
      astrology: 'Checks natal Moon alignment without claiming guaranteed outcomes.',
    },
    keywords: ['date', 'dates', 'muhurat', 'panchang', 'timing', 'event', 'auspicious', 'when'],
    suggestedPreset: 'quick_overview',
  },
  {
    id: 'personal_development',
    label: 'Explore personal growth & mission',
    promptHint: 'Align personal values, daily reflection, and lifelong learning goals.',
    expectedOutcome: 'Cohesive mission reflection, habit checklist, and primary philosophical citations.',
    defaultDomains: ['scriptures', 'psychology', 'numerology'],
    rationale: {
      scriptures: 'Connects self-inquiry to Bhagavad Gita and Upanishadic frameworks.',
      psychology: 'Establishes measurable if-then habit milestones.',
      numerology: 'Provides reflective symbolic themes for the current cycle.',
    },
    keywords: ['mission', 'vision', 'purpose', 'growth', 'spiritual', 'study', 'habit'],
    suggestedPreset: 'essential',
  },
];

const TIER_RANK: Record<PlanTierId, number> = {
  seeker: 1,
  scholar: 2,
  institution: 3,
};

export function inferGoalBlueprint(goalIdOrAuto: string, question: string): GoalBlueprint {
  if (goalIdOrAuto !== 'auto') {
    const exact = GOAL_BLUEPRINTS.find((b) => b.id === goalIdOrAuto);
    if (exact) return exact;
  }

  const lower = question.toLowerCase();
  let best = GOAL_BLUEPRINTS[0];
  let bestScore = -1;
  for (const bp of GOAL_BLUEPRINTS) {
    const hits = bp.keywords.reduce((acc, kw) => (lower.includes(kw) ? acc + 1 : acc), 0);
    if (hits > bestScore) {
      bestScore = hits;
      best = bp;
    }
  }
  return bestScore > 0 ? best : GOAL_BLUEPRINTS[8];
}

export function assessProfileInputs(
  profile: BirthProfileInput,
  options?: {
    selectedDomains?: DomainId[];
    question?: string;
    vastuProvided?: boolean;
    psychologyProvided?: boolean;
  }
): { assessments: InputFieldAssessment[]; missingEssential: string[] } {
  const domains = options?.selectedDomains || ['astrology'];
  const assessments: InputFieldAssessment[] = [];
  const missingEssential: string[] = [];

  // Date of Birth
  const validDob = /^\d{4}-\d{2}-\d{2}$/.test(profile.dateOfBirth || '');
  assessments.push({
    field: 'dateOfBirth',
    label: 'Date of Birth',
    value: validDob ? profile.dateOfBirth : 'Not provided',
    certainty: validDob ? 'verified' : 'missing',
    impactNote: validDob
      ? 'Used deterministically for solar-lunar positions and Life Path arithmetic.'
      : 'Required for astrology and numerology calculations.',
  });
  if (!validDob && (domains.includes('astrology') || domains.includes('numerology'))) {
    missingEssential.push('dateOfBirth');
  }

  // Birth Time
  const validTime = /^\d{2}:\d{2}$/.test(profile.timeOfBirth || '');
  const timeCertainty =
    !validTime || profile.timeAccuracy === 'unknown'
      ? 'missing'
      : profile.timeAccuracy === 'approximate'
        ? 'estimated'
        : 'verified';
  assessments.push({
    field: 'timeOfBirth',
    label: 'Birth Time & Precision',
    value:
      timeCertainty === 'missing'
        ? 'Unknown / omitted (Ascendant & exact house cusps provisional)'
        : `${profile.timeOfBirth} (${profile.timeAccuracy})`,
    certainty: timeCertainty,
    impactNote:
      timeCertainty === 'verified'
        ? 'Supports Lagna sign and Bhava cusp attribution.'
        : 'Moon sign & Sun sign remain usable, while Ascendant shifts every ~2 hours.',
  });
  if (timeCertainty === 'missing' && domains.includes('astrology')) {
    missingEssential.push('timeOfBirth (optional if unknown, reduces Lagna certainty)');
  }

  // Birthplace & coordinates
  const validCoords =
    typeof profile.latitude === 'number' &&
    typeof profile.longitude === 'number' &&
    Math.abs(profile.latitude) <= 90 &&
    Math.abs(profile.longitude) <= 180;
  assessments.push({
    field: 'birthplace',
    label: 'Birthplace & Coordinates',
    value: profile.city ? `${profile.city} (${profile.latitude.toFixed(2)}, ${profile.longitude.toFixed(2)}, UTC${profile.timezoneOffsetHours >= 0 ? '+' : ''}${profile.timezoneOffsetHours})` : 'Missing',
    certainty: profile.city && validCoords ? 'verified' : 'missing',
    impactNote: 'Local sidereal time and Panchang sunrise depend strictly on geographic coordinates and timezone offset.',
  });
  if (!validCoords && (domains.includes('astrology') || domains.includes('panchang'))) {
    missingEssential.push('birthplaceCoordinates');
  }

  // User Context (Occupation, Goals, Challenges, Timeline)
  assessments.push({
    field: 'occupation',
    label: 'Current Occupation & Background',
    value: profile.occupation || 'Not supplied (skipped by user)',
    certainty: profile.occupation ? 'verified' : 'missing',
    impactNote: profile.occupation
      ? 'Allows career and roadmap guidance to stay grounded in real professional constraints.'
      : 'Skipped: vocational recommendations remain higher-level until supplied.',
  });

  assessments.push({
    field: 'goals',
    label: 'Stated Goals & Constraints',
    value:
      profile.goals && profile.goals.length > 0
        ? `${profile.goals.join('; ')}${profile.constraints ? ` | Constraints: ${profile.constraints}` : ''}`
        : 'Not supplied',
    certainty: profile.goals && profile.goals.length > 0 ? 'user_assumption' : 'missing',
    impactNote: 'User-defined goals guide prioritization and checklist steps.',
  });

  if (domains.includes('vastu')) {
    assessments.push({
      field: 'vastuLayout',
      label: 'Property Orientation & Rooms',
      value: options?.vastuProvided ? 'User-supplied entrance & placements' : 'Default reference layout (Residential NE 45°)',
      certainty: options?.vastuProvided ? 'verified' : 'estimated',
      impactNote: options?.vastuProvided
        ? 'Evaluated directly from supplied layout.'
        : 'Using baseline layout until you specify actual entrance bearing in Vastu module.',
    });
  }

  if (domains.includes('psychology')) {
    assessments.push({
      field: 'psychologyResponses',
      label: 'Big Five Self-Reflection Items',
      value: options?.psychologyProvided ? 'Completed IPIP self-report' : 'Neutral baseline (midpoint 3/5 assumptions)',
      certainty: options?.psychologyProvided ? 'verified' : 'estimated',
      impactNote: options?.psychologyProvided
        ? 'Scored with standard and reverse-scored IPIP keys.'
        : 'Using balanced midpoint baseline; complete Psychology & Habits to personalize trait bars.',
    });
  }

  assessments.push({
    field: 'timeline',
    label: 'Past–Present–Future Timeline',
    value:
      profile.timeline && profile.timeline.length > 0
        ? `${profile.timeline.length} user-recorded milestone(s)`
        : 'No historical or milestone events recorded yet',
    certainty: profile.timeline && profile.timeline.length > 0 ? 'verified' : 'missing',
    impactNote: 'Helps separate recorded personal history from symbolic cycle interpretations.',
  });

  return { assessments, missingEssential };
}

export function planGoalIntent(params: {
  question: string;
  goalCategory?: string;
  profile: BirthProfileInput;
  modules: DynamicModuleConfig[];
  userPlanId: PlanTierId;
  explicitDomains?: DomainId[];
  vastuProvided?: boolean;
  psychologyProvided?: boolean;
}): GoalIntentPlan {
  const blueprint = inferGoalBlueprint(params.goalCategory || 'auto', params.question);
  const allCandidateDomains: DomainId[] = [
    'astrology',
    'numerology',
    'vastu',
    'panchang',
    'lalkitab',
    'psychology',
    'scriptures',
    'palmistry',
    'samudrika',
    'gemstones',
  ];

  const desiredDomains =
    params.explicitDomains && params.explicitDomains.length > 0
      ? params.explicitDomains
      : blueprint.defaultDomains;

  const recommendedSystems: DomainId[] = [];
  const excludedSystems: { domain: DomainId; reason: string }[] = [];
  const inclusionRationale: Record<string, string> = {};

  for (const dom of allCandidateDomains) {
    const mod = params.modules.find((m) => m.domainId === dom);
    if (mod && !mod.enabled) {
      excludedSystems.push({ domain: dom, reason: 'Disabled by platform administrator.' });
      continue;
    }
    if (mod && TIER_RANK[params.userPlanId] < TIER_RANK[mod.minTier]) {
      excludedSystems.push({
        domain: dom,
        reason: `Requires "${mod.minTier}" subscription tier (current tier: "${params.userPlanId}").`,
      });
      continue;
    }
    if (desiredDomains.includes(dom)) {
      recommendedSystems.push(dom);
      inclusionRationale[dom] =
        blueprint.rationale[dom] ||
        `Included explicitly for multi-perspective coverage of your "${blueprint.label}" inquiry.`;
    } else {
      excludedSystems.push({
        domain: dom,
        reason: `Excluded to avoid noise — not directly needed for "${blueprint.label}".`,
      });
    }
  }

  // Ensure at least 1 domain survives
  if (recommendedSystems.length === 0) {
    recommendedSystems.push('psychology');
    inclusionRationale.psychology = 'Fallback behavioral reflection module.';
  }

  const { assessments, missingEssential } = assessProfileInputs(params.profile, {
    selectedDomains: recommendedSystems,
    question: params.question,
    vastuProvided: params.vastuProvided,
    psychologyProvided: params.psychologyProvided,
  });

  return {
    goalCategory: blueprint.label,
    question: params.question.trim() || blueprint.promptHint,
    expectedOutcome: blueprint.expectedOutcome,
    recommendedSystems,
    excludedSystems,
    inclusionRationale,
    requiredInputsStatus: assessments,
    missingEssentialInputs: missingEssential,
    suggestedPreset: blueprint.suggestedPreset,
  };
}
