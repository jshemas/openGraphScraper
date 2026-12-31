import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import ogs from '../../index';

describe('url', function () {
  it('http', function () {
    return ogs({ url: 'http://www.wikipedia.org/' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.ogTitle), 'Wikipedia, the free encyclopedia');
      assert.deepStrictEqual((result.ogDescription), 'Wikipedia is a free online encyclopedia, created and edited by volunteers around the world and hosted by the Wikimedia Foundation.');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.requestUrl), 'http://www.wikipedia.org/');
      assert.deepStrictEqual((result.favicon), 'http://www.wikipedia.org/static/favicon/wikipedia.ico');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/80/Wikipedia-logo-v2.svg/250px-Wikipedia-logo-v2.svg.png',
        type: 'png',
      }]);
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual((result.ogUrl), 'http://www.wikipedia.org/');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'charset',
          'favicon',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogTitle',
          'ogType',
          'ogUrl',
          'requestUrl',
          'success',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('https', function () {
    return ogs({ url: 'https://www.wikipedia.org/' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.ogTitle), 'Wikipedia, the free encyclopedia');
      assert.deepStrictEqual((result.ogDescription), 'Wikipedia is a free online encyclopedia, created and edited by volunteers around the world and hosted by the Wikimedia Foundation.');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.requestUrl), 'https://www.wikipedia.org/');
      assert.deepStrictEqual((result.favicon), 'https://www.wikipedia.org/static/favicon/wikipedia.ico');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/80/Wikipedia-logo-v2.svg/250px-Wikipedia-logo-v2.svg.png',
        type: 'png',
      }]);
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual((result.ogUrl), 'https://www.wikipedia.org/');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'charset',
          'favicon',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogTitle',
          'ogType',
          'ogUrl',
          'requestUrl',
          'success',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('no protocol', function () {
    return ogs({ url: 'www.wikipedia.org/' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.ogTitle), 'Wikipedia, the free encyclopedia');
      assert.deepStrictEqual((result.ogDescription), 'Wikipedia is a free online encyclopedia, created and edited by volunteers around the world and hosted by the Wikimedia Foundation.');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.requestUrl), 'http://www.wikipedia.org/');
      assert.deepStrictEqual((result.favicon), 'http://www.wikipedia.org/static/favicon/wikipedia.ico');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/80/Wikipedia-logo-v2.svg/250px-Wikipedia-logo-v2.svg.png',
        type: 'png',
      }]);
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual((result.ogUrl), 'http://www.wikipedia.org/');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'charset',
          'favicon',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogTitle',
          'ogType',
          'ogUrl',
          'requestUrl',
          'success',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('no protocol and no wwww', function () {
    return ogs({ url: 'wikipedia.org/' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.ogTitle), 'Wikipedia, the free encyclopedia');
      assert.deepStrictEqual((result.ogDescription), 'Wikipedia is a free online encyclopedia, created and edited by volunteers around the world and hosted by the Wikimedia Foundation.');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.requestUrl), 'http://wikipedia.org/');
      assert.deepStrictEqual((result.favicon), 'http://wikipedia.org/static/favicon/wikipedia.ico');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/80/Wikipedia-logo-v2.svg/250px-Wikipedia-logo-v2.svg.png',
        type: 'png',
      }]);
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual((result.ogUrl), 'http://wikipedia.org/');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'charset',
          'favicon',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogTitle',
          'ogType',
          'ogUrl',
          'requestUrl',
          'success',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('protocol with no wwww', function () {
    return ogs({ url: 'http://wikipedia.org/' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.ogTitle), 'Wikipedia, the free encyclopedia');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.ogDescription), 'Wikipedia is a free online encyclopedia, created and edited by volunteers around the world and hosted by the Wikimedia Foundation.');
      assert.deepStrictEqual((result.requestUrl), 'http://wikipedia.org/');
      assert.deepStrictEqual((result.favicon), 'http://wikipedia.org/static/favicon/wikipedia.ico');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/80/Wikipedia-logo-v2.svg/250px-Wikipedia-logo-v2.svg.png',
        type: 'png',
      }]);
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual((result.ogUrl), 'http://wikipedia.org/');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'charset',
          'favicon',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogTitle',
          'ogType',
          'ogUrl',
          'requestUrl',
          'success',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('fake page', function () {
    return ogs({ url: 'http://testtesttest4564568.com' })
      .then(function () {
        assert.fail('this should not happen');
      })
      .catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), 'http://testtesttest4564568.com');
        assert.deepStrictEqual((result.error), 'Page not found');
        assert.deepStrictEqual((result.errorDetails.toString()), 'Error: Page not found');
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

  it('empty url', function () {
    return ogs({ url: '' })
      .then(function () {
        assert.fail('this should not happen');
      })
      .catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), '');
        assert.deepStrictEqual((result.error), 'Invalid URL');
        assert.deepStrictEqual((result.errorDetails.toString()), 'Error: Invalid URL');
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

  it('empty options', function () {
    return ogs({})
      .then(function () {
        assert.fail('this should not happen');
      })
      .catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), undefined);
        assert.deepStrictEqual((result.error), 'Invalid URL');
        assert.deepStrictEqual((result.errorDetails.toString()), 'Error: Invalid URL');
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

  it('url is a string of numbers', function () {
    return ogs({ url: '2323233' })
      .then(function () {
        assert.fail('this should not happen');
      })
      .catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), '2323233');
        assert.deepStrictEqual((result.error), 'Invalid URL');
        assert.deepStrictEqual((result.errorDetails.toString()), 'Error: Invalid URL');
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

  it('url is a string of words', function () {
    return ogs({ url: 'this is a test' })
      .then(function () {
        assert.fail('this should not happen');
      })
      .catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), 'this is a test');
        assert.deepStrictEqual((result.error), 'Invalid URL');
        assert.deepStrictEqual((result.errorDetails.toString()), 'Error: Invalid URL');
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

  it('url is invalid because user disallows https with urlValidatorSettings', function () {
    return ogs({
      url: 'https://www.wikipedia.org/',
      urlValidatorSettings: {
        allow_fragments: true,
        allow_protocol_relative_urls: false,
        allow_query_components: true,
        allow_trailing_dot: false,
        allow_underscores: false,
        protocols: ['http'],
        require_host: true,
        require_port: false,
        require_protocol: false,
        require_tld: true,
        require_valid_protocol: true,
        validate_length: true,
      },
    })
      .then(function () {
        assert.fail('this should not happen');
      })
      .catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), 'https://www.wikipedia.org/');
        assert.deepStrictEqual((result.error), 'Invalid URL');
        assert.deepStrictEqual((result.errorDetails.toString()), 'Error: Invalid URL');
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

  it('url is to a pdf', function () {
    return ogs({ url: 'test.pdf?123' })
      .then(function () {
        assert.fail('this should not happen');
      })
      .catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), 'test.pdf?123');
        assert.deepStrictEqual((result.error), 'Must scrape an HTML page');
        assert.deepStrictEqual((result.errorDetails.toString()), 'Error: Must scrape an HTML page');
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
