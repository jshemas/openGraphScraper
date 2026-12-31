import type { OpenGraphScraperOptions } from './types';
/**
 * performs the fetch request and formats the body for ogs
 *
 * @param {object} options - options for ogs
 * @return {object} formatted request body and response
 *
 */
export default function requestAndResultsFormatter(options: OpenGraphScraperOptions): Promise<{
    body: string;
    response: Response;
}>;
export declare function fetchPublicUrlText(url: string, options: OpenGraphScraperOptions, maxSize: number): Promise<string>;
export declare function fetchPublicUrlJson(url: string, options: OpenGraphScraperOptions, maxSize: number): Promise<unknown>;
