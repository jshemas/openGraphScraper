import type { CheerioAPI } from 'cheerio';

/**
 * Checks whether an element has a non-empty attribute value.
 *
 * @param selector - Cheerio selector for the element.
 * @param attribute - Attribute name to inspect.
 * @param $ - Loaded Cheerio document.
 * @returns True when the attribute exists and contains characters.
 */
export const doesElementExist = (selector:string, attribute:string, $: CheerioAPI) => (
  typeof $(selector).attr(attribute) === 'string'
  && ($(selector).attr(attribute)?.trim().length ?? 0) > 0
);

/**
 * Trims a locale value and ignores values that contain only whitespace.
 *
 * @param value - Locale candidate.
 * @returns The trimmed locale, or undefined.
 */
export const normalizeLocale = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

/**
 * Trims title text and ignores values that contain only whitespace.
 */
export const getTextTitle = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const title = value.trim();
  return title.length > 0 ? title : undefined;
};

/**
 * Normalizes description text and ignores empty values.
 */
export const getTextDescription = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const description = value.trim();
  return description.length > 0 ? description : undefined;
};

/**
 * Resolves a media URL against the page URL.
 *
 * @param value - Relative or absolute media URL.
 * @param pageUrl - Optional URL of the page containing the media.
 * @returns An absolute URL when resolution succeeds.
 */
export const normalizeMediaUrl = (value: string | undefined, pageUrl: string | undefined): string | undefined => {
  if (!value) return undefined;
  const trimmedValue = value.trim();
  if (!trimmedValue) return undefined;
  if (!pageUrl) return trimmedValue;
  try {
    return new URL(trimmedValue, pageUrl).toString();
  } catch {
    return trimmedValue;
  }
};

/**
 * Converts a valid positive HTML dimension to a number.
 *
 * @param value - Dimension attribute value.
 * @returns A positive integer dimension, or undefined.
 */
export const positiveDimension = (value: string | undefined): number | undefined => {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return undefined;
  const dimension = Number(trimmed);
  return Number.isInteger(dimension) && dimension > 0 ? dimension : undefined;
};
