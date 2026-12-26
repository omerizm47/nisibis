/**
 * Güneşin bir noktadaki konumu ve günün ışık saatleri. Ağ, izin ya da native modül
 * istemez; hesap standart düşük duyarlıklı güneş konumu formülleridir (hata < 1 dk).
 */

const RAD = Math.PI / 180;
const DAY = 86_400_000;
const J2000 = 2451545;
const J1970 = 2440587.5;
const TILT = RAD * 23.4397;

/** Mardin ve Nusaybin yıl boyu UTC+3'tedir; telefonun saat dilimi ne olursa olsun şehir saati gösterilir. */
const CITY_OFFSET = 3 * 3_600_000;

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

const toDays = (ms: number) => ms / DAY + J1970 - J2000;
const fromJulian = (j: number) => (j - J1970) * DAY;
const meanAnomaly = (d: number) => RAD * (357.5291 + 0.98560028 * d);

function eclipticLongitude(d: number): number {
  const m = meanAnomaly(d);
  const center = RAD * (1.9148 * Math.sin(m) + 0.02 * Math.sin(2 * m) + 0.0003 * Math.sin(3 * m));
  // Günberi yılda 0,017 derece kayar; sabit alınırsa ekinoksta doğuş yarım dakika şaşar.
  const perihelion = RAD * (102.9372 + 0.0000471 * d);
  return m + center + perihelion + Math.PI;
}

export interface SunPosition {
  /** Ufuktan yükseklik, derece. */
  altitude: number;
  /** Kuzeyden saat yönünde, derece: 90 doğu, 180 güney, 270 batı. */
  azimuth: number;
}

export function sunPosition(ms: number, at: GeoPoint): SunPosition {
  const d = toDays(ms);
  const l = eclipticLongitude(d);
  const dec = Math.asin(Math.sin(TILT) * Math.sin(l));
  const ra = Math.atan2(Math.sin(l) * Math.cos(TILT), Math.cos(l));
  const phi = RAD * at.latitude;
  const hour = RAD * (280.16 + 360.9856235 * d + at.longitude) - ra;
  return {
    altitude: Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(hour)) / RAD,
    azimuth:
      (Math.atan2(Math.sin(hour), Math.cos(hour) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi)) / RAD + 540) % 360,
  };
}

/** Verilen anın düştüğü şehir gününün doğuş ve batışı (epoch ms). */
export function sunTimes(ms: number, at: GeoPoint): { sunrise: number; sunset: number; noon: number } {
  const localNoon = Math.floor((ms + CITY_OFFSET) / DAY) * DAY + DAY / 2 - CITY_OFFSET;
  const lw = -RAD * at.longitude;
  const cycle = Math.round(toDays(localNoon) - lw / (2 * Math.PI));
  const transit = (angle: number) => 0.0001 + (angle + lw) / (2 * Math.PI) + cycle;
  const m = meanAnomaly(transit(0));
  const l = eclipticLongitude(transit(0));
  const dec = Math.asin(Math.sin(TILT) * Math.sin(l));
  const julian = (t: number) => J2000 + t + 0.0053 * Math.sin(m) - 0.0069 * Math.sin(2 * l);
  const phi = RAD * at.latitude;
  const half = Math.acos(
    (Math.sin(RAD * -0.833) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)),
  );
  const noon = julian(transit(0));
  const set = julian(transit(half));
  return { sunrise: fromJulian(2 * noon - set), sunset: fromJulian(set), noon: fromJulian(noon) };
}

export type LightPhase = 'night' | 'dawn' | 'morning' | 'midday' | 'golden' | 'dusk';

export interface CityLight extends SunPosition {
  phase: LightPhase;
  sunrise: number;
  sunset: number;
  /** Sıradaki doğuş ya da batış. */
  next: { kind: 'sunrise' | 'sunset'; at: number; minutes: number };
}

const MINUTE = 60_000;
const MORNING = 3 * 60 * MINUTE;
const GOLDEN = 90 * MINUTE;

/** Şehrin şu anki ışığı: hangi evrede, sıradaki gün olayı ne ve kaç dakika sonra. */
export function cityLight(ms: number, at: GeoPoint): CityLight {
  const position = sunPosition(ms, at);
  const { sunrise, sunset, noon } = sunTimes(ms, at);

  let phase: LightPhase;
  if (ms < sunrise) phase = position.altitude < -8 ? 'night' : 'dawn';
  else if (ms >= sunset) phase = position.altitude < -8 ? 'night' : 'dusk';
  else if (sunset - ms <= GOLDEN) phase = 'golden';
  else phase = ms - sunrise < MORNING && ms < noon ? 'morning' : 'midday';

  const kind = ms < sunrise || ms >= sunset ? 'sunrise' : 'sunset';
  const nextAt = kind === 'sunset' ? sunset : ms < sunrise ? sunrise : sunTimes(ms + DAY, at).sunrise;
  return {
    ...position,
    phase,
    sunrise,
    sunset,
    next: { kind, at: nextAt, minutes: Math.max(0, Math.round((nextAt - ms) / MINUTE)) },
  };
}

/** Şehir saatiyle haftanın günü: 0 pazar .. 6 cumartesi. */
export function cityWeekday(ms: number): number {
  return new Date(ms + CITY_OFFSET).getUTCDay();
}

/** Mayıs başından eylül sonuna: ovada öğle sıcağının hüküm sürdüğü aylar. */
export function isSummer(ms: number): boolean {
  const month = new Date(ms + CITY_OFFSET).getUTCMonth();
  return month >= 4 && month <= 8;
}

/** Şehir saatiyle gece yarısından bu yana geçen dakika. */
export function cityMinutes(ms: number): number {
  const d = new Date(ms + CITY_OFFSET);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}

/** "17.05" (Türkçe) ya da "17:05". */
export function formatCityTime(ms: number, language?: string): string {
  const total = cityMinutes(ms);
  const pad = (v: number) => String(v).padStart(2, '0');
  const separator = (language ?? 'tr').startsWith('tr') ? '.' : ':';
  return `${pad(Math.floor(total / 60))}${separator}${pad(total % 60)}`;
}
