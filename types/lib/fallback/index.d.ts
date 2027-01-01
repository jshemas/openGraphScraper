import type { CheerioAPI } from 'cheerio';
import type { OpenGraphScraperOptions, OgObjectInternal } from '../types';
/**
 * Applies Open Graph, HTML, X, and JSON-LD fallback values to an extracted object.
 *
 * @param ogObject - Current extracted Open Graph object.
 * @param options - Open Graph scraper options.
 * @param $ - Loaded Cheerio document.
 * @param body - Original HTML body text.
 * @returns The object with fallback values applied.
 */
export declare function fallback(ogObject: OgObjectInternal, options: OpenGraphScraperOptions, $: CheerioAPI, body: string): OgObjectInternal;
export default fallback;
