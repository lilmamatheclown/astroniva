import crypto from 'node:crypto';
import type { NumerologyCalculationResult, NumerologyRulePack } from '../types/cosmic.ts';

const PYTHAGOREAN_MAP: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

const ARCHETYPES: Record<number, string> = {
  1: 'Initiator & Independent Pioneer',
  2: 'Mediator & Attentive Collaborator',
  3: 'Expressive Communicator & Creator',
  4: 'Architect & Methodical Builder',
  5: 'Explorer & Catalyst of Change',
  6: 'Steward of Care, Craft & Balance',
  7: 'Investigator & Contemplative Seeker',
  8: 'Executive & Material Organizer',
  9: 'Humanitarian & Integrative Synthesist',
  11: 'Master Illuminator & Intuitive Teacher',
  22: 'Master Builder of Enduring Systems',
  33: 'Master Mentor & Compassionate Guide',
};

const LO_SHU_META: Record<number, { label: string; element: string }> = {
  4: { label: 'Practicality & Order', element: 'Wood' },
  9: { label: 'Idealism & Vision', element: 'Fire' },
  2: { label: 'Sensitivity & Intuition', element: 'Earth' },
  3: { label: 'Planning & Intellect', element: 'Wood' },
  5: { label: 'Emotional Center & Will', element: 'Earth' },
  7: { label: 'Reflection & Sacrifice', element: 'Metal' },
  8: { label: 'Wisdom & Detail', element: 'Earth' },
  1: { label: 'Communication & Drive', element: 'Water' },
  6: { label: 'Creativity & Home', element: 'Metal' },
};

const LO_SHU_ORDER = [4, 9, 2, 3, 5, 7, 8, 1, 6];

export function reduceNumberWithSteps(
  raw: number,
  preserveMaster = true
): { value: number; steps: string } {
  const trail: number[] = [raw];
  let curr = raw;
  while (curr > 9 && !(preserveMaster && (curr === 11 || curr === 22 || curr === 33))) {
    curr = String(curr)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
    trail.push(curr);
  }
  return {
    value: curr,
    steps: trail.join(' -> '),
  };
}

