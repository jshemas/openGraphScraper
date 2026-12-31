import { defaultUrlValidatorSettings, isUrlValid } from './utils';

const urlSettings = {
  ...defaultUrlValidatorSettings,
  allow_trailing_dot: true,
  allow_underscores: true,
  require_protocol: true,
  require_tld: false,
  validate_length: false,
};
const dateTimePattern = new RegExp(
  String.raw`^(\d{4})(-?)(\d{2})\2(\d{2})`
  + String.raw`(?:T(\d{2})(:?)(\d{2})(?:\6(\d{2})(?:[.,](\d+))?)?(Z|[+-]\d{2}(?::?\d{2})?)?)?(?![\s\S])`,
);

export const isBoolean = (value: string): boolean => ['true', 'false', '1', '0'].includes(value);

export const isInteger = (value: string): boolean => (
  typeof value === 'string' && /^[+-]?\d+(?![\s\S])/.test(value)
  && Number(value) >= -2147483648 && Number(value) <= 2147483647
);

const isPositiveInteger = (value: string): boolean => isInteger(value) && Number(value) >= 1;

export const isFloat = (value: string): boolean => (
  typeof value === 'string' && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?(?![\s\S])/i.test(value)
  && Number.isFinite(Number(value))
);

export const isString = (value: string): boolean => typeof value === 'string' && !/[\p{Surrogate}\u001b]/u.test(value);

export const isEnum = (value: string, allowedValues: readonly string[]): boolean => allowedValues.includes(value);

export const isURL = (value: string): boolean => (
  isString(value) && !/[\u0000-\u001f\u007f]|%(?![0-9a-f]{2})/i.test(value)
  && /^https?:\/\//i.test(value) && isUrlValid(value, urlSettings)
);

export function isDateTime(value: string): boolean {
  if (typeof value !== 'string') return false;
  const match = dateTimePattern.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[3]);
  const day = Number(match[4]);
  const hourText = match.at(5);
  const minuteText = match.at(7);
  const secondText = match.at(8);
  const fraction = match.at(9);
  const zone = match.at(10);
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1]) return false;
  if (hourText !== undefined) {
    const hour = Number(hourText);
    const minute = Number(minuteText);
    const second = Number(secondText ?? '0');
    if (hour > 24 || minute > 59 || second > 59
      || (hour === 24 && (minute !== 0 || second !== 0 || (fraction && /[1-9]/.test(fraction))))) return false;
  }
  if (zone && zone !== 'Z') {
    const offset = zone.slice(1).replace(':', '');
    if (Number(offset.slice(0, 2)) > 23 || Number(offset.slice(2) || '0') > 59) return false;
  }
  return true;
}

const enumValues: Record<string, readonly string[]> = {
  'og:determiner': ['a', 'an', 'the', '', 'auto'],
  'profile:gender': ['male', 'female'],
  'payment:status': ['PENDING', 'PAID', 'FAILED', 'EXPIRED'],
};

const urlProperties = new Set([
  'og:url',
  'twitter:url',
  'og:image', 'og:image:url', 'og:image:secure_url',
  'og:video', 'og:video:url', 'og:video:secure_url',
  'og:audio', 'og:audio:url', 'og:audio:secure_url',
  'payment:success_url',
]);
const dateProperties = new Set([
  'article:published_time', 'article:modified_time', 'article:expiration_time',
  'og:article:published_time', 'og:article:modified_time', 'og:article:expiration_time',
  'music:release_date', 'music:album:release_date', 'book:release_date',
  'video:release_date', 'og:video:release_date', 'payment:expires_at',
]);
const positiveIntegerProperties = new Set([
  'music:duration', 'video:duration', 'og:video:duration',
  'music:album:disc', 'music:album:track', 'music:song:disc', 'music:song:track',
  'music:album:song:disc', 'music:album:song:track',
  'og:image:width', 'og:image:height', 'og:video:width', 'og:video:height',
  'twitter:image:width', 'twitter:image:height', 'twitter:player:width', 'twitter:player:height',
]);
const mediaTypeProperties = new Set(['og:image:type', 'og:video:type', 'og:audio:type']);

export function isValidOpenGraphProperty(property: string, value: string): boolean {
  if (!isString(value)) return false;
  if (Object.hasOwn(enumValues, property)) return isEnum(value, enumValues[property]);
  if (urlProperties.has(property)) return isURL(value);
  if (dateProperties.has(property)) return isDateTime(value);
  if (property === 'og:locale' || property === 'og:locale:alternate') {
    return /^[A-Za-z]{2,3}_[A-Za-z]{2}(?![\s\S])/.test(value);
  }
  if (positiveIntegerProperties.has(property)) return isPositiveInteger(value);
  if (mediaTypeProperties.has(property)) {
    return /^[a-z0-9][a-z0-9!#$&^_.+-]{0,126}\/[a-z0-9][a-z0-9!#$&^_.+-]{0,126}(?![\s\S])/i.test(value);
  }
  if (property === 'payment:amount') return isFloat(value);
  return true;
}
