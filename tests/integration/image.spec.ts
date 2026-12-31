import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import ogs from '../../index';

describe('image', function () {
  it('returns declared images in document order without ranking', async function () {
    const { error, result } = await ogs({
      html: `<html><head>
        <meta property="og:image" content="https://example.com/first.png">
        <meta property="og:image:width" content="100">
        <meta property="og:image:height" content="50">
        <meta property="og:image" content="https://example.com/large.jpg">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="600">
        <meta property="og:image" content="https://example.com/small.gif">
        <meta property="og:image:width" content="20">
        <meta property="og:image:height" content="10">
      </head></html>`,
      onlyGetOpenGraphInfo: true,
    });

    assert.strictEqual(error, false);
    assert.deepStrictEqual(result.ogImage, [
      { url: 'https://example.com/first.png', width: '100', height: '50' },
      { url: 'https://example.com/large.jpg', width: '1200', height: '600' },
      { url: 'https://example.com/small.gif', width: '20', height: '10' },
    ]);
    assert.deepStrictEqual(result.success, true);
    assert.deepStrictEqual(Object.keys(result).sort(), ['ogImage', 'success'].sort());
  });

  it('Test Flickr Image - Should Return correct Open Graph Info', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/flickr' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.publisher), 'Flickr');
      assert.deepStrictEqual((result.alIosAppName), 'Flickr');
      assert.deepStrictEqual((result.alIosAppStoreId), '328407587');
      assert.deepStrictEqual((result.alIosUrl), 'flickr://flickr.com/photos/travelgraph/18791678505');
      assert.deepStrictEqual((result.ogSiteName), 'Flickr');
      assert.deepStrictEqual((result.twitterAppNameiPhone), 'Flickr');
      assert.deepStrictEqual((result.twitterAppIdiPhone), '328407587');
      assert.deepStrictEqual((result.twitterSite), '@flickr');
      assert.deepStrictEqual((result.ogTitle), 'Heimgarten');
      assert.deepStrictEqual((result.ogDescription), '____________________ Press "L" to view on black Press "F" to favor Share, if you like :)    You can leave a comment, if you like :)    Not to use or publish without permission! © Christoph Wagner Photographie');
      assert.deepStrictEqual((result.ogType), 'article');
      assert.deepStrictEqual((result.ogUrl), 'https://www.flickr.com/photos/travelgraph/18791678505/');
      assert.deepStrictEqual((result.favicon), 'https://s.yimg.com/pw/favicon.ico');
      assert.deepStrictEqual((result.ogLocale), 'en-us');
      assert.deepStrictEqual((result.twitterCard), 'photo');
      assert.deepStrictEqual((result.twitterDescription), '____________________ Press "L" to view on black Press "F" to favor Share, if you like :)    You can leave a comment, if you like :)    Not to use or publish without permission! © Christoph Wagner Photographie');
      assert.deepStrictEqual((result.twitterAppUrliPhone), 'flickr://flickr.com/photos/travelgraph/18791678505/');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'https://c1.staticflickr.com/1/499/18791678505_5886fefcf7_b.jpg',
        width: '1024',
        height: '375',
        type: 'jpg',
      }]);
      assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/flickr');
      assert.deepStrictEqual((result.charset), 'UTF-8');
      assert.deepStrictEqual((result.fbAppId), '137206539707334');
      assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
      assert.deepStrictEqual((result.author), 'Wolfgang Schrittwieser');
      assert.deepStrictEqual((result.ogDate), 'Taken on October 20, 2015');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'author',
          'favicon',
          'jsonLD',
          'fbAppId',
          'alIosAppName',
          'ogDate',
          'alIosAppStoreId',
          'alIosUrl',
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
          'twitterAppIdiPhone',
          'twitterAppNameiPhone',
          'twitterAppUrliPhone',
          'twitterCard',
          'twitterDescription',
          'twitterSite',
          'publisher',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('Test getting the description and images from meta tags', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/twitter.html' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/twitter.html');
      assert.deepStrictEqual((result.ogTitle), 'Twitter. It\'s what\'s happening.');
      assert.deepStrictEqual((result.ogDescription), 'From breaking news and entertainment to sports and politics, get the full story with all the live commentary.');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.ogUrl), 'https://web.archive.org/web/20170608000236/https://twitter.com/i/hello');
      assert.deepStrictEqual((result.favicon), 'https://web.archive.org/web/20170608000236im_/https://abs.twimg.com/favicons/favicon.ico');
      assert.ok(Array.isArray(result.ogImage));
      assert.ok((result.ogImage?.length ?? 0) > 0);
      assert.ok((result.ogImage?.length ?? 0) <= 10);
      assert.ok(result.ogImage?.some((image) => {
        const imageUrl = new URL(image.url);
        if (imageUrl.hostname === 'pbs.twimg.com') return true;
        if (imageUrl.hostname !== 'web.archive.org') return false;
        const archivedImageUrl = /^\/web\/\d+im_\/(https?:\/\/.*)$/.exec(imageUrl.pathname)?.[1];
        return archivedImageUrl !== undefined && new URL(archivedImageUrl).hostname === 'pbs.twimg.com';
      }));
      // this is the whole text of the page's tweet stream, so only check how it starts
      assert.ok((result.ogDate).startsWith('World News CNN'));
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'ogType',
          'favicon',
          'ogDate',
          'ogDescription',
          'ogImage',
          'ogTitle',
          'ogLocale',
          'requestUrl',
          'ogUrl',
          'success',
          'charset',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });
});
