import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateAstrologyChart, calculateCompatibility } from './astrologyEngine.ts';
import { calculateNumerology } from './numerologyEngine.ts';
import { calculatePanchang } from './panchangEngine.ts';
import { evaluateVastuPlan } from './vastuEngine.ts';
import { scoreBigFiveReflection } from './psychologyEngine.ts';
import { KnowledgeStore } from './ragEngine.ts';
import { buildDeterministicCombinedAnalysis } from './orchestrator.ts';
import type { BirthProfileInput } from '../types/cosmic.ts';

const SAMPLE_PROFILE_A: BirthProfileInput = {
  name: 'Aarav Sharma',
  dateOfBirth: '1992-07-14',
  timeOfBirth: '06:30',
  timeAccuracy: 'exact',
  city: 'Varanasi, India',
  latitude: 25.3176,
  longitude: 82.9739,
  timezoneOffsetHours: 5.5,
  ayanamsa: 'lahiri',
};

const SAMPLE_PROFILE_B: BirthProfileInput = {
  name: 'Meera Iyer',
  dateOfBirth: '1994-11-03',
  timeOfBirth: '14:15',
  timeAccuracy: 'exact',
  city: 'Chennai, India',
  latitude: 13.0827,
  longitude: 80.2707,
  timezoneOffsetHours: 5.5,
  ayanamsa: 'lahiri',
};

test('Astrology engine produces deterministic sidereal chart and valid houses/dashas', () => {
  const c1 = calculateAstrologyChart(SAMPLE_PROFILE_A);
  const c2 = calculateAstrologyChart(SAMPLE_PROFILE_A);
  assert.equal(c1.calculationHash, c2.calculationHash);
  assert.equal(c1.planets.length, 9);
  assert.equal(c1.houses.length, 12);
  for (const p of c1.planets) {
    assert.ok(p.longitude >= 0 && p.longitude < 360);
    assert.ok(p.house >= 1 && p.house <= 12);
  }
  assert.equal(c1.dashas.length, 9);
  const raman = calculateAstrologyChart({ ...SAMPLE_PROFILE_A, ayanamsa: 'raman' });
  assert.notEqual(c1.ayanamsaDegrees, raman.ayanamsaDegrees);

  const unknownTime = calculateAstrologyChart({ ...SAMPLE_PROFILE_A, timeAccuracy: 'unknown' });
  assert.match(unknownTime.timeSensitivityNotice, /provisional/i);
});

test('Compatibility engine computes Ashtakoota Guna Milan within 0..36 bounds', () => {
  const res = calculateCompatibility(SAMPLE_PROFILE_A, SAMPLE_PROFILE_B);
  assert.equal(res.ashtakootaMax, 36);
  assert.ok(res.ashtakootaTotal >= 0 && res.ashtakootaTotal <= 36);
  assert.equal(res.kootas.length, 8);
});

test('Numerology engine separates Pythagorean and Chaldean rule packs and preserves Lo Shu grid', () => {
  const pyth = calculateNumerology('Aarav Sharma', '1992-07-14', 'pythagorean-v1');
  const chal = calculateNumerology('Aarav Sharma', '1992-07-14', 'chaldean-v1');
  assert.equal(pyth.coreNumbers.lifePath.value, chal.coreNumbers.lifePath.value);
  assert.notEqual(pyth.calculationHash, chal.calculationHash);
  assert.equal(pyth.loShuGrid.cells.length, 9);
  const totalDigits = pyth.loShuGrid.cells.reduce((a, c) => a + c.count, 0);
  assert.equal(totalDigits, 7);
});

test('Numerology Lo Shu counts non-zero digits accurately', () => {
  const res = calculateNumerology('Elena Vance', '1992-07-14', 'pythagorean-v1');
  const totalDigits = res.loShuGrid.cells.reduce((a, c) => a + c.count, 0);
  assert.equal(totalDigits, 7);
});

