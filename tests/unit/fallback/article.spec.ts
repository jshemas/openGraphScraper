import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { load } from 'cheerio';
import { getArticleFallback } from '../../../lib/fallback/article';

const substantialText = 'This is a sufficiently detailed article paragraph with enough text for article fallback detection to identify the main body.';

describe('getArticleFallback', function () {
  it('returns an empty result without a substantial article region', function () {
    const $ = load('<article><h1>Short</h1><p>Too short.</p></article>');

    assert.deepStrictEqual(getArticleFallback($), {});
  });

  it('supports article region selectors', function () {
    const selectors = [
      'article',
      '[role="main"]',
      'main',
      '.post-content',
      '.article-content',
      '.entry-content',
    ];

    for (const selector of selectors) {
      const tag = selector.startsWith('.') ? 'div' : selector.startsWith('[') ? 'div' : selector;
      const $region = load(
        `<${tag}${selector.startsWith('.') ? ` class="${selector.slice(1)}"` : ''}
          ${selector === '[role="main"]' ? ' role="main"' : ''}><h1>Article title</h1><p>${substantialText}</p></${tag}>`,
      );

      assert.strictEqual(getArticleFallback($region).title, 'Article title');
    }
  });

  it('extracts and normalizes article fields', function () {
    const $ = load(`
      <html lang="en-US">
        <head>
          <meta name="author" content="  Ada   Lovelace  ">
          <meta property="OG:SITE_NAME" content="  Example   Publisher  ">
          <meta itemprop="inLanguage" content=" de ">
        </head>
        <body>
          <article>
            <h1>  A   Readable Title  </h1>
            <p class="byline">  Grace   Hopper  </p>
            <p>Short</p>
            <p>  ${substantialText}  </p>
          </article>
        </body>
      </html>
    `);

    assert.deepStrictEqual(getArticleFallback($), {
      author: 'Grace Hopper',
      description: substantialText,
      lang: 'de',
      publisher: 'Example Publisher',
      title: 'A Readable Title',
    });
  });

  it('falls back from itemprop and meta author candidates', function () {
    const metaAuthor = load(`
      <article>
        <meta name="author" content="  Meta Author  ">
        <p>${substantialText}</p>
      </article>
    `);
    assert.strictEqual(getArticleFallback(metaAuthor).author, 'Meta Author');

    const itempropAuthor = load(`
      <article>
        <span itemprop="author"><span itemprop="name">  Itemprop Author  </span></span>
        <p>${substantialText}</p>
      </article>
    `);
    assert.strictEqual(getArticleFallback(itempropAuthor).author, 'Itemprop Author');
  });

  it('uses the first paragraph with at least 40 characters', function () {
    const $ = load(`
      <article>
        <p>Too short</p>
        <p>  This paragraph is sufficiently long to be selected as the article description.  </p>
        <p>${substantialText}</p>
      </article>
    `);

    assert.strictEqual(
      getArticleFallback($).description,
      'This paragraph is sufficiently long to be selected as the article description.',
    );
  });

  it('prefers og:site_name over og:article:publisher and handles missing content attributes', function () {
    const $ = load(`
      <article>
        <meta property="og:site_name">
        <meta name="og:article:publisher" content="  Article Publisher  ">
        <p>${substantialText}</p>
      </article>
    `);

    assert.strictEqual(getArticleFallback($).publisher, 'Article Publisher');
  });

  it('falls back to html lang and ignores empty locale values', function () {
    const $ = load(`
      <html lang="  en-US  ">
        <head><meta itemprop="inLanguage" content="   "></head>
        <body><article><p>${substantialText}</p></article></body>
      </html>
    `);

    assert.strictEqual(getArticleFallback($).lang, 'en-US');
  });

  it('omits title and optional fields when no values are present', function () {
    const $ = load(`<article><h1>   </h1><p>${substantialText}</p></article>`);

    assert.deepStrictEqual(getArticleFallback($), {
      author: undefined,
      description: substantialText,
      lang: undefined,
      publisher: undefined,
      title: undefined,
    });
  });
});
