import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { load } from 'cheerio';
import fallbackDefault, { fallback } from '../../../lib/fallback';
import ogs from '../../../index';
import extractMetaTags from '../../../lib/extract';

describe('fallback', function () {
  it('exposes the fallback function as the default export', function () {
    assert.strictEqual(fallbackDefault, fallback);
  });

  it('mutates and returns the supplied object after applying all fallback stages', function () {
    const ogObject = { ogTitle: 'Existing title' };
    const $ = load(`
      <meta name="description" content="Fallback description">
      <script type="application/ld+json">
        {"@graph":[{"publisher":{"name":"Fallback Publisher"}}]}
      </script>
      <link rel="canonical" href="/canonical">
      <link type="application/rss+xml" href="/rss.xml">
      <body><img src="/image.jpg"></body>
    `);

    const result = fallback(ogObject, { url: 'https://example.com/page' }, $, '');

    assert.strictEqual(result, ogObject);
    assert.strictEqual(result.ogTitle, 'Existing title');
    assert.strictEqual(result.ogDescription, 'Fallback description');
    assert.strictEqual(result.publisher, 'Fallback Publisher');
    assert.strictEqual(result.ogUrl, 'https://example.com/canonical');
    assert.strictEqual(result.feed, 'https://example.com/rss.xml');
    assert.deepStrictEqual(result.ogImage, [{
      url: 'https://example.com/image.jpg',
      type: 'jpg',
    }]);
  });

  it('ignores malformed and non-object JSON-LD while continuing other fallbacks', function () {
    const $ = load(`
      <script type="application/ld+json">{not valid JSON}</script>
      <script type="application/ld+json">"not an object"</script>
      <title>Fallback title</title>
      <meta name="description" content="Fallback description">
    `);

    const result = fallback({}, { url: 'invalid-url' }, $, '');

    assert.strictEqual(result.ogTitle, 'Fallback title');
    assert.strictEqual(result.ogDescription, 'Fallback description');
  });

  it('uses citation metadata for canonical title, author, date, and publisher fallbacks', function () {
    const $ = load(`
      <title>Document fallback title</title>
      <meta name="citation_title" content="Citation Article">
      <meta name="citation_author" content="Ada Lovelace">
      <meta name="citation_author" content="Grace Hopper">
      <meta name="citation_publication_date" content="2024-03-15">
      <meta name="citation_publisher" content="Citation Press">
    `);

    const result = fallback({}, { url: 'https://example.com/article' }, $, '');

    assert.strictEqual(result.ogTitle, 'Citation Article');
    assert.strictEqual(result.author, 'Ada Lovelace');
    assert.strictEqual(result.ogDate, '2024-03-15');
    assert.strictEqual(result.publisher, 'Citation Press');
  });

  it('uses Dublin Core title and author metadata for content fallbacks', function () {
    const $ = load(`
      <meta name="dcterms.title" content="  Dublin Core Title  ">
      <meta name="dcterms.creator" content="  Ada   Lovelace  ">
    `);

    const result = fallback({}, { url: 'https://example.com/article' }, $, '');

    assert.strictEqual(result.ogTitle, 'Dublin Core Title');
    assert.strictEqual(result.author, 'Ada Lovelace');
  });

  it('uses all supported Amazon title selectors', function () {
    const cases = [
      ['<span id="btAsinTitle">BT-ASIN Title</span>', 'BT-ASIN Title'],
      ['<h1 class="a-size-large">Large Heading Title</h1>', 'Large Heading Title'],
      ['<span id="item_name">Item Name Title</span>', 'Item Name Title'],
    ] as const;

    for (const [html, expected] of cases) {
      const result = fallback({}, { url: 'https://www.amazon.com/dp/B000000001' }, load(html), '');
      assert.strictEqual(result.ogTitle, expected);
    }
  });

  it('normalizes Twitter creator whitespace and strips the Spotify description prefix', function () {
    const twitter = fallback(
      { twitterCreator: '  @ada   Lovelace  ' },
      {},
      load('<html><body></body></html>'),
      '',
    );
    assert.strictEqual(twitter.author, '@ada Lovelace');

    const spotify = fallback(
      { ogDescription: 'Listen on Spotify:  A  track  description  ' },
      { url: 'https://open.spotify.com/track/example' },
      load('<html><body></body></html>'),
      '',
    );
    assert.strictEqual(spotify.ogDescription, 'A  track  description');
  });

  describe('publisher', function () {
    it('uses JSON-LD publisher name before Open Graph metadata', function () {
      const $ = load(`
        <meta property="og:site_name" content="Open Graph Publisher">
        <script type="application/ld+json">
          {"@type":"NewsArticle","publisher":{"@type":"Organization","name":"  JSON-LD Publisher  "}}
        </script>
      `);

      assert.strictEqual(
        fallback({}, { url: 'https://example.com/article' }, $, '').publisher,
        'JSON-LD Publisher',
      );
    });

    it('supports application-name, app-title, app_name, and publisher meta tags', function () {
      const applicationName = load('<meta name="application-name" content="App Publisher">');
      const appTitle = load('<meta name="app-title" content="App Title Publisher">');
      const appName = load('<meta property="og_app_name" content="App Name Publisher">');
      const publisher = load('<meta name="publisher" content="Meta Publisher">');

      assert.strictEqual(
        fallback({}, {}, applicationName, '').publisher,
        'App Publisher',
      );
      assert.strictEqual(
        fallback({}, {}, appTitle, '').publisher,
        'App Title Publisher',
      );
      assert.strictEqual(
        fallback({}, {}, appName, '').publisher,
        'App Name Publisher',
      );
      assert.strictEqual(
        fallback({}, {}, publisher, '').publisher,
        'Meta Publisher',
      );
    });

    it('falls back to branding and the title suffix', function () {
      const logo = load('<a class="navbar-brand">Brand Publisher</a><title>Article - Ignored</title>');
      const title = load('<title>Article - Daily News - Main Edition</title>');

      assert.strictEqual(
        fallback({}, {}, logo, '').publisher,
        'Brand Publisher',
      );
      assert.strictEqual(
        fallback({}, {}, title, '').publisher,
        'Main Edition',
      );
    });

    it('excludes embedded styles and scripts from logo text', function () {
      const $ = load('<a class="logo"><svg><title>Site Name</title><style>.a{fill:red}</style></svg><script>init()</script></a>');
      assert.strictEqual(fallback({}, {}, $, '').publisher, 'Site Name');
    });

    it('does not derive publisher fallbacks when fallbacks are disabled', function () {
      const $ = load(`
        <meta name="publisher" content="Meta Publisher">
        <title>Article - Daily News</title>
      `);

      assert.strictEqual(
        fallback({}, { onlyGetOpenGraphInfo: true }, $, '').publisher,
        undefined,
      );
      assert.strictEqual(
        fallback({}, { onlyGetOpenGraphInfo: ['publisher'] }, $, '').publisher,
        undefined,
      );
    });
  });

  describe('readability', function () {
    const articleHtml = `
      <html lang="en">
        <head>
          <title>Readable Article Title</title>
          <meta name="author" content="Ada Lovelace">
          <meta property="og:site_name" content="Example Publisher">
        </head>
        <body>
          <article>
            <h1>Readable Article Title</h1>
            <p class="byline">Ada Lovelace</p>
            <p>
              This is a sufficiently detailed article paragraph with enough text for article fallback detection
              to identify as the main body. It includes multiple sentences and useful context.
            </p>
            <p>
              Additional article content continues here with a second substantial paragraph that should
              help recognize this as a readable article instead of a navigation or listing page.
            </p>
            <p>
              A final paragraph provides still more content, explaining the subject in detail and ensuring
              that the document has a clear article-like text density.
            </p>
          </article>
        </body>
      </html>
    `;

    it('uses article metadata when enabled and other fallbacks are absent', function () {
      const $ = load(articleHtml);
      const result = fallback({}, { readability: true }, $, articleHtml);

      assert.strictEqual(result.ogTitle, 'Readable Article Title');
      assert.strictEqual(result.author, 'Ada Lovelace');
      assert.strictEqual(result.ogLocale, 'en');
      assert.strictEqual(result.ogSiteName, 'Example Publisher');
      assert.ok(result.ogDescription);
    });

    it('preserves existing metadata ahead of article fallbacks', function () {
      const $ = load(`
        ${articleHtml}
        <meta property="og:title" content="Open Graph Title">
        <meta property="og:description" content="Open Graph Description">
      `);
      const result = fallback({
        ogTitle: 'Open Graph Title',
        ogDescription: 'Open Graph Description',
        author: 'Existing Author',
      }, { readability: true }, $, articleHtml);

      assert.strictEqual(result.ogTitle, 'Open Graph Title');
      assert.strictEqual(result.ogDescription, 'Open Graph Description');
      assert.strictEqual(result.author, 'Existing Author');
    });

    it('prefers inLanguage over html lang in article fallbacks', function () {
      const $ = load(articleHtml.replace('<html lang="en">', '<html lang="en-US"><meta itemprop="inLanguage" content=" de ">'));
      const result = fallback({}, { readability: true }, $, articleHtml);

      assert.strictEqual(result.ogLocale, 'de');
    });

    it('does not run article fallbacks when all fallbacks or readability are disabled', function () {
      const $ = load(articleHtml);
      const disabled = fallback({}, { readability: false }, $, articleHtml);
      const onlyMetadata = fallback({}, { readability: true, onlyGetOpenGraphInfo: true }, $, articleHtml);

      assert.strictEqual(disabled.ogTitle, 'Readable Article Title');
      assert.strictEqual(onlyMetadata.ogDescription, undefined);
      assert.strictEqual(onlyMetadata.author, undefined);
    });
  });

  describe('ogType', function () {
    it('defaults to website without Open Graph metadata', function () {
      const result = extractMetaTags('<html><body></body></html>', {});
      assert.strictEqual(result.ogType, 'website');
    });

    it('preserves explicit article, vertical, and custom types', function () {
      for (const type of ['article', 'video.movie', 'music.song', 'custom:object']) {
        const result = extractMetaTags(`<meta property="og:type" content="${type}">`, {});
        assert.strictEqual(result.ogType, type);
      }
    });

    it('does not default when an empty or valueless type tag is present', function () {
      for (const tag of ['<meta property="OG:TYPE" content="">', '<meta name="og:type">']) {
        const result = extractMetaTags(tag, {});
        assert.strictEqual(result.ogType, undefined);
      }
    });

    it('defaults to website for supplied HTML', async function () {
      const { result } = await ogs({ html: '<html><body><h1>Example</h1></body></html>' });
      assert.strictEqual(result.ogType, 'website');
    });
  });

  describe('onlyGetOpenGraphInfo', function () {
    it('disables all fallback fields when set to true', function () {
      const $ = load(`
        <html lang="en">
          <head>
            <title>Fallback title</title>
            <meta name="description" content="Fallback description">
            <link rel="canonical" href="https://example.com/canonical">
          </head>
          <body>
            <img src="https://example.com/image.png">
            <audio src="https://example.com/audio.mp3"></audio>
          </body>
        </html>
      `);

      const ogObject = fallback({}, { onlyGetOpenGraphInfo: true }, $, '');

      assert.deepStrictEqual((ogObject), {});
    });

    it('disables only the selected fallback fields when passed an array', function () {
      const $ = load(`
        <html lang="en">
          <head>
            <title>Fallback title</title>
            <meta name="description" content="Fallback description">
          </head>
          <body>
            <img src="https://example.com/image.png">
          </body>
        </html>
      `);

      const ogObject = fallback({}, { onlyGetOpenGraphInfo: ['title', 'description'] }, $, '');

      assert.strictEqual((ogObject.ogTitle), undefined);
      assert.strictEqual((ogObject.ogDescription), undefined);
      assert.strictEqual((ogObject.ogLocale), 'en');
      assert.strictEqual((ogObject.ogType), 'website');
      assert.deepStrictEqual((ogObject.ogImage), [{
        url: 'https://example.com/image.png',
        type: 'png',
      }]);
    });
  });

  describe('ogTitle', function () {
    it('when there is a og title already found', function () {
      const data = { ogTitle: 'bar' };
      const $ = load('<html><body><title>foo</title></body></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogTitle), 'bar');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogTitle',
        ].sort(),
      );;
    });

    it('prefers Twitter title only when there is no Open Graph title', function () {
      const ogResult = fallback(
        { ogTitle: 'Open Graph', twitterTitle: 'Twitter' },
        {},
        load('<title>Document</title>'),
        '',
      );
      assert.strictEqual(ogResult.ogTitle, 'Open Graph');

      const twitterResult = fallback(
        { twitterTitle: 'Twitter' },
        {},
        load('<title>Document</title>'),
        '',
      );
      assert.strictEqual(twitterResult.ogTitle, 'Twitter');
    });

    it('prefers the document title over JSON-LD and CSS titles', function () {
      const $ = load(`
        <title>Document</title>
        <script type="application/ld+json">{"headline":"JSON-LD"}</script>
        <div class="post-title">Post</div>
      `);
      const result = fallback({}, {}, $, '');
      assert.strictEqual(result.ogTitle, 'Document');
    });

    it('prefers JSON-LD headline over CSS titles', function () {
      const $ = load(`
        <script type="application/ld+json">{"@graph":[{"headline":"JSON-LD"}]}</script>
        <div class="post-title">Post</div>
      `);
      const result = fallback({}, {}, $, '');
      assert.strictEqual(result.ogTitle, 'JSON-LD');
    });

    it('ignores whitespace-only Open Graph and Twitter titles', function () {
      const result = fallback(
        { ogTitle: '   ', twitterTitle: '\n\t ' },
        {},
        load('<title>Document</title>'),
        '',
      );
      assert.strictEqual(result.ogTitle, 'Document');
    });

    it('does not let the X profile fallback override a document title', function () {
      const result = fallback(
        {},
        { url: 'https://x.com/ada' },
        load('<title>Document</title>'),
        '',
      );
      assert.strictEqual(result.ogTitle, 'Document');
    });

    it('when there is a title tag', function () {
      const data = {};
      const $ = load('<html><body><title>foo</title></body></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogTitle), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogTitle',
        ].sort(),
      );;
    });

    it('when there are multiple title tags', function () {
      const data = {};
      const $ = load('<html><head><title>foo</title></head><body><svg><title>bar</title></svg><svg><title>baz</title></svg></body></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogTitle), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogTitle',
        ].sort(),
      );;
    });

    it('when there is a meta title tag', function () {
      const $ = load('<html><head><meta name="title" content="foo"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogTitle), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogTitle',
        ].sort(),
      );;
    });

    it('when there is a .post-title div tag', function () {
      const $ = load('<html><body><div class="post-title">foo</div></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogTitle), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogTitle',
        ].sort(),
      );;
    });

    it('when there is a .entry-title div tag', function () {
      const $ = load('<html><body><div class="entry-title">foo</div></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogTitle), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogTitle',
        ].sort(),
      );;
    });

    it('when there is a .title h1 a tag', function () {
      const $ = load('<html><body><h1 class="title"><a>foo</a></h1></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogTitle), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogTitle',
        ].sort(),
      );;
    });

    it('when there is a .title h1 tag', function () {
      const $ = load('<html><body><h1 class="title">foo</h1></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogTitle), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogTitle',
        ].sort(),
      );;
    });

    it('when there is no title', function () {
      const $ = load('<html><body></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject), { ogType: 'website' });
    });

    it('when there is a title tag but it is empty', function () {
      const data = {};
      const $ = load('<html><body><title></title></body></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject), { ogType: 'website' });
    });

    it('when there is a meta title tag but the content is empty', function () {
      const $ = load('<html><head><meta name="title" content=""></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject), { ogType: 'website' });
    });

    it('when there is a meta title tag but the content is missing', function () {
      const $ = load('<html><head><meta name="title"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject), { ogType: 'website' });
    });
  });

  describe('author', function () {
    it('uses author and brand names from JSON-LD before other fallbacks', function () {
      const authorResult = extractMetaTags(`
        <script type="application/ld+json">{
          "@graph": [{
            "@type": "Article",
            "author": {"@type": "Person", "name": "Ada Lovelace"}
          }]
        }</script>
      `, {});
      assert.strictEqual(authorResult.author, 'Ada Lovelace');

      const brandResult = extractMetaTags(`
        <script type="application/ld+json">{
          "@type": "Organization",
          "brand": {"name": "Example Press"}
        }</script>
      `, {});
      assert.strictEqual(brandResult.author, 'Example Press');

      const stringAuthorResult = extractMetaTags(`
        <script type="application/ld+json">[
          {"@type":"Person","name":"Nested Handle","author":{"@type":"Person","name":"@handle"}},
          {"@type":"VideoObject","author":"Channel Name"}
        ]</script>
      `, {});
      assert.strictEqual(stringAuthorResult.author, 'Channel Name');
    });

    it('promotes article and Twitter author metadata to author', function () {
      const articleResult = extractMetaTags(
        '<meta property="article:author" content="Ada Lovelace">',
        {},
      );
      assert.strictEqual(articleResult.author, 'Ada Lovelace');

      const twitterResult = extractMetaTags(
        '<meta name="twitter:creator" content="@ada">',
        {},
      );
      assert.strictEqual(twitterResult.author, '@ada');
    });

    it('supports rel author and strict author class fallbacks', function () {
      const relResult = extractMetaTags(
        '<a rel="author" href="/authors/ada"> Ada Lovelace </a>',
        {},
      );
      assert.strictEqual(relResult.author, 'Ada Lovelace');

      const classResult = extractMetaTags(
        '<div class="author-card">Grace Hopper</div>',
        {},
      );
      assert.strictEqual(classResult.author, 'Grace Hopper');

      const rejectedResult = extractMetaTags(
        '<div class="author-card">2024</div>',
        {},
      );
      assert.strictEqual(rejectedResult.author, undefined);
    });

    it('uses the first non-empty user-info text before nested author markup', function () {
      const result = extractMetaTags(`
        <div class="USER-INFO">  </div>
        <div class="video-user-info"> Channel <span>Name</span> </div>
        <div itemprop="author"><meta itemprop="name" content="Another author"></div>
      `, {});
      assert.strictEqual(result.author, 'Channel Name');
    });

    it('uses nested author name content or text when user-info is unavailable', function () {
      for (const name of [
        '<meta itemprop="name" content="Channel Name">',
        '<span itemprop="name"> Channel Name </span>',
        '<span itemprop="name" content=" ">Channel Name</span>',
      ]) {
        const result = extractMetaTags(`<div itemprop="author">${name}</div>`, {});
        assert.strictEqual(result.author, 'Channel Name');
      }
      assert.strictEqual(extractMetaTags('<div class="user-info"> </div>', {}).author, undefined);
    });

    it('skips user-info blocks that are sign in widgets', function () {
      const widget = '<div class="user-info"><a href="/login">登录</a>|<a href="/reg">注册</a></div>';
      assert.strictEqual(extractMetaTags(widget, {}).author, undefined);
      assert.strictEqual(extractMetaTags(`${widget}<div class="user-info">Channel Name</div>`, {}).author, 'Channel Name');
    });

    it('preserves metadata and respects disabled fallbacks for supplied HTML', async function () {
      const html = '<meta name="author" content="Metadata author"><div class="user-info">Channel Name</div>';
      assert.strictEqual((await ogs({ html })).result.author, 'Metadata author');
      const fallbackHtml = '<div class="user-info">Channel Name</div>';
      assert.strictEqual((await ogs({ html: fallbackHtml })).result.author, 'Channel Name');
      assert.strictEqual((await ogs({ html: fallbackHtml, onlyGetOpenGraphInfo: true })).result.author, undefined);
      assert.strictEqual((await ogs({ html: fallbackHtml, onlyGetOpenGraphInfo: ['author'] })).result.author, undefined);
    });
  });

  describe('ogDescription', function () {
    it('when there is a og description already found', function () {
      const data = { ogDescription: 'bar' };
      const $ = load('<html><head><meta name="description" content="foo"></head></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogDescription), 'bar');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogDescription',
        ].sort(),
      );;
    });

    it('uses twitter description when no Open Graph description exists', function () {
      const $ = load('<html><head><meta name="description" content="Meta description"></head></html>');
      const ogObject = fallback({
        twitterDescription: 'Twitter description',
      }, {}, $, '');
      assert.strictEqual(ogObject.ogDescription, 'Twitter description');
    });

    it('prefers Open Graph description over twitter, meta, and JSON-LD descriptions', function () {
      const $ = load(`
        <head>
          <meta name="twitter:description" content="Twitter description">
          <meta name="description" content="Meta description">
          <script type="application/ld+json">
            {"description":"JSON-LD description","articleBody":"JSON-LD article body"}
          </script>
        </head>
      `);
      const ogObject = fallback({
        ogDescription: 'Open Graph description',
        twitterDescription: 'Twitter description',
      }, {}, $, '');
      assert.strictEqual(ogObject.ogDescription, 'Open Graph description');
    });

    it('uses articleBody before description JSON-LD', function () {
      const $ = load(`
        <script type="application/ld+json">
          {"@graph":[
            {"description":"JSON-LD description"},
            {"articleBody":"  JSON-LD article body  "}
          ]}
        </script>
      `);
      const ogObject = fallback({}, {}, $, '');
      assert.strictEqual(ogObject.ogDescription, 'JSON-LD article body');
    });

    it('uses nested description JSON-LD', function () {
      const $ = load(`
        <script type="application/ld+json">
          {"mainEntity":{"description":"  Nested   JSON-LD description  "}}
        </script>
      `);
      const ogObject = fallback({}, {}, $, '');
      assert.strictEqual(ogObject.ogDescription, 'Nested   JSON-LD description');
    });

    it('ignores empty description candidates', function () {
      const $ = load(`
        <meta name="twitter:description" content="  ">
        <meta name="description" content="   ">
        <meta itemprop="description" content=" ">
        <script type="application/ld+json">{"description":"   "}</script>
      `);
      const ogObject = fallback({}, {}, $, '');
      assert.strictEqual(ogObject.ogDescription, undefined);
    });

    it('when there is a description meta tag using name', function () {
      const $ = load('<html><head><meta name="description" content="foo"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogDescription), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogDescription',
        ].sort(),
      );;
    });

    it('when there is a description meta tag using itemprop', function () {
      const $ = load('<html><head><meta itemprop="description" content="foo"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogDescription), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogDescription',
        ].sort(),
      );;
    });

    it('when there is a #description tag', function () {
      const $ = load('<html><body><div id="description">foo</div></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogDescription), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogDescription',
        ].sort(),
      );;
    });

    it('when there is no description', function () {
      const $ = load('<html><body></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject), { ogType: 'website' });
    });
  });
});
