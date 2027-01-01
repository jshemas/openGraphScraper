import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import ogs from '../../index';

describe('redirect', function () {
  describe('should return correct Open Graph Info', function () {
    // nytimes keep blocking requests, will need to find way to bypass this
    it.skip('nytimes page', function () {
      const userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36';
      return ogs({
        url: 'https://www.nytimes.com/2016/09/01/arts/design/gallery-hopes-to-sell-kanye-wests-famous-sculpture-for-4-million.html?_r=0',
        fetchOptions: { headers: { 'user-agent': userAgent } },
      }).then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.alAndroidUrl), 'nyt://article/d07123d7-f6dc-5370-97cb-86dd6aa0b0de');
        assert.deepStrictEqual((result.alAndroidPackage), 'com.nytimes.android');
        assert.deepStrictEqual((result.alAndroidAppName), 'NYTimes');
        assert.deepStrictEqual((result.alIphoneUrl), 'nytimes://www.nytimes.com/2016/09/01/arts/design/gallery-hopes-to-sell-kanye-wests-famous-sculpture-for-4-million.html');
        assert.deepStrictEqual((result.alIphoneAppStoreId), '284862083');
        assert.deepStrictEqual((result.alIphoneAppName), 'NYTimes');
        assert.deepStrictEqual((result.alIpadUrl), 'nytimes://www.nytimes.com/2016/09/01/arts/design/gallery-hopes-to-sell-kanye-wests-famous-sculpture-for-4-million.html');
        assert.deepStrictEqual((result.alIpadAppStoreId), '357066198');
        assert.deepStrictEqual((result.alIpadAppName), 'NYTimes');
        assert.deepStrictEqual((result.ogUrl), 'https://www.nytimes.com/2016/09/01/arts/design/gallery-hopes-to-sell-kanye-wests-famous-sculpture-for-4-million.html');
        assert.deepStrictEqual((result.favicon), '/vi-assets/static-assets/favicon-d2483f10ef688e6f89e23806b9700298.ico');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.articleSection), 'Arts');
        assert.deepStrictEqual((result.articleTag), 'Blum & Poe (Los Angeles, Calif)');
        assert.deepStrictEqual((result.articleModifiedTime), '2016-09-01T17:37:39.000Z');
        assert.deepStrictEqual((result.articlePublishedTime), '2016-09-01T01:34:35.000Z');
        assert.deepStrictEqual((result.ogTitle), 'Gallery Hopes to Sell Kanye West’s ‘Famous’ Sculpture for $4 Million (Published 2016)');
        assert.deepStrictEqual((result.ogDescription), 'The Los Angeles gallery Blum & Poe, which hosted the ‘Famous’ exhibition, is projecting a hefty price tag for the work.');
        assert.deepStrictEqual((result.twitterTitle), 'Gallery Hopes to Sell Kanye West’s ‘Famous’ Sculpture for $4 Million (Published 2016)');
        assert.deepStrictEqual((result.twitterDescription), 'The Los Angeles gallery Blum & Poe, which hosted the ‘Famous’ exhibition, is projecting a hefty price tag for the work.');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterAppNameGooglePlay), 'NYTimes');
        assert.deepStrictEqual((result.twitterAppIdGooglePlay), 'com.nytimes.android');
        assert.deepStrictEqual((result.twitterAppUrlGooglePlay), 'nyt://article/d07123d7-f6dc-5370-97cb-86dd6aa0b0de');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterSite), '@nytimes');
        assert.deepStrictEqual((result.twitterUrl), 'https://www.nytimes.com/2016/09/01/arts/design/gallery-hopes-to-sell-kanye-wests-famous-sculpture-for-4-million.html');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://static01.nyt.com/images/2016/09/02/arts/01KANYE1-web/01KANYE1-web-facebookJumbo.jpg?year=2016&h=550&w=1050&s=f15e16ac34e5bf83b85e4497c724e7bd5ba43994e780f23119610eba47cd726d&k=ZQJBKqZ0VN',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://static01.nyt.com/images/2016/09/02/arts/01KANYE1-web/01KANYE1-web-videoSixteenByNineJumbo1600.jpg?year=2016&h=901&w=1600&s=a5f74a00775cb159c1978e3d3c89d7ea7f176aec59f6565fad3c377cf3b1bd7b&k=ZQJBKqZ0VN&tw=1',
          alt: 'Kim Kardashian West at the “Famous” exhibition at Blum & Poe in Los Angeles last week. The gallery is planning to sell the sculpture for a hefty price tag.',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://www.nytimes.com/2016/09/01/arts/design/gallery-hopes-to-sell-kanye-wests-famous-sculpture-for-4-million.html?_r=0');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.ok(typeof (result.ogDate) === 'string' && (result.ogDate).length > 0);
        assert.ok(typeof (result.publisher) === 'string' && (result.publisher).length > 0);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'alAndroidAppName',
            'alAndroidPackage',
            'alAndroidUrl',
            'alIpadAppName',
            'alIpadAppStoreId',
            'alIpadUrl',
            'alIphoneAppName',
            'alIphoneAppStoreId',
            'alIphoneUrl',
            'articleModifiedTime',
            'articlePublishedTime',
            'articleSection',
            'articleTag',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogLocale',
            'ogTitle',
            'ogType',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'twitterAppIdGooglePlay',
            'twitterAppNameGooglePlay',
            'twitterAppUrlGooglePlay',
            'twitterCard',
            'twitterDescription',
            'twitterImage',
            'twitterSite',
            'twitterTitle',
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
    });
    // forbes is blocking requests, will need to find way to bypass this
    it.skip('forbes page', function () {
      return ogs({
        url: 'https://www.forbes.com/sites/kenkam/2017/09/28/3-stocks-like-apple-was-10-years-ago-tesla-nvidia-and-alibaba/#2636f6c2f0fa',
      }).then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.ogTitle), '3 Stocks Like Apple Was 10 Years Ago: Tesla, Nvidia And Alibaba');
        assert.deepStrictEqual((result.ogSiteName), 'Forbes');
        assert.deepStrictEqual((result.articleAuthor), ['Ken Kam']);
        assert.deepStrictEqual((result.articleSection), 'Markets');
        assert.deepStrictEqual((result.author), 'Ken Kam');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogUrl), 'https://www.forbes.com/sites/kenkam/2017/09/28/3-stocks-like-apple-was-10-years-ago-tesla-nvidia-and-alibaba/');
        assert.deepStrictEqual((result.favicon), 'https://i.forbesimg.com/48X48-F.png');
        assert.ok(typeof ((result.ogDescription)) === 'string' && Object.keys((result.ogDescription)).length > 0);
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@forbes');
        assert.deepStrictEqual((result.twitterCreator), '@MarketocracyInc');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterTitle), '3 Stocks Like Apple Was 10 Years Ago: Tesla, Nvidia And Alibaba');
        assert.ok(typeof ((result.twitterDescription)) === 'string' && Object.keys((result.twitterDescription)).length > 0);
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://imageio.forbes.com/specials-images/imageserve/825671570/0x0.jpg?format=jpg&height=900&width=1600&fit=bounds',
          type: 'image/jpeg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://imageio.forbes.com/specials-images/imageserve/825671570/0x0.jpg?format=jpg&height=600&width=1200&fit=bounds',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://www.forbes.com/sites/kenkam/2017/09/28/3-stocks-like-apple-was-10-years-ago-tesla-nvidia-and-alibaba/#2636f6c2f0fa');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.fbAppId), '123694841080850');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.ok(typeof (result.ogDate) === 'string' && (result.ogDate).length > 0);
        assert.ok(typeof (result.publisher) === 'string' && (result.publisher).length > 0);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'fbAppId',
            'jsonLD',
            'ogDate',
            'articleAuthor',
            'articleSection',
            'author',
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
            'twitterCard',
            'twitterCreator',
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
  });
});
