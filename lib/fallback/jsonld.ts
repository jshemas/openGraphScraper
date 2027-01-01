import type { CheerioAPI } from 'cheerio';
import type { OgObjectInternal } from '../types';

import { getTextDescription, getTextTitle } from './shared';

/**
 * Parses JSON-LD script contents into an array of objects.
 *
 * @param $ - Loaded Cheerio document.
 * @returns Successfully parsed JSON-LD top-level objects.
 */
export const getJsonLdObjects = ($: CheerioAPI): unknown[] => {
  const objects: unknown[] = [];
  $('script[type="application/ld+json"]').each((index, script) => {
    const text = $(script).text().trim();
    if (!text) return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(text.replace(/(\r\n|\n|\r)/gm, ''));
    } catch {
      return;
    }
    if (Array.isArray(parsed)) {
      parsed.forEach((item: unknown) => objects.push(item));
    } else {
      objects.push(parsed);
    }
  });
  return objects;
};

/**
 * Finds the first value for the requested date properties in nested JSON-LD.
 *
 * @param objects - Parsed JSON-LD objects to search.
 * @param keys - Date properties to check, in preference order.
 * @returns The first non-empty date value, or undefined.
 */
export const getJsonLdDate = (
  objects: unknown[],
  keys: readonly ('dateModified' | 'datePublished' | 'dateCreated')[],
): string | undefined => {
  for (const key of keys) {
    /** Recursively searches one JSON-LD value for the current date property. */
    const visit = (value: unknown): string | undefined => {
      if (Array.isArray(value)) {
        for (const item of value) {
          const date = visit(item);
          if (date) return date;
        }
        return undefined;
      }
      if (!value || typeof value !== 'object') return undefined;

      const object = value as Record<string, unknown>;
      const date = object[key];
      if (typeof date === 'string' && date.trim()) return date.trim();

      for (const nested of Object.values(object)) {
        const found = visit(nested);
        if (found) return found;
      }
      return undefined;
    };

    for (const object of objects) {
      const date = visit(object);
      if (date) return date;
    }
  }
  return undefined;
};

/**
 * Gets articleBody or description values from nested JSON-LD structures.
 */
export const getJsonLdDescription = (
  objects: unknown[],
  key: 'articleBody' | 'description',
): string | undefined => {
  /** Recursively searches one JSON-LD value for the requested description. */
  const visit = (value: unknown): string | undefined => {
    if (!value || typeof value !== 'object') return undefined;
    if (Array.isArray(value)) {
      for (const item of value) {
        const description = visit(item);
        if (description) return description;
      }
      return undefined;
    }

    const object = value as Record<string, unknown>;
    const description = getTextDescription(object[key]);
    if (description) return description;

    for (const nested of Object.values(object)) {
      const nestedDescription = visit(nested);
      if (nestedDescription) return nestedDescription;
    }
    return undefined;
  };

  for (const object of objects) {
    const description = visit(object);
    if (description) return description;
  }
  return undefined;
};

/**
 * Trims publisher text and rejects empty or excessively long names.
 *
 * @param value - Candidate publisher value.
 * @returns A normalized publisher name, or undefined.
 */
export const normalizePublisher = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const normalized = value.replace(/\s+/g, ' ').trim();
  return normalized.length > 0 && normalized.length <= 150 ? normalized : undefined;
};

/**
 * Finds a publisher name in nested JSON-LD publisher objects.
 *
 * @param objects - Parsed JSON-LD objects to search.
 * @returns The first usable publisher name, or undefined.
 */
export const getJsonLdPublisher = (objects: unknown[]): string | undefined => {
  /** Recursively checks JSON-LD nodes for publisher names. */
  const visit = (value: unknown): string | undefined => {
    if (Array.isArray(value)) {
      for (const item of value) {
        const publisher = visit(item);
        if (publisher) return publisher;
      }
      return undefined;
    }
    if (!value || typeof value !== 'object') return undefined;

    const object = value as Record<string, unknown>;
    const publisher = object.publisher;
    if (typeof publisher === 'string') {
      const normalized = normalizePublisher(publisher);
      if (normalized) return normalized;
    } else if (publisher && typeof publisher === 'object') {
      const publisherObject = publisher as Record<string, unknown>;
      const publisherName = normalizePublisher(publisherObject.name)
        ?? normalizePublisher(publisherObject.alternateName)
        ?? normalizePublisher(publisherObject.legalName);
      if (publisherName) return publisherName;
    }

    for (const nested of Object.values(object)) {
      const found = visit(nested);
      if (found) return found;
    }
    return undefined;
  };

  for (const object of objects) {
    const publisher = visit(object);
    if (publisher) return publisher;
  }
  return undefined;
};

