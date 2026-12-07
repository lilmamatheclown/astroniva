import type { CompassDirection, VastuAssessmentResult, VastuRoomPlacement } from '../types/cosmic.ts';

interface ZoneSpec {
  direction: CompassDirection;
  deityOrRegent: string;
  element: 'Jala' | 'Agni' | 'Prithvi' | 'Vayu' | 'Akasha';
  idealRooms: string[];
  traditionalRule: string;
  nonStructuralRemedy: string;
  environmentalNote: string;
}

const ZONE_SPECS: ZoneSpec[] = [
  {
    direction: 'NE',
    deityOrRegent: 'Ishanya (Shiva / Morning Clarity)',
    element: 'Jala',
    idealRooms: ['Prayer / Meditation', 'Study / Library', 'Entrance', 'Living Room'],
    traditionalRule: 'Keep the Northeast open, uncluttered, and welcoming of early morning sunlight.',
    nonStructuralRemedy: 'Clear heavy storage boxes, introduce calm ivory/pale-blue textiles, and place a small water bowl or indoor peace lily.',
    environmentalNote: 'Low morning solar heat gain with diffuse northern sky illumination supports focus.',
  },
  {
    direction: 'E',
    deityOrRegent: 'Indra (Solar Vitality)',
    element: 'Vayu',
    idealRooms: ['Entrance', 'Living Room', 'Study / Library', 'Balcony'],
    traditionalRule: 'East favors morning ventilation and unobstructed window openings.',
    nonStructuralRemedy: 'Keep sheer curtains during daytime, orient study desks facing East or North, and maintain tidy entryways.',
    environmentalNote: 'Eastern orientation captures circadian-supporting morning daylight.',
  },
  {
    direction: 'SE',
    deityOrRegent: 'Agneya (Agni / Metabolic Transformation)',
    element: 'Agni',
    idealRooms: ['Kitchen', 'Electrical / Utility', 'Dining'],
    traditionalRule: 'Fire and culinary activities harmonize with the Southeast solar angle.',
    nonStructuralRemedy: 'If the kitchen lies elsewhere, place warm copper accents or warm-spectrum task lighting in the Southeast corner.',
    environmentalNote: 'Warm late-morning sunlight aids natural drying and kitchen hygiene.',
  },
  {
    direction: 'S',
    deityOrRegent: 'Yama (Structure & Anchoring)',
    element: 'Prithvi',
    idealRooms: ['Master Bedroom', 'Storage', 'Home Office'],
    traditionalRule: 'South and Southwest tolerate heavier mass, storage cabinetry, and grounding furniture.',
    nonStructuralRemedy: 'Use heavier thermal curtains on south-facing glass and anchor bookshelves along interior south walls.',
    environmentalNote: 'High afternoon solar load benefits from shading and thermal mass.',
  },
  {
    direction: 'SW',
    deityOrRegent: 'Nairutya (Stability & Earth)',
    element: 'Prithvi',
    idealRooms: ['Master Bedroom', 'Safe / Archives', 'Heavy Storage'],
    traditionalRule: 'Traditional texts assign Nairutya to grounding rest and primary stewardship.',
    nonStructuralRemedy: 'Keep Southwest walls solid-toned (ochre, warm sand), avoid open water features here, and sleep with head toward South or East.',
    environmentalNote: 'Afternoon thermal warmth settles in Southwest rooms; breathable bedding improves rest.',
  },
  {
    direction: 'W',
    deityOrRegent: 'Varuna (Reflection & Evening Calm)',
    element: 'Jala',
    idealRooms: ['Dining', 'Bedroom', 'Study / Library'],
    traditionalRule: 'West supports evening gathering, dining, and disciplined study.',
    nonStructuralRemedy: 'Use glare-reducing blinds for late afternoon sun and keep work surfaces organized.',
    environmentalNote: 'Low-angle afternoon sun creates glare; warm neutral walls soften contrast.',
  },
  {
    direction: 'NW',
    deityOrRegent: 'Vayavya (Vayu / Movement & Guests)',
    element: 'Vayu',
    idealRooms: ['Guest Room', 'Movement / Staircase', 'Home Office', 'Storage'],
    traditionalRule: 'Northwest governs airflow, circulation, guests, and transition.',
    nonStructuralRemedy: 'Ensure cross-ventilation windows open smoothly and avoid stagnant clutter in Northwest closets.',
    environmentalNote: 'Prevailing breeze patterns in many northern-hemisphere regions enter via NW/W.',
  },
  {
    direction: 'N',
    deityOrRegent: 'Kubera (Flow & Prosperity)',
    element: 'Jala',
    idealRooms: ['Home Office', 'Living Room', 'Entrance', 'Treasury / Desk'],
    traditionalRule: 'North favors open sightlines, calm acoustics, and clear work desks.',
    nonStructuralRemedy: 'Keep northern windows clean, avoid stacking dark tall shelving across windows, and work facing North.',
    environmentalNote: 'Northern daylight offers even, glare-free illumination ideal for reading and screen work.',
  },
  {
    direction: 'Center',
    deityOrRegent: 'Brahmasthan (Akasha / Open Core)',
    element: 'Akasha',
    idealRooms: ['Open Courtyard / Hall', 'Living Room'],
    traditionalRule: 'Mayamata emphasizes leaving the central Brahmasthan unobstructed for movement and light.',
    nonStructuralRemedy: 'Keep central floor pathways clear of heavy pillars or low clutter; prioritize warm overhead ambient light.',
    environmentalNote: 'Unobstructed central circulation reduces indoor air dead-zones and visual crowding.',
  },
];

