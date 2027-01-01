import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  defaultUrlValidatorSettings as defaultSettings,
  findImageTypeFromUrl,
  isBlacklistedUrl,
  isCustomMetaTagsValid,
  isImageTypeValid,
  isThisANonHTMLUrl,
  isUrlValid,
  MAX_HTML_LENGTH,
  optionSetup,
  removeNestedUndefinedValues,
  unescapeScriptText,
  validateAndFormatURL,
  validateHtmlInput,
} from '../../lib/utils';

const validateUrl = (urls, valid, message, urlValidatorSettings) => {
  for (let index = 0; index < urls.length; index += 1) {

    it(`${urls[index]} ${message}`, function () {
      const formattedUrl = validateAndFormatURL(urls[index], urlValidatorSettings);
      if (valid) {
        return assert.notDeepStrictEqual((formattedUrl.url), null);
      }
      return assert.deepStrictEqual((formattedUrl.url), null);
    });
  }
};

describe('utils', function () {
  describe('isUrlValid', function () {
    it('returns true for a valid URL', function () {
      assert.deepStrictEqual((isUrlValid('https://example.com', defaultSettings)), true);
    });

    it('returns false for an empty or invalid URL', function () {
      assert.deepStrictEqual((isUrlValid('', defaultSettings)), false);
      assert.deepStrictEqual((isUrlValid('not a URL', defaultSettings)), false);
    });

    it('returns false when the value is not a string', function () {
      // @ts-ignore
      assert.deepStrictEqual((isUrlValid(null, defaultSettings)), false);
    });
  });

  describe('validateAndFormatURL', function () {
    it('adds the http protocol when the URL does not include one', function () {
      assert.deepStrictEqual((validateAndFormatURL('example.com', defaultSettings).url), 'http://example.com');
    });

    it('preserves the protocol when the URL already includes one', function () {
      assert.deepStrictEqual((validateAndFormatURL('https://example.com', defaultSettings).url), 'https://example.com');
    });

    describe('validating URLs', function () {
      const defaultUrlValidatorSettings = {
        allow_fragments: true,
        allow_protocol_relative_urls: false,
        allow_query_components: true,
        allow_trailing_dot: false,
        allow_underscores: false,
        protocols: ['http', 'https'],
        require_host: true,
        require_port: false,
        require_protocol: false,
        require_tld: true,
        require_valid_protocol: true,
        validate_length: true,
      };

      validateUrl([
        'foobar.com',
        'foobar.com/',
        'http://[::192.9.5.5]/ipng',
        'http://[::FFFF:129.144.52.38]:80/index.html',
        'http://[1080::8:800:200C:417A]/foo',
        'http://[1080:0:0:0:8:800:200C:417A]/index.html',
        'http://[2010:836B:4179::836B:4179]',
        'http://[3ffe:2a00:100:7031::1]',
        'http://[FEDC:BA98:7654:3210:FEDC:BA98:7654:3210]:80/index.html',
        'http://10.0.0.0/',
        'http://127.0.0.1/',
        'http://189.123.14.13/',
        'http://duckduckgo.com/?q=%2F',
        'http://example.com/example.json#/foo/bar',
        'http://foo--bar.com',
        'http://foobar.com?foo=bar',
        'http://foobar.com/?foo=bar#baz=qux',
        'http://foobar.com/t$-_.+!*\'(),',
        'http://foobar.com#baz=qux',
        'http://høyfjellet.no',
        'http://user:@www.foobar.com/',
        'http://user:pass@www.foobar.com/',
        'http://www.foobar.com:23/',
        'http://www.foobar.com:5/',
        'http://www.foobar.com:65535/',
        'http://www.foobar.com/',
        'HTTP://WWW.FOOBAR.COM/',
        'http://www.foobar.com/~foobar',
        'http://www.xn--froschgrn-x9a.net/',
        'http://xn------eddceddeftq7bvv7c4ke4c.xn--p1ai',
        'http://xn--froschgrn-x9a.com/',
        'http://xn--j1aac5a4g.xn--j1amh',
        'http://кулік.укр',
        'https://www.foobar.com/',
        'https://www.foobar.com/',
        'HTTPS://WWW.FOOBAR.COM/',
        'test.com?ref=http://test2.com',
        'valid.au',
        'www.foobar.com',
      ], true, 'should be valid', defaultUrlValidatorSettings);

      validateUrl([
        '!.foo.com',
        '.com',
        '',
        '*.foo.com',
        '////foobar.com',
        '//foobar.com',
        'ftp://www.foobar.com/',
        'http://*.foo.com',
        'http:////foobar.com',
        'http://\n@www.foobar.com/',
        'http://300.0.0.1/',
        'http://com/',
        'http://example.com.',
        'http://foobar/ lol/',
        'http://foobar/? lol',
        'http://foobar/# lol',
        'http://localhost:3000/',
        'http://localhost:61500this is an invalid url!!!!',
        'http://lol @foobar.com/',
        'http://lol: @foobar.com/',
        'http://lol:lol @foobar.com/',
        'http://lol:lol:lol@foobar.com/',
        'http://www.-foobar.com/',
        'http://www.foo_bar.com/',
        'http://www.foobar-.com/',
        'http://www.foobar.com:0/',
        'http://www.foobar.com:70000/',
        'http://www.foobar.com:99999/',
        'http://www.foobar.com/\t',
        'http://www.xn--.com/',
        'http://xn--.com/',
        'https://example.com/foo/<script>alert(\'XSS\')</script>/',
        'invalid.',
        'invalid.x',
        'invalid/',
        'mailto:foo@bar.com',
        'rtmp://foobar.com',
        'xyz://foobar.com',
        `http://foobar.com/${new Array(2083).join('f')}`,
      ], false, 'should be invalid', defaultUrlValidatorSettings);
    });

    describe('validating URLs with options.urlValidatorSettings (https is invalid)', function () {
      const noHTTPSUrlValidatorSettings = {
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
      };

      validateUrl([
        'http://www.foobar.com/',
        'http://www.foobar.com/',
        'HTTP://WWW.FOOBAR.COM/',
      ], true, 'should be valid', noHTTPSUrlValidatorSettings);

      validateUrl([
        'https://www.foobar.com/',
        'https://www.foobar.com/',
        'HTTPS://WWW.FOOBAR.COM/',
      ], false, 'should be invalid', noHTTPSUrlValidatorSettings);
    });
  });

  describe('isBlacklistedUrl', function () {
    it('returns true when the URL contains a blacklisted value', function () {
      assert.deepStrictEqual((isBlacklistedUrl('https://example.com/path', ['example.com'])), true);
    });

    it('matches hostnames regardless of case', function () {
      assert.deepStrictEqual((isBlacklistedUrl('https://EXAMPLE.COM/path', ['example.com'])), true);
    });

    it('normalizes Unicode hostnames before matching', function () {
      assert.deepStrictEqual((isBlacklistedUrl('http://%E2%84%AFxample.com/', ['example.com'])), true);
      assert.deepStrictEqual((isBlacklistedUrl('http://example.com/', ['\u212Fxample.com'])), true);
    });

    it('returns false when no blacklist value matches', function () {
      assert.deepStrictEqual((isBlacklistedUrl('https://example.com/path', ['other.com'])), false);
    });

    it('returns false when the blacklist is omitted or empty', function () {
      assert.deepStrictEqual((isBlacklistedUrl('https://example.com/path')), false);
      assert.deepStrictEqual((isBlacklistedUrl('https://example.com/path', [])), false);
    });

    it('ignores empty blacklist entries', function () {
      assert.deepStrictEqual((isBlacklistedUrl('https://example.com/path', [''])), false);
    });
  });

  describe('findImageTypeFromUrl', function () {
    it('foobar.com/image.png?test=true', function () {
      const type = findImageTypeFromUrl('foobar.com/image.png?test=true');
      assert.deepStrictEqual((type), 'png');
    });

    it('foobar.com/image.png', function () {
      const type = findImageTypeFromUrl('foobar.com/image.png');
      assert.deepStrictEqual((type), 'png');
    });

    it('image.png', function () {
      const type = findImageTypeFromUrl('image.png');
      assert.deepStrictEqual((type), 'png');
    });

    it('image', function () {
      const type = findImageTypeFromUrl('image');
      assert.deepStrictEqual((type), 'image');
    });

    it('empty string', function () {
      const type = findImageTypeFromUrl('');
      assert.deepStrictEqual((type), '');
    });

    it('normalizes case and ignores URL fragments', function () {
      assert.deepStrictEqual((findImageTypeFromUrl('https://example.com/image.PNG#preview')), 'png');
    });
  });

  describe('isImageTypeValid', function () {
    it('when type is png', function () {
      const valid = isImageTypeValid('png');
      assert.deepStrictEqual((valid), true);
    });

    it('when type is foo', function () {
      const valid = isImageTypeValid('foo');
      assert.deepStrictEqual((valid), false);
    });
  });

  describe('isThisANonHTMLUrl', function () {
    it('when url is type .png', function () {
      const valid = isThisANonHTMLUrl('www.foo.com/bar.png');
      assert.deepStrictEqual((valid), true);
    });

    it('when url is type .html', function () {
      const valid = isThisANonHTMLUrl('www.foo.com/bar.html');
      assert.deepStrictEqual((valid), false);
    });

    it('when url is type .pdf and has params', function () {
      const valid = isThisANonHTMLUrl('www.foo.com/bar.pdf?123');
      assert.deepStrictEqual((valid), true);
    });

    it('when domain in url contains a non HTML string (.txt)', function () {
      const valid = isThisANonHTMLUrl('www.txt.com/bar.html');
      assert.deepStrictEqual((valid), false);
    });

    it('when domain in url contains a non HTML string (.mov) no extension on path', function () {
      const valid = isThisANonHTMLUrl('www.mov.com/bar');
      assert.deepStrictEqual((valid), false);
    });

    it('handles uppercase extensions', function () {
      assert.deepStrictEqual((isThisANonHTMLUrl('https://example.com/document.PDF')), true);
      assert.deepStrictEqual((isThisANonHTMLUrl('https://example.com/page.HTML')), false);
    });
  });

  describe('removeNestedUndefinedValues', function () {
    it('when there is no undef values', function () {
      const object = removeNestedUndefinedValues({ one: 1 });
      assert.deepStrictEqual((object), { one: 1 });
    });

    it('when there is undef values', function () {
      const object = removeNestedUndefinedValues({ one: 1, two: undefined });
      assert.deepStrictEqual((object), { one: 1 });
    });

    it('when there is a nested undef value', function () {
      const object = removeNestedUndefinedValues({ one: 1, two: { three: undefined } });
      assert.deepStrictEqual((object), { one: 1, two: {} });
    });
  });

  describe('optionSetup', function () {
    it('when passing nothing into optionSetup', function () {
      const { options } = optionSetup({});
      assert.deepStrictEqual((options), { onlyGetOpenGraphInfo: false });
    });

    it('when passing onlyGetOpenGraphInfo into optionSetup', function () {
      const { options } = optionSetup({ onlyGetOpenGraphInfo: true });
      assert.deepStrictEqual((options), { onlyGetOpenGraphInfo: true });
    });
  });

  describe('isCustomMetaTagsValid', function () {
    it('when passing a non-array into isCustomMetaTagsValid', function () {
      // @ts-ignore
      const response = isCustomMetaTagsValid({});
      assert.deepStrictEqual((response), false);
    });

    it('when passing a valid custom tag into isCustomMetaTagsValid', function () {
      const response = isCustomMetaTagsValid([{
        multiple: false,
        property: 'foo',
        fieldName: 'fooTag',
      }]);
      assert.deepStrictEqual((response), true);
    });

    it('when passing an empty array into isCustomMetaTagsValid', function () {
      const response = isCustomMetaTagsValid([]);
      assert.deepStrictEqual((response), true);
    });

    it('rejects null custom tags without throwing', function () {
      // @ts-ignore
      const response = isCustomMetaTagsValid([null]);
      assert.deepStrictEqual((response), false);
    });

    it('when passing a custom tag missing property into isCustomMetaTagsValid', function () {
      // @ts-ignore
      const response = isCustomMetaTagsValid([{
        multiple: false,
        fieldName: 'fooTag',
      }]);
      assert.deepStrictEqual((response), false);
    });

    it('when passing a custom tag invalid property into isCustomMetaTagsValid', function () {
      const response = isCustomMetaTagsValid([{
        multiple: false,
        property: 'foo',
        // @ts-ignore
        fieldName: true,
      }]);
      assert.deepStrictEqual((response), false);
    });

    it('when passing a custom tag missing multiple into isCustomMetaTagsValid', function () {
      // @ts-ignore
      const response = isCustomMetaTagsValid([{
        property: 'foo',
        fieldName: 'fooTag',
      }]);
      assert.deepStrictEqual((response), false);
    });

    it('when passing a custom tag with invalid multiple and property types into isCustomMetaTagsValid', function () {
      const response = isCustomMetaTagsValid([{
        // @ts-ignore
        multiple: 'false',
        // @ts-ignore
        property: true,
        fieldName: 'fooTag',
      }]);
      assert.deepStrictEqual((response), false);
    });

    it('when passing a valid and invalid custom tag into isCustomMetaTagsValid', function () {
      // @ts-ignore
      const response = isCustomMetaTagsValid([{
        multiple: false,
        property: 'foo',
      }, {
        multiple: false,
        property: 'foo',
        fieldName: 'fooTag',
      }]);
      assert.deepStrictEqual((response), false);
    });

    it('when passing a invalid array into isCustomMetaTagsValid', function () {
      // @ts-ignore
      const response = isCustomMetaTagsValid(['foo', 'bar']);
      assert.deepStrictEqual((response), false);
    });
  });

  describe('unescapeScriptText', function () {
    it('is needed because `JSON.parse()` is not able to parse string with \\xHH', function () {
      assert.deepStrictEqual((JSON.parse('"\\u2611"')), '☑');
      assert.throws((() => {
        JSON.parse('"\\x26"');
      }), SyntaxError);
    });

    it('should unescape script text', function () {
      assert.deepStrictEqual((unescapeScriptText('"\\x27"')), '"\'"');
      assert.deepStrictEqual((unescapeScriptText('"\\x26"')), '"&"');
      assert.deepStrictEqual((unescapeScriptText('"\\x22"')), '"\\""');
    });
  });

  describe('validateHtmlInput', function () {
    it('accepts normal HTML and empty input', function () {
      assert.deepStrictEqual((validateHtmlInput('<html><body>Hello</body></html>')), undefined);
      assert.deepStrictEqual((validateHtmlInput('')), undefined);
    });

    it('accepts HTML at the size limit', function () {
      assert.deepStrictEqual((validateHtmlInput('a'.repeat(MAX_HTML_LENGTH))), undefined);
    });

    it('rejects HTML above the size limit', function () {
      assert.deepStrictEqual(
        (validateHtmlInput('a'.repeat(MAX_HTML_LENGTH + 1))),
        `HTML input exceeds the ${String(MAX_HTML_LENGTH)}-character limit.`,
      );
    });

    it('rejects PDF signatures regardless of case', function () {
      assert.deepStrictEqual((validateHtmlInput('%PDF-1.7\n')), 'HTML input appears to be binary data.');
      assert.deepStrictEqual((validateHtmlInput('%pdf-1.7\n')), 'HTML input appears to be binary data.');
    });

    it('rejects null characters', function () {
      assert.deepStrictEqual((validateHtmlInput('<html>\0<body>')), 'HTML input appears to be binary data.');
    });

    it('rejects replacement characters in the HTML sample', function () {
      assert.deepStrictEqual(
        (validateHtmlInput('a'.repeat(50) + '\ufffd')),
        'HTML input appears to be binary data.',
      );
    });

    it('rejects excessive suspicious control characters', function () {
      assert.deepStrictEqual(
        (validateHtmlInput('a'.repeat(98) + '\x01\x02')),
        'HTML input appears to be binary data.',
      );
    });

    it('allows ordinary formatting control characters', function () {
      assert.deepStrictEqual((validateHtmlInput('a\ta\nb\rcc\f')), undefined);
    });

    it('does not reject exactly one percent suspicious characters', function () {
      assert.deepStrictEqual((validateHtmlInput('a'.repeat(99) + '\x01')), undefined);
    });
  });
});
