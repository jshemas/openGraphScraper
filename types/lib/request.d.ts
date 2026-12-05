import { type Response as UndiciResponse } from 'undici';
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
    response: UndiciResponse;
}>;
