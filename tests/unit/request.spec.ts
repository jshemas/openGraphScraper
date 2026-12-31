import assert from 'node:assert/strict';
import { describe, afterEach, it } from 'node:test';
import sinon from 'sinon';
import undici = require('undici');
import requestAndResultsFormatter, {
  fetchPublicUrlJson,
  fetchPublicUrlText,
} from '../../lib/request';
import { MAX_HTML_LENGTH } from '../../lib/utils';

const sandbox = sinon.createSandbox();

describe('request and results formatter', function () {
  afterEach(function () {
    sandbox.restore();
  });

  it('returns undefined for malformed JSON oEmbed responses', async function () {
    sandbox.stub(undici, 'fetch').resolves(new Response('<not-json>', {
      status: 200,
    }));

    const parsed = await fetchPublicUrlJson(
      'http://1.1.1.1/oembed',
      {},
      1024 * 1024,
    );

    assert.strictEqual(parsed, undefined);
  });

  it('sets default headers and timeout while preserving fetch options', async function () {
    const fetchStub = sandbox.stub(undici, 'fetch').resolves(new Response('<html><body>ok</body></html>', {
      headers: { 'content-type': 'text/html' },
    }));

    await requestAndResultsFormatter({
      url: 'http://1.1.1.1',
      timeout: 3,
      fetchOptions: {
        method: 'POST',
        headers: { 'x-custom-header': 'retained' },
      },
    });

    assert.strictEqual((fetchStub.calledOnce), true);
    const [, options] = fetchStub.firstCall.args;
    const headers = new Headers(options?.headers);
    assert.strictEqual((options?.method), 'POST');
    assert.strictEqual((headers.get('Origin')), 'http://1.1.1.1');
    assert.strictEqual((headers.get('Accept')), 'text/html');
    assert.strictEqual((headers.get('x-custom-header')), 'retained');
    assert.ok((options?.signal) instanceof AbortSignal);
  });

  it('supports tuple-array fetch headers', async function () {
    const fetchStub = sandbox.stub(undici, 'fetch').resolves(new Response('<html><body>ok</body></html>', {
      headers: { 'content-type': 'text/html' },
    }));

    await requestAndResultsFormatter({
      url: 'http://1.1.1.1',
      fetchOptions: {
        headers: [['x-custom-header', 'retained']],
      },
    });

    const [, options] = fetchStub.firstCall.args;
    const headers = new Headers(options?.headers);
    assert.strictEqual((headers.get('Origin')), 'http://1.1.1.1');
    assert.strictEqual((headers.get('Accept')), 'text/html');
    assert.strictEqual((headers.get('x-custom-header')), 'retained');
  });

  it('encodes non-Latin URLs before fetching', async function () {
    const fetchStub = sandbox.stub(undici, 'fetch').resolves(new Response('<html></html>', {
      headers: { 'content-type': 'text/html' },
    }));

    await requestAndResultsFormatter({ url: 'http://example.com/тест' });

    assert.strictEqual((fetchStub.firstCall.args[0]), 'http://example.com/%D1%82%D0%B5%D1%81%D1%82');
  });

  it('rejects responses without a text content type', async function () {
    let bodyCancelled = false;
    const response = new Response(new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('image bytes'));
      },
      cancel() {
        bodyCancelled = true;
      },
    }), {
      status: 200,
      headers: { 'content-type': 'image/png' },
    });
    sandbox.stub(undici, 'fetch').resolves(response);

    let error: Error | undefined;
    try {
      await requestAndResultsFormatter({ url: 'http://1.1.1.1' });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error?.message), 'Page must return a header content-type with text/');
    assert.strictEqual((bodyCancelled), true);
  });

  it('rejects response bodies larger than the configured maximum', async function () {
    sandbox.stub(undici, 'fetch').resolves(new Response(new Uint8Array(MAX_HTML_LENGTH + 1), {
      status: 200,
      headers: { 'content-type': 'text/html' },
    }));

    let error: Error | undefined;
    try {
      await requestAndResultsFormatter({ url: 'http://1.1.1.1' });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error?.message), `Page response exceeds the ${String(MAX_HTML_LENGTH)}-byte limit.`);
  });

  it('rejects empty response bodies as Page not found', async function () {
    sandbox.stub(undici, 'fetch').resolves(new Response('', {
      status: 200,
      headers: { 'content-type': 'text/html' },
    }));

    let error: Error | undefined;
    try {
      await requestAndResultsFormatter({ url: 'http://1.1.1.1' });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error?.message), 'Page not found');
  });

  it('maps generic HTTP 4xx and 5xx responses to server errors', async function () {
    sandbox.stub(undici, 'fetch').resolves(new Response('error', {
      status: 418,
      headers: { 'content-type': 'text/html' },
    }));

    let error: Error | undefined;
    try {
      await requestAndResultsFormatter({ url: 'http://1.1.1.1' });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error?.message), 'Server has returned a 400/500 error code');
  });

  it('unwraps fetch failures with a cause', async function () {
    const cause = Object.assign(new Error('connection reset'), { code: 'ECONNRESET' });
    sandbox.stub(undici, 'fetch').rejects(Object.assign(new Error('fetch failed'), { cause }));

    let error: Error | undefined;
    try {
      await requestAndResultsFormatter({ url: 'http://1.1.1.1' });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error), cause);
  });

  it('returns text and merges custom oEmbed headers', async function () {
    const fetchStub = sandbox.stub(undici, 'fetch').resolves(new Response('{"title":"Example"}', {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }));

    const text = await fetchPublicUrlText(
      'http://1.1.1.1/oembed',
      {
        timeout: 2,
        fetchOptions: { headers: { 'x-api-key': 'test-key' } },
      },
      1024,
    );

    assert.strictEqual(text, '{"title":"Example"}');
    const [, options] = fetchStub.firstCall.args;
    const headers = new Headers(options?.headers);
    assert.strictEqual(headers.get('accept'), 'application/json, application/xml, text/xml');
    assert.strictEqual(headers.get('x-api-key'), 'test-key');
  });

  it('rejects non-successful oEmbed responses', async function () {
    sandbox.stub(undici, 'fetch').resolves(new Response('missing', {
      status: 404,
    }));

    await assert.rejects(
      fetchPublicUrlText('http://1.1.1.1/oembed', {}, 1024),
      /oEmbed request returned 404/,
    );
  });

  it('rejects oEmbed bodies declared larger than the configured maximum', async function () {
    sandbox.stub(undici, 'fetch').resolves(new Response('too large', {
      status: 200,
      headers: { 'content-length': '1025' },
    }));

    await assert.rejects(
      fetchPublicUrlText('http://1.1.1.1/oembed', {}, 1024),
      /Page response exceeds the 1024-byte limit/,
    );
  });

  it('parses valid JSON oEmbed responses', async function () {
    sandbox.stub(undici, 'fetch').resolves(new Response('{"title":"Example"}', {
      status: 200,
    }));

    const parsed = await fetchPublicUrlJson(
      'http://1.1.1.1/oembed',
      {},
      1024,
    );

    assert.deepStrictEqual(parsed, { title: 'Example' });
  });

  it('rejects blacklisted hostnames before fetching', async function () {
    const fetchStub = sandbox.stub(undici, 'fetch');

    await assert.rejects(
      requestAndResultsFormatter({
        url: 'http://blocked.example/page',
        blacklist: ['blocked.example'],
      }),
      /Host name has been black listed/,
    );
    assert.strictEqual(fetchStub.called, false);
  });

  it('returns a redirect response when redirect mode is manual', async function () {
    const fetchStub = sandbox.stub(undici, 'fetch').resolves(new Response('redirect body', {
      status: 302,
      headers: { location: 'http://8.8.8.8/next' },
    }));

    const { response } = await requestAndResultsFormatter({
      url: 'http://1.1.1.1',
      fetchOptions: { redirect: 'manual' },
    });

    assert.strictEqual((response.status), 302);
    assert.strictEqual((fetchStub.calledOnce), true);
  });

  it('rejects redirects when redirect mode is error', async function () {
    sandbox.stub(undici, 'fetch').resolves(new Response('', {
      status: 302,
      headers: { location: 'http://8.8.8.8/next' },
    }));

    let error: Error | undefined;
    try {
      await requestAndResultsFormatter({
        url: 'http://1.1.1.1',
        fetchOptions: { redirect: 'error' },
      });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error?.message), 'Request was redirected');
  });

  it('follows cross-origin POST redirects without forwarding sensitive headers or the body', async function () {
    const fetchStub = sandbox.stub(undici, 'fetch');
    fetchStub.onFirstCall().resolves(new Response('', {
      status: 302,
      headers: { location: 'https://8.8.8.8/next' },
    }));
    fetchStub.onSecondCall().resolves(new Response('<html><body>ok</body></html>'));

    await requestAndResultsFormatter({
      url: 'http://1.1.1.1/private?token=secret#fragment',
      fetchOptions: {
        method: 'POST',
        body: 'request body',
        headers: {
          authorization: 'secret',
          cookie: 'session=secret',
          cookie2: 'legacy=secret',
          host: '1.1.1.1',
          'proxy-authorization': 'proxy-secret',
          'content-type': 'text/plain',
          'x-custom-header': 'retained',
        },
      },
    });

    assert.strictEqual((fetchStub.calledTwice), true);
    const firstOptions = fetchStub.firstCall.args[1];
    const secondOptions = fetchStub.secondCall.args[1];
    assert.strictEqual((new Headers(firstOptions?.headers).get('origin')), 'http://1.1.1.1');
    const headers = new Headers(secondOptions?.headers);
    assert.strictEqual((secondOptions?.method), 'GET');
    assert.strictEqual((secondOptions?.body), undefined);
    [
      'authorization',
      'cookie',
      'cookie2',
      'host',
      'proxy-authorization',
      'content-type',
      'origin',
    ].forEach((header) => assert.strictEqual((headers.has(header)), false));
    assert.strictEqual((headers.get('x-custom-header')), 'retained');
  });

  it('changes non-GET and non-HEAD methods to GET for 303 redirects', async function () {
    const fetchStub = sandbox.stub(undici, 'fetch');
    fetchStub.onFirstCall().resolves(new Response('', {
      status: 303,
      headers: { location: '/next' },
    }));
    fetchStub.onSecondCall().resolves(new Response('<html><body>ok</body></html>'));

    await requestAndResultsFormatter({
      url: 'http://1.1.1.1',
      fetchOptions: { method: 'PUT', body: 'request body' },
    });

    const secondOptions = fetchStub.secondCall.args[1];
    assert.strictEqual((secondOptions?.method), 'GET');
    assert.strictEqual((secondOptions?.body), undefined);
  });

  it('stops after the maximum number of redirects', async function () {
    const fetchStub = sandbox.stub(undici, 'fetch').callsFake(async () => new Response('', {
      status: 302,
      headers: { location: 'http://1.1.1.1/next' },
    }));

    let error: Error | undefined;
    try {
      await requestAndResultsFormatter({ url: 'http://1.1.1.1' });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error?.message), 'Maximum redirect count exceeded');
    assert.strictEqual((fetchStub.callCount), 21);
  });

  it('uses the charset from a named charset meta tag', async function () {
    const body = Buffer.from(
      '<html><head><meta name="charset" content="windows-1252"></head><body>caf\xe9</body></html>',
      'latin1',
    );
    sandbox.stub(undici, 'fetch').resolves(new Response(body));

    const { body: decodedBody } = await requestAndResultsFormatter({ url: 'http://1.1.1.1' });

    assert.ok((decodedBody).includes('café'));
  });
});
