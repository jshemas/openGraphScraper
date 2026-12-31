import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import ogs from '../../index';

describe('static', function () {
  it('airbnb', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/airbnb' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Airbnb');
        assert.deepStrictEqual((result.favicon), 'https://a1.muscache.com/airbnb/static/logotype_favicon-21cc8e6c6a2cca43f061d2dcabdf6e58.ico');
        assert.deepStrictEqual((result.alAndroidAppName), 'Airbnb');
        assert.deepStrictEqual((result.alAndroidPackage), 'com.airbnb.android');
        assert.deepStrictEqual((result.alAndroidUrl), 'airbnb://d/listing?id=2250401&ref=monorail_deep_link');
        assert.deepStrictEqual((result.alIosAppName), 'Airbnb');
        assert.deepStrictEqual((result.alIosAppStoreId), '401626263');
        assert.deepStrictEqual((result.alIosUrl), 'airbnb://d/listing?id=2250401&ref=monorail_deep_link');
        assert.deepStrictEqual((result.alWebUrl), 'https://www.airbnb.com/rooms/2250401');
        assert.deepStrictEqual((result.ogSiteName), 'Airbnb');
        assert.deepStrictEqual((result.ogTitle), 'Bright, Chelsea Studio - Apartments for Rent in New York');
        assert.deepStrictEqual((result.ogType), 'airbedandbreakfast:listing');
        assert.deepStrictEqual((result.ogUrl), 'https://www.airbnb.com/rooms/2250401');
        assert.deepStrictEqual((result.ogDescription), 'Apartment in New York, United States. A cute boutique studio located on arguably the best street in Chelsea. A block from the Highline, endless Galleries and Restaurants, the wonderful Chelsea Market and the lively Meatpacking District.  1 Ave from the A-C-E subway and just blocks fro...');
        assert.deepStrictEqual((result.ogLocale), 'en_US');
        assert.deepStrictEqual((result.twitterCard), 'photo');
        assert.deepStrictEqual((result.twitterTitle), 'Bright, Chelsea Studio - Apartments for Rent in New York');
        assert.deepStrictEqual((result.twitterSite), '@airbnb');
        assert.deepStrictEqual((result.twitterAppNameiPhone), 'Airbnb');
        assert.deepStrictEqual((result.twitterAppNameiPad), 'Airbnb');
        assert.deepStrictEqual((result.twitterAppNameGooglePlay), 'Airbnb');
        assert.deepStrictEqual((result.twitterAppIdiPhone), '401626263');
        assert.deepStrictEqual((result.twitterAppIdiPad), '401626263');
        assert.deepStrictEqual((result.twitterAppIdGooglePlay), 'com.airbnb.android');
        assert.deepStrictEqual((result.twitterAppUrliPhone), 'airbnb://rooms/2250401');
        assert.deepStrictEqual((result.twitterAppUrliPad), 'airbnb://rooms/2250401');
        assert.deepStrictEqual((result.twitterAppUrlGooglePlay), 'airbnb://rooms/2250401');
        assert.deepStrictEqual((result.twitterUrl), 'https://www.airbnb.com/rooms/2250401');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://a1.muscache.com/im/pictures/43670185/606e6e19_original.jpg?aki_policy=x_large', type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{ url: 'https://a1.muscache.com/im/pictures/43670185/606e6e19_original.jpg?aki_policy=x_large' }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/airbnb');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.fbAppId), '138566025676');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'fbAppId',
            'alAndroidAppName',
            'alAndroidPackage',
            'alAndroidUrl',
            'alIosAppName',
            'alIosAppStoreId',
            'alIosUrl',
            'alWebUrl',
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
            'twitterAppIdiPad',
            'twitterAppIdiPhone',
            'twitterAppNameGooglePlay',
            'twitterAppNameiPad',
            'twitterAppNameiPhone',
            'twitterAppUrlGooglePlay',
            'twitterAppUrliPad',
            'twitterAppUrliPhone',
            'twitterCard',
            'twitterImage',
            'twitterSite',
            'twitterTitle',
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('arstechnica', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/arstechnica' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Ars Technica');
        assert.deepStrictEqual((result.favicon), 'https://cdn.arstechnica.net/favicon.ico');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterTitle), 'Google Pixel review: The best Android phone, even if it is a little pricey');
        assert.deepStrictEqual((result.twitterDescription), 'Unbeatable software and support with a great camera, wrapped in a familiar exterior.');
        assert.deepStrictEqual((result.twitterSite), '@arstechnica');
        assert.deepStrictEqual((result.ogSiteName), 'Ars Technica');
        assert.deepStrictEqual((result.twitterCreator), '@RonAmadeo');
        assert.deepStrictEqual((result.ogUrl), 'http://arstechnica.com/gadgets/2016/10/google-pixel-review-bland-pricey-but-still-best-android-phone/');
        assert.deepStrictEqual((result.ogTitle), 'Google Pixel review: The best Android phone, even if it is a little pricey');
        assert.deepStrictEqual((result.ogDescription), 'Unbeatable software and support with a great camera, wrapped in a familiar exterior.');
        assert.deepStrictEqual((result.twitterUrl), 'http://arstechnica.com/gadgets/2016/10/google-pixel-review-bland-pricey-but-still-best-android-phone/');
        assert.deepStrictEqual((result.ogLocale), 'en-us');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://cdn.arstechnica.net/wp-content/uploads/2016/10/pixel-feature-640x320.jpg', type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://cdn.arstechnica.net/wp-content/uploads/2016/10/pixel-feature-640x320.jpg',
          width: '640',
          height: '320',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/arstechnica');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.author), 'Ron Amadeo');
        assert.deepStrictEqual((result.feed), 'http://feeds.arstechnica.com/arstechnica/index/');
        assert.deepStrictEqual((result.ogDate), 'by Ron Amadeo - Oct 18, 2016 1:00 pm UTC');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'feed',
            'favicon',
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
            'twitterCreator',
            'twitterDescription',
            'twitterImage',
            'twitterSite',
            'twitterTitle',
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('battlefield', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/battlefield' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Battlefield');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/assets/dist/images/favicon.ico');
        assert.deepStrictEqual((result.ogUrl), 'https://www.battlefield.com/buy/battlefield-1');
        assert.deepStrictEqual((result.ogSiteName), 'Battlefield');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogTitle), 'Buy Battlefield 1 – Battlefield Official Site');
        assert.deepStrictEqual((result.twitterTitle), 'Buy Battlefield 1 – Battlefield Official Site');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.ogDescription), 'Buy Battlefield 1 on Xbox One, PlayStation 4, or Origin for PC. ');
        assert.deepStrictEqual((result.twitterDescription), 'Buy Battlefield 1 on Xbox One, PlayStation 4, or Origin for PC. ');
        assert.deepStrictEqual((result.twitterSite), '@battlefield');
        assert.deepStrictEqual((result.twitterCreator), '@battlefield');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'http://media-www-battlefieldwebcore.spark.ea.com/content/battlefield-portal/en_US/_global_/_jcr_content/ccm/componentwrapper_1/components/opengraph/ogImage.img.jpg', type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'http://media-www-battlefieldwebcore.spark.ea.com/content/battlefield-portal/en_US/_global_/_jcr_content/ccm/componentwrapper_1/components/opengraph/ogImage.img.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/battlefield');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.author), '@battlefield');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'favicon',
            'ogDescription',
            'ogImage',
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

  it('bestbuy', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/bestbuy' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Best Buy');
        assert.deepStrictEqual((result.favicon), 'http://www.bestbuy.com/favicon.ico');
        assert.deepStrictEqual((result.ogTitle), 'Apple - iPhone 6s 64GB - Space Gray (Verizon)');
        assert.deepStrictEqual((result.ogType), 'product');
        assert.deepStrictEqual((result.ogUrl), 'https://jshemas.github.io/site/apple-iphone-6s-64gb-space-gray-verizon/4447801.p?skuId=4447801');
        assert.deepStrictEqual((result.ogSiteName), 'Best Buy');
        assert.deepStrictEqual((result.ogDescription), '4.7-inch (diagonal) Retina HD display with 1334-by-750 resolution; 3D Touch; A9 chip with M9 motion coprocessor');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@BestBuy');
        assert.deepStrictEqual((result.ogDate), '08/10/2016');
        assert.deepStrictEqual((result.twitterCreator), '@BestBuy');
        assert.deepStrictEqual((result.twitterTitle), 'Apple - iPhone 6s 64GB - Space Gray (Verizon)');
        assert.deepStrictEqual((result.ogLocale), 'en-us');
        assert.deepStrictEqual((result.twitterDescription), '4.7-inch (diagonal) Retina HD display with 1334-by-750 resolution; 3D Touch; A9 chip with M9 motion coprocessor');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'http://pisces.bbystatic.com//image2/BestBuy_US/images/products/4447/4447801_sa.jpg;maxHeight=210;maxWidth=210',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{ url: 'http://pisces.bbystatic.com//image2/BestBuy_US/images/products/4447/4447801_sa.jpg;maxHeight=210;maxWidth=210' }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/bestbuy');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.author), 'P1nkp0sse');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'favicon',
            'jsonLD',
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

  it('bjango', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/bjango' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Bjango');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
        assert.deepStrictEqual((result.ogTitle), 'iStat Menus');
        assert.deepStrictEqual((result.ogLocale), 'en-us');
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/bjango');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.feed), 'http://dribbble.com/bjango/shots.rss');
        assert.deepStrictEqual((result.ogImage), [
          { url: 'https://jshemas.github.io/images/mac/istatmenus5/header-text.svg', type: 'svg' },
          { url: 'https://jshemas.github.io/images/mac/istatmenus5/header-text-simple.svg', type: 'svg' },
          { url: 'https://jshemas.github.io/images/mac/istatmenus5/heading-istatmenus.svg', type: 'svg' },
          { url: 'https://jshemas.github.io/images/mac/istatmenus5/header-network.jpg', type: 'jpg' },
          { url: 'https://jshemas.github.io/images/mac/istatmenus5/header-cpu.jpg', type: 'jpg' },
          { url: 'https://jshemas.github.io/images/mac/istatmenus5/image-newdesign.jpg', type: 'jpg' },
          { url: 'https://jshemas.github.io/images/mac/istatmenus5/image-perapp.jpg', type: 'jpg' },
          { url: 'https://jshemas.github.io/images/mac/istatmenus5/image-lightmap.jpg', type: 'jpg' },
        ]);
        assert.deepStrictEqual((result.ogUrl), 'https://jshemas.github.io/openGraphScraperPages/bjango');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'feed',
            'ogType',
            'favicon',
            'ogImage',
            'ogTitle',
            'ogLocale',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('bloomberg', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/bloomberg' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Bloomberg');
        assert.deepStrictEqual((result.favicon), 'https://assets.bwbx.io/s3/javelin/public/javelin/images/favicon-black-63fe5249d3.png');
        assert.deepStrictEqual((result.alAndroidAppName), 'Bloomberg');
        assert.deepStrictEqual((result.alAndroidPackage), 'com.bloomberg.android.plus');
        assert.deepStrictEqual((result.alAndroidUrl), 'bloomberg://www.bloomberg.com/news/articles/2020-06-11/sony-reveals-playstation-5-games-ahead-of-holiday-release?utm_medium=applink&utm_source=facebook');
        assert.deepStrictEqual((result.ogDescription), 'Sony Corp. unveiled the PlayStation 5 game console and an array of new games from the virtual stage Thursday, showcasing for the first time what its next-generation software will look like ahead of a holiday season showdown against Microsoft Corp.’s Xbox.');
        assert.deepStrictEqual((result.ogSiteName), 'Bloomberg.com');
        assert.deepStrictEqual((result.ogTitle), 'Sony Reveals PlayStation 5 Games Ahead of Holiday Release');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogDate), '2020-06-11T20:21:29.693Z');
        assert.deepStrictEqual((result.ogUrl), 'https://www.bloomberg.com/news/articles/2020-06-11/sony-reveals-playstation-5-games-ahead-of-holiday-release');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterDescription), 'Sony Corp. unveiled the PlayStation 5 game console and an array of new games from the virtual stage Thursday, showcasing for the first time what its next-generation software will look like ahead of a holiday season showdown against Microsoft Corp.’s Xbox.');
        assert.deepStrictEqual((result.twitterSite), '@technology');
        assert.deepStrictEqual((result.twitterTitle), 'Sony Reveals PlayStation 5 Games Ahead of Holiday Release');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://assets.bwbx.io/images/users/iqjWHBFdfxIU/igYmwLRm2sYw/v0/1200x800.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://assets.bwbx.io/images/users/iqjWHBFdfxIU/igYmwLRm2sYw/v0/1200x800.jpg',
        }]);
        assert.deepStrictEqual((result.ogAudioSecureURL), 'https://assets.bwbx.io/s3/readings/QBS8ZSDWRGG71591924612662.mp3');
        assert.deepStrictEqual((result.ogAudioType), 'audio/mpeg');
        assert.deepStrictEqual(result.ogAudio, [{
          url: 'https://assets.bwbx.io/s3/readings/QBS8ZSDWRGG71591924612662.mp3',
          secureUrl: 'https://assets.bwbx.io/s3/readings/QBS8ZSDWRGG71591924612662.mp3',
          type: 'audio/mpeg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/bloomberg');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.author), 'Jason Schreier');
        assert.deepStrictEqual((result.iframe), '<iframe src="https://www.youtube.com/embed/gHzuHo80U2M?rel=0" frameborder="0" scrolling="no"></iframe>');
        assert.deepStrictEqual((result.ogVideo), [{
          url: 'https://www.youtube.com/embed/gHzuHo80U2M?rel=0',
          secureUrl: 'https://www.youtube.com/embed/gHzuHo80U2M?rel=0',
          type: 'text/html',
        }]);
        assert.deepStrictEqual((result.twitterPlayer), [{ url: 'https://www.youtube.com/embed/gHzuHo80U2M?rel=0' }]);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'iframe',
            'favicon',
            'jsonLD',
            'alAndroidAppName',
            'alAndroidPackage',
            'alAndroidUrl',
            'ogDate',
            'ogAudio',
            'ogAudioSecureURL',
            'ogAudioType',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogLocale',
            'ogTitle',
            'ogType',
            'ogUrl',
            'ogVideo',
            'twitterPlayer',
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

  it('businesstoday', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/businesstoday' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Business Today');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/images/favicon.ico');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@BT_India');
        assert.deepStrictEqual((result.ogDate), '2020-06-10T10:10:00+05:30');
        assert.deepStrictEqual((result.twitterCreator), '@BT_India');
        assert.deepStrictEqual((result.twitterTitle), 'Madhu Kapur, family withdraw case against Yes Bank');
        assert.deepStrictEqual((result.ogUrl), 'https://www.businesstoday.in/current/corporate/madhu-kapur-family-withdraw-case-against-yes-bank/story/406469.html');
        assert.deepStrictEqual((result.twitterUrl), 'https://www.businesstoday.in/current/corporate/madhu-kapur-family-withdraw-case-against-yes-bank/story/406469.html');
        assert.deepStrictEqual((result.twitterDescription), "Madhu Kapur in her suit had sought various reliefs including recognition of the family's right to participate in the management of the bank");
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://akm-img-a-in.tosshub.com/sites/btmt/images/stories/yesbankoffice_505_101918105940_051519023753_160320102938_170320101641_100620101027.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://akm-img-a-in.tosshub.com/sites/btmt/images/stories/yesbankoffice_505_101918105940_051519023753_160320102938_170320101641_100620101027.jpg',
        }]);
        assert.deepStrictEqual((result.ogTitle), 'Madhu Kapur, family withdraw case against Yes Bank');
        assert.deepStrictEqual((result.ogDescription), "Madhu Kapur in her suit had sought various reliefs including recognition of the family's right to participate in the management of the bank");
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/businesstoday');
        assert.deepStrictEqual((result.charset), 'ASCII');
        assert.deepStrictEqual((result.fbAppId), '50576790299');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.author), 'PTI');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'ogType',
            'favicon',
            'fbAppId',
            'jsonLD',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogTitle',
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
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('cbronline', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/cbronline' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'https://www.cbronline.com');
        assert.deepStrictEqual((result.favicon), 'https://www.cbronline.com/wp-content/uploads/2016/09/cbr-icon.png');
        assert.deepStrictEqual((result.ogLocale), 'en_GB');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogDate), '2020-06-04T13:14:28+01:00');
        assert.deepStrictEqual((result.ogTitle), 'Undertaking Cyber Security Due Diligence in M&A Transactions');
        assert.deepStrictEqual((result.ogDescription), "Robust cyber security due diligence ahead of M&A activity can save huge headaches down the line, notes Bitglass's CTO.");
        assert.deepStrictEqual((result.ogUrl), 'https://www.cbronline.com/opinion/cyber-security-due-diligence-in-mergers');
        assert.deepStrictEqual((result.ogSiteName), 'Computer Business Review');
        assert.deepStrictEqual((result.articleTag), ["acquisitions", "anurag kahol", "bitglass", "cyber security", "due diligence", "Homepage News List", "M&A", "Mergers", "Sidebar Editor's Pick"]);
        assert.deepStrictEqual((result.articleSection), 'Business');
        assert.deepStrictEqual((result.articlePublishedTime), '2020-06-04T13:14:28+01:00');
        assert.deepStrictEqual((result.articleModifiedTime), '2020-06-04T13:32:55+01:00');
        assert.deepStrictEqual((result.twitterCard), 'summary');
        assert.deepStrictEqual((result.twitterDescription), "Robust cyber security due diligence ahead of M&A activity can save huge headaches down the line, notes Bitglass's CTO.");
        assert.deepStrictEqual((result.twitterTitle), 'Undertaking Cyber Security Due Diligence in M&A Transactions');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://www.cbronline.com/wp-content/uploads/2020/06/technology-4256272_1920.jpg',
          secureUrl: 'https://www.cbronline.com/wp-content/uploads/2020/06/technology-4256272_1920.jpg',
          width: '1920',
          height: '1281',
          type: 'jpg',
        }, {
          url: 'https://www.cbronline.com/wp-content/uploads/2020/06/technology-4256272_1920.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://www.cbronline.com/wp-content/uploads/2020/06/technology-4256272_1920.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/cbronline');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.fbAppId), '1880004222235592');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.author), 'Ed Targett');
        assert.deepStrictEqual((result.feed), 'https://www.cbronline.com/feed/');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'feed',
            'favicon',
            'fbAppId',
            'jsonLD',
            'articleModifiedTime',
            'articlePublishedTime',
            'articleSection',
            'articleTag',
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
            'twitterTitle',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('cio', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/cio' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'InfoWorld');
        assert.deepStrictEqual((result.favicon), 'https://idge.staticworld.net/ifw/favicon.ico');
        assert.deepStrictEqual((result.ogTitle), 'The state of cloud computing in 2020');
        assert.deepStrictEqual((result.ogDescription), 'As cloud adoption hits another growth spurt, companies are discovering the power of mixing and matching cloud services into solutions that address almost any business need');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.author), 'Eric Knorr');
        assert.deepStrictEqual((result.ogSiteName), 'InfoWorld');
        assert.deepStrictEqual((result.dcDateIssued), '2020-06-08T03:00-05:00');
        assert.deepStrictEqual((result.ogDate), '2020-06-08T03:00-0700');
        assert.deepStrictEqual((result.ogUrl), 'https://www.infoworld.com/article/3561329/the-state-of-cloud-computing-in-2020.html');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@infoworld');
        assert.deepStrictEqual((result.twitterDescription), 'As cloud adoption hits another growth spurt, companies are discovering the power of mixing and matching cloud services into solutions that address almost any business need');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogLogo), 'https://idge.staticworld.net/ifw/IFW_logo_social_300x300.png');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://images.idgesg.net/images/article/2020/06/intro_ts_cloud__by-akinbostanci-getty-images-100847825-large.jpg',
          width: '1200',
          height: '800',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://images.idgesg.net/images/article/2020/06/intro_ts_cloud__by-akinbostanci-getty-images-100847825-large.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/cio');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.fbAppId), '196366870381968');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'fbAppId',
            'author',
            'ogDate',
            'dcDateIssued',
            'ogDescription',
            'ogImage',
            'ogLogo',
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
            'twitterSite',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('cloudpro', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/cloudpro' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Cloud Pro');
        assert.deepStrictEqual((result.favicon), 'https://cdn1.cloudpro.co.uk/sites/cloudprod7/themes/cloudpro/favicon.ico');
        assert.deepStrictEqual((result.ogSiteName), 'Cloud Pro');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogUrl), 'https://www.cloudpro.co.uk/go/8550');
        assert.deepStrictEqual((result.ogTitle), 'Outreach: The startup that came back from the brink');
        assert.deepStrictEqual((result.ogDescription), 'How a cash strapped recruitment company became a unicorn with a new business model');
        assert.deepStrictEqual((result.twitterCard), 'photo');
        assert.deepStrictEqual((result.twitterSite), '@cloudprouk');
        assert.deepStrictEqual((result.twitterSiteId), '267718709');
        assert.deepStrictEqual((result.twitterTitle), 'Outreach: The startup that came back from the brink');
        assert.deepStrictEqual((result.twitterDescription), 'How a cash strapped recruitment company became a unicorn with a new business model');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterUrl), 'https://www.cloudpro.co.uk/hr/8550/outreach-the-startup-that-came-back-from-the-brink');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://cdn1.cloudpro.co.uk/sites/cloudprod7/files/2020/05/outreach_founding_members.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://cdn1.cloudpro.co.uk/sites/cloudprod7/files/2020/05/outreach_founding_members.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/cloudpro');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.author), 'Bobby Hellard');
        assert.deepStrictEqual((result.ogDate), '2020-05-05T08:53:00+01:00');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'favicon',
            'jsonLD',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogLocale',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'twitterCard',
            'twitterDescription',
            'twitterImage',
            'twitterSite',
            'twitterSiteId',
            'twitterTitle',
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('cnet', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/cnet' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'CNET');
        assert.deepStrictEqual((result.favicon), 'https://cnet2.cbsistatic.com/fly/bundles/cnetcss/images/core/icon/favicon-196.png');
        assert.deepStrictEqual((result.author), 'Roger Cheng');
        assert.deepStrictEqual((result.ogSiteName), 'CNET');
        assert.deepStrictEqual((result.ogTitle), '5G glossary: From spectrum to small cell to MIMO');
        assert.deepStrictEqual((result.ogDescription), "Here's what you need to at least sound like you know what you're talking about when it comes to the next-gen mobile network.");
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogUrl), 'https://www.cnet.com/how-to/5g-glossary-everything-from-spectrum-to-small-cell-to-mimo/');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.ogDate), '2020-06-01T05:00:00-0700');
        assert.deepStrictEqual((result.twitterTitle), '5G glossary: From spectrum to small cell to MIMO');
        assert.deepStrictEqual((result.twitterDescription), "Here's what you need to at least sound like you know what you're talking about when it comes to the next-gen mobile network.");
        assert.deepStrictEqual((result.twitterSite), '@CNET');
        assert.deepStrictEqual((result.twitterCreator), '@RogerWCheng');
        assert.deepStrictEqual((result.articlePublisher), 'https://www.facebook.com/cnet');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterUrl), 'https://www.cnet.com/how-to/5g-glossary-everything-from-spectrum-to-small-cell-to-mimo/');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://cnet3.cbsistatic.com/img/0IjS4wIUDkC77PSDb-eyF0aZNw8=/756x567/2020/01/22/931a3fa2-4e0e-4def-bdc2-448926f8da02/5g-phone-2.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://cnet3.cbsistatic.com/img/0IjS4wIUDkC77PSDb-eyF0aZNw8=/756x567/2020/01/22/931a3fa2-4e0e-4def-bdc2-448926f8da02/5g-phone-2.jpg',
        }]);
        assert.deepStrictEqual((result.ogLogo), 'https://cnet4.cbsistatic.com/fly/bundles/cnetcss/images/core/redball/logo_192.png');
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/cnet');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.fbAppId), '16995676698');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'jsonLD',
            'fbAppId',
            'author',
            'ogDescription',
            'articlePublisher',
            'ogDate',
            'ogImage',
            'ogLogo',
            'ogSiteName',
            'ogTitle',
            'ogLocale',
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
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('crn', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/crn' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'CRN');
        assert.deepStrictEqual((result.ogDescription), 'The acquisition brings NetApp cloud compute optimization technology to go with its storage optimization capabilities.');
        assert.deepStrictEqual((result.author), 'Joseph F. Kovar');
        assert.deepStrictEqual((result.ogUrl), 'https://www.crn.com/news/cloud/netapp-buying-spot-to-tie-public-cloud-compute-storage-optimization');
        assert.deepStrictEqual((result.articlePublishedTime), 'June 03, 2020, 06:46 PM EDT');
        assert.deepStrictEqual((result.ogSiteName), 'CRN');
        assert.deepStrictEqual((result.ogDate), 'June 03, 2020, 06:46 PM EDT');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogTitle), 'NetApp Buying Spot To Tie Public Cloud Compute, Storage Optimization');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://www.crn.com/resources/025e-0f90fd4ccc09-53e1753b72f0-1000/netapp_anthony_lye.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/crn');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'articlePublishedTime',
            'author',
            'favicon',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('computerworld', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/computerworld' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Computerworld');
        assert.deepStrictEqual((result.favicon), 'https://idge.staticworld.net/ctw/favicon.ico');
        assert.deepStrictEqual((result.ogTitle), 'Healthcare Data Protection and Privacy Prognosis—Still Critical but New Treatment is Available');
        assert.deepStrictEqual((result.ogDescription), 'My healthcare data is what I want protected the most (intimate details about my family’s health, where we live, and financial information). Anything and everything a hacker could want! It is safe? As a data security professional and citizen, I know the answer is not good.');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogDate), '2016-04-15T13:52-0700');
        assert.deepStrictEqual((result.dcDateIssued), '2016-04-15T13:52-05:00');
        assert.deepStrictEqual((result.author), 'Robert Shields');
        assert.deepStrictEqual((result.ogSiteName), 'Computerworld');
        assert.deepStrictEqual((result.ogUrl), 'https://www.computerworld.com/article/3057179/healthcare-data-protection-and-privacy-prognosis-still-critical-but-new-treatment-is-available.html');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@computerworld');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterDescription), 'My healthcare data is what I want protected the most (intimate details about my family’s health, where we live, and financial information). Anything and everything a hacker could want! It is safe? As a data security professional and citizen, I know the answer is not good.');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://images.techhive.com/images/article/2016/04/blog-31_apr15_image-1-100656409-orig.jpg',
          width: '1000',
          height: '667',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://images.techhive.com/images/article/2016/04/blog-31_apr15_image-1-100656409-orig.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/computerworld');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.fbAppId), '123026274413041');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'fbAppId',
            'ogDate',
            'author',
            'dcDateIssued',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogLocale',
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
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('darkreading', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/darkreading' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Dark Reading');
        assert.deepStrictEqual((result.favicon), 'https://img.deusm.com/darkreading/favicon.ico');
        assert.deepStrictEqual((result.ogTitle), "DDoS Attack Mitigation: Don't Sacrifice Speed for Security");
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogUrl), 'https://www.darkreading.com/attacks-breaches/ddos-attack-mitigation-dont-sacrifice-speed-for-security/d/d-id/1337917');
        assert.deepStrictEqual((result.ogSiteName), 'Dark Reading');
        assert.deepStrictEqual((result.ogDescription), "Why common strategies for stopping DDoS attacks sometimes cause the same slowdowns they're trying to prevent.");
        assert.deepStrictEqual((result.twitterCard), 'summary');
        assert.deepStrictEqual((result.twitterSite), '@DarkReading');
        assert.deepStrictEqual((result.twitterTitle), "DDoS Attack Mitigation: Don't Sacrifice Speed for Security");
        assert.deepStrictEqual((result.twitterDescription), "Why common strategies for stopping DDoS attacks sometimes cause the same slowdowns they're trying to prevent.");
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://twimgs.com/nojitter/darkreading/dr-logo.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://twimgs.com/nojitter/darkreading/dr-logo.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/darkreading');
        assert.deepStrictEqual((result.charset), 'iso-8859-1');
        assert.deepStrictEqual((result.fbAppId), '640989409269461');
        assert.deepStrictEqual((result.author), 'Dark Reading');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'favicon',
            'fbAppId',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogLocale',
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

  it('discourse', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/discourse' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Coding Horror Discussion');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/images/default-favicon.ico');
        assert.deepStrictEqual((result.ogSiteName), 'Coding Horror Discussion');
        assert.deepStrictEqual((result.twitterCard), 'summary');
        assert.deepStrictEqual((result.ogUrl), 'https://discourse.codinghorror.com/t/the-raspberry-pi-has-revolutionized-emulation/4462/29');
        assert.deepStrictEqual((result.ogTitle), 'The Raspberry Pi Has Revolutionized Emulation');
        assert.deepStrictEqual((result.twitterTitle), 'The Raspberry Pi Has Revolutionized Emulation');
        assert.deepStrictEqual((result.ogDescription), 'Check out Pico-8 for new "fantasy console" goodness.  Works great with Raspberry Pi Zero, 2, 3, etc.');
        assert.deepStrictEqual((result.twitterDescription), 'Check out Pico-8 for new "fantasy console" goodness.  Works great with Raspberry Pi Zero, 2, 3, etc.');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterUrl), 'https://discourse.codinghorror.com/t/the-raspberry-pi-has-revolutionized-emulation/4462/29');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://discourse-cdn.codinghorror.com/user_avatar/discourse.codinghorror.com/adam_sommer/100/74278_1.png',
          type: 'png',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://discourse-cdn.codinghorror.com/user_avatar/discourse.codinghorror.com/adam_sommer/100/74278_1.png',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/discourse');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.feed), 'https://discourse.codinghorror.com/t/the-raspberry-pi-has-revolutionized-emulation/4462.rss');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'feed',
            'ogType',
            'favicon',
            'jsonLD',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogTitle',
            'ogUrl',
            'ogLocale',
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

  it('docs', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/docs' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Google Docs');
        assert.deepStrictEqual((result.favicon), 'https://ssl.gstatic.com/docs/documents/images/kix-favicon6.ico');
        assert.deepStrictEqual((result.ogTitle), 'Bay Area Guide to Mission Series/Banners');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogSiteName), 'Google Docs');
        assert.deepStrictEqual((result.ogUrl), 'https://docs.google.com/document/d/1GnsFxQZWERvB5A2cYnmpmNzgH_zAtUsUMQ-th1em2jQ/edit?usp=sharing&usp=embed_facebook');
        assert.deepStrictEqual((result.ogDescription), 'Guide to Ingress Mission Series/Banners in the Greater SF Bay Area contributors: @katranrocks (Kate Magary), @strandit (Bryant Durrell), @hiryu (Brett Allen), @011101000101001 (Florian Sauer), @FlyingRobot (Timothy Appel), @freddd123 (Austin), @jookwarrior (Andy), @VeIocipractor (TZ), @phthoruth ...');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://lh4.googleusercontent.com/mRveTQA06RV1oCWNnA6CiDyPwMd5Uz0pTdTIzLR3NdTENlixSZCN17Ry2zUiYXHX6ZanMA=w1200-h630-p',
          width: '1200',
          height: '630',
        }]);
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/docs');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('ebay', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/ebay' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'eBay');
        assert.deepStrictEqual((result.ogDescription), 'Add style without losing comfort with this 3-person outdoor sofa. Made out of weather resistant wicker on an aluminum frame, it will endure in any of your outdoor spaces. The synthetic resin wicker provides a durable exterior, while still preserving its classic yet modern appearance. | eBay!');
        assert.deepStrictEqual((result.twitterCard), 'summary');
        assert.deepStrictEqual((result.ogType), 'ebay-objects:item');
        assert.deepStrictEqual((result.twitterDescription), 'Add style without losing comfort with this 3-person outdoor sofa. Made out of weather resistant wicker on an aluminum frame, it will endure in any of your outdoor spaces. The synthetic resin wicker provides a durable exterior, while still preserving its classic yet modern appearance. | eBay!');
        assert.deepStrictEqual((result.twitterSite), '@eBay');
        assert.deepStrictEqual((result.ogDate), 'Aug 24, 2016');
        assert.deepStrictEqual((result.ogSiteName), 'eBay');
        assert.deepStrictEqual((result.ogUrl), 'http://www.ebay.com/itm/Outdoor-Wicker-Patio-Furniture-Sofa-3-Seater-Luxury-Comfort-Brown-Wicker-Couch-/381228738769');
        assert.deepStrictEqual((result.twitterTitle), 'Outdoor Wicker Patio Furniture Sofa 3 Seater Luxury Comfort Brown Wicker Couch');
        assert.deepStrictEqual((result.ogTitle), 'Outdoor Wicker Patio Furniture Sofa 3 Seater Luxury Comfort Brown Wicker Couch  | eBay');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'http://i.ebayimg.com/images/i/381228738769-0-1/s-l1000.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'http://i.ebayimg.com/images/i/381228738769-0-1/s-l1000.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/ebay');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.fbAppId), '102628213125203');
        assert.deepStrictEqual((result.author), 'mtkeane');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'ogDate',
            'fbAppId',
            'favicon',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogLocale',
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

  it('economictimes', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/economictimes' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Economic Times');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/icons/etfavicon.ico');
        assert.deepStrictEqual((result.alAndroidAppName), 'The Economic Times');
        assert.deepStrictEqual((result.alAndroidUrl), 'etandroidapp://articleshow/76152443');
        assert.deepStrictEqual((result.alIosAppName), ' The Economic Times App');
        assert.deepStrictEqual((result.alIosAppStoreId), '474766725');
        assert.deepStrictEqual((result.alIosUrl), 'etapp://articleshow/76152443');
        assert.deepStrictEqual((result.ogTitle), 'Lockdown led to 30% surge in resumes from job seekers: Recruitment firms');
        assert.deepStrictEqual((result.ogSiteName), 'The Economic Times');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogUrl), 'https://economictimes.indiatimes.com/jobs/lockdown-led-to-30-surge-in-resumes-from-job-seekers-recruitment-firms/articleshow/76152443.cms');
        assert.deepStrictEqual((result.ogDescription), 'Placement firm TeamLease Services has received 22,367 resumes in May from hospitality sectors alone, up a staggering 444 per cent from 4,109 in the previous month. Professionals who are proactively looking out have either been handed out pink slips or are facing job threats as their companies take the restructuring route, said executives aware of the matter.');
        assert.deepStrictEqual((result.articlePublishedTime), '2020-06-02T14:05:00.000Z');
        assert.deepStrictEqual((result.articleTag), ['lockdown impact on jobs', 'coronavirus india', 'Jobs', 'lockdown', 'Corona']);
        assert.deepStrictEqual((result.articleModifiedTime), '2020-06-03T12:41:00.000Z');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@EconomicTimes');
        assert.deepStrictEqual((result.twitterTitle), 'Lockdown led to 30% surge in resumes from job seekers: Recruitment firms');
        assert.deepStrictEqual((result.twitterDescription), 'Placement firm TeamLease Services has received 22,367 resumes in May from hospitality sectors alone, up a staggering 444 per cent from 4,109 in the previous month. Professionals who are proactively looking out have either been handed out pink slips or are facing job threats as their companies take the restructuring route, said executives aware of the matter.');
        assert.deepStrictEqual((result.twitterAppNameiPhone), 'The Economic Times App');
        assert.deepStrictEqual((result.twitterAppIdiPhone), '474766725');
        assert.deepStrictEqual((result.twitterAppUrliPhone), 'etapp://articleshow/76152443');
        assert.deepStrictEqual((result.twitterAppNameGooglePlay), 'The Economic Times App');
        assert.deepStrictEqual((result.twitterAppIdGooglePlay), 'com.et.reader.activities');
        assert.deepStrictEqual((result.twitterAppUrlGooglePlay), 'etandroidapp://articleshow/76152443');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterUrl), 'https://economictimes.indiatimes.com/jobs/lockdown-led-to-30-surge-in-resumes-from-job-seekers-recruitment-firms/articleshow/76152443.cms');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://img.etimg.com/thumb/msid-76152431,width-1070,height-580,imgsize-380461,overlay-economictimes/photo.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://img.etimg.com/thumb/msid-76152431,width-1070,height-580,imgsize-380461,overlay-economictimes/photo.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/economictimes');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.fbAppId), '117787264903013');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.author), 'Prachi Verma');
        assert.deepStrictEqual((result.ogDate), '2020-06-02T14:05:00+05:30');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'favicon',
            'fbAppId',
            'jsonLD',
            'ogDate',
            'alAndroidAppName',
            'alAndroidUrl',
            'alIosAppName',
            'alIosAppStoreId',
            'alIosUrl',
            'articleModifiedTime',
            'articlePublishedTime',
            'articleTag',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogLocale',
            'ogTitle',
            'ogType',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'twitterAppIdGooglePlay',
            'twitterAppIdiPhone',
            'twitterAppNameGooglePlay',
            'twitterAppNameiPhone',
            'twitterAppUrlGooglePlay',
            'twitterAppUrliPhone',
            'twitterCard',
            'twitterDescription',
            'twitterImage',
            'twitterSite',
            'twitterTitle',
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('entrepreneur', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/entrepreneur' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Entrepreneur');
        assert.deepStrictEqual((result.favicon), 'https://assets.entrepreneur.com/favicon.ico');
        assert.deepStrictEqual((result.ogSiteName), 'Entrepreneur');
        assert.deepStrictEqual((result.articleAuthor), ['Matthew Humphries']);
        assert.deepStrictEqual((result.author), 'Matthew Humphries');
        assert.deepStrictEqual((result.ogTitle), 'Origami-Inspired Robot Gripper Could Pack Your Groceries');
        assert.deepStrictEqual((result.ogDescription), 'By taking inspiration from origami, this robot gripper can safely pick up and hold delicate objects while at the same time lift more than 100x its own weight.');
        assert.deepStrictEqual((result.ogUrl), 'https://www.entrepreneur.com/article/330171');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.articlePublishedTime), '2019-03-14T14:35:12Z');
        assert.deepStrictEqual((result.articleModifiedTime), '2019-03-14@14:35:13 UTC');
        assert.deepStrictEqual((result.articleTag), ['Technology,Robots']);
        assert.deepStrictEqual((result.ogDate), '2019-03-14T14:35:12Z');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@Entrepreneur');
        assert.deepStrictEqual((result.twitterTitle), 'Origami-Inspired Robot Gripper Could Pack Your Groceries');
        assert.deepStrictEqual((result.twitterDescription), 'By taking inspiration from origami, this robot gripper can safely pick up and hold delicate objects while at the same time lift more than 100x its own weight.');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterUrl), 'https://www.entrepreneur.com/article/330171');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://assets.entrepreneur.com/content/3x2/2000/20190314142224-origami-inspired-robot.jpeg',
          width: '2000',
          height: '1333',
          type: 'jpeg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://assets.entrepreneur.com/content/3x2/2000/20190314142224-origami-inspired-robot.jpeg',
        }]);
        assert.deepStrictEqual((result.articlePublisher), 'https://www.facebook.com/EntMagazine');
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/entrepreneur');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.fbAppId), '279152967822');
        assert.deepStrictEqual((result.iframe), '<iframe src="https://www.youtube.com/embed/byqGFH6AZuk" frameborder="0" scrolling="no" width="800" height="450"></iframe>');
        assert.deepStrictEqual((result.ogVideo), [{
          url: 'https://www.youtube.com/embed/byqGFH6AZuk',
          secureUrl: 'https://www.youtube.com/embed/byqGFH6AZuk',
          width: 800,
          height: 450,
          type: 'text/html',
        }]);
        assert.deepStrictEqual((result.twitterPlayer), [{ url: 'https://www.youtube.com/embed/byqGFH6AZuk', width: 800, height: 450 }]);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'iframe',
            'favicon',
            'fbAppId',
            'articleAuthor',
            'articleModifiedTime',
            'articlePublishedTime',
            'articlePublisher',
            'articleTag',
            'author',
            'ogDate',
            'ogDescription',
            'ogLocale',
            'ogImage',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogUrl',
            'ogVideo',
            'twitterPlayer',
            'requestUrl',
            'success',
            'charset',
            'twitterCard',
            'twitterDescription',
            'twitterImage',
            'twitterSite',
            'twitterTitle',
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('etsy', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/etsy' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Etsy');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/images/favicon.ico');
        assert.deepStrictEqual((result.alAndroidAppName), 'Etsy');
        assert.deepStrictEqual((result.alAndroidPackage), 'com.etsy.android');
        assert.deepStrictEqual((result.alAndroidUrl), 'etsy://listing/230389421?ref=applinks_android');
        assert.deepStrictEqual((result.alIosAppName), 'Etsy');
        assert.deepStrictEqual((result.alIosAppStoreId), '477128284');
        assert.deepStrictEqual((result.alIosUrl), 'etsy://listing/230389421?ref=applinks_ios');
        assert.deepStrictEqual((result.ogSiteName), 'Etsy');
        assert.deepStrictEqual((result.ogLocale), 'en_US');
        assert.deepStrictEqual((result.ogTitle), 'Agents of Shield decal sticker for car, truck, laptop in ANY COLOR die cut vinyl');
        assert.deepStrictEqual((result.ogType), 'etsymarketplace:item');
        assert.deepStrictEqual((result.ogUrl), 'https://www.etsy.com/listing/230389421/agents-of-shield-decal-sticker-for-car?utm_source=OpenGraph&utm_medium=PageTools&utm_campaign=Share');
        assert.deepStrictEqual((result.ogDescription), 'Die cut sticker is cut in the shape of the graphic with no background and all one color.  Available in several colors and a variety of sizes. Please rely on dimensions listed or measure area where you will be applying the decal. Select options from drop down menus. Agents of Shield Hydra logo also available: https://www.etsy.com/your/shops/InfernoDecals/tools/listings/230718253  Sizes listed are in inches. (1 inch = 2.54 centimeters)  Made from quality outdoor vinyl that is water proof, UV resistant and rated to last 6 years outdoors and longer indoors. Self adhesive vinyl is removable and does not damage hard surfaces or vehicle paint. Not reuseable or repositionable. Can be applied to any clean smooth surface such as vehicle body, window, laptop, water bottle, mirror, helmet, guitar etc.  Ships in cardboard mailer or with cardboard inside envelope to protect from damage during shipping. Easy to install, comes with full instructions included. How to install vinyl decals: 1. Clean the area thoroughly with rubbing alcohol or soap and water. Do not use Windex or similar products, it will leave a residue behind that will prevent the sticker from adhering well. 2. Prepare the sticker for application by firmly rubbing a squeegee or credit card across the clear transfer tape. This removes any air bubbles that may have formed and makes the sticker cling to the transfer tape. 3. Peel the white paper backing off the sticker. If the sticker clings to the backing, slowly replace the paper backing and repeat Step 2. 4. Slowly lower the sticker onto the surface and rub it in place firmly with a squeegee or credit card. Wait 10 minutes or more. For best results, wait 24 hours before moving to the next step. 5. Slowly peel the clear transfer tape off at an angle. Be careful not to pull the sticker off the surface. If sticker pulls away from the surface repeat Step 4.  *Use a pin to poke any air bubbles in the center and push the air out through the hole. *For best results do not apply a sticker in extreme hot or cold temperatures.');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterTitle), 'Agents of Shield decal sticker for car, truck, laptop in ANY COLOR die cut vinyl');
        assert.deepStrictEqual((result.twitterDescription), 'Die cut sticker is cut in the shape of the graphic with no background and all one color.  Available in several colors and a variety of sizes. Please rely on dimensions listed or measure area where you will be applying the decal. Select options from drop down menus. Agents of Shield Hydra logo also available: https://www.etsy.com/your/shops/InfernoDecals/tools/listings/230718253  Sizes listed are in inches. (1 inch = 2.54 centimeters)  Made from quality outdoor vinyl that is water proof, UV resistant and rated to last 6 years outdoors and longer indoors. Self adhesive vinyl is removable and does not damage hard surfaces or vehicle paint. Not reuseable or repositionable. Can be applied to any clean smooth surface such as vehicle body, window, laptop, water bottle, mirror, helmet, guitar etc.  Ships in cardboard mailer or with cardboard inside envelope to protect from damage during shipping. Easy to install, comes with full instructions included. How to install vinyl decals: 1. Clean the area thoroughly with rubbing alcohol or soap and water. Do not use Windex or similar products, it will leave a residue behind that will prevent the sticker from adhering well. 2. Prepare the sticker for application by firmly rubbing a squeegee or credit card across the clear transfer tape. This removes any air bubbles that may have formed and makes the sticker cling to the transfer tape. 3. Peel the white paper backing off the sticker. If the sticker clings to the backing, slowly replace the paper backing and repeat Step 2. 4. Slowly lower the sticker onto the surface and rub it in place firmly with a squeegee or credit card. Wait 10 minutes or more. For best results, wait 24 hours before moving to the next step. 5. Slowly peel the clear transfer tape off at an angle. Be careful not to pull the sticker off the surface. If sticker pulls away from the surface repeat Step 4.  *Use a pin to poke any air bubbles in the center and push the air out through the hole. *For best results do not apply a sticker in extreme hot or cold temperatures.');
        assert.deepStrictEqual((result.twitterAppNameiPhone), 'Etsy');
        assert.deepStrictEqual((result.twitterAppUrliPhone), 'etsy://listing/230389421?ref=TwitterProductCard');
        assert.deepStrictEqual((result.twitterAppIdiPhone), '477128284');
        assert.deepStrictEqual((result.twitterAppNameiPad), 'Etsy');
        assert.deepStrictEqual((result.twitterAppUrliPad), 'etsy://listing/230389421?ref=TwitterProductCard');
        assert.deepStrictEqual((result.twitterAppIdiPad), '477128284');
        assert.deepStrictEqual((result.twitterAppNameGooglePlay), 'Etsy');
        assert.deepStrictEqual((result.twitterAppUrlGooglePlay), 'etsy://listing/230389421?ref=TwitterProductCard');
        assert.deepStrictEqual((result.twitterAppIdGooglePlay), 'com.etsy.android');
        assert.deepStrictEqual((result.twitterSite), '@Etsy');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://img0.etsystatic.com/058/0/10499963/il_570xN.759424778_ojd8.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://img0.etsystatic.com/058/0/10499963/il_570xN.759424778_ojd8.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/etsy');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.fbAppId), '89186614300');
        assert.deepStrictEqual((result.feed), 'https://www.etsy.com/shop/InfernoDecals/rss/');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'feed',
            'favicon',
            'fbAppId',
            'alAndroidAppName',
            'alAndroidPackage',
            'alAndroidUrl',
            'alIosAppName',
            'alIosAppStoreId',
            'alIosUrl',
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
            'twitterAppIdiPad',
            'twitterAppIdiPhone',
            'twitterAppNameGooglePlay',
            'twitterAppNameiPad',
            'twitterAppNameiPhone',
            'twitterAppUrlGooglePlay',
            'twitterAppUrliPad',
            'twitterAppUrliPhone',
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

  it('facebook', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/facebook' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Facebook');
        assert.deepStrictEqual((result.favicon), 'https://static.xx.fbcdn.net/rsrc.php/yb/r/hLRJ1GG_y0J.ico');
        assert.deepStrictEqual((result.ogSiteName), 'Facebook');
        assert.deepStrictEqual((result.ogUrl), 'https://www.facebook.com/');
        assert.deepStrictEqual((result.ogLocale), 'en_US');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://www.facebook.com/images/fb_icon_325x325.png',
          type: 'png',
        }]);
        assert.deepStrictEqual((result.ogTitle), 'Facebook - log in or sign up');
        assert.deepStrictEqual((result.ogDescription), 'Log into Facebook to start sharing and connecting with your friends, family, and people you know.');
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/facebook');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'ogType',
            'favicon',
            'jsonLD',
            'ogDescription',
            'ogImage',
            'ogLocale',
            'ogSiteName',
            'ogTitle',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('fastcompany', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/fastcompany' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Fast Company');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico?v=5');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogTitle), 'The internet’s favorite psychiatrist has a game plan for your mental health');
        assert.deepStrictEqual((result.ogUrl), 'https://www.fastcompany.com/90514725/the-internets-favorite-psychiatrist-has-a-game-plan-for-your-mental-health');
        assert.deepStrictEqual((result.ogLocale), 'en_US');
        assert.deepStrictEqual((result.ogDescription), 'Renowned psychiatrist Dr. Jessica Clemons, MD gained popularity for helping to normalize the conversation around mental health, particularly in the black community.\n');
        assert.deepStrictEqual((result.ogSiteName), 'Fast Company');
        assert.deepStrictEqual((result.ogDate), '2020-06-11T10:00:03Z');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterTitle), 'The internet’s favorite psychiatrist has a game plan for your mental health');
        assert.deepStrictEqual((result.twitterDescription), 'Renowned psychiatrist Dr. Jessica Clemons, MD gained popularity for helping to normalize the conversation around mental health, particularly in the black community.\n');
        assert.deepStrictEqual((result.twitterSite), '@fastcompany');
        assert.deepStrictEqual((result.articlePublishedTime), '2020-06-11T06:00:03');
        assert.deepStrictEqual((result.articleModifiedTime), '2020-06-11T09:47:11');
        assert.deepStrictEqual((result.author), 'KC Ifeanyi');
        assert.deepStrictEqual((result.articleTag), ['Creativity', 'audio', 'Creativity', 'audio']);
        assert.deepStrictEqual((result.twitterUrl), 'https://www.fastcompany.com/90514725/the-internets-favorite-psychiatrist-has-a-game-plan-for-your-mental-health');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://images.fastcompany.net/image/upload/w_1280,f_auto,q_auto,fl_lossy/wp-cms/uploads/2020/06/p-2-dr-jess-clemons-creative-conversation.jpg',
          width: '1280',
          height: '720',
          type: 'jpg',
        }, {
          height: '720',
          type: 'jpg',
          url: 'https://images.fastcompany.net/image/upload/w_1280,f_auto,q_auto,fl_lossy/wp-cms/uploads/2020/06/p-2-dr-jess-clemons-creative-conversation.jpg',
          width: '1280',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://images.fastcompany.net/image/upload/w_1280,f_auto,q_auto,fl_lossy/wp-cms/uploads/2020/06/p-2-dr-jess-clemons-creative-conversation.jpg',
        }, {
          url: 'https://images.fastcompany.net/image/upload/w_1280,f_auto,q_auto,fl_lossy/wp-cms/uploads/2020/06/p-2-dr-jess-clemons-creative-conversation.jpg',
        }]);
        assert.deepStrictEqual((result.articlePublisher), 'https://www.facebook.com/FastCompany');
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/fastcompany');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.fbAppId), '178479832213933');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'fbAppId',
            'jsonLD',
            'articleModifiedTime',
            'articlePublishedTime',
            'articlePublisher',
            'articleTag',
            'author',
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
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('forbes', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/forbes' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Forbes');
        assert.deepStrictEqual((result.favicon), 'https://i.forbesimg.com/48X48-F.png');
        assert.deepStrictEqual((result.author), 'Adam Hurly');
        assert.deepStrictEqual((result.articleSection), 'Shopping');
        assert.deepStrictEqual((result.articleAuthor), ['Adam Hurly']);
        assert.deepStrictEqual((result.articlePublisher), 'https://www.facebook.com/forbes');
        assert.deepStrictEqual((result.ogTitle), 'The Best Men’s Colognes For Gifting');
        assert.deepStrictEqual((result.ogSiteName), 'Forbes');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogUrl), 'https://www.forbes.com/sites/forbes-personal-shopper/2020/06/10/best-mens-colognes-and-fragrances/');
        assert.deepStrictEqual((result.ogDescription), "The best scents for gifting — even if it's a gift to yourself — are universally appealing but also unique. ");
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@forbes');
        assert.deepStrictEqual((result.ogDate), '2020-06-10');
        assert.deepStrictEqual((result.twitterTitle), 'The Best Men’s Colognes For Gifting');
        assert.deepStrictEqual((result.twitterDescription), "The best scents for gifting — even if it's a gift to yourself — are universally appealing but also unique. ");
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://thumbor.forbes.com/thumbor/fit-in/1200x0/filters%3Aformat%28jpg%29/https%3A%2F%2Fspecials-images.forbesimg.com%2Fimageserve%2F5ee10f96298ad300068f3c9a%2F0x0.jpg%3FcropX1%3D0%26cropX2%3D1080%26cropY1%3D326%26cropY2%3D933',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://thumbor.forbes.com/thumbor/fit-in/1200x0/filters%3Aformat%28jpg%29/https%3A%2F%2Fspecials-images.forbesimg.com%2Fimageserve%2F5ee10f96298ad300068f3c9a%2F0x0.jpg%3FcropX1%3D0%26cropX2%3D1080%26cropY1%3D326%26cropY2%3D933',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/forbes');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.fbAppId), '123694841080850');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.feed), 'https://www.forbes.com/sites/adamhurly/feed/');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'feed',
            'favicon',
            'fbAppId',
            'jsonLD',
            'ogDate',
            'articleAuthor',
            'articleSection',
            'articlePublisher',
            'author',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogLocale',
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

  it('fortune', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/fortune' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Fortune');
        assert.deepStrictEqual((result.favicon), 'https://content.fortune.com/wp-content/uploads/2020/02/favicon_144.ico');
        assert.deepStrictEqual((result.ogUrl), 'https://fortune.com/2020/06/10/coronavirus-deaths-us-covid-19-killed-more-americans-korean-war-vietnam-iraq-persian-gulf-combined-how-many-died/');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogTitle), 'The coronavirus has now killed more Americans than every war since the start of the Korean War—combined');
        assert.deepStrictEqual((result.ogDescription), 'COVID-19 has claimed 112,311 U.S. lives. That’s higher than the 104,404 troops who died in every war since the start of the Korean War in 1950.');
        assert.deepStrictEqual((result.ogSiteName), 'Fortune');
        assert.deepStrictEqual((result.ogDate), '2020-06-10T19:30:00-04:00');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterTitle), 'The coronavirus has now killed more Americans than every war since the start of the Korean War—combined');
        assert.deepStrictEqual((result.twitterDescription), 'COVID-19 has claimed 112,311 U.S. lives. That’s higher than the 104,404 troops who died in every war since the start of the Korean War in 1950.');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterUrl), 'https://fortune.com/2020/06/10/coronavirus-deaths-us-covid-19-killed-more-americans-korean-war-vietnam-iraq-persian-gulf-combined-how-many-died/');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://content.fortune.com/wp-content/uploads/2020/06/nolvi-u-s-deaths-from-wars-and-major-pandemics-4.png?resize=1200,600',
          type: 'png',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://content.fortune.com/wp-content/uploads/2020/06/nolvi-u-s-deaths-from-wars-and-major-pandemics-4.png?resize=1200,600',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/fortune');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.author), 'Lance Lambert');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'favicon',
            'jsonLD',
            'ogDate',
            'ogDescription',
            'ogImage',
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

  it('foursquare', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/foursquare' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Foursquare');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
        assert.deepStrictEqual((result.alAndroidAppName), 'Foursquare');
        assert.deepStrictEqual((result.alAndroidPackage), 'com.joelapenna.foursquared');
        assert.deepStrictEqual((result.alAndroidUrl), 'foursquare://venues/4ed4896c775b45f6ed7b0182');
        assert.deepStrictEqual((result.alIpadAppName), 'Foursquare');
        assert.deepStrictEqual((result.alIpadAppStoreId), '306934924');
        assert.deepStrictEqual((result.alIpadUrl), 'foursquare://venues/4ed4896c775b45f6ed7b0182');
        assert.deepStrictEqual((result.alIphoneAppName), 'Foursquare');
        assert.deepStrictEqual((result.alIphoneAppStoreId), '306934924');
        assert.deepStrictEqual((result.alIphoneUrl), 'foursquare://venues/4ed4896c775b45f6ed7b0182');
        assert.deepStrictEqual((result.alWebShouldFallback), 'false');
        assert.deepStrictEqual((result.alWindowsPhoneAppId), '26cf3302-469f-e011-986b-78e7d1fa76f8');
        assert.deepStrictEqual((result.alWindowsPhoneAppName), 'Foursquare');
        assert.deepStrictEqual((result.alWindowsPhoneUrl), 'foursquare://venues/4ed4896c775b45f6ed7b0182');
        assert.deepStrictEqual((result.ogTitle), 'The Baxter Inn');
        assert.deepStrictEqual((result.ogDescription), 'Whisky Bar in Sydney, NSW');
        assert.deepStrictEqual((result.ogUrl), 'https://foursquare.com/v/the-baxter-inn/4ed4896c775b45f6ed7b0182');
        assert.deepStrictEqual((result.ogType), 'playfoursquare:venue');
        assert.deepStrictEqual((result.ogSiteName), 'Foursquare');
        assert.deepStrictEqual((result.twitterSite), '@foursquare');
        assert.deepStrictEqual((result.twitterCreator), '@foursquare');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterDescription), 'Whisky Bar in Sydney, NSW');
        assert.deepStrictEqual((result.twitterTitle), 'The Baxter Inn');
        assert.deepStrictEqual((result.twitterAppNameiPhone), 'Foursquare');
        assert.deepStrictEqual((result.twitterAppIdiPhone), '306934924');
        assert.deepStrictEqual((result.twitterAppUrliPhone), 'foursquare://venues/4ed4896c775b45f6ed7b0182');
        assert.deepStrictEqual((result.twitterAppNameiPad), 'Foursquare');
        assert.deepStrictEqual((result.twitterAppIdiPad), '306934924');
        assert.deepStrictEqual((result.twitterAppUrliPad), 'foursquare://venues/4ed4896c775b45f6ed7b0182');
        assert.deepStrictEqual((result.twitterAppNameGooglePlay), 'Foursquare');
        assert.deepStrictEqual((result.twitterAppIdGooglePlay), 'com.joelapenna.foursquared');
        assert.deepStrictEqual((result.twitterAppUrlGooglePlay), 'foursquare://venues/4ed4896c775b45f6ed7b0182');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://irs2.4sqi.net/img/general/600x600/13692844_gLU3tu6y4S6bcPDyiS1y9GU9ZkghXDaMJE9xFnPuVmo.jpg',
          type: 'jpg',
        }, {
          type: 'jpg',
          url: 'https://irs3.4sqi.net/img/general/600x600/ndClpMwl_-05I1_AQ5zcogSS4f7ZTRuOgU93S3UoMpA.jpg',
        },
        {
          type: 'jpg',
          url: 'https://irs0.4sqi.net/img/general/600x600/32255700_HW4bsR2VOBsF_FPW2zXjRB8gc09xOYzVKKHpHSlhcpk.jpg',
        },
        {
          type: 'jpg',
          url: 'https://irs3.4sqi.net/img/general/600x600/zkX2UTm0dXiVcb5nUQ18vmdl-P2XVO5Pg25ITmrr4Ls.jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://irs2.4sqi.net/img/general/600x600/13692844_gLU3tu6y4S6bcPDyiS1y9GU9ZkghXDaMJE9xFnPuVmo.jpg',
        }]);
        assert.deepStrictEqual((result.twitterUrl), 'https://foursquare.com/v/the-baxter-inn/4ed4896c775b45f6ed7b0182');
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/foursquare');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.fbAppId), '86734274142');
        assert.deepStrictEqual((result.author), 'Been here 5+ times');
        assert.deepStrictEqual((result.ogDate), 'September 23');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'favicon',
            'fbAppId',
            'alAndroidAppName',
            'alAndroidPackage',
            'alAndroidUrl',
            'alIpadAppName',
            'alIpadAppStoreId',
            'alIpadUrl',
            'alIphoneAppName',
            'alIphoneAppStoreId',
            'alIphoneUrl',
            'alWebShouldFallback',
            'alWindowsPhoneAppId',
            'alWindowsPhoneAppName',
            'alWindowsPhoneUrl',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'twitterAppIdGooglePlay',
            'twitterAppIdiPad',
            'twitterAppIdiPhone',
            'twitterAppNameGooglePlay',
            'twitterAppNameiPad',
            'twitterAppNameiPhone',
            'twitterAppUrlGooglePlay',
            'twitterAppUrliPad',
            'twitterAppUrliPhone',
            'twitterCard',
            'twitterCreator',
            'twitterDescription',
            'twitterImage',
            'twitterSite',
            'twitterTitle',
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('geektime', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/geektime' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'GeekTime');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.png');
        assert.deepStrictEqual((result.ogSiteName), 'GeekTime');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogTitle), 'Duckface can saves lives: Binah.ai raises $13.5M to monitor health condition through selfies');
        assert.deepStrictEqual((result.ogDescription), 'Israeli startup Binah.ai technology tracks vital-sign measurements from selfies. As the pandemic calls for more remote everything, the company’s tech is already being used in a Canadian hospital');
        assert.deepStrictEqual((result.ogUrl), 'https://www.geektime.com/duckface-can-saves-lives-binah-ai-raises-13-5m-to-monitor-health-condition-through-selfies/');
        assert.deepStrictEqual((result.articlePublishedTime), '2020-06-11T15:58:33.000Z');
        assert.deepStrictEqual((result.articleModifiedTime), '2020-06-11T15:58:33.000Z');
        assert.deepStrictEqual((result.articleTag), ['investments', 'startups']);
        assert.deepStrictEqual((result.ogDate), '2020-06-11T15:58:33.000Z');
        assert.deepStrictEqual((result.articlePublisher), 'https://www.facebook.com/geektimecoil');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterTitle), 'Duckface can saves lives: Binah.ai raises $13.5M to monitor health condition through selfies');
        assert.deepStrictEqual((result.twitterDescription), 'Israeli startup Binah.ai technology tracks vital-sign measurements from selfies. As the pandemic calls for more remote everything, the company’s tech is already being used in a Canadian hospital');
        assert.deepStrictEqual((result.twitterSite), '@geektimecoil');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://www.geektime.com/content/images/2020/06/binah-1578304795.png',
          width: '940',
          height: '626',
          type: 'png',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://www.geektime.com/content/images/2020/06/binah-1578304795.png',
        }]);
        assert.deepStrictEqual((result.twitterUrl), 'https://www.geektime.com/duckface-can-saves-lives-binah-ai-raises-13-5m-to-monitor-health-condition-through-selfies/');
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/geektime');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.author), 'Hila Haimovich');
        assert.deepStrictEqual((result.feed), 'https://www.geektime.com/rss/');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'feed',
            'favicon',
            'jsonLD',
            'ogDate',
            'articleModifiedTime',
            'articlePublishedTime',
            'articlePublisher',
            'articleTag',
            'ogDescription',
            'ogImage',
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
            'twitterSite',
            'twitterTitle',
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('inc', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/inc' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Inc.');
        assert.deepStrictEqual((result.favicon), 'https://www.inc.com/favicon.ico');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogSiteName), 'Inc.com');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@Inc');
        assert.deepStrictEqual((result.ogTitle), 'Reopening? Learn How to Help Your Employees Feel  Safe Psychologically');
        assert.deepStrictEqual((result.ogDescription), "You can provide all the PPE you want, but it's also crucial that your employees are emotionally secure in their workplace.");
        assert.deepStrictEqual((result.ogUrl), 'https://www.inc.com/brit-morse/reopening-workplace-help-employees-feel-safe-psychologically.html');
        assert.deepStrictEqual((result.twitterCreator), 'britnmorse');
        assert.deepStrictEqual((result.twitterTitle), 'Reopening? Learn How to Help Your Employees Feel  Safe Psychologically');
        assert.deepStrictEqual((result.twitterDescription), "You can provide all the PPE you want, but it's also crucial that your employees are emotionally secure in their workplace.");
        assert.deepStrictEqual((result.twitterUrl), 'https://www.inc.com/brit-morse/reopening-workplace-help-employees-feel-safe-psychologically.html');
        assert.deepStrictEqual((result.articlePublishedTime), '2020-06-11 05:00:00');
        assert.deepStrictEqual((result.articleSection), 'Safeguards');
        assert.deepStrictEqual((result.articleAuthor), ['Brit Morse']);
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://www.incimages.com/uploaded_files/image/1024x576/GettyImages-1223427650_430893.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://www.incimages.com/uploaded_files/image/1024x576/GettyImages-1223427650_430893.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/inc');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.fbAppId), '139291179414843');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.author), 'Brit Morse');
        assert.deepStrictEqual((result.ogDate), '2020-06-11 05:00:00');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'favicon',
            'fbAppId',
            'jsonLD',
            'articleAuthor',
            'articlePublishedTime',
            'articleSection',
            'ogDate',
            'ogDescription',
            'ogImage',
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
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('insta', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/insta' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Instagram');
        assert.deepStrictEqual((result.favicon), 'https://instagramstatic-a.akamaihd.net/h1/images/ico/favicon.ico/dfa85bb1fd63.ico');
        assert.deepStrictEqual((result.alAndroidAppName), 'Instagram');
        assert.deepStrictEqual((result.alAndroidPackage), 'com.instagram.android');
        assert.deepStrictEqual((result.alAndroidUrl), 'https://www.instagram.com/p/BG0m4IDGaqk/');
        assert.deepStrictEqual((result.alIosAppName), 'Instagram');
        assert.deepStrictEqual((result.alIosAppStoreId), '389801252');
        assert.deepStrictEqual((result.alIosUrl), 'instagram://media?id=1275815577152760484');
        assert.deepStrictEqual((result.ogSiteName), 'Instagram');
        assert.deepStrictEqual((result.ogTitle), 'Instagram photo by Minaal • Jun 19, 2016 at 4:04am UTC');
        assert.deepStrictEqual((result.ogDescription), 'See this Instagram photo by @minaalofficial • 105 likes');
        assert.deepStrictEqual((result.ogUrl), 'https://www.instagram.com/p/BG0m4IDGaqk/');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogType), 'instapp:photo');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://scontent-lax3-1.cdninstagram.com/t51.2885-15/e35/13355676_1724260121146276_372407195_n.jpg?ig_cache_key=MTI3NTgxNTU3NzE1Mjc2MDQ4NA%3D%3D.2',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/insta');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.fbAppId), '124024574287414');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'fbAppId',
            'alAndroidAppName',
            'alAndroidPackage',
            'alAndroidUrl',
            'alIosAppName',
            'alIosAppStoreId',
            'alIosUrl',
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
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('itunes', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/itunes' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'App Store');
        assert.deepStrictEqual((result.ogTitle), 'Pokémon GO on the App Store');
        assert.ok(typeof ((result.ogDescription)) === 'string' && Object.keys((result.ogDescription)).length > 0);
        assert.deepStrictEqual((result.ogSiteName), 'App Store');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogDate), '2016-07-07 00:39:49 Etc/GMT');
        assert.deepStrictEqual((result.twitterTitle), 'Pokémon GO on the App Store');
        assert.ok(typeof ((result.twitterDescription)) === 'string' && Object.keys((result.twitterDescription)).length > 0);
        assert.deepStrictEqual((result.twitterSite), '@AppStore');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.ogUrl), 'https://itunes.apple.com/us/app/pokemon-go/id1094591345?mt=8');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'http://is5.mzstatic.com/image/thumb/Purple71/v4/97/0a/71/970a71f1-9c94-cc61-c960-304191a8dc42/source/1200x630bf.jpg',
          secureUrl: 'https://is5-ssl.mzstatic.com/image/thumb/Purple71/v4/97/0a/71/970a71f1-9c94-cc61-c960-304191a8dc42/source/1200x630bf.jpg',
          width: '1200',
          height: '630',
          type: 'image/jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'http://is5.mzstatic.com/image/thumb/Purple71/v4/97/0a/71/970a71f1-9c94-cc61-c960-304191a8dc42/source/1200x630bf.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/itunes');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.fbAppId), '116556461780510');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.author), 'by jabradford');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'ogType',
            'author',
            'favicon',
            'fbAppId',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogLocale',
            'ogSiteName',
            'ogTitle',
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

  it('jewishbusinessnews', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/jewishbusinessnews' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Jewish Business News');
        assert.deepStrictEqual((result.favicon), 'https://2xkcvt35vyxycuy7x23e0em1a5g-wpengine.netdna-ssl.com/favicon-196x196.png');
        assert.deepStrictEqual((result.ogLocale), 'en_US');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.articlePublisher), 'https://www.facebook.com/jbusinessnews/?ref=bookmarks');
        assert.deepStrictEqual((result.ogTitle), 'Israeli Student At The Technion Develops Self-Healing Artificial Electronic Skin - Jewish Business News');
        assert.deepStrictEqual((result.ogDescription), 'Technion doctoral Muhammad Khatib, inspired biological healing process of the human skin, decided to adapt his elastomer into an autonomous self-healing system.');
        assert.deepStrictEqual((result.ogUrl), 'https://jewishbusinessnews.com/2020/06/11/israeli-student-at-the-technion-develops-self-healing-artificial-electronic-skin/');
        assert.deepStrictEqual((result.ogSiteName), 'Jewish Business News');
        assert.deepStrictEqual((result.articleTag), ['Technion – Israel Institute of Technology']);
        assert.deepStrictEqual((result.articleSection), 'Headline');
        assert.deepStrictEqual((result.ogDate), '2020-06-11T12:51:41+03:00');
        assert.deepStrictEqual((result.articlePublishedTime), '2020-06-11T12:51:41+03:00');
        assert.deepStrictEqual((result.articleModifiedTime), '2020-06-11T17:29:48+03:00');
        assert.deepStrictEqual((result.twitterCard), 'summary');
        assert.deepStrictEqual((result.twitterDescription), 'Technion doctoral Muhammad Khatib, inspired biological healing process of the human skin, decided to adapt his elastomer into an autonomous self-healing system.');
        assert.deepStrictEqual((result.twitterTitle), 'Israeli Student At The Technion Develops Self-Healing Artificial Electronic Skin - Jewish Business News');
        assert.deepStrictEqual((result.twitterSite), '@JewishBusinessNews');
        assert.deepStrictEqual((result.twitterCreator), '@JewishBusinessNews');
        assert.deepStrictEqual((result.twitterUrl), 'https://jewishbusinessnews.com/2020/06/11/israeli-student-at-the-technion-develops-self-healing-artificial-electronic-skin/');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://jewishbusinessnews.com/wp-content/uploads/2020/06/Technion-skin-like-material-the-heal-itself-e1591896385138.jpg',
          secureUrl: 'https://jewishbusinessnews.com/wp-content/uploads/2020/06/Technion-skin-like-material-the-heal-itself-e1591896385138.jpg',
          width: '640',
          height: '628',
          type: 'jpg',
        }, {
          type: 'jpg',
          url: 'https://jewishbusinessnews.com/wp-content/uploads/2020/06/Technion-skin-like-material-the-heal-itself-e1591896385138.jpg',
          secureUrl: 'https://jewishbusinessnews.com/wp-content/uploads/2020/06/Technion-skin-like-material-the-heal-itself-e1591896385138.jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://jewishbusinessnews.com/wp-content/uploads/2020/06/Technion-skin-like-material-the-heal-itself-e1591896385138.jpg',
        }, {
          url: 'https://jewishbusinessnews.com/wp-content/uploads/2020/06/Technion-skin-like-material-the-heal-itself-e1591896385138.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/jewishbusinessnews');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.author), 'Jewish Business News');
        assert.deepStrictEqual((result.feed), 'https://jewishbusinessnews.com/feed/');
        assert.deepStrictEqual((result.iframe), '<iframe src="https://www.youtube.com/embed/v_x9k4oY5Rk" frameborder="0" scrolling="no" width="560" height="315"></iframe>');
        assert.deepStrictEqual((result.ogVideo), [{
          url: 'https://www.youtube.com/embed/v_x9k4oY5Rk',
          secureUrl: 'https://www.youtube.com/embed/v_x9k4oY5Rk',
          width: 560,
          height: 315,
          type: 'text/html',
        }, {
          url: 'https://www.youtube.com/embed/dI0xP66cS58',
          secureUrl: 'https://www.youtube.com/embed/dI0xP66cS58',
          width: 560,
          height: 315,
          type: 'text/html',
        }]);
        assert.deepStrictEqual((result.twitterPlayer), [
          { url: 'https://www.youtube.com/embed/v_x9k4oY5Rk', width: 560, height: 315 },
          { url: 'https://www.youtube.com/embed/dI0xP66cS58', width: 560, height: 315 },
        ]);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'feed',
            'iframe',
            'favicon',
            'jsonLD',
            'articleModifiedTime',
            'articlePublishedTime',
            'articlePublisher',
            'articleSection',
            'articleTag',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogLocale',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogUrl',
            'ogVideo',
            'twitterPlayer',
            'requestUrl',
            'success',
            'charset',
            'twitterCard',
            'twitterCreator',
            'twitterDescription',
            'twitterImage',
            'twitterSite',
            'twitterTitle',
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('kickstarter', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/kickstarter' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Kickstarter');
        assert.deepStrictEqual((result.ogTitle), 'LVL – The First Wearable Hydration Monitor');
        assert.deepStrictEqual((result.ogType), 'kickstarter:project');
        assert.deepStrictEqual((result.ogUrl), 'https://www.kickstarter.com/projects/lactate-threshold/lvl-the-first-wearable-hydration-monitor');
        assert.deepStrictEqual((result.ogSiteName), 'Kickstarter');
        assert.deepStrictEqual((result.ogDescription), 'LVL is a wearable hydration monitor that gives you the complete picture of your health by also tracking activity, sleep, mood and HR.');
        assert.deepStrictEqual((result.ogLocale), 'en_US');
        assert.deepStrictEqual((result.ogLocaleAlternate), [ 'en_US', 'de_DE', 'es_ES', 'fr_FR' ]);
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.ogDate), '2016-10-26T23:00:00-04:00');
        assert.deepStrictEqual((result.twitterSite), '@kickstarter');
        assert.deepStrictEqual((result.twitterSiteId), '16186995');
        assert.deepStrictEqual((result.twitterTitle), 'LVL – The First Wearable Hydration Monitor');
        assert.deepStrictEqual((result.twitterDescription), 'LVL is a wearable hydration monitor that gives you the complete picture of your health by also tracking activity, sleep, mood and HR.');
        assert.deepStrictEqual((result.twitterAppIdiPhone), '596961532');
        assert.deepStrictEqual((result.twitterAppNameiPhone), 'Kickstarter');
        assert.deepStrictEqual((result.twitterUrl), 'https://www.kickstarter.com/projects/lactate-threshold/lvl-the-first-wearable-hydration-monitor');
        assert.deepStrictEqual((result.twitterAppUrliPhone), 'ksr://www.kickstarter.com/projects/1655571865/361230638?app_banner=1&ref=category_featured');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://ksr-ugc.imgix.net/assets/013/622/325/ba3e0c3ba83ec7a7f6621d52f78773b9_original.jpg?w=1536&h=864&fit=fill&bg=000000&v=1473713981&auto=format&q=92&s=06bc55ef9203f6b52b87f7bf978ae915',
          width: '1536',
          height: '1152',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://ksr-ugc.imgix.net/assets/013/622/325/ba3e0c3ba83ec7a7f6621d52f78773b9_original.jpg?w=640&h=360&fit=fill&bg=000000&v=1473713981&auto=format&q=92&s=468b71562ed1d30cbf4aa9f9a1d7be1a',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/kickstarter');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.fbAppId), '69103156693');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
        assert.deepStrictEqual((result.ogVideo), [{
          url: 'https://ksr-video.imgix.net/projects/2622137/video-704567-h264_high.mp4',
          secureUrl: 'https://ksr-video.imgix.net/projects/2622137/video-704567-h264_high.mp4',
          type: 'video/mp4; codecs="avc1.64001E, mp4a.40.2"',
        }, {
          url: 'https://ksr-video.imgix.net/projects/2622137/video-704567-h264_base.mp4',
          secureUrl: 'https://ksr-video.imgix.net/projects/2622137/video-704567-h264_base.mp4',
          type: 'video/mp4; codecs="avc1.42E01E, mp4a.40.2"',
        }, {
          url: 'https://ksr-video.imgix.net/projects/2622137/video-704567-webm.webm',
          secureUrl: 'https://ksr-video.imgix.net/projects/2622137/video-704567-webm.webm',
          type: 'video/webm',
        }, {
          url: 'https://ksr-video.imgix.net/assets/013/713/531/09c13f6a55f67de92422208649aeebbc_h264_high.mp4',
          secureUrl: 'https://ksr-video.imgix.net/assets/013/713/531/09c13f6a55f67de92422208649aeebbc_h264_high.mp4',
          type: 'video/mp4; codecs="avc1.64001E, mp4a.40.2"',
        }, {
          url: 'https://ksr-video.imgix.net/assets/013/713/531/09c13f6a55f67de92422208649aeebbc_h264_base.mp4',
          secureUrl: 'https://ksr-video.imgix.net/assets/013/713/531/09c13f6a55f67de92422208649aeebbc_h264_base.mp4',
          type: 'video/mp4; codecs="avc1.42E01E, mp4a.40.2"',
        }, {
          url: 'https://ksr-video.imgix.net/assets/013/713/531/09c13f6a55f67de92422208649aeebbc_webm.webm',
          secureUrl: 'https://ksr-video.imgix.net/assets/013/713/531/09c13f6a55f67de92422208649aeebbc_webm.webm',
          type: 'video/webm',
        }, {
          url: 'https://ksr-video.imgix.net/assets/013/712/358/0af389931bad1794c9959517e8e76a89_h264_high.mp4',
          secureUrl: 'https://ksr-video.imgix.net/assets/013/712/358/0af389931bad1794c9959517e8e76a89_h264_high.mp4',
          type: 'video/mp4; codecs="avc1.64001E, mp4a.40.2"',
        }, {
          url: 'https://ksr-video.imgix.net/assets/013/712/358/0af389931bad1794c9959517e8e76a89_h264_base.mp4',
          secureUrl: 'https://ksr-video.imgix.net/assets/013/712/358/0af389931bad1794c9959517e8e76a89_h264_base.mp4',
          type: 'video/mp4; codecs="avc1.42E01E, mp4a.40.2"',
        }, {
          url: 'https://ksr-video.imgix.net/assets/013/712/358/0af389931bad1794c9959517e8e76a89_webm.webm',
          secureUrl: 'https://ksr-video.imgix.net/assets/013/712/358/0af389931bad1794c9959517e8e76a89_webm.webm',
          type: 'video/webm',
        }, {
          url: 'https://ksr-video.imgix.net/assets/013/712/363/f246dfd588ea44051965df6cc26b9eb8_h264_high.mp4',
          secureUrl: 'https://ksr-video.imgix.net/assets/013/712/363/f246dfd588ea44051965df6cc26b9eb8_h264_high.mp4',
          type: 'video/mp4; codecs="avc1.64001E, mp4a.40.2"',
        }]);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'ogDate',
            'fbAppId',
            'favicon',
            'ogDescription',
            'ogImage',
            'ogLocale',
            'ogLocaleAlternate',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogUrl',
            'ogVideo',
            'requestUrl',
            'success',
            'charset',
            'twitterAppIdiPhone',
            'twitterAppNameiPhone',
            'twitterAppUrliPhone',
            'twitterCard',
            'twitterDescription',
            'twitterImage',
            'twitterSite',
            'twitterSiteId',
            'twitterTitle',
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('latimes', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/latimes' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Los Angeles Times');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon-32x32.png');
        assert.deepStrictEqual((result.ogTitle), 'Dow sinks 1,800 as virus cases rise, deflating optimism');
        assert.deepStrictEqual((result.ogUrl), 'https://www.latimes.com/business/story/2020-06-11/stocks-wall-street-coronavirus');
        assert.deepStrictEqual((result.ogDescription), "The Dow Jones industrial average sank more than 1,800 points and the Standard & Poor's 500 dropped 5.9% in its worst day since mid-March, when stocks had a number of harrowing falls as the virus lockdowns began.");
        assert.deepStrictEqual((result.ogSiteName), 'Los Angeles Times');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.articleAuthor), ['https://www.latimes.com/people/associated-press']);
        assert.deepStrictEqual((result.articlePublishedTime), '2020-06-11T14:26:01.674');
        assert.deepStrictEqual((result.articleSection), 'Business');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterDescription), "The Dow Jones industrial average sank more than 1,800 points and the Standard & Poor's 500 dropped 5.9% in its worst day since mid-March, when stocks had a number of harrowing falls as the virus lockdowns began.");
        assert.deepStrictEqual((result.twitterSite), '@latimes');
        assert.deepStrictEqual((result.twitterTitle), 'Dow sinks 1,800 as virus cases rise, deflating optimism');
        assert.deepStrictEqual((result.ogLocale), 'en-US');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://ca-times.brightspotcdn.com/dims4/default/f10ff16/2147483647/strip/true/crop/2048x1075+0+89/resize/1200x630!/quality/90/?url=https%3A%2F%2Fcalifornia-times-brightspot.s3.amazonaws.com%2Ff2%2F6c%2F8f7e89b7eb2a7ecc01f245e3ec0b%2Fla-1502459693-4svslqel7u-snap-image',
          width: '1200',
          height: '630',
          type: 'image/jpeg',
          alt: 'FILE - In this Oct. 8, 2014, file photo, a Wall Street address is carved in the side of a building in New York. Stocks are opening modestly higher on Wall Street, Friday, Aug. 11, 2017, led by gains in technology companies and banks. (AP Photo/Mark Lennihan, File)',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://ca-times.brightspotcdn.com/dims4/default/3d21428/2147483647/strip/true/crop/2048x1152+0+51/resize/1200x675!/quality/90/?url=https%3A%2F%2Fcalifornia-times-brightspot.s3.amazonaws.com%2Ff2%2F6c%2F8f7e89b7eb2a7ecc01f245e3ec0b%2Fla-1502459693-4svslqel7u-snap-image',
          alt: 'FILE - In this Oct. 8, 2014, file photo, a Wall Street address is carved in the side of a building in New York. Stocks are opening modestly higher on Wall Street, Friday, Aug. 11, 2017, led by gains in technology companies and banks. (AP Photo/Mark Lennihan, File)',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/latimes');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.fbAppId), '119932621434123');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.author), 'https://www.latimes.com/people/associated-press');
        assert.deepStrictEqual((result.iframe), '<iframe src="https://www.latimes.com/projects/california-coronavirus-cases-tracking-outbreak/embed/" frameborder="0" scrolling="no" height="175"></iframe>');
        assert.deepStrictEqual((result.ogDate), '2020-06-11T14:26:01.674Z');
        assert.deepStrictEqual((result.ogVideo), [{
          url: 'https://www.latimes.com/projects/california-coronavirus-cases-tracking-outbreak/embed/',
          secureUrl: 'https://www.latimes.com/projects/california-coronavirus-cases-tracking-outbreak/embed/',
          height: 175,
          type: 'text/html',
        }]);
        assert.deepStrictEqual((result.twitterPlayer), [{
          url: 'https://www.latimes.com/projects/california-coronavirus-cases-tracking-outbreak/embed/',
          height: 175,
        }]);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'iframe',
            'favicon',
            'fbAppId',
            'jsonLD',
            'articleAuthor',
            'articlePublishedTime',
            'articleSection',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogLocale',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogUrl',
            'ogVideo',
            'twitterPlayer',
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

  it('leandata', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/leandata' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.favicon), 'https://content.cdntwrk.com/files/aHViPTYzMTAyJmNtZD1mYXZpY29uJnZlcnNpb249MTU5MTgxMDAyOSZleHQ9cG5nJnNpemU9MTk1JnNpZz1hNzhmNDZiOTg0ODk4YWUxMjZkYTljMWRjMTk0MTgyYw%253D%253D/favicon.png');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.author), 'Adam Regent');
        assert.deepStrictEqual((result.ogDate), '2020-06-10');
        assert.deepStrictEqual((result.ogTitle), 'Accelerate Growth with Revenue Operations ');
        assert.deepStrictEqual((result.ogUrl), 'https://learn.leandata.com/routing-rules-leandatas-sales-and-marketing-blog/accelerate-growth-with-revenue-operations');
        assert.deepStrictEqual((result.ogDescription), 'Thinking in terms of revenue operations can dramatically accelerate growth. Here are four companies that have leveraged revenue operations for revenue growth.');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterTitle), 'Accelerate Growth with Revenue Operations ');
        assert.deepStrictEqual((result.twitterDescription), 'Thinking in terms of revenue operations can dramatically accelerate growth. Here are four companies that have leveraged revenue operations for revenue growth.');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://content.cdntwrk.com/files/aHViPTYzMTAyJmNtZD1pdGVtZWRpdG9yaW1hZ2UmZmlsZW5hbWU9aXRlbWVkaXRvcmltYWdlXzVlZTBmZjM3ODNiOTUucG5nJnZlcnNpb249MDAwMCZzaWc9MjYxMjQxMTVmOGViODcwMzE4YzVkYjkyZTUzNWRiZDE%253D',
          width: '500',
          height: '272',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://content.cdntwrk.com/files/aHViPTYzMTAyJmNtZD1pdGVtZWRpdG9yaW1hZ2UmZmlsZW5hbWU9aXRlbWVkaXRvcmltYWdlXzVlZTBmZjM3ODNiOTUucG5nJnZlcnNpb249MDAwMCZzaWc9MjYxMjQxMTVmOGViODcwMzE4YzVkYjkyZTUzNWRiZDE%253D',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/leandata');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.publisher), 'Accelerate Growth with Revenue Operations');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'favicon',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogTitle',
            'ogType',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'twitterCard',
            'twitterDescription',
            'twitterImage',
            'twitterTitle',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('learnxinyminutes', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/learnxinyminutes' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.ogUrl), 'https://learnxinyminutes.com/docs/standard-ml/');
        assert.deepStrictEqual((result.ogTitle), 'Learn Standard ML in Y Minutes');
        assert.deepStrictEqual((result.ogImage), [
          {
            url: 'https://i.creativecommons.org/l/by-sa/3.0/88x31.png',
            type: 'png',
          },
        ]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/learnxinyminutes');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'ogType',
            'favicon',
            'ogImage',
            'ogTitle',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('lifehacker', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/lifehacker' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Lifehacker Australia');
        assert.deepStrictEqual((result.favicon), 'http://edge.alluremedia.com.au/assets/technetwork/ico/favicon_lifehacker.ico');
        assert.deepStrictEqual((result.author), 'Kristin Wong');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogDate), '2016-08-16T17:00:00+10:00');
        assert.deepStrictEqual((result.ogTitle), 'Some Bill Providers Automatically Update Your Credit Card When You Get A New One');
        assert.deepStrictEqual((result.ogDescription), 'When you get a new credit card, you typically have to go through the process of updating your automatic bill pay information. Some services, though, will update automatically. So how do they know your new credit card number?...');
        assert.deepStrictEqual((result.ogUrl), 'http://www.lifehacker.com.au/2016/08/some-bill-providers-automatically-update-your-credit-card-when-you-get-a-new-one/');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@LifehackerAU');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://i.kinja-img.com/gawker-media/image/upload/t_original/ittdz6udygdrrkbv8eey.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://i.kinja-img.com/gawker-media/image/upload/t_original/ittdz6udygdrrkbv8eey.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/lifehacker');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.feed), 'https://feeds.lifehacker.com.au/LifehackerAustralia');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'feed',
            'favicon',
            'author',
            'ogDate',
            'ogDescription',
            'ogLocale',
            'ogImage',
            'ogTitle',
            'ogType',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'twitterCard',
            'twitterImage',
            'twitterSite',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('macrumors', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/macrumors' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'MacRumors');
        assert.deepStrictEqual((result.favicon), 'https://images.macrumors.com/images-new/favicon.ico');
        assert.deepStrictEqual((result.ogLocale), 'en_US');
        assert.deepStrictEqual((result.ogSiteName), 'MacRumors');
        assert.deepStrictEqual((result.ogTitle), "Apple Announces July 10 Release Date for Upcoming Tom Hanks WWII Film 'Greyhound'");
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogDate), '2020-06-11T16:06:23Z');
        assert.deepStrictEqual((result.articlePublisher), 'https://www.facebook.com/MacRumors/');
        assert.deepStrictEqual((result.ogUrl), 'https://www.macrumors.com/2020/06/11/apple-tv-plus-greyhound-july-10/');
        assert.deepStrictEqual((result.ogDescription), 'Apple today shared the first trailer for "Greyhound," a WWII movie that stars Tom Hanks as George Krause, a career naval officer given...');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@macrumors');
        assert.deepStrictEqual((result.twitterCreator), '@julipuli');
        assert.deepStrictEqual((result.twitterTitle), "Apple Announces July 10 Release Date for Upcoming Tom Hanks WWII Film 'Greyhound'");
        assert.deepStrictEqual((result.twitterDescription), 'Apple today shared the first trailer for "Greyhound," a WWII movie that stars Tom Hanks as George Krause, a career naval officer given...');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://images.macrumors.com/article-new/2020/05/greyhoundappletvplus.jpg',
          width: '1920',
          height: '795',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://images.macrumors.com/article-new/2020/05/greyhoundappletvplus.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/macrumors');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.author), 'Juli Clover');
        assert.deepStrictEqual((result.feed), 'http://feeds.macrumors.com/MacRumors-All');
        assert.deepStrictEqual((result.iframe), '<iframe src="https://www.youtube.com/embed/eyzxu26-Wqk" frameborder="0" scrolling="no" width="560" height="315"></iframe>');
        assert.deepStrictEqual((result.ogVideo), [{
          url: 'https://www.youtube.com/embed/eyzxu26-Wqk',
          secureUrl: 'https://www.youtube.com/embed/eyzxu26-Wqk',
          width: 560,
          height: 315,
          type: 'text/html',
        }]);
        assert.deepStrictEqual((result.twitterPlayer), [{ url: 'https://www.youtube.com/embed/eyzxu26-Wqk', width: 560, height: 315 }]);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'feed',
            'iframe',
            'favicon',
            'jsonLD',
            'articlePublisher',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogLocale',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogUrl',
            'ogVideo',
            'twitterPlayer',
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

  it('mashable', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/mashable' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Mashable');
        assert.deepStrictEqual((result.favicon), 'https://mashable.com/favicon.ico?v=m2Pmw8zNwl');
        assert.deepStrictEqual((result.ogUrl), 'https://mashable.com/article/biden-open-letter-facebook-mark-zuckerberg-election/');
        assert.deepStrictEqual((result.ogTitle), 'Indignant Joe Biden pens strongly worded letter to Mark Zuckerberg');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogSiteName), 'Mashable');
        assert.deepStrictEqual((result.ogDate), '2020-06-11T17:50:52.786Z');
        assert.deepStrictEqual((result.ogArticleModifiedTime), '2020-06-11T19:14:58Z');
        assert.deepStrictEqual((result.ogArticlePublishedTime), '2020-06-11T17:50:52Z');
        assert.deepStrictEqual((result.ogArticlePublisher), 'https://www.facebook.com/mashable');
        assert.deepStrictEqual((result.ogDescription), "Biden wants to talk to Facebook's manager. ");
        assert.deepStrictEqual((result.twitterTitle), 'Indignant Joe Biden pens strongly worded letter to Mark Zuckerberg');
        assert.deepStrictEqual((result.twitterDescription), "Biden wants to talk to Facebook's manager. ");
        assert.deepStrictEqual((result.twitterSite), '@mashable');
        assert.deepStrictEqual((result.twitterCreator), '@mashable');
        assert.deepStrictEqual((result.twitterCard), 'player');
        assert.deepStrictEqual((result.author), 'Jack Morse');
        assert.deepStrictEqual((result.twitterUrl), 'https://mashable.com/article/biden-open-letter-facebook-mark-zuckerberg-election/');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://mondrian.mashable.com/2020%252F06%252F11%252Ffe%252Fc525cae5298a4f55a62c603880b80465.d3c99.png%252F1200x630.png?signature=4ujkwZwJuqUP8Yu5IGDifLN0rbA=',
          type: 'png',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://mondrian.mashable.com/uploads%252Fstory%252Fthumbnail%252F115752%252Fc525cae5-298a-4f55-a62c-603880b80465.png%252F640x360.png?signature=76mpWTpXEQXAcTrYyJprDKjClwg=&source=https%3A%2F%2Fblueprint-api-production.s3.amazonaws.com',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/mashable');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.fbAppId), '122071082108');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.feed), 'http://feeds.mashable.com/Mashable');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'feed',
            'favicon',
            'fbAppId',
            'jsonLD',
            'ogLocale',
            'author',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'ogArticleModifiedTime',
            'ogArticlePublishedTime',
            'ogArticlePublisher',
            'twitterCard',
            'twitterCreator',
            'twitterDescription',
            'twitterImage',
            'twitterSite',
            'twitterTitle',
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('medium', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/medium' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Mobility Insights');
        assert.deepStrictEqual((result.favicon), 'https://cdn-static-1.medium.com/_/fp/icons/favicon-rebrand-medium.3Y6xpZ-0FSdWDnPM3hSBIA.ico');
        assert.deepStrictEqual((result.alAndroidAppName), 'Medium');
        assert.deepStrictEqual((result.alAndroidPackage), 'com.medium.reader');
        assert.deepStrictEqual((result.alAndroidUrl), 'medium://p/105fc835a170');
        assert.deepStrictEqual((result.alIosAppName), 'Medium');
        assert.deepStrictEqual((result.alIosAppStoreId), '828256236');
        assert.deepStrictEqual((result.alIosUrl), 'medium://p/105fc835a170');
        assert.deepStrictEqual((result.alWebUrl), 'https://medium.com/mobility-insights/a-brief-history-of-robotics-105fc835a170');
        assert.deepStrictEqual((result.twitterAppNameiPhone), 'Medium');
        assert.deepStrictEqual((result.twitterAppIdiPhone), '828256236');
        assert.deepStrictEqual((result.ogSiteName), 'Medium');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.articlePublishedTime), '2019-10-23T17:16:52.729Z');
        assert.deepStrictEqual((result.ogTitle), 'A Brief History of Robotics');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterTitle), 'A Brief History of Robotics');
        assert.deepStrictEqual((result.twitterSite), '@beyond1435');
        assert.deepStrictEqual((result.twitterAppUrliPhone), 'medium://p/105fc835a170');
        assert.deepStrictEqual((result.ogDescription), 'How the automotive industry bankrolled robotics development');
        assert.deepStrictEqual((result.twitterDescription), 'How the automotive industry bankrolled robotics development');
        assert.deepStrictEqual((result.ogUrl), 'https://medium.com/mobility-insights/a-brief-history-of-robotics-105fc835a170');
        assert.deepStrictEqual((result.articleAuthor), ['https://medium.com/@christiansaur']);
        assert.deepStrictEqual((result.author), 'Christian Saur');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://miro.medium.com/freeze/max/480/1*11wZiPlVMyZkQhkFlv3GpQ.gif',
          type: 'gif',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://miro.medium.com/freeze/max/480/1*11wZiPlVMyZkQhkFlv3GpQ.gif',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/medium');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.fbAppId), '542599432471018');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.ogDate), '2019-10-23T17:16:52.729Z');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'fbAppId',
            'jsonLD',
            'alAndroidAppName',
            'alAndroidPackage',
            'alAndroidUrl',
            'alIosAppName',
            'alIosAppStoreId',
            'alIosUrl',
            'alWebUrl',
            'ogDate',
            'articleAuthor',
            'articlePublishedTime',
            'author',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'ogTitle',
            'ogLocale',
            'ogType',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'twitterAppIdiPhone',
            'twitterAppNameiPhone',
            'twitterAppUrliPhone',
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

  it('michaelkors', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/michaelkors' }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      assert.deepStrictEqual((error), false);
      assert.deepStrictEqual((result.publisher), 'Michael Kors');
      assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/web/20161126090544im_/http://www.michaelkors.com:80/img/favicon.ico');
      assert.deepStrictEqual((result.author), 'Michael Kors');
      assert.deepStrictEqual((result.ogType), 'product');
      assert.deepStrictEqual((result.ogTitle), 'Mirabel Suede Sandal  | Michael Kors');
      assert.deepStrictEqual((result.ogDescription), 'Exclusively Ours in Michael Kors stores and on michaelkors.com until 7/30/16. Geometric cutouts lend captivating flair to our Mirabel sandals in sumptuous suede. Anchored by a block heel and swingy tassel laces, they look especially chic grounding midi hemlines and cropped denim.');
      assert.deepStrictEqual((result.ogUrl), 'https://web.archive.org/web/20161126090544/http://www.michaelkors.com/mirabel-suede-sandal/_/R-US_40T6MBMS1S');
      assert.deepStrictEqual((result.ogSiteName), 'Michael Kors');
      assert.deepStrictEqual((result.ogLocale), 'en');
      assert.deepStrictEqual((result.ogPriceAmount), '80.00');
      assert.deepStrictEqual((result.ogPriceCurrency), 'USD');
      assert.deepStrictEqual((result.ogAvailability), 'InStock');
      assert.deepStrictEqual((result.ogImage), [{
        url: 'http://michaelkors.scene7.com/is/image/MichaelKors/40T6MBMS1S-0001_IS',
        width: '400',
        height: '400',
      }]);
      assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/michaelkors');
      assert.deepStrictEqual((result.charset), 'utf-8');
      assert.deepStrictEqual((result.fbAppId), '693861180706239');
      assert.deepStrictEqual((result.success), true);
      assert.deepStrictEqual(
        Object.keys((result)).sort(),
        [
          'favicon',
          'fbAppId',
          'author',
          'ogLocale',
          'ogAvailability',
          'ogTitle',
          'ogType',
          'ogUrl',
          'ogDescription',
          'ogPriceAmount',
          'ogPriceCurrency',
          'ogSiteName',
          'ogImage',
          'requestUrl',
          'charset',
          'success',
          'publisher',
          ].sort(),
      );;
      assert.ok(((response)) instanceof Response);
    });
  });

  it('mulesoft', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/mulesoft' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'MuleSoft');
        assert.deepStrictEqual((result.favicon), 'https://www.mulesoft.com/sites/all/themes/muletheme/favicon.ico');
        assert.deepStrictEqual((result.ogSiteName), 'MuleSoft');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogUrl), 'https://www.mulesoft.com/contact');
        assert.deepStrictEqual((result.ogTitle), '1-415-229-2009');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogDescription), 'Contact us to see how we can help transform your company with the agility to unlock data, unleash innovation and connect with success.');
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/mulesoft');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://jshemas.github.io/sites/default/files/3C_mulesoft_logo_updated.svg',
          type: 'svg',
        }]);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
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
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('newegg', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/newegg' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Newegg.com- Computer Parts, Laptops, Electronics, HDTVs, Digital Cameras and More!');
        assert.deepStrictEqual((result.favicon), 'http://images10.newegg.com/WebResource/Themes/2005/Nest/Newegg.ico');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogUrl), 'http://www.newegg.com/Product/Product.aspx?Item=N82E16828840014');
        assert.deepStrictEqual((result.ogTitle), 'XYZprinting da Vinci 2.0 Duo FFF (Fused Filament Fabrication) ABS/PLA Dual Nozzle 3D Printer-Newegg.com');
        assert.deepStrictEqual((result.ogDescription), 'Buy XYZprinting da Vinci 2.0 Duo FFF &#40;Fused Filament Fabrication&#41; ABS&#47;PLA Dual Nozzle 3D Printer with fast shipping and top-rated customer service.Once you know, you Newegg&#33;');
        assert.ok(Array.isArray(result.ogImage));
        assert.ok((result.ogImage?.length ?? 0) > 0);
        assert.ok((result.ogImage?.length ?? 0) <= 10);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/newegg');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'ogType',
            'favicon',
            'ogDescription',
            'ogImage',
            'ogLocale',
            'ogTitle',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('npm', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/npm' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'npm');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/static/images/touch-icons/favicon-230x230.png');
        assert.deepStrictEqual((result.ogDescription), 'Convert a string to a valid safe filename');
        assert.deepStrictEqual((result.ogTitle), 'filenamify');
        assert.deepStrictEqual((result.ogUrl), 'https://www.npmjs.com/package/filenamify');
        assert.deepStrictEqual((result.ogSiteName), 'npm');
        assert.deepStrictEqual((result.twitterCard), 'summary');
        assert.deepStrictEqual((result.twitterTitle), 'npm: filenamify');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterUrl), 'https://www.npmjs.com/package/filenamify');
        assert.deepStrictEqual((result.twitterDescription), 'Convert a string to a valid safe filename');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://www.npmjs.com/static/images/touch-icons/open-graph.png',
          type: 'png',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/npm');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.author), 'sign up or log in log in');
        assert.deepStrictEqual((result.ogDate), 'sindresorhus published 2016-04-07T15:29:11.286Z');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'ogType',
            'author',
            'favicon',
            'jsonLD',
            'ogDate',
            'ogDescription',
            'ogLocale',
            'ogImage',
            'ogSiteName',
            'ogTitle',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'twitterCard',
            'twitterDescription',
            'twitterTitle',
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('prnewswire', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/prnewswire' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'PR Newswire');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/content/dam/prnewswire/icons/2019-Q4-PRN-Icon-32-32.png');
        assert.deepStrictEqual((result.author), 'Ideanomics');
        assert.deepStrictEqual((result.ogDate), '2020-06-11T16:25:00-04:00');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@PRNewswire');
        assert.deepStrictEqual((result.twitterTitle), 'Ideanomics Announces Reduction of Debt Holders as Part of Growth Plans');
        assert.deepStrictEqual((result.twitterDescription), '/PRNewswire/ -- Ideanomics (NASDAQ: IDEX) ("Ideanomics" or the "Company") is pleased to announce the second-stage of debt conversion, with the noteholders of...');
        assert.deepStrictEqual((result.ogTitle), 'Ideanomics Announces Reduction of Debt Holders as Part of Growth Plans');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual((result.ogDescription), '/PRNewswire/ -- Ideanomics (NASDAQ: IDEX) ("Ideanomics" or the "Company") is pleased to announce the second-stage of debt conversion, with the noteholders of...');
        assert.deepStrictEqual((result.ogUrl), 'https://www.prnewswire.com/news-releases/ideanomics-announces-reduction-of-debt-holders-as-part-of-growth-plans-301074797.html');
        assert.deepStrictEqual((result.ogLocale), 'en-US');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://mma.prnewswire.com/media/738482/Ideanomics_Logo.jpg?p=facebook',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://mma.prnewswire.com/media/738482/Ideanomics_Logo.jpg?p=twitter',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/prnewswire');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'jsonLD',
            'author',
            'ogDate',
            'ogDescription',
            'ogLocale',
            'ogImage',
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

  it('reddit', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/reddit' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'reddit');
        assert.deepStrictEqual((result.favicon), 'https://www.redditstatic.com/favicon.ico');
        assert.deepStrictEqual((result.ogSiteName), 'reddit');
        assert.deepStrictEqual((result.ogUrl), 'https://www.reddit.com/r/news/comments/4p1enj/uk_man_tried_to_kill_trump_court_papers/');
        assert.deepStrictEqual((result.ogDescription), '4910 points and 7055 comments so far on reddit');
        assert.deepStrictEqual((result.ogTitle), "'UK man' tried to kill Trump: court papers • /r/news");
        assert.deepStrictEqual((result.twitterSite), 'reddit');
        assert.deepStrictEqual((result.twitterCard), 'summary');
        assert.deepStrictEqual((result.ogDate), '2016-06-20T22:36:28+00:00');
        assert.deepStrictEqual((result.twitterTitle), "'UK man' tried to kill Trump: court papers • /r/news");
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://www.redditstatic.com/icon.png',
          type: 'png',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/reddit');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.feed), 'https://www.reddit.com/r/news/comments/4p1enj/uk_man_tried_to_kill_trump_court_papers/.rss');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'feed',
            'ogType',
            'favicon',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogLocale',
            'ogSiteName',
            'ogTitle',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'twitterCard',
            'twitterSite',
            'twitterTitle',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('reuters', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/reuters' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Reuters');
        assert.deepStrictEqual((result.favicon), 'https://s3.reutersmedia.net/resources_v2/images/favicon/favicon.ico');
        assert.deepStrictEqual((result.author), 'Joshua Franklin');
        assert.deepStrictEqual((result.articlePublisher), 'https://www.facebook.com/Reuters');
        assert.deepStrictEqual((result.ogLocale), 'en_US');
        assert.deepStrictEqual((result.ogSiteName), 'U.S.');
        assert.deepStrictEqual((result.ogArticleAuthor), 'Joshua Franklin');
        assert.deepStrictEqual((result.ogArticleModifiedTime), '2020-06-12T00:17:43+0000');
        assert.deepStrictEqual((result.ogArticlePublishedTime), '2020-06-12T00:17:43+0000');
        assert.deepStrictEqual((result.ogArticleSection), 'Business');
        assert.deepStrictEqual((result.ogArticleTag), 'US,PALANTIR,IPO,EXCLUSIVE,Security Listings / Delistings,Company News,Software and IT Services (TRBC),Exclusive,Initial Public Offerings,New Issues,Equity Financing,Software (TRBC),Major News,Enterprise Reporting,Technology / Media / Telecoms,United States');
        assert.deepStrictEqual((result.ogTitle), 'Palantir close to registering for stock market debut: sources');
        assert.deepStrictEqual((result.ogUrl), 'https://www.reuters.com/article/us-palantir-ipo-exclusive-idUSKBN23I3GB');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogDescription), 'Data mining firm Palantir Technologies Inc is aiming to file confidentially with U.S. regulators to go public in the coming weeks, emboldened by the strong performance of other initial public offerings (IPOs), people familiar with the matter said.');
        assert.deepStrictEqual((result.twitterSite), '@Reuters');
        assert.deepStrictEqual((result.twitterCreator), '@Reuters');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterTitle), 'Palantir close to registering for stock market debut: sources');
        assert.deepStrictEqual((result.twitterDescription), 'Data mining firm Palantir Technologies Inc is aiming to file confidentially with U.S. regulators to go public in the coming weeks, emboldened by the strong performance of other initial public offerings (IPOs), people familiar with the matter said.');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://s2.reutersmedia.net/resources/r/?m=02&d=20200611&t=2&i=1521971063&w=1200&r=LYNXMPEG5A254',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://s2.reutersmedia.net/resources/r/?m=02&d=20200611&t=2&i=1521971063&w=1200&r=LYNXMPEG5A254',
        }]);
        assert.deepStrictEqual((result.ogLogo), 'https://s3.reutersmedia.net/resources_v2/images/reuters_social_logo.png');
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/reuters');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.ogDate), '2020-06-12T00:17:43+0000');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'jsonLD',
            'author',
            'articlePublisher',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogLocale',
            'ogLogo',
            'ogSiteName',
            'ogTitle',
            'ogType',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'ogArticleAuthor',
            'ogArticleModifiedTime',
            'ogArticlePublishedTime',
            'ogArticleSection',
            'ogArticleTag',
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

  it('rottentomatoes', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/rottentomatoes' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'CNN.com');
        assert.deepStrictEqual((result.favicon), 'https://staticv2.rottentomatoes.com/static/images/icons/favicon.ico');
        assert.deepStrictEqual((result.ogTitle), 'Inception');
        assert.deepStrictEqual((result.ogType), 'video.movie');
        assert.deepStrictEqual((result.ogUrl), 'https://www.rottentomatoes.com/m/inception/');
        assert.deepStrictEqual((result.ogDate), '2016-10-21T06:18:11-07:00');
        assert.deepStrictEqual((result.twitterCard), 'summary');
        assert.deepStrictEqual((result.twitterSite), '@rottentomatoes');
        assert.deepStrictEqual((result.twitterTitle), 'Inception');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.ok(Array.isArray(result.ogImage));
        assert.ok((result.ogImage?.length ?? 0) > 0);
        assert.ok((result.ogImage?.length ?? 0) <= 10);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/rottentomatoes');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.fbAppId), '326803741017');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.author), 'Tom Charity');
        assert.deepStrictEqual((result.ogDescription), 'The Tomatometer rating – based on the published opinions of hundreds of film and television critics – is a trusted measurement of movie and TV programming quality for millions of moviegoers. It represents the percentage of professional critic reviews that are positive for a given film or television show.');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'favicon',
            'fbAppId',
            'jsonLD',
            'ogDate',
            'ogDescription',
            'ogImage',
            'ogTitle',
            'ogLocale',
            'ogType',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            'twitterCard',
            'twitterSite',
            'twitterTitle',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('smile', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/smile' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.ogUrl), 'https://www.amazon.com/Node-js-Right-Way-Server-Side-JavaScript/dp/1937785734');
        assert.deepStrictEqual((result.ogTitle), 'Node.js the Right Way: Practical, Server-Side JavaScript That Scales: Jim Wilson: 9781937785734: Amazon.com: Books');
        assert.deepStrictEqual((result.ogDescription), 'Node.js the Right Way: Practical, Server-Side JavaScript That Scales [Jim Wilson] on Amazon.com. *FREE* shipping on qualifying offers. Get to the forefront of server-side JavaScript programming by writing compact, robust, fast, networked Node applications that scale. Ready to take JavaScript beyond the browser');
        assert.ok(Array.isArray(result.ogImage));
        assert.ok((result.ogImage?.length ?? 0) > 0);
        assert.ok((result.ogImage?.length ?? 0) <= 10);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/smile');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.author), 'Jim Wilson');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'ogType',
            'favicon',
            'ogDescription',
            'ogImage',
            'ogTitle',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('techcrunch', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/techcrunch' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'TechCrunch');
        assert.deepStrictEqual((result.favicon), 'https://techcrunch.com/wp-content/uploads/2015/02/cropped-cropped-favicon-gradient.png?w=192');
        assert.deepStrictEqual((result.ogSiteName), 'TechCrunch');
        assert.deepStrictEqual((result.articlePublisher), 'https://www.facebook.com/techcrunch');
        assert.deepStrictEqual((result.ogTitle), 'HackerRank Makes Technical Recruiting More Transparent – TechCrunch');
        assert.ok(typeof ((result.ogDescription)) === 'string' && Object.keys((result.ogDescription)).length > 0);
        assert.deepStrictEqual((result.ogUrl), 'https://social.techcrunch.com/2016/01/12/hackerrank-jobs-takes-the-mystery-out-of-technical-recruiting/');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@techcrunch');
        assert.deepStrictEqual((result.ogDate), '2016-01-12T17:00:44Z');
        assert.deepStrictEqual((result.twitterTitle), 'HackerRank Makes Technical Recruiting More Transparent');
        assert.ok(typeof ((result.twitterDescription)) === 'string' && Object.keys((result.twitterDescription)).length > 0);
        assert.deepStrictEqual((result.ogLocale), 'en-US');
        assert.deepStrictEqual((result.twitterCreator), '@fredericl');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://techcrunch.com/wp-content/uploads/2015/08/10-interviewed.png?w=720',
          type: 'png',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://techcrunch.com/wp-content/uploads/2015/08/10-interviewed.png?w=720',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/techcrunch');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.fbAppId), '187288694643718');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.author), 'Lucas Matney');
        assert.deepStrictEqual((result.feed), 'https://techcrunch.com/feed/');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'feed',
            'favicon',
            'fbAppId',
            'jsonLD',
            'articlePublisher',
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

  it('ted', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/ted' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'TED.com');
        assert.deepStrictEqual((result.favicon), 'https://pa.tedcdn.com/favicon.ico');
        assert.deepStrictEqual((result.alAndroidAppName), 'TED');
        assert.deepStrictEqual((result.alAndroidPackage), 'com.ted.android');
        assert.deepStrictEqual((result.alAndroidUrl), 'ted://playlists/321/talks_to_form_better_habits?source=facebook');
        assert.deepStrictEqual((result.alIosAppName), 'TED');
        assert.deepStrictEqual((result.alIosAppStoreId), '376183339');
        assert.deepStrictEqual((result.alIosUrl), 'ted://playlists/321/talks_to_form_better_habits?source=facebook');
        assert.deepStrictEqual((result.author), 'TED');
        assert.deepStrictEqual((result.ogTitle), '8 TED Talks to form better habits');
        assert.deepStrictEqual((result.ogDescription), "There's never a bad time to start a good habit. Let these talks set the framework for a healthier, happier life.");
        assert.deepStrictEqual((result.ogType), 'video.other');
        assert.deepStrictEqual((result.ogVideoDuration), '5861');
        assert.deepStrictEqual((result.ogVideoReleaseDate), '1454517695');
        assert.deepStrictEqual((result.ogVideoTag), ['happiness', 'health', 'life', 'personal growth', 'psychology']);
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterSite), '@tedtalks');
        assert.deepStrictEqual((result.twitterAppIdiPhone), '376183339');
        assert.deepStrictEqual((result.twitterAppIdiPad), '376183339');
        assert.deepStrictEqual((result.twitterAppIdGooglePlay), 'com.ted.android');
        assert.deepStrictEqual((result.twitterAppNameiPad), 'TED');
        assert.deepStrictEqual((result.twitterAppNameiPhone), 'TED');
        assert.deepStrictEqual((result.twitterAppNameGooglePlay), 'TED');
        assert.deepStrictEqual((result.twitterAppUrliPad), 'ted://playlists/321/talks_to_form_better_habits?source=twitter');
        assert.deepStrictEqual((result.twitterAppUrliPhone), 'ted://playlists/321/talks_to_form_better_habits?source=twitter');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogUrl), 'https://www.ted.com/playlists/321/talks_to_form_better_habits?utm_campaign=social&utm_medium=referral&utm_source=facebook.com&utm_content=playlist&utm_term=social-science');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://pi.tedcdn.com/r/pf.tedcdn.com/images/playlists/talks_to_form_better_habits_1200x627.jpg?c=1050%2C550&w=1050',
          secureUrl: 'https://pi.tedcdn.com/r/pf.tedcdn.com/images/playlists/talks_to_form_better_habits_1200x627.jpg?c=1050%2C550&w=1050',
          width: '1050',
          height: '550',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://pi.tedcdn.com/r/pf.tedcdn.com/images/playlists/talks_to_form_better_habits_1200x627.jpg?c=1050%2C550&w=1050',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/ted');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.deepStrictEqual((result.fbAppId), '201021956610141');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'fbAppId',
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
            'ogTitle',
            'ogType',
            'ogUrl',
            'ogVideoDuration',
            'ogVideoReleaseDate',
            'ogVideoTag',
            'requestUrl',
            'success',
            'charset',
            'twitterAppIdGooglePlay',
            'twitterAppIdiPad',
            'twitterAppIdiPhone',
            'twitterAppNameGooglePlay',
            'twitterAppNameiPad',
            'twitterAppNameiPhone',
            'twitterAppUrliPad',
            'twitterAppUrliPhone',
            'twitterCard',
            'twitterImage',
            'twitterSite',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('thinkgeek', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/thinkgeek' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'ThinkGeek');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/images/favicon.png');
        assert.deepStrictEqual((result.ogSiteName), 'ThinkGeek');
        assert.deepStrictEqual((result.ogType), 'product');
        assert.deepStrictEqual((result.ogTitle), 'Citizen Playing Cards');
        assert.deepStrictEqual((result.articlePublisher), 'ThinkGeek');
        assert.deepStrictEqual((result.ogDescription), 'Whether you perform with them or just break out the occasional flourish in a friendly poker game, Citizen Playing Cards will impress people with their elegance. The tuck case features a combination of gold foil, hot stamping, and bronze foil.');
        assert.deepStrictEqual((result.ogUrl), 'http://www.thinkgeek.com/product/jjip/?cpg=fbl_jjip');
        assert.deepStrictEqual((result.articleAuthor), ['ThinkGeek']);
        assert.deepStrictEqual((result.twitterSite), '@thinkgeek');
        assert.deepStrictEqual((result.twitterCreator), '@thinkgeek');
        assert.deepStrictEqual((result.twitterTitle), 'Citizen Playing Cards');
        assert.deepStrictEqual((result.twitterDescription), 'Whether you perform with them or just break out the occasional flourish in a friendly poker game, Citizen Playing Cards will impress people with their elegance. The tuck case features a combination of gold foil, hot stamping, and bronze foil.');
        assert.deepStrictEqual((result.twitterCard), 'product');
        assert.deepStrictEqual((result.twitterUrl), 'http://www.thinkgeek.com/product/jjip/?cpg=fbl_jjip');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'http://www.thinkgeek.com/images/products/zoom/jjip_citizen_playing_cards.jpg',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'http://www.thinkgeek.com/images/products/zoom/jjip_citizen_playing_cards.jpg',
        }, {
          url: 'http://www.thinkgeek.com/images/products/frontsquare/jjip_citizen_playing_cards.jpg',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/thinkgeek');
        assert.deepStrictEqual((result.charset), 'ISO-8859-1');
        assert.deepStrictEqual((result.fbAppId), '199842396712737');
        assert.deepStrictEqual((result.author), 'ThinkGeek');
        assert.deepStrictEqual((result.feed), 'http://www.thinkgeek.com/thinkgeek.rss');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'feed',
            'favicon',
            'fbAppId',
            'articleAuthor',
            'articlePublisher',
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
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('vox', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/vox' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), 'Vox');
        assert.deepStrictEqual((result.favicon), 'https://cdn.vox-cdn.com/uploads/chorus_asset/file/6397031/recode_favicon-64.0.png');
        assert.deepStrictEqual((result.author), 'Theodore Schleifer');
        assert.deepStrictEqual((result.articlePublishedTime), '2020-06-11T17:03:32-04:00');
        assert.deepStrictEqual((result.articlePublisher), 'https://www.facebook.com/Vox');
        assert.deepStrictEqual((result.articleModifiedTime), '2020-06-11T17:03:32-04:00');
        assert.deepStrictEqual((result.ogDescription), 'The Twitter CEO’s plan to give away $1 billion shows charity is not as hard as billionaires say it is.');
        assert.deepStrictEqual((result.ogSiteName), 'Vox');
        assert.deepStrictEqual((result.ogDate), '2020-06-11T17:03:32-04:00');
        assert.deepStrictEqual((result.ogTitle), 'Inside Jack Dorsey’s radical experiment for billionaires to give away their money');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogUrl), 'https://www.vox.com/recode/2020/6/11/21287395/jack-dorsey-start-small-billionaire-philanthropy-coronavirus-twitter-square-kaepernick-rihanna');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterTitle), 'Inside Jack Dorsey’s radical experiment for billionaires to give away their money');
        assert.deepStrictEqual((result.twitterDescription), 'The Twitter CEO’s plan to give away $1 billion shows charity is not as hard as billionaires say it is.');
        assert.deepStrictEqual((result.twitterSite), 'voxdotcom');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.twitterUrl), 'https://www.vox.com/recode/2020/6/11/21287395/jack-dorsey-start-small-billionaire-philanthropy-coronavirus-twitter-square-kaepernick-rihanna');
        assert.deepStrictEqual((result.ogImage), [{
          alt: 'Jack Dorsey Sydney Photo Shoot',
          url: 'https://cdn.vox-cdn.com/thumbor/PP5h21sGbjyDt0BoZYKpdNUsFFs=/0x0:4746x2485/fit-in/1200x630/cdn.vox-cdn.com/uploads/chorus_asset/file/20030444/524250960.jpg.jpg',
          width: '1200',
          height: '630',
          type: 'jpg',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://cdn.vox-cdn.com/thumbor/OR6JkRz2SCfX5Ecx6JSCVWk5vs0=/0x0:4746x2373/fit-in/1200x600/cdn.vox-cdn.com/uploads/chorus_asset/file/20030444/524250960.jpg.jpg', alt: 'Jack Dorsey Sydney Photo Shoot',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/vox');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.fbAppId), '549923288395304');
        assert.deepStrictEqual((result.feed), 'https://jshemas.github.io/rss/index.xml');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'feed',
            'favicon',
            'jsonLD',
            'fbAppId',
            'articleModifiedTime',
            'articlePublishedTime',
            'articlePublisher',
            'author',
            'ogDate',
            'ogLocale',
            'ogDescription',
            'ogImage',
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
            'twitterUrl',
            'publisher',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('w3', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/w3' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.ogTitle), 'JSON-LD 1.0');
        assert.deepStrictEqual((result.ogDate), '2014-01-16');
        assert.deepStrictEqual((result.ogLocale), 'en');
        assert.deepStrictEqual((result.ogImage), [
          {
            url: 'https://jshemas.github.io/openGraphScraperPages/linked-data-graph.png',
            type: 'png',
          },
        ]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/w3');
        assert.deepStrictEqual((result.charset), 'UTF-8');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.author), 'Manu Sporny');
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
        assert.deepStrictEqual((result.ogUrl), 'https://jshemas.github.io/openGraphScraperPages/w3');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'ogType',
            'favicon',
            'ogDate',
            'ogImage',
            'ogTitle',
            'ogLocale',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });

  it('xkcd', function () {
    return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/xkcd' })
      .then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/s/919f27.ico');
        assert.deepStrictEqual((result.ogTitle), 'xkcd: Regular Expressions');
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/xkcd');
        assert.deepStrictEqual((result.charset), 'ASCII');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual((result.author), 'About');
        assert.deepStrictEqual((result.feed), 'https://jshemas.github.io/rss.xml');
        assert.deepStrictEqual((result.ogImage), [
          { url: 'https://imgs.xkcd.com/static/terrible_small_logo.png', type: 'png', width: 185, height: 83 },
          { url: 'https://imgs.xkcd.com/comics/regular_expressions.png', type: 'png' },
          { url: 'https://imgs.xkcd.com/s/a899e84.jpg', type: 'jpg', width: 520, height: 100 },
        ]);
        assert.deepStrictEqual((result.ogUrl), 'https://jshemas.github.io/openGraphScraperPages/xkcd');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'author',
            'feed',
            'ogType',
            'favicon',
            'ogImage',
            'ogTitle',
            'ogUrl',
            'requestUrl',
            'success',
            'charset',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });
});