test('Panchang engine returns valid solar times, 5 limbs, and 8 Choghadiya slots', () => {
  const pan = calculatePanchang('2026-12-07', 'Varanasi, India', 25.3176, 82.9739, 5.5);
  assert.ok(pan.sunrise < pan.sunset);
  assert.equal(pan.choghadiyaDay.length, 8);
  assert.ok(pan.auspiciousWindows.some((w) => w.name === 'Abhijit Muhurat'));
  assert.ok(pan.cautionaryWindows.some((w) => w.name === 'Rahu Kalam'));
  assert.ok(pan.muhuratRecommendations.length >= 7);
});

test('Vastu engine evaluates all 9 Mandala zones with non-structural remedies', () => {
  const res = evaluateVastuPlan('Residential', 'NE', 45, [
    { room: 'Study / Library', direction: 'NE' },
    { room: 'Kitchen', direction: 'NE' },
  ]);
  assert.equal(res.zoneEvaluations.length, 9);
  const ne = res.zoneEvaluations.find((z) => z.direction === 'NE')!;
  assert.equal(ne.status, 'Needs Adjustment');
  assert.ok(ne.nonStructuralRemedy.length > 15);
});

test('Psychology engine applies reverse scoring accurately and includes non-clinical disclaimer', () => {
  const highOpen = scoreBigFiveReflection({ bf1: 5, bf2: 1, bf3: 5, bf4: 1 });
  const openness = highOpen.scores.find((s) => s.trait === 'Openness')!;
  assert.equal(openness.score, 100);
  assert.match(highOpen.limitationsNotice, /not clinical or diagnostic/i);
});

test('KnowledgeStore enforces SHA-256 dedupe, rights isolation, OCR review, and insufficient evidence gate', () => {
  const store = new KnowledgeStore();
  const evalResults = store.runGoldenEvalSuite();
  for (const r of evalResults) {
    assert.equal(r.passed, true, `Golden eval failed for ${r.caseId}: ${r.query}`);
  }

  // Test unsupported query returns insufficientEvidence = true
  const unsupported = store.searchHybrid('exact stock market ticker winners tomorrow');
  assert.equal(unsupported.insufficientEvidence, true);
  assert.equal(unsupported.results.length, 0);

  // Test ingestion + deduplication + review gate + rights filtering
  const first = store.ingestBookDocument({
    title: 'Surya Siddhanta Notes',
    author: 'Archive Scholar',
    tradition: 'Classical Astronomy',
    domain: 'panchang',
    language: 'English',
    rightsScope: 'research_only',
    rawContent:
      'Surya Siddhanta describes mean planetary motions and solar declination tables used in traditional calendrical astronomy.\n\nAccurate eclipse intervals require parallax corrections.',
    ocrConfidence: 0.88,
  });
  assert.equal(first.deduplicated, false);
  assert.equal(first.book.status, 'needs_review');

  const dup = store.ingestBookDocument({
    title: 'Surya Siddhanta Notes Duplicate',
    author: 'Archive Scholar',
    tradition: 'Classical Astronomy',
    domain: 'panchang',
    language: 'English',
    rightsScope: 'research_only',
    rawContent:
      'Surya Siddhanta describes mean planetary motions and solar declination tables used in traditional calendrical astronomy.\n\nAccurate eclipse intervals require parallax corrections.',
    ocrConfidence: 0.88,
  });
  assert.equal(dup.deduplicated, true);

  // Unpublished & research_only should not appear in default user search
  const hidden = store.searchHybrid('parallax corrections eclipse intervals');
  assert.equal(hidden.results.length, 0);

  // Approve book, still hidden unless research_only right is allowed
  store.reviewBookDocument(first.book.id, 'approved_published');
  const stillHiddenByRights = store.searchHybrid('parallax corrections eclipse intervals', {
    allowedRights: ['public_domain', 'private_licensed'],
  });
  assert.equal(stillHiddenByRights.results.length, 0);

  const visibleToResearch = store.searchHybrid('parallax corrections eclipse intervals', {
    allowedRights: ['public_domain', 'private_licensed', 'research_only'],
  });
  assert.ok(visibleToResearch.results.length >= 1);
});

