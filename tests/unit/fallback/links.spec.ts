import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { load } from 'cheerio';

import {
  getFeedUrl,
  getLinkHref,
  isPlayerIframe,
  normalizePageUrl,
} from '../../../lib/fallback/links';

describe('link fallbacks', function () {
  describe('normalizePageUrl', function () {
    it('rejects empty values and unsupported protocols', function () {
      assert.strictEqual(normalizePageUrl(undefined, 'https://example.com/page'), undefined);
      assert.strictEqual(normalizePageUrl('', 'https://example.com/page'), undefined);
      assert.strictEqual(normalizePageUrl('javascript:alert(1)', 'https://example.com/page'), undefined);
      assert.strictEqual(normalizePageUrl('ftp://example.com/file', 'https://example.com/page'), undefined);
    });

    it('resolves relative and protocol-relative URLs against the page URL', function () {
      assert.strictEqual(
        normalizePageUrl('/canonical', 'https://example.com/news/post'),
        'https://example.com/canonical',
      );
      assert.strictEqual(
        normalizePageUrl('../feed.xml', 'https://example.com/news/post'),
        'https://example.com/feed.xml',
      );
      assert.strictEqual(
        normalizePageUrl('//cdn.example.com/feed.xml', 'https://example.com/news/post'),
        'https://cdn.example.com/feed.xml',
      );
    });

    it('preserves bare values and absolute HTTP URLs without a page URL', function () {
      assert.strictEqual(normalizePageUrl('canonical', undefined), 'canonical');
      assert.strictEqual(
        normalizePageUrl('https://example.com/canonical', undefined),
        'https://example.com/canonical',
      );
    });

    it('returns undefined for malformed URL resolution inputs', function () {
      assert.strictEqual(normalizePageUrl('http://[invalid', 'https://example.com/page'), undefined);
      assert.strictEqual(normalizePageUrl('/canonical', 'http://[invalid'), undefined);
    });
  });

  describe('getLinkHref', function () {
    it('matches rel tokens case-insensitively and trims the href', function () {
      const $ = load(`
        <link rel="alternate stylesheet" href="  https://example.com/alternate  ">
        <link rel="CANONICAL" href="  /canonical  ">
      `);

      assert.strictEqual(getLinkHref($, 'alternate'), 'https://example.com/alternate');
      assert.strictEqual(getLinkHref($, 'canonical'), '/canonical');
    });

    it('matches hreflang case-insensitively and ignores mismatches', function () {
      const $ = load(`
        <link rel="alternate" hreflang="X-DEFAULT" href="/default">
        <link rel="alternate" hreflang="fr" href="/fr">
      `);

      assert.strictEqual(getLinkHref($, 'alternate', 'x-default'), '/default');
      assert.strictEqual(getLinkHref($, 'alternate', 'de'), undefined);
    });

    it('returns undefined when the link or href is missing', function () {
      const $ = load('<link rel="canonical"><link href="/no-rel">');

      assert.strictEqual(getLinkHref($, 'canonical'), undefined);
    });
  });

  describe('getFeedUrl', function () {
    it('prefers alternate feeds and supports MIME parameters', function () {
      const $ = load(`
        <base href="/feeds/">
        <link rel="alternate" type="application/rss+xml; charset=utf-8" href="rss.xml">
        <link type="application/rss+xml" href="fallback.xml">
      `);

      assert.strictEqual(
        getFeedUrl($, 'https://example.com/news/post'),
        'https://example.com/feeds/rss.xml',
      );
    });

    it('uses feed type priority before later alternate candidates', function () {
      const $ = load(`
        <link rel="alternate" type="application/atom+xml" href="/atom.xml">
        <link rel="alternate" type="application/rss+xml" href="/rss.xml">
        <link type="application/feed+json" href="/feed.json">
      `);

      assert.strictEqual(getFeedUrl($, 'https://example.com/page'), 'https://example.com/rss.xml');
    });

    it('ignores empty, invalid, and unsupported feed links', function () {
      const $ = load(`
        <link rel="alternate" type="application/rss+xml" href="">
        <link rel="alternate" type="application/rss+xml" href="javascript:alert(1)">
        <link rel="alternate" type="application/xml" href="/not-a-feed.xml">
      `);

      assert.strictEqual(getFeedUrl($, 'https://example.com/page'), undefined);
    });

    it('falls back to the page URL when a base URL is malformed', function () {
      const $ = load(`
        <base href="http://[invalid">
        <link rel="alternate" type="application/feed+json" href="/feed.json">
      `);

      assert.strictEqual(
        getFeedUrl($, 'https://example.com/news/post'),
        'https://example.com/feed.json',
      );
    });
  });

  describe('isPlayerIframe', function () {
    it('recognizes known player hosts and embed-style paths', function () {
      assert.strictEqual(isPlayerIframe('https://www.youtube.com/embed/video'), true);
      assert.strictEqual(isPlayerIframe('https://player.vimeo.com/video/123'), true);
      assert.strictEqual(isPlayerIframe('https://example.com/e/123'), true);
      assert.strictEqual(isPlayerIframe('https://example.com/player/video'), true);
    });

    it('rejects malformed and unrelated iframe URLs', function () {
      assert.strictEqual(isPlayerIframe('not a url'), false);
      assert.strictEqual(isPlayerIframe('https://example.com/videos/123'), false);
    });
  });
});
