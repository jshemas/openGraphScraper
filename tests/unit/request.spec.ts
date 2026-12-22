import { expect } from 'chai';
import sinon from 'sinon';
import undici = require('undici');
import requestAndResultsFormatter from '../../lib/request';
import { MAX_HTML_LENGTH } from '../../lib/utils';

const sandbox = sinon.createSandbox();

describe('request and results formatter', function () {
  afterEach(function () {
    sandbox.restore();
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

    expect(fetchStub.calledOnce).to.equal(true);
    const [, options] = fetchStub.firstCall.args;
    const headers = new Headers(options?.headers);
    expect(options?.method).to.equal('POST');
    expect(headers.get('Origin')).to.equal('http://1.1.1.1');
    expect(headers.get('Accept')).to.equal('text/html');
    expect(headers.get('x-custom-header')).to.equal('retained');
    expect(options?.signal).to.be.an.instanceOf(AbortSignal);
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
    expect(headers.get('Origin')).to.equal('http://1.1.1.1');
    expect(headers.get('Accept')).to.equal('text/html');
    expect(headers.get('x-custom-header')).to.equal('retained');
  });

  it('encodes non-Latin URLs before fetching', async function () {
    const fetchStub = sandbox.stub(undici, 'fetch').resolves(new Response('<html></html>', {
      headers: { 'content-type': 'text/html' },
    }));

    await requestAndResultsFormatter({ url: 'http://example.com/тест' });

    expect(fetchStub.firstCall.args[0]).to.equal('http://example.com/%D1%82%D0%B5%D1%81%D1%82');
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

    expect(error?.message).to.equal('Page must return a header content-type with text/');
    expect(bodyCancelled).to.equal(true);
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

    expect(error?.message).to.equal(`Page response exceeds the ${String(MAX_HTML_LENGTH)}-byte limit.`);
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

    expect(error?.message).to.equal('Page not found');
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

    expect(error?.message).to.equal('Server has returned a 400/500 error code');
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

    expect(error).to.equal(cause);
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

    expect(response.status).to.equal(302);
    expect(fetchStub.calledOnce).to.equal(true);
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

    expect(error?.message).to.equal('Request was redirected');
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

    expect(fetchStub.calledTwice).to.equal(true);
    const firstOptions = fetchStub.firstCall.args[1];
    const secondOptions = fetchStub.secondCall.args[1];
    expect(new Headers(firstOptions?.headers).get('origin')).to.equal('http://1.1.1.1');
    const headers = new Headers(secondOptions?.headers);
    expect(secondOptions?.method).to.equal('GET');
    expect(secondOptions?.body).to.equal(undefined);
    [
      'authorization',
      'cookie',
      'cookie2',
      'host',
      'proxy-authorization',
      'content-type',
      'origin',
    ].forEach((header) => expect(headers.has(header), header).to.equal(false));
    expect(headers.get('x-custom-header')).to.equal('retained');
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
    expect(secondOptions?.method).to.equal('GET');
    expect(secondOptions?.body).to.equal(undefined);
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

    expect(error?.message).to.equal('Maximum redirect count exceeded');
    expect(fetchStub.callCount).to.equal(21);
  });

  it('uses the charset from a named charset meta tag', async function () {
    const body = Buffer.from(
      '<html><head><meta name="charset" content="windows-1252"></head><body>caf\xe9</body></html>',
      'latin1',
    );
    sandbox.stub(undici, 'fetch').resolves(new Response(body));

    const { body: decodedBody } = await requestAndResultsFormatter({ url: 'http://1.1.1.1' });

    expect(decodedBody).to.contain('café');
  });
});
