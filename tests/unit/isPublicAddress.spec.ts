import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { assertPublicUrl, isPublicAddress } from '../../lib/isPublicAddress';

describe('public address validation', function () {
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
});
