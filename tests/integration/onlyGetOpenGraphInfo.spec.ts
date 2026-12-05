import { expect } from 'chai';

import ogs from '../../index';

describe('onlyGetOpenGraphInfo', function () {
  it('should only get open graph info', function () {
    return ogs({
      url: 'https://justinjackson.ca/words.html',
      onlyGetOpenGraphInfo: true,
    }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      expect(error).to.be.eql(false);
      expect(result.ogTitle).to.eql(undefined);
      expect(result.ogDescription).to.eql(undefined);
      expect(result.ogImage).to.eql(undefined);
      expect(result.requestUrl).to.be.eql('https://justinjackson.ca/words.html');
      expect(result.success).to.be.eql(true);
      expect(result).to.have.all.keys(
        'requestUrl',
        'success',
      );
      expect(response).to.be.an('Response');
    });
  });

  it('should get all open graph info', function () {
    return ogs({
      url: 'https://justinjackson.ca/words.html',
      onlyGetOpenGraphInfo: false,
    }).then(function ({ error, result, response }) {
      console.log('error:', error);
      console.log('result:', result);
      expect(error).to.be.eql(false);
      expect(result.ogTitle).to.be.eql('Words');
      expect(result.ogLocale).to.be.eql('en');
      expect(result.requestUrl).to.be.eql('https://justinjackson.ca/words.html');
      expect(result.charset).to.be.eql('UTF-8');
      expect(result.success).to.be.eql(true);
      expect(result).to.have.all.keys(
        'charset',
        'ogLocale',
        'ogTitle',
        'requestUrl',
        'success',
      );
      expect(response).to.be.an('Response');
    });
  });
});
