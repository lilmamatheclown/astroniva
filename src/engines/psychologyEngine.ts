import type { BigFiveResult } from '../types/cosmic.ts';

export interface BigFiveQuestion {
  id: string;
  prompt: string;
  trait: BigFiveResult['scores'][number]['trait'];
  reversed: boolean;
}

export const BIG_FIVE_ITEMS: BigFiveQuestion[] = [
  { id: 'bf1', prompt: 'I enjoy exploring unfamiliar philosophies, systems, and abstract ideas.', trait: 'Openness', reversed: false },
  { id: 'bf2', prompt: 'I tend to overlook subtle symbolic patterns or creative details.', trait: 'Openness', reversed: true },
  { id: 'bf3', prompt: 'I follow through on structured daily schedules and keep commitments.', trait: 'Conscientiousness', reversed: false },
  { id: 'bf4', prompt: 'I often procrastinate on tedious administrative tasks until the last minute.', trait: 'Conscientiousness', reversed: true },
  { id: 'bf5', prompt: 'Group conversations and collaborative workshops energize me.', trait: 'Extraversion', reversed: false },
  { id: 'bf6', prompt: 'I prefer quiet solitude and reserve my thoughts in larger gatherings.', trait: 'Extraversion', reversed: true },
  { id: 'bf7', prompt: 'I actively listen for others’ emotional needs before asserting my view.', trait: 'Agreeableness', reversed: false },
  { id: 'bf8', prompt: 'In tense debates, I prioritize blunt critique over social harmony.', trait: 'Agreeableness', reversed: true },
  { id: 'bf9', prompt: 'I remain composed and methodical when plans unexpectedly shift.', trait: 'Emotional Stability', reversed: false },
  { id: 'bf10', prompt: 'Uncertain outcomes easily trigger prolonged rumination or worry.', trait: 'Emotional Stability', reversed: true },
];

const TRAIT_GUIDANCE: Record<
  BigFiveResult['scores'][number]['trait'],
  { highStrength: string; lowStrength: string; highEdge: string; lowEdge: string }
> = {
  Openness: {
    highStrength: 'High intellectual curiosity and comfort synthesizing cross-disciplinary perspectives.',
    lowStrength: 'Grounded pragmatism and preference for concrete, tested procedures.',
    highEdge: 'Anchor exploratory breadth with single-project completion milestones.',
    lowEdge: 'Schedule short low-risk creative experiments each week.',
  },
  Conscientiousness: {
    highStrength: 'Reliable execution, methodical planning, and sustained habit adherence.',
    lowStrength: 'Spontaneous adaptability and flexible response to changing contexts.',
    highEdge: 'Watch for over-rigidity or perfectionist delays on ambiguous tasks.',
    lowEdge: 'Use environmental cues and 10-minute implementation-intention anchors.',
  },
  Extraversion: {
    highStrength: 'Natural momentum in collaborative dialogue, teaching, and community leadership.',
    lowStrength: 'Deep independent concentration and thoughtful one-on-one presence.',
    highEdge: 'Reserve deliberate quiet recovery blocks for reflective integration.',
    lowEdge: 'Use structured agendas to share insights early in group sessions.',
  },
  Agreeableness: {
    highStrength: 'Diplomatic mediation, relational warmth, and cooperative trust-building.',
    lowStrength: 'Candid boundary setting and objective analytical independence.',
    highEdge: 'Practice stating non-negotiable boundaries clearly and early.',
    lowEdge: 'Pair direct feedback with explicit acknowledgment of shared goals.',
  },
  'Emotional Stability': {
    highStrength: 'Measured composure under uncertainty and steady stress recovery.',
    lowStrength: 'Heightened emotional sensitivity and early threat awareness.',
    highEdge: 'Stay attentive to subtle emotional signals in collaborators.',
    lowEdge: 'Use breath-paced pauses and cognitive reappraisal before major decisions.',
  },
};

export function scoreBigFiveReflection(responses: Record<string, number>): BigFiveResult {
  const traits: BigFiveResult['scores'][number]['trait'][] = [
    'Openness',
    'Conscientiousness',
    'Extraversion',
    'Agreeableness',
    'Emotional Stability',
  ];

  const scores = traits.map((trait) => {
    const items = BIG_FIVE_ITEMS.filter((i) => i.trait === trait);
    let total = 0;
    for (const item of items) {
      const raw = Math.max(1, Math.min(5, responses[item.id] ?? 3));
      const val = item.reversed ? 6 - raw : raw;
      total += val;
    }
    const pct = Math.round(((total - items.length) / (items.length * 4)) * 100);
    const band: 'High' | 'Balanced' | 'Reflective' = pct >= 68 ? 'High' : pct >= 42 ? 'Balanced' : 'Reflective';
    const guide = TRAIT_GUIDANCE[trait];

    return {
      trait,
      score: pct,
      band,
      strength: pct >= 50 ? guide.highStrength : guide.lowStrength,
      growthEdge: pct >= 50 ? guide.highEdge : guide.lowEdge,
    };
  });

  const lowest = [...scores].sort((a, b) => a.score - b.score)[0];

  const cueMap: Record<string, { cue: string; routine: string; reward: string }> = {
    Openness: {
      cue: 'After my morning beverage at 08:15',
      routine: 'I will spend 12 minutes reading one primary text or scientific abstract outside my field',
      reward: 'Record one actionable connection in my Workspace notebook',
    },
    Conscientiousness: {
      cue: 'When I open my laptop at the start of the workday',
      routine: 'I will define the top 2 verifiable deliverables for the next 90 minutes before checking messages',
      reward: 'Take a 5-minute sunlight break upon completion',
    },
    Extraversion: {
      cue: 'Before a group discussion begins',
      routine: 'I will prepare one concise question or insight to share within the first 10 minutes',
      reward: 'Decompress with 5 minutes of quiet breathing afterward',
    },
    Agreeableness: {
      cue: 'When a scheduling or scope disagreement arises',
      routine: 'I will summarize the other person’s point first, then state my boundary plainly',
      reward: 'Acknowledge mutual clarity in my evening reflection',
    },
    'Emotional Stability': {
      cue: 'When I notice mental tension or rumination rising',
      routine: 'I will take 6 slow exhale-focused breaths and write down what is within my direct control',
      reward: 'Return to one small, concrete next action',
    },
  };

  const plan = cueMap[lowest.trait] || cueMap.Conscientiousness;

  return {
    scores,
    limitationsNotice:
      'Self-report reflection based on the public-domain International Personality Item Pool (IPIP) Big Five framework. Scores represent situational behavioral tendencies for personal reflection, not clinical or diagnostic assessment.',
    habitPlan: {
      cue: plan.cue,
      routine: plan.routine,
      reward: plan.reward,
      implementationIntention: `${plan.cue}, ${plan.routine.charAt(0).toLowerCase() + plan.routine.slice(1)}.`,
    },
  };
}
