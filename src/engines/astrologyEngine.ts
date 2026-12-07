import crypto from 'node:crypto';
import type {
  AstrologyCalculationResult,
  AyanamsaSystem,
  BirthProfileInput,
  CompatibilityResult,
  DashaPeriod,
  HouseInfo,
  KootaItem,
  PlanetPosition,
  YogaMatch,
} from '../types/cosmic.ts';

const SIGNS = [
  { name: 'Aries', sanskrit: 'Mesha', lord: 'Mars', element: 'Fire' },
  { name: 'Taurus', sanskrit: 'Vrishabha', lord: 'Venus', element: 'Earth' },
  { name: 'Gemini', sanskrit: 'Mithuna', lord: 'Mercury', element: 'Air' },
  { name: 'Cancer', sanskrit: 'Karka', lord: 'Moon', element: 'Water' },
  { name: 'Leo', sanskrit: 'Simha', lord: 'Sun', element: 'Fire' },
  { name: 'Virgo', sanskrit: 'Kanya', lord: 'Mercury', element: 'Earth' },
  { name: 'Libra', sanskrit: 'Tula', lord: 'Venus', element: 'Air' },
  { name: 'Scorpio', sanskrit: 'Vrishchika', lord: 'Mars', element: 'Water' },
  { name: 'Sagittarius', sanskrit: 'Dhanu', lord: 'Jupiter', element: 'Fire' },
  { name: 'Capricorn', sanskrit: 'Makara', lord: 'Saturn', element: 'Earth' },
  { name: 'Aquarius', sanskrit: 'Kumbha', lord: 'Saturn', element: 'Air' },
  { name: 'Pisces', sanskrit: 'Meena', lord: 'Jupiter', element: 'Water' },
];

const NAKSHATRAS = [
  { name: 'Ashwini', ruler: 'Ketu', gana: 'Deva', nadi: 'Adi', yoni: 'Ashva' },
  { name: 'Bharani', ruler: 'Venus', gana: 'Manushya', nadi: 'Madhya', yoni: 'Gaja' },
  { name: 'Krittika', ruler: 'Sun', gana: 'Rakshasa', nadi: 'Antya', yoni: 'Mesha' },
  { name: 'Rohini', ruler: 'Moon', gana: 'Manushya', nadi: 'Antya', yoni: 'Sarpa' },
  { name: 'Mrigashira', ruler: 'Mars', gana: 'Deva', nadi: 'Madhya', yoni: 'Sarpa' },
  { name: 'Ardra', ruler: 'Rahu', gana: 'Manushya', nadi: 'Adi', yoni: 'Shwan' },
  { name: 'Punarvasu', ruler: 'Jupiter', gana: 'Deva', nadi: 'Adi', yoni: 'Marjara' },
  { name: 'Pushya', ruler: 'Saturn', gana: 'Deva', nadi: 'Madhya', yoni: 'Mesha' },
  { name: 'Ashlesha', ruler: 'Mercury', gana: 'Rakshasa', nadi: 'Antya', yoni: 'Marjara' },
  { name: 'Magha', ruler: 'Ketu', gana: 'Rakshasa', nadi: 'Antya', yoni: 'Mushika' },
  { name: 'Purva Phalguni', ruler: 'Venus', gana: 'Manushya', nadi: 'Madhya', yoni: 'Mushika' },
  { name: 'Uttara Phalguni', ruler: 'Sun', gana: 'Manushya', nadi: 'Adi', yoni: 'Gau' },
  { name: 'Hasta', ruler: 'Moon', gana: 'Deva', nadi: 'Adi', yoni: 'Mahisha' },
  { name: 'Chitra', ruler: 'Mars', gana: 'Rakshasa', nadi: 'Madhya', yoni: 'Vyaghra' },
  { name: 'Swati', ruler: 'Rahu', gana: 'Deva', nadi: 'Antya', yoni: 'Mahisha' },
  { name: 'Vishakha', ruler: 'Jupiter', gana: 'Rakshasa', nadi: 'Antya', yoni: 'Vyaghra' },
  { name: 'Anuradha', ruler: 'Saturn', gana: 'Deva', nadi: 'Madhya', yoni: 'Mriga' },
  { name: 'Jyeshtha', ruler: 'Mercury', gana: 'Rakshasa', nadi: 'Adi', yoni: 'Mriga' },
  { name: 'Mula', ruler: 'Ketu', gana: 'Rakshasa', nadi: 'Adi', yoni: 'Shwan' },
  { name: 'Purva Ashadha', ruler: 'Venus', gana: 'Manushya', nadi: 'Madhya', yoni: 'Vanara' },
  { name: 'Uttara Ashadha', ruler: 'Sun', gana: 'Manushya', nadi: 'Antya', yoni: 'Nakula' },
  { name: 'Shravana', ruler: 'Moon', gana: 'Deva', nadi: 'Antya', yoni: 'Vanara' },
  { name: 'Dhanishta', ruler: 'Mars', gana: 'Rakshasa', nadi: 'Madhya', yoni: 'Simha' },
  { name: 'Shatabhisha', ruler: 'Rahu', gana: 'Rakshasa', nadi: 'Adi', yoni: 'Ashva' },
  { name: 'Purva Bhadrapada', ruler: 'Jupiter', gana: 'Manushya', nadi: 'Adi', yoni: 'Simha' },
  { name: 'Uttara Bhadrapada', ruler: 'Saturn', gana: 'Manushya', nadi: 'Madhya', yoni: 'Gau' },
  { name: 'Revati', ruler: 'Mercury', gana: 'Deva', nadi: 'Antya', yoni: 'Gaja' },
];

