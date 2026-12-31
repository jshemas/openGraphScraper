import assert from 'node:assert';
import { describe, it } from 'node:test';

import { addIframe } from '../../lib/iframe';
import type { OgObjectInternal } from '../../lib/types';

describe('iframe fallbacks', function () {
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

  it('does not make oEmbed requests for supplied HTML', async function () {
    const ogObject: OgObjectInternal = {};
    await addIframe(
      '<link rel="alternate" type="application/json+oembed" href="/oembed">',
      ogObject,
      { html: '<link rel="alternate" type="application/json+oembed" href="/oembed">', url: undefined },
    );
    assert.strictEqual(ogObject.iframe, undefined);
  });
});
