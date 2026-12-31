import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import ogs from '../../index';

describe('onlyGetOpenGraphInfo', function () {
  it('should only get open graph info', function () {
    return ogs({
      url: 'https://justinjackson.ca/words.html',
      onlyGetOpenGraphInfo: true,
    }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.ogTitle), undefined);
      assert.deepStrictEqual((result.ogType), undefined);
      assert.deepStrictEqual((result.ogDescription), undefined);
      assert.deepStrictEqual((result.ogImage), undefined);
      assert.deepStrictEqual((result.requestUrl), 'https://justinjackson.ca/words.html');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'requestUrl',
          'success',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('should get all open graph info', function () {
    return ogs({
      url: 'https://justinjackson.ca/words.html',
      onlyGetOpenGraphInfo: false,
    }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.ogTitle), 'Words');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.requestUrl), 'https://justinjackson.ca/words.html');
      assert.deepStrictEqual((result.charset), 'UTF-8');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual((result.favicon), 'https://justinjackson.ca/favicon.ico');
      assert.deepStrictEqual((result.ogUrl), 'https://justinjackson.ca/words.html');
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'ogType',
          'charset',
          'ogLocale',
          'favicon',
          'ogUrl',
          'ogTitle',
          'requestUrl',
          'success',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });
});
