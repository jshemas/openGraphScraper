import assert from 'node:assert/strict';
import dnsPromises = require('node:dns/promises');
import { afterEach, describe, it } from 'node:test';
import sinon from 'sinon';
import { assertPublicUrl, isPublicAddress } from '../../lib/isPublicAddress';

const sandbox = sinon.createSandbox();

describe('public address validation', function () {
  afterEach(function () {
    sandbox.restore();
  });

  it('allows addresses at public range boundaries', function () {
    [
      '100.63.255.255',
      '100.128.0.0',
      '172.15.255.255',
      '172.32.0.0',
      '192.167.255.255',
      '192.169.0.0',
      '2606:4700:4700::1111',
    ].forEach((address) => assert.strictEqual((isPublicAddress(address)), true));
  });

  it('blocks malformed IPv4 suffixes and malformed compressed IPv6 addresses', function () {
    [
      '::ffff:256.1.1.1',
      '::ffff:999.1.1.1',
      '2001::db8::1',
      '1:2:3:4:5:6:7',
      '1:2:3:4:5:6:7:8:9',
    ].forEach((address) => assert.strictEqual((isPublicAddress(address)), false));
  });

  it('allows public IPv4 and IPv6 addresses', function () {
    assert.strictEqual((isPublicAddress('8.8.8.8')), true);
    assert.strictEqual((isPublicAddress('2001:4860:4860::8888')), true);
  });

  it('blocks private, loopback, link-local, reserved, and mapped IP addresses', function () {
    [
      '0.1.2.3',
      '10.0.0.1',
      '100.64.0.1',
      '127.0.0.1',
      '169.254.169.254',
      '172.16.0.1',
      '192.168.1.1',
      '198.18.0.1',
      '224.0.0.1',
      '::',
      '::1',
      '::ffff:127.0.0.1',
      'fc00::1',
      'fe80::1',
      '2001:db8::1',
      '2002::1',
      'ff02::1',
    ].forEach((address) => assert.strictEqual((isPublicAddress(address)), false));
  });

  it('returns false for malformed or non-IP input', function () {
    [
      '',
      'example.com',
      '1.2.3.4.5',
      '256.1.1.1',
      ':::',
      '2001:db8:::1',
      '2001:db8:zzzz::1',
    ].forEach((address) => assert.strictEqual((isPublicAddress(address)), false));
  });

  it('blocks reserved IPv4 and IPv6 ranges not already covered', function () {
    [
      '0.0.0.0',
      '192.0.0.1',
      '198.51.100.1',
      '203.0.113.1',
      '2001:1::1',
      '3fff:0fff::1',
    ].forEach((address) => assert.strictEqual((isPublicAddress(address)), false));
  });

  it('rejects non-HTTP protocols and private IP literals', async function () {
    const protocolError = await assertPublicUrl('file:///etc/passwd')
      .then(() => undefined, (error: Error) => error.message);
    const addressError = await assertPublicUrl('http://127.0.0.1/')
      .then(() => undefined, (error: Error) => error.message);

    assert.strictEqual((protocolError), 'Only HTTP and HTTPS URLs are allowed');
    assert.ok((addressError).includes('non-public IP addresses'));
  });

  it('allows public IP literals without performing DNS lookup', async function () {
    await assertPublicUrl('http://8.8.8.8/');
    await assertPublicUrl('https://[2606:4700:4700::1111]/');
  });

  it('rejects malformed URLs', async function () {
    const error = await assertPublicUrl('not a URL')
      .then(() => undefined, (caught: Error) => caught);

    assert.ok((error) instanceof TypeError);
  });

  it('rejects hostnames that resolve to a non-public IP', async function () {
    const privateLookupError = await assertPublicUrl('http://localhost/')
      .then(() => undefined, (error: Error) => error.message);

    assert.ok((privateLookupError).includes('non-public IP addresses'));
  });

  it('blocks the remaining reserved IPv4 and IPv6 ranges', function () {
    [
      '192.88.99.1',
      '192.0.2.1',
      '100.127.255.255',
      '2001:2::1',
      '3fff:0fff::1',
      '3fff:1000::1',
    ].forEach((address) => assert.strictEqual(isPublicAddress(address), address === '3fff:1000::1'));
  });

  it('allows hostnames only when every DNS result is public', async function () {
    const lookupStub = sandbox.stub(dnsPromises, 'lookup').resolves([
      { address: '8.8.8.8', family: 4 },
      { address: '2606:4700:4700::1111', family: 6 },
    ]);

    await assertPublicUrl('https://example.com/path');
    assert.strictEqual(lookupStub.calledOnce, true);

    lookupStub.resolves([
      { address: '8.8.8.8', family: 4 },
      { address: '10.0.0.1', family: 4 },
    ]);

    const error = await assertPublicUrl('http://example.net/')
      .then(() => undefined, (caught: Error) => caught.message);

    assert.ok(error.includes('non-public IP addresses'));
  });

  it('rejects hostnames with no DNS results', async function () {
    sandbox.stub(dnsPromises, 'lookup').resolves([]);

    const error = await assertPublicUrl('http://missing.example/')
      .then(() => undefined, (caught: Error) => caught.message);

    assert.ok(error.includes('non-public IP addresses'));
  });
});
