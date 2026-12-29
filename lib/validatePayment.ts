import { isEnum, isFloat, isURL } from './openGraphValidation';
import type { OgObject } from './types';

type PaymentValidationField = 'paymentCurrency' | 'paymentAmount' | 'paymentStatus' | 'paymentSuccessUrl';

// ISO 4217 active codes, published 2026-09-17:
// https://www.six-group.com/en/products-services/financial-information/data-standards.html
const currencies = new Set(`AED AFN ALL AMD AOA ARS AUD AWG AZN BAM BBD BDT BHD BIF BMD BND BOB BOV BRL BSD BTN
BWP BYN BZD CAD CDF CHE CHF CHW CLF CLP CNY COP COU CRC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL
GHS GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IQD IRR ISK JMD JOD JPY KES KGS KHR KMF KPW KRW KWD KYD KZT LAK
LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MXV MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN
PGK PHP PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP STN SVC SYP SZL THB TJS TMT TND
TOP TRY TTD TWD TZS UAH UGX USD USN UYI UYU UYW UZS VED VES VND VUV WST XAD XAF XAG XAU XBA XBB XBC XBD XCD XCG XDR
XOF XPD XPF XPT XSU XTS XUA XXX YER ZAR ZMW ZWG`.split(/\s+/));

/** Returns the names of invalid, present beta payment fields without modifying the result. */
export default function validatePayment(result: OgObject): PaymentValidationField[] {
  const invalid: PaymentValidationField[] = [];
  if (result.paymentCurrency !== undefined && !currencies.has(result.paymentCurrency)) {
    invalid.push('paymentCurrency');
  }
  if (result.paymentAmount !== undefined
    && !isFloat(result.paymentAmount)) {
    invalid.push('paymentAmount');
  }
  if (result.paymentStatus !== undefined && !isEnum(result.paymentStatus, ['PENDING', 'PAID', 'FAILED', 'EXPIRED'])) {
    invalid.push('paymentStatus');
  }
  if (result.paymentSuccessUrl !== undefined
    && !isURL(result.paymentSuccessUrl)) {
    invalid.push('paymentSuccessUrl');
  }
  return invalid;
}
