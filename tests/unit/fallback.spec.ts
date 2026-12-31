import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { load } from 'cheerio';

import ogs from '../../index';
import extractMetaTags from '../../lib/extract';
import { fallback } from '../../lib/fallback';

describe('fallback', function () {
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

  describe('Amazon', function () {
    it('uses Amazon product title, author, publisher, locale, and primary image fallbacks', function () {
      const $ = load(`
        <html>
          <body>
            <span id="productTitle">Amazon Product Title</span>
            <span id="bylineInfo">Ada Lovelace</span>
            <div id="imgTagWrapperId">
              <img src="https://images.example.com/thumbnail.jpg"
                   data-old-hires="https://images.example.com/product.jpg">
            </div>
          </body>
        </html>
      `);

      const result = fallback({}, { url: 'https://www.amazon.de/dp/B000000001' }, $, '');

      assert.strictEqual(result.ogTitle, 'Amazon Product Title');
      assert.strictEqual(result.author, 'Ada Lovelace');
      assert.strictEqual(result.publisher, 'Amazon');
      assert.strictEqual(result.ogLocale, 'de');
      assert.deepStrictEqual(result.ogImage, [{
        url: 'https://images.example.com/product.jpg',
        type: 'jpg',
      }]);
    });

    it('recognizes Amazon short domains and respects fallback exclusions', function () {
      const $ = load(`
        <span id="productTitle">Short-link Product</span>
        <span id="brand">Example Brand</span>
      `);

      const result = fallback({}, {
        url: 'https://amzn.com/dp/B000000001',
        onlyGetOpenGraphInfo: ['title', 'author', 'publisher', 'locale', 'image'],
      }, $, '');

      assert.strictEqual(result.ogTitle, undefined);
      assert.strictEqual(result.author, undefined);
      assert.strictEqual(result.publisher, undefined);
      assert.strictEqual(result.ogLocale, undefined);
      assert.strictEqual(result.ogImage, undefined);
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

  describe('Reddit', function () {
    it('recognizes Reddit domains and short links', function () {
      const $ = load('<title>Reddit post</title>');

      assert.strictEqual(
        fallback({}, { url: 'https://www.reddit.com/r/news/comments/example' }, $, '').ogSiteName,
        'Reddit',
      );
      assert.strictEqual(
        fallback({}, { url: 'https://redd.it/example' }, $, '').ogSiteName,
        'Reddit',
      );
    });

    it('does not match lookalike domains or override explicit metadata', function () {
      const $ = load('<meta property="og:site_name" content="Custom Reddit">');

      assert.strictEqual(
        fallback({}, { url: 'https://reddit.com.example.com/r/news' }, $, '').ogSiteName,
        undefined,
      );
      assert.strictEqual(
        fallback(
          { ogSiteName: 'Custom Reddit' },
          { url: 'https://reddit.com/r/news/example' },
          $,
          '',
        ).ogSiteName,
        'Custom Reddit',
      );
    });

    it('does not apply the fallback when Open Graph fallbacks are disabled', function () {
      const $ = load('<title>Reddit post</title>');
      const result = fallback({}, {
        url: 'https://reddit.com/r/news/example',
        onlyGetOpenGraphInfo: true,
      }, $, '');

      assert.strictEqual(result.ogSiteName, undefined);
    });
  });

  describe('Spotify', function () {
    it('sets the publisher and derives author, description, and date fallbacks', function () {
      const $ = load(`
        <meta name="music:musician_description" content="Kanye West">
        <meta name="music:release_date" content="2016-06-10">
        <script type="application/ld+json">{
          "@type": "MusicRecording",
          "description": "Listen to Famous on Spotify. Kanye West · Song · 2016.",
          "datePublished": "2016-06-10",
          "byArtist": {"name": "Kanye West"}
        }</script>
      `);
      const result = fallback({}, { url: 'https://open.spotify.com/track/example' }, $, '');

      assert.strictEqual(result.ogSiteName, 'Spotify');
      assert.strictEqual(result.author, 'Kanye West');
      assert.strictEqual(result.ogDescription, 'Kanye West · Song · 2016.');
      assert.strictEqual(result.ogDate, '2016-06-10');
    });

    it('recognizes spotify.link short links', function () {
      const $ = load('<title>Spotify short link</title>');
      const result = fallback({}, { url: 'https://spotify.link/example' }, $, '');
      assert.strictEqual(result.ogSiteName, 'Spotify');
    });

    it('does not apply Spotify fallbacks when they are disabled', function () {
      const $ = load(`
        <meta name="music:musician_description" content="Kanye West">
        <meta name="music:release_date" content="2016-06-10">
      `);
      const result = fallback({}, {
        url: 'https://open.spotify.com/track/example',
        onlyGetOpenGraphInfo: ['author', 'description', 'date'],
      }, $, '');

      assert.strictEqual(result.author, undefined);
      assert.strictEqual(result.ogDescription, undefined);
      assert.strictEqual(result.ogDate, undefined);
    });
  });

  describe('SoundCloud', function () {
    it('sets the publisher and derives author and description fallbacks', function () {
      const $ = load(`
        <div class="soundTitle__username">  Forss  </div>
        <div class="soundTitle__description"> A track description </div>
      `);
      const result = fallback({}, { url: 'https://soundcloud.com/forss/flickermood' }, $, '');

      assert.strictEqual(result.ogSiteName, 'SoundCloud');
      assert.strictEqual(result.author, 'Forss');
      assert.strictEqual(result.ogDescription, 'A track description');
    });

    it('recognizes soundcloud subdomains without matching lookalike domains', function () {
      const $ = load('<title>SoundCloud track</title>');

      assert.strictEqual(
        fallback({}, { url: 'https://www.soundcloud.com/forss/flickermood' }, $, '').ogSiteName,
        'SoundCloud',
      );
      assert.strictEqual(
        fallback({}, { url: 'https://soundcloud.com.example.com/forss/flickermood' }, $, '').ogSiteName,
        undefined,
      );
    });

    it('does not apply SoundCloud fallbacks when they are disabled', function () {
      const $ = load(`
        <div class="soundTitle__username">Forss</div>
        <div class="soundTitle__description">A track description</div>
      `);
      const result = fallback({}, {
        url: 'https://soundcloud.com/forss/flickermood',
        onlyGetOpenGraphInfo: ['author', 'description'],
      }, $, '');

      assert.strictEqual(result.author, undefined);
      assert.strictEqual(result.ogDescription, undefined);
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

  describe('ogImage', function () {
    it('limits fallback images to 10', function () {
      const images = Array.from({ length: 12 }, (_, index) => (
        `<img src="https://example.com/image-${index}.png">`
      )).join('');
      const $ = load(`<html><body>${images}</body></html>`);
      const ogObject = fallback({}, {}, $, '');

      assert.strictEqual(ogObject.ogImage?.length, 10);
      assert.strictEqual(ogObject.ogImage?.[9].url, 'https://example.com/image-9.png');
    });

    it('falls back to itemprop and JSON-LD images', function () {
      const $ = load(`
        <html><head>
          <meta itemprop="image" content="/itemprop.png">
          <script type="application/ld+json">
            {"@type":"Article","image":[{"url":"https://example.com/jsonld.png"}]}
          </script>
        </head></html>
      `);
      const ogObject = fallback({}, { url: 'https://example.com/article' }, $, '');

      assert.deepStrictEqual(ogObject.ogImage, [
        { url: 'https://example.com/itemprop.png', type: 'png' },
        { url: 'https://example.com/jsonld.png', type: 'png' },
      ]);
    });

    it('supports lazy-loaded and srcset image candidates while skipping hidden placeholders', function () {
      const $ = load(`
        <img itemprop="image" data-src="/lazy.jpg" src="/placeholder.png">
        <img src="/small.png" srcset="/small.png 300w, /large.png 1200w">
        <img aria-hidden="true" src="/hidden.png">
        <img style="display:none" src="/invisible.gif">
        <img width="1" height="1" src="/pixel.gif">
      `);
      const ogObject = fallback({}, { url: 'https://example.com/page' }, $, '');

      assert.ok(ogObject.ogImage?.some((image) => image.url === 'https://example.com/lazy.jpg'));
      assert.ok(ogObject.ogImage?.some((image) => image.url === 'https://example.com/large.png'));
      assert.strictEqual(ogObject.ogImage?.some((image) => image.url === 'https://example.com/hidden.png'), false);
      assert.strictEqual(ogObject.ogImage?.some((image) => image.url === 'https://example.com/invisible.gif'), false);
      assert.strictEqual(ogObject.ogImage?.some((image) => image.url === 'https://example.com/pixel.gif'), false);
    });

    it('when there is a og image already found', function () {
      const data = { ogImage: [{ url: 'bar.png', type: 'png' }] };
      const $ = load('<html></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogImage), [{ url: 'bar.png', type: 'png' }]);
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogImage',
        ].sort(),
      );;
    });

    it('when there is a og image already found and is a array', function () {
      const data = { ogImage: [{ url: 'foo.png', type: 'png' }, { url: 'bar.png', type: 'png' }] };
      const $ = load('<html></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogImage), [{ url: 'foo.png', type: 'png' }, { url: 'bar.png', type: 'png' }]);
    });

    it('when there is a og image already found and is a array with missing/invalid types', function () {
      const data = { ogImage: [{ url: 'foo.bar' }, { url: 'bar.png' }] };
      const $ = load('<html></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogImage), [{ url: 'foo.bar' }, { url: 'bar.png', type: 'png' }]);
    });

    it('when there is a mix of valid and invalid images', function () {
      const $ = load('<html><body><image width=2 height=4 src="foo.png"><image src="bar.png"><image src="foo.bar"><image></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogImage), [{
        type: 'png', url: 'foo.png', width: 2, height: 4,
      }, {
        type: 'png', url: 'bar.png',
      }]);
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogImage',
        ].sort(),
      );;
    });

    it('when image has width/height as strings', function () {
      const $ = load('<html><body><image width="2" height="4" src="foo.png"><image></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogImage), [{
        type: 'png', url: 'foo.png', width: 2, height: 4,
      }]);
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogImage',
        ].sort(),
      );;
    });

    it('when image has invalid width/height as strings', function () {
      const $ = load('<html><body><image width="foo" height="bar" src="foo.png"><image></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogImage), [{
        type: 'png', url: 'foo.png',
      }]);
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogImage',
        ].sort(),
      );;
    });

    it('when there is no og images found and no fallback images', function () {
      const $ = load('<html></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject), { ogType: 'website' });
    });

    it('when there is a og image already found but it has no type', function () {
      const data = { ogImage: [{ url: 'bar.png' }] };
      const $ = load('<html></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogImage), [{ url: 'bar.png', type: 'png' }]);
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogImage',
        ].sort(),
      );;
    });

    it('when there is a og image already found but it has no type but that type is invalid', function () {
      const data = { ogImage: [{ url: 'bar.foo' }] };
      const $ = load('<html></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogImage), [{ url: 'bar.foo' }]);
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogImage',
        ].sort(),
      );;
    });
  });

  describe('ogAudioURL/ogAudioSecureURL', function () {
    it('when there is a og AudioURL already found', function () {
      const data = { ogAudioURL: 'bar.mp3' };
      const $ = load('<html><body><audio src="foo.png"></body></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogAudioURL), 'bar.mp3');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogAudioURL',
        ].sort(),
      );;
    });

    it('when there is a og AudioSecureURL already found', function () {
      const data = { ogAudioSecureURL: 'bar.mp3' };
      const $ = load('<html><body><audio src="foo.png"></body></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogAudioSecureURL), 'bar.mp3');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogAudioSecureURL',
        ].sort(),
      );;
    });

    it('when there is a audio tag without HTTPS', function () {
      const $ = load('<html><body><audio src="foo.mp3"></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogAudioURL), 'foo.mp3');
      assert.deepStrictEqual(ogObject.ogAudio, [{ url: 'foo.mp3' }]);
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogAudio',
          'ogAudioURL',
        ].sort(),
      );;
    });

    it('when there is a audio tag with HTTPS', function () {
      const $ = load('<html><body><audio src="https://foo.mp3" type="mp3"></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogAudioSecureURL), 'https://foo.mp3');
      assert.deepStrictEqual((ogObject.ogAudioType), 'mp3');
      assert.deepStrictEqual(ogObject.ogAudio, [{ url: 'https://foo.mp3', secureUrl: 'https://foo.mp3', type: 'mp3' }]);
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogAudio',
          'ogAudioSecureURL',
          'ogAudioType',
        ].sort(),
      );;
    });

    it('when there is a audio source tag without HTTPS', function () {
      const $ = load('<html><body><audio><source src="foo.mp3" type="mp3"></audio></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogAudioURL), 'foo.mp3');
      assert.deepStrictEqual((ogObject.ogAudioType), 'mp3');
      assert.deepStrictEqual(ogObject.ogAudio, [{ url: 'foo.mp3', type: 'mp3' }]);
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogAudio',
          'ogAudioURL',
          'ogAudioType',
        ].sort(),
      );;
    });

    it('when there is a audio source tag with HTTPS', function () {
      const $ = load('<html><body><audio><source src="https://foo.mp3"></audio></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogAudioSecureURL), 'https://foo.mp3');
      assert.deepStrictEqual(ogObject.ogAudio, [{ url: 'https://foo.mp3', secureUrl: 'https://foo.mp3' }]);
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogAudio',
          'ogAudioSecureURL',
        ].sort(),
      );;
    });

    it('falls back to Twitter player streams', function () {
      const $ = load('<html></html>');
      const ogObject = fallback({
        twitterPlayerStream: ['https://example.com/audio.mp3'],
        twitterPlayerStreamContentType: 'audio/mpeg',
      }, { url: 'https://example.com/page' }, $, '');
      assert.deepStrictEqual(ogObject.ogAudio, [{
        url: 'https://example.com/audio.mp3',
        secureUrl: 'https://example.com/audio.mp3',
        type: 'audio/mpeg',
      }]);
      assert.strictEqual(ogObject.ogAudioSecureURL, 'https://example.com/audio.mp3');
      assert.strictEqual(ogObject.ogAudioType, 'audio/mpeg');
    });

    it('falls back to JSON-LD AudioObject contentUrl', function () {
      const $ = load(`
        <script type="application/ld+json">
          {"@type":"PodcastEpisode","contentUrl":"/episode.mp3"}
        </script>
      `);
      const ogObject = fallback({}, { url: 'https://example.com/page' }, $, '');
      assert.deepStrictEqual(ogObject.ogAudio, [{
        url: 'https://example.com/episode.mp3',
        secureUrl: 'https://example.com/episode.mp3',
      }]);
      assert.strictEqual(ogObject.ogAudioSecureURL, 'https://example.com/episode.mp3');
    });

    it('falls back to standalone audio links and ignores non-audio links', function () {
      const $ = load(`
        <a href="/download.mp3">Download</a>
        <a href="/article">Article</a>
      `);
      const ogObject = fallback({}, { url: 'https://example.com/page' }, $, '');
      assert.deepStrictEqual(ogObject.ogAudio, [{
        url: 'https://example.com/download.mp3',
        secureUrl: 'https://example.com/download.mp3',
      }]);
      assert.strictEqual(ogObject.ogAudioSecureURL, 'https://example.com/download.mp3');
    });

    it('when there is no', function () {
      const $ = load('<html><body><audio></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject), { ogType: 'website' });
    });
  });

  describe('video fallbacks', function () {
    it('falls back to video, source, and iframe elements', function () {
      const $ = load(`
        <video src="/movie.mp4" width="1280" height="720" type="video/mp4"></video>
        <video><source src="https://example.com/playlist.m3u8" type="application/vnd.apple.mpegurl"></video>
        <iframe src="/embed/player" width="640" height="360"></iframe>
      `);
      const ogObject = fallback({}, { url: 'https://example.com/page' }, $, '');
      assert.deepStrictEqual(ogObject.ogVideo, [
        {
          url: 'https://example.com/movie.mp4',
          secureUrl: 'https://example.com/movie.mp4',
          width: 1280,
          height: 720,
          type: 'video/mp4',
        },
        {
          url: 'https://example.com/playlist.m3u8',
          secureUrl: 'https://example.com/playlist.m3u8',
          type: 'application/vnd.apple.mpegurl',
        },
        {
          url: 'https://example.com/embed/player',
          secureUrl: 'https://example.com/embed/player',
          width: 640,
          height: 360,
          type: 'text/html',
        },
      ]);
      assert.deepStrictEqual(ogObject.twitterPlayer, [
        { url: 'https://example.com/embed/player', width: 640, height: 360 },
      ]);
    });

    it('falls back to JSON-LD VideoObject contentUrl and embedUrl', function () {
      const $ = load(`
        <script type="application/ld+json">
          {"@type":"VideoObject","contentUrl":"https://example.com/video.mp4","embedUrl":"https://example.com/embed"}
        </script>
      `);
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual(ogObject.ogVideo, [
        { url: 'https://example.com/video.mp4', secureUrl: 'https://example.com/video.mp4' },
        { url: 'https://example.com/embed', secureUrl: 'https://example.com/embed' },
      ]);
    });

    it('uses video poster as an image fallback', function () {
      const $ = load('<video poster="/poster.jpg"></video>');
      const ogObject = fallback({}, { url: 'https://example.com/page' }, $, '');
      assert.deepStrictEqual(ogObject.ogImage, [
        { url: 'https://example.com/poster.jpg', type: 'jpg' },
      ]);
    });

    it('can disable video fallbacks independently', function () {
      const $ = load('<video src="/movie.mp4"></video><iframe src="/embed"></iframe>');
      const ogObject = fallback({}, { onlyGetOpenGraphInfo: ['videoUrl'], url: 'https://example.com/page' }, $, '');
      assert.strictEqual(ogObject.ogVideo, undefined);
      assert.strictEqual(ogObject.twitterPlayer, undefined);
    });

    it('ignores malformed JSON-LD while continuing DOM fallbacks', function () {
      const $ = load(`
        <script type="application/ld+json">{bad json</script>
        <video src="/movie.mp4"></video>
      `);
      const ogObject = fallback({}, { url: 'https://example.com/page' }, $, '');
      assert.deepStrictEqual(ogObject.ogVideo, [
        { url: 'https://example.com/movie.mp4', secureUrl: 'https://example.com/movie.mp4' },
      ]);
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

  describe('ogLogo', function () {
    it('when there is a og logo already found', function () {
      const data = { ogLogo: 'bar' };
      const $ = load('<html><head><meta itemprop="logo" content="foo"></head></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.ogLogo), 'bar');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogLogo',
        ].sort(),
      );;
    });

    it('falls back to an image nested inside an itemprop logo', function () {
      const $ = load('<html><body><div itemprop="logo"><img src="/assets/logo.png"></div></body></html>');
      const ogObject = fallback({}, { url: 'https://example.com/article' }, $, '');
      assert.strictEqual((ogObject.ogLogo), 'https://example.com/assets/logo.png');
    });

    it('falls back to square JSON-LD organization logos', function () {
      const $ = load(`
        <script type="application/ld+json">
          {"@type":"Organization","logo":{"url":"/images/logo.png","width":300,"height":300}}
        </script>
      `);
      const ogObject = fallback({}, { url: 'https://example.com/article' }, $, '');
      assert.strictEqual((ogObject.ogLogo), 'https://example.com/images/logo.png');
    });

    it('falls back to square JSON-LD brand logos', function () {
      const $ = load(`
        <script type="application/ld+json">
          {"@type":"Product","brand":{"logo":{"url":"https://cdn.example.com/brand.png","width":"128","height":"128"}}}
        </script>
      `);
      const ogObject = fallback({}, { url: 'https://example.com/article' }, $, '');
      assert.strictEqual((ogObject.ogLogo), 'https://cdn.example.com/brand.png');
    });

    it('ignores non-square JSON-LD logos', function () {
      const $ = load(`
        <script type="application/ld+json">
          {"@type":"Organization","logo":{"url":"https://cdn.example.com/logo.png","width":300,"height":150}}
        </script>
      `);
      const ogObject = fallback({}, { url: 'https://example.com/article' }, $, '');
      assert.strictEqual((ogObject.ogLogo), undefined);
    });

    it('resolves relative itemprop logo URLs against the page URL', function () {
      const $ = load('<html><head><meta itemprop="logo" content="../logo.png"></head></html>');
      const ogObject = fallback({}, { url: 'https://example.com/news/article' }, $, '');
      assert.strictEqual((ogObject.ogLogo), 'https://example.com/logo.png');
    });

    it('when there is a meta logo tag', function () {
      const $ = load('<html><head><meta itemprop="logo" content="foo"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogLogo), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogLogo',
        ].sort(),
      );;
    });

    it('when there is a img logo tag', function () {
      const $ = load('<html><body><img itemprop="logo" src="foo"></body></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.ogLogo), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'ogLogo',
        ].sort(),
      );;
    });

    it('when there is no ogLogo', function () {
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

  describe('ogDate', function () {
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

  describe('favicon', function () {
    it('when there is a favicon already found', function () {
      const data = { favicon: 'foo' };
      const $ = load('<html></html>');
      const ogObject = fallback(data, {}, $, '');
      assert.deepStrictEqual((ogObject.favicon), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'favicon',
        ].sort(),
      );;
    });

    it('when there is a shortcut icon', function () {
      const $ = load('<html><link rel="shortcut icon" href="foo" /></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.favicon), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'favicon',
        ].sort(),
      );;
    });

    it('when there is a icon', function () {
      const $ = load('<html><link rel="icon" href="foo" /></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.favicon), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'favicon',
        ].sort(),
      );;
    });

    it('when there is a mask-icon', function () {
      const $ = load('<html><link rel="mask-icon" href="foo" /></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.favicon), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'favicon',
        ].sort(),
      );;
    });

    it('when there is a apple-touch-icon', function () {
      const $ = load('<html><link rel="apple-touch-icon" href="foo" /></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.favicon), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'favicon',
        ].sort(),
      );;
    });

    it('when there is a image/png', function () {
      const $ = load('<html><link type="image/png" href="foo" /></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.favicon), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'favicon',
        ].sort(),
      );;
    });

    it('when there is a image/ico', function () {
      const $ = load('<html><link type="image/ico" href="foo" /></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.favicon), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'favicon',
        ].sort(),
      );;
    });

    it('when there is a image/x-icon', function () {
      const $ = load('<html><link type="image/x-icon" href="foo" /></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.favicon), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'favicon',
        ].sort(),
      );;
    });

    it('when there is a appIcon', function () {
      const $ = load('<html><head><meta property="tapcart-banner:appIcon" content="foo"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.favicon), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'favicon',
        ].sort(),
      );;
    });

    it('matches icon rel tokens case-insensitively and resolves relative URLs', function () {
      const $ = load('<html><head><base href="https://cdn.example.com/assets/"></head><link rel="alternate ICON" sizes="32x32" href="../icons/site.png"></html>');
      const ogObject = fallback({}, { url: 'https://example.com/page' }, $, '');
      assert.strictEqual(ogObject.favicon, 'https://cdn.example.com/icons/site.png');
    });

    it('prefers the largest square icon', function () {
      const $ = load(`
        <html>
          <link rel="icon" sizes="32x32" href="/small.png">
          <link rel="icon" sizes="180x180" href="/large.png">
        </html>
      `);
      const ogObject = fallback({}, { url: 'https://example.com/page' }, $, '');
      assert.strictEqual(ogObject.favicon, 'https://example.com/large.png');
    });

    it('supports Microsoft tile and logo metadata', function () {
      const $ = load('<html><head><meta name="msapplication-TileImage" content="/tile.png"></head></html>');
      const ogObject = fallback({}, { url: 'https://example.com/page' }, $, '');
      assert.strictEqual(ogObject.favicon, 'https://example.com/tile.png');
    });

    it('falls back to conventional favicon URLs', function () {
      const $ = load('<html></html>');
      const ogObject = fallback({}, { url: 'https://example.com/page' }, $, '');
      assert.strictEqual(ogObject.favicon, 'https://example.com/favicon.ico');
    });

    it('normalizes an existing relative favicon', function () {
      const $ = load('<html></html>');
      const ogObject = fallback({ favicon: '/icon.png' }, { url: 'https://example.com/page' }, $, '');
      assert.strictEqual(ogObject.favicon, 'https://example.com/icon.png');
    });
  });

  describe('TikTok fallbacks', function () {
    it('extracts video author, title, description, image, site name, and date', function () {
      const $ = load(`
        <script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">
          ${JSON.stringify({
            __DEFAULT_SCOPE__: {
              'webapp.video-detail': {
                itemInfo: {
                  itemStruct: {
                    desc: 'A TikTok description',
                    createTime: '1704164645',
                    author: {
                      nickname: 'Ada Lovelace',
                      uniqueId: 'ada',
                    },
                    video: {
                      originCover: 'https://p16.tiktokcdn.com/origin.jpg',
                      cover: 'https://p16.tiktokcdn.com/cover.jpg',
                    },
                  },
                },
              },
            },
          })}
        </script>
      `);
      const result = fallback({}, { url: 'https://www.tiktok.com/@ada' }, $, '');

      assert.strictEqual(result.author, 'Ada Lovelace');
      assert.strictEqual(result.ogTitle, 'Ada Lovelace (@ada) on TikTok');
      assert.strictEqual(result.ogDescription, 'A TikTok description');
      assert.strictEqual(result.ogSiteName, 'TikTok');
      assert.deepStrictEqual(result.ogImage, [{
        url: 'https://p16.tiktokcdn.com/origin.jpg',
        type: 'jpg',
      }]);
      assert.strictEqual(result.ogDate, '2024-01-02T03:04:05.000Z');
    });

    it('falls back to profile data and URL-derived TikTok dates', function () {
      const $ = load(`
        <script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">
          ${JSON.stringify({
            __DEFAULT_SCOPE__: {
              'webapp.user-detail': {
                userInfo: {
                  user: {
                    nickname: 'Ada Lovelace',
                    uniqueId: 'ada',
                    avatarLarger: 'https://p16.tiktokcdn.com/avatar.png',
                    createTime: '1704164645',
                  },
                },
              },
            },
          })}
        </script>
      `);
      const videoId = '7100000000000000000';
      const url = `https://www.tiktok.com/@ada/video/${videoId}`;
      const result = fallback({}, { url }, $, '');
      const expectedDate = new Date(Number(BigInt(videoId) >> 32n) * 1000).toISOString();

      assert.strictEqual(result.author, 'Ada Lovelace');
      assert.strictEqual(result.ogTitle, 'Ada Lovelace (@ada) on TikTok');
      assert.deepStrictEqual(result.ogImage, [{
        url: 'https://p16.tiktokcdn.com/avatar.png',
        type: 'png',
      }]);
      assert.strictEqual(result.ogDate, expectedDate);
    });

    it('honors selective fallback options for TikTok metadata', function () {
      const $ = load(`
        <script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">
          ${JSON.stringify({
            __DEFAULT_SCOPE__: {
              'webapp.video-detail': {
                itemInfo: {
                  itemStruct: {
                    desc: 'Description',
                    createTime: '1704164645',
                    author: { nickname: 'Ada', uniqueId: 'ada' },
                    video: { originCover: 'https://p16.tiktokcdn.com/origin.jpg' },
                  },
                },
              },
            },
          })}
        </script>
      `);
      const result = fallback({}, {
        url: 'https://www.tiktok.com/@ada/video/7100000000000000000',
        onlyGetOpenGraphInfo: ['title', 'author', 'description', 'image', 'date'],
      }, $, '');

      assert.strictEqual(result.ogTitle, undefined);
      assert.strictEqual(result.author, undefined);
      assert.strictEqual(result.ogDescription, undefined);
      assert.strictEqual(result.ogImage, undefined);
      assert.strictEqual(result.ogDate, undefined);
    });
  });

  describe('Instagram fallbacks', function () {
    it('uses Twitter title and derives author and date', function () {
      const $ = load(`
        <meta property="og:title" content="Instagram photo by Minaal">
        <meta name="twitter:title" content="Minaal on Instagram">
        <meta property="og:description" content="See this Instagram photo by @minaalofficial on Jun 19, 2016">
      `);
      const result = fallback({
        ogTitle: 'Instagram photo by Minaal',
        ogDescription: 'See this Instagram photo by @minaalofficial on Jun 19, 2016',
        twitterTitle: 'Minaal on Instagram',
      }, { url: 'https://www.instagram.com/p/BG0m4IDGaqk/' }, $, '');

      assert.strictEqual(result.ogTitle, 'Minaal on Instagram');
      assert.strictEqual(result.author, 'Minaal');
      assert.strictEqual(result.ogDate, '2016-06-19T00:00:00.000Z');
    });

    it('prefers the first embedded feed image for Instagram post URLs', function () {
      const body = '<script>{"image_versions2":{"candidates":[{"url":"https://cdninstagram.com/feed.jpg","width":1080}]}}</script>';
      const $ = load(body);
      const result = fallback(
        { ogImage: [{ url: 'https://cdninstagram.com/crop.jpg', type: 'jpg' }] },
        { url: 'https://www.instagram.com/reel/ABC123/' },
        $,
        body,
      );

      assert.deepStrictEqual(result.ogImage, [{
        url: 'https://cdninstagram.com/feed.jpg',
        type: 'jpg',
      }]);
    });

    it('prefers the 180x180 Instagram apple-touch icon', function () {
      const $ = load(`
        <link rel="icon" sizes="32x32" href="/favicon.ico">
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
      `);
      const result = fallback({}, { url: 'https://instagram.com/p/ABC123/' }, $, '');

      assert.strictEqual(result.favicon, 'https://instagram.com/apple-touch-icon.png');
    });

    it('honors selective fallback options for Instagram metadata', function () {
      const body = '<script>{"image_versions2":{"candidates":[{"url":"https://cdninstagram.com/feed.jpg"}]}}</script>';
      const $ = load(body);
      const result = fallback({
        ogDescription: 'on Jun 19, 2016',
      }, {
        url: 'https://www.instagram.com/p/ABC123/',
        onlyGetOpenGraphInfo: ['title', 'author', 'image', 'date', 'favicon'],
      }, $, body);

      assert.strictEqual(result.ogTitle, undefined);
      assert.strictEqual(result.author, undefined);
      assert.strictEqual(result.ogImage, undefined);
      assert.strictEqual(result.ogDate, undefined);
      assert.strictEqual(result.favicon, undefined);
    });
  });

  describe('X/Twitter fallbacks', function () {
    it('derives profile titles and authors from X URLs', function () {
      const $ = load('<html><body></body></html>');
      const result = fallback({}, { url: 'https://x.com/ada' }, $, '');
      assert.strictEqual(result.ogTitle, '@ada on X');

      const withTitle = fallback(
        { ogTitle: 'Ada Lovelace (@ada) on X: "Hello"' },
        { url: 'https://twitter.com/ada/status/123' },
        $,
        '',
      );
      assert.strictEqual(withTitle.author, 'Ada Lovelace');
    });

    it('prefers Open Graph descriptions over X JSON-LD and title text', function () {
      const $ = load(`
        <script type="application/ld+json">
          {"mainEntity":{"description":"JSON-LD description",
          "image":{"contentUrl":"https://x.com/profile_200x200.jpg"}}}
        </script>
        <meta property="og:description" content="Open Graph description">
      `);
      const result = fallback(
        { ogDescription: 'Open Graph description' },
        { url: 'https://x.com/ada/status/123' },
        $,
        '',
      );
      assert.strictEqual(result.ogDescription, 'Open Graph description');
      assert.deepStrictEqual(result.ogImage, [{
        url: 'https://x.com/profile_400x400.jpg',
        type: 'jpg',
      }]);
    });

    it('extracts post text from X-style titles and removes a trailing URL', function () {
      const $ = load('<html><body></body></html>');
      const result = fallback(
        { ogTitle: 'Ada Lovelace (@ada) on X: "Hello https://t.co/abc" / X' },
        { url: 'https://x.com/ada/status/123' },
        $,
        '',
      );
      assert.strictEqual(result.ogDescription, 'Hello');
    });

    it('uses X embedded image fallbacks and prefers JSON-LD images', function () {
      const tweetPhoto = load(`
        <video poster="https://x.com/video.jpg"></video>
        <div data-testid="tweetPhoto"><img src="https://pbs.twimg.com/tweet.jpg"></div>
      `);
      const result = fallback({}, { url: 'https://x.com/ada/status/123' }, tweetPhoto, '');
      assert.deepStrictEqual(result.ogImage, [{ url: 'https://x.com/video.jpg', type: 'jpg' }]);

      const card = load('<div data-testid="card.layoutLarge.media"><img src="https://pbs.twimg.com/card.png"></div>');
      const cardResult = fallback({}, { url: 'https://x.com/ada/status/123' }, card, '');
      assert.deepStrictEqual(cardResult.ogImage, [{ url: 'https://pbs.twimg.com/card.png', type: 'png' }]);
    });

    it('uses status times and the latest profile status time', function () {
      const status = load(`
        <article><time datetime="2024-01-02T03:04:05Z"></time></article>
        <a href="/status/123"><time datetime="2024-01-03T03:04:05Z"></time></a>
      `);
      const statusResult = fallback({}, { url: 'https://x.com/ada/status/123' }, status, '');
      assert.strictEqual(statusResult.ogDate, '2024-01-03T03:04:05Z');

      const profile = load(`
        <a href="/Ada/status/1"><time datetime="2024-01-01T00:00:00Z"></time></a>
        <a href="/Ada/status/2"><time datetime="2024-02-01T00:00:00Z"></time></a>
      `);
      const profileResult = fallback({}, { url: 'https://twitter.com/Ada' }, profile, '');
      assert.strictEqual(profileResult.ogDate, '2024-02-01T00:00:00Z');
    });
  });

  describe('charset', function () {
    it('when there is a meta tag with charset prop', function () {
      const $ = load('<html><head><meta charset="foo" /></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.charset), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'charset',
        ].sort(),
      );;
    });

    it('when there is a meta tag with charset name', function () {
      const $ = load('<html><head><meta name="charset" content="bar"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.charset), 'bar');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'charset',
        ].sort(),
      );;
    });

    it('when there is a meta tag with http-equiv charset', function () {
      const $ = load('<html><head><meta http-equiv="Content-Type" content="text/html; charset=foo_bar"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.charset), 'foo_bar');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'charset',
        ].sort(),
      );;
    });

    it('when trying to get a charset from the body', function () {
      const body = '<html><head></head></html>';
      const $ = load(body);
      const ogObject = fallback({}, {}, $, body);
      assert.deepStrictEqual((ogObject.charset), 'ASCII');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'charset',
        ].sort(),
      );;
    });

    it('when trying to get a charset from the body and the body is empty', function () {
      const body = '';
      const $ = load(body);
      const ogObject = fallback({}, {}, $, body);
      assert.deepStrictEqual((ogObject), { ogType: 'website' });
    });
  });
});
