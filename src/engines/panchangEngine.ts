import { calculateAstrologyChart } from './astrologyEngine.ts';
import type { PanchangResult } from '../types/cosmic.ts';

const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya',
];

const VARA_NAMES = [
  { name: 'Sunday', sanskrit: 'Ravivara', ruler: 'Sun' },
  { name: 'Monday', sanskrit: 'Somavara', ruler: 'Moon' },
  { name: 'Tuesday', sanskrit: 'Mangalavara', ruler: 'Mars' },
  { name: 'Wednesday', sanskrit: 'Budhavara', ruler: 'Mercury' },
  { name: 'Thursday', sanskrit: 'Guruvara', ruler: 'Jupiter' },
  { name: 'Friday', sanskrit: 'Shukravara', ruler: 'Venus' },
  { name: 'Saturday', sanskrit: 'Shanivara', ruler: 'Saturn' },
];

const YOGA_NAMES = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma',
  'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra',
  'Siddhi', 'Vyatipata', 'Variyan', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha',
  'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];

const KARANA_NAMES = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti', 'Shakuni', 'Chatushpada', 'Naga', 'Kimstughna'];

// Choghadiya weekday start ruler sequence (Amrit, Shubh, Labh, Char, Rog, Kaal, Udveg)
const DAY_CHOGHADIYA_ORDER: Record<number, { name: string; quality: PanchangResult['choghadiyaDay'][number]['quality'] }[]> = {
  0: [{ name: 'Udveg', quality: 'Udveg' }, { name: 'Char', quality: 'Char' }, { name: 'Labh', quality: 'Labh' }, { name: 'Amrit', quality: 'Amrit' }, { name: 'Kaal', quality: 'Kaal' }, { name: 'Shubh', quality: 'Shubh' }, { name: 'Rog', quality: 'Rog' }, { name: 'Udveg', quality: 'Udveg' }],
  1: [{ name: 'Amrit', quality: 'Amrit' }, { name: 'Kaal', quality: 'Kaal' }, { name: 'Shubh', quality: 'Shubh' }, { name: 'Rog', quality: 'Rog' }, { name: 'Udveg', quality: 'Udveg' }, { name: 'Char', quality: 'Char' }, { name: 'Labh', quality: 'Labh' }, { name: 'Amrit', quality: 'Amrit' }],
  2: [{ name: 'Rog', quality: 'Rog' }, { name: 'Udveg', quality: 'Udveg' }, { name: 'Char', quality: 'Char' }, { name: 'Labh', quality: 'Labh' }, { name: 'Amrit', quality: 'Amrit' }, { name: 'Kaal', quality: 'Kaal' }, { name: 'Shubh', quality: 'Shubh' }, { name: 'Rog', quality: 'Rog' }],
  3: [{ name: 'Labh', quality: 'Labh' }, { name: 'Amrit', quality: 'Amrit' }, { name: 'Kaal', quality: 'Kaal' }, { name: 'Shubh', quality: 'Shubh' }, { name: 'Rog', quality: 'Rog' }, { name: 'Udveg', quality: 'Udveg' }, { name: 'Char', quality: 'Char' }, { name: 'Labh', quality: 'Labh' }],
  4: [{ name: 'Shubh', quality: 'Shubh' }, { name: 'Rog', quality: 'Rog' }, { name: 'Udveg', quality: 'Udveg' }, { name: 'Char', quality: 'Char' }, { name: 'Labh', quality: 'Labh' }, { name: 'Amrit', quality: 'Amrit' }, { name: 'Kaal', quality: 'Kaal' }, { name: 'Shubh', quality: 'Shubh' }],
  5: [{ name: 'Char', quality: 'Char' }, { name: 'Labh', quality: 'Labh' }, { name: 'Amrit', quality: 'Amrit' }, { name: 'Kaal', quality: 'Kaal' }, { name: 'Shubh', quality: 'Shubh' }, { name: 'Rog', quality: 'Rog' }, { name: 'Udveg', quality: 'Udveg' }, { name: 'Char', quality: 'Char' }],
  6: [{ name: 'Kaal', quality: 'Kaal' }, { name: 'Shubh', quality: 'Shubh' }, { name: 'Rog', quality: 'Rog' }, { name: 'Udveg', quality: 'Udveg' }, { name: 'Char', quality: 'Char' }, { name: 'Labh', quality: 'Labh' }, { name: 'Amrit', quality: 'Amrit' }, { name: 'Kaal', quality: 'Kaal' }],
};

