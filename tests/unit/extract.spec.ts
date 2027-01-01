import assert from 'node:assert/strict';
import { describe, afterEach, it } from 'node:test';
import sinon from 'sinon';

import ogs from '../../index';
import extractMetaTags from '../../lib/extract';
import validatePayment from '../../lib/validatePayment';

import type { COinSObject } from '../../lib/types';

const sandbox = sinon.createSandbox();

describe('extract meta tags', function () {
  afterEach(function () {
    sandbox.restore();
  });

  it('extracts COinS spans independently with decoded and repeated parameters', async function () {
    const firstTitle = [
      'CTX_VER=Z39.88-2004', 'rft.genre=Journal', 'rft.atitle=Tea+%26+coffee%3Dgood',
      'rft.au=Ada+Lovelace', 'RFT.AU=Grace%20Hopper', 'rft.isbn=123', 'rft.issn=456',
      'rft.eissn=789', 'rft.aucorp=Example', 'rft.date=old', 'rft.date=2024',
      'rft_id=info%3Adoi%2F10.1%2Ftest',
    ].join('&amp;');
    const secondTitle = 'rft.title=Second&amp;__proto__=safe&amp;rft.__proto__=nested&amp;rft.constructor=value';
    const html = `
      <span class="citation Z3988 other" title="${firstTitle}"></span>
      <span class="Z3988" title="${secondTitle}"></span>
      <span class="Z3988" title=""></span>
      <span class="Z3988"></span>
      <span class="Z3988" title="bad&amp;other.field=ignored"></span>
      <div class="Z3988" title="rft.title=ignored"></div>
      <span class="Z39880" title="rft.title=ignored"></span>
    `;
    const expected: COinSObject[] = [
      {
        ctx_ver: 'Z39.88-2004',
        rft_id: 'info:doi/10.1/test',
        rft: {
          genre: 'journal',
          atitle: 'Tea & coffee=good',
          au: ['Ada Lovelace', 'Grace Hopper'],
          isbn: ['123'],
          issn: ['456'],
          eissn: ['789'],
          aucorp: ['Example'],
          date: '2024',
        },
      },
      {
        ['__proto__']: 'safe',
        rft: { title: 'Second', ['__proto__']: 'nested', constructor: 'value' },
      },
    ];
    for (const onlyGetOpenGraphInfo of [undefined, false]) {
      const { result } = await ogs({ html, onlyGetOpenGraphInfo });
      assert.deepStrictEqual(result.coins, expected);
      assert.strictEqual(result.ogTitle, undefined);
    }
    assert.strictEqual(extractMetaTags('<span class="Z3988" title="invalid"></span>', {}).coins, undefined);
  });

  it('extracts arbitrary BE Press metadata with repeated values in document order', async function () {
    const html = `
      <meta name="BEPRESS_CITATION_TITLE" content="A paper">
      <meta name="bepress_citation_author" content="Ada">
      <meta name="BePress_Citation_Author" content="Grace">
      <meta name="bepress_citation_journal_title" content="A journal">
      <meta name="bepress_citation_custom_field" content="Custom">
      <meta property="og:description" name="bepress_citation_abstract" content="Description">
      <meta name="bepress_citation___proto__" content="safe">
      <meta name="bepress_citation___proto__" content="also safe">
      <meta name="bepress_citation_constructor" content="constructor value">
      <meta name="bepress_citation_" content="no key">
      <meta name="bepress_citation_missing">
      <meta name="bepress_citation_empty" content="">
      <meta name="bepress_citation_value_only" value="ignored">
      <meta property="bepress_citation_property_only" content="ignored">
    `;
    for (const onlyGetOpenGraphInfo of [undefined, false]) {
      const { result } = await ogs({ html, onlyGetOpenGraphInfo });
      assert.deepStrictEqual(result.bePress, {
        title: 'A paper',
        author: ['Ada', 'Grace'],
        journal_title: 'A journal',
        custom_field: 'Custom',
        abstract: 'Description',
        ['__proto__']: ['safe', 'also safe'],
        constructor: 'constructor value',
      });
      assert.strictEqual(result.ogDescription, 'Description');
    }
    assert.strictEqual(extractMetaTags('<meta name="bepress_citation_" content="x">', {}).bePress, undefined);
  });

  it('extracts EPrints metadata with case-insensitive names and repeated values', async function () {
    const html = `
      <meta name="EPRINTS.Title" content="A paper">
      <meta name="eprints.creator" content="Ada">
      <meta name="Eprints.Creator" content="Grace">
      <meta name="eprints.type" content="Article">
      <meta name="eprints.type" content="THESIS">
      <meta name="eprints.qualified.identifier" content="123">
      <meta property="og:description" name="eprints.abstract" content="Description">
      <meta name="eprints.__proto__" content="safe">
      <meta name="eprints.__proto__" content="also safe">
      <meta name="eprints.constructor" content="value">
      <meta name="eprints." content="ignored">
      <meta name="eprints.missing">
      <meta name="eprints.empty" content="">
      <meta name="eprints.value_only" value="ignored">
      <meta property="eprints.property_only" content="ignored">
    `;
    for (const onlyGetOpenGraphInfo of [undefined, false]) {
      const { result } = await ogs({ html, onlyGetOpenGraphInfo });
      assert.deepStrictEqual(result.eprints, {
        title: 'A paper',
        creator: ['Ada', 'Grace'],
        type: ['article', 'thesis'],
        identifier: '123',
        abstract: 'Description',
        ['__proto__']: ['safe', 'also safe'],
        constructor: 'value',
      });
      assert.strictEqual(result.ogDescription, 'Description');
      assert.strictEqual(result.ogTitle, undefined);
    }
    assert.strictEqual(extractMetaTags('<meta name="eprints." content="x">', {}).eprints, undefined);
  });

  it('extracts PRISM metadata with case-insensitive prefixes and repeated values', async function () {
    const html = `
      <meta name="PRISM.Title" content="A paper">
      <meta name="prism.publicationName" content="A journal">
      <meta name="Prism.publicationName" content="Another journal">
      <meta name="prism.__proto__" content="safe">
      <meta name="prism.constructor" content="constructor value">
      <meta name="prism." content="no key">
      <meta name="prism.missing">
      <meta name="prism.empty" content="">
      <meta name="prism.valueOnly" value="ignored">
      <meta property="prism.propertyOnly" content="ignored">
    `;
    for (const onlyGetOpenGraphInfo of [undefined, false]) {
      const { result } = await ogs({ html, onlyGetOpenGraphInfo });
      assert.deepStrictEqual(result.prism, {
        title: 'A paper',
        publicationName: ['A journal', 'Another journal'],
        ['__proto__']: 'safe',
        constructor: 'constructor value',
      });
    }
    assert.strictEqual(extractMetaTags('<meta name="prism." content="x">', {}).prism, undefined);
  });

  it('omits extra metadata only when onlyGetOpenGraphInfo is true', async function () {
    const html = `
      <meta name="bepress_citation_title" content="Paper">
      <meta name="eprints.title" content="EPrints">
      <meta name="prism.title" content="PRISM">
      <meta property="og:description" name="eprints.abstract" content="Description">
      <span class="Z3988" title="rft.title=COinS"></span>
    `;
    const expected = {
      bePress: { title: 'Paper' },
      coins: [{ rft: { title: 'COinS' } }],
      eprints: { title: 'EPrints', abstract: 'Description' },
      prism: { title: 'PRISM' },
    };
    for (const onlyGetOpenGraphInfo of [undefined, false, [], ['title']] as const) {
      const { result } = await ogs({
        html,
        onlyGetOpenGraphInfo: onlyGetOpenGraphInfo ? [...onlyGetOpenGraphInfo] : onlyGetOpenGraphInfo,
      });
      assert.deepStrictEqual({
        bePress: result.bePress, coins: result.coins, eprints: result.eprints, prism: result.prism,
      }, expected);
    }
    const { result } = await ogs({
      html,
      onlyGetOpenGraphInfo: true,
      customMetaTags: [{ property: 'bepress_citation_title', fieldName: 'title', multiple: false }],
    });
    assert.strictEqual(result.bePress, undefined);
    assert.strictEqual(result.coins, undefined);
    assert.strictEqual(result.eprints, undefined);
    assert.strictEqual(result.prism, undefined);
    assert.strictEqual(result.ogDescription, 'Description');
    assert.deepStrictEqual(result.customMetaTags, { title: 'Paper' });
  });

  it('extracts citation and Dublin Core metadata case-insensitively', async function () {
    const { result } = await ogs({
      html: `
        <meta name="citation_title" content="Citation Article">
        <meta name="CITATION_AUTHOR" content="Ada Lovelace">
        <meta name="citation_author" content="Grace Hopper">
        <meta name="citation_publication_date" content="2024-03-15">
        <meta name="citation_publisher" content="Citation Press">
        <meta name="dcterms.title" content="Dublin Core Article">
        <meta name="dcterms.creator" content="Alan Turing">
        <meta name="dcterms.issued" content="2024-03-16">
        <meta name="dcterms.publisher" content="Dublin Core Press">
      `,
      onlyGetOpenGraphInfo: true,
    });

    assert.deepStrictEqual(result, {
      success: true,
      citationTitle: 'Citation Article',
      citationAuthor: ['Ada Lovelace', 'Grace Hopper'],
      citationPublicationDate: '2024-03-15',
      citationPublisher: 'Citation Press',
      dctermsTitle: 'Dublin Core Article',
      dctermsCreator: ['Alan Turing'],
      dctermsIssued: '2024-03-16',
      dctermsPublisher: 'Dublin Core Press',
    });
  });

  it('extracts all beta payment properties case-insensitively as strings', async function () {
    const { result } = await ogs({
      html: `
        <meta property="payment:description" content="A payment">
        <meta name="PAYMENT:CURRENCY" content="USD">
        <meta property="Payment:Amount" content="12.50">
        <meta property="payment:expires_at" content="2026-12-31T12:00:00Z">
        <meta property="payment:status" content="PENDING">
        <meta property="payment:id" content="abc123">
        <meta property="payment:success_url" content="https://example.com/success">
        <meta property="PAYMENT:AMOUNT" content="99">
      `,
      onlyGetOpenGraphInfo: true,
    });

    assert.deepStrictEqual(result, {
      success: true,
      paymentDescription: 'A payment',
      paymentCurrency: 'USD',
      paymentAmount: '12.50',
      paymentExpiresAt: '2026-12-31T12:00:00Z',
      paymentStatus: 'PENDING',
      paymentId: 'abc123',
      paymentSuccessUrl: 'https://example.com/success',
    });
    assert.deepStrictEqual(validatePayment(result), []);
    assert.strictEqual(Object.hasOwn(ogs, 'validatePayment'), false);
  });

  it('omits missing payment fields and preserves invalid values', function () {
    const result = extractMetaTags(`
      <meta property="payment:currency" content="ZZZ">
      <meta property="payment:amount" content="not a number">
      <meta property="payment:status" content="unknown">
      <meta property="payment:success_url" content="javascript:alert(1)">
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result, {
      success: true,
      paymentCurrency: 'ZZZ',
      paymentAmount: 'not a number',
      paymentStatus: 'unknown',
      paymentSuccessUrl: 'javascript:alert(1)',
    });
    const before = { ...result };
    assert.deepStrictEqual(validatePayment(result), [
      'paymentCurrency', 'paymentAmount', 'paymentStatus', 'paymentSuccessUrl',
    ]);
    assert.deepStrictEqual(result, before);
    assert.deepStrictEqual(validatePayment(extractMetaTags('', {})), []);
  });

  it('validates payment codes, finite protocol floats, statuses and HTTP URLs', function () {
    for (const currency of ['EUR', 'XAU', 'USN']) {
      assert.deepStrictEqual(validatePayment({ paymentCurrency: currency }), []);
    }
    for (const currency of ['usd', 'ZZZ', 'US', ' USD']) {
      assert.deepStrictEqual(validatePayment({ paymentCurrency: currency }), ['paymentCurrency']);
    }
    for (const amount of ['1.234', '-1.234', '1.2e3', '-1.2e3', '7E-10', '0']) {
      assert.deepStrictEqual(validatePayment({ paymentAmount: amount }), []);
    }
    for (const amount of ['', 'NaN', 'Infinity', '1e9999', '1,234', '1.2.3', ' 1']) {
      assert.deepStrictEqual(validatePayment({ paymentAmount: amount }), ['paymentAmount']);
    }
    for (const status of ['PENDING', 'PAID', 'FAILED', 'EXPIRED']) {
      assert.deepStrictEqual(validatePayment({ paymentStatus: status }), []);
    }
    assert.deepStrictEqual(validatePayment({ paymentStatus: 'paid' }), ['paymentStatus']);
    for (const url of [
      'https://example.com/path', 'http://localhost:3000/', 'HTTPS://foo_bar.example./',
    ]) {
      assert.deepStrictEqual(validatePayment({ paymentSuccessUrl: url }), []);
    }
    for (const url of [
      'https://', 'ftp://example.com', '/relative', '//example.com', 'example.com',
      'http:example.com', 'https://example.com/with space', 'https://example.com:99999',
    ]) {
      assert.deepStrictEqual(validatePayment({ paymentSuccessUrl: url }), ['paymentSuccessUrl']);
    }
  });

  it('matches meta names case-insensitively and ignores missing content', function () {
    const result = extractMetaTags(`
      <html><head>
        <meta NAME="OG:TITLE" CONTENT="Test title">
        <meta property="og:description">
        <meta content="missing property name">
      </head></html>
    `, { onlyGetOpenGraphInfo: true });

    assert.strictEqual((result.ogTitle), 'Test title');
    assert.strictEqual((result.ogDescription), undefined);
  });

  it('ignores empty meta values', function () {
    const result = extractMetaTags(`
      <html><head>
        <meta property="og:url" content="">
        <meta name="author" content="">
      </head></html>
    `, { onlyGetOpenGraphInfo: true });

    assert.strictEqual(Object.hasOwn((result), 'ogUrl'), false);
    assert.strictEqual(Object.hasOwn((result), 'author'), false);
  });

  it('does not require the basic Open Graph properties, even in strict mode', async function () {
    const { result } = await ogs({
      html: '<meta property="og:title" content="Optional title">',
      onlyGetOpenGraphInfo: true,
      openGraphValidation: { strict: true },
    });

    assert.deepStrictEqual(result, { success: true, ogTitle: 'Optional title' });
  });

  it('uses the first non-empty value for repeated scalar properties, regardless of case', function () {
    const result = extractMetaTags(`
      <html><head>
        <meta property="og:title" content="">
        <meta property="og:title" content="Preferred title">
        <meta property="OG:TITLE" content="Secondary title">
        <meta property="og:type" content="website">
        <meta property="og:type" content="article">
        <meta property="og:url" content="https://example.com/first">
        <meta property="og:url" content="https://example.com/second">
        <meta property="og:description" content="First description">
        <meta property="og:description" content="Second description">
        <meta name="twitter:title" content="First Twitter title">
        <meta name="twitter:title" content="Second Twitter title">
      </head></html>
    `, { onlyGetOpenGraphInfo: true });

    assert.strictEqual(result.ogTitle, 'Preferred title');
    assert.strictEqual(result.ogType, 'website');
    assert.strictEqual(result.ogUrl, 'https://example.com/first');
    assert.strictEqual(result.ogDescription, 'First description');
    assert.strictEqual(result.twitterTitle, 'First Twitter title');
  });

  it('extracts video series case-insensitively while preserving the legacy field', function () {
    const result = extractMetaTags(`
      <meta property="video:series" content="https://example.com/series">
      <meta property="VIDEO:SERIES" content="https://example.com/other">
      <meta property="OG:VIDEO:SERIES" content="https://example.com/legacy">
    `, { onlyGetOpenGraphInfo: true });

    assert.strictEqual(result.videoSeries, 'https://example.com/series');
    assert.strictEqual(result.ogVideoSeries, 'https://example.com/legacy');
    const uppercase = extractMetaTags('<meta property="VIDEO:SERIES" content="uppercase">', {});
    assert.strictEqual(uppercase.videoSeries, 'uppercase');
    const absent = extractMetaTags('', {});
    assert.strictEqual(Object.hasOwn(absent, 'videoSeries'), false);
    assert.strictEqual(Object.hasOwn(absent, 'ogVideoSeries'), false);
  });

  it('preserves repeated array properties in document order', function () {
    const result = extractMetaTags(`
      <html><head>
        <meta property="og:locale:alternate" content="fr_FR">
        <meta property="OG:LOCALE:ALTERNATE" content="de_DE">
        <meta property="article:tag" content="first">
        <meta property="article:tag" content="second">
      </head></html>
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result.ogLocaleAlternate, ['fr_FR', 'de_DE']);
    assert.deepStrictEqual(result.articleTag, ['first', 'second']);
  });

  it('returns repeated values in order under their singular field names', function () {
    const result = extractMetaTags(`
      <meta property="article:author" content="">
      <meta property="article:author" content="Ada">
      <meta property="ARTICLE:AUTHOR" content="Grace">
      <meta property="book:author" content="First author">
      <meta property="book:author" content="Second author">
      <meta property="book:tag" content="First tag">
      <meta property="book:tag" content="Second tag">
      <meta property="music:album" content="First album">
      <meta property="music:album" content="Second album">
      <meta property="video:director" content="First director">
      <meta property="og:video:director" content="Second director">
      <meta property="video:writer" content="First writer">
      <meta property="og:video:writer" content="Second writer">
      <meta property="video:tag" content="First video tag">
      <meta property="og:video:tag" content="Second video tag">
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result.articleAuthor, ['Ada', 'Grace']);
    assert.deepStrictEqual(result.bookAuthor, ['First author', 'Second author']);
    assert.deepStrictEqual(result.bookTag, ['First tag', 'Second tag']);
    assert.deepStrictEqual(result.musicAlbum, [{ url: 'First album' }, { url: 'Second album' }]);
    assert.deepStrictEqual(result.ogVideoDirector, ['First director', 'Second director']);
    assert.deepStrictEqual(result.ogVideoWriter, ['First writer', 'Second writer']);
    assert.deepStrictEqual(result.ogVideoTag, ['First video tag', 'Second video tag']);
    [
      'articleAuthors', 'bookAuthors', 'bookTags', 'musicAlbums',
      'ogVideoActors', 'ogVideoDirectors', 'ogVideoWriters', 'ogVideoTags',
    ].forEach((field) => assert.strictEqual(Object.hasOwn(result, field), false));
  });

  it('returns arrays for single values and omits absent fields', function () {
    const result = extractMetaTags(`
      <meta property="article:author" content="Ada">
      <meta property="article:tag" content="Article tag">
      <meta property="book:author" content="Author">
      <meta property="book:tag" content="Book tag">
      <meta property="music:album" content="Album">
      <meta property="video:actor" content="Actor">
      <meta property="video:director" content="Director">
      <meta property="video:writer" content="Writer">
      <meta property="video:tag" content="Video tag">
    `, {});

    assert.deepStrictEqual(result.articleAuthor, ['Ada']);
    assert.deepStrictEqual(result.articleTag, ['Article tag']);
    assert.deepStrictEqual(result.bookAuthor, ['Author']);
    assert.deepStrictEqual(result.bookTag, ['Book tag']);
    assert.deepStrictEqual(result.musicAlbum, [{ url: 'Album' }]);
    assert.deepStrictEqual(result.ogVideoActor, ['Actor']);
    assert.deepStrictEqual(result.ogVideoDirector, ['Director']);
    assert.deepStrictEqual(result.ogVideoWriter, ['Writer']);
    assert.deepStrictEqual(result.ogVideoTag, ['Video tag']);
    assert.strictEqual(extractMetaTags('', {}).articleAuthor, undefined);
  });

  it('groups song fields by root while preserving aliases and page musicians', function () {
    const result = extractMetaTags(`
      <meta property="music:song:track" content="orphan">
      <meta property="music:song:musician" content="orphan">
      <meta property="music:musician" content="Page artist 1">
      <meta property="music:song" content="first">
      <meta property="music:song:disc" content="1">
      <meta property="og:title" content="Unrelated">
      <meta property="music:song:url" content="first">
      <meta property="music:song:musician" content="Song artist 1">
      <meta property="music:song:musician" content="Song artist 2">
      <meta property="music:song" content="second">
      <meta property="music:musician" content="Page artist 2">
      <meta property="music:song:track" content="2">
      <meta property="music:song:url" content="third">
      <meta property="music:song:disc" content="3">
      <meta property="music:song" content="third">
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result.musicSong, [
      { url: 'first', disc: '1', musician: ['Song artist 1', 'Song artist 2'] },
      { url: 'second', track: '2' },
      { url: 'third', disc: '3' },
    ]);
    assert.deepStrictEqual(result.musicMusician, ['Page artist 1', 'Page artist 2']);
  });

  it('extracts Spotify musician descriptions', function () {
    const result = extractMetaTags(
      '<meta name="music:musician_description" content="Kanye West">',
      { onlyGetOpenGraphInfo: true },
    );
    assert.strictEqual(result.musicMusicianDescription, 'Kanye West');
  });

  it('associates disc and track values with each song root', function () {
    const result = extractMetaTags(`
      <meta property="music:song" content="first">
      <meta property="music:song:track" content="1">
      <meta property="music:song:disc" content="1">
      <meta property="music:song" content="second">
      <meta property="music:song:disc" content="2">
      <meta property="music:song:track" content="2">
      <meta property="music:song" content="third">
      <meta property="music:song:track" content="3">
      <meta property="music:song" content="fourth">
      <meta property="music:song:disc" content="4">
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result.musicSong?.toSorted((a, b) => a.url.localeCompare(b.url)), [
      { url: 'first', disc: '1', track: '1' },
      { url: 'fourth', disc: '4' },
      { url: 'second', disc: '2', track: '2' },
      { url: 'third', track: '3' },
    ]);
  });

  it('keeps album fields and explicitly nested songs separate from page songs', function () {
    const result = extractMetaTags(`
      <meta property="music:album:disc" content="orphan">
      <meta property="music:album:song" content="orphan">
      <meta property="music:album:song:track" content="orphan">
      <meta property="music:album:musician" content="orphan">
      <meta property="music:album:url" content="album 1">
      <meta property="music:album:disc" content="1">
      <meta property="music:song" content="page song">
      <meta property="music:album" content="album 1">
      <meta property="music:album:track" content="4">
      <meta property="music:album:release_date" content="2020-01-01">
      <meta property="music:album:musician" content="Album artist 1">
      <meta property="music:album:musician" content="Album artist 2">
      <meta property="music:album:song" content="nested 1">
      <meta property="music:song:track" content="9">
      <meta property="music:album:song:track" content="1">
      <meta property="music:album:song:url" content="nested 1">
      <meta property="music:album:song:musician" content="Nested artist">
      <meta property="music:album" content="album 2">
      <meta property="music:album:song:disc" content="orphan">
      <meta property="music:album:song:url" content="nested 2">
      <meta property="music:album:song:disc" content="2">
      <meta property="music:album:song:track" content="3">
      <meta property="music:release_date" content="2021-01-01">
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result.musicSong, [{ url: 'page song', track: '9' }]);
    assert.deepStrictEqual(result.musicAlbum, [
      {
        url: 'album 1',
        disc: '1',
        track: '4',
        releaseDate: '2020-01-01',
        musician: ['Album artist 1', 'Album artist 2'],
        songs: [{ url: 'nested 1', track: '1', musician: ['Nested artist'] }],
      },
      { url: 'album 2', songs: [{ url: 'nested 2', disc: '2', track: '3' }] },
    ]);
    assert.strictEqual(result.musicReleaseDate, '2021-01-01');
    assert.strictEqual(Object.hasOwn(result, 'musicAlbumDisc'), false);
    assert.strictEqual(Object.hasOwn(result, 'musicAlbumTrack'), false);
    assert.strictEqual(Object.hasOwn(result, 'musicAlbumUrl'), false);
  });

  it('ignores orphan music fields without creating roots', function () {
    const result = extractMetaTags(`
      <meta property="music:song:disc" content="1">
      <meta property="music:song:track" content="2">
      <meta property="music:album:track" content="3">
      <meta property="music:album:release_date" content="2020">
      <meta property="music:album:song:url" content="orphan">
      <meta property="music:album:song:musician" content="orphan">
    `, { onlyGetOpenGraphInfo: true });

    assert.strictEqual(result.musicSong, undefined);
    assert.strictEqual(result.musicAlbum, undefined);
  });

  it('associates actor roles and ids with the preceding actor', function () {
    const result = extractMetaTags(`
      <meta property="og:video:actor:role" content="Orphan role">
      <meta property="video:actor" content="Ada">
      <meta property="video:actor:id" content="ada-id">
      <meta property="video:actor:role" content="Captain">
      <meta property="og:video:actor" content="Grace">
      <meta property="og:video:actor" content="Lin">
      <meta property="og:video:actor:role" content="Engineer">
      <meta property="og:video:actor:role" content="Other role">
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result.ogVideoActor, ['Ada', 'Grace', 'Lin']);
    assert.strictEqual(Object.hasOwn(result, 'ogVideoActors'), false);
    assert.deepStrictEqual(result.ogVideoActorDetails, [
      { url: 'Ada', id: 'ada-id', role: 'Captain' },
      { url: 'Grace' },
      { url: 'Lin', role: 'Engineer' },
    ]);
    assert.strictEqual(result.ogVideoActorId, 'ada-id');
    assert.strictEqual(result.ogVideoActorRole, 'Orphan role');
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

    assert.deepStrictEqual((result.customMetaTags), {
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

    assert.strictEqual((result.customMetaTags), undefined);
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
        <meta property="og:image" content="https://example.com/third.gif">
        <meta property="og:image:width" content="20">
        <meta property="og:image:alt" content="Third">
      </head></html>
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result.ogImage, [{
      url: 'https://example.com/first.jpg',
      width: '100',
      height: '50',
      alt: 'First',
    }, {
      url: 'https://example.com/second.jpg',
      width: '200',
      height: '100',
      alt: 'Second',
    }, {
      url: 'https://example.com/third.gif',
      width: '20',
      alt: 'Third',
    }]);
  });

  it('does not associate structured image metadata before an image root', function () {
    const result = extractMetaTags(`
      <html><head>
        <meta property="og:image:width" content="100">
        <meta property="og:image:height" content="50">
        <meta property="og:image:alt" content="Orphan">
      </head></html>
    `, { onlyGetOpenGraphInfo: true });

    assert.strictEqual((result.ogImage), undefined);
  });

  it('keeps secure URLs and structured properties with their image and video roots', function () {
    const result = extractMetaTags(`
      <meta property="og:image:url" content="http://example.com/one.jpg">
      <meta property="og:image" content="http://example.com/one.jpg">
      <meta property="og:image:width" content="100">
      <meta property="og:image" content="http://example.com/two.jpg">
      <meta property="og:image:secure_url" content="https://example.com/two.jpg">
      <meta property="og:image:width" content="200">
      <meta property="og:image:url" content="http://example.com/three.jpg">
      <meta property="og:image:secure_url" content="https://example.com/three.jpg">
      <meta property="og:video" content="http://example.com/one.mp4">
      <meta property="og:video:url" content="http://example.com/one.mp4">
      <meta property="og:video:width" content="100">
      <meta property="og:video:url" content="http://example.com/two.mp4">
      <meta property="og:video:secure_url" content="https://example.com/two.mp4">
      <meta property="og:video:width" content="200">
      <meta property="og:video" content="http://example.com/three.mp4">
      <meta property="og:video:secure_url" content="https://example.com/three.mp4">
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result.ogImage, [
      { url: 'http://example.com/one.jpg', width: '100' },
      { url: 'http://example.com/two.jpg', secureUrl: 'https://example.com/two.jpg', width: '200' },
      { url: 'http://example.com/three.jpg', secureUrl: 'https://example.com/three.jpg' },
    ]);
    assert.deepStrictEqual(result.ogVideo, [
      { url: 'http://example.com/one.mp4', width: '100' },
      { url: 'http://example.com/two.mp4', secureUrl: 'https://example.com/two.mp4', width: '200' },
      { url: 'http://example.com/three.mp4', secureUrl: 'https://example.com/three.mp4' },
    ]);
  });

  it('uses a secure-only image URL as both URL fields', function () {
    const result = extractMetaTags(`
      <meta property="og:image:secure_url" content="https://example.com/image.jpg">
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result.ogImage, [{
      url: 'https://example.com/image.jpg',
      secureUrl: 'https://example.com/image.jpg',
    }]);
  });

  it('groups video structured properties by root and deduplicates matching aliases', function () {
    const result = extractMetaTags(`
      <meta property="og:video:width" content="999">
      <meta property="og:video:height" content="999">
      <meta property="og:video:type" content="orphan">
      <meta property="og:video:alt" content="orphan">
      <meta property="og:video:secure_url" content="orphan">
      <meta property="og:video" content="first">
      <meta property="og:video:alt" content="First video">
      <meta property="og:video:url" content="first">
      <meta property="og:video:width" content="100">
      <meta property="og:video:url" content="second">
      <meta property="og:video:height" content="200">
      <meta property="og:video:type" content="video/mp4">
      <meta property="og:video:alt" content="Second video">
      <meta property="og:video:secure_url" content="second secure">
      <meta property="og:video" content="second">
      <meta property="og:video" content="third">
      <meta property="og:video:alt" content="Third video">
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result.ogVideo, [
      { url: 'first', width: '100', alt: 'First video' },
      { url: 'second', height: '200', type: 'video/mp4', alt: 'Second video', secureUrl: 'second secure' },
      { url: 'third', alt: 'Third video' },
    ]);
    assert.strictEqual(Object.hasOwn(result, 'ogVideoAlt'), false);
  });

  it('ignores video structured properties without a root', function () {
    const result = extractMetaTags(`
      <meta property="og:video:width" content="640">
      <meta property="og:video:height" content="360">
      <meta property="og:video:type" content="video/mp4">
      <meta property="og:video:alt" content="Orphan">
      <meta property="og:video:secure_url" content="https://example.com/video.mp4">
    `, { onlyGetOpenGraphInfo: true });

    assert.strictEqual(result.ogVideo, undefined);
    assert.deepStrictEqual(result, { success: true });
  });

  it('groups audio metadata by root and deduplicates matching URL aliases', function () {
    const result = extractMetaTags(`
      <meta property="og:audio:secure_url" content="orphan secure">
      <meta property="og:audio:type" content="orphan type">
      <meta property="og:audio" content="first">
      <meta property="og:audio:type" content="audio/first">
      <meta property="og:audio:url" content="first">
      <meta property="og:audio:secure_url" content="first secure">
      <meta property="og:audio:url" content="second">
      <meta property="og:audio:secure_url" content="second secure">
      <meta property="og:audio" content="second">
      <meta property="og:audio:type" content="audio/second">
      <meta property="og:audio" content="second">
      <meta property="og:audio" content="third">
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result.ogAudio, [
      { url: 'first', type: 'audio/first', secureUrl: 'first secure' },
      { url: 'second', secureUrl: 'second secure', type: 'audio/second' },
      { url: 'second' },
      { url: 'third' },
    ]);
    assert.strictEqual(result.ogAudioURL, 'first');
    assert.strictEqual(result.ogAudioSecureURL, 'orphan secure');
    assert.strictEqual(result.ogAudioType, 'orphan type');
  });

  it('reuses audio aliases only for the current root and retains repeated roots', function () {
    const result = extractMetaTags(`
      <meta property="og:audio:url" content="first">
      <meta property="og:audio:type" content="audio/first">
      <meta property="og:audio" content="first">
      <meta property="og:audio" content="second">
      <meta property="og:audio:url" content="first">
      <meta property="og:audio:secure_url" content="first secure again">
      <meta property="og:audio" content="first">
      <meta property="og:audio:url" content="first">
      <meta property="og:audio:url" content="first">
      <meta property="og:audio:type" content="audio/repeated">
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result.ogAudio, [
      { url: 'first', type: 'audio/first' },
      { url: 'second' },
      { url: 'first', secureUrl: 'first secure again' },
      { url: 'first', type: 'audio/repeated' },
    ]);
  });

  it('uses a secure-only audio URL as a fallback without orphaned type metadata', function () {
    const result = extractMetaTags(`
      <meta property="og:audio:type" content="audio/orphan">
      <meta property="og:audio:secure_url" content="https://example.com/audio">
    `, { onlyGetOpenGraphInfo: true });

    assert.deepStrictEqual(result.ogAudio, [{
      url: 'https://example.com/audio',
      secureUrl: 'https://example.com/audio',
    }]);
    assert.strictEqual(result.ogAudioType, 'audio/orphan');
    assert.strictEqual(extractMetaTags('<meta property="og:audio:type" content="audio/orphan">', {}).ogAudio, undefined);
  });

  it('does not replace audio metadata with an HTML audio fallback', function () {
    const result = extractMetaTags(`
      <meta property="og:audio" content="metadata">
      <audio src="fallback" type="audio/fallback"></audio>
    `, {});

    assert.deepStrictEqual(result.ogAudio, [{ url: 'metadata' }]);
  });

  it('supports value attributes and resolves relative logo and page URLs', function () {
    const result = extractMetaTags(`
      <meta property="og:logo" value="/assets/logo.png">
      <meta property="og:url" value="../article">
      <meta name="twitter:url" value="/social/article">
    `, {
      onlyGetOpenGraphInfo: true,
      url: 'https://example.com/news/page/',
    });

    assert.strictEqual(result.ogLogo, 'https://example.com/assets/logo.png');
    assert.strictEqual(result.ogUrl, 'https://example.com/news/article');
    assert.strictEqual(result.twitterUrl, 'https://example.com/social/article');
  });

  it('removes logo and page URLs with unsupported schemes', function () {
    const result = extractMetaTags(`
      <meta property="og:logo" content="javascript:alert(1)">
      <meta property="og:url" content="javascript:alert(1)">
      <meta name="twitter:url" content="ftp://example.com/article">
    `, {
      onlyGetOpenGraphInfo: true,
      url: 'https://example.com/page',
    });

    assert.strictEqual(Object.hasOwn(result, 'ogLogo'), false);
    assert.strictEqual(Object.hasOwn(result, 'ogUrl'), false);
    assert.strictEqual(Object.hasOwn(result, 'twitterUrl'), false);
  });

  it('skips fallbacks and JSON-LD when onlyGetOpenGraphInfo is true', function () {
    const result = extractMetaTags(`
      <html><head>
        <title>Fallback title</title>
        <script type="application/ld+json">{"name":"Example"}</script>
      </head></html>
    `, { onlyGetOpenGraphInfo: true });

    assert.strictEqual((result.ogTitle), undefined);
    assert.strictEqual((result.ogType), undefined);
    assert.strictEqual((result.jsonLD), undefined);
  });

  it('runs fallbacks and JSON-LD for array-only Open Graph options', function () {
    const result = extractMetaTags(`
      <html><head>
        <title>Fallback title</title>
        <script type="application/ld+json">{"name":"Example"}</script>
      </head></html>
    `, { onlyGetOpenGraphInfo: ['image'] });

    assert.strictEqual((result.ogTitle), 'Fallback title');
    assert.strictEqual((result.ogType), 'website');
    assert.deepStrictEqual((result.jsonLD), [{ name: 'Example' }]);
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

    assert.deepStrictEqual((result.jsonLD), []);
  });

  it('logs invalid JSON-LD without throwing when configured', function () {
    const consoleStub = sandbox.stub(console, 'error');

    const result = extractMetaTags(`
      <html><script type="application/ld+json">{invalid}</script></html>
    `, { jsonLDOptions: { logOnJSONParseError: true } });

    assert.deepStrictEqual((result.jsonLD), []);
    assert.strictEqual((consoleStub.calledOnce), true);
  });

  it('throws invalid JSON-LD when configured', function () {
    assert.throws((() => extractMetaTags(`
      <html><script type="application/ld+json">{invalid}</script></html>
    `, { jsonLDOptions: { throwOnJSONParseError: true } })), SyntaxError);
  });
});
