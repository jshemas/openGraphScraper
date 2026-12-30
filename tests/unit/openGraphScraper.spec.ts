import assert from 'node:assert/strict';
import { beforeEach, describe, afterEach, it } from 'node:test';
import sinon from 'sinon';

import chardet from 'chardet';
import undici = require('undici');
import {
  getGlobalDispatcher, MockAgent, setGlobalDispatcher,
} from 'undici';
import iconv from 'iconv-lite';
import ogs from '../../index';

const basicHTML = `
  <html>
    <head>
      <meta charset="utf-8">
      <meta property="og:description" content="test description">
      <meta property="og:title" content="test page">
      <meta property="foo" content="bar">
    </head>
    <body>
      <h1>hello test page</h1>
      <img width="360" src="test.png" alt="test">
      <img width="360" alt="test2">
    </body>
  </html>`;

const multipleImageHTML = `
  <html>
    <head>
      <title>test page</title>
      <meta property="og:image" content="test1.png">
      <meta property="og:image" content="test2.png">
    </head>
    <body>
      <h1>hello test page</h1>
    </body>
  </html>`;

const metaDescriptionHTML = `
  <html>
    <head>
      <title>test page</title>
      <meta name="description" content="test description from meta">
    </head>
    <body>
      <h1>hello test page</h1>
    </body>
  </html>`;

const encodingHTML = `
  <html>
    <head>
      <title>тестовая страница</title>
      <meta property="og:description" content="привет тестовая страница<">
    </head>
    <body>
      <h1>привет тестовая страница<</h1>
    </body>
  </html>`;

const sandbox = sinon.createSandbox();
const mockAgent = new MockAgent();
const originalFetch = undici.fetch;
const originalGlobalDispatcher = getGlobalDispatcher();
let requestDispatchers: unknown[] = [];
let fetchStub: sinon.SinonStub;

function assertRequestFailure(code: string) {
  mockAgent.get('http://www.testerror.com')
    .intercept({ path: '/' })
    .replyWithError(Object.assign(new Error('request failed'), { code }));

  return ogs({ url: 'www.testerror.com' })
    .then(function () {
      assert.deepStrictEqual((''), 'this should not happen');
    })
    .catch(function (data) {
      assert.deepStrictEqual((data.error), true);
      assert.deepStrictEqual((data.result.error), 'Page not found');
      assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: Page not found');
      assert.deepStrictEqual((data.result.success), false);
    });
}

