import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import ogs from '../../index';
import {
  isBoolean, isDateTime, isEnum, isFloat, isInteger, isString, isURL, isValidOpenGraphProperty,
} from '../../lib/openGraphValidation';

describe('Open Graph literal validation', function () {
  it('validates booleans without coercion', function () {
    for (const value of ['true', 'false', '1', '0']) assert.equal(isBoolean(value), true, value);
    for (const value of ['', 'True', '2', ' true', '1\n']) assert.equal(isBoolean(value), false, value);
  });

  it('rejects non-string values passed to string-based validators', function () {
    const nonStrings = [null, undefined, 1, true, {}, []] as unknown as string[];
    for (const value of nonStrings) {
      assert.equal(isInteger(value), false);
      assert.equal(isFloat(value), false);
      assert.equal(isString(value), false);
      assert.equal(isURL(value), false);
      assert.equal(isDateTime(value), false);
      assert.equal(isValidOpenGraphProperty('og:title', value), false);
    }
  });

  it('routes property values through the appropriate direct validators', function () {
    assert.equal(isValidOpenGraphProperty('og:determiner', 'auto'), true);
    assert.equal(isValidOpenGraphProperty('og:determiner', 'something'), false);
    assert.equal(isValidOpenGraphProperty('profile:gender', 'female'), true);
    assert.equal(isValidOpenGraphProperty('profile:gender', 'unknown'), false);
    assert.equal(isValidOpenGraphProperty('payment:status', 'PAID'), true);
    assert.equal(isValidOpenGraphProperty('payment:status', 'paid'), false);

    assert.equal(isValidOpenGraphProperty('og:url', 'https://example.com'), true);
    assert.equal(isValidOpenGraphProperty('twitter:url', 'mailto:test@example.com'), false);
    assert.equal(isValidOpenGraphProperty('article:published_time', '2000-02-29'), true);
    assert.equal(isValidOpenGraphProperty('article:published_time', '1900-02-29'), false);
    assert.equal(isValidOpenGraphProperty('payment:amount', '-12.5e2'), true);
    assert.equal(isValidOpenGraphProperty('payment:amount', 'Infinity'), false);
    assert.equal(isValidOpenGraphProperty('og:title', 'anything'), true);
  });

  it('validates signed 32-bit integers', function () {
    for (const value of ['0', '-0', '+12', '-2147483648', '2147483647']) assert.equal(isInteger(value), true, value);
    for (const value of ['', '2147483648', '-2147483649', '1.0', '1e2', ' 1', '1\n']) {
      assert.equal(isInteger(value), false, value);
    }
  });

  it('validates protocol integer properties as positive 32-bit integers', function () {
    const groups = [
      {
        properties: ['music:duration', 'video:duration', 'og:video:duration'],
        belowMinimum: ['0.5'],
      },
      {
        properties: [
          'music:album:disc', 'music:album:track', 'music:song:disc', 'music:song:track',
          'music:album:song:disc', 'music:album:song:track',
        ],
        belowMinimum: [],
      },
      {
        properties: [
          'og:image:width', 'og:image:height', 'og:video:width', 'og:video:height',
          'twitter:image:width', 'twitter:image:height', 'twitter:player:width', 'twitter:player:height',
        ],
        belowMinimum: [],
      },
    ];
    for (const { properties, belowMinimum } of groups) {
      for (const property of properties) {
        for (const value of ['1', '2147483647', '+12', '001']) {
          assert.equal(isValidOpenGraphProperty(property, value), true, `${property}: ${value}`);
        }
        for (const value of ['', '0', '-1', '1.5', '1.0', '1e2', '2147483648', '1\n', ...belowMinimum]) {
          assert.equal(isValidOpenGraphProperty(property, value), false, `${property}: ${JSON.stringify(value)}`);
        }
      }
    }
  });

  it('validates MIME type names for all media types', function () {
    const valid = [
      'image/jpeg', 'video/mp4', 'audio/mpeg', 'APPLICATION/VND.Example+JSON',
      'application/x-example', 'a!#$&^_.+-/b!#$&^_.+-', `${'a'.repeat(127)}/${'b'.repeat(127)}`,
    ];
    const invalid = [
      '', 'jpeg', 'image', 'image/', '/jpeg', 'image//jpeg', 'image/jpeg/extra',
      ' image/jpeg', 'image/jpeg ', 'image /jpeg', 'image/jp eg', 'image/jpeg\n',
      'image/jpeg\r', 'image/jpeg\t', 'image/jpeg\u0000', 'image/jpeg\u007f',
      'image/jpeg\u2028', 'image/jpeg; charset=utf-8', 'image/*', '.image/jpeg', 'image/+jpeg',
      `${'a'.repeat(128)}/jpeg`, `image/${'b'.repeat(128)}`,
    ];
    for (const property of ['og:image:type', 'og:video:type', 'og:audio:type']) {
      for (const value of valid) assert.equal(isValidOpenGraphProperty(property, value), true, `${property}: ${value}`);
      for (const value of invalid) {
        assert.equal(isValidOpenGraphProperty(property, value), false, `${property}: ${JSON.stringify(value)}`);
      }
    }
  });

  it('filters invalid media MIME types only in strict mode without shifting them to other roots', async function () {
    const types = ['jpeg', 'image/', 'video/mp4', 'application/vnd.example+json'];
    const html = ['image', 'video', 'audio'].flatMap((media) => types.map((value, index) => `
      <meta property="og:${media}" content="https://example.com/${media}/${index}">
      <meta property="og:${media}:type" content="${value}">
    `)).join('');
    const defaults = await ogs({ html, onlyGetOpenGraphInfo: true });
    const disabled = await ogs({ html, onlyGetOpenGraphInfo: true, openGraphValidation: { strict: false } });
    const strict = await ogs({ html, onlyGetOpenGraphInfo: true, openGraphValidation: { strict: true } });
    assert.deepEqual(disabled.result, defaults.result);
    for (const media of ['image', 'video', 'audio'] as const) {
      const field = media === 'image' ? 'ogImage' : media === 'video' ? 'ogVideo' : 'ogAudio';
      assert.deepEqual(defaults.result[field], types.map((type, index) => ({
        url: `https://example.com/${media}/${index}`, type,
      })));
      assert.deepEqual(strict.result[field], types.map((type, index) => ({
        url: `https://example.com/${media}/${index}`,
        ...(index >= 2 ? { type } : {}),
      })));
    }
    assert.equal(defaults.result.ogAudioType, 'jpeg');
    assert.equal(strict.result.ogAudioType, 'video/mp4');
  });

  it('filters invalid music numbers only in strict mode and preserves their associated roots', async function () {
    const values = ['0', '-1', '1.5', '2147483648', '1', '12'];
    const html = values.map((value, index) => `
      <meta property="music:album" content="album-${index}">
      <meta property="music:album:disc" content="${value}">
      <meta property="music:album:track" content="${value}">
      <meta property="music:album:song" content="nested-${index}">
      <meta property="music:album:song:disc" content="${value}">
      <meta property="music:album:song:track" content="${value}">
      <meta property="music:song" content="song-${index}">
      <meta property="music:song:disc" content="${value}">
      <meta property="music:song:track" content="${value}">
    `).join('');
    const defaults = await ogs({ html, onlyGetOpenGraphInfo: true });
    const disabled = await ogs({ html, onlyGetOpenGraphInfo: true, openGraphValidation: { strict: false } });
    const strict = await ogs({ html, onlyGetOpenGraphInfo: true, openGraphValidation: { strict: true } });
    assert.deepEqual(disabled.result, defaults.result);
    for (const [result, isStrict] of [[defaults.result, false], [strict.result, true]] as const) {
      assert.deepEqual(result.musicAlbum, values.map((value, index) => {
        const numbers = !isStrict || index >= 4 ? { disc: value, track: value } : {};
        return { url: `album-${index}`, ...numbers, songs: [{ url: `nested-${index}`, ...numbers }] };
      }));
      assert.deepEqual(result.musicSong?.toSorted((a, b) => a.url.localeCompare(b.url)), values.map((value, index) => ({
        url: `song-${index}`,
        ...(!isStrict || index >= 4 ? { disc: value, track: value } : {}),
      })));
    }
  });

  it('filters invalid media dimensions only in strict mode without shifting them to other roots', async function () {
    const dimensions = ['0', '-1', '1.5', 'abc', '640'];
    const html = ['image', 'video'].flatMap((media) => dimensions.map((value, index) => `
      <meta property="og:${media}" content="https://example.com/${media}/${index}">
      <meta property="og:${media}:width" content="${value}">
      <meta property="og:${media}:height" content="${value}">
    `)).join('');
    const defaults = await ogs({ html, onlyGetOpenGraphInfo: true });
    const disabled = await ogs({ html, onlyGetOpenGraphInfo: true, openGraphValidation: { strict: false } });
    const strict = await ogs({ html, onlyGetOpenGraphInfo: true, openGraphValidation: { strict: true } });
    assert.deepEqual(disabled.result, defaults.result);
    for (const media of ['image', 'video'] as const) {
      const field = media === 'image' ? 'ogImage' : 'ogVideo';
      assert.deepEqual(defaults.result[field], dimensions.map((value, index) => ({
        url: `https://example.com/${media}/${index}`, width: value, height: value,
      })));
      assert.deepEqual(strict.result[field], dimensions.map((value, index) => ({
        url: `https://example.com/${media}/${index}`,
        ...(value === '640' ? { width: value, height: value } : {}),
      })));
    }
  });

  it('validates finite decimal and exponent floats', function () {
    for (const value of ['1.234', '-1.234', '1.2e3', '-1.2e3', '7E-10', '.5', '1.', '+0']) {
      assert.equal(isFloat(value), true, value);
    }
    for (const value of ['', 'NaN', 'Infinity', '1e9999', '1e', '1,234', ' 1', '1\n']) {
      assert.equal(isFloat(value), false, value);
    }
  });

  it('validates ISO calendar dates and times, including calendar boundaries', function () {
    for (const value of [
      '2024-02-29', '20240229', '2024-02-29T12:30', '20240229T123045Z',
      '2024-02-29T12:30:45.123+05:30', '2024-02-29T12:30:45,2-0800', '2024-02-29T24:00Z',
    ]) assert.equal(isDateTime(value), true, value);
    for (const value of [
      '', '2023-02-29', '1900-02-29', '2024-04-31', '2024-13-01', '2024-00-01',
      '2024-01-01T25:00Z', '2024-01-01T24:01Z', '2024-01-01T10:60Z',
      '2024-01-01T10:30:60Z', '2024-01-01T10:30+24:00', '2024-01-01T10:30+01:60',
      '2024-01-01 10:30', '2024-01-01\n', 'not a date',
    ]) assert.equal(isDateTime(value), false, value);
  });

  it('accepts absolute HTTP(S) URLs and rejects malformed or other URLs', function () {
    for (const value of ['https://example.com/a', 'http://localhost:3000/', 'HTTPS://foo_bar.example./']) {
      assert.equal(isURL(value), true, value);
    }
    for (const value of ['', 'ftp://example.com', '/relative', '//example.com', 'http:example.com',
      'https://', 'https://example.com:99999', 'https://example.com/a b', 'https://example.com/\u0000',
      'https://example.com/\ud800', 'https://example.com/%xx']) {
      assert.equal(isURL(value), false, value);
    }
  });

  it('validates og:url and twitter:url in strict mode', async function () {
    const html = `
      <meta property="og:url" content="https://example.com/valid-og">
      <meta name="twitter:url" content="javascript:alert(1)">
      <meta name="twitter:url" content="https://example.com/valid-twitter">
    `;
    const strict = await ogs({
      html,
      onlyGetOpenGraphInfo: true,
      openGraphValidation: { strict: true },
    });
    assert.equal(strict.result.ogUrl, 'https://example.com/valid-og');
    assert.equal(strict.result.twitterUrl, 'https://example.com/valid-twitter');
  });

  it('validates Unicode strings and bounded enums', function () {
    for (const value of ['', '你好 🌍', 'café\nnext']) assert.equal(isString(value), true, value);
    for (const value of ['\ud800', '\udc00', '\u001b']) assert.equal(isString(value), false);
    for (const values of [
      ['a', 'an', 'the', '', 'auto'],
      ['male', 'female'],
      ['PENDING', 'PAID', 'FAILED', 'EXPIRED'],
    ]) {
      for (const value of values) assert.equal(isEnum(value, values), true, value);
      assert.equal(isEnum('invalid', values), false);
    }
  });

  it('validates the full locale format for both locale properties', function () {
    for (const property of ['og:locale', 'og:locale:alternate']) {
      for (const value of ['en_US', 'fr_FR', 'eng_US', 'EN_us']) {
        assert.equal(isValidOpenGraphProperty(property, value), true, `${property}: ${value}`);
      }
      for (const value of [
        '', 'en', 'en_', '_US', 'e_US', 'engl_US', 'en_U', 'en_USA',
        'en-US', 'en__US', 'en US', '1n_US', 'en_U1', ' en_US', 'en_US ',
        'en_US_extra', 'en_US\n', 'en_US\r', 'en_US\u2028',
      ]) {
        assert.equal(isValidOpenGraphProperty(property, value), false, `${property}: ${JSON.stringify(value)}`);
      }
    }
  });

  it('filters invalid locales only in strict mode and retains valid alternatives', async function () {
    const html = `
      <meta property="og:locale" content="en-US">
      <meta property="og:locale" content="en_US">
      <meta property="og:locale:alternate" content="fr_FR">
      <meta property="og:locale:alternate" content="en">
      <meta property="og:locale:alternate" content="eng_US">
    `;
    const defaults = await ogs({ html, onlyGetOpenGraphInfo: true });
    const disabled = await ogs({ html, onlyGetOpenGraphInfo: true, openGraphValidation: { strict: false } });
    assert.deepEqual(disabled.result, defaults.result);
    assert.equal(defaults.result.ogLocale, 'en-US');
    assert.deepEqual(defaults.result.ogLocaleAlternate, ['fr_FR', 'en', 'eng_US']);

    const strict = await ogs({ html, onlyGetOpenGraphInfo: true, openGraphValidation: { strict: true } });
    assert.equal(strict.result.ogLocale, 'en_US');
    assert.deepEqual(strict.result.ogLocaleAlternate, ['fr_FR', 'eng_US']);

    const fallback = await ogs({
      html: '<html lang="en"><head><meta property="og:locale" content="en-US"></head></html>',
      openGraphValidation: { strict: true },
    });
    assert.equal(fallback.result.ogLocale, 'en');
  });

  it('validates every supported enum value during extraction', async function () {
    for (const [property, field, values] of [
      ['og:determiner', 'ogDeterminer', ['a', 'an', 'the', '', 'auto']],
      ['profile:gender', 'profileGender', ['male', 'female']],
      ['payment:status', 'paymentStatus', ['PENDING', 'PAID', 'FAILED', 'EXPIRED']],
    ] as const) {
      for (const value of values) {
        const { result } = await ogs({
          html: `<meta property="${property}" content="${value}">`,
          onlyGetOpenGraphInfo: true,
          openGraphValidation: { strict: true },
        });
        assert.equal(result[field], value);
      }
    }
  });

  it('omits invalid priority values in strict mode but preserves them by default', async function () {
    const html = `
      <meta property="og:determiner" content="some">
      <meta property="profile:gender" content="other">
      <meta property="payment:status" content="paid">
      <meta property="payment:amount" content="1e9999">
      <meta property="payment:expires_at" content="bad">
      <meta property="payment:success_url" content="ftp://example.com">
      <meta property="music:duration" content="0">
      <meta property="video:duration" content="2147483648">
      <meta property="article:published_time" content="2023-02-29">
      <meta property="article:modified_time" content="yesterday">
      <meta property="article:expiration_time" content="tomorrow">
      <meta property="music:release_date" content="invalid">
      <meta property="book:release_date" content="invalid">
      <meta property="video:release_date" content="invalid">
      <meta property="og:image:url" content="ftp://example.com/image">
      <meta property="og:video:url" content="/video">
      <meta property="og:audio:url" content="javascript:alert(1)">
    `;
    const defaults = await ogs({ html, onlyGetOpenGraphInfo: true });
    const disabled = await ogs({ html, onlyGetOpenGraphInfo: true, openGraphValidation: { strict: false } });
    assert.deepEqual(disabled.result, defaults.result);
    assert.equal(defaults.result.paymentAmount, '1e9999');
    assert.equal(defaults.result.ogVideoDuration, '2147483648');
    assert.equal(defaults.result.ogImage?.[0].url, 'ftp://example.com/image');
    assert.equal(defaults.result.ogVideo?.[0].url, '/video');
    assert.equal(defaults.result.ogAudio?.[0].url, 'javascript:alert(1)');
    const strict = await ogs({ html, onlyGetOpenGraphInfo: true, openGraphValidation: { strict: true } });
    assert.deepEqual(strict.result, { success: true });
  });

  it('keeps valid values as strings and accepts later valid scalar tags', async function () {
    const { result } = await ogs({
      html: `
        <meta property="payment:amount" content="bad">
        <meta property="payment:amount" content="1.20e2">
        <meta property="music:duration" content="12">
        <meta property="video:duration" content="60">
        <meta property="video:release_date" content="2024-02-29">
        <meta property="article:published_time" content="2024-02-29T10:15Z">
        <meta property="og:title" content="こんにちは 🌍">
      `,
      onlyGetOpenGraphInfo: true,
      openGraphValidation: { strict: true },
    });
    assert.equal(result.paymentAmount, '1.20e2');
    assert.equal(result.musicDuration, '12');
    assert.equal(result.ogVideoDuration, '60');
    assert.equal(result.ogVideoReleaseDate, '2024-02-29');
    assert.equal(result.articlePublishedTime, '2024-02-29T10:15Z');
    assert.equal(result.ogTitle, 'こんにちは 🌍');
  });

  it('retains valid dates and media URLs in strict mode', async function () {
    const { result } = await ogs({
      html: `
        <meta property="music:release_date" content="2024-02-29">
        <meta property="book:release_date" content="2024-02-29">
        <meta property="article:modified_time" content="2024-02-29T10:15Z">
        <meta property="article:expiration_time" content="2025-02-28">
        <meta property="og:image:url" content="http://example.com/image">
        <meta property="og:image:secure_url" content="https://example.com/image">
        <meta property="og:video:url" content="http://example.com/video">
        <meta property="og:video:secure_url" content="https://example.com/video">
        <meta property="og:audio:url" content="http://example.com/audio">
        <meta property="og:audio:secure_url" content="https://example.com/audio">
      `,
      onlyGetOpenGraphInfo: true,
      openGraphValidation: { strict: true },
    });
    assert.equal(result.musicReleaseDate, '2024-02-29');
    assert.equal(result.bookReleaseDate, '2024-02-29');
    assert.equal(result.articleModifiedTime, '2024-02-29T10:15Z');
    assert.equal(result.articleExpirationTime, '2025-02-28');
    assert.deepEqual(result.ogImage, [{ url: 'http://example.com/image', secureUrl: 'https://example.com/image' }]);
    assert.deepEqual(result.ogVideo, [{ url: 'http://example.com/video', secureUrl: 'https://example.com/video' }]);
    assert.deepEqual(result.ogAudio, [{ url: 'http://example.com/audio', secureUrl: 'https://example.com/audio' }]);
  });

  it('does not attach structured properties of invalid media roots to earlier roots', async function () {
    const { result } = await ogs({
      html: `
        <meta property="og:image" content="https://example.com/a">
        <meta property="og:image" content="bad">
        <meta property="og:image:secure_url" content="https://example.com/wrong">
        <meta property="og:image:alt" content="wrong">
        <meta property="og:image" content="https://example.com/b">
        <meta property="og:image:secure_url" content="ftp://example.com/b">
        <meta property="og:video" content="https://example.com/a">
        <meta property="og:video" content="">
        <meta property="og:video:secure_url" content="https://example.com/wrong">
        <meta property="og:audio" content="https://example.com/a">
        <meta property="og:audio" content="bad">
        <meta property="og:audio:secure_url" content="https://example.com/wrong">
        <meta property="og:audio:url" content="https://example.com/a">
        <meta property="og:audio:secure_url" content="ftp://example.com/wrong">
      `,
      onlyGetOpenGraphInfo: true,
      openGraphValidation: { strict: true },
    });
    assert.deepEqual(result.ogImage, [{ url: 'https://example.com/a' }, { url: 'https://example.com/b' }]);
    assert.deepEqual(result.ogVideo, [{ url: 'https://example.com/a' }]);
    assert.deepEqual(result.ogAudio, [{ url: 'https://example.com/a' }, { url: 'https://example.com/a' }]);
    assert.equal(result.ogAudioSecureURL, undefined);
  });

  it('does not filter custom metadata or ordinary fallback values', async function () {
    const { result } = await ogs({
      html: '<meta property="payment:amount" content="bad"><audio src="/fallback.mp3"></audio>',
      customMetaTags: [{ property: 'payment:amount', fieldName: 'amount', multiple: false }],
      openGraphValidation: { strict: true },
    });
    assert.equal(result.paymentAmount, undefined);
    assert.deepEqual(result.customMetaTags, { amount: 'bad' });
    assert.deepEqual(result.ogAudio, [{ url: '/fallback.mp3' }]);
  });
});
