import type { OgObjectInternal } from '../types';
import type { FallbackContext } from './context';
import { getTextDescription, getTextTitle } from './shared';
import {
  getAuthorName,
  getProfileUsername,
  getTikTokAuthorDetails,
  getTikTokVideo,
} from './platforms';
import {
  getJsonLdAuthor,
  getJsonLdDescription,
  getJsonLdHeadline,
  getMetaContent,
  getPublisherFallback,
  getSpotifyJsonLdValue,
} from './jsonld';

/**
 * Applies fallback values for site identity, title, author, and description.
 *
 * @param ogObject - Metadata object to update.
 * @param context - Page data, platform flags, and fallback settings.
 */
export const applyContentFallbacks = (
  ogObject: OgObjectInternal,
  context: FallbackContext,
): void => {
  const {
    options,
    $,
    shouldFallback,
    isAmazon,
    isInstagram,
    isReddit,
    isSoundCloud,
    isSpotify,
    isTikTok,
    isX,
    jsonLdObjects,
  } = context;

  const ogTitle = getTextTitle(ogObject.ogTitle);

  const twitterTitle = getTextTitle(ogObject.twitterTitle);

  if (ogTitle) ogObject.ogTitle = ogTitle;
  else Reflect.deleteProperty(ogObject, 'ogTitle');

  if (twitterTitle) ogObject.twitterTitle = twitterTitle;
  else Reflect.deleteProperty(ogObject, 'twitterTitle');

  if (!ogObject.ogTitle && twitterTitle && shouldFallback('title')) ogObject.ogTitle = twitterTitle;

  // Instagram-specific title and author fallbacks
  if (isInstagram) {
    if (twitterTitle && shouldFallback('title')) {
      ogObject.ogTitle = twitterTitle;
    }
    if (!ogObject.author && shouldFallback('author') && ogObject.ogTitle) {
      const author = ogObject.ogTitle.split(' on Instagram')[0].trim();
      if (author) ogObject.author = author;
    }
  }

  if (ogObject.ogType === undefined && options.onlyGetOpenGraphInfo !== true
    && !$('meta').toArray().some((meta) => (meta.attribs.property || meta.attribs.name || '').toLowerCase() === 'og:type')) {
    ogObject.ogType = 'website';
  }

  if (isTikTok && !ogObject.ogSiteName) {
    ogObject.ogSiteName = 'TikTok';
  }

  if (isSpotify && !ogObject.ogSiteName) {
    ogObject.ogSiteName = 'Spotify';
  }

  if (isSoundCloud && !ogObject.ogSiteName) {
    ogObject.ogSiteName = 'SoundCloud';
  }

  if (isReddit && !ogObject.ogSiteName && options.onlyGetOpenGraphInfo !== true) {
    ogObject.ogSiteName = 'Reddit';
  }

  if (!ogObject.publisher && shouldFallback('publisher')) {
    const publisher = isAmazon ? 'Amazon' : getPublisherFallback(ogObject, jsonLdObjects, $);
    if (publisher) ogObject.publisher = publisher;
  }

  // title fallback
  if (!ogObject.ogTitle && shouldFallback('title')) {
    const amazonTitle = isAmazon
      ? getTextTitle(
        $('#productTitle').first().text()
        || $('#btAsinTitle').first().text()
        || $('h1.a-size-large').first().text()
        || $('#item_name').first().text(),
      )
      : undefined;
    const documentTitle = getTextTitle($('title').first().text());
    const headline = getJsonLdHeadline(jsonLdObjects);
    const metaTitle = getTextTitle($('head > meta[name="title"]').attr('content'));
    const citationTitle = getTextTitle(
      ogObject.citationTitle
      ?? ogObject.dctermsTitle
      ?? ogObject.dcTitle
      ?? getMetaContent($, ['citation_title', 'dcterms.title', 'dc.title']),
    );
    const postTitle = getTextTitle($('.post-title').first().text());
    const entryTitle = getTextTitle($('.entry-title').first().text());
    const h1LinkTitle = getTextTitle($('h1[class*="title" i] a').first().text());
    const h1Title = getTextTitle($('h1[class*="title" i]').first().text());

    const resolvedTitle = amazonTitle
      ?? citationTitle
      ?? documentTitle
      ?? headline
      ?? metaTitle
      ?? postTitle
      ?? entryTitle
      ?? h1LinkTitle
      ?? h1Title;
    if (resolvedTitle) ogObject.ogTitle = resolvedTitle;
  }

  // X-specific fallback for author and title
  if (isX) {
    const username = getProfileUsername(options.url);
    if (username) {
      const authorName = getAuthorName(ogObject.ogTitle);
      if (!ogObject.author && shouldFallback('author') && authorName) {
        ogObject.author = authorName;
      }
      if (!ogObject.ogTitle && shouldFallback('title')) {
        ogObject.ogTitle = authorName
          ? `${authorName} (@${username}) on X`
          : `@${username} on X`;
      }
    }
  }

  // TikTok-specific fallback for author and title
  if (isTikTok) {
    const { authorName, username } = getTikTokAuthorDetails(options.url, $, ogObject.ogTitle);
    if (!ogObject.author && shouldFallback('author') && authorName) {
      ogObject.author = authorName;
    }
    if (shouldFallback('title')) {
      if (authorName && username) {
        ogObject.ogTitle = `${authorName} (@${username}) on TikTok`;
      } else if (!ogObject.ogTitle && authorName) {
        ogObject.ogTitle = authorName;
      }
    }
  }

  // Spotify-specific author fallback
  if (isSpotify && !ogObject.author && shouldFallback('author')) {
    const author = ogObject.musicMusicianDescription
      ?? getSpotifyJsonLdValue(jsonLdObjects, 'author');
    if (author) ogObject.author = author;
  }

  // SoundCloud-specific author fallback
  if (isSoundCloud && !ogObject.author && shouldFallback('author')) {
    const author = $('.soundTitle__username').first().text().trim();
    if (author) ogObject.author = author.replace(/\s+/g, ' ');
  }

  // Amazon-specific author/brand fallback
  if (isAmazon && !ogObject.author && shouldFallback('author')) {
    const author = [
      $('.contributorNameID').first().text(),
      $('#bylineInfo').first().text(),
      $('#brand').first().text(),
    ]
      .map((value) => value.replace(/\s+/g, ' ').trim())
      .find((value) => value);
    if (author) ogObject.author = author;
  }

  // author fallback
  if (!ogObject.author && shouldFallback('author')) {
    const citationAuthor = ogObject.citationAuthor?.[0]
      ?? ogObject.articleAuthor?.[0]
      ?? ogObject.dctermsCreator?.[0]
      ?? ogObject.dcCreator
      ?? ogObject.dctermsContributor?.[0]
      ?? ogObject.dcContributor
      ?? getMetaContent($, [
        'citation_author',
        'article:author',
        'dcterms.creator',
        'dc.creator',
        'dcterms.contributor',
        'dc.contributor',
      ]);
    if (citationAuthor) ogObject.author = citationAuthor.replace(/\s+/g, ' ').trim();
  }

  if (!ogObject.author && shouldFallback('author')) {
    for (const [selector, strictSelector] of [
      ['[class*="user-info" i]', false],
      ['[rel="author"]', false],
      ['[itemprop*="author" i] [itemprop="name"]', false],
      ['[itemprop*="author" i]', false],
      ['a[class*="author" i]', true],
      ['[class*="author" i] a', true],
      ['a[href*="/author/" i]', true],
      ['[class*="screenname" i]', false],
      ['[class*="author" i]', true],
      ['[class*="byline" i]', true],
    ] as const) {
      $(selector).each((index, element) => {
        const content = $(element).attr('content')?.trim();
        const text = $(element).text().trim();
        const candidate = (content && content.length > 0 ? content : text).replace(/\s+/g, ' ').trim();

        // "user-info" is often the sign in widget instead of the author
        const isAccountWidget = selector.includes('user-info') && $(element).find('a')
          .toArray()
          .some((link) => /^(?:log ?in|sign ?in|sign ?up|register|登录|注册)$/i.test($(link).text().trim()));
        if (isAccountWidget) return undefined;

        if (strictSelector
          && (!/^\S+\s+\S+/.test(candidate)
            || /^\d{1,4}(?:[-/]\d{1,2}){0,2}(?:$|\s)/.test(candidate))) {
          return undefined;
        }

        if (candidate) ogObject.author = candidate;
        if (ogObject.author) {
          ogObject.author = ogObject.author.replace(/\s+/g, ' ');
          return false;
        }
        return undefined;
      });
      if (ogObject.author) break;
    }
  }

  if (!ogObject.author && shouldFallback('author')) {
    const jsonLdAuthor = getJsonLdAuthor(jsonLdObjects);
    if (jsonLdAuthor) ogObject.author = jsonLdAuthor;
  }

  if (!ogObject.author && shouldFallback('author') && ogObject.twitterCreator) {
    const twitterCreator = ogObject.twitterCreator.replace(/\s+/g, ' ').trim();
    if (twitterCreator) ogObject.author = twitterCreator;
  }

  if (shouldFallback('description')) {
    const description = typeof ogObject.ogDescription === 'string' && ogObject.ogDescription.trim().length > 0
      ? ogObject.ogDescription
      : getTextDescription(ogObject.twitterDescription)
      ?? getTextDescription($('head > meta[name="description"]').first().attr('content'))
      ?? getTextDescription($('head > meta[itemprop="description"]').first().attr('content'))
      ?? getJsonLdDescription(jsonLdObjects, 'articleBody')
      ?? getJsonLdDescription(jsonLdObjects, 'description');
    if (description) ogObject.ogDescription = description;
    else delete ogObject.ogDescription;

    // Description fallbacks for supported platforms
    if (!ogObject.ogDescription && isTikTok) {
      const video = getTikTokVideo($);
      const description = getTextDescription(video?.desc);
      if (description) ogObject.ogDescription = description;
    }

    if (!ogObject.ogDescription && isX) {
      const ogTitle = ogObject.ogTitle;
      if (ogTitle?.includes(' on X: "')) {
        let description = ogTitle.split(' on X: "')[1].split('" / X')[0];
        const trailingUrl = /https?:\/\/[^\s]+$/.exec(description)?.[0];
        if (trailingUrl && description.endsWith(trailingUrl)) {
          description = description.replace(trailingUrl, '').trim();
        }
        const normalizedDescription = getTextDescription(description);
        if (normalizedDescription) ogObject.ogDescription = normalizedDescription;
      }
    }

    if (!ogObject.ogDescription && isSpotify) {
      const description = getTextDescription(
        getSpotifyJsonLdValue(jsonLdObjects, 'description'),
      );
      if (description) ogObject.ogDescription = description;
    }
    if (isSpotify && ogObject.ogDescription) {
      const prefix = 'on Spotify. ';
      if (ogObject.ogDescription.includes(prefix)) {
        const description = getTextDescription(ogObject.ogDescription.split(prefix)[1]);
        if (description) ogObject.ogDescription = description;
        else delete ogObject.ogDescription;
      } else if (/^Listen on Spotify:\s*/i.test(ogObject.ogDescription)) {
        const description = getTextDescription(
          ogObject.ogDescription.replace(/^Listen on Spotify:\s*/i, ''),
        );
        if (description) ogObject.ogDescription = description;
        else delete ogObject.ogDescription;
      }
    }

    if (!ogObject.ogDescription && isSoundCloud) {
      const description = getTextDescription(
        $('.soundTitle__description').first().text(),
      );
      if (description) ogObject.ogDescription = description;
    }

    if (!ogObject.ogDescription) {
      const description = getTextDescription($('#description').first().text());
      if (description) ogObject.ogDescription = description;
    }
  }
};
