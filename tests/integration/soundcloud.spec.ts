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
        assert.ok(response instanceof Response);
      });
  });
});
