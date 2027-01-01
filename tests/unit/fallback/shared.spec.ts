import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { load } from 'cheerio';

import {
  doesElementExist,
  getTextDescription,
  getTextTitle,
  normalizeLocale,
  normalizeMediaUrl,
  positiveDimension,
} from '../../../lib/fallback/shared';

describe('fallback shared helpers', function () {
  describe('doesElementExist', function () {
    it('returns true only for a non-whitespace attribute value', function () {
      const $ = load(`
        <meta name="present" content="value">
        <meta name="empty" content="">
        <meta name="whitespace" content="   ">
        <meta name="missing">
      `);

      assert.strictEqual(doesElementExist('meta[name="present"]', 'content', $), true);
      assert.strictEqual(doesElementExist('meta[name="empty"]', 'content', $), false);
      assert.strictEqual(doesElementExist('meta[name="whitespace"]', 'content', $), false);
      assert.strictEqual(doesElementExist('meta[name="missing"]', 'content', $), false);
      assert.strictEqual(doesElementExist('meta[name="not-found"]', 'content', $), false);
    });
  });

  describe('normalizeLocale', function () {
    it('trims locale values and rejects missing or whitespace-only values', function () {
      assert.strictEqual(normalizeLocale('  en-US  '), 'en-US');
      assert.strictEqual(normalizeLocale(undefined), undefined);
      assert.strictEqual(normalizeLocale(''), undefined);
      assert.strictEqual(normalizeLocale('\t\n'), undefined);
    });
  });

  describe('getTextTitle', function () {
    it('trims string titles and rejects missing or whitespace-only values', function () {
      assert.strictEqual(getTextTitle('  Article Title  '), 'Article Title');
      assert.strictEqual(getTextTitle(' \t\n '), undefined);
      assert.strictEqual(getTextTitle(undefined), undefined);
      assert.strictEqual(getTextTitle(42), undefined);
    });
  });

  describe('getTextDescription', function () {
    it('trims string descriptions and rejects missing or whitespace-only values', function () {
      assert.strictEqual(getTextDescription('  Description text  '), 'Description text');
      assert.strictEqual(getTextDescription('\n\t'), undefined);
      assert.strictEqual(getTextDescription(null), undefined);
      assert.strictEqual(getTextDescription(['Description']), undefined);
    });
  });

  describe('normalizeMediaUrl', function () {
    it('rejects empty values and resolves relative URLs against the page URL', function () {
      assert.strictEqual(normalizeMediaUrl(undefined, 'https://example.com/page'), undefined);
      assert.strictEqual(normalizeMediaUrl('', 'https://example.com/page'), undefined);
      assert.strictEqual(normalizeMediaUrl('   ', 'https://example.com/page'), undefined);
      assert.strictEqual(
        normalizeMediaUrl('  /image.jpg  ', 'https://example.com/articles/page'),
        'https://example.com/image.jpg',
      );
      assert.strictEqual(
        normalizeMediaUrl('//cdn.example.com/image.jpg', 'https://example.com/page'),
        'https://cdn.example.com/image.jpg',
      );
    });

    it('preserves bare or absolute values when no page URL is available', function () {
      assert.strictEqual(normalizeMediaUrl('  image.jpg  ', undefined), 'image.jpg');
      assert.strictEqual(
        normalizeMediaUrl('https://cdn.example.com/image.jpg', undefined),
        'https://cdn.example.com/image.jpg',
      );
    });

    it('preserves a malformed value when URL resolution fails', function () {
      assert.strictEqual(
        normalizeMediaUrl('  http://[invalid  ', 'https://example.com/page'),
        'http://[invalid',
      );
    });
  });

  describe('positiveDimension', function () {
    it('returns positive integer dimensions', function () {
      assert.strictEqual(positiveDimension('640'), 640);
      assert.strictEqual(positiveDimension(' 480 '), 480);
    });

    it('rejects missing, zero, negative, fractional, and non-numeric values', function () {
      assert.strictEqual(positiveDimension(undefined), undefined);
      assert.strictEqual(positiveDimension(''), undefined);
      assert.strictEqual(positiveDimension('   '), undefined);
      assert.strictEqual(positiveDimension('0'), undefined);
      assert.strictEqual(positiveDimension('-12'), undefined);
      assert.strictEqual(positiveDimension('12.5'), undefined);
      assert.strictEqual(positiveDimension('12px'), undefined);
      assert.strictEqual(positiveDimension('Infinity'), undefined);
    });
  });
});
