import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import ogs from '../../index';

describe('encoding', function () {
  describe('should return correct Open Graph Info + charset info', function () {
    it('rakuten', function () {
      return ogs({
        url: 'https://jshemas.github.io/openGraphScraperPages/rakuten',
      }).then(function ({ error, result, response }) {
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.publisher), '楽天市場');
        assert.deepStrictEqual((result.favicon), 'https://web.archive.org/web/20170913045814im_/https://r.r10s.jp/com/img/home/logo/touch.png');
        assert.deepStrictEqual((result.ogTitle), '【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ');
        assert.deepStrictEqual((result.ogDescription), '楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。');
        assert.deepStrictEqual((result.ogUrl), 'https://web.archive.org/web/20170913045814/https://www.rakuten.co.jp/');
        assert.deepStrictEqual((result.ogLocale), 'ja');
        assert.deepStrictEqual((result.ogType), 'website');
        assert.deepStrictEqual((result.ogSiteName), '楽天市場');
        assert.deepStrictEqual((result.twitterCard), 'summary');
        assert.deepStrictEqual((result.twitterSite), '@RakutenJP');
        assert.deepStrictEqual((result.twitterTitle), '【楽天市場】Shopping is Entertainment! ： インターネット最大級の通信販売、通販オンラインショッピングコミュニティ');
        assert.deepStrictEqual((result.twitterDescription), '楽天市場はインターネット通販が楽しめる総合ショッピングモール。楽天スーパーポイントがどんどん貯まる！使える！毎日お得なクーポンも。あす楽利用で翌日にお届け。食品から家電、ファッション、ベビー用品、コスメまで、充実の品揃え。');
        assert.deepStrictEqual((result.ogImage), [{
          url: 'https://web.archive.org/web/20170913045814im_/https://r.r10s.jp/com/img/home/top/ogp.png',
          type: 'png',
        }]);
        assert.deepStrictEqual((result.twitterImage), [{
          url: 'https://r.r10s.jp/com/img/home/top/ogp.png',
        }]);
        assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/rakuten');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.fbAppId), '194149240717705');
        assert.deepStrictEqual((result.charset), 'euc-jp');
        assert.deepStrictEqual((result.ogVideo), [{
          url: 'https://bcsecure04-a.akamaihd.net/33/5067014716001/201709/2845/5067014716001_5560307070001_5560289334001.mp4',
          secureUrl: 'https://bcsecure04-a.akamaihd.net/33/5067014716001/201709/2845/5067014716001_5560307070001_5560289334001.mp4',
          type: 'video/mp4',
        }]);
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'favicon',
            'jsonLD',
            'ogDescription',
            'ogImage',
            'ogSiteName',
            'fbAppId',
            'ogTitle',
            'ogType',
            'ogLocale',
            'ogUrl',
            'ogVideo',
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

    it('360', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/360' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.favicon), 'https://www.360.cn/favicon.ico');
          assert.deepStrictEqual((result.ogTitle), '360直击恶意软件“虎穴狼巢”，再爆大型非法获取隐私事件-安全资讯-360官网');
          assert.ok(Array.isArray(result.ogImage));
          assert.ok((result.ogImage?.length ?? 0) > 0);
          assert.ok((result.ogImage?.length ?? 0) <= 10);
          assert.deepStrictEqual((result.ogLocale), 'zh-cmn-Hans');
          assert.deepStrictEqual((result.charset), 'UTF-8');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/360');
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual((result.author), '登录|注册');
          assert.deepStrictEqual((result.ogUrl), 'https://jshemas.github.io/openGraphScraperPages/360');
          assert.deepStrictEqual((result.ogType), 'website');
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
              'ogType',
              'author',
              'favicon',
              'charset',
              'ogImage',
              'ogLocale',
              'ogTitle',
              'ogUrl',
              'requestUrl',
              'success',
              ].sort(),
          );;
          assert.ok(((response)) instanceof Response);
        });
    });

    it('aliexpress', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/aliexpress' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.publisher), 'aliexpress.com');
          assert.deepStrictEqual((result.favicon), 'https://ae01.alicdn.com/images/eng/wholesale/icon/aliexpress.ico');
          assert.deepStrictEqual((result.alAndroidUrl), 'aliexpress://product/detail?productId=32993251330&fbsrc=fbapplink_www_detail_android&sk=&aff_platform=&aff_trace_key=&af=&cv=&cn=&dp=');
          assert.deepStrictEqual((result.alAndroidPackage), 'com.alibaba.aliexpresshd');
          assert.deepStrictEqual((result.alAndroidAppName), 'AliExpress');
          assert.deepStrictEqual((result.alIphoneUrl), 'aliexpress://product/detail?productId=32993251330&fbsrc=fbapplink_www_detail_ios&sk=&aff_platform=&aff_trace_key=&af=&cv=&cn=&dp=');
          assert.deepStrictEqual((result.alIphoneAppStoreId), '436672029');
          assert.deepStrictEqual((result.alIphoneAppName), 'AliExpress');
          assert.deepStrictEqual((result.ogUrl), 'https://he.aliexpress.com/item/32993251330.html?src=ibdm_d03p0558e02r02&sk=&aff_platform=&aff_trace_key=&af=&cv=&cn=&dp=');
          assert.deepStrictEqual((result.ogTitle), "€97.39 40% OFF|מקורי Apple iPhone SE סמארטפון נייד טלפון A9 Dual Core 2GB RAM 16/64GB ROM 4.0 ''12MP טביעות אצבע 4G LTE Smartphone|טלפונים ניידים|   - AliExpress");
          assert.deepStrictEqual((result.ogType), 'product');
          assert.deepStrictEqual((result.ogDescription), 'Smarter Shopping, Better Living!  Aliexpress.com');
          assert.deepStrictEqual((result.ogSiteName), 'aliexpress.com');
          assert.deepStrictEqual((result.ogImage), [{
            url: 'https://ae01.alicdn.com/kf/HTB1.DiLM7voK1RjSZFDq6xY3pXam/Apple-iPhone-SE-A9-Dual-Core-2GB-RAM-16.jpg',
            type: 'jpg',
          }]);
          assert.deepStrictEqual((result.charset), 'utf-8');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/aliexpress');
          assert.deepStrictEqual((result.fbAppId), '176044105761845');
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
              'fbAppId',
              'alAndroidAppName',
              'alAndroidPackage',
              'alAndroidUrl',
              'alIphoneAppName',
              'alIphoneAppStoreId',
              'alIphoneUrl',
              'charset',
              'favicon',
              'ogDescription',
              'ogImage',
              'ogSiteName',
              'ogTitle',
              'ogType',
              'ogUrl',
              'requestUrl',
              'success',
              'publisher',
              ].sort(),
          );;
          assert.ok(((response)) instanceof Response);
        });
    });

    it('baidu', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/baidu' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
          assert.deepStrictEqual((result.ogTitle), '哈佛和麻省理工起诉特朗普政府_百度搜索');
          assert.ok(Array.isArray(result.ogImage));
          assert.ok((result.ogImage?.length ?? 0) > 0);
          assert.ok((result.ogImage?.length ?? 0) <= 10);
          assert.deepStrictEqual((result.charset), 'utf-8');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/baidu');
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual((result.ogDate), '哈佛与麻省理工大学告特朗普政府留学生新规 哈佛与麻省理工大学告特朗普政府留学生新规国际>美国2020-07-09 08:15:2102:30292新浪微博 QQ QQ空间 微信展开 播放地址 将视频分享给站外好友,或嵌入到博客、... 凤凰网 41分钟前');
          assert.deepStrictEqual((result.ogUrl), 'https://jshemas.github.io/openGraphScraperPages/baidu');
          assert.deepStrictEqual((result.ogType), 'website');
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
              'ogType',
              'favicon',
              'charset',
              'ogDate',
              'ogImage',
              'ogTitle',
              'ogUrl',
              'requestUrl',
              'success',
              ].sort(),
          );;
          assert.ok(((response)) instanceof Response);
        });
    });

    it('csdn', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/csdn' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.favicon), 'https://csdnimg.cn/public/favicon.ico');
          assert.deepStrictEqual((result.ogTitle), '周末学会了 10个超级实用 Javascript 技巧!_前端小智-CSDN博客');
          assert.deepStrictEqual((result.ogDescription), '众所周知，JavaScript 一直在快速变化。在新的 ES2020 中，有很多很棒的特性，我们大都已经迫不及待尝试了。老实说，有时我们可以用不同角度来编写代码，同样也能达到相同的效果，...');
          assert.deepStrictEqual((result.ogImage?.length), 10);
          assert.deepStrictEqual((result.ogLocale), 'zh-CN');
          assert.deepStrictEqual((result.ogUrl), 'https://blog.csdn.net/qq449245884/article/details/107096460');
          assert.deepStrictEqual((result.charset), 'UTF-8');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/csdn');
          assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual((result.author), '前端小智@大迁世界 CSDN认证博客专家 CSDN认证企业博客 码龄8年 暂无认证');
          assert.deepStrictEqual((result.ogDate), '2020-07-02 08:25:00');
          assert.deepStrictEqual((result.ogType), 'website');
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
              'ogType',
              'author',
              'favicon',
              'jsonLD',
              'charset',
              'ogDate',
              'ogDescription',
              'ogImage',
              'ogLocale',
              'ogTitle',
              'ogUrl',
              'requestUrl',
              'success',
              ].sort(),
          );;
          assert.ok(((response)) instanceof Response);
        });
    });

    it('naver', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/naver' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.publisher), '네이버 블로그 | 테크플러스');
          assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico?2');
          assert.deepStrictEqual((result.ogTitle), '자동차 열선시트도 정기 구독 서비스가 나온다?');
          assert.deepStrictEqual((result.ogDescription), '구독 경제 확산 물결에 자동차 업체가 눈독을 들이고 있다. 지금껏 있던 차량 리스 서비스가 아니다. 차 구...');
          assert.deepStrictEqual((result.ogUrl), 'https://blog.naver.com/tech-plus/222023708961');
          assert.deepStrictEqual((result.ogType), 'article');
          assert.deepStrictEqual((result.ogArticleAuthor), '네이버 블로그 | 테크플러스');
          assert.deepStrictEqual((result.ogSiteName), '네이버 블로그 | 테크플러스');
          assert.deepStrictEqual((result.ogImage), [{
            url: 'https://blogthumb.pstatic.net/MjAyMDA3MDdfMjIy/MDAxNTk0MDk5Mzg0OTI2.metaMYBdIy6ous31SXPcVWc9ytV9ASYC2YOBu0gA2Pgg.VwcdwSyJ8tO_BHK95P8MsVb0pdiFtZqgRlbg2pkUXb4g.JPEG.tech-plus/245_2947.ct.655.336.jpg?type=w2',
            type: 'jpg',
          }]);
          assert.deepStrictEqual((result.ogLocale), 'ko');
          assert.deepStrictEqual((result.charset), 'UTF-8');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/naver');
          assert.deepStrictEqual((result.ogDate), '2020. 7. 7. 14:27');
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
              'favicon',
              'charset',
              'ogArticleAuthor',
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
              'publisher',
              ].sort(),
          );;
          assert.ok(((response)) instanceof Response);
        });
    });

    it('okezone', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/okezone' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.publisher), 'Okezone.com');
          assert.deepStrictEqual((result.author), 'Okezone');
          assert.deepStrictEqual((result.favicon), 'https://cdn.okezone.com/underwood/revamp/2017/home/img/favicon/favicon-196x196.png');
          assert.deepStrictEqual((result.articleAuthor), ['https://www.facebook.com/OkezoneCom']);
          assert.deepStrictEqual((result.articlePublisher), 'https://www.facebook.com/OkezoneCom');
          assert.deepStrictEqual((result.ogType), 'article');
          assert.deepStrictEqual((result.ogSiteName), 'https://economy.okezone.com/');
          assert.deepStrictEqual((result.ogTitle), '6 Rekomendasi Bisnis dengan Tingkat Kerugian Kecil, Tertarik Mencoba? : Okezone Economy');
          assert.deepStrictEqual((result.ogUrl), 'https://economy.okezone.com/read/2020/07/08/320/2243366/6-rekomendasi-bisnis-dengan-tingkat-kerugian-kecil-tertarik-mencoba');
          assert.deepStrictEqual((result.ogDescription), 'Makanan merupakan kebutuhan penting untuk seluruh individu Usaha ini mempunyai potensi besar untuk mendapatkan penghasilan - Sektor Riil - okezone economy');
          assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
          assert.deepStrictEqual((result.twitterSite), '@okezonenews');
          assert.deepStrictEqual((result.twitterTitle), '6 Rekomendasi Bisnis dengan Tingkat Kerugian Kecil, Tertarik Mencoba? : Okezone Economy');
          assert.deepStrictEqual((result.twitterDescription), 'Makanan merupakan kebutuhan penting untuk seluruh individu Usaha ini mempunyai potensi besar untuk mendapatkan penghasilan - Sektor Riil - okezone economy');
          assert.deepStrictEqual((result.twitterCreator), '@okezonenews');
          assert.deepStrictEqual((result.twitterUrl), 'https://economy.okezone.com/read/2020/07/08/320/2243366/6-rekomendasi-bisnis-dengan-tingkat-kerugian-kecil-tertarik-mencoba');
          assert.deepStrictEqual((result.articleSection), 'Economy');
          assert.deepStrictEqual((result.articlePublishedTime), '2020-07-09T07:26:05+07:00');
          assert.deepStrictEqual((result.ogImage), [{
            url: 'https://img.okezone.com/content/2020/07/08/320/2243366/6-rekomendasi-bisnis-dengan-tingkat-kerugian-kecil-tertarik-mencoba-p7VgY90ykv.jpg',
            width: '600',
            height: '315',
            type: 'jpg',
          }]);
          assert.deepStrictEqual((result.twitterImage), [{
            url: 'https://img.okezone.com/content/2020/07/08/320/2243366/6-rekomendasi-bisnis-dengan-tingkat-kerugian-kecil-tertarik-mencoba-p7VgY90ykv.jpg',
          }]);
          assert.deepStrictEqual((result.ogLocale), 'id-ID');
          assert.deepStrictEqual((result.ogDate), 'Kamis 09 Juli 2020 07:26 WIB');
          assert.deepStrictEqual((result.charset), 'UTF-8');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/okezone');
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual((result.fbAppId), '213195442194472');
          assert.deepStrictEqual((result.feed), 'https://economy.okezone.com/feed');
          assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
            'feed',
              'favicon',
              'fbAppId',
              'jsonLD',
              'articleAuthor',
              'articlePublishedTime',
              'articlePublisher',
              'articleSection',
              'author',
              'charset',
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

    it('qq', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/qq' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.publisher), 'qq_logo');
          assert.deepStrictEqual((result.favicon), 'https://mat1.gtimg.com/www/icon/favicon2.ico');
          assert.deepStrictEqual((result.ogTitle), '烧警车、闯议会、要求总统辞职，塞尔维亚宵禁引发十年最大规模抗议_腾讯新闻');
          assert.deepStrictEqual((result.ogDescription), '东方网·纵相新闻记者单珊随着疫情反弹，塞尔维亚首都再次实施宵禁，但这一举措似乎并不被部分国民理解。据路透社7月8日报道，7日夜间，塞尔维亚首都贝尔格莱德市中心暴发大规模骚乱。抗议者向警察投掷照明弹……');
          assert.deepStrictEqual((result.ogLocale), 'zh-CN');
          assert.deepStrictEqual((result.charset), 'UTF-8');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/qq');
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual((result.ogImage), [{
            url: 'https://mat1.gtimg.com/pingjs/ext2020/newom/build/static/images/logo2x.png',
            type: 'png',
            height: 35,
          }]);
          assert.deepStrictEqual((result.ogUrl), 'https://jshemas.github.io/openGraphScraperPages/qq');
          assert.deepStrictEqual((result.ogType), 'website');
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
              'ogType',
              'favicon',
              'charset',
              'ogDescription',
              'ogImage',
              'ogLocale',
              'ogTitle',
              'ogUrl',
              'requestUrl',
              'success',
              'publisher',
              ].sort(),
          );;
          assert.ok(((response)) instanceof Response);
        });
    });

    it('sohu', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/sohu' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.publisher), '搜狐首页');
          assert.deepStrictEqual((result.ogTitle), '搜狐');
          assert.deepStrictEqual((result.favicon), 'https://statics.itc.cn/web/static/images/pic/sohu-logo/favicon.ico');
          assert.deepStrictEqual((result.ogImage?.length), 10);
          assert.deepStrictEqual((result.charset), 'UTF-8');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/sohu');
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual((result.ogUrl), 'https://jshemas.github.io/openGraphScraperPages/sohu');
          assert.deepStrictEqual((result.ogType), 'website');
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
              'ogType',
              'favicon',
              'charset',
              'ogImage',
              'ogTitle',
              'ogUrl',
              'requestUrl',
              'success',
              'publisher',
              ].sort(),
          );;
          assert.ok(((response)) instanceof Response);
        });
    });

    it('taobao', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/taobao' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.publisher), '淘宝网logo');
          assert.deepStrictEqual((result.favicon), 'https://img.alicdn.com/favicon.ico');
          assert.deepStrictEqual((result.ogTitle), '乳白亚克力外壳 60%键盘外壳 poker外壳无加强筋底壳透光外壳-淘宝网');
          assert.deepStrictEqual((result.ogDescription), '欢迎前来淘宝网实力旺铺，选购乳白亚克力外壳 60%键盘外壳 poker外壳无加强筋底壳透光外壳,想了解更多乳白亚克力外壳 60%键盘外壳 poker外壳无加强筋底壳透光外壳，请进入paipailaji的怡科外设KBDfans实力旺铺，更多商品任你选购');
          assert.ok(Array.isArray(result.ogImage));
          assert.ok((result.ogImage?.length ?? 0) > 0);
          assert.ok((result.ogImage?.length ?? 0) <= 10);
          assert.deepStrictEqual((result.ogUrl), 'https://item.taobao.com/item.htm?id=562283240178');
          assert.deepStrictEqual((result.charset), 'UTF-8');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/taobao');
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual((result.ogType), 'website');
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
              'ogType',
              'favicon',
              'charset',
              'ogDescription',
              'ogImage',
              'ogTitle',
              'ogUrl',
              'requestUrl',
              'success',
              'publisher',
              ].sort(),
          );;
          assert.ok(((response)) instanceof Response);
        });
    });

    it('tmall', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/tmall' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.favicon), 'https://img.alicdn.com/tfs/TB1XlF3RpXXXXc6XXXXXXXXXXXX-16-16.png');
          assert.deepStrictEqual((result.ogTitle), '【官网价直降】Apple/苹果 iPhone 11 4G全网通智能手机正品苏宁易购官方旗舰店苹果11-tmall.com天猫');
          assert.deepStrictEqual((result.ogDescription), '欢迎前来淘宝网实力旺铺，选购【官网价直降】Apple/苹果 iPhone 11 4G全网通智能手机正品苏宁易购官方旗舰店苹果11,想了解详情【官网价直降】Apple/苹果 iPhone 11 4G全网通智能手机正品苏宁易购官方旗舰店苹果11，请进入苏宁易购官方旗舰店的苏宁易购官方旗舰店实力旺铺，更多商品任你选购');
          assert.ok(Array.isArray(result.ogImage));
          assert.ok((result.ogImage?.length ?? 0) > 0);
          assert.ok((result.ogImage?.length ?? 0) <= 10);
          assert.deepStrictEqual((result.ogUrl), 'https://detail.tmall.com/item.htm?id=605258110430');
          assert.deepStrictEqual((result.charset), 'gbk');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/tmall');
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual((result.ogType), 'website');
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
              'ogType',
              'favicon',
              'charset',
              'ogDescription',
              'ogImage',
              'ogTitle',
              'ogUrl',
              'requestUrl',
              'success',
              ].sort(),
          );;
          assert.ok(((response)) instanceof Response);
        });
    });

    it('weibo', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/weibo' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.publisher), '微博');
          assert.deepStrictEqual((result.ogTitle), '得州883家幼儿园染疫 华盛顿大学中招... 来自美国侨报网 - 微博');
          assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
          assert.deepStrictEqual((result.ogDescription), '【得州883家幼儿园染疫 华盛顿大学“中招”】新冠肺炎疫情下，家长们担心把孩子送回校园是否安全。在得克萨斯州，托儿所的确诊病例增长速度明显变快了，据官方统计，该州有883家托儿所出现了新冠肺炎病例，441名儿...');
          assert.deepStrictEqual((result.ogImage?.length), 10);
          assert.deepStrictEqual((result.charset), 'utf-8');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/weibo');
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual((result.ogUrl), 'https://jshemas.github.io/openGraphScraperPages/weibo');
          assert.deepStrictEqual((result.ogType), 'website');
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
              'ogType',
              'favicon',
              'charset',
              'ogDescription',
              'ogImage',
              'ogTitle',
              'ogUrl',
              'requestUrl',
              'success',
              'publisher',
              ].sort(),
          );;
          assert.ok(((response)) instanceof Response);
        });
    });

    it('xinhuanet', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/xinhuanet' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.ogTitle), '\n中共中央办公厅转发《中央宣传部、中央组织部关于认真组织学习〈习近平谈治国理政〉第三卷的通知》-新华网\n');
          assert.deepStrictEqual((result.ogDescription), '中共中央办公厅转发《中央宣传部、中央组织部关于认真组织学习〈习近平谈治国理政〉第三卷的通知》\n---近日，中共中央办公厅转发了《中央宣传部、中央组织部关于认真组织学习〈习近平谈治国理政〉第三卷的通知》，并发出通知，要求各地区各部门结合实际认真贯彻落实。');
          assert.ok(Array.isArray(result.ogImage));
          assert.ok((result.ogImage?.length ?? 0) > 0);
          assert.ok((result.ogImage?.length ?? 0) <= 10);
          assert.deepStrictEqual((result.charset), 'utf-8');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/xinhuanet');
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
          assert.deepStrictEqual((result.ogDate), '2020-07-08 18:00:55');
          assert.deepStrictEqual((result.ogUrl), 'https://jshemas.github.io/openGraphScraperPages/xinhuanet');
          assert.deepStrictEqual((result.ogType), 'website');
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
              'ogType',
              'charset',
              'favicon',
              'ogDate',
              'ogDescription',
              'ogImage',
              'ogTitle',
              'ogUrl',
              'requestUrl',
              'success',
              ].sort(),
          );;
          assert.ok(((response)) instanceof Response);
        });
    });

    it('zhanqi', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/zhanqi' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.publisher), 'zhanqi.tv');
          assert.deepStrictEqual((result.ogTitle), 'Qq0517_UkzUkw的英雄联盟直播间_Qq0517_UkzUkw视频_游戏直播 - zhanqi.tv');
          assert.deepStrictEqual((result.ogImage?.length), 10);
          assert.deepStrictEqual((result.charset), 'utf-8');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/zhanqi');
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
          assert.deepStrictEqual((result.ogDate), '剩余时间 05:05 开奖人数100人 已有2000人参与派奖 复制口令 粘贴发送 复制成功');
          assert.deepStrictEqual((result.ogVideo), [{
            url: 'https://603ulclsqv10nul35ig0npaqrdwj.dwion.com/dlhdl-cdn.zhanqi.tv/zqlive/282636_QUZqw_360p.flv?k=d003f37d3b847856927ea3b1ecdbc241&t=5f066e18&playNum=56919235185&gId=1708811564&ipFrom=1&clientIp=&fhost=h5&platform=128',
            secureUrl: 'https://603ulclsqv10nul35ig0npaqrdwj.dwion.com/dlhdl-cdn.zhanqi.tv/zqlive/282636_QUZqw_360p.flv?k=d003f37d3b847856927ea3b1ecdbc241&t=5f066e18&playNum=56919235185&gId=1708811564&ipFrom=1&clientIp=&fhost=h5&platform=128',
          }]);
          assert.deepStrictEqual((result.ogUrl), 'https://jshemas.github.io/openGraphScraperPages/zhanqi');
          assert.deepStrictEqual((result.ogType), 'website');
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
              'ogType',
              'charset',
              'favicon',
              'ogDate',
              'ogImage',
              'ogVideo',
              'ogTitle',
              'ogUrl',
              'requestUrl',
              'success',
              'publisher',
              ].sort(),
          );;
          assert.ok(((response)) instanceof Response);
        });
    });

    it('abehiroshi', function () {
      return ogs({ url: 'https://jshemas.github.io/openGraphScraperPages/abehiroshi' })
        .then(function (data) {
          const { error, result, response } = data;
          console.log('error:', error);
          console.log('result:', result);
          assert.deepStrictEqual((error), false);
          assert.deepStrictEqual((result.ogTitle), '阿部寛のホームページ');
          assert.deepStrictEqual((result.charset), 'Shift_JIS');
          assert.deepStrictEqual((result.requestUrl), 'https://jshemas.github.io/openGraphScraperPages/abehiroshi');
          assert.deepStrictEqual((result.success), true);
          assert.deepStrictEqual((result.favicon), 'https://jshemas.github.io/favicon.ico');
          assert.deepStrictEqual((result.ogUrl), 'https://jshemas.github.io/openGraphScraperPages/abehiroshi');
          assert.deepStrictEqual((result.ogType), 'website');
          assert.deepStrictEqual(
            Object.keys((result)).sort(),
            [
              'ogType',
              'charset',
              'favicon',
              'ogTitle',
              'ogUrl',
              'requestUrl',
              'success',
              ].sort(),
          );;
          assert.ok(((response)) instanceof Response);
        });
    });
  });

  // github ci is failing on this test, skipping for now
  it.skip('velog - ByteString issues with URL', { timeout: 30000 }, function () {
    return ogs({ url: 'https://velog.io/@skynet/직사각형의-넓이는-왜-가로세로일까', timeout: 30 })
      .then(function (data) {
        const { error, result, response } = data;
        console.log('error:', error);
        console.log('result:', result);
        assert.deepStrictEqual((error), false);
        assert.deepStrictEqual((result.ogUrl), 'https://velog.io/@skynet/%EC%A7%81%EC%82%AC%EA%B0%81%ED%98%95%EC%9D%98-%EB%84%93%EC%9D%B4%EB%8A%94-%EC%99%9C-%EA%B0%80%EB%A1%9C%EC%84%B8%EB%A1%9C%EC%9D%BC%EA%B9%8C');
        assert.deepStrictEqual((result.ogType), 'article');
        assert.deepStrictEqual((result.ogTitle), '직사각형의 넓이는 왜 가로×세로일까?');
        assert.deepStrictEqual((result.ogDescription), '제목의 질문에 말문이 막혔다면 한 번 읽어보세요.');
        assert.deepStrictEqual((result.twitterCard), 'summary_large_image');
        assert.deepStrictEqual((result.twitterTitle), '직사각형의 넓이는 왜 가로×세로일까?');
        assert.deepStrictEqual((result.twitterDescription), '제목의 질문에 말문이 막혔다면 한 번 읽어보세요.');
        assert.deepStrictEqual((result.articleAuthor), ['https://velog.io/@skynet/posts']);
        assert.deepStrictEqual((result.articleModifiedTime), '2026-12-20T00:34:42.909Z');
        assert.deepStrictEqual((result.articlePublishedTime), '2024-07-14T14:02:06.490Z');
        assert.deepStrictEqual((result.articleTag), [ 'math' ]);
        assert.deepStrictEqual((result.author), 'computerphilosopher');
        assert.deepStrictEqual((result.ogImage), [
          {
            url: 'https://velog.velcdn.com/images/skynet/post/d0f53ddc-9f62-4fc9-90e8-9f9f344e0d49/image.png',
            type: 'png',
          },
        ]);
        assert.deepStrictEqual((result.twitterImage), [
          {
            url: 'https://velog.velcdn.com/images/skynet/post/d0f53ddc-9f62-4fc9-90e8-9f9f344e0d49/image.png',
          },
        ]);
        assert.deepStrictEqual((result.favicon), '/favicon.ico');
        assert.deepStrictEqual((result.charset), 'utf-8');
        assert.ok(Array.isArray((result.jsonLD)) && Object.keys((result.jsonLD)).length > 0);
        assert.deepStrictEqual((result.ogDate), '2024-07-14T14:02:06.490Z');
        assert.deepStrictEqual((result.ogLocale), 'ko_KR');
        assert.deepStrictEqual((result.ogSiteName), 'velog');
        assert.deepStrictEqual((result.requestUrl), 'https://velog.io/@skynet/직사각형의-넓이는-왜-가로세로일까');
        assert.deepStrictEqual((result.success), true);
        assert.deepStrictEqual(
          Object.keys((result)).sort(),
          [
            'articleAuthor',
            'articleModifiedTime',
            'articlePublishedTime',
            'articleTag',
            'author',
            'charset',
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
            'twitterCard',
            'twitterDescription',
            'twitterImage',
            'twitterTitle',
            ].sort(),
        );;
        assert.ok(((response)) instanceof Response);
      });
  });
});
