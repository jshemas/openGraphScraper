import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { mediaSetup } from '../../lib/media';

describe('media', function () {
  it('limits each formatted media collection to 10 entries', function () {
    const urls = Array.from({ length: 12 }, (_, index) => `https://test.com/media-${index}.png`);
    const ogMedia = mediaSetup({
      ogImageProperty: urls,
      ogVideoProperty: urls,
      twitterImageProperty: urls,
      twitterPlayerProperty: urls,
      musicSong: urls.map((url) => ({ url })),
    });

    assert.strictEqual(ogMedia.ogImage?.length, 10);
    assert.strictEqual(ogMedia.ogVideo?.length, 10);
    assert.strictEqual(ogMedia.twitterImage?.length, 10);
    assert.strictEqual(ogMedia.twitterPlayer?.length, 10);
    assert.strictEqual(ogMedia.musicSong?.length, 10);
  });

  it('limits each album song collection independently', function () {
    const songs = Array.from({ length: 12 }, (_, index) => ({ url: `song-${index}` }));
    const result = mediaSetup({
      musicAlbum: [{ url: 'first', songs }, { url: 'second', songs }],
    });

    assert.strictEqual(result.musicAlbum?.[0].songs?.length, 10);
    assert.strictEqual(result.musicAlbum?.[1].songs?.length, 10);
    assert.strictEqual(result.musicAlbum?.[1].songs?.[9].url, 'song-9');
  });

  it('keeps duplicate media entries while filtering empty URLs', function () {
    const duplicateUrl = 'https://test.com/duplicate.png';
    const result = mediaSetup({
      ogImageProperty: [duplicateUrl, '', duplicateUrl],
      musicSong: [{ url: duplicateUrl }, { url: '' }, { url: duplicateUrl }],
    });

    assert.deepStrictEqual(result.ogImage?.map(({ url }) => url), [duplicateUrl, duplicateUrl]);
    assert.deepStrictEqual(result.musicSong?.map(({ url }) => url), [duplicateUrl, duplicateUrl]);
  });

  it('preserves audio entries and legacy scalars while filtering empty URLs', function () {
    const result = mediaSetup({
      ogAudio: [
        { url: '', type: 'audio/orphan' },
        { url: 'first', secureUrl: 'first secure', type: 'audio/first' },
        { url: 'second' },
        { url: 'first', type: 'audio/repeated' },
      ],
      ogAudioURL: 'first',
      ogAudioSecureURL: 'legacy secure',
      ogAudioType: 'audio/legacy',
    });

    assert.deepStrictEqual(result.ogAudio, [
      { url: 'first', secureUrl: 'first secure', type: 'audio/first' },
      { url: 'second' },
      { url: 'first', type: 'audio/repeated' },
    ]);
    assert.strictEqual(result.ogAudioURL, 'first');
    assert.strictEqual(result.ogAudioSecureURL, 'legacy secure');
    assert.strictEqual(result.ogAudioType, 'audio/legacy');
    assert.strictEqual(mediaSetup({ ogAudio: [{ url: '' }] }).ogAudio, undefined);
  });

  it('uses a secure-only audio URL without attaching an orphan type', function () {
    const result = mediaSetup({ ogAudioSecureURL: 'secure', ogAudioType: 'audio/orphan' });
    assert.deepStrictEqual(result.ogAudio, [{ url: 'secure', secureUrl: 'secure' }]);
    assert.strictEqual(result.ogAudioType, 'audio/orphan');
    assert.strictEqual(mediaSetup({ ogAudioType: 'audio/orphan' }).ogAudio, undefined);
  });

  it('filters empty URLs without shifting adjacent structured fields', function () {
    const ogMedia = mediaSetup({
      ogImageProperty: ['', 'https://test.com/second.png'],
      ogImageWidth: ['999', '200'],
      ogImageHeight: ['999', '100'],
    });

    assert.deepStrictEqual((ogMedia.ogImage), [{
      url: 'https://test.com/second.png',
      width: '200',
      height: '100',
    }]);
  });

  it('has images and twitter images', function () {
    const ogMedia = mediaSetup({
      ogImageProperty: ['http://test.com/logo.png'],
      ogImageType: ['image/png'],
      ogImageWidth: ['300'],
      ogImageHeight: ['300'],
      twitterImageProperty: ['http://test.com/logo.png'],
      twitterImageAlt: ['image/png'],
      twitterImageWidth: ['300'],
      twitterImageHeight: ['300'],
    });

    assert.deepStrictEqual((ogMedia.ogImage), [{
      url: 'http://test.com/logo.png',
      width: '300',
      height: '300',
      type: 'image/png',
    }]);

    assert.deepStrictEqual((ogMedia.twitterImage), [{
      url: 'http://test.com/logo.png',
      width: '300',
      height: '300',
      alt: 'image/png',
    }]);
  });

  it('has twitter images but falls back to twitterImageSrc', function () {
    const ogMedia = mediaSetup({
      twitterImageSrc: ['http://test.com/logoTwo.png'],
      twitterImageAlt: ['image/png'],
      twitterImageWidth: ['300'],
      twitterImageHeight: ['300'],
    });

    assert.deepStrictEqual((ogMedia.twitterImage), [{
      url: 'http://test.com/logoTwo.png',
      width: '300',
      height: '300',
      alt: 'image/png',
    }]);
  });

  it('has image/twitterImage but no type/height/width', function () {
    const ogMedia = mediaSetup({
      ogImageProperty: ['http://test.com/logo.png'],
      twitterImageProperty: ['http://test.com/logo.png'],
    });

    assert.deepStrictEqual((ogMedia.ogImage), [{
      url: 'http://test.com/logo.png',
    }]);

    assert.deepStrictEqual((ogMedia.twitterImage), [{
      url: 'http://test.com/logo.png',
    }]);
  });

  it('has images and twitter images without property', function () {
    const ogMedia = mediaSetup({
      ogImageType: ['image/png'],
      ogImageWidth: ['300'],
      ogImageHeight: ['300'],
      twitterImageAlt: ['image/png'],
      twitterImageWidth: ['300'],
      twitterImageHeight: ['300'],
    });

    assert.deepStrictEqual((ogMedia), {});
  });

  it('has image with ogImageSecureURL/ogImageURL/ogImageProperty', function () {
    const ogMedia = mediaSetup({
      ogImageSecureURL: ['https://test.com/logo.png'],
      ogImageURL: ['http://test.com/logoTwo.png'],
      ogImageProperty: ['http://test.com/logo.png'],
      ogImageType: ['image/png'],
      ogImageWidth: ['300'],
      ogImageHeight: ['300'],
    });

    assert.deepStrictEqual((ogMedia.ogImage), [{
      url: 'http://test.com/logo.png',
      secureUrl: 'https://test.com/logo.png',
      width: '300',
      height: '300',
      type: 'image/png',
    }]);
  });

  it('prefers a secure image URL when no og:image property is present', function () {
    const ogMedia = mediaSetup({
      ogImageURL: ['http://test.com/fallback.png'],
      ogImageSecureURL: ['https://test.com/secure.png'],
    });

    assert.deepStrictEqual(ogMedia.ogImage, [{
      url: 'https://test.com/secure.png',
      secureUrl: 'https://test.com/secure.png',
    }]);
  });

  it('preserves primary and secure video URLs and removes raw media fields', function () {
    const ogMedia = mediaSetup({
      ogVideoSecureURL: ['https://test.com/video.mp4'],
      ogVideoProperty: ['http://test.com/video.mp4'],
      ogVideoWidth: ['640'],
      ogVideoHeight: ['360'],
      ogVideoAlt: ['Video description'],
      twitterImageSrc: ['https://test.com/twitter.png'],
      musicSong: [{ url: 'https://test.com/song.mp3' }],
    });

    assert.deepStrictEqual((ogMedia.ogVideo), [{
      url: 'http://test.com/video.mp4',
      secureUrl: 'https://test.com/video.mp4',
      width: '640',
      height: '360',
      alt: 'Video description',
    }]);
    assert.deepStrictEqual((ogMedia.twitterImage), [{
      url: 'https://test.com/twitter.png',
    }]);
    assert.deepStrictEqual((ogMedia.musicSong), [{
      url: 'https://test.com/song.mp3',
    }]);
    assert.strictEqual(Object.hasOwn((ogMedia), 'ogVideoSecureURL'), false);
    assert.strictEqual(Object.hasOwn((ogMedia), 'ogVideoAlt'), false);
    assert.strictEqual(Object.hasOwn((ogMedia), 'twitterImageSrc'), false);
  });

  it('has image with ogImageURL/ogImageProperty', function () {
    const ogMedia = mediaSetup({
      ogImageURL: ['http://test.com/logoTwo.png'],
      ogImageProperty: ['http://test.com/logo.png'],
      ogImageType: ['image/png'],
      ogImageWidth: ['300'],
      ogImageHeight: ['300'],
    });

    assert.deepStrictEqual((ogMedia.ogImage), [{
      url: 'http://test.com/logo.png',
      width: '300',
      height: '300',
      type: 'image/png',
    }]);
  });

  it('has image with ogImageURL', function () {
    const ogMedia = mediaSetup({
      ogImageURL: ['http://test.com/logoTwo.png'],
      ogImageType: ['image/png'],
      ogImageWidth: ['300'],
      ogImageHeight: ['300'],
    });

    assert.deepStrictEqual((ogMedia.ogImage), [{
      url: 'http://test.com/logoTwo.png',
      width: '300',
      height: '300',
      type: 'image/png',
    }]);
  });

  it('has many images and twitter images', function () {
    const ogMedia = mediaSetup({
      ogImageProperty: ['http://test.com/logo_one.png', 'http://test.com/logo_two.png', 'http://test.com/logo_three.png', ''],
      ogImageType: ['image/png', 'image/png', 'image/png'],
      ogImageWidth: ['300'],
      ogImageHeight: ['300'],
      twitterImageProperty: ['http://test.com/logo_one.png', 'http://test.com/logo_two.png', 'http://test.com/logo_three.png', ''],
      twitterImageAlt: ['image/png', 'image/png', 'image/png'],
      twitterImageWidth: ['300'],
      twitterImageHeight: ['300'],
    });

    assert.deepStrictEqual((ogMedia.ogImage), [{
      url: 'http://test.com/logo_one.png',
      width: '300',
      height: '300',
      type: 'image/png',
    }, {
      url: 'http://test.com/logo_two.png',
      type: 'image/png',
    }, {
      url: 'http://test.com/logo_three.png',
      type: 'image/png',
    }]);

    assert.deepStrictEqual((ogMedia.twitterImage), [{
      url: 'http://test.com/logo_one.png',
      width: '300',
      height: '300',
      alt: 'image/png',
    }, {
      url: 'http://test.com/logo_two.png',
      alt: 'image/png',
    }, {
      url: 'http://test.com/logo_three.png',
      alt: 'image/png',
    }]);
  });

  it('keeps images in input order regardless of extension or dimensions', function () {
    const ogMedia = mediaSetup({
      ogImageProperty: ['http://test.com/first.png', 'http://test.com/large.jpg', 'http://test.com/small.gif'],
      ogImageWidth: ['300', '1200', '20'],
      ogImageHeight: ['300', '600', '20'],
      twitterImageProperty: ['http://test.com/first.png', 'http://test.com/large.jpg', 'http://test.com/small.gif'],
      twitterImageWidth: ['300', '1200', '20'],
      twitterImageHeight: ['300', '600', '20'],
    });

    assert.deepStrictEqual((ogMedia.ogImage), [{
      url: 'http://test.com/first.png',
      width: '300',
      height: '300',
    }, {
      url: 'http://test.com/large.jpg',
      width: '1200',
      height: '600',
    }, {
      url: 'http://test.com/small.gif',
      width: '20',
      height: '20',
    }]);

    assert.deepStrictEqual((ogMedia.twitterImage), [{
      url: 'http://test.com/first.png',
      width: '300',
      height: '300',
    }, {
      url: 'http://test.com/large.jpg',
      width: '1200',
      height: '600',
    }, {
      url: 'http://test.com/small.gif',
      width: '20',
      height: '20',
    }]);
  });

  it('keeps videos and Twitter players in input order regardless of dimensions', function () {
    const urls = ['http://test.com/first.mp4', 'http://test.com/large.mp4', 'http://test.com/small.mp4'];
    const ogMedia = mediaSetup({
      ogVideoProperty: urls,
      ogVideoWidth: ['300', '1200', '20'],
      twitterPlayerProperty: urls,
      twitterPlayerWidth: ['300', '1200', '20'],
    });

    assert.deepStrictEqual(ogMedia.ogVideo, [
      { url: urls[0], width: '300' },
      { url: urls[1], width: '1200' },
      { url: urls[2], width: '20' },
    ]);
    assert.deepStrictEqual(ogMedia.twitterPlayer, [
      { url: urls[0], width: '300' },
      { url: urls[1], width: '1200' },
      { url: urls[2], width: '20' },
    ]);
  });

  it('has no image or video', function () {
    const ogMedia = mediaSetup({
      ogTitle: 'test site',
      ogType: 'website',
      ogUrl: 'http://test.com/',
      ogDescription: 'stuff',
    });

    assert.deepStrictEqual((ogMedia.ogImage), undefined);
    assert.deepStrictEqual((ogMedia.twitterImage), undefined);
    assert.deepStrictEqual((ogMedia.ogVideo), undefined);
    assert.deepStrictEqual((ogMedia.twitterPlayer), undefined);
  });

  it('has video and twitter video', function () {
    const ogMedia = mediaSetup({
      ogVideoProperty: ['http://test.com/logo.png'],
      ogVideoType: ['image/png'],
      ogVideoWidth: ['300'],
      ogVideoHeight: ['300'],
      twitterPlayerProperty: ['http://test.com/logo.png'],
      twitterPlayerStream: ['image/png'],
      twitterPlayerWidth: ['300'],
      twitterPlayerHeight: ['300'],
    });

    assert.deepStrictEqual((ogMedia.ogVideo), [{
      url: 'http://test.com/logo.png',
      width: '300',
      height: '300',
      type: 'image/png',
    }]);

    assert.deepStrictEqual((ogMedia.twitterPlayer), [{
      url: 'http://test.com/logo.png',
      width: '300',
      height: '300',
      stream: 'image/png',
    }]);
  });

  it('has video/twitterVideo but no type/width/height', function () {
    const ogMedia = mediaSetup({
      ogVideoProperty: ['http://test.com/logo.png'],
      twitterPlayerProperty: ['http://test.com/logo.png'],
    });

    assert.deepStrictEqual((ogMedia.ogVideo), [{
      url: 'http://test.com/logo.png',
    }]);

    assert.deepStrictEqual((ogMedia.twitterPlayer), [{
      url: 'http://test.com/logo.png',
    }]);
  });

  it('has video and twitter video but with no property', function () {
    const ogMedia = mediaSetup({
      ogVideoType: ['image/png'],
      ogVideoWidth: ['300'],
      ogVideoHeight: ['300'],
      ogVideoSecureURL: ['https://test.com/video.mp4'],
      ogVideoAlt: ['Orphan'],
      twitterPlayerStream: ['image/png'],
      twitterPlayerWidth: ['300'],
      twitterPlayerHeight: ['300'],
    });

    assert.deepStrictEqual((ogMedia), {});
  });

  it('has multiple music:songs', function () {
    const ogMedia = mediaSetup({
      musicSong: [
        { url: 'http://test.com/songurl', track: '1', disc: '1' },
        { url: 'http://test.com/songurl3', track: '2', disc: '2' },
        { url: 'http://test.com/songurl2', track: '4', disc: '1' },
        { url: '' },
      ],
    });

    assert.deepStrictEqual((ogMedia.musicSong), [{
      url: 'http://test.com/songurl',
      track: '1',
      disc: '1',
    },
    {
      url: 'http://test.com/songurl2',
      track: '4',
      disc: '1',
    },
    {
      url: 'http://test.com/songurl3',
      track: '2',
      disc: '2',
    }]);
  });

  it('removes music songs and album songs when every URL is empty', function () {
    const result = mediaSetup({
      musicSong: [{ url: '' }],
      musicAlbum: [{ url: 'album', songs: [{ url: '' }] }, { url: 'empty-songs' }],
    });

    assert.strictEqual(result.musicSong, undefined);
    assert.strictEqual(Object.hasOwn(result.musicAlbum?.[0] ?? {}, 'songs'), false);
    assert.strictEqual(Object.hasOwn(result.musicAlbum?.[1] ?? {}, 'songs'), false);
  });

  it('keeps music songs stable when track metadata is missing', function () {
    const result = mediaSetup({
      musicSong: [
        { url: 'first' },
        { url: 'second', disc: '2' },
        { url: 'third', track: '3' },
      ],
    });

    assert.deepStrictEqual(result.musicSong?.map(({ url }) => url), ['first', 'second', 'third']);
  });

  it('has ogImageProperty/twitterImage/ogVideo/twitterPlayer', function () {
    const ogMedia = mediaSetup({
      ogImageProperty: ['http://test.com/logo.png'],
      ogImageType: ['image/png'],
      ogImageWidth: ['300'],
      ogImageHeight: ['300'],
      twitterImageProperty: ['http://test.com/logo.png'],
      twitterImageAlt: ['image/png'],
      twitterImageWidth: ['300'],
      twitterImageHeight: ['300'],
      ogVideoProperty: ['http://test.com/logo.png'],
      ogVideoType: ['image/png'],
      ogVideoWidth: ['300'],
      ogVideoHeight: ['300'],
      twitterPlayerProperty: ['http://test.com/logo.png'],
      twitterPlayerStream: ['image/png'],
      twitterPlayerWidth: ['300'],
      twitterPlayerHeight: ['300'],
    });

    assert.deepStrictEqual((ogMedia.ogImage), [{
      url: 'http://test.com/logo.png',
      width: '300',
      height: '300',
      type: 'image/png',
    }]);

    assert.deepStrictEqual((ogMedia.twitterImage), [{
      url: 'http://test.com/logo.png',
      width: '300',
      height: '300',
      alt: 'image/png',
    }]);

    assert.deepStrictEqual((ogMedia.ogVideo), [{
      url: 'http://test.com/logo.png',
      width: '300',
      height: '300',
      type: 'image/png',
    }]);

    assert.deepStrictEqual((ogMedia.twitterPlayer), [{
      url: 'http://test.com/logo.png',
      width: '300',
      height: '300',
      stream: 'image/png',
    }]);
  });

});
