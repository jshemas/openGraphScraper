import { load } from 'cheerio';

import fallback from './fallback';
import fields from './fields';
import mediaSetup from './media';
import { isValidOpenGraphProperty } from './openGraphValidation';
import { unescapeScriptText } from './utils';

import type { COinSObject, OgObjectInternal, OpenGraphScraperOptions } from './types';

type OgMediaStructuredField = 'ogImageAlt' | 'ogImageHeight' | 'ogImageType' | 'ogImageWidth'
  | 'ogImageSecureURL' | 'ogVideoAlt' | 'ogVideoHeight' | 'ogVideoType' | 'ogVideoWidth' | 'ogVideoSecureURL';

function addMetadataValue(metadata: Record<string, string | string[]>, key: string, value: string) {
  if (Object.prototype.hasOwnProperty.call(metadata, key)) {
    const previous = metadata[key];
    if (Array.isArray(previous)) previous.push(value);
    else metadata[key] = [previous, value];
  } else {
    Object.defineProperty(metadata, key, {
      value, enumerable: true, configurable: true, writable: true,
    });
  }
}

/**
 * extract all of the meta tags needed for ogs
 *
 * @param {string} body - the body of the fetch request
 * @param {object} options - options for ogs
 * @return {object} object with ogs results
 *
 */
