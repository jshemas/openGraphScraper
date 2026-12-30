/* eslint-disable max-len */
import assert from 'node:assert/strict';
import { beforeEach, describe, afterEach, it } from 'node:test';
import sinon from 'sinon';
import iconv from 'iconv-lite';

import undici = require('undici');
import {
  getGlobalDispatcher, MockAgent, setGlobalDispatcher,
} from 'undici';

import ogs from '../../index';

const sandbox = sinon.createSandbox();
const mockAgent = new MockAgent();
const originalFetch = undici.fetch;
const originalGlobalDispatcher = getGlobalDispatcher();

describe('static check meta tags', function () {
  beforeEach(function () {
    setGlobalDispatcher(mockAgent);
    mockAgent.disableNetConnect();
    sandbox.stub(undici, 'fetch').callsFake((input, init) => (
      originalFetch(input, { ...init, dispatcher: mockAgent })
    ));
  });

  afterEach(function () {
    sandbox.restore();
    mockAgent.enableNetConnect();
    setGlobalDispatcher(originalGlobalDispatcher);
  });

  it('check one off tags', function () {
    const metaHTML = `<html><head>
      <link rel="icon" type="image/png" href="https://bar.com/foo.png" />
      <meta charset="utf-8" />
      <meta property="og:description" name="og:description" content="the bar of foo" />
      <meta property="og:image" name="og:image" content="https://www.foo.com/bar.jpg" />
      <meta property="og:title" name="og:title" content="foobar" />
      <meta property="og:type" name="og:type" content="bar" />
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogDescription), 'the bar of foo');
        assert.deepStrictEqual((data.result.ogTitle), 'foobar');
        assert.deepStrictEqual((data.result.ogType), 'bar');
        assert.deepStrictEqual((data.result.ogImage), [{
          url: 'https://www.foo.com/bar.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((data.result.favicon), 'https://bar.com/foo.png');
        assert.deepStrictEqual((data.result.charset), 'utf-8');
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('basic metadata', function () {
    // https://ogp.me/
    const metaHTML = `<html><head>
      <title>The Rock (1996)</title>
      <meta property="og:title" content="The Rock" />
      <meta property="og:type" content="video.movie" />
      <meta property="og:url" content="https://www.imdb.com/title/tt0117500/" />
      <meta property="og:image" content="https://ia.media-imdb.com/images/rock.jpg" />
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogTitle), 'The Rock');
        assert.deepStrictEqual((data.result.ogType), 'video.movie');
        assert.deepStrictEqual((data.result.ogUrl), 'https://www.imdb.com/title/tt0117500/');
        assert.deepStrictEqual((data.result.ogImage), [{
          url: 'https://ia.media-imdb.com/images/rock.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('optional metadata', function () {
    // https://ogp.me/
    const metaHTML = `<html><head>
      <meta property="og:audio" content="https://example.com/bond/theme.mp3" />
      <meta property="og:description" content="Sean Connery found fame and fortune as the suave, sophisticated British agent, James Bond." />
      <meta property="og:determiner" content="the" />
      <meta property="og:locale" content="en_GB" />
      <meta property="og:locale:alternate" content="fr_FR" />
      <meta property="og:locale:alternate" content="es_ES" />
      <meta property="og:site_name" content="IMDb" />
      <meta property="og:video" content="https://example.com/bond/trailer.swf" />
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogAudio), [{ url: 'https://example.com/bond/theme.mp3' }]);
        assert.deepStrictEqual((data.result.ogDescription), 'Sean Connery found fame and fortune as the suave, sophisticated British agent, James Bond.');
        assert.deepStrictEqual((data.result.ogDeterminer), 'the');
        assert.deepStrictEqual((data.result.ogLocale), 'en_GB');
        assert.deepStrictEqual((data.result.ogLocaleAlternate), ['fr_FR', 'es_ES']);
        assert.deepStrictEqual((data.result.ogSiteName), 'IMDb');
        assert.deepStrictEqual((data.result.ogVideo), [ { url: 'https://example.com/bond/trailer.swf' } ]);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('article', function () {
    const metaHTML = `<html><head>
      <meta property="article:author" content="foo">
      <meta property="article:expiration_time" content="2000-01-03">
      <meta property="article:modified_time" content="2000-01-02">
      <meta property="article:published_time" content="2000-01-01">
      <meta property="article:section" content="bar">
      <meta property="article:tag" content="foofoo">
      <meta property="article:tag" content="barbar">
      <meta property="og:type" content="article">
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.articleAuthor), ['foo']);
        assert.deepStrictEqual((data.result.articleExpirationTime), '2000-01-03');
        assert.deepStrictEqual((data.result.articleModifiedTime), '2000-01-02');
        assert.deepStrictEqual((data.result.articlePublishedTime), '2000-01-01');
        assert.deepStrictEqual((data.result.articleSection), 'bar');
        assert.deepStrictEqual((data.result.articleTag), ['foofoo', 'barbar']);
        assert.deepStrictEqual((data.result.ogType), 'article');
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('exposes repeated metadata and actor details through the public API', async function () {
    const { result } = await ogs({
      html: `
        <meta property="article:author" content="Ada">
        <meta property="article:author" content="Grace">
        <meta property="og:video:actor" content="First actor">
        <meta property="og:video:actor:role" content="First role">
        <meta property="og:video:actor" content="Second actor">
        <meta property="og:video:actor:role" content="Second role">
      `,
    });

    assert.deepStrictEqual(result.articleAuthor, ['Ada', 'Grace']);
    assert.deepStrictEqual(result.ogVideoActor, ['First actor', 'Second actor']);
    assert.strictEqual(result.ogVideoActorRole, 'First role');
    assert.deepStrictEqual(result.ogVideoActorDetails, [
      { url: 'First actor', role: 'First role' },
      { url: 'Second actor', role: 'Second role' },
    ]);
  });

  it('audio', function () {
    const metaHTML = `<html><head>
      <meta property="og:audio:secure_url" content="https://foo.com">
      <meta property="og:audio:type" content="audio/bar">
      <meta property="og:audio" content="http://foo.com">
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogAudio), [{ url: 'http://foo.com' }]);
        assert.deepStrictEqual((data.result.ogAudioSecureURL), 'https://foo.com');
        assert.deepStrictEqual((data.result.ogAudioType), 'audio/bar');
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('audio - ogp example', function () {
    // https://ogp.me/
    const metaHTML = `<html><head>
      <meta property="og:audio" content="http://example.com/sound.mp3" />
      <meta property="og:audio:secure_url" content="https://secure.example.com/sound.mp3" />
      <meta property="og:audio:type" content="audio/mpeg" />
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogAudio), [{
          url: 'http://example.com/sound.mp3',
          secureUrl: 'https://secure.example.com/sound.mp3',
          type: 'audio/mpeg',
        }]);
        assert.deepStrictEqual((data.result.ogAudioSecureURL), 'https://secure.example.com/sound.mp3');
        assert.deepStrictEqual((data.result.ogAudioType), 'audio/mpeg');
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('audio - facebook example - song', function () {
    // https://developers.facebook.com/docs/opengraph/music/
    const metaHTML = `<html><head>
      <meta property="og:title" content="Under Pressure"/>
      <meta property="og:type" content="music.song"/>
      <meta property="og:url" content="http://open.spotify.com/track/2aSFLiDPreOVP6KHiWk4lF"/>
      <meta property="og:image" content="http://o.scdn.co/image/e4c7b06c20c17156e46bbe9a71eb0703281cf345"/>
      <meta property="og:site_name" content="Spotify"/>
      <meta property="fb:app_id" content="174829003346"/>
      <meta property="music:musician" content="http://open.spotify.com/artist/1dfeR4HaWDbWqFHLkxsg1d">
      <meta property="music:musician" content="http://open.spotify.com/artist/0oSGxfWSnnOXhD2fKuz2Gy">
      <meta property="music:album" content="http://open.spotify.com/album/7rq68qYz66mNdPfidhIEFa">
      <meta property="music:album:track" content="2">
      <meta property="music:duration" content="236">
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogTitle), 'Under Pressure');
        assert.deepStrictEqual((data.result.ogType), 'music.song');
        assert.deepStrictEqual((data.result.ogUrl), 'http://open.spotify.com/track/2aSFLiDPreOVP6KHiWk4lF');
        assert.deepStrictEqual((data.result.ogImage), [{
          url: 'http://o.scdn.co/image/e4c7b06c20c17156e46bbe9a71eb0703281cf345',
        }]);
        assert.deepStrictEqual((data.result.ogSiteName), 'Spotify');
        assert.deepStrictEqual((data.result.fbAppId), '174829003346');
        assert.deepStrictEqual((data.result.musicMusician), [
          'http://open.spotify.com/artist/1dfeR4HaWDbWqFHLkxsg1d',
          'http://open.spotify.com/artist/0oSGxfWSnnOXhD2fKuz2Gy'
        ]);
        assert.deepStrictEqual((data.result.musicAlbum), [{
          url: 'http://open.spotify.com/album/7rq68qYz66mNdPfidhIEFa',
          track: '2',
        }]);
        assert.deepStrictEqual((data.result.musicDuration), '236');
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('audio - facebook example - album', function () {
    // https://developers.facebook.com/docs/opengraph/music/
    const metaHTML = `<html><head>
      <meta property="og:title" content="Greatest Hits II"/>
      <meta property="og:type" content="music.album"/>
      <meta property="og:url" content="http://open.spotify.com/album/7rq68qYz66mNdPfidhIEFa"/>
      <meta property="og:image" content="http://o.scdn.co/image/e4c7b06c20c17156e46bbe9a71eb0703281cf345"/>
      <meta property="og:site_name" content="Spotify"/>
      <meta property="fb:app_id" content="174829003346"/>
      <meta property="og:description" content="Greatest Hits II, an album by Queen on Spotify."/>
      <meta property="music:release_date" content="2011-04-19">     
      <meta property="music:musician" content="http://open.spotify.com/artist/1dfeR4HaWDbWqFHLkxsg1d">
      <meta property="music:song" content="http://open.spotify.com/track/0pfHfdUNVwlXA0WDXznm2C">
      <meta property="music:song:disc" content="1">
      <meta property="music:song:track" content="1">     
      <meta property="music:song" content="http://open.spotify.com/track/2aSFLiDPreOVP6KHiWk4lF">
      <meta property="music:song:disc" content="1">
      <meta property="music:song:track" content="2">
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogTitle), 'Greatest Hits II');
        assert.deepStrictEqual((data.result.ogType), 'music.album');
        assert.deepStrictEqual((data.result.ogUrl), 'http://open.spotify.com/album/7rq68qYz66mNdPfidhIEFa');
        assert.deepStrictEqual((data.result.ogImage), [{
          url: 'http://o.scdn.co/image/e4c7b06c20c17156e46bbe9a71eb0703281cf345',
        }]);
        assert.deepStrictEqual((data.result.ogSiteName), 'Spotify');
        assert.deepStrictEqual((data.result.fbAppId), '174829003346');
        assert.deepStrictEqual((data.result.musicMusician), ['http://open.spotify.com/artist/1dfeR4HaWDbWqFHLkxsg1d']);
        assert.deepStrictEqual((data.result.musicSong), [
        {
          "disc": "1",
          "track": "1",
          "url": "http://open.spotify.com/track/0pfHfdUNVwlXA0WDXznm2C"
        },
        {
          "disc": "1",
          "track": "2",
          "url": "http://open.spotify.com/track/2aSFLiDPreOVP6KHiWk4lF"
        }
        ]);
        assert.deepStrictEqual((data.result.musicReleaseDate), '2011-04-19');
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('audio - facebook example - playlists', function () {
    // https://developers.facebook.com/docs/opengraph/music/
    const metaHTML = `<html><head>
      <meta property="og:title" content="on repeat"/>
      <meta property="og:type" content="music.playlist"/>
      <meta property="og:url" content="http://open.spotify.com/user/austinhaugen/playlist/1a8444uyNXVOpwtFdgakhv"/>
      <meta property="og:image" content="http://o.scdn.co/300/756df3afcb3d14cb362448b68ed2f5506479f313"/>
      <meta property="og:site_name" content="Spotify"/>
      <meta property="fb:app_id" content="174829003346"/>
      <meta property="music:creator" content="http://open.spotify.com/user/austinhaugen"/>
      <link rel="opengraph" href={DESTINATION_URL}/>
      <meta property="og:type" content="metadata"/>
      <link rel="origin" href={SOURCE_URL}/>
      <meta property="music:song" content="http://open.spotify.com/track/3yM53DMMIioxVy7Pha1hD0">
      <meta property="music:song:track" content="1">     
      <meta property="music:song" content="http://open.spotify.com/track/4vVYPpGmuNowTTqof3k2wP">
      <meta property="music:song:track" content="2"> 
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogTitle), 'on repeat');
        assert.deepStrictEqual((data.result.ogType), 'music.playlist');
        assert.deepStrictEqual((data.result.ogUrl), 'http://open.spotify.com/user/austinhaugen/playlist/1a8444uyNXVOpwtFdgakhv');
        assert.deepStrictEqual((data.result.ogImage), [{
          url: 'http://o.scdn.co/300/756df3afcb3d14cb362448b68ed2f5506479f313',
        }]);
        assert.deepStrictEqual((data.result.ogSiteName), 'Spotify');
        assert.deepStrictEqual((data.result.fbAppId), '174829003346');
        assert.deepStrictEqual((data.result.musicCreator), 'http://open.spotify.com/user/austinhaugen');
        assert.deepStrictEqual((data.result.musicSong), [
        {
          "track": "1",
          "url": "http://open.spotify.com/track/3yM53DMMIioxVy7Pha1hD0"
        },
        {
          "track": "2",
          "url": "http://open.spotify.com/track/4vVYPpGmuNowTTqof3k2wP"
        }
        ]);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('image', function () {
    const metaHTML = `<html><head>
      <meta property="og:image" content="http://foobar.png">
      <meta property="og:image:height" content="2">
      <meta property="og:image:type" content="image/png">
      <meta property="og:image:width" content="1">
      <meta property="og:image:alt" content="alt text">
      <meta property="og:image:secure_url" content="https://foobar.png">
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogImage), [{
          url: 'http://foobar.png',
          secureUrl: 'https://foobar.png',
          width: '1',
          height: '2',
          type: 'image/png',
          alt: 'alt text',
        }]);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('image - ogp example', function () {
    // https://ogp.me/
    const metaHTML = `<html><head>
      <meta property="og:image" content="http://example.com/ogp.jpg" />
      <meta property="og:image:secure_url" content="https://secure.example.com/ogp.jpg" />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="400" />
      <meta property="og:image:height" content="300" />
      <meta property="og:image:alt" content="A shiny red apple with a bite taken out" />
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogImage), [{
          url: 'http://example.com/ogp.jpg',
          secureUrl: 'https://secure.example.com/ogp.jpg',
          width: '400',
          height: '300',
          type: 'image/jpeg',
          alt: 'A shiny red apple with a bite taken out',
        }]);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('image - real example', function () {
    const metaHTML = `<html><head>
      <meta content="https://foobar.com/7u-snap-image" property="og:image">
      <meta content="https://foobar.com/7u-snap-image" property="og:image:url">
      <meta content="1200" property="og:image:width">
      <meta content="630" property="og:image:height">
      <meta content="image/jpeg" property="og:image:type">
      <meta content="FILE - In this Oct. 8, 2014, file photo." property="og:image:alt">
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogImage), [{
          url: 'https://foobar.com/7u-snap-image',
          width: '1200',
          height: '630',
          type: 'image/jpeg',
          alt: 'FILE - In this Oct. 8, 2014, file photo.',
        }]);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('image - array', function () {
    const metaHTML = `<html><head>
      <meta property="og:image" content="https://example.com/rock.jpg" />
      <meta property="og:image:width" content="300" />
      <meta property="og:image:height" content="300" />
      <meta property="og:image" content="https://example.com/rock2.jpg" />
      <meta property="og:image" content="https://example.com/rock3.jpg" />
      <meta property="og:image:height" content="1000" />
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogImage), [{
          url: 'https://example.com/rock.jpg',
          type: 'jpg',
          width: '300',
          height: '300',
        }, {
          url: 'https://example.com/rock2.jpg',
          type: 'jpg',
        }, {
          url: 'https://example.com/rock3.jpg',
          type: 'jpg',
          height: '1000',
        }]);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('twitter', function () {
    const metaHTML = `<html><head>
      <meta property="twitter:app:id:googleplay" name="twitter:app:id:googleplay" content="googlefoo" />
      <meta property="twitter:app:id:ipad" name="twitter:app:id:ipad" content="ipadfoo" />
      <meta property="twitter:app:id:iphone" name="twitter:app:id:iphone" content="iphonefoo" />
      <meta property="twitter:app:name:googleplay" name="twitter:app:name:googleplay" content="googlebar" />
      <meta property="twitter:app:name:ipad" name="twitter:app:name:ipad" content="ipadbar" />
      <meta property="twitter:app:name:iphone" name="twitter:app:name:iphone" content="iphonebar" />
      <meta property="twitter:card" name="twitter:card" content="foo" />
      <meta property="twitter:creator" name="twitter:creator" content="bar" />
      <meta property="twitter:description" name="twitter:description" content="the bar of foo" />
      <meta property="twitter:image" name="twitter:image" content="https://www.foo.com/bar.jpg" />
      <meta property="twitter:player:height" content="2">
      <meta property="twitter:player:width" content="1">
      <meta property="twitter:player" content="https://www.bar.com">
      <meta property="twitter:site" name="twitter:site" content="@foobar" />
      <meta property="twitter:title" name="twitter:title" content="the foo of bar" />
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.twitterAppIdGooglePlay), 'googlefoo');
        assert.deepStrictEqual((data.result.twitterAppIdiPad), 'ipadfoo');
        assert.deepStrictEqual((data.result.twitterAppIdiPhone), 'iphonefoo');
        assert.deepStrictEqual((data.result.twitterAppNameGooglePlay), 'googlebar');
        assert.deepStrictEqual((data.result.twitterAppNameiPad), 'ipadbar');
        assert.deepStrictEqual((data.result.twitterAppNameiPhone), 'iphonebar');
        assert.deepStrictEqual((data.result.twitterCard), 'foo');
        assert.deepStrictEqual((data.result.twitterCreator), 'bar');
        assert.deepStrictEqual((data.result.twitterDescription), 'the bar of foo');
        assert.deepStrictEqual((data.result.twitterSite), '@foobar');
        assert.deepStrictEqual((data.result.twitterTitle), 'the foo of bar');
        assert.deepStrictEqual((data.result.twitterPlayer), [{
          url: 'https://www.bar.com',
          width: '1',
          height: '2',
        }]);
        assert.deepStrictEqual((data.result.twitterImage), [{
          url: 'https://www.foo.com/bar.jpg',
        }]);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('video', function () {
    const metaHTML = `<html><head>
      <meta property="og:video:url" content="http://www.foo.com">
      <meta property="og:video:height" content="2">
      <meta property="og:video:secure_url" content="https://www.foo.com">
      <meta property="og:video:type" content="text/bar">
      <meta property="og:video:alt" content="Video description">
      <meta property="og:video:width" content="1">
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogVideo), [{
          url: 'http://www.foo.com',
          secureUrl: 'https://www.foo.com',
          width: '1',
          height: '2',
          type: 'text/bar',
          alt: 'Video description',
        }]);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('video - non-secure', function () {
    const metaHTML = `<html><head>
      <meta property="og:video:url" content="http://www.foo.com">
      <meta property="og:video:height" content="2">
      <meta property="og:video:type" content="text/bar">
      <meta property="og:video:width" content="1">
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogVideo), [{
          url: 'http://www.foo.com',
          width: '1',
          height: '2',
          type: 'text/bar',
        }]);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('video - ogp example', function () {
    // https://ogp.me/
    const metaHTML = `<html><head>
      <meta property="og:video" content="http://example.com/movie.swf" />
      <meta property="og:video:secure_url" content="https://secure.example.com/movie.swf" />
      <meta property="og:video:type" content="application/x-shockwave-flash" />
      <meta property="og:video:width" content="400" />
      <meta property="og:video:height" content="300" />
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogVideo), [{
          url: 'http://example.com/movie.swf',
          secureUrl: 'https://secure.example.com/movie.swf',
          width: '400',
          height: '300',
          type: 'application/x-shockwave-flash',
        }]);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('jsonLD', function () {
    const metaHTML = `<html><head>
    <script type="application/ld+json">{"foo":"bar"}</script>
    <script type="application/ld+json"></script>
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.jsonLD), [{ foo: 'bar' }]);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('jsonLD - ignores non-object JSON values', function () {
    const metaHTML = `<html><head>
    <script type="application/ld+json">null</script>
    <script type="application/ld+json">"text"</script>
    <script type="application/ld+json">42</script>
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.jsonLD), []);
      });
  });

  it('jsonLD - with new lines', function () {
    const metaHTML = `<html><head>
    <script type="application/ld+json">{"foo":"
    bar
    "}</script>
    <script type="application/ld+json"></script>
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.jsonLD), [{ foo: '    bar    ' }]);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('jsonLD - empty with whitespace', function () {
    const metaHTML = `<html><head>
    <script type="application/ld+json">
    
    
    </script>
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.jsonLD), []);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('jsonLD - invalid JSON string that cannot be parsed does not throw error', function () {
    const metaHTML = `<html><head>
    <script type="application/ld+json">
    {
      "@context": "http://schema.org",
      "@type": "Organization",
      "name": "Blah ",
      "sameAs": [
        "https:\\\\/\\\\/twitter.com\\\\/blah?lang=en"
        "https:\\\\/\\\\/www.facebook.com\\\\/blah\\\\/"
        ""
        "https:\\\\/\\\\/www.instagram.com\\\\/blah\\\\/"
        ""
        ""
        "https:\\\\/\\\\/www.youtube.com\\\\/@blah"
        ""
      ],
      "url": "https:\\\\/\\\\/blah.com"
    }
    
    </script>
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.jsonLD), []);
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('jsonLD - invalid JSON string that cannot be parsed throws error when options.jsonLDOptions.throwOnJSONParseError = true', function () {
    const metaHTML = `<html><head>
    <script type="application/ld+json">
    {
      "@context": "http://schema.org",
      "@type": "Organization",
      "name": "Blah ",
      "sameAs": [
        "https:\\\\/\\\\/twitter.com\\\\/blah?lang=en"
        "https:\\\\/\\\\/www.facebook.com\\\\/blah\\\\/"
        ""
        "https:\\\\/\\\\/www.instagram.com\\\\/blah\\\\/"
        ""
        ""
        "https:\\\\/\\\\/www.youtube.com\\\\/@blah"
        ""
      ],
      "url": "https:\\\\/\\\\/blah.com"
    }
    
    </script>
    </head></html>`;

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com', jsonLDOptions: { throwOnJSONParseError: true } }).catch((data) => {
      assert.deepStrictEqual((data.result.success), false);
    });
  });

  it('encoding - utf-8', function () {
    /* eslint-disable max-len */
    const metaHTML = `<html><head>
      <meta charset="utf-8">
      <meta property="og:title" content="【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ">
      <meta property="og:description" content="楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。">
      <meta property="og:image" content="https://web.archive.org/web/20170913045814im_/https://r.r10s.jp/com/img/home/top/ogp.png">
      <meta property="og:type" content="website">
      <meta property="og:site_name" content="楽天市場">
      <meta name="twitter:card" content="summary">
      <meta name="twitter:site" content="@RakutenJP">
      <meta name="twitter:title" content="【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ">
      <meta name="twitter:description" content="楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。">
      <meta name="twitter:image:src" content="https://r.r10s.jp/com/img/home/top/ogp.png">
    </head></html>`;
    /* eslint-enable max-len */

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTML);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogTitle), '【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ');
        assert.deepStrictEqual((data.result.ogDescription), '楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。');
        assert.deepStrictEqual((data.result.ogType), 'website');
        assert.deepStrictEqual((data.result.ogSiteName), '楽天市場');
        assert.deepStrictEqual((data.result.twitterCard), 'summary');
        assert.deepStrictEqual((data.result.twitterSite), '@RakutenJP');
        assert.deepStrictEqual((data.result.twitterTitle), '【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ');
        assert.deepStrictEqual((data.result.twitterDescription), '楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。');
        assert.deepStrictEqual((data.result.ogImage), [{
          url: 'https://web.archive.org/web/20170913045814im_/https://r.r10s.jp/com/img/home/top/ogp.png',
          type: 'png',
        }]);
        assert.deepStrictEqual((data.result.twitterImage), [{
          url: 'https://r.r10s.jp/com/img/home/top/ogp.png',
        }]);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.charset), 'utf-8');
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('encoding - sjis', function () {
    /* eslint-disable max-len */
    const metaHTML = `<html><head>
      <meta charset="sjis">
      <meta property="og:title" content="【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ">
      <meta property="og:description" content="楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。">
      <meta property="og:image" content="https://web.archive.org/web/20170913045814im_/https://r.r10s.jp/com/img/home/top/ogp.png">
      <meta property="og:type" content="website">
      <meta property="og:site_name" content="楽天市場">
      <meta name="twitter:card" content="summary">
      <meta name="twitter:site" content="@RakutenJP">
      <meta name="twitter:title" content="【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ">
      <meta name="twitter:description" content="楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。">
      <meta name="twitter:image:src" content="https://r.r10s.jp/com/img/home/top/ogp.png">
    </head></html>`;
    /* eslint-enable max-len */
    const metaHTMLBuffer = iconv.encode(metaHTML, 'sjis');

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTMLBuffer);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogTitle), '【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ');
        assert.deepStrictEqual((data.result.ogDescription), '楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。');
        assert.deepStrictEqual((data.result.ogType), 'website');
        assert.deepStrictEqual((data.result.ogSiteName), '楽天市場');
        assert.deepStrictEqual((data.result.twitterCard), 'summary');
        assert.deepStrictEqual((data.result.twitterSite), '@RakutenJP');
        assert.deepStrictEqual((data.result.twitterTitle), '【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ');
        assert.deepStrictEqual((data.result.twitterDescription), '楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。');
        assert.deepStrictEqual((data.result.ogImage), [{
          url: 'https://web.archive.org/web/20170913045814im_/https://r.r10s.jp/com/img/home/top/ogp.png',
          type: 'png',
        }]);
        assert.deepStrictEqual((data.result.twitterImage), [{
          url: 'https://r.r10s.jp/com/img/home/top/ogp.png',
        }]);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.charset), 'sjis');
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });

  it('encoding - euc-jp', function () {
    /* eslint-disable max-len */
    const metaHTML = `<html><head>
      <meta charset="euc-jp">
      <meta property="og:title" content="【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ">
      <meta property="og:description" content="楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。">
      <meta property="og:image" content="https://web.archive.org/web/20170913045814im_/https://r.r10s.jp/com/img/home/top/ogp.png">
      <meta property="og:type" content="website">
      <meta property="og:site_name" content="楽天市場">
      <meta name="twitter:card" content="summary">
      <meta name="twitter:site" content="@RakutenJP">
      <meta name="twitter:title" content="【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ">
      <meta name="twitter:description" content="楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。">
      <meta name="twitter:image:src" content="https://r.r10s.jp/com/img/home/top/ogp.png">
    </head></html>`;
    /* eslint-enable max-len */
    const metaHTMLBuffer = iconv.encode(metaHTML, 'euc-jp');

    mockAgent.get('http://www.test.com')
      .intercept({ path: '/' })
      .reply(200, metaHTMLBuffer);

    return ogs({ url: 'www.test.com' })
      .then(function (data) {
        assert.deepStrictEqual((data.result.success), true);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.ogTitle), '【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ');
        assert.deepStrictEqual((data.result.ogDescription), '楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。');
        assert.deepStrictEqual((data.result.ogType), 'website');
        assert.deepStrictEqual((data.result.ogSiteName), '楽天市場');
        assert.deepStrictEqual((data.result.twitterCard), 'summary');
        assert.deepStrictEqual((data.result.twitterSite), '@RakutenJP');
        assert.deepStrictEqual((data.result.twitterTitle), '【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ');
        assert.deepStrictEqual((data.result.twitterDescription), '楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。');
        assert.deepStrictEqual((data.result.ogImage), [{
          url: 'https://web.archive.org/web/20170913045814im_/https://r.r10s.jp/com/img/home/top/ogp.png',
          type: 'png',
        }]);
        assert.deepStrictEqual((data.result.twitterImage), [{
          url: 'https://r.r10s.jp/com/img/home/top/ogp.png',
        }]);
        assert.deepStrictEqual((data.result.requestUrl), 'http://www.test.com');
        assert.deepStrictEqual((data.result.charset), 'euc-jp');
        assert.deepStrictEqual((data.html), metaHTML);
        assert.ok(((data.response)) instanceof Response);
      });
  });
});