/**
 * Reads the first non-empty content value matching one of the metadata names.
 *
 * @param $ - Loaded Cheerio document.
 * @param properties - Case-insensitive property or name values to match.
 * @returns The first matching content value, or undefined.
 */
export const getMetaContent = ($: CheerioAPI, properties: string[]): string | undefined => {
  const wanted = new Set(properties.map((property) => property.toLowerCase()));
  for (const meta of $('meta').toArray()) {
    const key = meta.attribs.property || meta.attribs.name;
    if (!key || !wanted.has(key.toLowerCase())) continue;
    const content = normalizePublisher(meta.attribs.content);
    if (content) return content;
  }
  return undefined;
};

/**
 * Extracts the final publisher-like suffix from a document title.
 *
 * @param title - Document title to inspect.
 * @returns The normalized trailing title segment, or undefined.
 */
export const getTitlePublisher = (title: string | undefined): string | undefined => {
  if (!title) return undefined;
  let suffix = /^.*?[-|]\s+(.*)$/.exec(title)?.[1]?.trim();
  while (suffix) {
    const nested = /^.*?[-|]\s+(.*)$/.exec(suffix)?.[1]?.trim();
    if (!nested) break;
    suffix = nested;
  }
  return normalizePublisher(suffix);
};

/**
 * Resolves a publisher from JSON-LD, metadata, branding, or the document title.
 *
 * @param ogObject - Metadata already extracted from the page.
 * @param jsonLdObjects - Parsed JSON-LD objects.
 * @param $ - Loaded Cheerio document.
 * @returns The first usable publisher name, or undefined.
 */
export const getPublisherFallback = (
  ogObject: OgObjectInternal,
  jsonLdObjects: unknown[],
  $: CheerioAPI,
): string | undefined => {
  const jsonLdPublisher = getJsonLdPublisher(jsonLdObjects);
  if (jsonLdPublisher) return jsonLdPublisher;

  const metaPublisher = normalizePublisher(ogObject.ogSiteName)
    ?? getMetaContent($, ['citation_publisher', 'citation_journal_title', 'dcterms.publisher', 'dc.publisher'])
    ?? normalizePublisher(ogObject.citationPublisher)
    ?? normalizePublisher(ogObject.citationJournalTitle)
    ?? normalizePublisher(ogObject.dctermsPublisher)
    ?? normalizePublisher(ogObject.dcPublisher)
    ?? getMetaContent($, ['og:site_name']);
  if (metaPublisher) return metaPublisher;

  const applicationName = $('meta[name*="application-name" i]').attr('content');
  if (normalizePublisher(applicationName)) return normalizePublisher(applicationName);

  const appTitle = $('meta[name*="app-title" i]').attr('content');
  if (normalizePublisher(appTitle)) return normalizePublisher(appTitle);

  const appName = $('meta[property*="app_name" i], meta[name*="app_name" i]').attr('content');
  if (normalizePublisher(appName)) return normalizePublisher(appName);

  const publisherMeta = getMetaContent($, ['publisher']);
  if (publisherMeta) return publisherMeta;

  const twitterAppName = normalizePublisher(ogObject.twitterAppNameiPhone)
    ?? normalizePublisher(ogObject.twitterAppNameiPad)
    ?? normalizePublisher(ogObject.twitterAppNameGooglePlay);
  if (twitterAppName) return twitterAppName;

  // inline SVG logos can embed CSS and scripts, which are not part of the name
  /** Reads visible logo text without including embedded styles or scripts. */
  const getVisibleText = (selector: string) => $(selector).first().clone()
    .find('style, script')
    .remove()
    .end()
    .text();
  const logo = normalizePublisher(getVisibleText('#logo'))
    ?? normalizePublisher(getVisibleText('.logo'))
    ?? normalizePublisher(getVisibleText('a[class*="brand" i]'))
    ?? normalizePublisher($('[class*="logo" i] a img[alt]').first().attr('alt'))
    ?? normalizePublisher($('[class*="logo" i] img[alt]').first().attr('alt'));
  if (logo) return logo;

  const articlePublisher = normalizePublisher(ogObject.articlePublisher)
    ?? normalizePublisher(ogObject.ogArticlePublisher)
    ?? normalizePublisher(ogObject.dcPublisher);
  if (articlePublisher) return articlePublisher;

  return getTitlePublisher(getTextTitle($('title').first().text()));
};

/**
 * Gets an author name from JSON-LD author or brand objects.
 */
