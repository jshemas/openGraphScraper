import assert from 'node:assert/strict';
import { describe, afterEach, it } from 'node:test';
import sinon from 'sinon';

import setOptionsAndReturnOpenGraphResults from '../../lib/openGraphScraper';
import * as extractModule from '../../lib/extract';
import * as iframeModule from '../../lib/iframe';
import * as requestModule from '../../lib/request';
import * as utils from '../../lib/utils';

const sandbox = sinon.createSandbox();

describe('setOptionsAndReturnOpenGraphResults', function () {
  afterEach(function () {
    sandbox.restore();
  });

  it('extracts metadata directly from an HTML string', async function () {
    const requestStub = sandbox.stub(requestModule, 'default');

    const html = '<html><head><meta property="og:title" content="Test"></head></html>';
    const result = await setOptionsAndReturnOpenGraphResults({ html });

    assert.strictEqual((result.ogObject.success), true);
    assert.strictEqual((result.ogObject.ogTitle), 'Test');
    assert.deepStrictEqual((result.response), { body: html });
    assert.strictEqual((result.html), html);
    assert.strictEqual((requestStub.called), false);
  });

  it('passes HTML, extracted metadata, and options to iframe enrichment', async function () {
    const html = '<html><head><meta property="og:title" content="Test"></head></html>';
    const ogObject = { success: true, ogTitle: 'Test' };
    sandbox.stub(extractModule, 'default').returns(ogObject as never);
    const iframeStub = sandbox.stub(iframeModule, 'addIframe').resolves(ogObject as never);

    const result = await setOptionsAndReturnOpenGraphResults({
      html,
      customMetaTags: [{ fieldName: 'foo', multiple: false, property: 'og:foo' }],
    });

    assert.strictEqual((iframeStub.calledOnce), true);
    assert.strictEqual((iframeStub.firstCall.args[0]), html);
    assert.strictEqual((iframeStub.firstCall.args[1]), ogObject);
    assert.strictEqual((iframeStub.firstCall.args[2].customMetaTags?.[0].fieldName), 'foo');
    assert.strictEqual((result.ogObject), ogObject);
  });

  it('rejects when URL and HTML are both specified', async function () {
    let error: Error | undefined;
    try {
      await setOptionsAndReturnOpenGraphResults({
        url: 'https://example.com',
        html: '<html></html>',
      });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error?.message), 'Must specify either `url` or `html`, not both');
  });

  it('rejects invalid custom meta tags', async function () {
    let error: Error | undefined;
    try {
      await setOptionsAndReturnOpenGraphResults({
        html: '<html></html>',
        customMetaTags: [{} as never],
      });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error?.message), 'Invalid Custom Meta Tags');
  });

  it('rejects an invalid URL', async function () {
    let error: Error | undefined;
    try {
      await setOptionsAndReturnOpenGraphResults({ url: '' });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error?.message), 'Invalid URL');
  });

  it('rejects non-HTML URLs', async function () {
    let error: Error | undefined;
    try {
      await setOptionsAndReturnOpenGraphResults({ url: 'https://example.com/file.pdf' });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error?.message), 'Must scrape an HTML page');
  });

  it('rejects blacklisted URLs', async function () {
    let error: Error | undefined;
    try {
      await setOptionsAndReturnOpenGraphResults({
        url: 'https://example.com',
        blacklist: ['example.com'],
      });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error?.message), 'Host name has been black listed');
  });

  it('forwards formatted URL, request response, and HTML on success', async function () {
    sandbox.stub(utils, 'validateAndFormatURL').returns({
      url: 'https://example.com/formatted',
      protocol: 'https:',
    });
    sandbox.stub(requestModule, 'default').resolves({
      body: '<html><head><title>Formatted</title></head></html>',
      response: { status: 200 },
    });
    sandbox.stub(extractModule, 'default').returns({ success: true, ogTitle: 'Formatted' } as never);

    const result = await setOptionsAndReturnOpenGraphResults({
      url: 'example.com/formatted',
    });

    assert.strictEqual((utils.validateAndFormatURL.calledOnce), true);
    assert.strictEqual((result.ogObject.requestUrl), 'https://example.com/formatted');
    assert.strictEqual((result.ogObject.ogTitle), 'Formatted');
    assert.deepStrictEqual((result.response), { status: 200 });
    assert.strictEqual((result.html), '<html><head><title>Formatted</title></head></html>');
  });

  for (const code of ['ENOTFOUND', 'EHOSTUNREACH', 'ENETUNREACH']) {
    it(`maps ${code} request failures to Page not found`, async function () {
      sandbox.stub(requestModule, 'default').rejects(Object.assign(new Error('network failure'), { code }));

      let error: Error | undefined;
      try {
        await setOptionsAndReturnOpenGraphResults({ url: 'https://example.com' });
      } catch (caught) {
        error = caught as Error;
      }

      assert.strictEqual((error?.message), 'Page not found');
    });
  }

  it('maps AbortError request failures to a timeout error', async function () {
    sandbox.stub(requestModule, 'default').rejects(Object.assign(new Error('aborted'), { name: 'AbortError' }));

    let error: Error | undefined;
    try {
      await setOptionsAndReturnOpenGraphResults({ url: 'https://example.com' });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error?.message), 'The operation was aborted due to timeout');
  });

  it('rethrows existing Error instances unchanged', async function () {
    const originalError = new Error('request rejected');
    sandbox.stub(requestModule, 'default').rejects(originalError);

    let error: Error | undefined;
    try {
      await setOptionsAndReturnOpenGraphResults({ url: 'https://example.com' });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error), originalError);
  });

  it('rethrows errors raised while extracting successful response HTML', async function () {
    const originalError = new Error('extract rejected');
    sandbox.stub(requestModule, 'default').resolves({
      body: '<html></html>',
      response: { status: 200 },
    });
    sandbox.stub(extractModule, 'default').throws(originalError);

    let error: Error | undefined;
    try {
      await setOptionsAndReturnOpenGraphResults({ url: 'https://example.com' });
    } catch (caught) {
      error = caught as Error;
    }

    assert.strictEqual((error), originalError);
  });

  for (const rejection of ['network failure', null, 42]) {
    it(`converts an unknown ${typeof rejection} rejection to Page not found`, async function () {
      sandbox.stub(requestModule, 'default').callsFake(async () => Promise.reject(rejection));

      let error: Error | undefined;
      try {
        await setOptionsAndReturnOpenGraphResults({ url: 'https://example.com' });
      } catch (caught) {
        error = caught as Error;
      }

      assert.strictEqual((error?.message), 'Page not found');
    });
  }

  it('rejects binary PDF input before parsing', async function () {
    const pdfBuffer = Buffer.alloc(100 * 1024);
    pdfBuffer.write('%PDF-1.4\n', 0);
    for (let index = 10; index < pdfBuffer.length; index += 1) {
      pdfBuffer[index] = Math.floor(Math.random() * 256);
    }

    let error: Error | undefined;
    try {
      await setOptionsAndReturnOpenGraphResults({ html: pdfBuffer.toString('utf8') });
    } catch (data) {
      error = data as Error;
    }

    assert.strictEqual((error?.message), 'HTML input appears to be binary data.');
  });

  it('rejects HTML input larger than the size limit', async function () {
    const html = ' '.repeat(10 * 1024 * 1024 + 1);

    let error: Error | undefined;
    try {
      await setOptionsAndReturnOpenGraphResults({ html: html });
    } catch (data) {
      error = data as Error;
    }

    assert.strictEqual((error?.message), 'HTML input exceeds the 10485760-character limit.');
  });
});