const HOUSE_KARAKAS: { karaka: string; themes: string[] }[] = [
  { karaka: 'Sun', themes: ['Self-identity', 'Vitality', 'Temperament', 'Physical constitution'] },
  { karaka: 'Jupiter', themes: ['Resources', 'Speech', 'Family values', 'Sustenance'] },
  { karaka: 'Mars', themes: ['Initiative', 'Siblings', 'Communication', 'Courage'] },
  { karaka: 'Moon', themes: ['Home', 'Emotional roots', 'Mother', 'Inner contentment'] },
  { karaka: 'Jupiter', themes: ['Intellect', 'Creativity', 'Study', 'Purva Punya'] },
  { karaka: 'Mars/Saturn', themes: ['Daily service', 'Discipline', 'Health routines', 'Obstacles'] },
  { karaka: 'Venus', themes: ['Partnerships', 'Contracts', 'Balance', 'Public interface'] },
  { karaka: 'Saturn', themes: ['Transformation', 'Research', 'Depth', 'Shared resources'] },
  { karaka: 'Jupiter', themes: ['Dharma', 'Philosophy', 'Mentors', 'Long journeys'] },
  { karaka: 'Mercury/Saturn', themes: ['Vocation', 'Public duty', 'Karma', 'Achievement'] },
  { karaka: 'Jupiter', themes: ['Community', 'Gains', 'Aspirations', 'Networks'] },
  { karaka: 'Saturn', themes: ['Contemplation', 'Rest', 'Retreat', 'Liberation'] },
];

const VIMSHOTTARI_ORDER: { planet: string; sanskrit: string; years: number }[] = [
  { planet: 'Ketu', sanskrit: 'केतु', years: 7 },
  { planet: 'Venus', sanskrit: 'शुक्र', years: 20 },
  { planet: 'Sun', sanskrit: 'सूर्य', years: 6 },
  { planet: 'Moon', sanskrit: 'चन्द्र', years: 10 },
  { planet: 'Mars', sanskrit: 'मङ्गल', years: 7 },
  { planet: 'Rahu', sanskrit: 'राहु', years: 18 },
  { planet: 'Jupiter', sanskrit: 'बृहस्पति', years: 16 },
  { planet: 'Saturn', sanskrit: 'शनि', years: 19 },
  { planet: 'Mercury', sanskrit: 'बुध', years: 17 },
];

const EXALTATION_SIGNS: Record<string, number> = {
  Sun: 0,
  Moon: 1,
  Mars: 9,
  Mercury: 5,
  Jupiter: 3,
  Venus: 11,
  Saturn: 6,
  Rahu: 1,
  Ketu: 7,
};

const DEBILITATION_SIGNS: Record<string, number> = {
  Sun: 6,
  Moon: 7,
  Mars: 3,
  Mercury: 11,
  Jupiter: 9,
  Venus: 5,
  Saturn: 0,
  Rahu: 7,
  Ketu: 1,
};

