import extractMetaTags from './extract';
import { addIframe } from './iframe';
import requestAndResultsFormatter from './request';
import {
  defaultUrlValidatorSettings,
  isBlacklistedUrl,
  isCustomMetaTagsValid,
  isThisANonHTMLUrl,
  optionSetup,
  validateAndFormatURL,
  validateHtmlInput,
} from './utils';
import type { OpenGraphScraperOptions } from './types';

/**
 * sets up options for the fetch request and calls extract on html
 *
 * @param {object} options - options for ogs
 * @return {object} object with ogs results
 *
 */
export default async function setOptionsAndReturnOpenGraphResults(ogsOptions: OpenGraphScraperOptions) {
  const { options } = optionSetup(ogsOptions);

  if (options.html && options.url) throw new Error('Must specify either `url` or `html`, not both');

  if (!isCustomMetaTagsValid(options.customMetaTags ?? [])) throw new Error('Invalid Custom Meta Tags');

  if (options.html) {
    const htmlValidation = validateHtmlInput(options.html);
    if (htmlValidation) throw new Error(htmlValidation);

    const ogObject = extractMetaTags(options.html, options);
    await addIframe(options.html, ogObject, options);
    ogObject.success = true;
    return { ogObject, response: { body: options.html }, html: options.html };
  }

  const formattedUrl = validateAndFormatURL(options.url ?? '', (options.urlValidatorSettings ?? defaultUrlValidatorSettings));

  if (!formattedUrl.url) throw new Error('Invalid URL');

  options.url = formattedUrl.url;

  // trying to limit non html pages
  if (isThisANonHTMLUrl(options.url)) throw new Error('Must scrape an HTML page');

  if (isBlacklistedUrl(options.url, options.blacklist)) {
    throw new Error('Host name has been black listed');
  }

  try {
    const { body, response } = await requestAndResultsFormatter(options);
    const ogObject = extractMetaTags(body, options);
    await addIframe(body, ogObject, options);

    ogObject.requestUrl = options.url;

    return { ogObject, response, html: body };
  } catch (exception: unknown) {
    if (typeof exception === 'object' && exception !== null
      && 'code' in exception
      && (exception.code === 'ENOTFOUND' || exception.code === 'EHOSTUNREACH' || exception.code === 'ENETUNREACH')) {
      throw new Error('Page not found');
    } else if (typeof exception === 'object' && exception !== null
      && 'name' in exception
      && exception.name === 'AbortError') {
      throw new Error('The operation was aborted due to timeout');
    }
    if (exception instanceof Error) throw exception;
    throw new Error('Page not found');
  }
}
