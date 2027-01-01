import assert from 'node:assert';
import { afterEach, describe, it } from 'node:test';
import sinon from 'sinon';
import undici = require('undici');

import { addIframe } from '../../lib/iframe';
import type { OgObjectInternal } from '../../lib/types';

describe('iframe fallbacks', function () {
  const sandbox = sinon.createSandbox();

  afterEach(function () {
    sandbox.restore();
  });

  it('uses a Twitter player as an escaped iframe fallback', async function () {
    const ogObject: OgObjectInternal = {
      twitterPlayer: [{
        url: 'https://example.com/player?a=1&b="two"',
        width: 640,
        height: 360,
      }],
    };

    await addIframe('<html></html>', ogObject, { html: '<html></html>' });

    assert.strictEqual(
      ogObject.iframe,
      '<iframe src="https://example.com/player?a=1&amp;b=&quot;two&quot;" frameborder="0" scrolling="no" width="640" height="360"></iframe>',
    );
  });

  it('omits Twitter iframe dimensions when they are not set', async function () {
    const ogObject: OgObjectInternal = {
      twitterPlayer: [{
        url: 'https://example.com/player',
      }],
    };

    await addIframe('<html></html>', ogObject, { html: '<html></html>' });

    assert.strictEqual(
      ogObject.iframe,
      '<iframe src="https://example.com/player" frameborder="0" scrolling="no"></iframe>',
    );
  });

  it('does not make oEmbed requests for supplied HTML', async function () {
    const ogObject: OgObjectInternal = {};
    await addIframe(
      '<link rel="alternate" type="application/json+oembed" href="/oembed">',
      ogObject,
      { html: '<link rel="alternate" type="application/json+oembed" href="/oembed">', url: undefined },
    );
    assert.strictEqual(ogObject.iframe, undefined);
  });

  it('uses a document oEmbed link and replaces the iframe', async function () {
    const fetchStub = sandbox.stub(undici, 'fetch').resolves(new Response(JSON.stringify({
      html: '  <iframe src="https://example.com/embed"></iframe>  ',
    }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }));
    const ogObject: OgObjectInternal = {};

    await addIframe(
      '<link rel="alternate" type="application/json+oembed; charset=utf-8" href="/oembed">',
      ogObject,
      { url: 'http://1.1.1.1/article' },
    );

    assert.strictEqual(
      ogObject.iframe,
      '<iframe src="https://example.com/embed"></iframe>',
    );
    assert.strictEqual(
      fetchStub.firstCall.args[0],
      'http://1.1.1.1/oembed?url=http%3A%2F%2F1.1.1.1%2Farticle&format=json',
    );
  });

  it('ignores malformed oEmbed links and preserves a Twitter iframe fallback', async function () {
    const fetchStub = sandbox.stub(undici, 'fetch').resolves(new Response('not-json', {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }));
    const ogObject: OgObjectInternal = {
      twitterPlayer: [{ url: 'https://example.com/twitter-player' }],
    };
    const originalIframe = '<iframe src="https://example.com/twitter-player" frameborder="0" scrolling="no"></iframe>';

    await addIframe(
      '<link rel="alternate" type="text/xml+oembed" href="javascript:alert(1)">',
      ogObject,
      { url: 'http://1.1.1.1/article' },
    );

    assert.strictEqual(ogObject.iframe, originalIframe);
    assert.strictEqual(fetchStub.called, false);
  });

  it('does not replace a fallback for oEmbed JSON without an iframe HTML string', async function () {
    sandbox.stub(undici, 'fetch').resolves(new Response(JSON.stringify({
      html: '   ',
    }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }));
    const ogObject: OgObjectInternal = {
      twitterPlayer: [{ url: 'https://example.com/twitter-player' }],
    };

    await addIframe(
      '<link rel="alternate" type="text/xml+oembed" href="https://1.1.1.1/oembed">',
      ogObject,
      { url: 'http://1.1.1.1/article' },
    );

    assert.strictEqual(
      ogObject.iframe,
      '<iframe src="https://example.com/twitter-player" frameborder="0" scrolling="no"></iframe>',
    );
  });

  it('does not make a request for an invalid page URL', async function () {
    const fetchStub = sandbox.stub(undici, 'fetch');

    const ogObject: OgObjectInternal = {};
    await addIframe('<html></html>', ogObject, { url: 'not a URL' });

    assert.strictEqual(ogObject.iframe, undefined);
    assert.strictEqual(fetchStub.called, false);
  });
});
