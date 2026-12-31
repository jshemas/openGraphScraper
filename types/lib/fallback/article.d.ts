import type { CheerioAPI } from 'cheerio';
/** Article fields discovered from visible page content and metadata. */
export interface ArticleFallback {
    author?: string;
    description?: string;
    lang?: string;
    publisher?: string;
    title?: string;
}
/**
 * Extracts fallback article fields from a document with a substantial article region.
 *
 * @param $ - Loaded Cheerio document.
 * @returns The article fields found in the document.
 */
export declare const getArticleFallback: ($: CheerioAPI) => ArticleFallback;
