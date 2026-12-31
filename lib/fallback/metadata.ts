import chardet from 'chardet';
import type { OgObjectInternal } from '../types';
import type { FallbackContext } from './context';

import { doesElementExist, normalizeLocale, normalizeMediaUrl } from './shared';
import { getArticleFallback } from './article';
import { normalizeFaviconUrl, getFaviconCandidates } from './favicon';
import {
  getAmazonLocale,
  getInstagramDescriptionDate,
  getTikTokCreateTime,
  getTikTokTimestampFromId,
} from './platforms';
import { getJsonLdDate, getMetaContent, getSpotifyJsonLdValue } from './jsonld';
import { getJsonLdLogoUrl } from './images';
import { getFeedUrl, getLinkHref, normalizePageUrl } from './links';

/**
 * Applies fallback locale, logo, URL, feed, date, favicon, article, and charset values.
 *
 * @param ogObject - Metadata object to update.
 * @param context - Page data, platform flags, and fallback settings.
 */
export const applyMetadataFallbacks = (
  ogObject: OgObjectInternal,
  context: FallbackContext,
): void => {
  const { options, $, body, shouldFallback, isAmazon, isInstagram, isSpotify, isTikTok, isX, jsonLdObjects } = context;

  // locale fallback
  if (!ogObject.ogLocale && shouldFallback('locale')) {
    const inLanguage = normalizeLocale($('meta[itemprop="inLanguage"]').attr('content'));
    const htmlLang = normalizeLocale($('html').attr('lang'));
    const amazonLocale = isAmazon ? getAmazonLocale(options.url) : undefined;
    if (amazonLocale || inLanguage || htmlLang) {
      ogObject.ogLocale = amazonLocale ?? inLanguage ?? htmlLang;
    }
  }

  // logo normalization
  if (ogObject.ogLogo) {
    ogObject.ogLogo = normalizeMediaUrl(ogObject.ogLogo, options.url);
  }

  // logo fallback
  if (!ogObject.ogLogo && shouldFallback('logo')) {
    if (doesElementExist('meta[itemprop="logo"]', 'content', $)) {
      ogObject.ogLogo ??= normalizeMediaUrl($('meta[itemprop="logo"]').attr('content'), options.url);
    } else if (doesElementExist('img[itemprop="logo"]', 'src', $)) {
      ogObject.ogLogo ??= normalizeMediaUrl($('img[itemprop="logo"]').attr('src'), options.url);
    } else {
      const nestedLogo = $('[itemprop="logo"] img').first().attr('src');
      ogObject.ogLogo ??= normalizeMediaUrl(nestedLogo, options.url);
    }
    ogObject.ogLogo ??= getJsonLdLogoUrl(jsonLdObjects, options.url);
  }

  // delete ogLogo if it's still not valid after fallback
  if (!ogObject.ogLogo) Reflect.deleteProperty(ogObject, 'ogLogo');

  // url fallback
  if (ogObject.ogUrl) {
    const normalizedUrl = normalizePageUrl(ogObject.ogUrl, options.url);
    if (normalizedUrl) ogObject.ogUrl = normalizedUrl;
    else Reflect.deleteProperty(ogObject, 'ogUrl');
  }

  if (ogObject.twitterUrl) {
    const normalizedUrl = normalizePageUrl(ogObject.twitterUrl, options.url);
    if (normalizedUrl) ogObject.twitterUrl = normalizedUrl;
    else Reflect.deleteProperty(ogObject, 'twitterUrl');
  }

  if (!ogObject.ogUrl && shouldFallback('url')) {
    const fallbackUrl = normalizePageUrl(ogObject.twitterUrl, options.url)
      ?? normalizePageUrl(getLinkHref($, 'canonical'), options.url)
      ?? normalizePageUrl(getLinkHref($, 'alternate', 'x-default'), options.url)
      ?? normalizePageUrl(options.url, options.url);
    if (fallbackUrl) ogObject.ogUrl = fallbackUrl;
  }

  // syndicated feed fallback
  if (!ogObject.feed && shouldFallback('feed')) {
    const feedUrl = getFeedUrl($, options.url);
    if (feedUrl) ogObject.feed = feedUrl;
    else Reflect.deleteProperty(ogObject, 'feed');
  }

  // TikTok-specific date fallback
  if (isTikTok && !ogObject.ogDate && shouldFallback('date')) {
    ogObject.ogDate = getTikTokTimestampFromId(options.url) ?? getTikTokCreateTime($);
  }

  // Instagram-specific date fallback
  if (isInstagram && !ogObject.ogDate && shouldFallback('date')) {
    ogObject.ogDate = getInstagramDescriptionDate(ogObject.ogDescription);
  }

  // X-specific date fallback
  if (isX && !ogObject.ogDate && shouldFallback('date') && options.url) {
    const { pathname } = new URL(options.url);
    const parts = pathname.split('/');
    const username = (parts[1] ?? '').toLowerCase();
    const isStatus = parts[2] === 'status';
    if (isStatus) {
      const statusId = parts[3];
      ogObject.ogDate = $(`a[href*="/status/${statusId}"] time`).attr('datetime')
        ?? $('article time').attr('datetime')
        ?? $('time').attr('datetime');
    } else if (username) {
      ogObject.ogDate = $(`a[href*="/${username}/status/" i] time`)
        .get()
        .reduce<string | undefined>((latest, element) => {
          const datetime = $(element).attr('datetime');
          return datetime && (!latest || datetime > latest) ? datetime : latest;
        }, undefined);
    }
  }

  // Spotify-specific date fallback
  if (isSpotify && !ogObject.ogDate && shouldFallback('date')) {
    const date = ogObject.musicReleaseDate
      ?? getSpotifyJsonLdValue(jsonLdObjects, 'date');
    if (date) ogObject.ogDate = date;
  }

  // generic date fallback for non-X pages or when X-specific fallback fails
  if (shouldFallback('date')) {
    const dateModified = getJsonLdDate(jsonLdObjects, ['dateModified'])
      ?? ogObject.articleModifiedTime
      ?? ogObject.articleModifiedDate
      ?? ogObject.modifiedTime
      ?? ogObject.updatedTime
      ?? getMetaContent($, ['article:modified_time', 'article:modified_date', 'modified_time', 'updated_time'])
      ?? $('meta[property*="modified_time" i], meta[name*="modified_time" i]').attr('content');
    const datePublished = getJsonLdDate(jsonLdObjects, ['datePublished'])
      ?? ogObject.articlePublishedTime
      ?? ogObject.articlePublishedDate
      ?? ogObject.publishedTime
      ?? getMetaContent($, ['article:published_time', 'article:published_date', 'published_time'])
      ?? $('meta[property*="published_time" i], meta[name*="published_time" i]').attr('content');
    const dateCreated = getJsonLdDate(jsonLdObjects, ['dateCreated']);
    const genericDate = datePublished ?? dateModified ?? dateCreated;
    if (!ogObject.ogDate && genericDate) ogObject.ogDate = genericDate;
  }

  if (!ogObject.ogDate && shouldFallback('date')) {
    if (doesElementExist('head > meta[name="date"]', 'content', $)) {
      ogObject.ogDate = $('head > meta[name="date"]').attr('content');
    } else if (doesElementExist('[itemprop*="datemodified" i]', 'content', $)
      || doesElementExist('[itemprop*="datemodified" i]', 'title', $)
      || doesElementExist('[itemprop*="datemodified" i]', 'datetime', $)) {
      ogObject.ogDate = $('[itemprop*="datemodified" i]').attr('content')
        ?? $('[itemprop*="datemodified" i]').attr('title')
        ?? $('[itemprop*="datemodified" i]').attr('datetime');
    } else if (doesElementExist('[itemprop="datepublished" i]', 'content', $)
      || doesElementExist('[itemprop="datepublished" i]', 'title', $)
      || doesElementExist('[itemprop="datepublished" i]', 'datetime', $)) {
      ogObject.ogDate = $('[itemprop="datepublished" i]').attr('content')
        ?? $('[itemprop="datepublished" i]').attr('title')
        ?? $('[itemprop="datepublished" i]').attr('datetime');
    } else if (doesElementExist('[itemprop="uploaddate" i]', 'content', $)) {
      ogObject.ogDate = $('[itemprop="uploaddate" i]').attr('content');
    } else if (doesElementExist('[itemprop*="date" i]', 'content', $)) {
      ogObject.ogDate = $('[itemprop*="date" i]').attr('content')
        ?? $('[itemprop*="date" i]').attr('title');
    } else if (doesElementExist('time[itemprop*="date" i]', 'datetime', $)) {
      ogObject.ogDate = $('time[itemprop*="date" i]').attr('datetime');
    } else if (doesElementExist('time[datetime]', 'datetime', $)) {
      ogObject.ogDate = $('time[datetime]').attr('datetime');
    } else {
      const visibleDateSelector = '[class*="publish" i], [class*="date" i], '
        + '[class*="time" i], [id*="date" i], [class*="byline" i]';
      const monthNames = 'Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|'
        + 'Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|'
        + 'Nov(?:ember)?|Dec(?:ember)?';
      const monthNamePattern = new RegExp(`\\b(?:${monthNames})\\b`, 'i');
      const visibleDate = $(visibleDateSelector)
        .toArray()
        .map((element) => {
          const candidate = $(element);
          return candidate.attr('datetime')
            ?? candidate.attr('content')
            ?? candidate.attr('title')
            ?? candidate.text().replace(/\s+/g, ' ').trim();
        })
        // long text is a content block that happens to mention a date
        .find((value) => value
          && value.length <= 64
          && (
            // a year followed by a word is usually a count, such as "2000人"
            /\b(?:19|20|21)\d{2}(?:[年년]|(?![\p{L}\d_]))/u.test(value)
            || monthNamePattern.test(value)
            || /\b\d{1,2}[/-]\d{1,2}[/-](?:19|20|21)\d{2}\b/.test(value)
          ));
      if (visibleDate) ogObject.ogDate = visibleDate;
    }
  }

  if (!ogObject.ogDate && shouldFallback('date')) {
    const citationDate = ogObject.citationPublicationDate
      ?? ogObject.citationDate
      ?? ogObject.citationOnlineDate
      ?? ogObject.dctermsIssued
      ?? ogObject.dctermsCreated
      ?? ogObject.dctermsDate
      ?? getMetaContent($, [
        'citation_publication_date',
        'citation_date',
        'citation_online_date',
        'dcterms.issued',
        'dcterms.created',
        'dcterms.date',
      ]);
    if (citationDate) ogObject.ogDate = citationDate;
  }

  // favicon fallback
  if (isInstagram && shouldFallback('favicon')) {
    const appleTouchIcon = $('link[rel]').filter((index, link) => {
      const relValues = ($(link).attr('rel') ?? '').toLowerCase().split(/\s+/);
      return relValues.includes('apple-touch-icon')
        && $(link).attr('sizes')?.toLowerCase() === '180x180';
    }).first().attr('href');
    const normalizedIcon = normalizeFaviconUrl(appleTouchIcon, options.url, options.url);
    if (normalizedIcon) ogObject.favicon = normalizedIcon;
  }

  if (!ogObject.favicon && shouldFallback('favicon')) {
    const faviconCandidates = getFaviconCandidates($, options.url);
    if (faviconCandidates[0]) ogObject.favicon = faviconCandidates[0].url;
  } else if (ogObject.favicon && shouldFallback('favicon')) {
    ogObject.favicon = normalizeFaviconUrl(ogObject.favicon, options.url, options.url) ?? ogObject.favicon;
  }

  // Dependency-free article fallbacks
  if (options.readability
    && options.onlyGetOpenGraphInfo !== true
    && (shouldFallback('title') || shouldFallback('author') || shouldFallback('description')
      || shouldFallback('locale') || shouldFallback('publisher'))) {
    const article = getArticleFallback($);

    if (!ogObject.ogTitle && shouldFallback('title') && article.title) {
      ogObject.ogTitle = article.title;
    }
    if (!ogObject.author && shouldFallback('author') && article.author) {
      ogObject.author = article.author;
    }
    if (!ogObject.ogDescription && shouldFallback('description') && article.description) {
      ogObject.ogDescription = article.description;
    }
    if (!ogObject.ogLocale && shouldFallback('locale') && article.lang) {
      ogObject.ogLocale = article.lang;
    }
    if (!ogObject.ogSiteName && article.publisher) {
      ogObject.ogSiteName = article.publisher;
    }
    if (!ogObject.publisher && shouldFallback('publisher') && article.publisher) {
      ogObject.publisher = article.publisher;
    }
  }

  // set the charset
  if (doesElementExist('meta', 'charset', $)) {
    ogObject.charset = $('meta').attr('charset');
  } else if (doesElementExist('head > meta[name="charset"]', 'content', $)) {
    ogObject.charset = $('head > meta[name="charset"]').attr('content');
  } else if (doesElementExist('head > meta[http-equiv="content-type"]', 'content', $)) {
    const content = $('head > meta[http-equiv="content-type"]').attr('content') ?? '';
    const charsetRegEx = /charset=([^()<>@,;:"/[\]?.=\s]*)/i;

    if (charsetRegEx.test(content)) {
      const charsetRegExExec = charsetRegEx.exec(content);
      if (charsetRegExExec?.[1]) ogObject.charset = charsetRegExExec[1] || 'utf-8';
    }
  } else if (body) {
    const encoder = new TextEncoder();
    const uint8Array = encoder.encode(body);
    ogObject.charset = chardet.detect(uint8Array) ?? '';
  }
};
