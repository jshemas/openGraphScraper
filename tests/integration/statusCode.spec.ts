import { expect } from 'chai';

import ogs from '../../index';

describe('statusCode', function () {
  context('when the site returns', function () {
    it('403', function () {
      return ogs({ url: 'https://ab-as-httpstatus-app1.azurewebsites.net/403' })
        .then(function () {
          expect().fail('this should not happen');
        })
        .catch(function ({ error, result, response }) {
          console.log('error:', error);
          console.log('result:', result);
          expect(error).to.be.eql(true);
          expect(result.success).to.be.eql(false);
          expect(result.requestUrl).to.be.eql('https://ab-as-httpstatus-app1.azurewebsites.net/403');
          expect(result.error).to.eql('403 Forbidden');
          expect(result.errorDetails.toString()).to.eql('Error: 403 Forbidden');
          expect(result).to.have.all.keys(
            'error',
            'errorDetails',
            'requestUrl',
            'success',
          );
          expect(response).to.eql(undefined);
        });
    });

    it('500', function () {
      return ogs({ url: 'https://ab-as-httpstatus-app1.azurewebsites.net/500' })
        .then(function () {
          expect().fail('this should not happen');
        })
        .catch(function ({ error, result, response }) {
          console.log('error:', error);
          console.log('result:', result);
          expect(error).to.be.eql(true);
          expect(result.success).to.be.eql(false);
          expect(result.requestUrl).to.be.eql('https://ab-as-httpstatus-app1.azurewebsites.net/500');
          expect(result.error).to.eql('500 Internal Server Error');
          expect(result.errorDetails.toString()).to.eql('Error: 500 Internal Server Error');
          expect(result).to.have.all.keys(
            'error',
            'errorDetails',
            'requestUrl',
            'success',
          );
          expect(response).to.eql(undefined);
        });
    });
  });
});
