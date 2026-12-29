// Tithi at sunrise in Kathmandu, computed locally. No network, no packages.
//
// The method is the one Nepal's panchang committee uses (Surya Siddhanta):
// the Sun and Moon are the text's true (manda-corrected) positions, with the
// committee's bija for the Moon's apogee, and the day takes the tithi running
// at a modern sunrise in Kathmandu. Constants and method follow the
// MIT-licensed model in github.com/Unicodist/OSN.NepaliCalendar
// (tools/nepal-sambat/model.py), as used by the nepali-tithi package.
//
// A tithi is a lunar day: a new one begins each time the Moon gains another
// 12° on the Sun. Tithi 1-15 is the bright half (15 is Purnima, the full
// moon), 16-30 is the dark half (30 is Aunsi, the new moon). Sambat shows the
// tithi at sunrise, so one tithi can span two sunrises (repeated) or start
// and finish between two sunrises (skipped) — the table in dates.js used to
// carry those by hand; here they fall out of the calculation.

const MS_PER_DAY = 86400000;
const DEG = Math.PI / 180;

// --- Surya Siddhanta true longitudes ---------------------------------------
// Days since the Kali epoch (mean midnight at Ujjain).
const KALI_EPOCH_JD = 588465.5 - 75.7683 / 360;
const UNIX_EPOCH_JD = 2440587.5;
const CIVIL_DAYS_PER_MAHAYUGA = 1577917828;
const SUN_REVOLUTIONS = 4320000;
const MOON_REVOLUTIONS = 57753336;
// The committee's bija: 488,199 apogee revolutions per mahayuga, not 488,203.
const MOON_APOGEE_REVOLUTIONS = 488199;
const SUN_APOGEE = 77 + 17 / 60;

function normalizeDegrees(degrees) {
  const wrapped = degrees % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
}

// Days since the Kali epoch for an instant (ms since the Unix epoch).
function ahargana(ms) {
  return ms / MS_PER_DAY + UNIX_EPOCH_JD - KALI_EPOCH_JD;
}

// Mean longitude from revolutions per mahayuga. The fraction of a revolution
// is taken before scaling to degrees to keep double precision.
function meanLongitude(revolutions, days) {
  const turns = (revolutions * days) / CIVIL_DAYS_PER_MAHAYUGA;
  return (turns - Math.floor(turns)) * 360;
}

// The manda (equation of centre) correction with a varying epicycle.
function manda(mean, apogee, epicycleOdd, epicycleEven) {
  const anomaly = (mean - apogee) * DEG;
  const epicycle = epicycleOdd - (epicycleOdd - epicycleEven) * Math.abs(Math.sin(anomaly));
  const correction = (Math.asin((epicycle / 360) * Math.sin(anomaly)) / DEG);
  return normalizeDegrees(mean - correction);
}

function sunLongitude(days) {
  return manda(meanLongitude(SUN_REVOLUTIONS, days), SUN_APOGEE, 14, 13 + 40 / 60);
}

function moonLongitude(days) {
  const apogee = normalizeDegrees(meanLongitude(MOON_APOGEE_REVOLUTIONS, days) + 90);
  return manda(meanLongitude(MOON_REVOLUTIONS, days), apogee, 32, 31 + 40 / 60);
}

// Moon-minus-Sun elongation in degrees, 0-360, at an instant (ms).
export function elongationAt(ms) {
  const days = ahargana(ms);
  return normalizeDegrees(moonLongitude(days) - sunLongitude(days));
}

// Tithi 1-30 running at an instant: 15 is Purnima, 30 is Aunsi.
export function tithiAt(ms) {
  return Math.floor(elongationAt(ms) / 12) + 1;
}

// --- Modern sunrise in Kathmandu -------------------------------------------
// The committee takes the tithi at a modern sunrise (upper limb, standard
// refraction), so sunrise uses the modern Sun, not the Surya Siddhanta one.
// Standard low-precision solar position (Meeus), good to about a minute.
const KTM_LAT = 27.7172;
const KTM_LON = 85.3240;

function sunPosition(jd) {
  const T = (jd - 2451545.0) / 36525;
  const L0 = normalizeDegrees(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * DEG;
  const e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  const trueLong = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const lambda = trueLong - 0.00569 - 0.00478 * Math.sin(omega * DEG);
  const eps0 =
    23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = (eps0 + 0.00256 * Math.cos(omega * DEG)) * DEG;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lambda * DEG)) / DEG;
  const ra =
    Math.atan2(Math.cos(eps) * Math.sin(lambda * DEG), Math.cos(lambda * DEG)) / DEG;
  let eqTime = L0 - 0.0057183 - ra;
  eqTime = ((eqTime + 180) % 360) - 180;
  return { dec, eqTime: eqTime * 4, lambda };
}

// Sunrise (ms since the Unix epoch) on a Gregorian date, given as [year,
// month 0-11, day] in UTC. Sunrise in Kathmandu falls around 00:30 UTC on
// the same calendar date, so the UTC date is the right day to search.
export function sunriseMs([year, month, day]) {
  const lat = KTM_LAT * DEG;
  const jd0 = Date.UTC(year, month, day) / MS_PER_DAY + 2440587.5;
  // Two passes: the Sun's declination at the approximate sunrise refines it.
  let noon = 720 - 4 * KTM_LON; // minutes UTC, equation of time applied below
  let rise = noon;
  for (let i = 0; i < 2; i++) {
    const jd = jd0 + rise / 1440;
    const { dec, eqTime } = sunPosition(jd);
    noon = 720 - 4 * KTM_LON - eqTime;
    const cosH =
      (Math.sin(-0.833 * DEG) - Math.sin(lat) * Math.sin(dec * DEG)) /
      (Math.cos(lat) * Math.cos(dec * DEG));
    const H = Math.acos(Math.max(-1, Math.min(1, cosH))) / DEG;
    rise = noon - H * 4;
  }
  return Date.UTC(year, month, day) + rise * 60000;
}

// --- The tithi Sambat prints ------------------------------------------------
// Sambat's tithi is 0-15: 0 is Aunsi, 15 is Purnima, 1-14 are Pratipada to
// Chaturdashi, with waning saying which half of the month they fall in.
export function sunriseTithi(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const f = tithiAt(sunriseMs([year, month - 1, day])); // 1-30
  const t = f === 15 ? 15 : f % 15;
  const waning = f > 14 && f < 30;
  return { t, waning };
}
