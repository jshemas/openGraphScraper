import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { load } from 'cheerio';
import {
  getJsonLdObjects,
  getJsonLdDate,
  getJsonLdDescription,
  normalizePublisher,
  getJsonLdPublisher,
  getMetaContent,
  getTitlePublisher,
  getPublisherFallback,
  getJsonLdAuthor,
  getJsonLdHeadline,
  getJsonLdValue,
  getSpotifyJsonLdValue,
  getJsonLdVideoUrls,
  getJsonLdAudioUrls,
} from '../../../lib/fallback/jsonld';

describe('fallback/jsonld', function () {
  describe('getJsonLdObjects', function () {
    it('parses objects and arrays while ignoring empty and malformed scripts', function () {
      const $ = load(`
        <script type="application/ld+json">{"name":"one"}</script>
        <script type="application/ld+json">[{"name":"two"},{"name":"three"}]</script>
        <script type="application/ld+json">{not valid JSON}</script>
        <script type="application/ld+json">   </script>
        <script type="text/javascript">{"name":"ignored"}</script>
      `);

      assert.deepStrictEqual(getJsonLdObjects($), [
        { name: 'one' },
        { name: 'two' },
        { name: 'three' },
      ]);
    });
  });

  describe('getJsonLdDate', function () {
    it('honors key priority and searches nested arrays and objects', function () {
      const objects = [{
        nested: [
          { datePublished: '2024-02-01' },
          { dateModified: ' 2024-03-01 ' },
        ],
      }];

      assert.strictEqual(
        getJsonLdDate(objects, ['datePublished', 'dateModified']),
        '2024-02-01',
      );
      assert.strictEqual(
        getJsonLdDate(objects, ['dateCreated', 'dateModified']),
        '2024-03-01',
      );
      assert.strictEqual(getJsonLdDate([{}], ['datePublished']), undefined);
    });
  });

  describe('getJsonLdDescription', function () {
    it('supports articleBody and description in nested structures', function () {
      assert.strictEqual(
        getJsonLdDescription([{ mainEntity: { articleBody: '  Article body  ' } }], 'articleBody'),
        'Article body',
      );
      assert.strictEqual(
        getJsonLdDescription([{ '@graph': [{ description: ' Graph description ' }] }], 'description'),
        'Graph description',
      );
      assert.strictEqual(getJsonLdDescription([null, 'text', {}], 'description'), undefined);
    });
  });

  describe('publisher helpers', function () {
    it('normalizes publisher names and rejects blank or excessive values', function () {
      assert.strictEqual(normalizePublisher('  Example   News  '), 'Example News');
      assert.strictEqual(normalizePublisher('   '), undefined);
      assert.strictEqual(normalizePublisher(42), undefined);
      assert.strictEqual(normalizePublisher('x'.repeat(151)), undefined);
    });

    it('finds nested publisher names, alternate names, and legal names', function () {
      assert.strictEqual(
        getJsonLdPublisher([{ '@graph': [{ publisher: { alternateName: 'Alternate Publisher' } }] }]),
        'Alternate Publisher',
      );
      assert.strictEqual(
        getJsonLdPublisher([{ nested: [{ publisher: { legalName: 'Legal Publisher' } }] }]),
        'Legal Publisher',
      );
      assert.strictEqual(getJsonLdPublisher([{ publisher: '  ' }]), undefined);
    });

    it('matches meta property and name keys case-insensitively', function () {
      const $ = load(`
        <meta property="OG:SITE_NAME" content="  Open Graph  ">
        <meta name="DC.Publisher" content="  Dublin Press  ">
      `);

      assert.strictEqual(getMetaContent($, ['og:site_name']), 'Open Graph');
      assert.strictEqual(getMetaContent($, ['dc.publisher']), 'Dublin Press');
      assert.strictEqual(getMetaContent($, ['missing']), undefined);
    });

    it('extracts the title publisher suffix', function () {
      assert.strictEqual(getTitlePublisher('News | Example Daily'), 'Example Daily');
      assert.strictEqual(getTitlePublisher('News - Daily - Main Edition'), 'Main Edition');
      assert.strictEqual(getTitlePublisher(undefined), undefined);
      assert.strictEqual(getTitlePublisher('No separator'), undefined);
    });

    it('prefers JSON-LD publisher and falls back through metadata and branding', function () {
      const jsonLd = load(`
        <script type="application/ld+json">
          {"publisher":{"name":"JSON-LD Publisher"}}
        </script>
        <meta property="og:site_name" content="Meta Publisher">
      `);
      assert.strictEqual(
        getPublisherFallback({}, getJsonLdObjects(jsonLd), jsonLd),
        'JSON-LD Publisher',
      );

      const logo = load(`
        <a class="navbar-brand">Brand Publisher</a>
        <style>.brand { display: none }</style>
        <title>Article - Fallback Publisher</title>
      `);
      assert.strictEqual(getPublisherFallback({}, [], logo), 'Brand Publisher');

      const title = load('<title>Article - Daily News - Main Edition</title>');
      assert.strictEqual(getPublisherFallback({}, [], title), 'Main Edition');
    });
  });

  describe('authors and headlines', function () {
    it('finds author and brand strings and objects', function () {
      assert.strictEqual(
        getJsonLdAuthor([{ '@graph': [{ author: ' Ada   Lovelace ' }] }]),
        'Ada Lovelace',
      );
      assert.strictEqual(
        getJsonLdAuthor([{ nested: { brand: { name: ' Example   Brand ' } } }]),
        'Example Brand',
      );
      assert.strictEqual(
        getJsonLdAuthor([{
          author: [{ name: 'Christopher Nolan' }],
          review: [{ author: { name: 'Tom Charity' } }],
        }]),
        'Tom Charity',
      );
      assert.strictEqual(getJsonLdAuthor([null, 'text', {}]), undefined);
    });

    it('finds the first non-empty nested headline', function () {
      assert.strictEqual(
        getJsonLdHeadline([{ '@graph': [{ headline: '  Nested headline  ' }] }]),
        'Nested headline',
      );
      assert.strictEqual(getJsonLdHeadline([{ headline: '   ' }, null]), undefined);
    });
  });

  describe('supported value helpers', function () {
    it('reads X mainEntity description and image content URL values', function () {
      const objects = [{
        mainEntity: [
          { description: 'Post description' },
          { image: { contentUrl: 'https://example.com/post.jpg' } },
        ],
      }];

      assert.strictEqual(getJsonLdValue(objects, 'description'), 'Post description');
      assert.strictEqual(getJsonLdValue(objects, 'contentUrl'), 'https://example.com/post.jpg');
      assert.strictEqual(getJsonLdValue([{ mainEntity: null }], 'description'), undefined);
    });

    it('extracts Spotify dates, descriptions, and artists', function () {
      const objects = [{
        '@graph': [{
          datePublished: '2024-04-05',
          description: 'on Spotify. Track description',
          '@type': ['MusicRecording'],
          byArtist: [{ name: '  Example Artist  ' }],
        }],
      }];

      assert.strictEqual(getSpotifyJsonLdValue(objects, 'date'), '2024-04-05');
      assert.strictEqual(getSpotifyJsonLdValue(objects, 'description'), 'Track description');
      assert.strictEqual(getSpotifyJsonLdValue(objects, 'author'), 'Example Artist');
    });

    it('handles Spotify description prefixes and MusicGroup names', function () {
      assert.strictEqual(
        getSpotifyJsonLdValue([{ description: 'Listen on Spotify:   Song details  ' }], 'description'),
        'Song details',
      );
      assert.strictEqual(
        getSpotifyJsonLdValue([{ '@type': 'MusicGroup', name: ' The Group ' }], 'author'),
        'The Group',
      );
    });
  });

  describe('media URL helpers', function () {
    it('finds and deduplicates nested video URLs', function () {
      const objects = [{
        '@graph': [
          {
            '@type': 'VideoObject',
            contentUrl: 'https://example.com/video.mp4',
            embedUrl: { url: 'https://example.com/embed.mp4' },
          },
          { contentUrl: 'https://example.com/video.mp4' },
        ],
      }];

      assert.deepStrictEqual(getJsonLdVideoUrls(objects), [
        'https://example.com/video.mp4',
        'https://example.com/embed.mp4',
      ]);
    });

    it('finds typed and extension-matched audio URLs without duplicates', function () {
      const objects = [{
        '@type': 'PodcastEpisode',
        contentUrl: [
          'https://example.com/episode.mp3',
          { url: 'https://cdn.example.com/episode.ogg' },
          'https://example.com/episode.mp3',
        ],
      }];

      assert.deepStrictEqual(getJsonLdAudioUrls(objects), [
        'https://example.com/episode.mp3',
        'https://cdn.example.com/episode.ogg',
      ]);
    });
  });
});
