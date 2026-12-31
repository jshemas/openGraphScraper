import assert from 'node:assert/strict';
import { describe, it, mock } from 'node:test';
import undici = require('undici');

import ogs from '../../index';

describe('video', function () {
  it('returns an episode series from supplied and fetched HTML', async function () {
    const html = `<html><head>
      <meta property="og:type" content="video.episode">
      <meta property="video:series" content="https://example.com/series">
    </head></html>`;
    const supplied = await ogs({ html });
    assert.strictEqual(supplied.result.ogType, 'video.episode');
    assert.strictEqual(supplied.result.videoSeries, 'https://example.com/series');
    assert.strictEqual(supplied.result.charset, 'ASCII');
    assert.strictEqual(supplied.result.success, true);
    assert.deepStrictEqual(Object.keys(supplied.result).sort(), ['charset', 'ogType', 'success', 'videoSeries'].sort());

    const fetchStub = mock.method(undici, 'fetch', async () => new undici.Response(html, {
      headers: { 'content-type': 'text/html; charset=utf-8' },
    }));
    try {
      const fetched = await ogs({ url: 'http://1.1.1.1/episode' });
      assert.strictEqual(fetchStub.mock.callCount(), 1);
      assert.strictEqual(fetched.result.ogType, 'video.episode');
      assert.strictEqual(fetched.result.videoSeries, 'https://example.com/series');
      assert.strictEqual(fetched.result.requestUrl, 'http://1.1.1.1/episode');
      assert.strictEqual(fetched.result.favicon, 'http://1.1.1.1/favicon.ico');
      assert.strictEqual(fetched.result.charset, 'ASCII');
      assert.strictEqual(fetched.result.ogUrl, 'http://1.1.1.1/episode');
      assert.strictEqual(fetched.result.success, true);
      assert.deepStrictEqual(Object.keys(fetched.result).sort(), ['charset', 'favicon', 'ogType', 'ogUrl', 'requestUrl', 'success', 'videoSeries'].sort());
    } finally {
      fetchStub.mock.restore();
    }
  });

  it('Test Youtube Video - Should Return correct Open Graph Info', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/youtube.html' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.publisher), 'YouTube');
      assert.deepStrictEqual((result.alAndroidAppName), 'YouTube');
      assert.deepStrictEqual((result.alAndroidPackage), 'com.google.android.youtube');
      assert.deepStrictEqual((result.alAndroidUrl), 'vnd.youtube://www.youtube.com/watch?v=dQw4w9WgXcQ&feature=applinks');
      assert.deepStrictEqual((result.alIosAppName), 'YouTube');
      assert.deepStrictEqual((result.alIosAppStoreId), '544007664');
      assert.deepStrictEqual((result.alIosUrl), 'vnd.youtube://www.youtube.com/watch?v=dQw4w9WgXcQ&feature=applinks');
      assert.ok(['https://www.youtube.com/watch?v=dQw4w9WgXcQ&feature=applinks', 'http://www.youtube.com/watch?v=dQw4w9WgXcQ&feature=applinks'].includes((result.alWebUrl)));
      assert.deepStrictEqual((result.ogSiteName), 'YouTube');
      assert.deepStrictEqual((result.author), 'Rick Astley');
      assert.deepStrictEqual((result.ogUrl), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
      assert.deepStrictEqual((result.ogTitle), 'Rick Astley - Never Gonna Give You Up (Official Music Video)');
      assert.ok(typeof ((result.ogDescription)) === 'string' && Object.keys((result.ogDescription)).length > 0);
      assert.deepStrictEqual((result.ogType), 'video.other');
      assert.ok(['en', 'en-US', 'nl-NL'].includes((result.ogLocale)));
      assert.deepStrictEqual((result.twitterCard), 'player');
      assert.deepStrictEqual((result.twitterSite), '@youtube');
      assert.deepStrictEqual((result.twitterTitle), 'Rick Astley - Never Gonna Give You Up (Official Music Video)');
      assert.ok(typeof ((result.twitterDescription)) === 'string' && Object.keys((result.twitterDescription)).length > 0);
      assert.deepStrictEqual((result.twitterAppNameiPhone), 'YouTube');
      assert.deepStrictEqual((result.twitterAppIdiPhone), '544007664');
      assert.deepStrictEqual((result.twitterAppNameiPad), 'YouTube');
      assert.deepStrictEqual((result.twitterAppIdiPad), '544007664');
      assert.deepStrictEqual((result.twitterUrl), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
      assert.deepStrictEqual((result.ogDate), '2009-10-24');
      assert.deepStrictEqual((result.twitterAppUrliPhone), 'vnd.youtube://www.youtube.com/watch?v=dQw4w9WgXcQ&feature=applinks');
      assert.deepStrictEqual((result.twitterAppUrliPad), 'vnd.youtube://www.youtube.com/watch?v=dQw4w9WgXcQ&feature=applinks');
      assert.deepStrictEqual((result.twitterAppNameGooglePlay), 'YouTube');
      assert.deepStrictEqual((result.twitterAppIdGooglePlay), 'com.google.android.youtube');
      assert.deepStrictEqual((result.twitterAppUrlGooglePlay), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
        width: '1280',
        height: '720',
        type: 'jpg',
      }]);
      assert.deepStrictEqual((result.ogVideo), [{
        url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        secureUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        width: '1280',
        height: '720',
        type: 'text/html',
      }]);
      assert.deepStrictEqual((result.twitterImage), [{
        url: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
      }]);
      assert.deepStrictEqual((result.twitterPlayer), [{
        url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        width: '1280',
        height: '720',
      }]);
      assert.deepStrictEqual((result.ogVideoTag), [
        'rick astley', 'Never Gonna Give You Up', 'nggyu', 'never gonna give you up lyrics',
        'rick rolled', 'Rick Roll', 'rick astley official', 'rickrolled', 'Fortnite song',
        'Fortnite event', 'Fortnite dance', 'fortnite never gonna give you up', 'rick roll',
        'rickrolling', 'rick rolling', 'never gonna give you up', '80s music', 'rick astley new',
        'animated video', 'rickroll', 'meme songs', 'never gonna give u up lyrics',
        'Rick Astley 2022', 'never gonna let you down', 'animated', 'rick rolls 2022',
        'never gonna give you up karaoke',
      ]);
      assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/youtube.html');
      assert.deepStrictEqual((result.charset), 'UTF-8');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual((result.fbAppId), '87741124305');
      assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
      assert.deepStrictEqual((result.iframe), '<iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" frameborder="0" scrolling="no" width="1280" height="720"></iframe>');
      assert.deepStrictEqual((result.favicon), 'https://www.youtube.com/s/desktop/5708b2cc/img/favicon.ico');
      if (result.ogDate === undefined) result.ogDate = 'hack because sometimes this does not come back for some reason';
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'iframe',
          'favicon',
          'fbAppId',
          'jsonLD',
          'alAndroidAppName',
          'alAndroidPackage',
          'alAndroidUrl',
          'alIosAppName',
          'alIosAppStoreId',
          'alIosUrl',
          'alWebUrl',
          'author',
          'ogDate',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogSiteName',
          'ogTitle',
          'ogType',
          'ogUrl',
          'ogVideo',
          'ogVideoTag',
          'requestUrl',
          'success',
          'charset',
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
          'publisher',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('Test Youtube Video with bad escape sequence - Should Return correct Open Graph Info', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/youtube_2.html' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.publisher), 'YouTube');
      assert.deepStrictEqual((result.alAndroidAppName), 'YouTube');
      assert.deepStrictEqual((result.alAndroidPackage), 'com.google.android.youtube');
      assert.deepStrictEqual((result.alAndroidUrl), 'vnd.youtube://www.youtube.com/watch?v=nFbKMg4E3JM&feature=applinks');
      assert.deepStrictEqual((result.alIosAppName), 'YouTube');
      assert.deepStrictEqual((result.alIosAppStoreId), '544007664');
      assert.deepStrictEqual((result.alIosUrl), 'vnd.youtube://www.youtube.com/watch?v=nFbKMg4E3JM&feature=applinks');
      assert.ok(['https://www.youtube.com/watch?v=nFbKMg4E3JM&feature=applinks', 'http://www.youtube.com/watch?v=nFbKMg4E3JM&feature=applinks'].includes((result.alWebUrl)));
      assert.deepStrictEqual((result.ogSiteName), 'YouTube');
      assert.deepStrictEqual((result.author), 'Vedantu- CBSE Topper');
      assert.deepStrictEqual((result.ogUrl), 'https://www.youtube.com/watch?v=nFbKMg4E3JM');
      assert.deepStrictEqual((result.ogTitle), 'Force Class 10 in One Shot (Full Chapter) | ICSE 10 Physics Chapter 1 - Abhishek Sir |Vedantu 9 & 10');
      assert.ok(typeof ((result.ogDescription)) === 'string' && Object.keys((result.ogDescription)).length > 0);
      assert.deepStrictEqual((result.ogType), 'video.other');
      assert.ok(['en', 'en-US', 'nl-NL'].includes((result.ogLocale)));
      assert.deepStrictEqual((result.twitterCard), 'player');
      assert.deepStrictEqual((result.twitterSite), '@youtube');
      assert.deepStrictEqual((result.twitterTitle), 'Force Class 10 in One Shot (Full Chapter) | ICSE 10 Physics Chapter 1 - Abhishek Sir |Vedantu 9 & 10');
      assert.ok(typeof ((result.twitterDescription)) === 'string' && Object.keys((result.twitterDescription)).length > 0);
      assert.deepStrictEqual((result.twitterAppNameiPhone), 'YouTube');
      assert.deepStrictEqual((result.twitterAppIdiPhone), '544007664');
      assert.deepStrictEqual((result.twitterAppNameiPad), 'YouTube');
      assert.deepStrictEqual((result.twitterAppIdiPad), '544007664');
      assert.deepStrictEqual((result.twitterUrl), 'https://www.youtube.com/watch?v=nFbKMg4E3JM');
      assert.deepStrictEqual((result.ogDate), '2021-06-11T09:05:11-07:00');
      assert.deepStrictEqual((result.twitterAppUrliPhone), 'vnd.youtube://www.youtube.com/watch?v=nFbKMg4E3JM&feature=applinks');
      assert.deepStrictEqual((result.twitterAppUrliPad), 'vnd.youtube://www.youtube.com/watch?v=nFbKMg4E3JM&feature=applinks');
      assert.deepStrictEqual((result.twitterAppNameGooglePlay), 'YouTube');
      assert.deepStrictEqual((result.twitterAppIdGooglePlay), 'com.google.android.youtube');
      assert.deepStrictEqual((result.twitterAppUrlGooglePlay), 'https://www.youtube.com/watch?v=nFbKMg4E3JM');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'https://i.ytimg.com/vi/nFbKMg4E3JM/maxresdefault.jpg',
        width: '1280',
        height: '720',
        type: 'jpg',
      }]);
      assert.deepStrictEqual((result.ogVideo), [{
        url: 'https://www.youtube.com/embed/nFbKMg4E3JM',
        secureUrl: 'https://www.youtube.com/embed/nFbKMg4E3JM',
        width: '1280',
        height: '720',
        type: 'text/html',
      }]);
      assert.deepStrictEqual((result.twitterImage), [{
        url: 'https://i.ytimg.com/vi/nFbKMg4E3JM/maxresdefault.jpg',
      }]);
      assert.deepStrictEqual((result.twitterPlayer), [{
        url: 'https://www.youtube.com/embed/nFbKMg4E3JM',
        width: '1280',
        height: '720',
      }]);
      assert.deepStrictEqual((result.ogVideoTag), [
        'force icse class 10', 'force class 10 icse notes', 'force chapter class 10 icse notes',
        'force chapter class 10 icse', 'force class 10', 'class 10 icse physics force',
        'concise physics class 10 force', 'icse class 10 physics chapter 1', 'icse class 10 physics',
        'icse', 'vedantu class 9 and 10', 'online classes', 'centre of gravity class 10',
        'class 10', 'force class 10 in one shot', 'icse 10 one shot', 'free online education',
        'best educator in india', 'physics', 'abhishek sir vedantu', 'force', 'class 10 force', 'vedantu',
      ]);
      assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/youtube_2.html');
      assert.deepStrictEqual((result.charset), 'UTF-8');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual((result.fbAppId), '87741124305');
      assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
      assert.deepStrictEqual((result.iframe), '<iframe src="https://www.youtube.com/embed/nFbKMg4E3JM" frameborder="0" scrolling="no" width="1280" height="720"></iframe>');
      assert.deepStrictEqual((result.favicon), 'https://www.youtube.com/s/desktop/f6267db2/img/favicon.ico');
      if (result.ogDate === undefined) result.ogDate = 'hack because sometimes this does not come back for some reason';
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'iframe',
          'favicon',
          'fbAppId',
          'jsonLD',
          'alAndroidAppName',
          'alAndroidPackage',
          'alAndroidUrl',
          'alIosAppName',
          'alIosAppStoreId',
          'alIosUrl',
          'alWebUrl',
          'author',
          'ogDate',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogSiteName',
          'ogTitle',
          'ogType',
          'ogUrl',
          'ogVideo',
          'ogVideoTag',
          'requestUrl',
          'success',
          'charset',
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
          'publisher',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('Test Twitch.tv Video - Should Return correct Open Graph Info', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/twitch.html' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.publisher), 'Twitch');
      assert.deepStrictEqual((result.ogSiteName), 'Twitch');
      assert.deepStrictEqual((result.twitterSite), '@twitch');
      assert.deepStrictEqual((result.ogLocale), 'en-US');
      assert.ok(['Twitch', 'AI Soundscapes, Trials of Mana', 'AI Soundscapes, Trials of Mana - Vinesauce on Twitch'].includes((result.ogTitle)));
      assert.ok(typeof ((result.ogDescription)) === 'string' && Object.keys((result.ogDescription)).length > 0);
      assert.deepStrictEqual((result.ogUrl), 'https://www.twitch.tv/videos/632214184');
      assert.deepStrictEqual((result.favicon), 'https://static.twitchcdn.net/assets/favicon-32-d6025c14e900565d6177.png');
      assert.ok(['website', 'video.other'].includes((result.ogType)));
      assert.ok(Array.isArray((result.ogImage)) && Object.keys((result.ogImage)).length > 0);
      assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/twitch.html');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.fbAppId), '161273083968709');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'favicon',
          'fbAppId',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogSiteName',
          'ogTitle',
          'ogType',
          'ogUrl',
          'requestUrl',
          'success',
          'charset',
          'twitterSite',
          'publisher',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });
});
