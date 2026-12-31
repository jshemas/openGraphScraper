import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import util from 'util';

import ogs from '../../index';

const ogsRequire = require('../../index');

// for http debugging
// import diagnosticsChannel from 'diagnostics_channel'
// diagnosticsChannel.channel('undici:request:create').subscribe(({ request }) => {
//   console.log('origin:', request.origin);
//   console.log('completed:', request.completed);
//   console.log('method:', request.method);
//   console.log('path:', request.path);
//   console.log('headers:', request.headers);
// });

describe('basic', function () {
  it('using promises should return valid data', function () {
    return ogsRequire({ url: 'https://ogp.me/' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.ogTitle), 'Open Graph protocol');
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual((result.ogUrl), 'https://ogp.me/');
      assert.deepStrictEqual((result.ogDescription), 'The Open Graph protocol enables any web page to become a rich object in a social graph.');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'https://ogp.me/logo.png',
        width: '300',
        height: '300',
        type: 'image/png',
        alt: 'The Open Graph logo',
      }]);
      assert.deepStrictEqual((result.requestUrl), 'https://ogp.me/');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.fbAppId), '115190258555800');
      assert.deepStrictEqual((result.favicon), 'https://ogp.me/favicon.ico');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'ogTitle',
          'ogType',
          'ogUrl',
          'ogDescription',
          'ogImage',
          'favicon',
          'requestUrl',
          'charset',
          'fbAppId',
          'success',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('using await should return valid data', async function () {
    const { error, result, response } = await ogsRequire({ url: 'https://ogp.me/' });
    console.log('error:', error);
    console.log('result:', result);
    assert.deepStrictEqual((error), false);
    assert.deepStrictEqual((result.ogTitle), 'Open Graph protocol');
    assert.deepStrictEqual((result.ogType), 'website');
    assert.deepStrictEqual((result.ogUrl), 'https://ogp.me/');
    assert.deepStrictEqual((result.ogDescription), 'The Open Graph protocol enables any web page to become a rich object in a social graph.');
    assert.deepStrictEqual((result.ogImage), [{
      url: 'https://ogp.me/logo.png',
      width: '300',
      height: '300',
      type: 'image/png',
      alt: 'The Open Graph logo',
    }]);
    assert.deepStrictEqual((result.requestUrl), 'https://ogp.me/');
    assert.deepStrictEqual((result.charset), 'utf-8');
    assert.deepStrictEqual((result.fbAppId), '115190258555800');
    assert.deepStrictEqual((result.favicon), 'https://ogp.me/favicon.ico');
    assert.deepStrictEqual((result.success), true);
    assert.deepStrictEqual(
      Object.keys((result)).sort(),
      [
        'ogTitle',
        'ogType',
        'ogUrl',
        'fbAppId',
        'ogDescription',
        'ogImage',
        'favicon',
        'requestUrl',
        'charset',
        'success',
        ].sort(),
    );;
    assert.ok(((response)) instanceof Response);
  });

  it('using callbackify should return valid data', function () {
    const ogsCallback = util.callbackify(ogsRequire);
    return ogsCallback({
      url: 'https://ogp.me/',
    }, function (error, response) {
      console.log('error:', response.error);
      console.log('result:', response.result);
      assert.deepStrictEqual((response.error), false);
      assert.deepStrictEqual((response.result.ogTitle), 'Open Graph protocol');
      assert.deepStrictEqual((response.result.ogType), 'website');
      assert.deepStrictEqual((response.result.ogUrl), 'https://ogp.me/');
      assert.deepStrictEqual((response.result.ogDescription), 'The Open Graph protocol enables any web page to become a rich object in a social graph.');
      assert.deepStrictEqual((response.result.ogImage), [{
        url: 'https://ogp.me/logo.png',
        width: '300',
        height: '300',
        type: 'image/png',
        alt: 'The Open Graph logo',
      }]);
      assert.deepStrictEqual((response.result.requestUrl), 'https://ogp.me/');
      assert.deepStrictEqual((response.result.charset), 'utf-8');
      assert.deepStrictEqual((response.result.fbAppId), '115190258555800');
      assert.deepStrictEqual((response.result.favicon), 'https://ogp.me/favicon.ico');
      assert.deepStrictEqual((response.result.success), true);
      assert.deepStrictEqual(
        Object.keys((response.result)).sort(),
        [
          'ogTitle',
          'ogType',
          'ogUrl',
          'ogDescription',
          'ogImage',
          'favicon',
          'requestUrl',
          'charset',
          'fbAppId',
          'success',
          ].sort(),
      );;
      assert.ok(((response.response)) instanceof Response);
    });
  });

  it('using ogs import should still work', async function () {
    return ogs({ url: 'https://ogp.me/' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.ogTitle), 'Open Graph protocol');
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual((result.ogUrl), 'https://ogp.me/');
      assert.deepStrictEqual((result.ogDescription), 'The Open Graph protocol enables any web page to become a rich object in a social graph.');
      assert.deepStrictEqual((result.ogImage), [{
        alt: 'The Open Graph logo',
        url: 'https://ogp.me/logo.png',
        width: '300',
        height: '300',
        type: 'image/png',
      }]);
      assert.deepStrictEqual((result.requestUrl), 'https://ogp.me/');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.fbAppId), '115190258555800');
      assert.deepStrictEqual((result.favicon), 'https://ogp.me/favicon.ico');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'ogTitle',
          'fbAppId',
          'ogType',
          'ogUrl',
          'ogDescription',
          'ogImage',
          'favicon',
          'requestUrl',
          'charset',
          'success',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('Test Name Cheap Page That Does Not Have content-type=text/html - Should Return correct Open Graph Info', function () {
    return ogsRequire({ url: 'https://jshemas.github.io/openGraphScraperPages/namecheap.html' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.ok(typeof ((result.ogDescription)) === 'string' && Object.keys((result.ogDescription)).length > 0);
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.favicon), 'https://www.namecheap.com/assets/img/nc-icon/favicon.ico');
      assert.deepStrictEqual((result.ogUrl), 'https://www.namecheap.com/');
      assert.deepStrictEqual((result.ogTitle), 'Buy a domain name - Register cheap domain names from $0.99 - Namecheap');
      assert.ok(Array.isArray((result.ogImage)) && Object.keys((result.ogImage)).length > 0);
      assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/namecheap.html');
      assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual((result.author), 'Dylan Field, Co-founder and CEO, Figma');
      assert.deepStrictEqual((result.publisher), 'Read them all');
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'author',
          'ogType',
          'jsonLD',
          'favicon',
          'ogTitle',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogUrl',
          'requestUrl',
          'charset',
          'success',
          'publisher',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('Test README.md using the default Accept: text/html header - Should Return correct Open Graph Info', function () {
    return ogsRequire({ url: 'https://github.com/jshemas/openGraphScraper/blob/master/README.md' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.publisher), 'GitHub');
      assert.deepStrictEqual((result.twitterSite), '@github');
      assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
      assert.deepStrictEqual((result.twitterTitle), 'openGraphScraper/README.md at master · jshemas/openGraphScraper');
      assert.deepStrictEqual((result.twitterDescription), 'A Node.js library for extracting Open Graph, Twitter Card, JSON-LD, and other metadata from web pages - jshemas/openGraphScraper');
      assert.deepStrictEqual((result.ogSiteName), 'GitHub');
      assert.deepStrictEqual((result.ogType), 'object');
      assert.deepStrictEqual((result.ogTitle), 'openGraphScraper/README.md at master · jshemas/openGraphScraper');
      assert.deepStrictEqual((result.ogUrl), 'https://github.com/jshemas/openGraphScraper/blob/master/README.md');
      assert.deepStrictEqual((result.ogDescription), 'A Node.js library for extracting Open Graph, Twitter Card, JSON-LD, and other metadata from web pages - jshemas/openGraphScraper');
      assert.deepStrictEqual((result.ogImage?.length), 1);
      assert.deepStrictEqual((result.twitterImage?.length), 1);
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.favicon), 'https://github.githubassets.com/favicons/favicon.png');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.requestUrl), 'https://github.com/jshemas/openGraphScraper/blob/master/README.md');
      assert.deepStrictEqual((result.fbAppId), '1401488693436528');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'charset',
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
          'twitterCard',
          'twitterDescription',
          'twitterImage',
          'twitterSite',
          'twitterTitle',
          'publisher',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('vimeo.com should return open graph data', function () {
    return ogsRequire({ url: 'https://jshemas.github.io/openGraphScraperPages/vimeo.html' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.publisher), 'Vimeo');
      assert.deepStrictEqual((result.alAndroidAppName), 'Vimeo');
      assert.deepStrictEqual((result.alAndroidPackage), 'com.vimeo.android.videoapp');
      assert.deepStrictEqual((result.alAndroidUrl), 'vimeo://app.vimeo.com/videos/232889838');
      assert.deepStrictEqual((result.alIosAppName), 'Vimeo');
      assert.deepStrictEqual((result.alIosAppStoreId), '425194759');
      assert.deepStrictEqual((result.alIosUrl), 'vimeo://app.vimeo.com/videos/232889838');
      assert.deepStrictEqual((result.alWebShouldFallback), 'true');
      assert.deepStrictEqual((result.ogSiteName), 'Vimeo');
      assert.deepStrictEqual((result.ogUrl), 'https://vimeo.com/232889838');
      assert.deepStrictEqual((result.ogType), 'video.other');
      assert.deepStrictEqual((result.ogTitle), 'Heroin');
      assert.ok(typeof ((result.ogDescription)) === 'string' && Object.keys((result.ogDescription)).length > 0);
      assert.deepStrictEqual((result.twitterCard), 'player');
      assert.deepStrictEqual((result.twitterSite), '@vimeo');
      assert.deepStrictEqual((result.twitterTitle), 'Heroin');
      assert.ok(typeof ((result.twitterDescription)) === 'string' && Object.keys((result.twitterDescription)).length > 0);
      assert.deepStrictEqual((result.twitterAppNameiPhone), 'Vimeo');
      assert.deepStrictEqual((result.twitterAppIdiPhone), '425194759');
      assert.deepStrictEqual((result.twitterAppUrliPhone), 'vimeo://app.vimeo.com/videos/232889838');
      assert.deepStrictEqual((result.twitterAppNameiPad), 'Vimeo');
      assert.deepStrictEqual((result.twitterAppIdiPad), '425194759');
      assert.deepStrictEqual((result.twitterAppUrliPad), 'vimeo://app.vimeo.com/videos/232889838');
      assert.deepStrictEqual((result.twitterAppNameGooglePlay), 'Vimeo');
      assert.deepStrictEqual((result.twitterAppIdGooglePlay), 'com.vimeo.android.videoapp');
      assert.deepStrictEqual((result.twitterAppUrlGooglePlay), 'vimeo://app.vimeo.com/videos/232889838');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.ogImage), [{
        height: '720',
        type: 'image/webp',
        url: 'https://i.vimeocdn.com/video/659221704-68d52ff1744d1c12605d1743d3ea6b031937d002d9373e5f6111a6aef986f3e5-d?f=webp&region=us',
        secureUrl: 'https://i.vimeocdn.com/video/659221704-68d52ff1744d1c12605d1743d3ea6b031937d002d9373e5f6111a6aef986f3e5-d?f=webp&region=us',
        width: '1280',
      }]);
      assert.deepStrictEqual((result.twitterImage), [{
        url: 'https://i.vimeocdn.com/video/659221704-68d52ff1744d1c12605d1743d3ea6b031937d002d9373e5f6111a6aef986f3e5-d?f=webp&region=us',
      }]);
      assert.deepStrictEqual((result.twitterPlayer), [{
        url: 'https://player.vimeo.com/video/232889838?h=a53cfb14db',
        width: '1280',
        height: '720',
      }]);
      assert.ok(typeof result.iframe === 'string'
        && result.iframe.includes('player.vimeo.com/video/232889838'));
      assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/vimeo.html');
      assert.deepStrictEqual((result.fbAppId), '19884028963');
      assert.deepStrictEqual((result.ogDate), '2026-11-25T06:52:16+00:00');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.author), 'Topic');
      assert.deepStrictEqual((result.favicon), 'https://f.vimeocdn.com/images_v6/favicon.ico');
      assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
      assert.deepStrictEqual((result.ogVideo), [{
        url: 'https://player.vimeo.com/video/232889838?h=a53cfb14db',
        secureUrl: 'https://player.vimeo.com/video/232889838?h=a53cfb14db',
      }, {
        url: 'https://player.vimeo.com/static/proxy.html',
        secureUrl: 'https://player.vimeo.com/static/proxy.html',
        type: 'text/html',
      }]);
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'author',
          'iframe',
          'favicon',
          'fbAppId',
          'jsonLD',
          'ogDate',
          'alAndroidAppName',
          'alAndroidPackage',
          'alAndroidUrl',
          'alIosAppName',
          'alIosAppStoreId',
          'alIosUrl',
          'alWebShouldFallback',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogSiteName',
          'ogTitle',
          'ogType',
          'ogUrl',
          'ogVideo',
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
          'publisher',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('mozilla.org should return open graph data with one title', function () {
    return ogsRequire({ url: 'https://jshemas.github.io/openGraphScraperPages/mozilla' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.ogTitle), 'Date.prototype.toLocaleString() - JavaScript | MDN');
      assert.deepStrictEqual((result.ogLocale), 'en-US');
      assert.deepStrictEqual((result.ogUrl), 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleString');
      assert.deepStrictEqual((result.ogDate), '2022-10-31T06:22:03.000Z');
      assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon-48x48.cbbd161b.png');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'https://developer.mozilla.org/mdn-social-share.cd6c4a5a.png',
        type: 'png',
      }]);
      assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
      assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/mozilla');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual((result.ogDescription), 'The toLocaleString() method returns a string with a language-sensitive representation of this date. In implementations with Intl.DateTimeFormat API support, this method simply calls Intl.DateTimeFormat.');
      assert.deepStrictEqual((result.publisher), 'MDN Web Docs.logo-m{fill:var(--text-link)}');
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'ogType',
          'favicon',
          'charset',
          'ogDate',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogTitle',
          'ogUrl',
          'requestUrl',
          'success',
          'twitterCard',
          'publisher',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('congress.gov - should return og data', function () {
    return ogs({ url: 'https://www.congress.gov/bill/117th-congress/house-bill/2617/text' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.dcCoverage), '2021-04-16');
        assert.deepStrictEqual((result.dcCreator), 'Rep. Connolly, Gerald E. [D-VA-11]');
        assert.deepStrictEqual((result.dcDate), '12/29/2022');
        assert.deepStrictEqual((result.dcIdentifier), 'https://www.congress.gov/bill/117th-congress/house-bill/2617/text');
        assert.deepStrictEqual((result.dcLanguage), 'eng');
        assert.deepStrictEqual((result.dcRights), 'Text is government work');
        assert.deepStrictEqual((result.dcSubject), 'Economics and Public Finance');
        assert.deepStrictEqual((result.dcTitle), 'Text - H.R.2617 - 117th Congress (2021-2022): Consolidated Appropriations Act, 2023');
        assert.deepStrictEqual((result.dcType), 'webpage');
        assert.deepStrictEqual((result.ogDescription), 'Text for H.R.2617 - 117th Congress (2021-2022): Consolidated Appropriations Act, 2023');
        assert.deepStrictEqual((result.ogTitle), 'Text - H.R.2617 - 117th Congress (2021-2022): Consolidated Appropriations Act, 2023');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual((result.ogUrl), 'https://www.congress.gov/bill/117th-congress/house-bill/2617/text');
        assert.deepStrictEqual((result.ogImage), [
          {
            url: 'https://www.congress.gov/img/opengraph1200by630.jpg',
            type: 'jpg',
          },
        ]);
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.requestUrl), 'https://www.congress.gov/bill/117th-congress/house-bill/2617/text');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'dcCoverage',
            'dcCreator',
            'dcDate',
            'dcIdentifier',
            'dcLanguage',
            'dcRights',
            'dcSubject',
            'dcTitle',
            'dcType',
            'ogDescription',
            'ogTitle',
            'ogType',
            'ogUrl',
            'ogImage',
            'ogLocale',
            'charset',
            'requestUrl',
            'success',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      }).catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), 'https://www.congress.gov/bill/117th-congress/house-bill/2617/text');
        assert.deepStrictEqual((result.error), '403 Forbidden');
        assert.deepStrictEqual((result.errorDetails?.toString()), 'Error: 403 Forbidden');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'error',
            'errorDetails',
            'requestUrl',
            'success',
            ].sort(),
        );;
        assert.deepStrictEqual((response), undefined);
      });
  });

  // todo: this test no longer works in github ci
  it.skip('epicgames.com - should return og data using a header', function () {
    return ogs({
      url: 'https://dev.epicgames.com/documentation/ja-jp/unreal-engine/volume-actors-in-unreal-engine',
      fetchOptions: {
        headers: {
          'user-agent': 'Twitterbot',
          Origin: 'https://dev.epicgames.com/documentation/ja-jp/unreal-engine/volume-actors-in-unreal-engine',
        },
      },
    })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.ogSiteName), 'Epic Games Developer');
        assert.deepStrictEqual((result.ogDescription), 'Unreal Engine でのさまざまな種類の Volume アクタのリファレンス');
        assert.deepStrictEqual((result.ogTitle), 'Unreal Engine での Volume アクタ | Unreal Engine 5.4 ドキュメンテーション | Epic Developer Community');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual((result.ogUrl), 'https://dev.epicgames.com/documentation/ja-jp/unreal-engine/volume-actors-in-unreal-engine');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterTitle), 'Unreal Engine での Volume アクタ | Unreal Engine 5.4 ドキュメンテーション | Epic Developer Community');
        assert.deepStrictEqual((result.twitterDescription), 'Unreal Engine でのさまざまな種類の Volume アクタのリファレンス');
        assert.deepStrictEqual((result.twitterSite), '@UnrealEngine');
        assert.deepStrictEqual((result.ogImage), [
          {
            height: '630',
            url: 'https://dev.epicgames.com/community/api/documentation/image/meta_tag?path=ja-jp/unreal-engine/volume-actors-in-unreal-engine&application_version=5.4',
            width: '1200',
          },
        ]);
        assert.deepStrictEqual((result.twitterImage), [
          {
            url: 'https://dev.epicgames.com/community/api/documentation/image/meta_tag?path=ja-jp/unreal-engine/volume-actors-in-unreal-engine&application_version=5.4',
          },
        ]);
        assert.deepStrictEqual((result.favicon), 'https://edc-cdn.net/assets/images/favicon-light.png');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.requestUrl), 'https://dev.epicgames.com/documentation/ja-jp/unreal-engine/volume-actors-in-unreal-engine');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'ogSiteName',
            'ogDescription',
            'ogTitle',
            'ogType',
            'ogUrl',
            'twitterCard',
            'twitterTitle',
            'twitterDescription',
            'twitterSite',
            'ogImage',
            'twitterImage',
            'favicon',
            'charset',
            'requestUrl',
            'success',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });
});
