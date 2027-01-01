import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import validatePayment from '../../lib/validatePayment';
import type { OgObject } from '../../lib/types';

describe('payment validation', function () {
  it('returns no invalid fields for a valid payment object', function () {
    assert.deepStrictEqual(validatePayment({
      paymentCurrency: 'USD',
      paymentAmount: '-1.234e2',
      paymentStatus: 'PAID',
      paymentSuccessUrl: 'https://example.com/payment/complete',
    }), []);
  });

  it('reports each invalid present field in a stable field order', function () {
    const result: OgObject = {
      paymentSuccessUrl: 'ftp://example.com/complete',
      paymentStatus: 'paid',
      paymentAmount: 'Infinity',
      paymentCurrency: 'US',
    };

    assert.deepStrictEqual(validatePayment(result), [
      'paymentCurrency',
      'paymentAmount',
      'paymentStatus',
      'paymentSuccessUrl',
    ]);
  });

  it('treats missing and non-string payment values as invalid only when present', function () {
    assert.deepStrictEqual(validatePayment({}), []);

    const nonStrings = validatePayment({
      paymentCurrency: 840,
      paymentAmount: null,
      paymentStatus: true,
      paymentSuccessUrl: [],
    } as unknown as OgObject);

    assert.deepStrictEqual(nonStrings, [
      'paymentCurrency',
      'paymentAmount',
      'paymentStatus',
      'paymentSuccessUrl',
    ]);
  });

  it('does not modify the payment result while validating it', function () {
    const result: OgObject = {
      paymentCurrency: 'ZZZ',
      paymentAmount: '12.50',
      paymentStatus: 'PENDING',
      paymentSuccessUrl: '/relative',
    };
    const before = { ...result };

    validatePayment(result);

    assert.deepStrictEqual(result, before);
  });
});
