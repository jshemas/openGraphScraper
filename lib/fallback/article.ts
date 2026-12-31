import type { CheerioAPI } from 'cheerio';

import { normalizeLocale } from './shared';

/** Article fields discovered from visible page content and metadata. */
export interface ArticleFallback {
  author?: string;
  description?: string;
  lang?: string;
  publisher?: string;
  title?: string;
}

/**
 * Extracts fallback article fields from a document with a substantial article region.
 *
 * @param $ - Loaded Cheerio document.
 * @returns The article fields found in the document.
 */
export const getArticleFallback = ($: CheerioAPI): ArticleFallback => {
  const candidates = ['article', '[role="main"]', 'main', '.post-content', '.article-content', '.entry-content'];
  const articleSelector = candidates.find((selector) => {
    const text = $(selector).text().replace(/\s+/g, ' ').trim();
    return text.length >= 100;
  });
  if (!articleSelector) return {};

  const description = $(articleSelector).find('p')
    .toArray()
    .map((element) => $(element).text().replace(/\s+/g, ' ').trim())
    .find((text) => text.length >= 40);

  const author = [
    $(articleSelector).find('.author, .byline, [rel="author"], [itemprop="author"] [itemprop="name"]').first().text(),
    $('meta[name="author"]').attr('content'),
    $('[itemprop="author"] [itemprop="name"]').attr('content'),
  ]
    .map((value) => value?.replace(/\s+/g, ' ').trim())
    .find((value) => value);

  const title = $(articleSelector).find('h1').first().text().replace(/\s+/g, ' ').trim();
  const publisher = [
    ...$('meta').toArray()
      .filter((meta) => {
        const key = meta.attribs.property || meta.attribs.name;
        return typeof key === 'string' && key.toLowerCase() === 'og:site_name';
      })
      .map((meta) => typeof meta.attribs.content === 'string'
        ? meta.attribs.content.replace(/\s+/g, ' ').trim()
        : '')
      .filter((value): value is string => Boolean(value)),
    ...$('meta').toArray()
      .filter((meta) => {
        const key = meta.attribs.property || meta.attribs.name;
        return typeof key === 'string' && key.toLowerCase() === 'og:article:publisher';
      })
      .map((meta) => typeof meta.attribs.content === 'string'
        ? meta.attribs.content.replace(/\s+/g, ' ').trim()
        : '')
      .filter((value): value is string => Boolean(value)),
  ][0];
  const inLanguage = normalizeLocale($('meta[itemprop="inLanguage"]').attr('content'));
  const htmlLang = normalizeLocale($('html').attr('lang'));
  const lang = inLanguage ?? htmlLang;

  return {
    author,
    description,
    lang,
    publisher,
    title: title ? title : undefined,
  };
};
