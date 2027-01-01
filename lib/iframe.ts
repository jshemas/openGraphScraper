import { load } from 'cheerio';

import { fetchPublicUrlJson } from './request';

import type { OgObjectInternal, OpenGraphScraperOptions } from './types';

const OEMBED_LINK_TYPES = new Set([
  'application/json+oembed',
  'text/xml+oembed',
]);

const escapeAttribute = (value: string): string => value
  .replace(/&/g, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

const getProviderEndpoint = (pageUrl: string): string | undefined => {
  let url: URL;
  try {
    url = new URL(pageUrl);
  } catch {
    return undefined;
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  const encodedUrl = encodeURIComponent(pageUrl);
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
    return `https://www.youtube.com/oembed?url=${encodedUrl}&format=json`;
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    return `https://vimeo.com/api/oembed.json?url=${encodedUrl}&format=json`;
  }
  if (host === 'dailymotion.com') {
    return `https://www.dailymotion.com/services/oembed?url=${encodedUrl}&format=json`;
  }
  if (host === 'soundcloud.com') {
    return `https://soundcloud.com/oembed?url=${encodedUrl}&format=json`;
  }
  if (host === 'twitch.tv' || host === 'www.twitch.tv') {
    return `https://www.twitch.tv/oembed?url=${encodedUrl}`;
  }
  return undefined;
};

const resolveOembedUrl = (body: string, pageUrl: string): string | undefined => {
  const $ = load(body);
  for (const link of $('link[href][type]').toArray()) {
    const type = $(link).attr('type')?.toLowerCase().split(';')[0].trim();
    const href = $(link).attr('href');
    if (!type || !href || !OEMBED_LINK_TYPES.has(type)) continue;
    try {
      const endpoint = new URL(href, pageUrl);
      if (endpoint.protocol === 'http:' || endpoint.protocol === 'https:') {
        endpoint.searchParams.set('url', pageUrl);
        endpoint.searchParams.set('format', 'json');
        return endpoint.toString();
      }
    } catch {
      continue;
    }
  }
  return undefined;
};

const getTwitterPlayerIframe = (
  ogObject: OgObjectInternal,
): string | undefined => {
  const player = ogObject.twitterPlayer?.[0];
  if (!player?.url) return undefined;
  let source: URL;
  try {
    source = new URL(player.url);
  } catch {
    return undefined;
  }
  if (source.protocol !== 'http:' && source.protocol !== 'https:') return undefined;
  const width = player.width ? ` width="${escapeAttribute(String(player.width))}"` : '';
  const height = player.height ? ` height="${escapeAttribute(String(player.height))}"` : '';
  return `<iframe src="${escapeAttribute(player.url)}" frameborder="0" scrolling="no"${width}${height}></iframe>`;
};

export async function addIframe(
  body: string,
  ogObject: OgObjectInternal,
  options: OpenGraphScraperOptions,
): Promise<OgObjectInternal> {
  if (options.onlyGetOpenGraphInfo === true) return ogObject;
  const twitterIframe = getTwitterPlayerIframe(ogObject);
  if (twitterIframe) {
    ogObject.iframe = twitterIframe;
  }

  if (!options.url || options.html) return ogObject;

  const oembedUrl = resolveOembedUrl(body, options.url) ?? getProviderEndpoint(options.url);
  if (!oembedUrl) return ogObject;

  const parsed = await fetchPublicUrlJson(oembedUrl, options, 1024 * 1024);
  if (parsed && typeof parsed === 'object' && 'html' in parsed
    && typeof parsed.html === 'string' && parsed.html.trim()) {
    ogObject.iframe = parsed.html.trim();
  }

  return ogObject;
}