export function calculateNumerology(
  fullName: string,
  dateOfBirth: string,
  rulePack: NumerologyRulePack = 'pythagorean-v1',
  targetYear = 2026,
  targetMonth = 12
): NumerologyCalculationResult {
  const map = rulePack === 'chaldean-v1' ? CHALDEAN_MAP : PYTHAGOREAN_MAP;
  const cleanUpper = fullName.toUpperCase().replace(/[^A-Z]/g, '');
  const vowels = new Set(['A', 'E', 'I', 'O', 'U']);

  const letterMatrix = cleanUpper.split('').map((char) => ({
    char,
    digit: map[char] || 0,
    isVowel: vowels.has(char),
  }));

  // Life Path from DOB components
  const [yStr = '1992', mStr = '07', dStr = '14'] = dateOfBirth.split('-');
  const sumDigits = (s: string) => s.split('').reduce((acc, c) => acc + Number(c || 0), 0);
  const yRed = reduceNumberWithSteps(sumDigits(yStr));
  const mRed = reduceNumberWithSteps(sumDigits(mStr));
  const dRed = reduceNumberWithSteps(sumDigits(dStr));
  const lpRaw = yRed.value + mRed.value + dRed.value;
  const lp = reduceNumberWithSteps(lpRaw);

  const exprRaw = letterMatrix.reduce((a, b) => a + b.digit, 0);
  const expr = reduceNumberWithSteps(exprRaw);

  const soulRaw = letterMatrix.filter((l) => l.isVowel).reduce((a, b) => a + b.digit, 0);
  const soul = reduceNumberWithSteps(soulRaw || 1);

  const persRaw = letterMatrix.filter((l) => !l.isVowel).reduce((a, b) => a + b.digit, 0);
  const pers = reduceNumberWithSteps(persRaw || 1);

  const bDayNum = Number(dStr) || 1;
  const bDay = reduceNumberWithSteps(bDayNum);

  const pyRaw = dRed.value + mRed.value + reduceNumberWithSteps(sumDigits(String(targetYear)), false).value;
  const py = reduceNumberWithSteps(pyRaw, false);
  const pmRaw = py.value + reduceNumberWithSteps(targetMonth, false).value;
  const pm = reduceNumberWithSteps(pmRaw, false);

  // Lo Shu Grid from non-zero digits of DOB
  const dobDigits = dateOfBirth.replace(/[^1-9]/g, '').split('').map(Number);
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  for (const d of dobDigits) {
    counts[d] = (counts[d] || 0) + 1;
  }

  const cells = LO_SHU_ORDER.map((digit) => ({
    digit,
    count: counts[digit],
    label: LO_SHU_META[digit].label,
    element: LO_SHU_META[digit].element,
  }));

  const arrows: string[] = [];
  if (counts[4] && counts[9] && counts[2]) arrows.push('Mental Plane (4-9-2): Structured idealism & memory');
  if (counts[3] && counts[5] && counts[7]) arrows.push('Emotional Plane (3-5-7): Intuitive balance & empathy');
  if (counts[8] && counts[1] && counts[6]) arrows.push('Practical Plane (8-1-6): Grounded execution');
  if (counts[4] && counts[5] && counts[6]) arrows.push('Determination Arrow (4-5-6): Persistent follow-through');
  if (counts[2] && counts[5] && counts[8]) arrows.push('Spiritual Balance Arrow (2-5-8): Reflective poise');

  const missingNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n] === 0);
  const reflectiveNotes = missingNumbers.slice(0, 4).map((n) => {
    const meta = LO_SHU_META[n];
    return `Missing ${n} (${meta.label}): Cultivate deliberate habits supporting ${meta.label.toLowerCase()} rather than viewing this as a fixed deficit.`;
  });

  const calculationHash = crypto
    .createHash('sha256')
    .update(`${cleanUpper}|${dateOfBirth}|${rulePack}|${targetYear}-${targetMonth}`)
    .digest('hex')
    .slice(0, 12);

  return {
    engineVersion: 'numerology-deterministic-v1.1',
    rulePack,
    calculationHash,
    fullName,
    dateOfBirth,
    targetYear,
    targetMonth,
    coreNumbers: {
      lifePath: {
        value: lp.value,
        rawSum: lpRaw,
        steps: `(${yStr} -> ${yRed.value}) + (${mStr} -> ${mRed.value}) + (${dStr} -> ${dRed.value}) = ${lp.steps}`,
        archetype: ARCHETYPES[lp.value] || ARCHETYPES[9],
      },
      expression: {
        value: expr.value,
        rawSum: exprRaw,
        steps: `${letterMatrix.length} letters sum to ${exprRaw} -> ${expr.steps}`,
        archetype: ARCHETYPES[expr.value] || ARCHETYPES[9],
      },
      soulUrge: {
        value: soul.value,
        rawSum: soulRaw,
        steps: `Vowels sum to ${soulRaw} -> ${soul.steps}`,
        archetype: ARCHETYPES[soul.value] || ARCHETYPES[9],
      },
      personality: {
        value: pers.value,
        rawSum: persRaw,
        steps: `Consonants sum to ${persRaw} -> ${pers.steps}`,
        archetype: ARCHETYPES[pers.value] || ARCHETYPES[9],
      },
      birthday: {
        value: bDay.value,
        steps: `Day ${bDayNum} -> ${bDay.steps}`,
        archetype: ARCHETYPES[bDay.value] || ARCHETYPES[9],
      },
      personalYear: {
        value: py.value,
        steps: `Birth Month (${mRed.value}) + Day (${dRed.value}) + ${targetYear} -> ${py.steps}`,
        theme: `Year of ${ARCHETYPES[py.value] || 'Integration'}`,
      },
      personalMonth: {
        value: pm.value,
        steps: `Personal Year (${py.value}) + Month (${targetMonth}) -> ${pm.steps}`,
        theme: `Monthly focus on ${ARCHETYPES[pm.value]?.toLowerCase() || 'synthesis'}`,
      },
    },
    letterMatrix,
    loShuGrid: {
      cells,
      arrowsOfStrength: arrows.length > 0 ? arrows : ['Balanced distribution across multiple planes'],
      missingNumbers,
      reflectiveNotes,
    },
  };
}