export const getJsonLdAuthor = (objects: unknown[]): string | undefined => {
  /** Normalizes a string or name-bearing JSON-LD author value. */
  const normalizeAuthor = (value: unknown): string | undefined => {
    if (typeof value === 'string') {
      const author = value.replace(/\s+/g, ' ').trim();
      return author || undefined;
    }
    if (!value || typeof value !== 'object') return undefined;
    const authorObject = value as Record<string, unknown>;
    return normalizeAuthor(authorObject.name);
  };

  /** Review authors are preferable to subjects or creators on review pages. */
  const visitReviewAuthors = (value: unknown): string | undefined => {
    if (Array.isArray(value)) {
      for (const item of value) {
        const author = visitReviewAuthors(item);
        if (author) return author;
      }
      return undefined;
    }
    if (!value || typeof value !== 'object') return undefined;

    const object = value as Record<string, unknown>;
    if (object.review !== undefined) {
      const reviews = Array.isArray(object.review) ? object.review : [object.review];
      for (const review of reviews) {
        if (!review || typeof review !== 'object') continue;
        const reviewAuthor = normalizeAuthor((review as Record<string, unknown>).author);
        if (reviewAuthor) return reviewAuthor;
      }
    }

    for (const nested of Object.values(object)) {
      const author = visitReviewAuthors(nested);
      if (author) return author;
    }
    return undefined;
  };

  for (const object of objects) {
    const reviewAuthor = visitReviewAuthors(object);
    if (reviewAuthor) return reviewAuthor;
  }

  /** Searches nodes for direct string values under the requested property. */
  const visitDirectStrings = (value: unknown, key: 'author' | 'brand'): string | undefined => {
    if (Array.isArray(value)) {
      for (const item of value) {
        const author = visitDirectStrings(item, key);
        if (author) return author;
      }
      return undefined;
    }
    if (!value || typeof value !== 'object') return undefined;

    const object = value as Record<string, unknown>;
    if (typeof object[key] === 'string') return normalizeAuthor(object[key]);
    for (const nested of Object.values(object)) {
      if (nested === object[key]) continue;
      const author = visitDirectStrings(nested, key);
      if (author) return author;
    }
    return undefined;
  };

  /** Searches nested author or brand objects for a name. */
  const visitAuthorObjects = (value: unknown, key: 'author' | 'brand'): string | undefined => {
    if (Array.isArray(value)) {
      for (const item of value) {
        const author = visitAuthorObjects(item, key);
        if (author) return author;
      }
      return undefined;
    }
    if (!value || typeof value !== 'object') return undefined;

    const object = value as Record<string, unknown>;
    const propertyValue = object[key];
    const candidates: unknown[] = Array.isArray(propertyValue) ? propertyValue : [propertyValue];
    for (const candidate of candidates) {
      const author = normalizeAuthor(candidate);
      if (author) return author;
    }
    for (const nested of Object.values(object)) {
      if (nested === object[key]) continue;
      const author = visitAuthorObjects(nested, key);
      if (author) return author;
    }
    return undefined;
  };

  for (const key of ['author', 'brand'] as const) {
    for (const object of objects) {
      if (!object || typeof object !== 'object') continue;
      const root = object as Record<string, unknown>;
      if (typeof root[key] === 'string') {
        const author = normalizeAuthor(root[key]);
        if (author) return author;
      }
    }
    for (const object of objects) {
      const author = visitDirectStrings(object, key);
      if (author) return author;
    }
    for (const object of objects) {
      const author = visitAuthorObjects(object, key);
      if (author) return author;
    }
  }
  return undefined;
};

/**
 * Gets the first non-empty headline from JSON-LD objects.
 */
export const getJsonLdHeadline = (objects: unknown[]): string | undefined => {
  /** Recursively searches JSON-LD nodes for a non-empty headline. */
  const visit = (value: unknown): string | undefined => {
    if (!value || typeof value !== 'object') return undefined;
    if (Array.isArray(value)) {
      for (const item of value) {
        const headline = visit(item);
        if (headline) return headline;
      }
      return undefined;
    }

    const object = value as Record<string, unknown>;
    const headline = getTextTitle(object.headline);
    if (headline) return headline.trim();

    for (const [key, nested] of Object.entries(object)) {
      if (key === 'headline') continue;
      const nestedHeadline = visit(nested);
      if (nestedHeadline) return nestedHeadline;
    }
    return undefined;
  };

  for (const object of objects) {
    const headline = visit(object);
    if (headline) return headline;
  }
  return undefined;
};

/**
 * Gets a description or image value from supported X JSON-LD structures.
 *
 * @param objects - Parsed JSON-LD objects.
 * @param key - JSON-LD value to retrieve.
 * @returns The matching JSON-LD string value.
 */
