import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  answerAppHelpQuestion,
  CITY_CATALOG,
  EXPLORE_CATEGORIES,
  findGlossaryEntry,
  formatFriendlyError,
  GLOSSARY_TERMS,
  HELP_TOPICS,
  searchCities,
} from './glossary.ts';

describe('UX Glossary, City Catalog, Help Assistant, and Friendly Error Formatter', () => {
  it('provides plain-language glossary definitions for key astrology, timing, and home terms', () => {
    assert.ok(GLOSSARY_TERMS.length >= 18);
    const nakshatra = findGlossaryEntry('Nakshatra');
    assert.ok(nakshatra);
    assert.match(nakshatra.shortMeaning, /27/);

    const lagna = findGlossaryEntry('Ascendant');
    assert.ok(lagna);
    assert.equal(lagna.id, 'lagna');

    const rahukaal = findGlossaryEntry('rahu_kaal');
    assert.ok(rahukaal);
    assert.ok(rahukaal.everydayExample.length > 10);
  });

  it('searches global & Indian cities cleanly without requiring coordinates', () => {
    assert.ok(CITY_CATALOG.length >= 20);
    const varanasi = searchCities('varanasi');
    assert.equal(varanasi[0]?.city, 'Varanasi, India');
    const london = searchCities('uk');
    assert.ok(london.some((c) => c.city.includes('London')));
  });

  it('organizes Explore Hub into 5 human-centered categories', () => {
    assert.equal(EXPLORE_CATEGORIES.length, 5);
    assert.deepEqual(
      EXPLORE_CATEGORIES.map((g) => g.id),
      ['myself', 'mylife', 'myhome', 'mytime', 'knowledge']
    );
  });

  it('answers common beginner questions deterministically with navigation actions', () => {
    assert.ok(HELP_TOPICS.length >= 5);

    const saved = answerAppHelpQuestion('Where do I find my saved reports?');
    assert.equal(saved.actionScreen, 'workspace');

    const term = answerAppHelpQuestion('What does Nakshatra mean?');
    assert.ok(term.matchedGlossary);
    assert.equal(term.matchedGlossary.id, 'nakshatra');

    const timing = answerAppHelpQuestion('How do I pick a good date?');
    assert.equal(timing.actionScreen, 'panchang');
  });

  it('translates HTTP and network errors into calm 3-part user messages', () => {
    const authErr = formatFriendlyError(new Error('401 Unauthorized'));
    assert.match(authErr.title, /sign in/i);
    assert.ok(authErr.whatYouCanDo.length > 10);

    const netErr = formatFriendlyError('Failed to fetch');
    assert.match(netErr.title, /server|connection/i);
    assert.doesNotMatch(netErr.whatHappened, /stack|TypeError/i);
  });
});
