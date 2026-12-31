import chardet from 'chardet';
import type { CheerioAPI } from 'cheerio';

import {
  defaultUrlValidatorSettings,
  findImageTypeFromUrl,
  isImageTypeValid,
  isUrlValid,
} from './utils';
import type {
  OpenGraphScraperOptions, ImageObject, OgObjectInternal, OnlyGetOpenGraphInfoItem,
} from './types';

const doesElementExist = (selector:string, attribute:string, $: CheerioAPI) => (
  $(selector).attr(attribute) && ($(selector).attr(attribute)?.length ?? 0) > 0
);

const X_DOMAINS = new Set(['twitter.com', 'x.com']);
const USERNAME_REGEX = /^[A-Za-z0-9_]{1,15}$/;

const isXUrl = (url: string | undefined): boolean => {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    return X_DOMAINS.has(hostname);
  } catch {
    return false;
  }
};

const getProfileUsername = (url: string | undefined): string | undefined => {
  if (!url) return undefined;
  const { pathname } = new URL(url);
  const [, username = ''] = pathname.split('/');
  if (!USERNAME_REGEX.test(username)) return undefined;
  return username;
};

const getAuthorName = (title: string | undefined): string | undefined => {
  if (!title) return undefined;
  const name = title.split(' on X:')[0].split(' (@')[0].trim();
  return name ? name : undefined;
};

const getJsonLdObjects = ($: CheerioAPI): unknown[] => {
  const objects: unknown[] = [];
  $('script[type="application/ld+json"]').each((index, script) => {
    const text = $(script).text().trim();
    if (!text) return;
    const parsed: unknown = JSON.parse(text.replace(/(\r\n|\n|\r)/gm, ''));
    if (Array.isArray(parsed)) {
      parsed.forEach((item: unknown) => objects.push(item));
    } else {
      objects.push(parsed);
    }
  });
  return objects;
};

const getJsonLdValue = (objects: unknown[], key: 'description' | 'contentUrl'): string | undefined => {
  for (const object of objects) {
    if (!object || typeof object !== 'object') continue;
    const root = object as Record<string, unknown>;
    const entities = Array.isArray(root.mainEntity) ? root.mainEntity : [root.mainEntity];
    for (const entity of entities) {
      if (!entity || typeof entity !== 'object') continue;
      const mainEntity = entity as Record<string, unknown>;
      if (key === 'description' && typeof mainEntity.description === 'string') {
        return mainEntity.description;
      }
      if (key === 'contentUrl') {
        if (typeof mainEntity.image === 'string') return mainEntity.image;
        if (mainEntity.image && typeof mainEntity.image === 'object') {
          const image = mainEntity.image as Record<string, unknown>;
          if (typeof image.contentUrl === 'string') return image.contentUrl;
        }
      }
    }
  }
  return undefined;
};

/**
 * ogs fallbacks
 *
 * @param {object} ogObject - the current ogObject
 * @param {object} options - options for ogs
 * @param {object} $ - cheerio.load() of the current html
 * @return {object} object with ogs results with updated fallback values
 *
 */
