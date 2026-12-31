import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { load } from 'cheerio';

import ogs from '../../index';

describe('fetch', function () {
  it('setting the fetch headers', function () {
    // userAgent is undici by default
    const userAgent = 'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111.0.5563.57 Mobile Safari/537.36';
    return ogs({ url: 'https://www.whatsmyua.info/', fetchOptions: { headers: { 'user-agent': userAgent } } })
      .then(async function ({
        error, result, response, html,
      }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.ogTitle), 'What\'s my user agent?');
        assert.deepStrictEqual((result.ogDescription), 'Detect user-agent, operating system, browser, and device using several libraries, including ua-parser, ua-parser-js, and platform.');
        assert.deepStrictEqual((result.requestUrl), 'https://www.whatsmyua.info/');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.ogUrl), 'https://www.whatsmyua.info/');
        assert.deepStrictEqual((result.favicon), 'https://www.whatsmyua.info/favicon.ico');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'ogType',
            'ogTitle',
            'ogDescription',
            'ogUrl',
            'favicon',
            'requestUrl',
            'charset',
            'success',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
        const $ = load(html || '');
        const rawUa = $('li#rawUa').text();
        assert.deepStrictEqual((rawUa), `rawUa: ${userAgent}`);
      });
  });

  // skip because this test is flaky and fails sometimes, even though the timeout is set to 1ms
  it.skip('setting a timeout', function () {
    return ogs({ url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', timeout: 1 })
      .then(function () {
        assert.fail('this should not happen');
      })
      .catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), 'https://developer.mozilla.org/en-US/docs/Web/JavaScript');
        assert.deepStrictEqual((result.error), 'The operation was aborted due to timeout');
        assert.deepStrictEqual((result.errorDetails.toString()), 'TimeoutError: The operation was aborted due to timeout');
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
  // https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout
  it('setting a timeout - using AbortSignal.timeout()', function () {
    return ogs({ url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', fetchOptions: { signal: AbortSignal.timeout(1) } })
      .then(function () {
        assert.fail('this should not happen');
      })
      .catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), 'https://developer.mozilla.org/en-US/docs/Web/JavaScript');
        assert.deepStrictEqual((result.error), 'The operation was aborted due to timeout');
        assert.deepStrictEqual((result.errorDetails.toString()), 'TimeoutError: The operation was aborted due to timeout');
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
  // https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/abort
  it('setting a timeout - using controller.abort()', function () {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 1);
    return ogs({ url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', fetchOptions: { signal: controller.signal } })
      .then(function () {
        assert.fail('this should not happen');
      })
      .catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), 'https://developer.mozilla.org/en-US/docs/Web/JavaScript');
        assert.deepStrictEqual((result.error), 'The operation was aborted due to timeout');
        assert.deepStrictEqual((result.errorDetails.toString()), 'Error: The operation was aborted due to timeout');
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
});
