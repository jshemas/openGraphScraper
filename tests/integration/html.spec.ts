import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import ogs from '../../index';

const HTML_STRING = `
<html>
<head>
  <meta property="og:title" content="Test page"/>
</head>
<body></body>
</html>
`;

describe('html', function () {
  it('pass in HTML string', function () {
    return ogs({ html: HTML_STRING }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual((result.ogTitle), 'Test page');
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual((result.charset), 'ASCII');
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'charset',
          'ogTitle',
          'ogType',
          'success',
          ].sort(),
      );;
      assert.ok(((response)) !== null && typeof ((response)) === 'object' && Object.keys((response)).length > 0);
    });
  });

  it('Invalid Call - Can\'t request URL and pass in HTML string', function () {
    return ogs({
      url: 'https://upload.wikimedia.org/wikipedia/commons.jpg',
      html: HTML_STRING,
    })
      .then(function () {
        assert.fail('this should not happen');
      })
      .catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), 'https://upload.wikimedia.org/wikipedia/commons.jpg');
        assert.deepStrictEqual((result.error), 'Must specify either `url` or `html`, not both');
        assert.deepStrictEqual((result.errorDetails.toString()), 'Error: Must specify either `url` or `html`, not both');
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

  it('Invalid Call - Not a HTML page', function () {
    return ogs({
      url: 'https://upload.wikimedia.org/wikipedia/commons.jpg',
    })
      .then(function () {
        assert.fail('this should not happen');
      })
      .catch(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), true);
        assert.deepStrictEqual((result.success), false);
        assert.deepStrictEqual((result.requestUrl), 'https://upload.wikimedia.org/wikipedia/commons.jpg');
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
