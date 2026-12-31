import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import ogs from '../../index';

describe('blacklist', function () {
  it('when website is on the blacklist', function () {
    return ogs({
      url: 'https://www.wikipedia.org/',
      blacklist: ['www.test.com', 'www.wikipedia.org'],
    })
      .then(function () {
        assert.fail('this should not happen');
      })
      .catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), 'https://www.wikipedia.org/');
        assert.deepStrictEqual((result.error), 'Host name has been black listed');
        assert.deepStrictEqual((result.errorDetails.toString()), 'Error: Host name has been black listed');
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

  it('when website is not on the blacklist', function () {
    return ogs({
      url: 'https://www.wikipedia.org/',
      blacklist: ['www.test.com', 'www.google.org'],
    }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.ogTitle), 'Wikipedia, the free encyclopedia');
      assert.deepStrictEqual((result.ogDescription), 'Wikipedia is a free online encyclopedia, created and edited by volunteers around the world and hosted by the Wikimedia Foundation.');
      assert.deepStrictEqual((result.favicon), 'https://www.wikipedia.org/static/favicon/wikipedia.ico');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.requestUrl), 'https://www.wikipedia.org/');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/80/Wikipedia-logo-v2.svg/250px-Wikipedia-logo-v2.svg.png',
        type: 'png',
      }]);
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual((result.ogUrl), 'https://www.wikipedia.org/');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'charset',
          'favicon',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogTitle',
          'ogType',
          'ogUrl',
          'requestUrl',
          'success',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('when blacklist empty', function () {
    return ogs({
      url: 'https://www.wikipedia.org/',
      blacklist: [],
    }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.ogTitle), 'Wikipedia, the free encyclopedia');
      assert.deepStrictEqual((result.ogDescription), 'Wikipedia is a free online encyclopedia, created and edited by volunteers around the world and hosted by the Wikimedia Foundation.');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.requestUrl), 'https://www.wikipedia.org/');
      assert.deepStrictEqual((result.favicon), 'https://www.wikipedia.org/static/favicon/wikipedia.ico');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/80/Wikipedia-logo-v2.svg/250px-Wikipedia-logo-v2.svg.png',
        type: 'png',
      }]);
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual((result.ogUrl), 'https://www.wikipedia.org/');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'charset',
          'favicon',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogTitle',
          'ogType',
          'ogUrl',
          'requestUrl',
          'success',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });
});
