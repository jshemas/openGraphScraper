import type { CheerioAPI } from 'cheerio';
import type { OgObjectInternal } from '../types';
/**
 * Parses JSON-LD script contents into an array of objects.
 *
 * @param $ - Loaded Cheerio document.
 * @returns Successfully parsed JSON-LD top-level objects.
 */
export declare const getJsonLdObjects: ($: CheerioAPI) => unknown[];
/**
 * Finds the first value for the requested date properties in nested JSON-LD.
 *
 * @param objects - Parsed JSON-LD objects to search.
 * @param keys - Date properties to check, in preference order.
 * @returns The first non-empty date value, or undefined.
 */
export declare const getJsonLdDate: (objects: unknown[], keys: readonly ("dateModified" | "datePublished" | "dateCreated")[]) => string | undefined;
/**
 * Gets articleBody or description values from nested JSON-LD structures.
 */
export declare const getJsonLdDescription: (objects: unknown[], key: "articleBody" | "description") => string | undefined;
/**
 * Trims publisher text and rejects empty or excessively long names.
 *
 * @param value - Candidate publisher value.
 * @returns A normalized publisher name, or undefined.
 */
export declare const normalizePublisher: (value: unknown) => string | undefined;
/**
 * Finds a publisher name in nested JSON-LD publisher objects.
 *
 * @param objects - Parsed JSON-LD objects to search.
 * @returns The first usable publisher name, or undefined.
 */
export declare const getJsonLdPublisher: (objects: unknown[]) => string | undefined;
/**
 * Reads the first non-empty content value matching one of the metadata names.
 *
 * @param $ - Loaded Cheerio document.
 * @param properties - Case-insensitive property or name values to match.
 * @returns The first matching content value, or undefined.
 */
export declare const getMetaContent: ($: CheerioAPI, properties: string[]) => string | undefined;
/**
 * Extracts the final publisher-like suffix from a document title.
 *
 * @param title - Document title to inspect.
 * @returns The normalized trailing title segment, or undefined.
 */
export declare const getTitlePublisher: (title: string | undefined) => string | undefined;
/**
 * Resolves a publisher from JSON-LD, metadata, branding, or the document title.
 *
 * @param ogObject - Metadata already extracted from the page.
 * @param jsonLdObjects - Parsed JSON-LD objects.
 * @param $ - Loaded Cheerio document.
 * @returns The first usable publisher name, or undefined.
 */
export declare const getPublisherFallback: (ogObject: OgObjectInternal, jsonLdObjects: unknown[], $: CheerioAPI) => string | undefined;
/**
 * Gets an author name from JSON-LD author or brand objects.
 */
export declare const getJsonLdAuthor: (objects: unknown[]) => string | undefined;
/**
 * Gets the first non-empty headline from JSON-LD objects.
 */
export declare const getJsonLdHeadline: (objects: unknown[]) => string | undefined;
/**
 * Gets a description or image value from supported X JSON-LD structures.
 *
 * @param objects - Parsed JSON-LD objects.
 * @param key - JSON-LD value to retrieve.
 * @returns The matching JSON-LD string value.
 */
export declare const getJsonLdValue: (objects: unknown[], key: "description" | "contentUrl") => string | undefined;
/**
 * Gets Spotify metadata from JSON-LD MusicRecording and CreativeWork objects.
 */
export declare const getSpotifyJsonLdValue: (objects: unknown[], key: "author" | "date" | "description") => string | undefined;
/**
 * Finds video content URLs and embed URLs in nested JSON-LD data.
 *
 * @param objects - Parsed JSON-LD objects.
 * @returns A deduplicated list of video URLs.
 */
export declare const getJsonLdVideoUrls: (objects: unknown[]) => string[];
/**
 * Finds audio content URLs in nested JSON-LD data.
 *
 * @param objects - Parsed JSON-LD objects.
 * @returns A deduplicated list of audio URLs.
 */
export declare const getJsonLdAudioUrls: (objects: unknown[]) => string[];
