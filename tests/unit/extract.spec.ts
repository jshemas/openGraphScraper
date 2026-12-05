import { expect } from 'chai';
import sinon from 'sinon';

import extractMetaTags from '../../lib/extract';

const sandbox = sinon.createSandbox();

describe('extract meta tags', function () {
  afterEach(function () {
    sandbox.restore();
  });

  it('matches meta names case-insensitively and ignores missing content', function () {
    const result = extractMetaTags(`
      <html><head>
        <meta NAME="OG:TITLE" CONTENT="Test title">
        <meta property="og:description">
        <meta content="missing property name">
      </head></html>
    `, { onlyGetOpenGraphInfo: true });

    expect(result.ogTitle).to.equal('Test title');
    expect(result.ogDescription).to.equal(undefined);
  });

  it('ignores empty meta values', function () {
    const result = extractMetaTags(`
      <html><head>
        <meta property="og:url" content="">
        <meta name="author" content="">
      </head></html>
    `, { onlyGetOpenGraphInfo: true });

    expect(result).to.not.have.property('ogUrl');
    expect(result).to.not.have.property('author');
  });

  it('extracts single and multiple custom meta tags', function () {
    const result = extractMetaTags(`
      <html><head>
        <meta property="custom:author" content="Ada">
        <meta property="custom:author" content="Grace">
        <meta property="custom:feature" content="alpha">
        <meta property="custom:feature" content="beta">
      </head></html>
    `, {
      onlyGetOpenGraphInfo: true,
      customMetaTags: [
        { fieldName: 'author', property: 'custom:author', multiple: false },
        { fieldName: 'feature', property: 'custom:feature', multiple: true },
      ],
    });

    expect(result.customMetaTags).to.deep.equal({
      author: 'Grace',
      feature: ['alpha', 'beta'],
    });
  });

  it('removes customMetaTags when no custom tag matched', function () {
    const result = extractMetaTags(`
      <html><head>
        <meta property="og:title" content="Test title">
      </head></html>
    `, {
      onlyGetOpenGraphInfo: true,
      customMetaTags: [
        { fieldName: 'missing', property: 'custom:missing', multiple: false },
      ],
    });

    expect(result.customMetaTags).to.equal(undefined);
  });

  it('associates structured metadata with each image root and aliases', function () {
    const result = extractMetaTags(`
      <html><head>
        <meta property="og:image" content="https://example.com/first.jpg">
        <meta property="og:image:url" content="https://example.com/first.jpg">
        <meta property="og:image:width" content="100">
        <meta property="og:image:height" content="50">
        <meta property="og:image:alt" content="First">
        <meta property="og:image" content="https://example.com/second.jpg">
        <meta property="og:image:url" content="https://example.com/second.jpg">
        <meta property="og:image:width" content="200">
        <meta property="og:image:height" content="100">
        <meta property="og:image:alt" content="Second">
      </head></html>
    `, { onlyGetOpenGraphInfo: true });

    expect(result.ogImage).to.have.length(2);
    expect(result.ogImage).to.deep.include({
      url: 'https://example.com/first.jpg',
      width: '100',
      height: '50',
      alt: 'First',
    });
    expect(result.ogImage).to.deep.include({
      url: 'https://example.com/second.jpg',
      width: '200',
      height: '100',
      alt: 'Second',
    });
  });

  it('does not associate structured image metadata before an image root', function () {
    const result = extractMetaTags(`
      <html><head>
        <meta property="og:image:width" content="100">
        <meta property="og:image:height" content="50">
        <meta property="og:image:alt" content="Orphan">
      </head></html>
    `, { onlyGetOpenGraphInfo: true });

    expect(result.ogImage).to.equal(undefined);
  });

  it('skips fallbacks and JSON-LD when onlyGetOpenGraphInfo is true', function () {
    const result = extractMetaTags(`
      <html><head>
        <title>Fallback title</title>
        <script type="application/ld+json">{"name":"Example"}</script>
      </head></html>
    `, { onlyGetOpenGraphInfo: true });

    expect(result.ogTitle).to.equal(undefined);
    expect(result.jsonLD).to.equal(undefined);
  });

  it('runs fallbacks and JSON-LD for array-only Open Graph options', function () {
    const result = extractMetaTags(`
      <html><head>
        <title>Fallback title</title>
        <script type="application/ld+json">{"name":"Example"}</script>
      </head></html>
    `, { onlyGetOpenGraphInfo: ['image'] });

    expect(result.ogTitle).to.equal('Fallback title');
    expect(result.jsonLD).to.deep.equal([{ name: 'Example' }]);
  });

  it('ignores empty, primitive, and null JSON-LD values', function () {
    const result = extractMetaTags(`
      <html>
        <script type="application/ld+json"></script>
        <script type="application/ld+json">null</script>
        <script type="application/ld+json">"text"</script>
        <script type="application/ld+json">42</script>
      </html>
    `, {});

    expect(result.jsonLD).to.deep.equal([]);
  });

  it('logs invalid JSON-LD without throwing when configured', function () {
    const consoleStub = sandbox.stub(console, 'error');

    const result = extractMetaTags(`
      <html><script type="application/ld+json">{invalid}</script></html>
    `, { jsonLDOptions: { logOnJSONParseError: true } });

    expect(result.jsonLD).to.deep.equal([]);
    expect(consoleStub.calledOnce).to.equal(true);
  });

  it('throws invalid JSON-LD when configured', function () {
    expect(() => extractMetaTags(`
      <html><script type="application/ld+json">{invalid}</script></html>
    `, { jsonLDOptions: { throwOnJSONParseError: true } })).to.throw(SyntaxError);
  });
});
