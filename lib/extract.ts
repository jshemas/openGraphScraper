import { load } from 'cheerio';

import fallback from './fallback';
import fields from './fields';
import mediaSetup from './media';
import { unescapeScriptText } from './utils';

import type { OgObjectInternal, OpenGraphScraperOptions } from './types';

type OgMediaStructuredField = 'ogImageAlt' | 'ogImageHeight' | 'ogImageType' | 'ogImageWidth'
  | 'ogImageSecureURL' | 'ogVideoHeight' | 'ogVideoType' | 'ogVideoWidth' | 'ogVideoSecureURL';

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
  const mediaRoots: Record<'image' | 'video', { index: number; lastProperty?: string }> = {
    image: { index: -1 },
    video: { index: -1 },
  };

  // find all of the open graph info in the meta tags
  $('meta').each((index, meta) => {
    if (!meta.attribs.property && !meta.attribs.name) return;
    const property = meta.attribs.property || meta.attribs.name;
    const contentAttribute = Object.prototype.hasOwnProperty.call(meta.attribs, 'content')
      ? meta.attribs.content
      : undefined;
    const valueAttribute = Object.prototype.hasOwnProperty.call(meta.attribs, 'value')
      ? meta.attribs.value
      : undefined;
    const content = contentAttribute ?? valueAttribute;
    if (content === undefined || content === '') return;
    metaFields.forEach((item) => {
      if (property.toLowerCase() === item.property.toLowerCase()) {
        const isImageRoot = item.fieldName === 'ogImageProperty' || item.fieldName === 'ogImageURL';
        const isVideoRoot = item.fieldName === 'ogVideoProperty';
        const isImageStructuredProperty = item.fieldName === 'ogImageAlt'
          || item.fieldName === 'ogImageHeight'
          || item.fieldName === 'ogImageType'
          || item.fieldName === 'ogImageWidth'
          || item.fieldName === 'ogImageSecureURL';
        const isVideoStructuredProperty = item.fieldName === 'ogVideoHeight'
          || item.fieldName === 'ogVideoType'
          || item.fieldName === 'ogVideoWidth'
          || item.fieldName === 'ogVideoSecureURL';

        if (isImageRoot || isVideoRoot) {
          const root = mediaRoots[isImageRoot ? 'image' : 'video'];
          const fieldName = isImageRoot ? 'ogImageProperty' : 'ogVideoProperty';
          const values = ogObject[fieldName] ?? [];
          const normalizedProperty = property.toLowerCase();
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
          const fieldName = item.fieldName as OgMediaStructuredField;
          const values = ogObject[fieldName] ?? [];
          if (root.index >= 0) {
            values[root.index] = content;
            ogObject[fieldName] = values;
          } else if (fieldName === 'ogImageSecureURL' || fieldName === 'ogVideoSecureURL') {
            values.push(content);
            ogObject[fieldName] = values;
          } else if (isVideoStructuredProperty) {
            values[0] = content;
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
          || item.fieldName === 'musicAlbum'
          || item.fieldName === 'musicMusician'
          || item.fieldName === 'musicSongDisc'
          || item.fieldName === 'musicSongProperty'
          || item.fieldName === 'musicSongTrack'
          || item.fieldName === 'musicSongUrl'
          || item.fieldName === 'ogLocaleAlternate'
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
        } else if (!Object.prototype.hasOwnProperty.call(ogObject, item.fieldName)) {
          Object.assign(ogObject, { [item.fieldName]: content });
        }
      }
    });

    if (options.customMetaTags) {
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
