import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { mediaSetup } from '../../lib/media';

describe('media', function () {
  it('limits each formatted media collection to 10 entries', function () {
    const urls = Array.from({ length: 12 }, (_, index) => `https://test.com/image-${index}.png`);

    const ogMedia = mediaSetup({
      ogImageProperty: urls,
      ogVideoProperty: urls,
      twitterImageProperty: urls,
      twitterPlayerProperty: urls,
      musicSongProperty: urls,
    });

    assert.strictEqual((ogMedia.ogImage).length, 10);
    assert.strictEqual((ogMedia.ogVideo).length, 10);
    assert.strictEqual((ogMedia.twitterImage).length, 10);
    assert.strictEqual((ogMedia.twitterPlayer).length, 10);
    assert.strictEqual((ogMedia.musicSong).length, 10);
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

  it('preserves primary and secure video URLs and removes raw media fields', function () {
    const ogMedia = mediaSetup({
      ogVideoSecureURL: ['https://test.com/video.mp4'],
      ogVideoProperty: ['http://test.com/video.mp4'],
      ogVideoWidth: ['640'],
      ogVideoHeight: ['360'],
      twitterImageSrc: ['https://test.com/twitter.png'],
      musicSongUrl: ['https://test.com/song.mp3'],
    });

    assert.deepStrictEqual((ogMedia.ogVideo), [{
      url: 'http://test.com/video.mp4',
      secureUrl: 'https://test.com/video.mp4',
      width: '640',
      height: '360',
    }]);
    assert.deepStrictEqual((ogMedia.twitterImage), [{
      url: 'https://test.com/twitter.png',
    }]);
    assert.deepStrictEqual((ogMedia.musicSong), [{
      url: 'https://test.com/song.mp3',
    }]);
    assert.strictEqual(Object.hasOwn((ogMedia), 'ogVideoSecureURL'), false);
    assert.strictEqual(Object.hasOwn((ogMedia), 'twitterImageSrc'), false);
    assert.strictEqual(Object.hasOwn((ogMedia), 'musicSongUrl'), false);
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

  it('has a .gif images and twitter images', function () {
    const ogMedia = mediaSetup({
      ogImageProperty: ['http://test.com/logo_one.png', 'http://test.com/logo_two.gif'],
      ogImageType: ['image/png', 'image/gif'],
      ogImageWidth: ['300', '600'],
      ogImageHeight: ['300', '600'],
      twitterImageProperty: ['http://test.com/logo_two.gif', 'http://test.com/logo_one.png'],
      twitterImageAlt: ['image/gif', 'image/png'],
      twitterImageWidth: ['300', '600'],
      twitterImageHeight: ['300', '600'],
    });

    assert.deepStrictEqual((ogMedia.ogImage), [{
      url: 'http://test.com/logo_two.gif',
      type: 'image/gif',
      width: '600',
      height: '600',
    }, {
      url: 'http://test.com/logo_one.png',
      type: 'image/png',
      width: '300',
      height: '300',
    }]);

    assert.deepStrictEqual((ogMedia.twitterImage), [{
      url: 'http://test.com/logo_two.gif',
      alt: 'image/gif',
      width: '300',
      height: '300',
    }, {
      url: 'http://test.com/logo_one.png',
      alt: 'image/png',
      width: '600',
      height: '600',
    }]);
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
      twitterPlayerStream: ['image/png'],
      twitterPlayerWidth: ['300'],
      twitterPlayerHeight: ['300'],
    });

    assert.deepStrictEqual((ogMedia), {});
  });

  it('has music:song', function () {
    const ogMedia = mediaSetup({
      musicSongProperty: ['http://test.com/songurl'],
      musicSongTrack: ['1'],
      musicSongDisc: ['1'],
    });

    assert.deepStrictEqual((ogMedia.musicSong), [{
      url: 'http://test.com/songurl',
      track: '1',
      disc: '1',
    }]);
  });

  it('has music:song but falls back to musicSongUrl', function () {
    const ogMedia = mediaSetup({
      musicSongUrl: ['http://test.com/songurlTwo'],
      musicSongTrack: ['1'],
      musicSongDisc: ['1'],
    });

    assert.deepStrictEqual((ogMedia.musicSong), [{
      url: 'http://test.com/songurlTwo',
      track: '1',
      disc: '1',
    }]);
  });

  it('has music:song but no track/disc', function () {
    const ogMedia = mediaSetup({
      musicSongProperty: ['http://test.com/songurl'],
    });

    assert.deepStrictEqual((ogMedia.musicSong), [{
      url: 'http://test.com/songurl',
    }]);
  });

  it('has multiple music:songs', function () {
    const ogMedia = mediaSetup({
      musicSongProperty: ['http://test.com/songurl', 'http://test.com/songurl3', 'http://test.com/songurl2', ''],
      musicSongTrack: ['1', '2', '4', ''],
      musicSongDisc: ['1', '2', '1', ''],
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

  it('has more than 10 images', function () {
    const ogMedia = mediaSetup({
      ogImageProperty: ['http://test.com/logo1.png', 'http://test.com/logo2.png', 'http://test.com/logo3.png', 'http://test.com/logo4.png', 'http://test.com/logo5.png', 'http://test.com/logo6.png', 'http://test.com/logo7.png', 'http://test.com/logo8.png', 'http://test.com/logo9.png', 'http://test.com/logo10.png', 'http://test.com/logo11.png'],
      ogImageType: ['image/png', 'image/png', 'image/png', 'image/png', 'image/png', 'image/png', 'image/png', 'image/png', 'image/png', 'image/png', 'image/png'],
      ogImageWidth: ['300', '300', '300', '300', '300', '300', '300', '300', '300', '300', '300'],
      ogImageHeight: ['300', '300', '300', '300', '300', '300', '300', '300', '300', '300', '300'],
    });

    assert.deepStrictEqual((ogMedia.ogImage), [
      {
        url: 'http://test.com/logo1.png',
        width: '300',
        height: '300',
        type: 'image/png',
      },
      {
        url: 'http://test.com/logo2.png',
        width: '300',
        height: '300',
        type: 'image/png',
      },
      {
        url: 'http://test.com/logo3.png',
        width: '300',
        height: '300',
        type: 'image/png',
      },
      {
        url: 'http://test.com/logo4.png',
        width: '300',
        height: '300',
        type: 'image/png',
      },
      {
        url: 'http://test.com/logo5.png',
        width: '300',
        height: '300',
        type: 'image/png',
      },
      {
        url: 'http://test.com/logo6.png',
        width: '300',
        height: '300',
        type: 'image/png',
      },
      {
        url: 'http://test.com/logo7.png',
        width: '300',
        height: '300',
        type: 'image/png',
      },
      {
        url: 'http://test.com/logo8.png',
        width: '300',
        height: '300',
        type: 'image/png',
      },
      {
        url: 'http://test.com/logo9.png',
        width: '300',
        height: '300',
        type: 'image/png',
      },
      {
        url: 'http://test.com/logo10.png',
        width: '300',
        height: '300',
        type: 'image/png',
      },
    ]);
  });
});
