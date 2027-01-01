import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { load } from 'cheerio';
import { fallback } from '../../../lib/fallback';

describe('fallback', function () {
  describe('charset', function () {
    it('when there is a meta tag with charset prop', function () {
      const $ = load('<html><head><meta charset="foo" /></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.charset), 'foo');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'charset',
        ].sort(),
      );;
    });

    it('when there is a meta tag with charset name', function () {
      const $ = load('<html><head><meta name="charset" content="bar"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.charset), 'bar');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'charset',
        ].sort(),
      );;
    });

    it('when there is a meta tag with http-equiv charset', function () {
      const $ = load('<html><head><meta http-equiv="Content-Type" content="text/html; charset=foo_bar"></head></html>');
      const ogObject = fallback({}, {}, $, '');
      assert.deepStrictEqual((ogObject.charset), 'foo_bar');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'charset',
        ].sort(),
      );;
    });

    it('when trying to get a charset from the body', function () {
      const body = '<html><head></head></html>';
      const $ = load(body);
      const ogObject = fallback({}, {}, $, body);
      assert.deepStrictEqual((ogObject.charset), 'ASCII');
      assert.deepStrictEqual(
        Object.keys((ogObject)).sort(),
        [
          'ogType',
          'charset',
        ].sort(),
      );;
    });

    it('when trying to get a charset from the body and the body is empty', function () {
      const body = '';
      const $ = load(body);
      const ogObject = fallback({}, {}, $, body);
      assert.deepStrictEqual((ogObject), { ogType: 'website' });
    });
  });
});