export default function extractMetaTags(body: string, options: OpenGraphScraperOptions) {
  let ogObject: OgObjectInternal = { success: true };
  const $ = load(body);
  const metaFields = fields;
  const mediaRoots: Record<'image' | 'video', { index: number; lastProperty?: string; invalid?: boolean }> = {
    image: { index: -1 },
    video: { index: -1 },
  };
  let lastAlbumRoot: string | undefined;
  let lastSongRoot: string | undefined;
  let lastAlbumSongRoot: string | undefined;
  let lastAudioRoot: string | undefined;
  let invalidAudioRoot = false;

  if (options.onlyGetOpenGraphInfo !== true) {
    $('span.Z3988[title]').each((index, span) => {
      const coins: COinSObject = {};
      const referent: Record<string, string | string[]> = {};
      const title = $(span).attr('title') ?? '';
      for (const part of title.split('&')) {
        if (!part.includes('=')) continue;
        const [[rawKey, value]] = new URLSearchParams(part);
        const key = rawKey.toLowerCase();
        if (!key) continue;
        const segments = key.split('.');
        if (segments.length === 1 && key !== 'rft') {
          Object.defineProperty(coins, key, {
            value, enumerable: true, configurable: true, writable: true,
          });
        } else if (segments.length === 2 && segments[0] === 'rft' && segments[1]) {
          const field = segments[1];
          const normalizedValue = field === 'genre' ? value.toLowerCase() : value;
          if (['au', 'isbn', 'issn', 'eissn', 'aucorp'].includes(field)) {
            const previous = Object.hasOwn(referent, field) ? referent[field] : undefined;
            if (Array.isArray(previous)) {
              previous.push(normalizedValue);
            } else {
              Object.defineProperty(referent, field, {
                value: [normalizedValue], enumerable: true, configurable: true, writable: true,
              });
            }
          } else {
            Object.defineProperty(referent, field, {
              value: normalizedValue, enumerable: true, configurable: true, writable: true,
            });
          }
        }
      }
      if (Object.keys(referent).length) coins.rft = referent;
      if (Object.keys(coins).length) (ogObject.coins ??= []).push(coins);
    });
  }

  // find all of the open graph info in the meta tags
  $('meta').each((index, meta) => {
    if (options.onlyGetOpenGraphInfo !== true) {
      const bePressName = meta.attribs.name;
      const bePressContent = meta.attribs.content;
      if (bePressName && bePressName.toLowerCase().startsWith('bepress_citation_') && bePressContent) {
        const key = bePressName.slice('bepress_citation_'.length).toLowerCase();
        if (key) {
          addMetadataValue(ogObject.bePress ??= {}, key, bePressContent);
        }
      }

      const eprintsName = meta.attribs.name;
      const eprintsContent = meta.attribs.content;
      if (eprintsName && eprintsName.toLowerCase().startsWith('eprints.') && eprintsContent) {
        const key = eprintsName.slice(eprintsName.lastIndexOf('.') + 1).toLowerCase();
        if (key) {
          addMetadataValue(ogObject.eprints ??= {}, key, key === 'type' ? eprintsContent.toLowerCase() : eprintsContent);
        }
      }

      const prismName = meta.attribs.name;
      const prismContent = meta.attribs.content;
      if (prismName && prismContent) {
        const [prefix, key] = prismName.split('.');
        if (prefix.toLowerCase() === 'prism' && key) {
          const normalizedKey = key.charAt(0).toLowerCase() + key.slice(1);
          addMetadataValue(ogObject.prism ??= {}, normalizedKey, prismContent);
        }
      }
    }

    if (!meta.attribs.property && !meta.attribs.name) return;
    const property = meta.attribs.property || meta.attribs.name;
    const contentAttribute = Object.prototype.hasOwnProperty.call(meta.attribs, 'content')
      ? meta.attribs.content
      : undefined;
    const valueAttribute = Object.prototype.hasOwnProperty.call(meta.attribs, 'value')
      ? meta.attribs.value
      : undefined;
    const content = contentAttribute ?? valueAttribute;
    if (content === undefined || (content === '' && !(options.openGraphValidation?.strict
      && /^(og:determiner|og:(image|video|audio)(:url)?)$/i.test(property)))) return;
    metaFields.forEach((item) => {
      if (property.toLowerCase() === item.property.toLowerCase()) {
        const normalizedProperty = property.toLowerCase();
        let validationValue = content;
        if (normalizedProperty === 'og:url' || normalizedProperty === 'twitter:url') {
          try {
            if (options.url) validationValue = new URL(content, options.url).toString();
          } catch {
            validationValue = content;
          }
        }
        if (options.openGraphValidation?.strict && !isValidOpenGraphProperty(normalizedProperty, validationValue)) {
          if (normalizedProperty === 'og:image' || normalizedProperty === 'og:image:url') {
            mediaRoots.image.invalid = true;
            mediaRoots.image.lastProperty = undefined;
          } else if (normalizedProperty === 'og:video' || normalizedProperty === 'og:video:url') {
            mediaRoots.video.invalid = true;
            mediaRoots.video.lastProperty = undefined;
          } else if (normalizedProperty === 'og:audio' || normalizedProperty === 'og:audio:url') {
            invalidAudioRoot = true;
            lastAudioRoot = undefined;
          }
          return;
        }
        const isImageRoot = item.fieldName === 'ogImageProperty' || item.fieldName === 'ogImageURL';
        const isVideoRoot = item.fieldName === 'ogVideoProperty';
        const isImageStructuredProperty = item.fieldName === 'ogImageAlt'
          || item.fieldName === 'ogImageHeight'
          || item.fieldName === 'ogImageType'
          || item.fieldName === 'ogImageWidth'
          || item.fieldName === 'ogImageSecureURL';
        const isVideoStructuredProperty = item.fieldName === 'ogVideoAlt'
          || item.fieldName === 'ogVideoHeight'
          || item.fieldName === 'ogVideoType'
          || item.fieldName === 'ogVideoWidth'
          || item.fieldName === 'ogVideoSecureURL';

        if (normalizedProperty === 'og:audio' || normalizedProperty === 'og:audio:url') {
          const startsAfterInvalidRoot = invalidAudioRoot;
          invalidAudioRoot = false;
          const audio = ogObject.ogAudio ??= [];
          if (startsAfterInvalidRoot || audio.at(-1)?.url !== content || lastAudioRoot === normalizedProperty) {
            audio.push({ url: content });
          }
          lastAudioRoot = normalizedProperty;
          if (normalizedProperty === 'og:audio:url') ogObject.ogAudioURL ??= content;
        } else if (normalizedProperty === 'og:audio:secure_url' || normalizedProperty === 'og:audio:type') {
          if (invalidAudioRoot) return;
          const audio = ogObject.ogAudio?.at(-1);
          if (normalizedProperty === 'og:audio:secure_url') {
            if (audio) audio.secureUrl = content;
            ogObject.ogAudioSecureURL ??= content;
          } else {
            if (audio) audio.type = content;
            ogObject.ogAudioType ??= content;
          }
        } else if (normalizedProperty === 'music:album' || normalizedProperty === 'music:album:url') {
          const albums = ogObject.musicAlbum ??= [];
          const current = albums.at(-1);
          if (current?.url !== content || lastAlbumRoot === normalizedProperty) {
            albums.push({ url: content });
            lastAlbumSongRoot = undefined;
          }
          lastAlbumRoot = normalizedProperty;
        } else if (normalizedProperty === 'music:song' || normalizedProperty === 'music:song:url'
          || normalizedProperty === 'music:album:song' || normalizedProperty === 'music:album:song:url') {
          const nested = normalizedProperty.startsWith('music:album:');
          const album = ogObject.musicAlbum?.at(-1);
          if (!nested || album) {
            const songs = nested && album ? (album.songs ??= []) : (ogObject.musicSong ??= []);
            const lastRoot = nested ? lastAlbumSongRoot : lastSongRoot;
            if (!songs.length || songs.at(-1)?.url !== content || lastRoot === normalizedProperty) {
              songs.push({ url: content });
            }
            if (nested) lastAlbumSongRoot = normalizedProperty;
            else lastSongRoot = normalizedProperty;
          }
        } else if (normalizedProperty.startsWith('music:album:song:')) {
          const song = ogObject.musicAlbum?.at(-1)?.songs?.at(-1);
          if (song) {
            if (normalizedProperty === 'music:album:song:disc') song.disc = content;
            else if (normalizedProperty === 'music:album:song:track') song.track = content;
            else if (normalizedProperty === 'music:album:song:musician') (song.musician ??= []).push(content);
          }
        } else if (normalizedProperty.startsWith('music:song:')) {
          const song = ogObject.musicSong?.at(-1);
          if (song) {
            if (normalizedProperty === 'music:song:disc') song.disc = content;
            else if (normalizedProperty === 'music:song:track') song.track = content;
            else if (normalizedProperty === 'music:song:musician') (song.musician ??= []).push(content);
          }
        } else if (normalizedProperty.startsWith('music:album:')) {
          const album = ogObject.musicAlbum?.at(-1);
          if (album) {
            if (normalizedProperty === 'music:album:disc') album.disc = content;
            else if (normalizedProperty === 'music:album:track') album.track = content;
            else if (normalizedProperty === 'music:album:release_date') album.releaseDate = content;
            else if (normalizedProperty === 'music:album:musician') (album.musician ??= []).push(content);
          }
        } else if (isImageRoot || isVideoRoot) {
          const root = mediaRoots[isImageRoot ? 'image' : 'video'];
          root.invalid = false;
          const fieldName = isImageRoot ? 'ogImageProperty' : 'ogVideoProperty';
          const values = ogObject[fieldName] ?? [];
          const isAlias = root.lastProperty !== undefined
            && root.lastProperty !== normalizedProperty
            && values[root.index] === content;
          if (!isAlias) {
            root.index += 1;
            values[root.index] = content;
          }
          root.lastProperty = normalizedProperty;
          ogObject[fieldName] = values;
        } else if (isImageStructuredProperty || isVideoStructuredProperty) {
          const root = mediaRoots[isImageStructuredProperty ? 'image' : 'video'];
          if (root.invalid) return;
          const fieldName = item.fieldName as OgMediaStructuredField;
          const values = ogObject[fieldName] ?? [];
          if (root.index >= 0) {
            values[root.index] = content;
            ogObject[fieldName] = values;
          } else if (fieldName === 'ogImageSecureURL') {
            values.push(content);
            ogObject[fieldName] = values;
          }
        } else if (item.fieldName === 'ogVideoActorRole' || item.fieldName === 'ogVideoActorId') {
          const actor = ogObject.ogVideoActorDetails?.at(-1);
          if (actor) {
            if (item.fieldName === 'ogVideoActorRole') actor.role ??= content;
            else actor.id ??= content;
          }
          ogObject[item.fieldName] ??= content;
        } else if (
          item.fieldName === 'articleAuthor'
          || item.fieldName === 'articleTag'
          || item.fieldName === 'bookAuthor'
          || item.fieldName === 'bookTag'
          || item.fieldName === 'musicMusician'
          || item.fieldName === 'ogLocaleAlternate'
          || item.fieldName === 'citationAuthor'
          || item.fieldName === 'dctermsContributor'
          || item.fieldName === 'dctermsCreator'
          || item.fieldName === 'ogVideoActor'
          || item.fieldName === 'ogVideoDirector'
          || item.fieldName === 'ogVideoTag'
          || item.fieldName === 'ogVideoWriter'
          || item.fieldName === 'twitterImageAlt'
          || item.fieldName === 'twitterImageHeight'
          || item.fieldName === 'twitterImageProperty'
          || item.fieldName === 'twitterImageSrc'
          || item.fieldName === 'twitterImageWidth'
          || item.fieldName === 'twitterPlayerHeight'
          || item.fieldName === 'twitterPlayerProperty'
          || item.fieldName === 'twitterPlayerStream'
          || item.fieldName === 'twitterPlayerWidth'
        ) {
          if (!ogObject[item.fieldName]) {
            ogObject[item.fieldName] = [content];
          } else {
            ogObject[item.fieldName]?.push(content);
          }
          if (item.fieldName === 'ogVideoActor') {
            (ogObject.ogVideoActorDetails ??= []).push({ url: content });
          }
         } else if ((content.trim() !== '' || (normalizedProperty === 'og:determiner' && content === ''))
           && !Object.prototype.hasOwnProperty.call(ogObject, item.fieldName)) {
          Object.assign(ogObject, { [item.fieldName]: content });
        }
      }
    });

    if (options.customMetaTags && content !== '') {
      options.customMetaTags.forEach((item) => {
        ogObject.customMetaTags ??= {};
        if (property.toLowerCase() === item.property.toLowerCase()) {
          if (!item.multiple) {
            ogObject.customMetaTags[item.fieldName] = content;
          } else if (!ogObject.customMetaTags[item.fieldName]) {
            ogObject.customMetaTags[item.fieldName] = [content];
          } else if (Array.isArray(ogObject.customMetaTags[item.fieldName])) {
            ogObject.customMetaTags[item.fieldName] = ogObject.customMetaTags[item.fieldName].concat(content);
          }
        }
      });
      if (ogObject.customMetaTags && Object.keys(ogObject.customMetaTags).length === 0) delete ogObject.customMetaTags;
    }
  });

  // formats the multiple media values
  ogObject = mediaSetup(ogObject);

  if (ogObject.ogLogo) {
    if (options.url) {
      try {
        const normalizedLogo = new URL(ogObject.ogLogo, options.url).toString();
        if (/^https?:\/\//i.test(normalizedLogo)) ogObject.ogLogo = normalizedLogo;
        else Reflect.deleteProperty(ogObject, 'ogLogo');
      } catch {
        if (!/^https?:\/\//i.test(ogObject.ogLogo)) {
          Reflect.deleteProperty(ogObject, 'ogLogo');
        }
      }
    }
  }

  const normalizePageUrl = (value: string | undefined): string | undefined => {
    if (!value) return undefined;
    try {
      const resolved = new URL(value, options.url).toString();
      return /^https?:\/\//i.test(resolved) ? resolved : undefined;
    } catch {
      return /^https?:\/\//i.test(value) ? value : options.url ? undefined : value;
    }
  };

  if (ogObject.ogUrl) {
    const normalizedUrl = normalizePageUrl(ogObject.ogUrl);
    if (normalizedUrl) ogObject.ogUrl = normalizedUrl;
    else Reflect.deleteProperty(ogObject, 'ogUrl');
  }
  if (ogObject.twitterUrl) {
    const normalizedUrl = normalizePageUrl(ogObject.twitterUrl);
    if (normalizedUrl) ogObject.twitterUrl = normalizedUrl;
    else Reflect.deleteProperty(ogObject, 'twitterUrl');
  }

  // if onlyGetOpenGraphInfo isn't set, run the open graph fallbacks
  if (!options.onlyGetOpenGraphInfo || Array.isArray(options.onlyGetOpenGraphInfo)) {
    ogObject = fallback(ogObject, options, $, body);

    $('script').each((index, script) => {
      if (script.attribs.type && script.attribs.type === 'application/ld+json') {
        ogObject.jsonLD ??= [];
        let scriptText = $(script).text().trim();
        if (scriptText) {
          scriptText = scriptText.replace(/(\r\n|\n|\r)/gm, ''); // remove newlines
          scriptText = unescapeScriptText(scriptText);
          try {
            const parsedJson: unknown = JSON.parse(scriptText);
            if (parsedJson !== null && typeof parsedJson === 'object') {
              ogObject.jsonLD.push(parsedJson);
            }
          } catch (error: unknown) {
            if (options.jsonLDOptions?.logOnJSONParseError) {
              console.error('Error parsing JSON-LD script tag:', error);
            }
            if (options.jsonLDOptions?.throwOnJSONParseError) {
              throw error;
            }
          }
        }
      }
    });
  }

  return ogObject;
}
