import type { CheerioAPI } from 'cheerio';
import type { Element } from 'domhandler';
/**
 * Extracts image URLs from common JSON-LD image shapes.
 */
export declare const getJsonLdImageUrls: (objects: unknown[], pageUrl: string | undefined) => string[];
/**
 * Selects the URL with the largest descriptor from a srcset value.
 *
 * @param value - Raw srcset or data-srcset value.
 * @returns The selected image URL, or undefined.
 */
export declare const getSrcsetCandidate: (value: string | undefined) => string | undefined;
/**
 * Finds the best source URL across an image's srcset and lazy-load attributes.
 *
 * @param $ - Loaded Cheerio document.
 * @param element - Image element to inspect.
 * @returns The preferred source URL, or undefined.
 */
export declare const getImageElementSource: ($: CheerioAPI, element: Element) => string | undefined;
/**
 * Checks whether an image is explicitly hidden from display.
 *
 * @param $ - Loaded Cheerio document.
 * @param element - Image element to inspect.
 * @returns True when the image is marked hidden.
 */
export declare const isInvisibleImage: ($: CheerioAPI, element: Element) => boolean;
/**
 * Extracts square-logo URLs from JSON-LD objects.
 *
 * JSON-LD logo values must describe a square image with both dimensions.
 */
export declare const getJsonLdLogoUrl: (objects: unknown[], pageUrl: string | undefined) => string | undefined;
