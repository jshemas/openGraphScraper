import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import ogs from '../../index';

describe('twitter', function () {
  describe('Should Return correct Open Graph Info + Some Twitter Info ', function () {
    it('On Twitter Site', function () {
      return ogs({
        url: 'https://jshemas.github.io/openGraphScraperPages/twitter-dev',
      }).then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Twitter Developers');
        assert.deepStrictEqual((result.twitterTitle), 'Twitter Developers');
        assert.deepStrictEqual((result.favicon), 'https://web.archive.org/web/20160303190414im_/https://abs.twimg.com/favicons/favicon.ico');
        assert.deepStrictEqual((result.ogTitle), 'Twitter Developers');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual((result.ogUrl), 'https://web.archive.org/web/20160303190414im_/https://dev.twitter.com/');
        assert.deepStrictEqual((result.twitterCard), 'summary');
        assert.deepStrictEqual((result.ogSiteName), 'Twitter Developers');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterUrl), 'https://web.archive.org/web/20160303190414im_/https://dev.twitter.com/');
        assert.deepStrictEqual((result.twitterDescription), 'The Twitter platform connects your website or application with the worldwide conversation happening on Twitter.');
        assert.deepStrictEqual((result.ogDescription), 'The Twitter platform connects your website or application with the worldwide conversation happening on Twitter.');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://web.archive.org/web/20160303190414im_/https://pbs.twimg.com/profile_images/2284174872/7df3h38zabcvjylnyfe3.png',
          type: 'png',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://web.archive.org/web/20160303190414im_/https://pbs.twimg.com/profile_images/2284174872/7df3h38zabcvjylnyfe3.png',
          width: '500',
          height: '500',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/twitter-dev');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.ogDate), 'Wednesday, October 21, 2015');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'ogDate',
            'ogImage',
            'ogDescription',
            'ogSiteName',
            'ogTitle',
            'ogLocale',
            'ogType',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'twitterCard',
            'twitterDescription',
            'twitterImage',
            'twitterTitle',
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
    });

    it('On Github Site', function () {
      return ogs({
        url: 'https://jshemas.github.io/openGraphScraperPages/github',
      }).then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'GitHub');
        assert.deepStrictEqual((result.ogUrl), 'https://web.archive.org/web/20170113081103/https://github.com/');
        assert.deepStrictEqual((result.favicon), 'https://web.archive.org/web/20170113081103im_/https://assets-cdn.github.com/favicon.ico');
        assert.deepStrictEqual((result.ogSiteName), 'GitHub');
        assert.deepStrictEqual((result.ogTitle), 'Build software better, together');
        assert.deepStrictEqual((result.ogDescription), 'GitHub is where people build software. More than 19 million people use GitHub to discover, fork, and contribute to over 50 million projects.');
        assert.deepStrictEqual((result.twitterSite), 'github');
        assert.deepStrictEqual((result.twitterSiteId), '13334762');
        assert.deepStrictEqual((result.twitterCreator), 'github');
        assert.deepStrictEqual((result.twitterCreatorId), '13334762');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterTitle), 'GitHub');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterDescription), 'GitHub is where people build software. More than 19 million people use GitHub to discover, fork, and contribute to over 50 million projects.');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://web.archive.org/web/20170113081103im_/https://assets-cdn.github.com/images/modules/open_graph/github-logo.png',
          width: '1200',
          height: '1200',
          type: 'image/png',
        }, {
          height: '620',
          type: 'image/png',
          url: 'https://web.archive.org/web/20170113081103im_/https://assets-cdn.github.com/images/modules/open_graph/github-mark.png',
          width: '1200',
        },
        {
          height: '620',
          type: 'image/png',
          url: 'https://web.archive.org/web/20170113081103im_/https://assets-cdn.github.com/images/modules/open_graph/github-octocat.png',
          width: '1200',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://web.archive.org/web/20170113081103im_/https://assets-cdn.github.com/images/modules/open_graph/github-logo.png',
          width: '1200',
          height: '1200',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/github');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.fbAppId), '1401488693436528');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.author), 'github');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'ogType',
            'favicon',
            'fbAppId',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogLocale',
            'ogTitle',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'twitterCard',
            'twitterCreator',
            'twitterCreatorId',
            'twitterDescription',
            'twitterImage',
            'twitterSite',
            'twitterSiteId',
            'twitterTitle',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
    });

    it('On Atom Site', function () {
      return ogs({
        url: 'https://jshemas.github.io/openGraphScraperPages/atom.html',
      }).then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Atom');
        assert.deepStrictEqual((result.ogUrl), 'https://web.archive.org/web/20170913111314/https://atom.io/');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/web/20170913111314im_/https://atom.io/favicon.ico');
        assert.deepStrictEqual((result.ogSiteName), 'Atom');
        assert.deepStrictEqual((result.ogTitle), 'A hackable text editor for the 21st Century');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogDescription), 'At GitHub, we’re building the text editor we’ve always wanted: hackable to the core, but approachable on the first day without ever touching a config file. We can’t wait to see what you build with it.');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@AtomEditor');
        assert.deepStrictEqual((result.twitterCreator), '@github');
        assert.deepStrictEqual((result.twitterTitle), 'Atom');
        assert.deepStrictEqual((result.twitterDescription), 'A hackable text editor for the 21st Century');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://web.archive.org/web/20170913111314im_/http://og.github.com/atom-mark/atom-mark@1200x630.png',
          width: '1200',
          height: '630',
          type: 'png',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://web.archive.org/web/20170913111314im_/http://og.github.com/atom-logo/atom-logo@1200x630.png',
          width: '1200',
          height: '630',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/atom.html');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.author), '@github');
        assert.deepStrictEqual((result.feed), 'https://web.archive.org/web/20170913111314/https://atom.io/packages.atom');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'feed',
            'favicon',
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
            'twitterCreator',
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
  });
});
