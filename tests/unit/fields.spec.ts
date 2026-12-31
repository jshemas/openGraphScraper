import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import fields from '../../lib/fields';

describe('meta field definitions', function () {
  it('contains valid, unique property definitions', function () {
    assert.ok((fields.length) > 100);

    const properties = new Set<string>();
    fields.forEach((field) => {
      assert.ok(typeof ((field.property)) === 'string' && Object.keys((field.property)).length > 0);
      assert.strictEqual((field.property), field.property.trim());
      assert.ok(typeof ((field.fieldName)) === 'string' && Object.keys((field.fieldName)).length > 0);
      assert.ok(typeof ((field.multiple)) === 'boolean');
      assert.strictEqual((properties.has(field.property)), false);
      properties.add(field.property);
    });
  });

  it('maps representative scalar fields to their result names', function () {
    assert.ok(fields.find((field) => field.property === 'og:title'
      && field.fieldName === 'ogTitle'
      && field.multiple === false));
    assert.ok(fields.find((field) => field.property === 'twitter:card'
      && field.fieldName === 'twitterCard'
      && field.multiple === false));
    assert.ok(fields.find((field) => field.property === 'al:ios:url'
      && field.fieldName === 'alIosUrl'
      && field.multiple === false));
    assert.ok(fields.find((field) => field.property === 'fb:app_id'
      && field.fieldName === 'fbAppId'
      && field.multiple === false));
  });

  it('marks array-backed fields as multiple', function () {
    assert.ok(fields.find((field) => field.property === 'og:image'
      && field.fieldName === 'ogImageProperty'
      && field.multiple === true));
    assert.ok(fields.find((field) => field.property === 'og:locale:alternate'
      && field.fieldName === 'ogLocaleAlternate'
      && field.multiple === true));
    assert.ok(fields.find((field) => field.property === 'music:song:url'
      && field.fieldName === 'musicSongUrl'
      && field.multiple === true));
    [
      'article:author', 'article:tag', 'book:author', 'book:tag', 'music:album',
      'video:actor', 'video:director', 'video:writer', 'video:tag',
      'og:video:actor', 'og:video:director', 'og:video:writer', 'og:video:tag',
    ].forEach((property) => {
      assert.ok(fields.find((field) => field.property.toLowerCase() === property && field.multiple));
    });
  });

  it('keeps Open Graph video aliases mapped to the same result field', function () {
    assert.deepStrictEqual(
      fields
        .filter((field) => field.property === 'og:video' || field.property === 'og:video:url')
        .map((field) => ({ property: field.property, fieldName: field.fieldName, multiple: field.multiple })),
      [
        { property: 'og:video', fieldName: 'ogVideoProperty', multiple: true },
        { property: 'og:video:url', fieldName: 'ogVideoProperty', multiple: true },
      ],
    );
  });

  it('maps payment and app-link fields without changing their namespaces', function () {
    const expectedFields = [
      ['payment:description', 'paymentDescription', false],
      ['payment:expires_at', 'paymentExpiresAt', false],
      ['al:ios:url', 'alIosUrl', false],
      ['al:android:package', 'alAndroidPackage', false],
      ['al:web:should_fallback', 'alWebShouldFallback', false],
    ] as const;

    expectedFields.forEach(([property, fieldName, multiple]) => {
      assert.ok(fields.find((field) => (
        field.property === property
        && field.fieldName === fieldName
        && field.multiple === multiple
      )), `missing field definition for ${property}`);
    });
  });

  it('maps media metadata variants to their collection fields', function () {
    const imageFields = [
      ['og:image:url', 'ogImageURL'],
      ['og:image:secure_url', 'ogImageSecureURL'],
      ['og:image:width', 'ogImageWidth'],
      ['og:image:height', 'ogImageHeight'],
      ['og:image:type', 'ogImageType'],
      ['og:image:alt', 'ogImageAlt'],
    ] as const;

    imageFields.forEach(([property, fieldName]) => {
      assert.ok(fields.find((field) => (
        field.property === property
        && field.fieldName === fieldName
        && field.multiple
      )), `missing multiple image field definition for ${property}`);
    });

    assert.ok(fields.find((field) => (
      field.property === 'twitter:player:stream'
      && field.fieldName === 'twitterPlayerStream'
      && field.multiple
    )));
  });
});
