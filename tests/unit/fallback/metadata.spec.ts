import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { load } from 'cheerio';
import { fallback } from '../../../lib/fallback';
import extractMetaTags from '../../../lib/extract';

describe('fallback', function () {
  describe('feed', function () {
    it('prefers RSS, then JSON Feed, then Atom discovery links', function () {
      const $ = load(`
        <link type="application/atom+xml" href="/atom.xml">
        <link type="application/feed+json" href="/feed.json">
        <link type="application/rss+xml" href="/rss.xml">
      `);

      assert.strictEqual(
        fallback({}, { url: 'https://example.com/articles/post' }, $, '').feed,
        'https://example.com/rss.xml',
      );
    });

    it('supports MIME parameters, alternate rel values, and a base URL', function () {
      const $ = load(`
        <base href="/feeds/">
        <link type="application/rss+xml" href="/rss.xml">
        <link rel="alternate" type="application/rss+xml; charset=utf-8" href="updates.xml">
      `);

      assert.strictEqual(
        fallback({}, { url: 'https://example.com/articles/post' }, $, '').feed,
        'https://example.com/feeds/updates.xml',
      );
    });

    it('extracts absolute JSON Feed links and ignores invalid protocols', function () {
      const $ = load(`
        <link type="application/feed+json" href="javascript:alert(1)">
        <link type="application/feed+json" href="https://cdn.example.com/feed.json">
      `);

      assert.strictEqual(
        fallback({}, { url: 'https://example.com/' }, $, '').feed,
        'https://cdn.example.com/feed.json',
      );
    });

    it('does not derive feed fallbacks when fallbacks are disabled', function () {
      const $ = load('<link type="application/rss+xml" href="/rss.xml">');

      assert.strictEqual(
        fallback({}, { onlyGetOpenGraphInfo: true }, $, '').feed,
        undefined,
      );
      assert.strictEqual(
        fallback({}, { onlyGetOpenGraphInfo: ['feed'] }, $, '').feed,
        undefined,
      );
    });
  });

  describe('ogLocale', function () {
    it('when there is a og locale already found', function () {
      const data = { ogLocale: 'bar' };
      const $ = load('<html lang="foo"></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogLocale), 'bar');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogLocale',
        ].sort(),
      );;
    });

    it('when there is a html tag with lang', function () {
      const $ = load('<html lang="foo"></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogLocale), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogLocale',
        ].sort(),
      );;
    });

    it('when there is a meta inLanguage tag', function () {
      const $ = load('<html><head><meta itemprop="inLanguage" content=" foo "></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogLocale), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogLocale',
        ].sort(),
      );;
    });

    it('prefers meta inLanguage over html lang', function () {
      const $ = load('<html lang="html-lang"><head><meta itemprop="inLanguage" content=" meta-lang "></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.strictEqual(ogObject.ogLocale, 'meta-lang');
    });

    it('ignores empty meta inLanguage and falls back to html lang', function () {
      const $ = load('<html lang=" html-lang "><head><meta itemprop="inLanguage" content=" "></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.strictEqual(ogObject.ogLocale, 'html-lang');
    });

    it('finds meta inLanguage outside the head', function () {
      const $ = load('<html lang="html-lang"><body><meta itemprop="inLanguage" content="meta-lang"></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.strictEqual(ogObject.ogLocale, 'meta-lang');
    });

    it('when there is no ogLocale', function () {
      const $ = load('<html><body></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject), { ogType: 'website' });
    });
  });

  describe('ogUrl', function () {
    it('when there is a og url already found', function () {
      const data = { ogUrl: 'bar' };
      const $ = load('<html><head><link rel="canonical" href="foo"></head></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogUrl), 'bar');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogUrl',
        ].sort(),
      );;
    });

    it('when there is a link tag', function () {
      const $ = load('<html><head><link rel="canonical" href="foo"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogUrl), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogUrl',
        ].sort(),
      );;
    });

    it('when there is a alt link tag', function () {
      const $ = load('<html><head><link rel="alternate" hreflang="x-default" href="foo"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogUrl), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogUrl',
        ].sort(),
      );;
    });

    it('uses twitter:url before canonical and resolves relative URLs', function () {
      const $ = load(`
        <html><head>
          <meta name="twitter:url" content="/twitter">
          <link rel="canonical" href="/canonical">
        </head></html>
      `);
      const ogObject = fallback({ twitterUrl: '/twitter' }, { url: 'https://example.com/articles/1' }, $, '');
      assert.strictEqual(ogObject.ogUrl, 'https://example.com/twitter');
    });

    it('supports rel token lists and x-default case-insensitively', function () {
      const $ = load(`
        <html><head>
          <link rel="alternate stylesheet" hreflang="X-DEFAULT" href="../default">
        </head></html>
      `);
      const ogObject = fallback({}, { url: 'https://example.com/news/1' }, $, '');
      assert.strictEqual(ogObject.ogUrl, 'https://example.com/default');
    });

    it('falls back to the requested URL', function () {
      const $ = load('<html><body></body></html>');
      const ogObject = fallback({}, { url: 'https://example.com/articles/1' }, $, '');
      assert.strictEqual(ogObject.ogUrl, 'https://example.com/articles/1');
    });

    it('when there is no ogUrl', function () {
      const $ = load('<html><body></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject), { ogType: 'website' });
    });
  });

  describe('logo fallbacks', function () {
    it('normalizes an existing logo and removes it when fallback data is disabled', function () {
      const $ = load('<meta itemprop="logo" content="/logo.png">');
      const normalized = fallback(
        { ogLogo: '/existing.png' },
        { url: 'https://example.com/articles/1' },
        $,
        '',
      );
      assert.strictEqual(normalized.ogLogo, 'https://example.com/existing.png');

      const excluded = fallback({}, {
        url: 'https://example.com/articles/1',
        onlyGetOpenGraphInfo: ['logo'],
      }, $, '');
      assert.strictEqual(excluded.ogLogo, undefined);
    });

    it('supports itemprop, nested image, and square JSON-LD logos', function () {
      const metaLogo = fallback({}, { url: 'https://example.com/' }, load(`
        <meta itemprop="logo" content="/meta-logo.png">
      `), '');
      assert.strictEqual(metaLogo.ogLogo, 'https://example.com/meta-logo.png');

      const nestedLogo = fallback({}, { url: 'https://example.com/' }, load(`
        <div itemprop="logo"><img src="/nested-logo.png"></div>
      `), '');
      assert.strictEqual(nestedLogo.ogLogo, 'https://example.com/nested-logo.png');

      const jsonLdLogo = fallback({}, { url: 'https://example.com/' }, load(`
        <script type="application/ld+json">{
          "@type": "Organization",
          "logo": {"url": "/jsonld-logo.png", "width": 180, "height": 180}
        }</script>
      `), '');
      assert.strictEqual(jsonLdLogo.ogLogo, 'https://example.com/jsonld-logo.png');
    });
  });

  describe('URL validation', function () {
    it('removes unsafe existing page and Twitter URLs', function () {
      const $ = load('<html><body></body></html>');
      const result = fallback({
        ogUrl: 'javascript:alert(1)',
        twitterUrl: 'javascript:alert(2)',
      }, { url: 'https://example.com/articles/1' }, $, '');

      assert.strictEqual(result.ogUrl, 'https://example.com/articles/1');
      assert.strictEqual(result.twitterUrl, undefined);
    });
  });

  describe('article fallbacks', function () {
    it('fills missing article fields from a substantial article region', function () {
      const $ = load(`
        <html lang="en-US">
          <head>
            <meta name="author" content="Ada Lovelace">
            <meta property="og:site_name" content="Example Journal">
          </head>
          <body>
            <article>
              <h1>Article title</h1>
              <p>This article paragraph contains enough text to be selected as the readable
                fallback description for the test.</p>
              <p>${'Additional article content '.repeat(8)}</p>
            </article>
          </body>
        </html>
      `);
      const result = fallback({}, { readability: true }, $, '');

      assert.strictEqual(result.ogTitle, 'Article title');
      assert.strictEqual(result.author, 'Ada Lovelace');
      assert.match(result.ogDescription ?? '', /This article paragraph contains enough text/);
      assert.strictEqual(result.ogLocale, 'en-US');
      assert.strictEqual(result.ogSiteName, 'Example Journal');
      assert.strictEqual(result.publisher, 'Example Journal');
    });
  });

  describe('ogDate', function () {
    it('uses X status and profile page timestamps', function () {
      const status = fallback({}, {
        url: 'https://x.com/ada/status/123',
      }, load(`
        <a href="/ada/status/123"><time datetime="2024-02-03T04:05:06Z"></time></a>
      `), '');
      assert.strictEqual(status.ogDate, '2024-02-03T04:05:06Z');

      const profile = fallback({}, {
        url: 'https://twitter.com/ada',
      }, load(`
        <a href="/ada/status/100"><time datetime="2024-01-01T00:00:00Z"></time></a>
        <a href="/ada/status/200"><time datetime="2024-03-01T00:00:00Z"></time></a>
      `), '');
      assert.strictEqual(profile.ogDate, '2024-03-01T00:00:00Z');
    });

    it('falls back to citation and Dublin Core date metadata', function () {
      const citation = fallback({}, {}, load(`
        <meta name="citation_publication_date" content="2024-04-05">
      `), '');
      assert.strictEqual(citation.ogDate, '2024-04-05');

      const dublinCore = fallback({}, {}, load(`
        <meta name="DCTERMS.issued" content="2024-06-07">
      `), '');
      assert.strictEqual(dublinCore.ogDate, '2024-06-07');
    });

    it('falls back to JSON-LD dates in published, modified, and created order', function () {
      const $ = load(`
        <script type="application/ld+json">{
          "@graph": [{
            "@type": "Article",
            "dateCreated": "2024-01-01",
            "datePublished": "2024-02-02",
            "dateModified": "2024-03-03"
          }]
        }</script>
      `);
      const result = fallback({}, {}, $, '');

      assert.strictEqual(result.ogDate, '2024-02-02');
    });

    it('falls back to published and modified metadata and visible date containers', function () {
      const published = fallback({}, {}, load(`
        <meta property="article:published_time" content="2024-05-06T12:30:00Z">
      `), '');
      assert.strictEqual(published.ogDate, '2024-05-06T12:30:00Z');

      const itemprop = fallback({}, {}, load(`
        <meta itemprop="datePublished" title="2024-07-08">
      `), '');
      assert.strictEqual(itemprop.ogDate, '2024-07-08');

      const visible = fallback({}, {}, load(`
        <div class="post-date">August 9, 2024</div>
      `), '');
      assert.strictEqual(visible.ogDate, 'August 9, 2024');
    });

    it('ignores long text blocks and counts when looking for visible dates', function () {
      const $ = load(`
        <div class="realtime">${'Breaking news from 2020. '.repeat(5)}</div>
        <div class="time">已有2000人参与</div>
        <div class="date">2020年7月9日</div>
      `);
      assert.strictEqual(fallback({}, {}, $, '').ogDate, '2020年7月9日');
    });

    it('prefers uploadDate over generic date itemprops but not existing date sources', function () {
      const html = `
        <meta itemprop="expirationDate" content="2030-01-01">
        <meta itemprop="UploadDate" content="2020-01-01">
      `;
      assert.strictEqual(extractMetaTags(html, {}).ogDate, '2020-01-01');
      assert.strictEqual(extractMetaTags(`<meta itemprop="datePublished" content="2019-01-01">${html}`, {}).ogDate, '2019-01-01');
      assert.strictEqual(extractMetaTags(`<meta property="og:date" content="2018-01-01">${html}`, {}).ogDate, '2018-01-01');
      assert.strictEqual(extractMetaTags(html, { onlyGetOpenGraphInfo: ['date'] }).ogDate, undefined);
    });

    it('when there is a og date already found', function () {
      const data = { ogDate: 'bar' };
      const $ = load('<html><head><meta name="date" content="foo"></head></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogDate), 'bar');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogDate',
        ].sort(),
      );;
    });

    it('when there is a meta date tag', function () {
      const $ = load('<html><head><meta name="date" content="foo"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogDate), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogDate',
        ].sort(),
      );;
    });

    it('when there is a meta datemodified tag', function () {
      const $ = load('<html><head><meta itemprop="datemodified" content="foo"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogDate), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogDate',
        ].sort(),
      );;
    });

    it('when there is a meta datepublished tag', function () {
      const $ = load('<html><head><meta itemprop="datepublished" content="foo"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogDate), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogDate',
        ].sort(),
      );;
    });

    it('when there is a meta date tag using itemprop', function () {
      const $ = load('<html><head><meta itemprop="date" content="foo"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogDate), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogDate',
        ].sort(),
      );;
    });

    it('when there is a time date tag using itemprop', function () {
      const $ = load('<html><body><time itemprop="date" datetime="foo"></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogDate), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogDate',
        ].sort(),
      );;
    });

    it('when there is a time date tag using datetime', function () {
      const $ = load('<html><body><time datetime="foo"></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogDate), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogDate',
        ].sort(),
      );;
    });

    it('when there is no ogDate', function () {
      const $ = load('<html><body></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject), { ogType: 'website' });
    });
  });
});
