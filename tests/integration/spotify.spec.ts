import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import ogs from '../../index';

describe('spotify', function () {
  it('album should return music:album and associated tags', function () {
    return ogs({ url: 'https://open.spotify.com/album/5EBGCvO6upi3GNknMVe9x9' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.publisher), 'Spotify');
      assert.deepStrictEqual((result.alAndroidAppName), 'Spotify');
      assert.deepStrictEqual((result.alAndroidPackage), 'com.spotify.music');
      assert.deepStrictEqual((result.alAndroidUrl), 'spotify://album/5EBGCvO6upi3GNknMVe9x9');
      assert.deepStrictEqual((result.alIosAppName), 'Spotify');
      assert.deepStrictEqual((result.alIosAppStoreId), '324684580');
      assert.deepStrictEqual((result.alIosUrl), 'spotify://album/5EBGCvO6upi3GNknMVe9x9');
      assert.deepStrictEqual((result.ogTitle), 'Listen to ye - Album by Kanye West | Spotify');
      assert.deepStrictEqual((result.ogType), 'music.album');
      assert.deepStrictEqual((result.musicMusician), ['https://open.spotify.com/artist/5K4W6rqBFWDnAN6FQUkS6x']);
      assert.deepStrictEqual((result.musicReleaseDate), '2018-06-01');
      assert.deepStrictEqual((result.twitterTitle), 'Listen to ye - Album by Kanye West | Spotify');
      assert.deepStrictEqual((result.twitterSite), '@spotify');
      assert.deepStrictEqual((result.twitterCard), 'summary');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.ogSiteName), 'Spotify');
      assert.deepStrictEqual((result.ogImage), [{
        height: '640',
        url: 'https://i.scdn.co/image/ab67616d0000b27397508a4b756763370510bd44',
        width: '640',
      }]);
      assert.deepStrictEqual((result.twitterImage), [{
        url: 'https://i.scdn.co/image/ab67616d0000b27397508a4b756763370510bd44',
      }]);
      assert.deepStrictEqual((result.musicSong), [{
        url: 'https://open.spotify.com/track/6EuE9M1viu9gkdFSafia9o',
        track: '1',
        disc: '1',
      }, {
        disc: '1',
        track: '2',
        url: 'https://open.spotify.com/track/2r4JRwcbIeuAzWjH4YXlLs',
      },
      {
        disc: '1',
        track: '3',
        url: 'https://open.spotify.com/track/3qnoOm4fwZPBS116f5hpgF',
      },
      {
        disc: '1',
        track: '4',
        url: 'https://open.spotify.com/track/3dG6tjetoR4GMmUGZUprLt',
      },
      {
        disc: '1',
        track: '5',
        url: 'https://open.spotify.com/track/1DdgqEZk4Hqfpl3drdXJun',
      },
      {
        disc: '1',
        track: '6',
        url: 'https://open.spotify.com/track/6Bg7MznA9X0dIhlAsLyBYj',
      },
      {
        disc: '1',
        track: '7',
        url: 'https://open.spotify.com/track/2VYb3Fb5iK5Y8HGZ8oEEkp',
      }]);
      assert.deepStrictEqual((result.requestUrl), 'https://open.spotify.com/album/5EBGCvO6upi3GNknMVe9x9');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.fbAppId), '174829003346');
      assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
      assert.ok(typeof (result.iframe) === 'string' && (result.iframe).length > 0);
      assert.ok(typeof (result.favicon) === 'string' && (result.favicon).length > 0);
      assert.deepStrictEqual((result.ogDate), '2018-06-01');
      assert.ok(typeof (result.ogDescription) === 'string' && (result.ogDescription).length > 0);
      assert.deepStrictEqual((result.ogUrl), 'https://open.spotify.com/album/5EBGCvO6upi3GNknMVe9x9');
      assert.ok(typeof (result.twitterDescription) === 'string' && (result.twitterDescription).length > 0);
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'iframe',
          'favicon',
          'fbAppId',
          'jsonLD',
          'alAndroidAppName',
          'alAndroidPackage',
          'alAndroidUrl',
          'alIosAppName',
          'alIosAppStoreId',
          'alIosUrl',
          'musicMusician',
          'musicReleaseDate',
          'musicSong',
          'ogDate',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogSiteName',
          'ogTitle',
          'ogType',
          'ogUrl',
          'requestUrl',
          'success',
          'charset',
          'twitterCard',
          'twitterDescription',
          'twitterImage',
          'twitterSite',
          'twitterTitle',
          'publisher',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('artist should return music:musician', function () {
    return ogs({ url: 'https://open.spotify.com/artist/5K4W6rqBFWDnAN6FQUkS6x' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.publisher), 'Spotify');
      assert.deepStrictEqual((result.alAndroidAppName), 'Spotify');
      assert.deepStrictEqual((result.alAndroidPackage), 'com.spotify.music');
      assert.deepStrictEqual((result.alAndroidUrl), 'spotify://artist/5K4W6rqBFWDnAN6FQUkS6x');
      assert.deepStrictEqual((result.alIosAppName), 'Spotify');
      assert.deepStrictEqual((result.alIosAppStoreId), '324684580');
      assert.deepStrictEqual((result.alIosUrl), 'spotify://artist/5K4W6rqBFWDnAN6FQUkS6x');
      assert.deepStrictEqual((result.ogTitle), 'Kanye West');
      assert.ok(typeof ((result.ogDescription)) === 'string' && Object.keys((result.ogDescription)).length > 0);
      assert.deepStrictEqual((result.ogUrl), 'https://open.spotify.com/artist/5K4W6rqBFWDnAN6FQUkS6x');
      assert.deepStrictEqual((result.ogType), 'website');
      assert.deepStrictEqual((result.twitterTitle), 'Kanye West');
      assert.deepStrictEqual((result.twitterSite), '@spotify');
      assert.ok(typeof ((result.twitterDescription)) === 'string' && Object.keys((result.twitterDescription)).length > 0);
      assert.deepStrictEqual((result.twitterCard), 'summary');
      assert.deepStrictEqual((result.ogSiteName), 'Spotify');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.ogImage), [{
        height: '640',
        url: 'https://i.scdn.co/image/ab6761610000e5eb6e835a500e791bf9c27a422a',
        width: '640',
      }]);
      assert.deepStrictEqual((result.twitterImage), [{
        url: 'https://i.scdn.co/image/ab6761610000e5eb6e835a500e791bf9c27a422a',
      }]);
      assert.deepStrictEqual((result.requestUrl), 'https://open.spotify.com/artist/5K4W6rqBFWDnAN6FQUkS6x');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.fbAppId), '174829003346');
      assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
      assert.ok(typeof (result.iframe) === 'string' && (result.iframe).length > 0);
      assert.ok(typeof (result.favicon) === 'string' && (result.favicon).length > 0);
      assert.ok(typeof (result.ogDate) === 'string' && (result.ogDate).length > 0);
      assert.deepStrictEqual((result.author), 'Kanye West');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'iframe',
          'favicon',
          'fbAppId',
          'jsonLD',
          'ogDate',
          'alAndroidAppName',
          'alAndroidPackage',
          'alAndroidUrl',
          'alIosAppName',
          'alIosAppStoreId',
          'alIosUrl',
          'author',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogSiteName',
          'ogTitle',
          'ogType',
          'ogUrl',
          'requestUrl',
          'success',
          'charset',
          'twitterCard',
          'twitterDescription',
          'twitterImage',
          'twitterSite',
          'twitterTitle',
          'publisher',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('track should return music:song and associated tags', function () {
    return ogs({ url: 'https://open.spotify.com/track/3p6fkbeZDIVqapfdgQe6fm' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.publisher), 'Spotify');
      assert.deepStrictEqual((result.alAndroidAppName), 'Spotify');
      assert.deepStrictEqual((result.alAndroidPackage), 'com.spotify.music');
      assert.deepStrictEqual((result.alAndroidUrl), 'spotify://track/3p6fkbeZDIVqapfdgQe6fm');
      assert.deepStrictEqual((result.alIosAppName), 'Spotify');
      assert.deepStrictEqual((result.alIosAppStoreId), '324684580');
      assert.deepStrictEqual((result.alIosUrl), 'spotify://track/3p6fkbeZDIVqapfdgQe6fm');
      assert.deepStrictEqual((result.ogTitle), 'Famous');
      assert.deepStrictEqual((result.ogUrl), 'https://open.spotify.com/track/3p6fkbeZDIVqapfdgQe6fm');
      assert.deepStrictEqual((result.ogType), 'music.song');
      assert.deepStrictEqual((result.musicDuration), '196');
      assert.deepStrictEqual((result.musicAlbum), [{
        url: 'https://open.spotify.com/album/4xM1pUHZp9HsuKNxyOQDR0',
        track: '4',
      }]);
      assert.deepStrictEqual((result.musicMusician), ['https://open.spotify.com/artist/5K4W6rqBFWDnAN6FQUkS6x']);
      assert.deepStrictEqual((result.musicReleaseDate), '2016-06-10');
      assert.ok(Array.isArray(result.ogAudio) && result.ogAudio.length > 0 && result.ogAudio[0].url);
      assert.deepStrictEqual((result.ogAudioType), 'audio/mpeg');
      assert.deepStrictEqual((result.twitterTitle), 'Famous');
      assert.deepStrictEqual((result.twitterSite), '@spotify');
      assert.deepStrictEqual((result.twitterCard), 'summary');
      assert.deepStrictEqual((result.ogSiteName), 'Spotify');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.ogImage), [{
        height: '640',
        url: 'https://i.scdn.co/image/ab67616d0000b2730939dadf614e70aeffc6710c',
        width: '640',
      }]);
      assert.deepStrictEqual((result.twitterImage), [{
        url: 'https://i.scdn.co/image/ab67616d0000b2730939dadf614e70aeffc6710c',
      }]);
      assert.deepStrictEqual((result.requestUrl), 'https://open.spotify.com/track/3p6fkbeZDIVqapfdgQe6fm');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.fbAppId), '174829003346');
      assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
      assert.ok(typeof (result.iframe) === 'string' && (result.iframe).length > 0);
      assert.ok(typeof (result.favicon) === 'string' && (result.favicon).length > 0);
      assert.deepStrictEqual((result.author), 'Kanye West');
      assert.deepStrictEqual((result.musicMusicianDescription), 'Kanye West');
      assert.ok(typeof (result.ogDescription) === 'string' && (result.ogDescription).length > 0);
      assert.deepStrictEqual((result.ogDate), '2016-06-10');
      assert.ok(typeof (result.twitterDescription) === 'string' && (result.twitterDescription).length > 0);
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'iframe',
          'favicon',
          'fbAppId',
          'jsonLD',
          'alAndroidAppName',
          'alAndroidPackage',
          'alAndroidUrl',
          'alIosAppName',
          'alIosAppStoreId',
          'alIosUrl',
          'musicAlbum',
          'author',
          'musicDuration',
          'musicMusician',
          'musicMusicianDescription',
          'musicReleaseDate',
          'ogAudio',
          'ogAudioType',
          'ogDescription',
          'ogDate',
          'ogImage',
          'ogLocale',
          'ogSiteName',
          'ogTitle',
          'ogType',
          'ogUrl',
          'requestUrl',
          'success',
          'charset',
          'twitterCard',
          'twitterDescription',
          'twitterImage',
          'twitterSite',
          'twitterTitle',
          'publisher',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('playlist should return music:playlist and associated tags', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/spotifyPlayList' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.publisher), 'Spotify');
      assert.deepStrictEqual((result.alAndroidAppName), 'Spotify');
      assert.deepStrictEqual((result.alAndroidPackage), 'com.spotify.music');
      assert.deepStrictEqual((result.alAndroidUrl), 'spotify://playlist/4BSIiLTu7qzDZLDdkHaty9');
      assert.deepStrictEqual((result.alIosAppName), 'Spotify');
      assert.deepStrictEqual((result.alIosAppStoreId), '324684580');
      assert.deepStrictEqual((result.alIosUrl), 'spotify://playlist/4BSIiLTu7qzDZLDdkHaty9');
      assert.deepStrictEqual((result.ogTitle), 'Calm Hip Hop Mindset');
      assert.ok(typeof ((result.ogDescription)) === 'string' && Object.keys((result.ogDescription)).length > 0);
      assert.deepStrictEqual((result.ogUrl), 'https://open.spotify.com/playlist/4BSIiLTu7qzDZLDdkHaty9');
      assert.deepStrictEqual((result.favicon), 'https://open.scdn.co/cdn/images/favicon32.a19b4f5b.png');
      assert.deepStrictEqual((result.ogType), 'music.playlist');
      assert.deepStrictEqual((result.musicCreator), 'https://open.spotify.com/user/mjaschmidt');
      assert.deepStrictEqual((result.twitterTitle), 'Calm Hip Hop Mindset');
      assert.deepStrictEqual((result.twitterAppIdiPhone), '324684580');
      assert.deepStrictEqual((result.twitterAppIdGooglePlay), 'com.spotify.music');
      assert.deepStrictEqual((result.twitterSite), '@spotify');
      assert.ok(typeof ((result.twitterDescription)) === 'string' && Object.keys((result.twitterDescription)).length > 0);
      assert.deepStrictEqual((result.twitterCard), 'audio');
      assert.deepStrictEqual((result.ogSiteName), 'Spotify');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'https://i.scdn.co/image/ab67706c0000bebb5a535b3001ccf567ddef2927',
      }]);
      assert.deepStrictEqual((result.twitterImage), [{
        url: 'https://i.scdn.co/image/ab67706c0000bebb5a535b3001ccf567ddef2927',
      }]);
      assert.deepStrictEqual((result.twitterPlayer), [{
        url: 'https://open.spotify.com/embed/playlist/4BSIiLTu7qzDZLDdkHaty9?utm_campaign=twitter-player&utm_source=open&utm_medium=twitter',
        width: '504',
        height: '584',
      }]);
      assert.deepStrictEqual((result.musicSong?.slice(0, 10)), [{
        url: 'https://open.spotify.com/track/2LTlO3NuNVN70lp2ZbVswF',
        track: '1',
      }, {
        track: '2',
        url: 'https://open.spotify.com/track/7hZoTr4ffMGqm9opMiGmBp',
      },
      {
        track: '3',
        url: 'https://open.spotify.com/track/7FW4HUo39yRwGVxEoHqTa4',
      },
      {
        track: '4',
        url: 'https://open.spotify.com/track/6MF4tRr5lU8qok8IKaFOBE',
      },
      {
        track: '5',
        url: 'https://open.spotify.com/track/5TCBWmEBrin7etRa4Lswr1',
      },
      {
        track: '6',
        url: 'https://open.spotify.com/track/77KMttn3Lic7ZQKDlPqp8v',
      },
      {
        track: '7',
        url: 'https://open.spotify.com/track/6XH0KeCZ0nRysAeSJYRFFg',
      },
      {
        track: '8',
        url: 'https://open.spotify.com/track/1pRjlrQMZYo1K5i1RcLGs7',
      },
      {
        track: '9',
        url: 'https://open.spotify.com/track/1oOEkBNp4zWnkD7nWjJdog',
      },
      {
        track: '10',
        url: 'https://open.spotify.com/track/15YteXcgC1tRTDrKKclPOp',
      }]);
      assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/spotifyPlayList');
      assert.deepStrictEqual((result.charset), 'UTF-8');
      assert.deepStrictEqual((result.fbAppId), '174829003346');
      assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
      assert.deepStrictEqual((result.iframe), '<iframe src="https://open.spotify.com/embed/playlist/4BSIiLTu7qzDZLDdkHaty9?utm_campaign=twitter-player&amp;utm_source=open&amp;utm_medium=twitter" frameborder="0" scrolling="no" width="504" height="584"></iframe>');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'iframe',
          'favicon',
          'fbAppId',
          'jsonLD',
          'alAndroidAppName',
          'alAndroidPackage',
          'alAndroidUrl',
          'alIosAppName',
          'alIosAppStoreId',
          'alIosUrl',
          'musicCreator',
          'musicSong',
          'ogDescription',
          'ogImage',
          'ogLocale',
          'ogSiteName',
          'ogTitle',
          'ogType',
          'ogUrl',
          'requestUrl',
          'success',
          'charset',
          'twitterAppIdGooglePlay',
          'twitterAppIdiPhone',
          'twitterCard',
          'twitterDescription',
          'twitterImage',
          'twitterPlayer',
          'twitterSite',
          'twitterTitle',
          'publisher',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });
});