// Traditional 1/8th segment (1-indexed 1..8) for Rahu Kalam per weekday (Sun=0..Sat=6)
const RAHU_SEGMENT = [8, 2, 7, 5, 6, 4, 3];
const YAMA_SEGMENT = [5, 4, 3, 2, 1, 7, 6];

function minsToHHMM(totalMinutes: number): string {
  const m = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hh = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function calculatePanchang(
  dateStr: string,
  city = 'Varanasi, India',
  latitude = 25.3176,
  longitude = 82.9739,
  timezoneOffsetHours = 5.5
): PanchangResult {
  const d = new Date(`${dateStr}T06:00:00Z`);
  const weekday = d.getUTCDay();
  const startOfYear = new Date(Date.UTC(d.getUTCFullYear(), 0, 0));
  const dayOfYear = Math.floor((d.getTime() - startOfYear.getTime()) / 86400000);

  // Sunrise/Sunset approximation with seasonal declination & longitude offset
  const decl = -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));
  const latRad = (latitude * Math.PI) / 180;
  const declRad = (decl * Math.PI) / 180;
  const cosH = Math.max(-0.9, Math.min(0.9, -Math.tan(latRad) * Math.tan(declRad)));
  const halfDayMinutes = ((Math.acos(cosH) * 180) / Math.PI) * 4;
  const stdMeridian = timezoneOffsetHours * 15;
  const lonCorrection = (stdMeridian - longitude) * 4;
  const solarNoon = 720 + lonCorrection;
  const sunriseMin = solarNoon - halfDayMinutes;
  const sunsetMin = solarNoon + halfDayMinutes;

  const chart = calculateAstrologyChart({
    name: 'Panchang Transit',
    dateOfBirth: dateStr,
    timeOfBirth: '06:00',
    timeAccuracy: 'exact',
    city,
    latitude,
    longitude,
    timezoneOffsetHours,
    ayanamsa: 'lahiri',
  });

  const sunLon = chart.planets.find((p) => p.id === 'sun')!.longitude;
  const moonLon = chart.planets.find((p) => p.id === 'moon')!.longitude;
  const diff = (moonLon - sunLon + 360) % 360;
  const tithiIdx = Math.floor(diff / 12); // 0..29
  const paksha: 'Shukla' | 'Krishna' = tithiIdx < 15 ? 'Shukla' : 'Krishna';
  const tithiName = TITHI_NAMES[tithiIdx] || 'Pratipada';

  const moon = chart.planets.find((p) => p.id === 'moon')!;
  const yogaIdx = Math.floor(((sunLon + moonLon) % 360) / (360 / 27));
  const yogaName = YOGA_NAMES[yogaIdx] || 'Siddha';
  const isShubhaYoga = ['Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Sukarma', 'Dhriti', 'Vriddhi', 'Dhruva', 'Harshana', 'Siddhi', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra'].includes(yogaName);

  const karanaSlot = Math.floor(diff / 6) % 11;
  const karanaName = KARANA_NAMES[karanaSlot];

  const dayLen = sunsetMin - sunriseMin;
  const segLen = dayLen / 8;

  const rahuStart = sunriseMin + (RAHU_SEGMENT[weekday] - 1) * segLen;
  const rahuEnd = rahuStart + segLen;
  const yamaStart = sunriseMin + (YAMA_SEGMENT[weekday] - 1) * segLen;
  const yamaEnd = yamaStart + segLen;

  const abhijitHalf = dayLen / 30;
  const abhijitStart = solarNoon - abhijitHalf;
  const abhijitEnd = solarNoon + abhijitHalf;
  const brahmaStart = sunriseMin - 96;
  const brahmaEnd = sunriseMin - 48;

  const chogOrder = DAY_CHOGHADIYA_ORDER[weekday];
  const choghadiyaDay = chogOrder.map((c, idx) => ({
    slot: idx + 1,
    name: c.name,
    quality: c.quality,
    start: minsToHHMM(sunriseMin + idx * segLen),
    end: minsToHHMM(sunriseMin + (idx + 1) * segLen),
  }));

  // 7-day Muhurat Finder scan
  const muhuratRecommendations: PanchangResult['muhuratRecommendations'] = [];
  for (let offset = 0; offset < 10; offset++) {
    const dt = new Date(`${dateStr}T06:00:00Z`);
    dt.setUTCDate(dt.getUTCDate() + offset);
    const iso = dt.toISOString().slice(0, 10);
    const ch = calculateAstrologyChart({
      name: 'Muhurat Scan',
      dateOfBirth: iso,
      timeOfBirth: '09:30',
      timeAccuracy: 'exact',
      city,
      latitude,
      longitude,
      timezoneOffsetHours,
    });
    const sL = ch.planets.find((p) => p.id === 'sun')!.longitude;
    const mL = ch.planets.find((p) => p.id === 'moon')!;
    const tIdx = Math.floor(((mL.longitude - sL + 360) % 360) / 12);
    const tNum = (tIdx % 15) + 1;
    const goodTithi = [2, 3, 5, 7, 10, 11, 13].includes(tNum);
    const goodNak = ['Rohini', 'Mrigashira', 'Pushya', 'Uttara Phalguni', 'Hasta', 'Swati', 'Anuradha', 'Shravana', 'Revati'].includes(mL.nakshatraName);
    const score = (goodTithi ? 45 : 28) + (goodNak ? 45 : 26) + (dt.getUTCDay() !== 2 && dt.getUTCDay() !== 6 ? 10 : 0);
    const suitableFor: string[] = [];
    if (goodNak) suitableFor.push('Study & Initiation', 'Business Launch');
    if (goodTithi) suitableFor.push('Griha Pravesh', 'Travel');
    if (score >= 80) suitableFor.push('Marriage & Ceremonies');
    if (suitableFor.length === 0) suitableFor.push('Routine Work & Contemplation');

    muhuratRecommendations.push({
      date: iso,
      tithi: `${tIdx < 15 ? 'Shukla' : 'Krishna'} ${TITHI_NAMES[tIdx]}`,
      nakshatra: mL.nakshatraName,
      score,
      suitableFor,
    });
  }

  return {
    date: dateStr,
    city,
    latitude,
    longitude,
    sunrise: minsToHHMM(sunriseMin),
    sunset: minsToHHMM(sunsetMin),
    vara: VARA_NAMES[weekday],
    tithi: {
      name: tithiName,
      paksha,
      number: (tithiIdx % 15) + 1,
      endTimeApprox: minsToHHMM(sunsetMin + 140),
    },
    nakshatra: {
      name: moon.nakshatraName,
      pada: moon.pada,
      ruler: VARA_NAMES[weekday].ruler,
    },
    yoga: {
      name: yogaName,
      quality: isShubhaYoga ? 'Auspicious / Constructive' : 'Reflective / Cautious',
    },
    karana: {
      name: karanaName,
      nature: karanaName === 'Vishti' ? 'Bhadra (defer new contracts)' : 'Movable / Active',
    },
    auspiciousWindows: [
      {
        name: 'Brahma Muhurat',
        start: minsToHHMM(brahmaStart),
        end: minsToHHMM(brahmaEnd),
        purpose: 'Meditation, Vedic recitation, quiet study, and journaling',
      },
      {
        name: 'Abhijit Muhurat',
        start: minsToHHMM(abhijitStart),
        end: minsToHHMM(abhijitEnd),
        purpose: 'General auspicious initiatives, meetings, and fresh starts',
      },
    ],
    cautionaryWindows: [
      {
        name: 'Rahu Kalam',
        start: minsToHHMM(rahuStart),
        end: minsToHHMM(rahuEnd),
        note: 'Traditionally avoided for initiating new ventures; routine tasks remain fine.',
      },
      {
        name: 'Yamaganda',
        start: minsToHHMM(yamaStart),
        end: minsToHHMM(yamaEnd),
        note: 'Secondary traditional caution window for major ceremonial commencements.',
      },
    ],
    choghadiyaDay,
    muhuratRecommendations: muhuratRecommendations.sort((a, b) => b.score - a.score),
  };
}
