import type { Element } from 'domhandler';
import type { ImageObject, OgObjectInternal } from '../types';
import type { FallbackContext } from './context';

import {
  defaultUrlValidatorSettings,
  findImageTypeFromUrl,
  isImageTypeValid,
  isUrlValid,
} from '../utils';
import { normalizeMediaUrl } from './shared';
import { getInstagramFirstImage, getTikTokUser, getTikTokVideo, INSTAGRAM_POST_PATH } from './platforms';
import { getImageElementSource, getJsonLdImageUrls, isInvisibleImage } from './images';
import { getJsonLdValue } from './jsonld';

/**
 * Applies platform-specific and document-derived image fallbacks.
 *
 * @param ogObject - Metadata object to update.
 * @param context - Page data, platform flags, and fallback settings.
 */
export const applyImageFallbacks = (
  ogObject: OgObjectInternal,
  context: FallbackContext,
): void => {
  const { options, $, body, shouldFallback, isAmazon, isInstagram, isTikTok, isX, jsonLdObjects } = context;

  // Get all of images if there is no og:image info
  if (isInstagram && shouldFallback('image') && options.url) {
    if (INSTAGRAM_POST_PATH.test(new URL(options.url).pathname)) {
      const imageUrl = normalizeMediaUrl(getInstagramFirstImage(body, $), options.url);
      if (imageUrl) {
        const type = findImageTypeFromUrl(imageUrl);
        ogObject.ogImage = [{
          url: imageUrl,
          ...(isImageTypeValid(type) ? { type } : {}),
        }];
      }
    }
  } else if (isTikTok && shouldFallback('image')) {
    const video = getTikTokVideo($);
    const user = getTikTokUser($);
    const candidates = [
      typeof video?.video?.originCover === 'string' ? video.video.originCover : undefined,
      typeof video?.video?.cover === 'string' ? video.video.cover : undefined,
      typeof user?.avatarLarger === 'string' ? user.avatarLarger : undefined,
    ];
    const imageUrl = candidates
      .map((candidate) => normalizeMediaUrl(candidate, options.url))
      .find((candidate) => candidate && /^https?:\/\//i.test(candidate));
    if (!ogObject.ogImage && imageUrl) {
      const type = findImageTypeFromUrl(imageUrl);
      ogObject.ogImage = [{ url: imageUrl, ...(isImageTypeValid(type) ? { type } : {}) }];
    } else if (!ogObject.ogImage) {
      ogObject.ogImage = [];
      $('video[poster]').each((index, videoElement) => {
        if ((ogObject.ogImage?.length ?? 0) >= 10) return;
        const poster = normalizeMediaUrl($(videoElement).attr('poster'), options.url);
        if (!poster) return;
        if (ogObject.ogImage?.some((image) => image.url === poster)) return;
        const type = findImageTypeFromUrl(poster);
        ogObject.ogImage?.push({
          url: poster,
          ...(isImageTypeValid(type) ? { type } : {}),
        });
      });
      if (ogObject.ogImage.length === 0) delete ogObject.ogImage;
    }
  } else if (isAmazon && !ogObject.ogImage && shouldFallback('image')) {
    const amazonImageSelectors = [
      '#landingImage',
      '#imgBlkFront',
      '#imgTagWrapperId img',
      '.a-dynamic-image',
    ];
    let amazonImageUrl: string | undefined;
    for (const selector of amazonImageSelectors) {
      const imageElement = $(selector).first();
      if (!imageElement.length) continue;
      amazonImageUrl = normalizeMediaUrl(
        imageElement.attr('data-old-hires')?.trim()
          ?? imageElement.attr('src')?.trim(),
        options.url,
      );
      if (amazonImageUrl) break;
    }
    if (amazonImageUrl
      && isUrlValid(amazonImageUrl, options.urlValidatorSettings ?? defaultUrlValidatorSettings)) {
      const type = findImageTypeFromUrl(amazonImageUrl);
      ogObject.ogImage = [{
        url: amazonImageUrl,
        ...(isImageTypeValid(type) ? { type } : {}),
      }];
    }
  } else if (isX && shouldFallback('image')) {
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
   }
   if (!ogObject.ogImage && shouldFallback('image')) {
    ogObject.ogImage = [];

    const itempropMetaImage = normalizeMediaUrl(
      $('meta[itemprop="image" i]').first().attr('content')?.trim(),
      options.url,
    );
    if (itempropMetaImage
      && isUrlValid(itempropMetaImage, options.urlValidatorSettings ?? defaultUrlValidatorSettings)) {
      const type = findImageTypeFromUrl(itempropMetaImage);
      ogObject.ogImage.push({
        url: itempropMetaImage,
        ...(isImageTypeValid(type) ? { type } : {}),
      });
    }
    const itempropImageElement = $('img[itemprop="image" i]').first();
    if (itempropImageElement.length) {
      const itempropElement = itempropImageElement.get(0);
      if (itempropElement) {
        const itempropImage = normalizeMediaUrl(
          getImageElementSource($, itempropElement),
          options.url,
        );
        if (itempropImage
          && isUrlValid(itempropImage, options.urlValidatorSettings ?? defaultUrlValidatorSettings)
          && !ogObject.ogImage.some((image) => image.url === itempropImage)) {
          const type = findImageTypeFromUrl(itempropImage);
          ogObject.ogImage.push({
            url: itempropImage,
            ...(isImageTypeValid(type) ? { type } : {}),
          });
        }
      }
    }

    getJsonLdImageUrls(jsonLdObjects, options.url).forEach((imageUrl) => {
      if (ogObject.ogImage?.some((image) => image.url === imageUrl)) return;
      const type = findImageTypeFromUrl(imageUrl);
      ogObject.ogImage?.push({
        url: imageUrl,
        ...(isImageTypeValid(type) ? { type } : {}),
      });
    });

    // use .each(), Cheerio's .map() is quadratic in the number of matched elements
    $('video[poster]').each((index, videoElement) => {
      if ((ogObject.ogImage?.length ?? 0) >= 10) return;
      const poster = normalizeMediaUrl($(videoElement).attr('poster'), options.url);
      if (!poster) return;
      if (ogObject.ogImage?.some((image) => image.url === poster)) return;
      const type = findImageTypeFromUrl(poster);
      ogObject.ogImage?.push({
        url: poster,
        ...(isImageTypeValid(type) ? { type } : {}),
      });
    });

    const orderedImages: Element[] = [];
    $('article img, [role="main"] img, main img, #content img').each((index, imageElement) => {
      orderedImages.push(imageElement);
    });
    const authorImage = $('img[alt*="author" i]').first();
    const authorElement = authorImage.get(0);
    if (authorElement) orderedImages.push(authorElement);
    $('img').each((index, imageElement) => {
      orderedImages.push(imageElement);
    });

    const seenImageUrls = new Set(ogObject.ogImage.map((image) => image.url));
    orderedImages.forEach((imageElement) => {
      if (ogObject.ogImage && ogObject.ogImage.length >= 10) return;
      if (isInvisibleImage($, imageElement)) return;
      const source = getImageElementSource($, imageElement)?.trim();
      if (!source) return;
      const normalizedSource = normalizeMediaUrl(source, options.url);
      if (!normalizedSource || seenImageUrls.has(normalizedSource)) return;
      if (/^data:image\/(?:gif|png|jpe?g|webp);base64,/i.test(normalizedSource)
        || /(?:^|[/_-])(?:beacon|pixel|placeholder|spacer)(?:[.?/_-]|$)/i.test(normalizedSource)) return;

      const type = findImageTypeFromUrl(source);
      if (
        !isUrlValid(normalizedSource, (options.urlValidatorSettings ?? defaultUrlValidatorSettings))
        || !isImageTypeValid(type)
      ) {
        return;
      }
      const $image = $(imageElement);
      const width = Number($image.attr('width'));
      const height = Number($image.attr('height'));
      if ((width === 1 || height === 1) && width > 0 && height > 0) return;
      const fallbackImage: ImageObject = {
        url: normalizedSource,
        type,
      };
      if (width) fallbackImage.width = width;
      if (height) fallbackImage.height = height;
      ogObject.ogImage?.push(fallbackImage);
      seenImageUrls.add(normalizedSource);
      if (ogObject.ogImage && ogObject.ogImage.length >= 10) return;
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
};