const OWN_SIGNS: Record<string, number[]> = {
  Sun: [4],
  Moon: [3],
  Mars: [0, 7],
  Mercury: [2, 5],
  Jupiter: [8, 11],
  Venus: [1, 6],
  Saturn: [9, 10],
  Rahu: [10],
  Ketu: [7],
};

function norm360(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function degToRad(d: number): number {
  return (d * Math.PI) / 180;
}

function radToDeg(r: number): number {
  return (r * 180) / Math.PI;
}

export function formatDegreeDms(degInSign: number): string {
  const d = Math.floor(degInSign);
  const rem = (degInSign - d) * 60;
  const m = Math.floor(rem);
  const s = Math.round((rem - m) * 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d)}°${pad(m)}'${pad(s === 60 ? 59 : s)}"`;
}

export function computeJulianDay(dateStr: string, timeStr: string, tzOffsetHours: number): number {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour = 12, minute = 0] = (timeStr || '12:00').split(':').map(Number);
  const utcHours = hour + minute / 60 - tzOffsetHours;

  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const jd =
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    utcHours / 24 +
    B -
    1524.5;
  return Number(jd.toFixed(6));
}

export function computeAyanamsa(jd: number, system: AyanamsaSystem): number {
  const yearsFrom2000 = (jd - 2451545.0) / 365.25;
  const base2000 = system === 'lahiri' ? 23.857 : system === 'kp' ? 23.792 : 22.41;
  const precessionPerYear = 50.29 / 3600;
  return Number((base2000 + yearsFrom2000 * precessionPerYear).toFixed(4));
}

function getDignity(planet: string, signIndex: number): PlanetPosition['dignity'] {
  if (EXALTATION_SIGNS[planet] === signIndex) return 'Exalted';
  if (DEBILITATION_SIGNS[planet] === signIndex) return 'Debilitated';
  if (OWN_SIGNS[planet]?.includes(signIndex)) return 'Own Sign';
  return signIndex % 2 === 0 ? 'Friendly' : 'Neutral';
}

