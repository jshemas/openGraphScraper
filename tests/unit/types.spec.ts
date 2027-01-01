import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type {
  AudioObject,
  ImageObject,
  OgObject,
  OnlyGetOpenGraphInfoItem,
  OpenGraphScraperOptions,
  SuccessResult,
  TwitterPlayerObject,
  VideoObject,
} from '../../lib/types';

type Equal<Left, Right> =
  (<Type>() => Type extends Left ? 1 : 2) extends
  (<Type>() => Type extends Right ? 1 : 2) ? true : false;
type Expect<Type extends true> = Type;

export type _OnlyGetOpenGraphInfoItem = Expect<
Equal<
OnlyGetOpenGraphInfoItem,
'image' | 'title' | 'author' | 'description' | 'locale' | 'logo' | 'url' |
'favicon' | 'audioUrl' | 'videoUrl' | 'date' | 'publisher' | 'feed'
>
>;
export type _OgImageIsArray = Expect<Equal<OgObject['ogImage'], ImageObject[] | undefined>>;
export type _OgVideoIsArray = Expect<Equal<OgObject['ogVideo'], VideoObject[] | undefined>>;
export type _OgAudioIsArray = Expect<Equal<OgObject['ogAudio'], AudioObject[] | undefined>>;
export type _BePressMetadata = Expect<Equal<OgObject['bePress'], Record<string, string | string[]> | undefined>>;
export type _EprintsMetadata = Expect<Equal<OgObject['eprints'], Record<string, string | string[]> | undefined>>;
export type _COinSMetadata = Expect<Equal<NonNullable<OgObject['coins']>[number]['rft'],
Record<string, string | string[]> | undefined>>;
export type _TwitterPlayerIsArray = Expect<
Equal<OgObject['twitterPlayer'], TwitterPlayerObject[] | undefined>
>;
export type _RawImageFieldsAreOmitted = Expect<
Equal<'ogImageURL' extends keyof OgObject ? true : false, false>
>;
export type _RawVideoFieldsAreOmitted = Expect<
Equal<'ogVideoURL' extends keyof OgObject ? true : false, false>
>;
export type _OptionsUseSelectiveFallbackItems = Expect<
Equal<
OpenGraphScraperOptions['onlyGetOpenGraphInfo'],
boolean | OnlyGetOpenGraphInfoItem[] | undefined
>
>;

const options: OpenGraphScraperOptions = {
  html: '<meta property="og:title" content="Example">',
  onlyGetOpenGraphInfo: ['image', 'title', 'feed'],
  jsonLDOptions: {
    throwOnJSONParseError: true,
    logOnJSONParseError: false,
  },
  openGraphValidation: { strict: true },
};

const result: OgObject = {
  ogImage: [{ url: 'https://example.com/image.jpg', height: 600, width: 800 }],
  ogVideo: [{ url: 'https://example.com/video.mp4', type: 'video/mp4' }],
  ogAudio: [{ url: 'https://example.com/audio.mp3', secureUrl: 'https://example.com/audio.mp3' }],
  twitterPlayer: [{ url: 'https://example.com/player', stream: 'https://example.com/stream' }],
};

const success: SuccessResult = {
  error: false,
  html: '<html></html>',
  response: {},
  result,
};

describe('public types', function () {
  it('accepts the public scraper options and nested settings', function () {
    assert.strictEqual(options.openGraphValidation?.strict, true);
    assert.deepStrictEqual(options.onlyGetOpenGraphInfo, ['image', 'title', 'feed']);
  });

  it('accepts mapped media objects in success results', function () {
    assert.strictEqual(success.error, false);
    assert.deepStrictEqual(success.result.ogImage, [
      { url: 'https://example.com/image.jpg', height: 600, width: 800 },
    ]);
    assert.deepStrictEqual(success.result.ogVideo, [
      { url: 'https://example.com/video.mp4', type: 'video/mp4' },
    ]);
  });
});
