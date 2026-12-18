import isUrl from './isUrl';
import type {
  OpenGraphScraperOptions,
  ValidatorSettings,
} from './types';

export const defaultUrlValidatorSettings = {
  allow_fragments: true,
  allow_protocol_relative_urls: false,
  allow_query_components: true,
  allow_trailing_dot: false,
  allow_underscores: false,
  protocols: ['http', 'https'],
  require_host: true,
  require_port: false,
  require_protocol: false,
  require_tld: true,
  require_valid_protocol: true,
  validate_length: true,
};

/**
 * Checks if URL is valid
 *
 * @param {string} url - url to be checked
 * @param {string} urlValidatorSettings - settings used by validator
 * @return {boolean} boolean value if the url is valid
 *
 */
export function isUrlValid(url: string, urlValidatorSettings: ValidatorSettings): boolean {
  return typeof url === 'string' && url.length > 0 && isUrl(url, urlValidatorSettings);
}

/**
 * Forces url to start with http:// if it doesn't
 *
 * @param {string} url - url to be updated
 * @return {string} url that starts with http
 *
 */
const coerceUrl = (url: string): string => (/^(f|ht)tps?:\/\//i.test(url) ? url : `http://${url}`);

/**
 * Validates and formats url
 *
 * @param {string} url - url to be checked and formatted
 * @param {string} urlValidatorSettings - settings used by validator
 * @return {string} proper url or null
 *
 */
export function validateAndFormatURL(url: string, urlValidatorSettings: ValidatorSettings): { url: string | null } {
  return { url: isUrlValid(url, urlValidatorSettings) ? coerceUrl(url) : null };
}

/**
 * Normalizes a hostname using WHATWG URL parsing.
 *
 * @param {string} value - hostname or URL to normalize
 * @return {string} normalized hostname, or the lowercase value if parsing fails
 */
function normalizeHostname(value: string): string {
  const url = /^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `http://${value}`;
  try {
    return new URL(url).hostname;
  } catch {
    return value.toLowerCase();
  }
}

/**
 * Checks whether a URL's hostname matches a blacklisted value.
 *
 * @param {string} url - url to be checked
 * @param {string[]} blacklist - hostnames that should be blocked
 * @return {boolean} whether the URL is blacklisted
 */
export function isBlacklistedUrl(url: string, blacklist: string[] = []): boolean {
  const hostname = new URL(url).hostname;
  return blacklist.some((blacklistedHostname) => (
    blacklistedHostname.length > 0 && hostname.includes(normalizeHostname(blacklistedHostname))
  ));
}

/**
 * Finds the image type from a given url
 *
 * @param {string} url - url to be checked
 * @return {string} image type from url
 *
 */
export function findImageTypeFromUrl(url: string): string {
  let type: string = url.split('.').pop() ?? '';
  [type] = type.split(/[?#]/);
  return type.toLowerCase();
}

/**
 * Checks if image type is valid
 *
 * @param {string} type - type to be checked
 * @return {boolean} boolean value if type is value
 *
 */
export function isImageTypeValid(type: string): boolean {
  const validImageTypes: string[] = ['apng', 'bmp', 'gif', 'ico', 'cur', 'jpg', 'jpeg', 'jfif', 'pjpeg', 'pjp', 'png', 'svg', 'tif', 'tiff', 'webp'];
  return validImageTypes.includes(type);
}

/**
 * Checks if URL is a non html page
 *
 * @param {string} url - url to be checked
 * @return {boolean} boolean value if url is non html
 *
 */
export function isThisANonHTMLUrl(url: string): boolean {
  const invalidImageTypes: string[] = ['.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.3gp', '.avi', '.mov', '.mp4', '.m4v', '.m4a', '.mp3', '.mkv', '.ogv', '.ogm', '.ogg', '.oga', '.webm', '.wav', '.bmp', '.gif', '.jpg', '.jpeg', '.png', '.webp', '.zip', '.rar', '.tar', '.tar.gz', '.tgz', '.tar.bz2', '.tbz2', '.txt', '.pdf'];
  const extension: string = findImageTypeFromUrl(url);
  return invalidImageTypes.some((type: string): boolean => `.${extension}`.includes(type));
}

/**
 * Find and delete nested undefineds
 *
 * @param {object} object - object to be cleaned
 * @return {object} object without nested undefineds
 *
 */
export function removeNestedUndefinedValues<T extends object>(object: T): T {
  Object.entries(object).forEach(([key, value]) => {
    if (value !== null && typeof value === 'object') removeNestedUndefinedValues(value);
    else if (value === undefined) Reflect.deleteProperty(object, key);
  });
  return object;
}

/**
 * Split the options object into ogs and got option objects
 *
 * @param {object} options - options that need to be split
 * @return {object} object with nested options for ogs and got
 *
 */
export function optionSetup(ogsOptions: OpenGraphScraperOptions): { options: OpenGraphScraperOptions } {
  const options: OpenGraphScraperOptions = {
    onlyGetOpenGraphInfo: false,
    ...ogsOptions,
  };

  return { options };
}

/**
 * Checks if image type is valid
 *
 * @param {string} type - type to be checked
 * @return {boolean} boolean value if type is value
 *
 */
export function isCustomMetaTagsValid(customMetaTags: unknown): boolean {
  if (!Array.isArray(customMetaTags)) return false;

  let result = true;
  customMetaTags.forEach((customMetaTag: unknown) => {
    if (typeof customMetaTag === 'object' && customMetaTag !== null) {
      if (!('fieldName' in customMetaTag) || typeof customMetaTag.fieldName !== 'string') result = false;
      if (!('multiple' in customMetaTag) || typeof customMetaTag.multiple !== 'boolean') result = false;
      if (!('property' in customMetaTag) || typeof customMetaTag.property !== 'string') result = false;
    } else {
      result = false;
    }
  });

  return result;
}

/**
 * Unescape script text.
 *
 * Certain websites escape script text within script tags, which can
 * interfere with `JSON.parse()`. Therefore, we need to unescape it.
 *
 * Known good escape sequences:
 *
 * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_escape#uhhhh
 *
 * ```js
 * JSON.parse('"\\u2611"'); // '☑'
 * ```
 *
 * Known bad escape sequences:
 *
 * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_escape#xhh
 *
 * ```js
 * JSON.parse('"\\x26"'); // '&'
 * ```
 *
 * @param {string} scriptText - the text of the script tag
 * @returns {string} unescaped script text
 */
export function unescapeScriptText(scriptText: string) {
  // https://stackoverflow.com/a/34056693
  return scriptText.replace(/\\x([0-9a-f]{2})/ig, (_match: string, pair: string) => {
    const charCode = parseInt(pair, 16);
    if (charCode === 34) {
      return '\\"';
    }
    return String.fromCharCode(charCode);
  });
}

export const MAX_HTML_LENGTH = 10 * 1024 * 1024;

/**
 * Reject HTML that is too large or has characteristics of binary data.
 *
 * @param html - HTML input to validate
 * @returns validation error, or undefined when the input looks safe
 */
export function validateHtmlInput(html: string): string | undefined {
  if (html.length > MAX_HTML_LENGTH) {
    return `HTML input exceeds the ${String(MAX_HTML_LENGTH)}-character limit.`;
  }

  if (/^%PDF-/i.test(html) || html.includes('\0')) {
    return 'HTML input appears to be binary data.';
  }

  const sample = html.slice(0, Math.min(html.length, 64 * 1024));
  if (sample.length === 0) return undefined;

  let suspiciousCharacterCount = 0;
  for (let index = 0; index < sample.length; index += 1) {
    const charCode = sample.charCodeAt(index);
    if (
      (charCode < 32 && charCode !== 9 && charCode !== 10 && charCode !== 12 && charCode !== 13)
      || charCode === 127
      || charCode === 0xfffd
    ) {
      suspiciousCharacterCount += 1;
    }
  }

  if (suspiciousCharacterCount / sample.length > 0.01) {
    return 'HTML input appears to be binary data.';
  }

  return undefined;
}
