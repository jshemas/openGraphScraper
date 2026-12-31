import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { load } from 'cheerio';

import {
  getImageElementSource,
  getJsonLdImageUrls,
  getJsonLdLogoUrl,
  getSrcsetCandidate,
  isInvisibleImage,
} from '../../../lib/fallback/images';

describe('fallback images', function () {
  describe('getJsonLdImageUrls', function () {
    it('extracts, normalizes, and deduplicates nested JSON-LD image shapes', function () {
      const objects = [{
        image: ['/images/one.png', { url: '/images/two.jpg' }],
        nested: {
          thumbnailUrl: 'https://cdn.example.com/thumb.png',
          contentUrl: { contentUrl: '/images/content.png' },
        },
      }];

      assert.deepStrictEqual(
        getJsonLdImageUrls(objects, 'https://example.com/article'),
        [
          'https://example.com/images/one.png',
          'https://example.com/images/two.jpg',
          'https://cdn.example.com/thumb.png',
          'https://example.com/images/content.png',
        ],
      );
    });

    it('ignores non-http values and limits the result to ten URLs', function () {
      const objects = [{
        image: [
          'javascript:alert(1)',
          ...Array.from({ length: 12 }, (_, index) => `https://example.com/image-${index}.png`),
        ],
      }];

      const urls = getJsonLdImageUrls(objects, 'https://example.com/article');

      assert.strictEqual(urls.length, 10);
      assert.strictEqual(urls[0], 'https://example.com/image-0.png');
      assert.strictEqual(urls[9], 'https://example.com/image-9.png');
    });
  });

  describe('getSrcsetCandidate', function () {
    it('prefers the largest width or pixel-density descriptor', function () {
      assert.strictEqual(
        getSrcsetCandidate('/small.jpg 320w, /medium.jpg 640w, /large.jpg 1280w'),
        '/large.jpg',
      );
      assert.strictEqual(
        getSrcsetCandidate('/normal.jpg 1x, /retina.jpg 2x'),
        '/retina.jpg',
      );
    });

    it('returns undefined for missing or empty srcset values', function () {
      assert.strictEqual(getSrcsetCandidate(undefined), undefined);
      assert.strictEqual(getSrcsetCandidate(''), undefined);
      assert.strictEqual(getSrcsetCandidate('  ,  '), undefined);
    });
  });

  describe('getImageElementSource', function () {
    it('prefers srcset and then lazy-load attributes over src', function () {
      const $ = load(`
        <img id="responsive" src="/fallback.jpg" data-srcset="/small.jpg 300w, /large.jpg 1200w" data-src="/lazy.jpg">
        <img id="lazy" src="/fallback.jpg" data-original="/original.jpg" data-lazy-src="/lazy.jpg">
        <img id="plain" src="/plain.jpg">
      `);

      const responsive = $('#responsive').get(0);
      const lazy = $('#lazy').get(0);
      const plain = $('#plain').get(0);

      assert.ok(responsive);
      assert.ok(lazy);
      assert.ok(plain);
      assert.strictEqual(getImageElementSource($, responsive), '/large.jpg');
      assert.strictEqual(getImageElementSource($, lazy), '/original.jpg');
      assert.strictEqual(getImageElementSource($, plain), '/plain.jpg');
    });

    it('returns undefined when no supported source attribute has a value', function () {
      const $ = load('<img src="">');
      const element = $('img').get(0);
      assert.ok(element);
      assert.strictEqual(getImageElementSource($, element), undefined);
    });
  });

  describe('isInvisibleImage', function () {
    it('detects aria-hidden and hidden CSS styles case-insensitively', function () {
      const $ = load(`
        <img id="aria" aria-hidden="TRUE">
        <img id="display" style=" DISPLAY : none ">
        <img id="visibility" style="VISIBILITY: HIDDEN">
        <img id="visible" style="display:block">
      `);

      assert.strictEqual(isInvisibleImage($, $('#aria').get(0)), true);
      assert.strictEqual(isInvisibleImage($, $('#display').get(0)), true);
      assert.strictEqual(isInvisibleImage($, $('#visibility').get(0)), true);
      assert.strictEqual(isInvisibleImage($, $('#visible').get(0)), false);
    });
  });

  describe('getJsonLdLogoUrl', function () {
    it('accepts square organization and nested brand logos', function () {
      const objects = [
        {
          '@type': 'Organization',
          logo: { url: '/images/org.png', width: 300, height: '300' },
        },
        {
          '@type': 'Product',
          brand: {
            logo: { url: 'https://cdn.example.com/brand.png', width: 128, height: 128 },
          },
        },
      ];

      assert.strictEqual(
        getJsonLdLogoUrl(objects, 'https://example.com/article'),
        'https://example.com/images/org.png',
      );
    });

    it('returns the nested square brand logo when it is the first valid logo', function () {
      const objects = [{
        brand: {
          logo: { url: 'https://cdn.example.com/brand.png', width: '128', height: '128' },
        },
      }];

      assert.strictEqual(
        getJsonLdLogoUrl(objects, 'https://example.com/article'),
        'https://cdn.example.com/brand.png',
      );
    });

    it('rejects missing, non-square, and invalid-protocol logos', function () {
      const objects = [
        { logo: { url: '/missing-dimensions.png' } },
        { logo: { url: '/wide.png', width: 300, height: 150 } },
        { organization: { logo: { url: 'javascript:alert(1)', width: 100, height: 100 } } },
      ];

      assert.strictEqual(
        getJsonLdLogoUrl(objects, 'https://example.com/article'),
        undefined,
      );
    });
  });
});
