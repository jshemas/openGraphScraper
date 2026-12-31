import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { load } from 'cheerio';
import { fallback } from '../../../lib/fallback';
import {
  getAmazonLocale,
  getInstagramDescriptionDate,
  getInstagramFirstImage,
  getProfileUsername,
  getTikTokCreateTime,
  getTikTokTimestampFromId,
  getTikTokUsername,
  isAmazonUrl,
  isInstagramUrl,
  isRedditUrl,
  isSoundCloudUrl,
  isSpotifyUrl,
  isTikTokUrl,
  isXUrl,
} from '../../../lib/fallback/platforms';

describe('platform helpers', function () {
  it('recognizes platform domains without matching lookalike hosts', function () {
    assert.strictEqual(isAmazonUrl('https://shop.amazon.co.uk/dp/example'), true);
    assert.strictEqual(isAmazonUrl('https://amazon.co.uk.example.com/dp/example'), false);
    assert.strictEqual(isAmazonUrl('not a URL'), false);
    assert.strictEqual(isAmazonUrl(undefined), false);

    assert.strictEqual(isInstagramUrl('https://www.instagram.com/p/example'), true);
    assert.strictEqual(isInstagramUrl('https://instagram.example.com/p/example'), false);
    assert.strictEqual(isSpotifyUrl('https://spotify.link/example'), true);
    assert.strictEqual(isSpotifyUrl('https://spotify.link.example.com/example'), false);
    assert.strictEqual(isSoundCloudUrl('https://m.soundcloud.com/example'), true);
    assert.strictEqual(isRedditUrl('https://redd.it/example'), true);
    assert.strictEqual(isXUrl('https://www.x.com/ada'), true);
    assert.strictEqual(isTikTokUrl('https://m.tiktok.com/@ada'), true);
  });

  it('returns Amazon locales only for recognized storefront suffixes', function () {
    assert.strictEqual(getAmazonLocale('https://www.amazon.co.uk/dp/example'), 'en');
    assert.strictEqual(getAmazonLocale('https://amazon.com.mx/dp/example'), 'es');
    assert.strictEqual(getAmazonLocale('https://amazon.example/dp/example'), undefined);
    assert.strictEqual(getAmazonLocale('not a URL'), undefined);
    assert.strictEqual(getAmazonLocale(undefined), undefined);
  });

  it('extracts and validates profile usernames safely', function () {
    assert.strictEqual(getProfileUsername('https://x.com/ada/status/123'), 'ada');
    assert.strictEqual(getProfileUsername('https://x.com/this_name_is_too_long/status/123'), undefined);
    assert.strictEqual(getProfileUsername('not a URL'), undefined);
    assert.strictEqual(getProfileUsername(undefined), undefined);
    assert.strictEqual(getTikTokUsername('https://www.tiktok.com/@ada/video/123'), 'ada');
    assert.strictEqual(getTikTokUsername('https://www.tiktok.com/video/123'), undefined);
    assert.strictEqual(getTikTokUsername('not a URL'), undefined);
  });

  it('parses Instagram dates and embedded image candidates', function () {
    assert.strictEqual(
      getInstagramDescriptionDate('Photo shared on Jun 19, 2016'),
      '2016-06-19T00:00:00.000Z',
    );
    assert.strictEqual(getInstagramDescriptionDate('No date in this description'), undefined);
    assert.strictEqual(getInstagramDescriptionDate('Posted on Notamonth 99, 9999'), undefined);
    assert.strictEqual(getInstagramDescriptionDate(undefined), undefined);

    const $ = load('<script>{"ignored":true}</script>');
    const body = '<html><body><script>{"image_versions2":{"candidates":[{"url":"https://cdninstagram.com/feed.jpg","width":1080}]}}</script></body></html>';
    assert.strictEqual(getInstagramFirstImage(body, $), 'https://cdninstagram.com/feed.jpg');

    const noImage = load('<script>not json</script>');
    assert.strictEqual(getInstagramFirstImage('{"unrelated":true}', noImage), undefined);
  });

  it('handles TikTok timestamps and rehydration create times safely', function () {
    const videoId = '7100000000000000000';
    const expectedIdDate = new Date(Number(BigInt(videoId) >> 32n) * 1000).toISOString();
    assert.strictEqual(
      getTikTokTimestampFromId(`https://www.tiktok.com/@ada/video/${videoId}`),
      expectedIdDate,
    );
    assert.strictEqual(getTikTokTimestampFromId('https://www.tiktok.com/@ada'), undefined);
    assert.strictEqual(getTikTokTimestampFromId('not a URL'), undefined);

    const $ = load(`
      <script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">
        ${JSON.stringify({
          __DEFAULT_SCOPE__: {
            'webapp.video-detail': {
              itemInfo: {
                itemStruct: { createTime: '1704164645' },
              },
            },
          },
        })}
      </script>
    `);
    assert.strictEqual(getTikTokCreateTime($), '2024-01-02T03:04:05.000Z');

    assert.strictEqual(getTikTokCreateTime(load('<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__">{bad json}</script>')), undefined);
    assert.strictEqual(getTikTokCreateTime(load('<html></html>')), undefined);
  });
});

describe('fallback', function () {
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

    it('uses the Amazon landing image src when a high-resolution source is unavailable', function () {
      const $ = load(`
        <img id="landingImage" src="/images/product.jpg">
      `);

      const result = fallback({}, { url: 'https://www.amazon.com/dp/B000000001' }, $, '');

      assert.deepStrictEqual(result.ogImage, [{
        url: 'https://www.amazon.com/images/product.jpg',
        type: 'jpg',
      }]);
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

    it('uses video poster fallbacks when TikTok JSON-LD candidates are unavailable', function () {
      const $ = load('<video poster="/poster.jpg"></video>');
      const result = fallback({}, { url: 'https://www.tiktok.com/@ada/video/7100000000000000000' }, $, '');

      assert.deepStrictEqual(result.ogImage, [{
        url: 'https://www.tiktok.com/poster.jpg',
        type: 'jpg',
      }]);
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
});