export function fallback(ogObject: OgObjectInternal, options: OpenGraphScraperOptions, $: CheerioAPI, body: string) {
  const shouldFallback = (key: OnlyGetOpenGraphInfoItem): boolean => {
    if (!options.onlyGetOpenGraphInfo) {
      return true;
    }
    if (options.onlyGetOpenGraphInfo === true) {
      return false;
    }
    return !options.onlyGetOpenGraphInfo.includes(key);
  };
  const isX = isXUrl(options.url);
  const jsonLdObjects = isX ? getJsonLdObjects($) : [];

  if (ogObject.ogType === undefined && options.onlyGetOpenGraphInfo !== true
    && !$('meta').toArray().some((meta) => (meta.attribs.property || meta.attribs.name || '').toLowerCase() === 'og:type')) {
    ogObject.ogType = 'website';
  }

  // X-specific fallbacks for author and title based on profile URL and JSON-LD data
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

  // title fallback
  if (!ogObject.ogTitle && shouldFallback('title')) {
    if ($('title').text() && $('title').text().length > 0) {
      ogObject.ogTitle = $('title').first().text();
    } else if ($('head > meta[name="title"]').attr('content') && ($('head > meta[name="title"]').attr('content')?.length ?? 0) > 0) {
      ogObject.ogTitle = $('head > meta[name="title"]').attr('content');
    } else if ($('.post-title').text() && $('.post-title').text().length > 0) {
      ogObject.ogTitle = $('.post-title').text();
    } else if ($('.entry-title').text() && $('.entry-title').text().length > 0) {
      ogObject.ogTitle = $('.entry-title').text();
    } else if ($('h1[class*="title" i] a').text() && $('h1[class*="title" i] a').text().length > 0) {
      ogObject.ogTitle = $('h1[class*="title" i] a').text();
    } else if ($('h1[class*="title" i]').text() && $('h1[class*="title" i]').text().length > 0) {
      ogObject.ogTitle = $('h1[class*="title" i]').text();
    }
  }

  // author fallback
  if (!ogObject.author && shouldFallback('author')) {
    for (const selector of ['[class*="user-info" i]', '[itemprop="author"] [itemprop="name"]']) {
      $(selector).each((index, element) => {
        const content = $(element).attr('content')?.trim();
        const text = $(element).text().trim();
        if (content) ogObject.author = content;
        else if (text) ogObject.author = text;
        if (ogObject.author) {
          ogObject.author = ogObject.author.replace(/\s+/g, ' ');
          return false;
        }
        return undefined;
      });
      if (ogObject.author) break;
    }
  }

  // description fallback for X posts
  if (isX && shouldFallback('description')) {
    const jsonLdDescription = getJsonLdValue(jsonLdObjects, 'description');
    if (jsonLdDescription) {
      ogObject.ogDescription = jsonLdDescription;
    } else if (!ogObject.ogDescription) {
      const ogTitle = ogObject.ogTitle;
      if (ogTitle?.includes(' on X: "')) {
        let description = ogTitle.split(' on X: "')[1].split('" / X')[0];
        const trailingUrl = /https?:\/\/[^\s]+$/.exec(description)?.[0];
        if (trailingUrl && description.endsWith(trailingUrl)) {
          description = description.replace(trailingUrl, '').trim();
        }
        if (description) ogObject.ogDescription = description;
      }
    }
  }

  // Get meta description tag if no higher-priority description was provided
  if (!ogObject.ogDescription && shouldFallback('description')) {
    if (doesElementExist('head > meta[name="description"]', 'content', $)) {
      ogObject.ogDescription = $('head > meta[name="description"]').attr('content');
    } else if (doesElementExist('head > meta[itemprop="description"]', 'content', $)) {
      ogObject.ogDescription = $('head > meta[itemprop="description"]').attr('content');
    } else if ($('#description').text() && $('#description').text().length > 0) {
      ogObject.ogDescription = $('#description').text();
    }
  }

  // Get all of images if there is no og:image info
  if (isX && shouldFallback('image')) {
    const jsonLdImage = getJsonLdValue(jsonLdObjects, 'contentUrl');
    const imageUrl = jsonLdImage
      ?? $('video').attr('poster')
      ?? $('[data-testid="tweetPhoto"] img').attr('src')
      ?? $('[data-testid="card.layoutLarge.media"] img').attr('src')
      ?? ogObject.ogImage?.at(0)?.url;
    if (imageUrl) {
      const normalizedImageUrl = imageUrl.endsWith('_200x200.jpg')
        ? imageUrl.replace('_200x200.jpg', '_400x400.jpg')
        : imageUrl;
      const type = findImageTypeFromUrl(normalizedImageUrl);
      ogObject.ogImage = [{ url: normalizedImageUrl, ...(isImageTypeValid(type) ? { type } : {}) }];
    }
  } else if (!ogObject.ogImage && shouldFallback('image')) {
    ogObject.ogImage = [];
    // use .each(), Cheerio's .map() is quadratic in the number of matched elements
    $('img').each((index, imageElement) => {
      const source: string = $(imageElement).attr('src') ?? '';
      if (!source) return;
      const type = findImageTypeFromUrl(source);
      if (
        !isUrlValid(source, (options.urlValidatorSettings ?? defaultUrlValidatorSettings)) || !isImageTypeValid(type)
      ) return;
      const fallbackImage: ImageObject = {
        url: source,
        type,
      };
      if ($(imageElement).attr('width') && Number($(imageElement).attr('width'))) fallbackImage.width = Number($(imageElement).attr('width'));
      if ($(imageElement).attr('height') && Number($(imageElement).attr('height'))) fallbackImage.height = Number($(imageElement).attr('height'));
      ogObject.ogImage?.push(fallbackImage);
    });
    ogObject.ogImage = ogObject.ogImage
      .filter((value) => value.url !== '')
      .filter((value, index) => index < 10);
    if (ogObject.ogImage.length === 0) delete ogObject.ogImage;
  } else if (ogObject.ogImage) {
    ogObject.ogImage.map((image) => {
      if (image.url && !image.type) {
        const type = findImageTypeFromUrl(image.url);
        if (isImageTypeValid(type)) image.type = type;
      }
      return false;
    });
  }

  // audio fallback
  if (!ogObject.ogAudio && !ogObject.ogAudioURL && !ogObject.ogAudioSecureURL && shouldFallback('audioUrl')) {
    const audioElementValue: string = $('audio').attr('src') ?? '';
    const audioSourceElementValue: string = $('audio > source').attr('src') ?? '';
    if (doesElementExist('audio', 'src', $)) {
      ogObject.ogAudio = [{ url: audioElementValue }];
      if (audioElementValue.startsWith('https')) {
        ogObject.ogAudioSecureURL = audioElementValue;
        ogObject.ogAudio[0].secureUrl = audioElementValue;
      } else {
        ogObject.ogAudioURL = audioElementValue;
      }
      const audioElementTypeValue: string = $('audio').attr('type') ?? '';
      if (audioElementTypeValue) ogObject.ogAudio[0].type = audioElementTypeValue;
      if (!ogObject.ogAudioType && doesElementExist('audio', 'type', $)) ogObject.ogAudioType = audioElementTypeValue;
    } else if (doesElementExist('audio > source', 'src', $)) {
      ogObject.ogAudio = [{ url: audioSourceElementValue }];
      if (audioSourceElementValue.startsWith('https')) {
        ogObject.ogAudioSecureURL = audioSourceElementValue;
        ogObject.ogAudio[0].secureUrl = audioSourceElementValue;
      } else {
        ogObject.ogAudioURL = audioSourceElementValue;
      }
      const audioSourceElementTypeValue: string = $('audio > source').attr('type') ?? '';
      if (audioSourceElementTypeValue) ogObject.ogAudio[0].type = audioSourceElementTypeValue;
      if (!ogObject.ogAudioType && doesElementExist('audio > source', 'type', $)) ogObject.ogAudioType = audioSourceElementTypeValue;
    }
  }

  // locale fallback
  if (!ogObject.ogLocale && shouldFallback('locale')) {
    if (doesElementExist('html', 'lang', $)) {
      ogObject.ogLocale = $('html').attr('lang');
    } else if (doesElementExist('head > meta[itemprop="inLanguage"]', 'content', $)) {
      ogObject.ogLocale = $('head > meta[itemprop="inLanguage"]').attr('content');
    }
  }

  // logo fallback
  if (!ogObject.ogLogo && shouldFallback('logo')) {
    if (doesElementExist('meta[itemprop="logo"]', 'content', $)) {
      ogObject.ogLogo = $('meta[itemprop="logo"]').attr('content');
    } else if (doesElementExist('img[itemprop="logo"]', 'src', $)) {
      ogObject.ogLogo = $('img[itemprop="logo"]').attr('src');
    }
  }

  // url fallback
  if (!ogObject.ogUrl && shouldFallback('url')) {
    if (doesElementExist('link[rel="canonical"]', 'href', $)) {
      ogObject.ogUrl = $('link[rel="canonical"]').attr('href');
    } else if (doesElementExist('link[rel="alternate"][hreflang="x-default"]', 'href', $)) {
      ogObject.ogUrl = $('link[rel="alternate"][hreflang="x-default"]').attr('href');
    }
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

  // generic date fallback for non-X pages or when X-specific fallback fails
  if (!ogObject.ogDate && shouldFallback('date')) {
    if (doesElementExist('head > meta[name="date"]', 'content', $)) {
      ogObject.ogDate = $('head > meta[name="date"]').attr('content');
    } else if (doesElementExist('[itemprop*="datemodified" i]', 'content', $)) {
      ogObject.ogDate = $('[itemprop*="datemodified" i]').attr('content');
    } else if (doesElementExist('[itemprop="datepublished" i]', 'content', $)) {
      ogObject.ogDate = $('[itemprop="datepublished" i]').attr('content');
    } else if (doesElementExist('[itemprop="uploaddate" i]', 'content', $)) {
      ogObject.ogDate = $('[itemprop="uploaddate" i]').attr('content');
    } else if (doesElementExist('[itemprop*="date" i]', 'content', $)) {
      ogObject.ogDate = $('[itemprop*="date" i]').attr('content');
    } else if (doesElementExist('time[itemprop*="date" i]', 'datetime', $)) {
      ogObject.ogDate = $('time[itemprop*="date" i]').attr('datetime');
    } else if (doesElementExist('time[datetime]', 'datetime', $)) {
      ogObject.ogDate = $('time[datetime]').attr('datetime');
    }
  }

  // favicon fallback
  if (!ogObject.favicon && shouldFallback('favicon')) {
    if (doesElementExist('link[rel="shortcut icon"]', 'href', $)) {
      ogObject.favicon = $('link[rel="shortcut icon"]').attr('href');
    } else if (doesElementExist('link[rel="icon"]', 'href', $)) {
      ogObject.favicon = $('link[rel="icon"]').attr('href');
    } else if (doesElementExist('link[rel="mask-icon"]', 'href', $)) {
      ogObject.favicon = $('link[rel="mask-icon"]').attr('href');
    } else if (doesElementExist('link[rel="apple-touch-icon"]', 'href', $)) {
      ogObject.favicon = $('link[rel="apple-touch-icon"]').attr('href');
    } else if (doesElementExist('link[type="image/png"]', 'href', $)) {
      ogObject.favicon = $('link[type="image/png"]').attr('href');
    } else if (doesElementExist('link[type="image/ico"]', 'href', $)) {
      ogObject.favicon = $('link[type="image/ico"]').attr('href');
    } else if (doesElementExist('link[type="image/x-icon"]', 'href', $)) {
      ogObject.favicon = $('link[type="image/x-icon"]').attr('href');
    } else if (doesElementExist('head > meta[property*="appIcon"]', 'content', $)) {
      ogObject.favicon = $('head > meta[property*="appIcon"]').attr('content');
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

  return ogObject;
}

export default fallback;
