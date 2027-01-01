import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import ogs from '../../index';

describe('statusCode', function () {
  describe('when the site returns', function () {
    it('403', function () {
      return ogs({ url: 'https://ab-as-httpstatus-app1.azurewebsites.net/403' })
        .then(function () {
          assert.fail('this should not happen');
        })
        .catch(function ({ error, result, response }) {
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), true);
          assert.deepStrictEqual((result.success), false);
          assert.deepStrictEqual((result.requestUrl), 'https://ab-as-httpstatus-app1.azurewebsites.net/403');
          assert.deepStrictEqual((result.error), '403 Forbidden');
          assert.deepStrictEqual((result.errorDetails.toString()), 'Error: 403 Forbidden');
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

    it('500', function () {
      return ogs({ url: 'https://ab-as-httpstatus-app1.azurewebsites.net/500' })
        .then(function () {
          assert.fail('this should not happen');
        })
        .catch(function ({ error, result, response }) {
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), true);
          assert.deepStrictEqual((result.success), false);
          assert.deepStrictEqual((result.requestUrl), 'https://ab-as-httpstatus-app1.azurewebsites.net/500');
          assert.deepStrictEqual((result.error), '500 Internal Server Error');
          assert.deepStrictEqual((result.errorDetails.toString()), 'Error: 500 Internal Server Error');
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
});
