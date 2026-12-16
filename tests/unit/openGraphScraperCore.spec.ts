import { expect } from 'chai';
import sinon from 'sinon';

import setOptionsAndReturnOpenGraphResults from '../../lib/openGraphScraper';
import * as extractModule from '../../lib/extract';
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

    expect(result.ogObject.success).to.equal(true);
    expect(result.ogObject.ogTitle).to.equal('Test');
    expect(result.response).to.deep.equal({ body: html });
    expect(result.html).to.equal(html);
    expect(requestStub.called).to.equal(false);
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

    expect(error?.message).to.equal('Must specify either `url` or `html`, not both');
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

    expect(error?.message).to.equal('Invalid Custom Meta Tags');
  });

  it('rejects an invalid URL', async function () {
    let error: Error | undefined;
    try {
      await setOptionsAndReturnOpenGraphResults({ url: '' });
    } catch (caught) {
      error = caught as Error;
    }

    expect(error?.message).to.equal('Invalid URL');
  });

  it('rejects non-HTML URLs', async function () {
    let error: Error | undefined;
    try {
      await setOptionsAndReturnOpenGraphResults({ url: 'https://example.com/file.pdf' });
    } catch (caught) {
      error = caught as Error;
    }

    expect(error?.message).to.equal('Must scrape an HTML page');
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

    expect(error?.message).to.equal('Host name has been black listed');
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

    expect(utils.validateAndFormatURL.calledOnce).to.equal(true);
    expect(result.ogObject.requestUrl).to.equal('https://example.com/formatted');
    expect(result.ogObject.ogTitle).to.equal('Formatted');
    expect(result.response).to.deep.equal({ status: 200 });
    expect(result.html).to.equal('<html><head><title>Formatted</title></head></html>');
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

      expect(error?.message).to.equal('Page not found');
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

    expect(error?.message).to.equal('The operation was aborted due to timeout');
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

    expect(error).to.equal(originalError);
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

      expect(error?.message).to.equal('Page not found');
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

    expect(error?.message).to.equal('HTML input appears to be binary data.');
  });

  it('rejects HTML input larger than the size limit', async function () {
    const html = ' '.repeat(10 * 1024 * 1024 + 1);

    let error: Error | undefined;
    try {
      await setOptionsAndReturnOpenGraphResults({ html: html });
    } catch (data) {
      error = data as Error;
    }

    expect(error?.message).to.equal('HTML input exceeds the 10485760-character limit.');
  });
});