describe('return ogs', function () {
  beforeEach(function () {
    setGlobalDispatcher(mockAgent);
    mockAgent.disableNetConnect();
    requestDispatchers = [];
    fetchStub = sandbox.stub(undici, 'fetch').callsFake((input, init) => {
      requestDispatchers.push(init?.dispatcher);
      return originalFetch(input, { ...init, dispatcher: mockAgent });
    });
  });

  afterEach(function () {
    sandbox.restore();
    mockAgent.enableNetConnect();
    setGlobalDispatcher(originalGlobalDispatcher);
  });

  describe('should be able to hit site and find OG title info', function () {
    it('follows redirects to public IP addresses', function () {
      mockAgent.get('http://1.1.1.1')
        .intercept({ path: '/' })
        .reply(302, '', { headers: { location: 'http://8.8.8.8/' } });
      mockAgent.get('http://8.8.8.8')
        .intercept({ path: '/' })
        .reply(200, basicHTML);

      return ogs({ url: 'http://1.1.1.1' })
        .then(function ({ error, result }) {
          assert.strictEqual((error), false);
          assert.strictEqual((result.ogTitle), 'test page');
        });
    });

    it('blocks redirects to private IP addresses', function () {
      mockAgent.get('http://1.1.1.1')
        .intercept({ path: '/' })
        .reply(302, '', { headers: { location: 'http://127.0.0.1/' } });

      return ogs({ url: 'http://1.1.1.1' })
        .then(function () {
          assert.fail('the redirect should have been blocked');
        })
        .catch(function ({ error, result }) {
          assert.strictEqual((error), true);
          assert.ok((result.error).includes('non-public IP addresses'));
        });
    });

    it('blocks redirects to blacklisted URLs', function () {
      mockAgent.get('http://1.1.1.1')
        .intercept({ path: '/' })
        .reply(302, '', { headers: { location: 'http://8.8.8.8/' } });

      return ogs({ url: 'http://1.1.1.1', blacklist: ['8.8.8.8'] })
        .then(function () {
          assert.fail('the redirect should have been blocked');
        })
        .catch(function ({ error, result }) {
          assert.strictEqual((error), true);
          assert.strictEqual((result.error), 'Host name has been black listed');
        });
    });

    it('does not allow fetch options to re-enable automatic redirects', function () {
      mockAgent.get('http://1.1.1.1')
        .intercept({ path: '/' })
        .reply(302, '', { headers: { location: 'http://127.0.0.1/' } });

      const bypassDispatcher = new MockAgent();
      return ogs({
        url: 'http://1.1.1.1',
        fetchOptions: { redirect: 'follow', dispatcher: bypassDispatcher },
      })
        .then(function () {
          assert.fail('the redirect should have been blocked');
        })
        .catch(function ({ error, result }) {
          assert.strictEqual((error), true);
          assert.ok((result.error).includes('non-public IP addresses'));
        })
        .finally(() => bypassDispatcher.close());
    });

    it('does not use a global dispatcher changed after module load', function () {
      const bypassDispatcher = new MockAgent();
      setGlobalDispatcher(bypassDispatcher);
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, basicHTML);

      return ogs({ url: 'http://www.test.com' })
        .then(function ({ result }) {
          assert.strictEqual((result.success), true);
          assert.notStrictEqual((requestDispatchers[0]), bypassDispatcher);
        })
        .finally(() => bypassDispatcher.close());
    });

    it('using just a url', function () {
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, basicHTML);

      return ogs({ url: 'www.test.com' })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.ogTitle), 'test page');
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), basicHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    it('with html', function () {
      return ogs({ html: basicHTML })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.ogTitle), 'test page');
          assert.deepStrictEqual((data.response), { body: basicHTML });
          assert.deepStrictEqual((data.html), basicHTML);
        });
    });

    it('when site is not on blacklist', function () {
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, basicHTML);

      return ogs({ url: 'www.test.com', blacklist: ['testtest.com'] })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.ogTitle), 'test page');
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), basicHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    it('with encoding set to null (this has been deprecated, but should still work)', function () {
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, Buffer.from(encodingHTML, 'utf-8'));

      return ogs({ url: 'www.test.com' })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.charset), 'UTF-8');
          assert.deepStrictEqual((data.result.ogTitle), 'тестовая страница');
          assert.deepStrictEqual((data.result.ogDescription), 'привет тестовая страница<');
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), encodingHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    it('when there is more than one image', function () {
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, multipleImageHTML);

      return ogs({ url: 'www.test.com' })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.ogTitle), 'test page');
          assert.deepStrictEqual((data.result.ogImage), [{
            url: 'test1.png',
            type: 'png',
          }, {
            url: 'test2.png',
            type: 'png',
          }]);
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), multipleImageHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    it('when it should not fallback to image elements', function () {
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, basicHTML);

      return ogs({ url: 'www.test.com', onlyGetOpenGraphInfo: ['image'] })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.ogImage), undefined);
          assert.deepStrictEqual((data.html), basicHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    it('when meta description exist while og description does not', function () {
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, metaDescriptionHTML);

      return ogs({ url: 'www.test.com' })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.ogTitle), 'test page');
          assert.deepStrictEqual((data.result.ogDescription), 'test description from meta');
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), metaDescriptionHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    it('using onlyGetOpenGraphInfo', function () {
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, metaDescriptionHTML);

      return ogs({ url: 'www.test.com', onlyGetOpenGraphInfo: true })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.ogTitle), undefined);
          assert.deepStrictEqual((data.result.ogDescription), undefined);
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), metaDescriptionHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    it('when there is a og:image:secure_url tag', function () {
      const secureUrlHTML = `
        <html>
          <head>
            <meta property="og:image:secure_url" content="test1.png">
          </head>
          <body></body>
        </html>`;

      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, secureUrlHTML);

      return ogs({ url: 'www.test.com' })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.ogImage), [{
            url: 'test1.png', secureUrl: 'test1.png', type: 'png',
          }]);
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), secureUrlHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    it('when there is a meta property tag but it has no content', function () {
      const missingContentHTML = `
        <html>
          <head>
            <meta property="og:title">
          </head>
        </html>`;

      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, missingContentHTML);

      return ogs({ url: 'www.test.com' })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.ok((data.result.ogTitle) === null || (data.result.ogTitle) === undefined);
          assert.deepStrictEqual((data.html), missingContentHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    it('when there is a og:image:url tag', function () {
      const secureUrlHTML = `
        <html>
          <head>
            <meta property="og:image:url" content="test1.png">
          </head>
          <body></body>
        </html>`;

      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, secureUrlHTML);

      return ogs({ url: 'www.test.com' })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.ogImage), [{
            url: 'test1.png', type: 'png',
          }]);
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), secureUrlHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    describe('when charset and chardet are unknown', function () {
      beforeEach(async function () {
        mockAgent.get('http://www.test.com')
          .intercept({ path: '/' })
          .reply(200, basicHTML);
        sandbox.stub(chardet, 'detect').returns(false);
      });

      it('using promises', function () {
        return ogs({ url: 'www.test.com' })
          .then(function (data) {
            assert.deepStrictEqual((data.result.success), true);
            assert.deepStrictEqual((data.result.ogTitle), 'test page');
            assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
            assert.deepStrictEqual((data.html), basicHTML);
            assert.ok(((data.response)) instanceof Response);
          });
      });
    });

    it('when passing in a custom tag', function () {
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, basicHTML);

      return ogs({
        url: 'www.test.com',
        customMetaTags: [{
          multiple: false,
          property: 'foo',
          fieldName: 'fooTag',
        }, {
          multiple: false,
          property: 'bar',
          fieldName: 'barTag',
        }],
      })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.customMetaTags?.fooTag), 'bar');
          assert.deepStrictEqual((data.result.ogTitle), 'test page');
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), basicHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    it('when passing in a custom tag and using multiples', function () {
      const basicMultiplesHTML = `
        <html>
          <head>
            <meta charset="utf-8">
            <meta property="og:description" content="test description">
            <meta property="og:title" content="test page">
            <meta property="foo" content="bar">
            <meta property="foo" content="foo">
          </head>
          <body>
            <h1>hello test page</h1>
            <img width="360" src="test.png" alt="test">
            <img width="360" alt="test2">
          </body>
        </html>`;
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, basicMultiplesHTML);

      return ogs({
        url: 'www.test.com',
        customMetaTags: [{
          multiple: true,
          property: 'foo',
          fieldName: 'fooTag',
        }],
      })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.customMetaTags?.fooTag), ['bar', 'foo']);
          assert.deepStrictEqual((data.result.ogTitle), 'test page');
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), basicMultiplesHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    it('when passing in a custom tag and nothing is found', function () {
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, basicHTML);

      return ogs({
        url: 'www.test.com',
        customMetaTags: [{
          multiple: false,
          property: 'bar',
          fieldName: 'barTag',
        }],
      })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.strictEqual((data.result.customMetaTags), undefined);
          assert.deepStrictEqual((data.result.ogTitle), 'test page');
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), basicHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    it('when passing in invalid custom tags', function () {
      return ogs({ html: basicHTML, customMetaTags: [{} as never] })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), 'Invalid Custom Meta Tags');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: Invalid Custom Meta Tags');
          assert.deepStrictEqual((data.result.success), false);
        });
    });
  });

  describe('should return the proper error data', function () {
    it('returns a normalized error when options is undefined', function () {
      return ogs(undefined as never)
        .then(function () {
          assert.fail('the request should have been rejected');
        })
        .catch(function (data) {
          assert.ok(((data)) instanceof Error);
          assert.strictEqual((data.message), 'Invalid URL');
          assert.strictEqual((data.name), 'OpenGraphScraperError');
          assert.strictEqual((data.error), true);
          assert.strictEqual((data.result.success), false);
          assert.strictEqual((data.result.requestUrl), undefined);
          assert.strictEqual((data.result.error), 'Invalid URL');
          assert.ok(((data.result.errorDetails)) instanceof Error);
          assert.strictEqual((data.response), undefined);
          assert.strictEqual((data.html), undefined);
        });
    });

    it('normalizes an object rejection from the underlying request', function () {
      fetchStub.rejects({ message: 'network failure' });

      return ogs({ url: 'www.testerror.com' })
        .then(function () {
          assert.fail('the request should have been rejected');
        })
        .catch(function (data) {
          assert.ok(((data)) instanceof Error);
          assert.strictEqual((data.message), 'Page not found');
          assert.strictEqual((data.name), 'OpenGraphScraperError');
          assert.strictEqual((data.error), true);
          assert.strictEqual((data.result.success), false);
          assert.strictEqual((data.result.requestUrl), 'www.testerror.com');
          assert.strictEqual((data.result.error), 'Page not found');
          assert.ok(((data.result.errorDetails)) instanceof Error);
          assert.strictEqual((data.response), undefined);
          assert.strictEqual((data.html), undefined);
        });
    });

    it('when a server error occurs but the request still works - 400', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(400);

      return ogs({ url: 'http://www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), '400 Bad Request');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: 400 Bad Request');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when the request sends a Response code 401 error', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(401, {
          message: 'Response code 401',
          code: '401',
        });

      return ogs({ url: 'http://www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), '401 Unauthorized');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: 401 Unauthorized');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when the request sends a 403 error', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(403, {
          message: '403 Forbidden',
          code: '403',
        });

      return ogs({ url: 'http://www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), '403 Forbidden');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: 403 Forbidden');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when the request sends a ENOTFOUND error', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(404, {
          message: 'server error',
          code: 'ENOTFOUND',
        });

      return ogs({ url: 'www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), '404 Not Found');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: 404 Not Found');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when the request failure code is ENOTFOUND', function () {
      return assertRequestFailure('ENOTFOUND');
    });

    it('when the request failure code is EHOSTUNREACH', function () {
      return assertRequestFailure('EHOSTUNREACH');
    });

    it('when the request failure code is ENETUNREACH', function () {
      return assertRequestFailure('ENETUNREACH');
    });

    it('when the request is aborted', function () {
      const abortError = Object.assign(new Error('request aborted'), { name: 'AbortError' });
      fetchStub.rejects(Object.assign(new Error('fetch failed'), { cause: abortError }));

      return ogs({ url: 'www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), 'The operation was aborted due to timeout');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: The operation was aborted due to timeout');
          assert.deepStrictEqual((data.result.success), false);
        });
    });

    it('when the request sends a 408 error', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(408, {
          message: '408 Request Timeout',
          code: '408',
        });

      return ogs({ url: 'http://www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), '408 Request Timeout');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: 408 Request Timeout');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when the request sends a 410 error', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(410, {
          message: '410 Gone',
          code: '410',
        });

      return ogs({ url: 'http://www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), '410 Gone');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: 410 Gone');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when the request sends a 429 error', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(429, {
          message: '429 Too Many Requests',
          code: '429',
        });

      return ogs({ url: 'http://www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), '429 Too Many Requests');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: 429 Too Many Requests');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when the request sends a general error', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(418, {
          message: '418 I\'m a teapot',
          code: '418',
        });

      return ogs({ url: 'http://www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), 'Server has returned a 400/500 error code');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: Server has returned a 400/500 error code');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when the request sends a Response code 500 error', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(500, {
          message: 'Response code 500',
          code: '500',
        });

      return ogs({ url: 'http://www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), '500 Internal Server Error');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: 500 Internal Server Error');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when the request sends a 502 error', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(502, {
          message: '502 Bad Gateway',
          code: '502',
        });

      return ogs({ url: 'http://www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), '502 Bad Gateway');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: 502 Bad Gateway');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when the request sends a 503 error', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(503, {
          message: '503 Service Unavailable',
          code: '503',
        });

      return ogs({ url: 'http://www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), '503 Service Unavailable');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: 503 Service Unavailable');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when the request sends a 504 error', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(504, {
          message: '504 Gateway Timeout',
          code: '504',
        });

      return ogs({ url: 'http://www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), '504 Gateway Timeout');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: 504 Gateway Timeout');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when an server sends back nothing', function () {
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200);

      return ogs({ url: 'www.test.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), 'Page not found');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: Page not found');
          assert.deepStrictEqual((data.result.requestUrl), 'www.test.com');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
        });
    });

    it('when an server sends back nothing, not even a buffer', function () {
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, '');

      return ogs({ url: 'www.test.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), 'Page not found');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: Page not found');
          assert.deepStrictEqual((data.result.requestUrl), 'www.test.com');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
        });
    });

    it('when a server error occurs', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(500, {
          message: '500 Internal Server Error',
          code: '500',
        });

      return ogs({ url: 'http://www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), '500 Internal Server Error');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: 500 Internal Server Error');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when a server error occurs but the request still works - 500', function () {
      mockAgent.get('http://www.testerror.com')
        .intercept({ path: '/' })
        .reply(500);

      return ogs({ url: 'http://www.testerror.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), '500 Internal Server Error');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: 500 Internal Server Error');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
          assert.deepStrictEqual((data.html), undefined);
        });
    });

    it('when trying to hit a non html pages', function () {
      return ogs({ url: 'www.test.com/test.png' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.result.error), 'Must scrape an HTML page');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: Must scrape an HTML page');
          assert.deepStrictEqual((data.result.requestUrl), 'www.test.com/test.png');
          assert.deepStrictEqual((data.response), undefined);
        });
    });

    it('should handle case-insensitive Content-Type headers', function () {
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, basicHTML, { headers: { 'Content-Type': 'Text/html; charset=utf-8' } });

      return ogs({ url: 'http://www.test.com' })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.error), false);
          assert.deepStrictEqual((data.result.ogTitle), 'test page');
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), basicHTML);
          assert.ok(((data.response)) instanceof Response);
        });
    });

    it('when trying to hit a non html pages based on content-type', function () {
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, { }, { headers: { 'content-type': 'foo' } });
      return ogs({ url: 'http://www.test.com' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.result.error), 'Page must return a header content-type with text/');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: Page must return a header content-type with text/');
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.response), undefined);
        });
    });

    it('when trying to hit a non html pages and has params', function () {
      return ogs({ url: 'www.test.com/test.pdf?123' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.result.error), 'Must scrape an HTML page');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: Must scrape an HTML page');
          assert.deepStrictEqual((data.result.requestUrl), 'www.test.com/test.pdf?123');
          assert.deepStrictEqual((data.response), undefined);
        });
    });

    it('when trying to hit a blacklist site', function () {
      return ogs({ url: 'www.test.com/test', blacklist: ['test.com'] })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.result.error), 'Host name has been black listed');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: Host name has been black listed');
          assert.deepStrictEqual((data.result.requestUrl), 'www.test.com/test');
          assert.deepStrictEqual((data.response), undefined);
        });
    });

    it('when trying to hit a empty url', function () {
      return ogs({ url: '' })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.result.error), 'Invalid URL');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: Invalid URL');
          assert.deepStrictEqual((data.result.requestUrl), '');
          assert.deepStrictEqual((data.response), undefined);
        });
    });

    it('when trying to hit a URL and you are passing in a HTML page', function () {
      return ogs({ url: 'www.test.com', html: basicHTML })
        .then(function () {
          assert.deepStrictEqual((''), 'this should not happen');
        })
        .catch(function (data) {
          assert.deepStrictEqual((data.error), true);
          assert.deepStrictEqual((data.result.error), 'Must specify either `url` or `html`, not both');
          assert.deepStrictEqual((data.result.errorDetails.toString()), 'Error: Must specify either `url` or `html`, not both');
          assert.deepStrictEqual((data.result.requestUrl), 'www.test.com');
          assert.deepStrictEqual((data.result.success), false);
          assert.deepStrictEqual((data.response), undefined);
        });
    });
  });

  describe('when the character encoding is not UTF-8', function () {
    it('using just a url', function () {
      const html = `
      <html>
        <head>
          <meta charset="shift_jis">
          <meta property="og:description" content="OG説明">
          <meta property="og:title" content="OGタイトル">
          <meta property="foo" content="バー">
        </head>
        <body>
          <h1>こんにちは</h1>
          <img width="360" src="test.png" alt="テスト画像">
          <img width="360" alt="テスト画像2">
        </body>
      </html>
      `;
      const htmlBuffer = iconv.encode(html, 'shift_jis');
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, htmlBuffer);

      return ogs({ url: 'www.test.com' })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.ogTitle), 'OGタイトル');
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), html);
          assert.ok(((data.response)) instanceof Response);
        });
    });
  });

  describe('when the character encoding is not UTF-8 - using http-equiv meta tag', function () {
    it('using just a url', function () {
      const html = `
      <html>
        <head>
          <meta http-equiv="Content-Type" content="text/html; charset=Shift_JIS">
          <meta property="og:description" content="OG説明">
          <meta property="og:title" content="OGタイトル">
          <meta property="foo" content="バー">
        </head>
        <body>
          <h1>こんにちは</h1>
          <img width="360" src="test.png" alt="テスト画像">
          <img width="360" alt="テスト画像2">
        </body>
      </html>
      `;
      const htmlBuffer = iconv.encode(html, 'shift_jis');
      mockAgent.get('http://www.test.com')
        .intercept({ path: '/' })
        .reply(200, htmlBuffer);

      return ogs({ url: 'www.test.com' })
        .then(function (data) {
          assert.deepStrictEqual((data.result.success), true);
          assert.deepStrictEqual((data.result.ogTitle), 'OGタイトル');
          assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
          assert.deepStrictEqual((data.html), html);
          assert.ok(((data.response)) instanceof Response);
        });
    });
  });
});
