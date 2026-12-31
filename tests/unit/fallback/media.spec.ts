import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { load } from 'cheerio';
import { fallback } from '../../../lib/fallback';

describe('fallback', function () {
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

    it('deduplicates itemprop, JSON-LD, poster, and document image URLs', function () {
      const $ = load(`
        <meta itemprop="image" content="/shared.jpg">
        <img itemprop="image" data-src="/itemprop.jpg" src="/placeholder.png">
        <script type="application/ld+json">
          {"image":["/shared.jpg","https://example.com/jsonld.png"]}
        </script>
        <video poster="/shared.jpg"></video>
        <img src="/itemprop.jpg">
        <img src="/pixel.gif" width="1" height="1">
      `);

      const ogObject = fallback({}, { url: 'https://example.com/article' }, $, '');

      assert.deepStrictEqual(
        ogObject.ogImage?.map((image) => image.url),
        [
          'https://example.com/shared.jpg',
          'https://example.com/itemprop.jpg',
          'https://example.com/jsonld.png',
        ],
      );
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
    it('does not replace an existing ogAudio value', function () {
      const data = {
        ogAudio: [{ url: 'https://example.com/existing.mp3', type: 'audio/mpeg' }],
      };
      const $ = load('<audio src="/fallback.mp3" type="audio/mpeg"></audio>');
      const ogObject = fallback(data, { url: 'https://example.com/page' }, $, '');

      assert.deepStrictEqual(ogObject.ogAudio, [
        { url: 'https://example.com/existing.mp3', type: 'audio/mpeg' },
      ]);
      assert.strictEqual(ogObject.ogAudioURL, undefined);
      assert.strictEqual(ogObject.ogAudioSecureURL, undefined);
    });

    it('deduplicates audio URLs, rejects unsafe schemes, and limits fallback results', function () {
      const links = Array.from({ length: 12 }, (_, index) => (
        `<a href="/track-${index}.mp3">Track ${index}</a>`
      ));
      const $ = load(`
        ${links.join('')}
        <a href="/track-0.mp3">Duplicate</a>
        <a href="javascript:alert('no')">Unsafe</a>
        <a href="data:audio/mpeg;base64,AAAA">Unsafe data</a>
        <a href="ftp://example.com/track.mp3">Unsafe FTP</a>
      `);
      const ogObject = fallback({}, { url: 'https://example.com/page' }, $, '');

      assert.strictEqual(ogObject.ogAudio?.length, 10);
      assert.strictEqual(ogObject.ogAudio?.[0].url, 'https://example.com/track-0.mp3');
      assert.strictEqual(ogObject.ogAudio?.[9].url, 'https://example.com/track-9.mp3');
      assert.strictEqual(
        ogObject.ogAudio?.some((audio) => /^(?:javascript|data|ftp):/i.test(audio.url)),
        false,
      );
    });

    it('accepts a MIME-typed audio source even without an audio file extension', function () {
      const $ = load(`
        <audio>
          <source src="/stream?id=123" type="audio/mpeg">
        </audio>
      `);
      const ogObject = fallback({}, { url: 'https://example.com/page' }, $, '');

      assert.deepStrictEqual(ogObject.ogAudio, [{
        url: 'https://example.com/stream?id=123',
        secureUrl: 'https://example.com/stream?id=123',
        type: 'audio/mpeg',
      }]);
      assert.strictEqual(ogObject.ogAudioSecureURL, 'https://example.com/stream?id=123');
      assert.strictEqual(ogObject.ogAudioType, 'audio/mpeg');
    });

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
    it('does not replace an existing ogVideo value', function () {
      const data = {
        ogVideo: [{ url: 'https://example.com/existing.mp4', width: 640, height: 360 }],
      };
      const $ = load(`
        <video src="/fallback.mp4"></video>
        <iframe src="https://www.youtube.com/embed/fallback" width="640" height="360"></iframe>
      `);
      const ogObject = fallback(data, { url: 'https://example.com/page' }, $, '');

      assert.deepStrictEqual(ogObject.ogVideo, [
        { url: 'https://example.com/existing.mp4', width: 640, height: 360 },
      ]);
      assert.strictEqual(ogObject.twitterPlayer, undefined);
    });

    it('deduplicates video URLs and ignores unsafe or non-player iframe candidates', function () {
      const $ = load(`
        <video src="/movie.mp4" width="1280" height="720" type="video/mp4"></video>
        <video src="/movie.mp4" width="640" height="360"></video>
        <video src="javascript:alert('no')"></video>
        <iframe src="https://example.com/article" width="640" height="360"></iframe>
        <iframe src="https://www.youtube.com/embed/real" width="1" height="1"></iframe>
        <iframe src="ftp://example.com/embed/player" width="640" height="360"></iframe>
        <iframe src="https://player.vimeo.com/video/123" width="640" height="360"></iframe>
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
          url: 'https://player.vimeo.com/video/123',
          secureUrl: 'https://player.vimeo.com/video/123',
          width: 640,
          height: 360,
          type: 'text/html',
        },
      ]);
      assert.deepStrictEqual(ogObject.twitterPlayer, [
        { url: 'https://player.vimeo.com/video/123', width: 640, height: 360 },
      ]);
    });

    it('applies video dimensions and source MIME types to source elements', function () {
      const $ = load(`
        <video width="960" height="540" type="video/mp4">
          <source src="/playlist.m3u8" type="application/vnd.apple.mpegurl">
          <source src="/fallback.mp4">
        </video>
      `);
      const ogObject = fallback({}, { url: 'https://example.com/page' }, $, '');

      assert.deepStrictEqual(ogObject.ogVideo, [
        {
          url: 'https://example.com/playlist.m3u8',
          secureUrl: 'https://example.com/playlist.m3u8',
          width: 960,
          height: 540,
          type: 'application/vnd.apple.mpegurl',
        },
        {
          url: 'https://example.com/fallback.mp4',
          secureUrl: 'https://example.com/fallback.mp4',
          width: 960,
          height: 540,
          type: 'video/mp4',
        },
      ]);
    });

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
});