export const getJsonLdValue = (objects: unknown[], key: 'description' | 'contentUrl'): string | undefined => {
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
 * Gets Spotify metadata from JSON-LD MusicRecording and CreativeWork objects.
 */
export const getSpotifyJsonLdValue = (
  objects: unknown[],
  key: 'author' | 'date' | 'description',
): string | undefined => {
  /** Recursively searches JSON-LD nodes for the requested Spotify value. */
  const visit = (value: unknown): string | undefined => {
    if (!value || typeof value !== 'object') return undefined;
    if (Array.isArray(value)) {
      for (const item of value) {
        const result = visit(item);
        if (result) return result;
      }
      return undefined;
    }

    const object = value as Record<string, unknown>;
    if (key === 'date' && typeof object.datePublished === 'string') {
      return object.datePublished;
    }
    if (key === 'description' && typeof object.description === 'string') {
      const description = object.description;
      const separator = 'on Spotify. ';
      if (description.includes(separator)) return description.split(separator)[1]?.trim();
      if (/^Listen on Spotify:\s*/i.test(description)) {
        return description.replace(/^Listen on Spotify:\s*/i, '').trim();
      }
      return description.trim();
    }
    if (key === 'author') {
      const types = Array.isArray(object['@type']) ? object['@type'] : [object['@type']];
      if (types.includes('MusicGroup') && typeof object.name === 'string' && object.name.trim()) {
        return object.name.trim();
      }
      for (const artistKey of ['byArtist', 'artist', 'creator']) {
        const artist = object[artistKey];
        const artists = Array.isArray(artist) ? artist : [artist];
        for (const item of artists) {
          if (typeof item === 'string' && item.trim()) return item.trim();
          if (item && typeof item === 'object') {
            const name = (item as Record<string, unknown>).name;
            if (typeof name === 'string' && name.trim()) return name.trim();
          }
        }
      }
    }

    for (const nested of Object.values(object)) {
      const result = visit(nested);
      if (result) return result;
    }
    return undefined;
  };

  for (const object of objects) {
    const result = visit(object);
    if (result) return result;
  }
  return undefined;
};

/**
 * Finds video content URLs and embed URLs in nested JSON-LD data.
 *
 * @param objects - Parsed JSON-LD objects.
 * @returns A deduplicated list of video URLs.
 */
export const getJsonLdVideoUrls = (objects: unknown[]): string[] => {
  const urls = new Set<string>();

  /**
   * Recursively visits nested JSON-LD values.
   *
   * @param value - Current JSON-LD array or object.
   * @returns Nothing.
   */
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== 'object') return;
    const object = value as Record<string, unknown>;
    const type = object['@type'];
    const types = Array.isArray(type) ? type : [type];
    const isVideo = types.some((item) => typeof item === 'string'
      && /(?:^|\/)VideoObject$/i.test(item));
    for (const key of ['contentUrl', 'embedUrl']) {
      const candidate = object[key];
      const candidates = Array.isArray(candidate) ? candidate : [candidate];
      candidates.forEach((item) => {
        let url: string | undefined;
        if (typeof item === 'string') url = item;
        else if (item && typeof item === 'object') {
          const nestedUrl = (item as Record<string, unknown>).url;
          if (typeof nestedUrl === 'string') url = nestedUrl;
        }
        if (url && (isVideo || /\.(?:mp4|m4v|mov|webm|ogv|m3u8|mpd|f4m)(?:$|[?#])/i.test(url))) {
          urls.add(url);
        }
      });
    }
    Object.values(object).forEach(visit);
  };
  objects.forEach(visit);
  return [...urls];
};

/**
 * Finds audio content URLs in nested JSON-LD data.
 *
 * @param objects - Parsed JSON-LD objects.
 * @returns A deduplicated list of audio URLs.
 */
export const getJsonLdAudioUrls = (objects: unknown[]): string[] => {
  const urls = new Set<string>();
  const audioExtension = /\.(?:aac|aiff|alac|flac|m4a|mp3|mpga|oga|ogg|opus|wav|weba|wma)(?:$|[?#])/i;

  /** Recursively gathers audio URLs from typed or extension-matching values. */
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== 'object') return;

    const object = value as Record<string, unknown>;
    const type = object['@type'];
    const types = Array.isArray(type) ? type : [type];
    const isAudio = types.some((item) => typeof item === 'string'
      && /(?:^|\/)(?:AudioObject|MusicRecording|PodcastEpisode)$/i.test(item));
    const candidate = object.contentUrl;
    const candidates = Array.isArray(candidate) ? candidate : [candidate];
    candidates.forEach((item) => {
      let url: string | undefined;
      if (typeof item === 'string') url = item;
      else if (item && typeof item === 'object') {
        const nestedUrl = (item as Record<string, unknown>).url;
        if (typeof nestedUrl === 'string') url = nestedUrl;
      }
      if (url && (isAudio || audioExtension.test(url))) urls.add(url);
    });

    Object.values(object).forEach(visit);
  };
  objects.forEach(visit);
  return [...urls];
};
