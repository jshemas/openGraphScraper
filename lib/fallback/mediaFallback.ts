import type { AudioObject, OgObjectInternal, VideoObject } from '../types';
import type { FallbackContext } from './context';

import { normalizeMediaUrl, positiveDimension } from './shared';
import { getJsonLdAudioUrls, getJsonLdVideoUrls } from './jsonld';
import { isPlayerIframe } from './links';

/**
 * Applies fallback audio and video metadata from JSON-LD and document elements.
 *
 * @param ogObject - Metadata object to update.
 * @param context - Page data and fallback settings.
 */
export const applyMediaFallbacks = (
  ogObject: OgObjectInternal,
  context: FallbackContext,
): void => {
  const { options, $, shouldFallback, jsonLdObjects } = context;

  // audio fallback
  if (!ogObject.ogAudio && !ogObject.ogAudioURL && !ogObject.ogAudioSecureURL && shouldFallback('audioUrl')) {
    const audios: AudioObject[] = [];
    const audioExtension = /\.(?:aac|aiff|alac|flac|m4a|mp3|mpga|oga|ogg|opus|wav|weba|wma)(?:$|[?#])/i;
    /** Adds a normalized audio URL once, including its secure URL when applicable. */
    const addAudio = (value: string | undefined, type?: string): void => {
      if (audios.length >= 10) return;
      const url = normalizeMediaUrl(value?.trim(), options.url);
      if (!url || /^(?:javascript|data|ftp):/i.test(url) || audios.some((item) => item.url === url)) return;
      audios.push({
        url,
        ...(url.startsWith('https://') ? { secureUrl: url } : {}),
        ...(type ? { type } : {}),
      });
    };

    // Twitter audio cards
    ogObject.twitterPlayerStream?.forEach((source) => {
      addAudio(source, ogObject.twitterPlayerStreamContentType);
    });

    // Twitter player streams
    ogObject.twitterPlayer?.forEach((player) => {
      addAudio(player.stream, ogObject.twitterPlayerStreamContentType);
    });

    // JSON-LD AudioObject and podcast audio
    getJsonLdAudioUrls(jsonLdObjects).forEach((source) => {
      addAudio(source);
    });

    // DOM audio and source elements
    $('audio').each((index, audioElement) => {
      const elementType = $(audioElement).attr('type');
      const elementSrc = $(audioElement).attr('src');
      if (elementSrc) {
        const url = normalizeMediaUrl(elementSrc, options.url);
        if (url && (audioExtension.test(url) || /^audio\//i.test(elementType ?? ''))) {
          addAudio(url, elementType);
        }
      }
      $(audioElement).find('source').each((sourceIndex, sourceElement) => {
        const source = $(sourceElement).attr('src');
        const sourceType = $(sourceElement).attr('type');
        if (source) {
          const url = normalizeMediaUrl(source, options.url);
          if (url && (audioExtension.test(url) || /^audio\//i.test(sourceType ?? ''))) {
            addAudio(url, sourceType);
          }
        }
      });
    });

    // Standalone links to audio files
    $('a[href]').each((index, anchorElement) => {
      const href = $(anchorElement).attr('href');
      if (href && audioExtension.test(href)) addAudio(href);
    });

    if (audios.length) {
      ogObject.ogAudio = audios.slice(0, 10);
      const first = audios[0];
      if (first.url.startsWith('https://')) {
        ogObject.ogAudioSecureURL = first.secureUrl;
      } else {
        ogObject.ogAudioURL = first.url;
      }
      if (first.type) ogObject.ogAudioType = first.type;
    }
  }

  // video fallback
  if (!ogObject.ogVideo && shouldFallback('videoUrl')) {
    const videos: VideoObject[] = [];

    // JSON-LD VideoObject fallback
    getJsonLdVideoUrls(jsonLdObjects).forEach((source) => {
      const url = normalizeMediaUrl(source, options.url);
      if (!url || !/^https?:\/\//i.test(url) || videos.some((item) => item.url === url)) return;
      videos.push({
        url,
        ...(url.startsWith('https://') ? { secureUrl: url } : {}),
      });
    });

    // DOM video element fallback
    $('video').each((index, videoElement) => {
      const width = positiveDimension($(videoElement).attr('width'));
      const height = positiveDimension($(videoElement).attr('height'));
      const type = $(videoElement).attr('type');
      const videoElementValue = $(videoElement).attr('src');
      if (videoElementValue) {
        const url = normalizeMediaUrl(videoElementValue, options.url);
        if (url && /^https?:\/\//i.test(url) && !videos.some((item) => item.url === url)) {
          videos.push({
            url,
            ...(url.startsWith('https://') ? { secureUrl: url } : {}),
            ...(width ? { width } : {}),
            ...(height ? { height } : {}),
            ...(type ? { type } : {}),
          });
        }
      }
      $(videoElement).find('source').each((sourceIndex, sourceElement) => {
        const source = $(sourceElement).attr('src');
        const url = normalizeMediaUrl(source, options.url);
        if (!url || !/^https?:\/\//i.test(url) || videos.some((item) => item.url === url)) return;
        const sourceType = $(sourceElement).attr('type');
        videos.push({
          url,
          ...(url.startsWith('https://') ? { secureUrl: url } : {}),
          ...(width ? { width } : {}),
          ...(height ? { height } : {}),
          ...(sourceType ? { type: sourceType } : type ? { type } : {}),
        });
      });
    });

    // DOM iframe element fallback
    $('iframe[src]').each((index, iframeElement) => {
      const width = positiveDimension($(iframeElement).attr('width'));
      const height = positiveDimension($(iframeElement).attr('height'));
      if (width === 1 && height === 1) return;
      const url = normalizeMediaUrl($(iframeElement).attr('src'), options.url);
      if (!url || videos.some((item) => item.url === url)) return;
      if (!/^https?:\/\//i.test(url)) return;
      if (!isPlayerIframe(url)) return;
      videos.push({
        url,
        ...(url.startsWith('https://') ? { secureUrl: url } : {}),
        ...(width ? { width } : {}),
        ...(height ? { height } : {}),
        type: 'text/html',
      });
    });

    // Assign videos to ogObject if any were found
    if (videos.length) {
      ogObject.ogVideo = videos.slice(0, 10);
      if (!ogObject.twitterPlayer) {
        const players = $('iframe[src]').toArray().slice(0, 10).map((iframeElement) => {
          const url = normalizeMediaUrl($(iframeElement).attr('src'), options.url);
          const width = positiveDimension($(iframeElement).attr('width'));
          const height = positiveDimension($(iframeElement).attr('height'));
          if (!url || (width === 1 && height === 1) || !/^https?:\/\//i.test(url)) return undefined;
          if (!isPlayerIframe(url)) return undefined;
          return {
            url,
            ...(width ? { width } : {}),
            ...(height ? { height } : {}),
          };
        }).filter((player): player is { url: string; width?: number; height?: number } => Boolean(player));
        if (players.length) ogObject.twitterPlayer = players;
      }
    }
  }
};
