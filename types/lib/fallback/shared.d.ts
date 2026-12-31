import type { CheerioAPI } from 'cheerio';
/**
 * Checks whether an element has a non-empty attribute value.
 *
 * @param selector - Cheerio selector for the element.
 * @param attribute - Attribute name to inspect.
 * @param $ - Loaded Cheerio document.
 * @returns True when the attribute exists and contains characters.
 */
export declare const doesElementExist: (selector: string, attribute: string, $: CheerioAPI) => boolean | "" | undefined;
/**
 * Trims a locale value and ignores values that contain only whitespace.
 *
 * @param value - Locale candidate.
 * @returns The trimmed locale, or undefined.
 */
export declare const normalizeLocale: (value: string | undefined) => string | undefined;
/**
 * Trims title text and ignores values that contain only whitespace.
 */
export declare const getTextTitle: (value: unknown) => string | undefined;
/**
 * Normalizes description text and ignores empty values.
 */
export declare const getTextDescription: (value: unknown) => string | undefined;
/**
 * Resolves a media URL against the page URL.
 *
 * @param value - Relative or absolute media URL.
 * @param pageUrl - Optional URL of the page containing the media.
 * @returns An absolute URL when resolution succeeds.
 */
export declare const normalizeMediaUrl: (value: string | undefined, pageUrl: string | undefined) => string | undefined;
/**
 * Converts a valid positive HTML dimension to a number.
 *
 * @param value - Dimension attribute value.
 * @returns A positive integer dimension, or undefined.
 */
export declare const positiveDimension: (value: string | undefined) => number | undefined;