function addYearsToDate(dateStr: string, years: number): string {
  const base = new Date(`${dateStr}T00:00:00Z`);
  const days = Math.round(years * 365.2425);
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

export function calculateAstrologyChart(
  rawProfile: BirthProfileInput,
  referenceDateIso = '2026-12-07'
): AstrologyCalculationResult {
  const ayanamsaSystem: AyanamsaSystem = rawProfile.ayanamsa ?? 'lahiri';
  const effectiveTime = rawProfile.timeAccuracy === 'unknown' ? '12:00' : rawProfile.timeOfBirth || '12:00';
  const jd = computeJulianDay(rawProfile.dateOfBirth, effectiveTime, rawProfile.timezoneOffsetHours);
  const ayanamsa = computeAyanamsa(jd, ayanamsaSystem);
  const d = jd - 2451545.0; // days since J2000.0
  const T = d / 36525;

  // Sun tropical longitude (low-precision astronomical formula accurate within ~0.01 deg)
  const gSun = norm360(357.529 + 0.98560028 * d);
  const qSun = norm360(280.459 + 0.98564736 * d);
  const sunTrop = norm360(qSun + 1.915 * Math.sin(degToRad(gSun)) + 0.02 * Math.sin(degToRad(2 * gSun)));

  // Moon tropical longitude (main periodic terms)
  const lMoon = norm360(218.316 + 13.176396 * d);
  const mMoon = norm360(134.963 + 13.064993 * d);
  const fMoon = norm360(93.272 + 13.22935 * d);
  const dMoon = norm360(lMoon - sunTrop);
  const moonTrop = norm360(
    lMoon +
      6.289 * Math.sin(degToRad(mMoon)) +
      1.274 * Math.sin(degToRad(2 * dMoon - mMoon)) +
      0.658 * Math.sin(degToRad(2 * dMoon)) +
      0.214 * Math.sin(degToRad(2 * mMoon)) -
      0.186 * Math.sin(degToRad(gSun))
  );

  // Heliocentric-to-geocentric simplified orbital models for inner & outer planets
  const heliocentricPlanet = (L0: number, n: number, w: number, e: number, a: number) => {
    const M = norm360(L0 + n * d - w);
    const L = norm360(L0 + n * d + radToDeg(2 * e * Math.sin(degToRad(M))));
    const r = a * (1 - e * Math.cos(degToRad(M)));
    const rE = 1.00014 - 0.01671 * Math.cos(degToRad(gSun));
    const lE = sunTrop + 180;
    const x = r * Math.cos(degToRad(L)) - rE * Math.cos(degToRad(lE));
    const y = r * Math.sin(degToRad(L)) - rE * Math.sin(degToRad(lE));
    return norm360(radToDeg(Math.atan2(y, x)));
  };

  const mercuryTrop = heliocentricPlanet(252.251, 4.09233445, 77.456, 0.20563, 0.3871);
  const venusTrop = heliocentricPlanet(181.979, 1.60213034, 131.564, 0.00677, 0.7233);
  const marsTrop = heliocentricPlanet(355.433, 0.52402068, 336.06, 0.0934, 1.5237);
  const jupiterTrop = heliocentricPlanet(34.351, 0.08309121, 14.331, 0.04849, 5.2026);
  const saturnTrop = heliocentricPlanet(50.077, 0.03345965, 93.057, 0.05555, 9.5549);

  // Mean Lunar Node (Rahu) & Ketu
  const rahuTrop = norm360(125.04452 - 1934.136261 * T);
  const ketuTrop = norm360(rahuTrop + 180);

  // Local Sidereal Time & Ascendant
  const gmst = norm360(280.46061837 + 360.98564736629 * d);
  const lst = norm360(gmst + rawProfile.longitude);
  const eps = 23.439291 - 0.0130042 * T;
  const lstRad = degToRad(lst);
  const epsRad = degToRad(eps);
  const latRad = degToRad(rawProfile.latitude);
  const ascY = Math.cos(lstRad);
  const ascX = -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  const ascTrop = norm360(radToDeg(Math.atan2(ascY, ascX)));
  const ascSidereal = norm360(ascTrop - ayanamsa);
  const ascSignIndex = Math.floor(ascSidereal / 30);
  const ascNakIdx = Math.floor(ascSidereal / (360 / 27));
  const ascPada = Math.floor((ascSidereal % (360 / 27)) / (360 / 108)) + 1;

  // Check retrograde via +1 day delta
  const checkRetro = (fn: (dd: number) => number, baseD: number) => {
    const p0 = fn(baseD);
    const p1 = fn(baseD + 1);
    const diff = ((p1 - p0 + 540) % 360) - 180;
    return diff < 0;
  };

  const heliocentricDelta = (L0: number, n: number, w: number, e: number, a: number) => (dd: number) => {
    const gS = norm360(357.529 + 0.98560028 * dd);
    const qS = norm360(280.459 + 0.98564736 * dd);
    const sT = norm360(qS + 1.915 * Math.sin(degToRad(gS)));
    const M = norm360(L0 + n * dd - w);
    const L = norm360(L0 + n * dd + radToDeg(2 * e * Math.sin(degToRad(M))));
    const r = a * (1 - e * Math.cos(degToRad(M)));
    const rE = 1.00014 - 0.01671 * Math.cos(degToRad(gS));
    const lE = sT + 180;
    const x = r * Math.cos(degToRad(L)) - rE * Math.cos(degToRad(lE));
    const y = r * Math.sin(degToRad(L)) - rE * Math.sin(degToRad(lE));
    return norm360(radToDeg(Math.atan2(y, x)));
  };

  const rawPlanets = [
    { id: 'sun', name: 'Sun', sanskritName: 'Surya', symbol: 'Su', trop: sunTrop, retro: false },
    { id: 'moon', name: 'Moon', sanskritName: 'Chandra', symbol: 'Mo', trop: moonTrop, retro: false },
    {
      id: 'mars',
      name: 'Mars',
      sanskritName: 'Mangala',
      symbol: 'Ma',
      trop: marsTrop,
      retro: checkRetro(heliocentricDelta(355.433, 0.52402068, 336.06, 0.0934, 1.5237), d),
    },
    {
      id: 'mercury',
      name: 'Mercury',
      sanskritName: 'Budha',
      symbol: 'Me',
      trop: mercuryTrop,
      retro: checkRetro(heliocentricDelta(252.251, 4.09233445, 77.456, 0.20563, 0.3871), d),
    },
    {
      id: 'jupiter',
      name: 'Jupiter',
      sanskritName: 'Guru',
      symbol: 'Ju',
      trop: jupiterTrop,
      retro: checkRetro(heliocentricDelta(34.351, 0.08309121, 14.331, 0.04849, 5.2026), d),
    },
    {
      id: 'venus',
      name: 'Venus',
      sanskritName: 'Shukra',
      symbol: 'Ve',
      trop: venusTrop,
      retro: checkRetro(heliocentricDelta(181.979, 1.60213034, 131.564, 0.00677, 0.7233), d),
    },
    {
      id: 'saturn',
      name: 'Saturn',
      sanskritName: 'Shani',
      symbol: 'Sa',
      trop: saturnTrop,
      retro: checkRetro(heliocentricDelta(50.077, 0.03345965, 93.057, 0.05555, 9.5549), d),
    },
    { id: 'rahu', name: 'Rahu', sanskritName: 'Rahu', symbol: 'Ra', trop: rahuTrop, retro: true },
    { id: 'ketu', name: 'Ketu', sanskritName: 'Ketu', symbol: 'Ke', trop: ketuTrop, retro: true },
  ];

  const planets: PlanetPosition[] = rawPlanets.map((p) => {
    const sidereal = norm360(p.trop - ayanamsa);
    const signIndex = Math.floor(sidereal / 30);
    const degInSign = sidereal % 30;
    const nakIdx = Math.floor(sidereal / (360 / 27));
    const pada = Math.floor((sidereal % (360 / 27)) / (360 / 108)) + 1;
    const house = ((signIndex - ascSignIndex + 12) % 12) + 1;
    return {
      id: p.id,
      name: p.name,
      sanskritName: p.sanskritName,
      symbol: p.symbol,
      longitude: Number(sidereal.toFixed(4)),
      signIndex,
      signName: SIGNS[signIndex].name,
      signSanskrit: SIGNS[signIndex].sanskrit,
      degreeInSign: Number(degInSign.toFixed(4)),
      degreeFormatted: formatDegreeDms(degInSign),
      nakshatraIndex: nakIdx,
      nakshatraName: NAKSHATRAS[nakIdx].name,
      pada,
      house,
      retrograde: p.retro,
      dignity: getDignity(p.name, signIndex),
    };
  });

  const houses: HouseInfo[] = Array.from({ length: 12 }, (_, idx) => {
    const houseNumber = idx + 1;
    const signIndex = (ascSignIndex + idx) % 12;
    const planetsHere = planets.filter((p) => p.house === houseNumber).map((p) => p.name);
    return {
      houseNumber,
      signIndex,
      signName: SIGNS[signIndex].name,
      signSanskrit: SIGNS[signIndex].sanskrit,
      lord: SIGNS[signIndex].lord,
      planets: planetsHere,
      karaka: HOUSE_KARAKAS[idx].karaka,
      themes: HOUSE_KARAKAS[idx].themes,
    };
  });

  const moon = planets.find((p) => p.id === 'moon')!;
  const sun = planets.find((p) => p.id === 'sun')!;
  const mercury = planets.find((p) => p.id === 'mercury')!;
  const jupiter = planets.find((p) => p.id === 'jupiter')!;
  const mars = planets.find((p) => p.id === 'mars')!;

  // Vimshottari Mahadasha starting at birth Moon Nakshatra
  const nakSpan = 360 / 27;
  const elapsedFraction = (moon.longitude % nakSpan) / nakSpan;
  const startRuler = NAKSHATRAS[moon.nakshatraIndex].ruler;
  const startOrderIdx = VIMSHOTTARI_ORDER.findIndex((o) => o.planet === startRuler);
  const dashas: DashaPeriod[] = [];
  let cursorDate = rawProfile.dateOfBirth;

  for (let i = 0; i < 9; i++) {
    const item = VIMSHOTTARI_ORDER[(startOrderIdx + i) % 9];
    const durationYears = i === 0 ? item.years * (1 - elapsedFraction) : item.years;
    const endDate = addYearsToDate(cursorDate, durationYears);
    const isCurrent = referenceDateIso >= cursorDate && referenceDateIso <= endDate;

    // Antardashas within this Mahadasha
    const antardashas: DashaPeriod['antardashas'] = [];
    let subCursor = cursorDate;
    const mahaIdx = VIMSHOTTARI_ORDER.findIndex((o) => o.planet === item.planet);
    for (let j = 0; j < 9; j++) {
      const subItem = VIMSHOTTARI_ORDER[(mahaIdx + j) % 9];
      const subYears = (durationYears * subItem.years) / 120;
      const subEnd = j === 8 ? endDate : addYearsToDate(subCursor, subYears);
      antardashas.push({
        planet: subItem.planet,
        startDate: subCursor,
        endDate: subEnd,
        isCurrent: referenceDateIso >= subCursor && referenceDateIso <= subEnd,
      });
      subCursor = subEnd;
    }

    dashas.push({
      planet: item.planet,
      sanskrit: item.sanskrit,
      startDate: cursorDate,
      endDate,
      years: Number(durationYears.toFixed(2)),
      isCurrent,
      antardashas,
    });
    cursorDate = endDate;
  }

  // Classical Yoga evaluation
  const kendraFromMoon = ((jupiter.signIndex - moon.signIndex + 12) % 12) + 1;
  const gajakesari = [1, 4, 7, 10].includes(kendraFromMoon);
  const budhaditya = sun.signIndex === mercury.signIndex;
  const hamsa =
    (jupiter.dignity === 'Exalted' || jupiter.dignity === 'Own Sign') &&
    [1, 4, 7, 10].includes(jupiter.house);
  const chandraMangala = moon.signIndex === mars.signIndex || ((mars.signIndex - moon.signIndex + 12) % 12 === 6);

  const yogas: YogaMatch[] = [
    {
      name: 'Budhaditya Yoga',
      sanskrit: 'बुधादित्य योग',
      present: budhaditya,
      planetsInvolved: ['Sun', 'Mercury'],
      traditionalNote: budhaditya
        ? `Sun and Mercury share ${sun.signName}, associated in classical texts with analytical clarity and articulate synthesis.`
        : `Sun (${sun.signName}) and Mercury (${mercury.signName}) occupy separate signs.`,
      sourceRef: 'BPHS-41-12',
    },
    {
      name: 'Gajakesari Yoga',
      sanskrit: 'गजकेसरी योग',
      present: gajakesari,
      planetsInvolved: ['Jupiter', 'Moon'],
      traditionalNote: gajakesari
        ? `Jupiter sits in Kendra (${kendraFromMoon}th) from the Moon, symbolizing counsel, principled reach, and steady judgment.`
        : `Jupiter sits in house ${kendraFromMoon} from the Moon (non-Kendra angle).`,
      sourceRef: 'BPHS-41-33',
    },
    {
      name: 'Hamsa Mahapurusha',
      sanskrit: 'हंस योग',
      present: hamsa,
      planetsInvolved: ['Jupiter'],
      traditionalNote: hamsa
        ? `Jupiter occupies a Kendra house (${jupiter.house}) in ${jupiter.dignity} dignity, traditionally linked with ethical scholarship.`
        : `Jupiter is in House ${jupiter.house} (${jupiter.dignity}); requires Kendra + Own/Exalted dignity.`,
      sourceRef: 'BPHS-75-06',
    },
    {
      name: 'Chandra-Mangala Yoga',
      sanskrit: 'चन्द्र-मङ्गल योग',
      present: chandraMangala,
      planetsInvolved: ['Moon', 'Mars'],
      traditionalNote: chandraMangala
        ? 'Moon and Mars share or oppose the same axis, associated with decisive drive and practical enterprise.'
        : 'Moon and Mars are neither conjunct nor in 1/7 opposition.',
      sourceRef: 'BPHS-41-40',
    },
  ];

  // Mangal Dosha check (Houses 1, 2, 4, 7, 8, 12 from Lagna) with classical cancellations
  const mangalRaw = [1, 2, 4, 7, 8, 12].includes(mars.house);
  const mangalCancelled =
    mangalRaw &&
    (mars.dignity === 'Own Sign' ||
      mars.dignity === 'Exalted' ||
      jupiter.house === mars.house ||
      Math.abs(jupiter.house - mars.house) === 6);

  const mangalExplanation = !mangalRaw
    ? `Mars occupies House ${mars.house} (${mars.signName}); classical Mangal Dosha positions (1, 2, 4, 7, 8, 12) do not apply.`
    : mangalCancelled
      ? `Mars sits in House ${mars.house}, but classical cancellation (Mangal Bhanga) applies via ${mars.dignity} dignity or benefic Jupiter influence.`
      : `Mars sits in House ${mars.house} (${mars.signName}). Traditional synastry evaluates Mars intensity alongside emotional communication habits.`;

  const hashPayload = JSON.stringify({
    date: rawProfile.dateOfBirth,
    time: effectiveTime,
    lat: rawProfile.latitude,
    lon: rawProfile.longitude,
    tz: rawProfile.timezoneOffsetHours,
    ayanamsaSystem,
  });
  const calculationHash = crypto.createHash('sha256').update(hashPayload).digest('hex').slice(0, 12);

  const timeSensitivityNotice =
    rawProfile.timeAccuracy === 'exact'
      ? 'Ascendant (Lagna), House cusps, and Antardasha boundaries are computed for the exact supplied birth minute.'
      : rawProfile.timeAccuracy === 'approximate'
        ? 'Birth time marked approximate (±30 min): Planetary signs remain stable, while Lagna degree near sign borders may shift.'
        : 'Birth time marked unknown (solar noon baseline used): Treat Moon Nakshatra & planetary signs as stable; House placements & Lagna are provisional.';

  return {
    engineVersion: 'jyotish-sidereal-v1.4',
    calculationHash,
    generatedAt: new Date().toISOString(),
    profile: { ...rawProfile, timeOfBirth: effectiveTime, ayanamsa: ayanamsaSystem },
    ayanamsaSystem,
    ayanamsaDegrees: ayanamsa,
    julianDay: jd,
    ascendant: {
      longitude: Number(ascSidereal.toFixed(4)),
      signIndex: ascSignIndex,
      signName: SIGNS[ascSignIndex].name,
      signSanskrit: SIGNS[ascSignIndex].sanskrit,
      degreeFormatted: formatDegreeDms(ascSidereal % 30),
      nakshatraName: NAKSHATRAS[ascNakIdx].name,
      pada: ascPada,
    },
    moonSign: `${moon.signName} (${moon.signSanskrit})`,
    sunSign: `${sun.signName} (${sun.signSanskrit})`,
    janmaNakshatra: `${moon.nakshatraName} Pada ${moon.pada}`,
    planets,
    houses,
    dashas,
    yogas,
    mangalDosha: {
      present: mangalRaw,
      housePlaced: mars.house,
      cancelled: mangalCancelled,
      explanation: mangalExplanation,
    },
    timeSensitivityNotice,
  };
}

export function calculateCompatibility(
  profileA: BirthProfileInput,
  profileB: BirthProfileInput
): CompatibilityResult {
  const chartA = calculateAstrologyChart(profileA);
  const chartB = calculateAstrologyChart(profileB);

  const moonA = chartA.planets.find((p) => p.id === 'moon')!;
  const moonB = chartB.planets.find((p) => p.id === 'moon')!;
  const nakA = NAKSHATRAS[moonA.nakshatraIndex];
  const nakB = NAKSHATRAS[moonB.nakshatraIndex];

  const varnaByElement: Record<string, number> = { Water: 4, Fire: 3, Earth: 2, Air: 1 };
  const varnaA = varnaByElement[SIGNS[moonA.signIndex].element];
  const varnaB = varnaByElement[SIGNS[moonB.signIndex].element];
  const varnaScore = varnaA >= varnaB ? 1 : 0.5;

  const vashyaScore = moonA.signIndex === moonB.signIndex ? 2 : Math.abs(moonA.signIndex - moonB.signIndex) % 3 === 0 ? 1.5 : 1;

  const taraDist = ((moonB.nakshatraIndex - moonA.nakshatraIndex + 27) % 27) % 9;
  const taraScore = [1, 2, 4, 6, 8].includes(taraDist) ? 3 : 1.5;

  const yoniScore = nakA.yoni === nakB.yoni ? 4 : nakA.gana === nakB.gana ? 3 : 2;

  const lordA = SIGNS[moonA.signIndex].lord;
  const lordB = SIGNS[moonB.signIndex].lord;
  const maitriScore = lordA === lordB ? 5 : [3, 4, 5].includes(Math.abs(moonA.signIndex - moonB.signIndex)) ? 4 : 3;

  const ganaScore =
    nakA.gana === nakB.gana
      ? 6
      : (nakA.gana === 'Deva' && nakB.gana === 'Manushya') ||
          (nakA.gana === 'Manushya' && nakB.gana === 'Deva')
        ? 5
        : 2;

  const signDist = ((moonB.signIndex - moonA.signIndex + 12) % 12) + 1;
  const bhakootScore = [6, 8, 2, 12].includes(signDist) ? 2 : 7;

  const nadiScore = nakA.nadi !== nakB.nadi ? 8 : 0;

  const kootas: KootaItem[] = [
    { name: 'Varna', maxPoints: 1, scoredPoints: varnaScore, personAValue: SIGNS[moonA.signIndex].element, personBValue: SIGNS[moonB.signIndex].element, note: 'Temperamental aspiration alignment' },
    { name: 'Vashya', maxPoints: 2, scoredPoints: vashyaScore, personAValue: moonA.signName, personBValue: moonB.signName, note: 'Mutual magnetic rapport & adaptability' },
    { name: 'Tara', maxPoints: 3, scoredPoints: taraScore, personAValue: nakA.name, personBValue: nakB.name, note: 'Cyclic timing & lunar rhythm resonance' },
    { name: 'Yoni', maxPoints: 4, scoredPoints: yoniScore, personAValue: nakA.yoni, personBValue: nakB.yoni, note: 'Instinctual & physical affinity' },
    { name: 'Graha Maitri', maxPoints: 5, scoredPoints: maitriScore, personAValue: lordA, personBValue: lordB, note: 'Mental friendship of Moon sign lords' },
    { name: 'Gana', maxPoints: 6, scoredPoints: ganaScore, personAValue: nakA.gana, personBValue: nakB.gana, note: 'Behavioral temperament matching' },
    { name: 'Bhakoot', maxPoints: 7, scoredPoints: bhakootScore, personAValue: `${moonA.signName}`, personBValue: `${moonB.signName}`, note: 'Emotional & household axis geometry' },
    { name: 'Nadi', maxPoints: 8, scoredPoints: nadiScore, personAValue: nakA.nadi, personBValue: nakB.nadi, note: 'Vitality polarity & genetic diversity symbolism' },
  ];

  const total = Number(kootas.reduce((acc, k) => acc + k.scoredPoints, 0).toFixed(1));
  const mangalBoth = chartA.mangalDosha.present && chartB.mangalDosha.present;
  const mangalNone = !chartA.mangalDosha.present && !chartB.mangalDosha.present;

  const mangalSummary = mangalNone
    ? 'Neither chart carries active classical Mangal Dosha placement.'
    : mangalBoth
      ? 'Mutual Mars axis symmetry observed; classical tradition treats shared intensity as self-balancing.'
      : chartA.mangalDosha.cancelled || chartB.mangalDosha.cancelled
        ? 'Asymmetric Mars house placement noted, mitigated by classical cancellation conditions.'
        : 'Asymmetric Mars placement noted; pair with open conflict-resolution and pacing habits.';

  const digitReduce = (s: string) => {
    let n = s
      .replaceAll('-', '')
      .split('')
      .reduce((a, b) => a + Number(b || 0), 0);
    while (n > 9) {
      n = String(n)
        .split('')
        .reduce((a, b) => a + Number(b), 0);
    }
    return n;
  };
  const lpA = digitReduce(profileA.dateOfBirth);
  const lpB = digitReduce(profileB.dateOfBirth);
  const diff = Math.abs(lpA - lpB);
  const harmonyScore = diff === 0 ? 88 : [2, 4, 6].includes(diff) ? 84 : 74;

  return {
    engineVersion: 'ashtakoota-v1.2',
    personA: chartA,
    personB: chartB,
    ashtakootaTotal: total,
    ashtakootaMax: 36,
    kootas,
    mangalSummary,
    numerologyHarmony: {
      lifePathA: lpA,
      lifePathB: lpB,
      harmonyScore,
      summary: `Life Path ${lpA} & ${lpB} blend ${lpA % 2 === 0 ? 'cooperative diplomacy' : 'independent initiative'} with ${lpB % 2 === 0 ? 'structured stewardship' : 'visionary momentum'}.`,
    },
    behavioralComplementarity:
      'Longitudinal relationship research emphasizes shared emotional regulation, repair attempts during disagreement, and aligned daily habits over static trait matching.',
  };
}