test('Combined analysis orchestrator produces Three-Lens summary, convergences, and tensions with grounded citations', () => {
  const store = new KnowledgeStore();
  const analysis = buildDeterministicCombinedAnalysis(
    {
      profile: SAMPLE_PROFILE_A,
      selectedSystems: ['astrology', 'numerology', 'vastu', 'lalkitab', 'psychology'],
    },
    store
  );
  assert.ok(analysis.convergences.length >= 2);
  assert.ok(analysis.methodologicalTensions.length >= 2);
  assert.ok(analysis.citations.length >= 3);
  assert.ok(analysis.threeLensSummary.observation.length > 20);
  assert.ok(analysis.threeLensSummary.traditional.length > 20);
  assert.ok(analysis.threeLensSummary.evidence.length > 20);
});

import { assessProfileInputs, planGoalIntent } from './personalizationEngine.ts';
import { DEFAULT_MODULES } from '../server/defaultConfig.ts';

test('Personalization engine selects minimal relevant modules by goal & tier and labels input certainty honestly', () => {
  const unknownProfile: BirthProfileInput = {
    ...SAMPLE_PROFILE_A,
    timeAccuracy: 'unknown',
    occupation: undefined,
  };
  const certainty = assessProfileInputs(unknownProfile, { selectedDomains: ['astrology'] });
  const timeItem = certainty.assessments.find((a) => a.field === 'timeOfBirth')!;
  assert.equal(timeItem.certainty, 'missing');
  assert.ok(certainty.missingEssential.some((m) => m.includes('timeOfBirth')));

  const vastuGoal = planGoalIntent({
    question: 'Evaluate Vastu alignment and lighting for my home desk',
    goalCategory: 'auto',
    profile: SAMPLE_PROFILE_A,
    modules: DEFAULT_MODULES,
    userPlanId: 'seeker',
  });
  assert.deepEqual(vastuGoal.recommendedSystems, ['vastu', 'psychology']);
  assert.ok(vastuGoal.excludedSystems.some((e) => e.domain === 'astrology'));

  // Seeker tier excludes scholar-only Lal Kitab
  const financeGoal = planGoalIntent({
    question: 'Improve my financial discipline',
    goalCategory: 'financial_discipline',
    profile: SAMPLE_PROFILE_A,
    modules: DEFAULT_MODULES,
    userPlanId: 'seeker',
  });
  assert.ok(!financeGoal.recommendedSystems.includes('lalkitab'));
  assert.ok(financeGoal.excludedSystems.some((e) => e.domain === 'lalkitab' && /scholar/i.test(e.reason)));
});

test('Modular report orchestrator respects quick_overview vs complete presets, explanation levels, and analytical mode', () => {
  const store = new KnowledgeStore();
  const quick = buildDeterministicCombinedAnalysis(
    {
      profile: SAMPLE_PROFILE_A,
      selectedSystems: ['astrology', 'psychology'],
      presetId: 'quick_overview',
      explanationLevel: 'simple',
      analyticalMode: false,
      question: 'Understand my career direction',
    },
    store
  );
  assert.equal(quick.modularReport?.sections.length, 5);
  assert.equal(quick.modularReport?.explanationLevel, 'simple');

  const complete = buildDeterministicCombinedAnalysis(
    {
      profile: {
        ...SAMPLE_PROFILE_A,
        timeline: [
          {
            id: 't1',
            era: 'past',
            dateOrPeriod: '2020',
            title: 'Senior Role',
            category: 'career',
            notes: 'Led architecture team',
            sourceType: 'user_recorded',
          },
        ],
      },
      selectedSystems: ['astrology', 'numerology', 'psychology'],
      presetId: 'complete',
      explanationLevel: 'expert',
      analyticalMode: true,
    },
    store
  );
  assert.equal(complete.modularReport?.sections.length, 20);
  assert.equal(complete.modularReport?.analyticalMode, true);
  assert.ok(complete.modularReport?.sections.some((s) => s.id === 'historical_context' && s.bullets[0].includes('Senior Role')));
  assert.ok(complete.modularReport?.validationChecks.every((v) => v.passed));
});

