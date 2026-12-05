import { expect } from 'chai';

import fields from '../../lib/fields';

describe('meta field definitions', function () {
  it('contains valid, unique property definitions', function () {
    expect(fields.length).to.be.greaterThan(100);

    const properties = new Set<string>();
    fields.forEach((field) => {
      expect(field.property).to.be.a('string').and.not.empty;
      expect(field.property).to.equal(field.property.trim());
      expect(field.fieldName).to.be.a('string').and.not.empty;
      expect(field.multiple).to.be.a('boolean');
      expect(properties.has(field.property), `duplicate property: ${field.property}`).to.equal(false);
      properties.add(field.property);
    });
  });

  it('maps representative scalar fields to their result names', function () {
    expect(fields).to.deep.include({
      multiple: false,
      property: 'og:title',
      fieldName: 'ogTitle',
    });
    expect(fields).to.deep.include({
      multiple: false,
      property: 'twitter:card',
      fieldName: 'twitterCard',
    });
    expect(fields).to.deep.include({
      multiple: false,
      property: 'article:author',
      fieldName: 'articleAuthor',
    });
    expect(fields).to.deep.include({
      multiple: false,
      property: 'al:ios:url',
      fieldName: 'alIosUrl',
    });
    expect(fields).to.deep.include({
      multiple: false,
      property: 'fb:app_id',
      fieldName: 'fbAppId',
    });
  });

  it('marks array-backed fields as multiple', function () {
    expect(fields).to.deep.include({
      multiple: true,
      property: 'og:image',
      fieldName: 'ogImageProperty',
    });
    expect(fields).to.deep.include({
      multiple: true,
      property: 'og:locale:alternate',
      fieldName: 'ogLocaleAlternate',
    });
    expect(fields).to.deep.include({
      multiple: true,
      property: 'music:song:url',
      fieldName: 'musicSongUrl',
    });
  });
});
