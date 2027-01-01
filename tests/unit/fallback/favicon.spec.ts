import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { load } from 'cheerio';

import {
  getFaviconCandidates,
  getFaviconPriority,
  getFaviconSize,
  normalizeFaviconUrl,
} from '../../../lib/fallback/favicon';

describe('favicon fallback', function () {
  describe('normalizeFaviconUrl', function () {
    it('rejects empty, fragment-only, and unsupported URLs', function () {
      assert.strictEqual(normalizeFaviconUrl(undefined, 'https://example.com/page', undefined), undefined);
      assert.strictEqual(normalizeFaviconUrl('  ', 'https://example.com/page', undefined), undefined);
      assert.strictEqual(normalizeFaviconUrl('#icon', 'https://example.com/page', undefined), undefined);
      assert.strictEqual(normalizeFaviconUrl('data:image/png;base64,AAAA', 'https://example.com/page', undefined), undefined);
      assert.strictEqual(normalizeFaviconUrl('javascript:alert(1)', 'https://example.com/page', undefined), undefined);
    });

    it('resolves relative URLs and preserves valid absolute HTTP URLs', function () {
      assert.strictEqual(
        normalizeFaviconUrl('/icons/site.png', 'https://example.com/page', 'https://cdn.example.com/assets/'),
        'https://cdn.example.com/icons/site.png',
      );
      assert.strictEqual(
        normalizeFaviconUrl('https://cdn.example.com/icon.ico', 'https://example.com/page', undefined),
        'https://cdn.example.com/icon.ico',
      );
    });

    it('handles bare values and HTTP URLs outside URL resolution', function () {
      assert.strictEqual(normalizeFaviconUrl('favicon.ico', undefined, undefined), 'favicon.ico');
      assert.strictEqual(
        normalizeFaviconUrl('http://[invalid', 'https://example.com/page', undefined),
        'http://[invalid',
      );
      assert.strictEqual(
        normalizeFaviconUrl('http://[invalid', undefined, undefined),
        'http://[invalid',
      );
    });
  });

  describe('getFaviconSize', function () {
    it('returns zero dimensions when sizes is absent or unparsable', function () {
      assert.deepStrictEqual(getFaviconSize(undefined), { height: 0, width: 0 });
      assert.deepStrictEqual(getFaviconSize('any'), { height: 0, width: 0 });
    });

    it('returns the largest valid width and matching height', function () {
      assert.deepStrictEqual(
        getFaviconSize('16x16 32×32, 64x48'),
        { height: 48, width: 64 },
      );
    });
  });

  describe('getFaviconPriority', function () {
    it('weights known icon formats and branded URLs', function () {
      assert.strictEqual(getFaviconPriority('https://example.com/apple-touch-icon.png', 180), 900);
      assert.strictEqual(getFaviconPriority('https://example.com/android-icon.png', 96), 480);
      assert.strictEqual(getFaviconPriority('https://example.com/icon.png?v=1', 32), 160);
      assert.strictEqual(getFaviconPriority('https://example.com/icon.jpeg', 32), 128);
      assert.strictEqual(getFaviconPriority('https://example.com/icon.svg', 32), 96);
      assert.strictEqual(getFaviconPriority('https://example.com/icon.ico', 32), 64);
      assert.strictEqual(getFaviconPriority('https://example.com/icon', 32), 32);
    });

    it('uses a size of one when no width is declared', function () {
      assert.strictEqual(getFaviconPriority('https://example.com/icon.png', 0), 5);
      assert.strictEqual(getFaviconPriority('https://example.com/icon', 0), 1);
    });
  });

  describe('getFaviconCandidates', function () {
    it('ranks declared icons, prefers square icons, and deduplicates URLs', function () {
      const $ = load(`
        <base href="https://cdn.example.com/assets/">
        <link rel="icon" sizes="32x32" href="../icons/small.png">
        <link rel="icon" sizes="180x180" href="../icons/large.png">
        <link rel="apple-touch-icon" sizes="180x180" href="../icons/large.png">
        <link rel="shortcut icon" href="https://example.com/shortcut.ico">
      `);

      const candidates = getFaviconCandidates($, 'https://example.com/page');
      assert.strictEqual(candidates[0].url, 'https://example.com/shortcut.ico');
      assert.strictEqual(candidates.some((candidate) => (
        candidate.url === 'https://cdn.example.com/icons/large.png'
      )), true);
      assert.strictEqual(candidates.filter((candidate) => (
        candidate.url === 'https://cdn.example.com/icons/large.png'
      )).length, 1);
    });

    it('supports MIME type and Microsoft/app metadata and ignores unsupported links', function () {
      const $ = load(`
        <link type="text/css" href="/ignored.css">
        <link type="image/png" sizes="96x96" href="/type.png">
        <meta name="msapplication-TileImage" content="/tile.png">
        <meta property="tapcart-banner:appIcon" content="/app.png">
        <meta name="description" content="/not-an-icon.png">
      `);

      const candidates = getFaviconCandidates($, 'https://example.com/page');
      assert.deepStrictEqual(
        candidates.map((candidate) => candidate.url),
        [
          'https://example.com/type.png',
          'https://example.com/tile.png',
          'https://example.com/app.png',
        ],
      );
    });

    it('uses conventional favicon URLs only when no declared icon exists', function () {
      const $ = load('<html><base href="/subdir/"></html>');
      const candidates = getFaviconCandidates($, 'https://example.com/page');

      assert.deepStrictEqual(
        candidates.map((candidate) => candidate.url),
        [
          'https://example.com/favicon.ico',
          'https://example.com/favicon.png',
        ],
      );
    });
  });
});
