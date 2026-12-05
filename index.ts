import setOptionsAndReturnOpenGraphResults from './lib/openGraphScraper';
import type {
  ErrorResult,
  OgObject,
  OpenGraphScraperOptions,
  SuccessResult,
} from './lib/types';

class OpenGraphScraperError extends Error implements ErrorResult {
  readonly error = true;
  readonly html = undefined;
  readonly response = undefined;
  readonly result: OgObject;

  constructor(result: OgObject) {
    super(result.error);
    this.name = 'OpenGraphScraperError';
    this.result = result;
  }
}

/**
 * `open-graph-scraper` uses [fetch](https://developer.mozilla.org/en-US/docs/Web/API/fetch) for http requests
 * for scraping Open Graph and Twitter Card info off a website.
 *
 * @param {object} [options] - The options used by Open Graph Scraper
 * @param {boolean|string[]} [options.onlyGetOpenGraphInfo] - Only fetch open graph info and don't fall back on
 * anything else.
 * @param {object} [options.customMetaTags] - Here you can define custom meta tags you want to scrape.
 * @param {object} [options.fetchOptions] - Sets the options used by fetch for the http requests
 * @param {object} [options.urlValidatorSettings] - Sets the options used by validator.js for testing the URL
 * @param {string[]} [options.blacklist] - Pass in site values to block, including redirect destinations.
 * @param {string} [options.html] - You can pass in an HTML string to run ogs on it. (use without options.url)
 * @param {number} [options.timeout] - Number of seconds before the fetch request ends. (default is 10 seconds)
 * @param {string} options.url - URL of the site. (Required)
 * @returns {Promise} Promise Object with the Open Graph results
 */
async function run(options?: OpenGraphScraperOptions): Promise<ErrorResult | SuccessResult> {
  const safeOptions = options ?? {};
  let results;
  try {
    results = await setOptionsAndReturnOpenGraphResults(safeOptions);
  } catch (error) {
    let exception: Error;
    if (error instanceof Error) {
      exception = error;
    } else if (typeof error === 'string') {
      exception = new Error(error);
    } else if (typeof error === 'object' && error !== null
      && 'message' in error
      && typeof error.message === 'string') {
      exception = new Error(error.message);
    } else {
      exception = new Error('Unknown error');
    }
    const returnError = new OpenGraphScraperError({
      success: false,
      requestUrl: safeOptions.url,
      error: exception.message,
      errorDetails: exception,
    });
    throw returnError;
  }
  const returnSuccess: SuccessResult = {
    error: false,
    result: results.ogObject,
    response: results.response,
    html: results.html,
  };
  return returnSuccess;
}

export = run;
