import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import ogs from '../../index';

describe('soundcloud', function () {
  it('track should return SoundCloud Open Graph and Twitter metadata', function () {
    return ogs({ url: 'https://soundcloud.com/forss/flickermood' })
      .then(function ({ error, result, response }) {
        assert.deepStrictEqual(error, false);
        assert.deepStrictEqual(result.ogTitle, 'Flickermood');
        assert.deepStrictEqual(result.ogType, 'music.song');
        assert.deepStrictEqual(result.ogUrl, 'https://soundcloud.com/forss/flickermood');
        assert.deepStrictEqual(result.ogSiteName, 'SoundCloud');
        assert.deepStrictEqual(result.twitterTitle, 'Flickermood');
        assert.deepStrictEqual(result.twitterSite, 'SoundCloud');
        assert.deepStrictEqual(result.twitterCard, 'player');
        assert.deepStrictEqual(result.requestUrl, 'https://soundcloud.com/forss/flickermood');
        assert.deepStrictEqual(result.success, true);
        assert.deepStrictEqual(result.publisher, 'SoundCloud');
        assert.deepStrictEqual(result.fbAppId, '19507961798');
        assert.deepStrictEqual(result.twitterAppNameiPhone, 'SoundCloud');
        assert.deepStrictEqual(result.twitterAppIdiPhone, '336353151');
        assert.deepStrictEqual(result.twitterAppNameiPad, 'SoundCloud');
        assert.deepStrictEqual(result.twitterAppIdiPad, '336353151');
        assert.deepStrictEqual(result.twitterAppNameGooglePlay, 'SoundCloud');
        assert.deepStrictEqual(result.twitterAppIdGooglePlay, 'com.soundcloud.android');
        assert.deepStrictEqual(result.twitterAppUrlGooglePlay, 'soundcloud://sounds:293');
        assert.deepStrictEqual(result.twitterAppUrliPhone, 'soundcloud://sounds:293');
        assert.deepStrictEqual(result.twitterAppUrliPad, 'soundcloud://sounds:293');
        assert.deepStrictEqual(result.twitterUrl, 'https://soundcloud.com/forss/flickermood');
        assert.ok(typeof result.twitterDescription === 'string' && result.twitterDescription.length > 0);
        assert.deepStrictEqual(result.alIosAppName, 'SoundCloud');
        assert.deepStrictEqual(result.alIosAppStoreId, '336353151');
        assert.deepStrictEqual(result.alIosUrl, 'soundcloud://sounds:293');
        assert.deepStrictEqual(result.alAndroidAppName, 'SoundCloud');
        assert.deepStrictEqual(result.alAndroidPackage, 'com.soundcloud.android');
        assert.deepStrictEqual(result.alAndroidUrl, 'soundcloud://sounds:293');
        assert.deepStrictEqual(result.alWebShouldFallback, 'false');
        assert.ok(typeof result.ogDescription === 'string' && result.ogDescription.length > 0);
        assert.ok(Array.isArray(result.ogImage) && result.ogImage.length > 0);
        assert.ok(Array.isArray(result.twitterImage) && result.twitterImage.length > 0);
        assert.ok(Array.isArray(result.twitterPlayer) && result.twitterPlayer.length > 0);
        assert.deepStrictEqual(result.ogLocale, 'en');
        assert.ok(typeof result.favicon === 'string' && result.favicon.length > 0);
        assert.deepStrictEqual(result.charset, 'utf-8');
        assert.ok(typeof result.iframe === 'string' && result.iframe.length > 0);
        assert.deepStrictEqual(
          Object.keys(result).sort(),
          [
            'alAndroidAppName',
            'alAndroidPackage',
            'alAndroidUrl',
            'alIosAppName',
            'alIosAppStoreId',
            'alIosUrl',
            'alWebShouldFallback',
            'charset',
            'favicon',
            'fbAppId',
            'iframe',
            'ogDescription',
            'ogImage',
            'ogLocale',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogUrl',
            'publisher',
            'requestUrl',
            'success',
            'twitterAppIdGooglePlay',
            'twitterAppIdiPad',
            'twitterAppIdiPhone',
            'twitterAppNameGooglePlay',
            'twitterAppNameiPad',
            'twitterAppNameiPhone',
            'twitterAppUrlGooglePlay',
            'twitterAppUrliPad',
            'twitterAppUrliPhone',
            'twitterCard',
            'twitterDescription',
            'twitterImage',
            'twitterPlayer',
            'twitterSite',
            'twitterTitle',
            'twitterUrl',
          ].sort(),
        );
        assert.ok(response instanceof Response);
      });
  });
});
