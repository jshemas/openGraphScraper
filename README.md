# openGraphScraper

[![Node.js CI](https://github.com/jshemas/openGraphScraper/actions/workflows/node.js.yml/badge.svg?branch=master)](https://github.com/jshemas/openGraphScraper/actions/workflows/node.js.yml)

A Node.js library with TypeScript declarations for extracting Open Graph, Twitter Card, JSON-LD, and other metadata from web pages.

Note: `open-graph-scraper` doesn't support browser usage at this time. Use `open-graph-scraper-lite` if you already have the HTML and are running outside Node.js.

## Installation

Open Graph Scraper requires Node.js 22.19.0 or newer.

```bash
npm install open-graph-scraper --save
```

## Usage

```javascript
const ogs = require('open-graph-scraper');

async function scrape() {
  try {
    const { html, result, response } = await ogs({ url: 'https://ogp.me/' });
    console.log('html:', html); // The HTML of the page
    console.log('result:', result); // The extracted metadata
    console.log('response:', response); // The Undici response
  } catch (errorResult) {
    console.log('error:', errorResult.error); // true for failed requests
    console.log('result:', errorResult.result); // The error and request details
  }
}

scrape();
```

## How it works

Open Graph Scraper validates the request URL, fetches the HTML, protects against SSRF and unsafe redirects, extracts metadata, and applies optional fallbacks.

When a URL is supplied, the library:

1. Validates and formats the URL.
2. Blocks blacklisted hosts and private or otherwise non-public destinations.
3. Fetches the page with a timeout and checks every redirect destination.
4. Rejects non-text response types and bodies larger than 10 MiB.
5. Extracts metadata and applies fallbacks unless they are disabled.

HTML supplied with the `html` option is extracted locally and does not make an HTTP request.

## Results JSON

Each successful result has `success: true` in the `result` object. Failed requests reject the Promise with an `ErrorResult` that is an `Error` instance and has `error: true` and `result.success: false`.

For built-in scalar metadata, the first non-empty value wins when tags are repeated. Custom scalar metadata uses the last non-empty value.

BE Press `<meta name="bepress_citation_*" content="...">` tags are returned in `result.bePress`.
Keys are the lowercased suffix after `bepress_citation_` (for example, `title` or `journal_title`);
single values are strings and repeated values are arrays in document order. These tags are extracted
even when `onlyGetOpenGraphInfo` disables fallbacks, but do not themselves populate fallback fields.

PRISM `<meta name="prism.*" content="...">` tags are returned in `result.prism`.
Keys preserve their original casing except that the first character is lowercased
(for example, `publicationName`); single values are strings and repeated values are arrays
in document order. PRISM is extracted regardless of `onlyGetOpenGraphInfo` and does not
populate fallback fields.

EPrints `<meta name="eprints.*" content="...">` tags are returned in `result.eprints`.
Keys are the lowercased final name segment; single values are strings and repeated values are arrays
in document order. The `type` value is lowercased. EPrints is extracted regardless of
`onlyGetOpenGraphInfo` and does not populate fallback fields.

COinS metadata in `<span class="Z3988" title="...">` is returned as `result.coins`, an array
in document order. Each entry contains decoded OpenURL parameters, with `rft.*` parameters
nested under `rft`; `au`, `aucorp`, `isbn`, `issn`, and `eissn` are arrays. Other repeated
parameters use the last value, and `rft.genre` is lowercased. COinS is extracted regardless of
`onlyGetOpenGraphInfo` and does not populate fallback fields.

For Open Graph images and videos, `url` contains the primary URL and `secureUrl` contains the optional secure alternative. Images with only a secure URL return it in both fields; videos require an `og:video` or `og:video:url` root. Video structured properties, including `alt`, apply to the preceding video root.

When a page exposes oEmbed metadata or a supported provider, the result also includes `iframe` with provider-supplied embed HTML. A `twitter:player` metadata tag is used as a local fallback. oEmbed requests are subject to the same public-host and timeout protections as normal page requests.

## Required properties and fallbacks

The Open Graph protocol identifies `og:title`, `og:type`, `og:image`, and `og:url` as required metadata, but this scraper does not enforce that checklist. Extraction succeeds when any or all of these properties are missing; fields without an extracted or fallback value are simply absent.

With fallback processing enabled (the default), `og:type` defaults to `website` only when no `og:type` tag is present. An empty or valueless `og:type` tag suppresses that fallback. Set `onlyGetOpenGraphInfo: true` to disable fallbacks, including the `og:type` default.

### Successful result

```javascript
{
  error: false,
  html: '<html>...</html>',
  response: {},
  result: {
    ogTitle: 'Open Graph protocol',
    ogType: 'website',
    ogUrl: 'https://ogp.me/',
    ogDescription: 'The Open Graph protocol enables any web page to become a rich object in a social graph.',
    ogImage: [
      {
        height: '300',
        type: 'image/png',
        url: 'https://ogp.me/logo.png',
        width: '300'
      }
    ],
    charset: 'utf-8',
    requestUrl: 'https://ogp.me/',
    success: true
  }
}
```

### Failed result

```javascript
{
  error: true,
  html: undefined,
  response: undefined,
  result: {
    success: false,
    requestUrl: 'http://invalid.example/',
    error: 'Invalid URL',
    errorDetails: {}
  }
}
```

## Options

| Name                 | Info                                                                                                                                      | Default Value                                                                       | Required |
|----------------------|-------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------|----------|
| url                  | URL of the site.                                                                                                                          |                                                                                     | Required unless `html` is used |
| html                 | You can pass in an HTML string to scrape. `html` and `url` are mutually exclusive.                                                        |                                                                                     | Required unless `url` is used |
| fetchOptions         | Options used by Undici's Fetch API.                                                                                                      | {}                                                                                  |          |
| timeout              | Request timeout in seconds.                                                                                                              | 10                                                                                  |          |
| blacklist            | Pass in hostnames to block, including redirect destinations. Hostnames are normalized for case and internationalized domain names.       | []                                                                                  |          |
| onlyGetOpenGraphInfo | Only fetch Open Graph info and don't use fallbacks. Use `true` to disable all fallbacks, or an array to disable fallbacks for specific properties: `image`, `title`, `author`, `description`, `locale`, `logo`, `url`, `favicon`, `audioUrl`, `videoUrl`, `date`, `publisher`, or `feed`. | false                                                                               |          |
| customMetaTags       | Here you can define custom meta tags you want to scrape.                                                                                  | []                                                                                  |          |
| urlValidatorSettings | URL validation settings including allowed protocols, host/TLD requirements, port requirements, fragments, query components, underscores, trailing dots, and length limits. Pass the complete `ValidatorSettings` object. | HTTP(S) protocols; host and TLD required; protocol not required; fragments and query components allowed |          |
| jsonLDOptions        | Controls JSON-LD parse errors with `throwOnJSONParseError` and `logOnJSONParseError`.                                                     | `{ throwOnJSONParseError: false, logOnJSONParseError: false }`                        |          |
| openGraphValidation  | Set `strict: true` to omit invalid supported Open Graph metadata literals.                                                                | `{ strict: false }`                                                                 |          |
| readability          | Opt into dependency-free article fallbacks for title, description, author, language, and publisher metadata. | `false` |          |

Note: `open-graph-scraper` uses [Undici's Fetch API](https://github.com/nodejs/undici#undicifetch) for requests. Most Undici `RequestInit` options accepted through `fetchOptions` should work.

The default timeout is 10 seconds. Set `timeout` to the number of seconds to wait before aborting the request.

Fetched response bodies are limited to 10 MiB, and responses with a non-text content type are rejected before the body is read. HTML supplied directly with `html` is limited to 10,485,760 characters.

For SSRF protection, requests are limited to HTTP(S) destinations whose resolved IP addresses are public. Redirect destinations are checked before they are requested and must also pass the blacklist and public-address checks. `fetchOptions.redirect` may be set to `follow`, `manual`, or `error`, but custom Undici dispatchers supplied in `fetchOptions` or configured globally are ignored because they could bypass these protections.

## Open Graph literal validation

By default metadata values are returned as strings without literal validation. Opt in with
`openGraphValidation: { strict: true }` to omit invalid supported values; valid values remain strings.
If a scalar has multiple tags, the first valid non-empty value is used. The empty `og:determiner`
enum value is also accepted in strict mode.
Strict mode validates supported literal values only; it does not require protocol properties to be present or reject extraction when they are missing.

Strict validation covers `og:determiner`, `og:locale`, `og:locale:alternate`, `profile:gender`, `payment:status`, `payment:amount`,
`payment:expires_at`, `payment:success_url`, `music:duration`, `video:duration` (and the
`og:video:duration` alias), article published/modified/expiration times (including `og:article`
aliases), music/book/video release dates (including the `music:album` and `og:video` aliases),
music album and song disc and track numbers (including nested album songs), and Open Graph image,
video and audio root and secure URLs and MIME types, plus image and video widths and heights.
Media MIME types must use `type/subtype` syntax with valid media type names (including vendor
names and structured suffixes); parameters and whitespace are not accepted. Names are checked
for syntax, not registration.
Durations, music disc and track numbers, and image/video dimensions must be positive 32-bit integers. Locales must contain two or three ASCII letters, an underscore, and two ASCII letters
(for example, `en_US`). Built-in values also reject malformed Unicode and the escape character.
Custom metadata and non-Open-Graph fallbacks are not validated; disable fallbacks with
`onlyGetOpenGraphInfo` to exclude them. Strict mode does not validate the types of other fields.

For manual validation, import `isBoolean`, `isInteger`, `isFloat`, `isDateTime`, `isURL`,
`isString`, and `isEnum` from `open-graph-scraper/validation`. Each returns a boolean and
does not coerce its argument. `isEnum(value, allowedValues)` takes an array of allowed strings.
`isDateTime` accepts ISO 8601 calendar dates in basic or extended form, optionally followed by
`T` and hours/minutes, optional seconds and fractions, and an optional UTC offset or `Z`.
URLs must be absolute HTTP(S) URLs.

```javascript
const { isInteger, isEnum } = require('open-graph-scraper/validation');
isInteger('42'); // true
isEnum('auto', ['a', 'an', 'the', '', 'auto']); // true
```

## Types and Import Example

```typescript
import type { SuccessResult } from 'open-graph-scraper/types';
import ogs from 'open-graph-scraper';

// Example of how to get types
const example: SuccessResult = {
  result: { ogTitle: 'this is a title' },
  error: false,
  response: {},
  html: '<html></html>'
};

// Import example
const options = { url: 'https://ogp.me/' };
ogs(options)
  .then((data) => {
    const { error, html, result, response } = data;
    console.log('error:', error);
    console.log('html:', html);
    console.log('result:', result);
    console.log('response:', response);
  })
  .catch((data) => console.log('error:', data));
```

## Custom Meta Tag Example

```javascript
const ogs = require('open-graph-scraper');
const options = {
  url: 'https://github.com/jshemas/openGraphScraper',
  customMetaTags: [{
    multiple: false, // Set to false for one tag or true for repeated tags
    property: 'hostname', // Meta tag property, name, or itemprop attribute
    fieldName: 'hostnameMetaTag', // name of the result variable
  }],
};
ogs(options)
  .then((data) => {
    const { result } = data;
    console.log('hostnameMetaTag:', result.customMetaTags.hostnameMetaTag); // hostnameMetaTag: github.com
  })
  .catch((data) => console.log('error:', data));
```

## HTML Example

```javascript
const ogs = require('open-graph-scraper');
const options = {
  html: `<html><head>
  <link rel="icon" type="image/png" href="https://bar.com/foo.png" />
  <meta charset="utf-8" />
  <meta property="og:description" name="og:description" content="html description example" />
  <meta property="og:image" name="og:image" content="https://www.foo.com/bar.jpg" />
  <meta property="og:title" name="og:title" content="foobar" />
  <meta property="og:type" name="og:type" content="website" />
  </head></html>`,
};
ogs(options)
  .then((data) => {
    const { result } = data;
    console.log('result:', result);
    // result: {
    //   ogDescription: 'html description example',
    //   ogTitle: 'foobar',
    //   ogType: 'website',
    //   ogImage: [ { url: 'https://www.foo.com/bar.jpg', type: 'jpg' } ],
    //   favicon: 'https://bar.com/foo.png',
    //   charset: 'utf-8',
    //   success: true
    // }
  })
  .catch((data) => console.log('error:', data));
```

## User Agent Example

The request header is set to [undici](https://github.com/nodejs/undici) by default. Some sites might block this, and changing the `userAgent` might work. If not you can try [using a proxy](https://www.scrapingbee.com/blog/proxy-node-fetch/) for the request and then pass the `html` into `open-graph-scraper`.

```javascript
const ogs = require('open-graph-scraper');
const userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36';
ogs({ url: 'https://www.wikipedia.org/', fetchOptions: { headers: { 'user-agent': userAgent } } })
  .then((data) => {
    const { error, html, result, response } = data;
    console.log('error:', error);
    console.log('html:', html);
    console.log('result:', result);
    console.log('response:', response);
  })
  .catch((data) => console.log('error:', data));
```

## JSON-LD Parsing Options Example

The `throwOnJSONParseError` and `logOnJSONParseError` properties control what happens if `JSON.parse` throws
an error while parsing JSON-LD data. Both default to `false`. Set `throwOnJSONParseError` to `true` to throw the
error, or set `logOnJSONParseError` to `true` to log it to the console.

```javascript
const ogs = require('open-graph-scraper');
ogs({ url: 'https://www.wikipedia.org/', jsonLDOptions: { throwOnJSONParseError: true } })
  .then((data) => {
    const { error, html, result, response } = data;
    console.log('error:', error);
    console.log('html:', html);
    console.log('result:', result);
    console.log('response:', response);
  })
  .catch((data) => console.log('error:', data));
```

## Running the example app

The `example` folder contains a simple Express app. From that directory, run `npm ci && npm run start` to start it. Once the app is running, open `http://localhost:3000/scraper?url=https://ogp.me/` in a web browser to test it. A `Dockerfile` is also included if you want to run the example app in a Docker container.

## Support

If open-graph-scraper helps your project, please consider [sponsoring its maintenance](https://github.com/sponsors/jshemas). Sponsorship supports dependency updates, bug fixes, compatibility testing, documentation, and improvements to the library.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).

## Security

See [SECURITY.md](SECURITY.md) for security reporting instructions.