export function evaluateVastuPlan(
  propertyType: VastuAssessmentResult['propertyType'],
  entranceDirection: CompassDirection,
  bearingDegrees: number,
  placements: VastuRoomPlacement[]
): VastuAssessmentResult {
  const entranceIdeal = ['N', 'NE', 'E', 'NW'].includes(entranceDirection);
  let totalScore = entranceIdeal ? 86 : 74;

  const elementScores: Record<'Akasha' | 'Vayu' | 'Agni' | 'Jala' | 'Prithvi', number> = {
    Akasha: 78,
    Vayu: 76,
    Agni: 74,
    Jala: 80,
    Prithvi: 82,
  };

  const zoneEvaluations = ZONE_SPECS.map((spec) => {
    const roomsHere = placements.filter((p) => p.direction === spec.direction).map((p) => p.room);
    const hasIdeal = roomsHere.some((r) => spec.idealRooms.some((ir) => r.toLowerCase().includes(ir.toLowerCase().split(' ')[0])));
    const hasConflict =
      (spec.direction === 'NE' && roomsHere.some((r) => r.toLowerCase().includes('kitchen') || r.toLowerCase().includes('toilet'))) ||
      (spec.direction === 'SW' && roomsHere.some((r) => r.toLowerCase().includes('water') || r.toLowerCase().includes('prayer'))) ||
      (spec.direction === 'Center' && roomsHere.some((r) => r.toLowerCase().includes('storage') || r.toLowerCase().includes('kitchen')));

    let status: 'Aligned' | 'Moderate' | 'Needs Adjustment' = 'Aligned';
    if (hasConflict) {
      status = 'Needs Adjustment';
      totalScore -= 7;
      elementScores[spec.element] -= 16;
    } else if (roomsHere.length > 0 && !hasIdeal) {
      status = 'Moderate';
      totalScore -= 2;
      elementScores[spec.element] -= 5;
    } else if (hasIdeal) {
      elementScores[spec.element] += 8;
    }

    return {
      direction: spec.direction,
      deityOrRegent: spec.deityOrRegent,
      element: spec.element,
      assignedRooms: roomsHere,
      status,
      traditionalRule: spec.traditionalRule,
      nonStructuralRemedy: spec.nonStructuralRemedy,
      environmentalNote: spec.environmentalNote,
    };
  });

  const clampPct = (v: number) => Math.max(35, Math.min(96, v));
  const elementMeta: { element: 'Akasha' | 'Vayu' | 'Agni' | 'Jala' | 'Prithvi'; english: string }[] = [
    { element: 'Jala', english: 'Water / Clarity' },
    { element: 'Agni', english: 'Fire / Vitality' },
    { element: 'Prithvi', english: 'Earth / Stability' },
    { element: 'Vayu', english: 'Air / Circulation' },
    { element: 'Akasha', english: 'Space / Openness' },
  ];

  const elementBalance = elementMeta.map((em) => {
    const percentage = clampPct(elementScores[em.element]);
    const status: 'Balanced' | 'Excess' | 'Deficit' = percentage >= 70 ? 'Balanced' : 'Deficit';
    return { ...em, percentage, status };
  });

  return {
    propertyType,
    entranceDirection,
    bearingDegrees,
    overallHarmonyScore: Math.max(48, Math.min(96, totalScore)),
    elementBalance,
    zoneEvaluations,
  };
}
