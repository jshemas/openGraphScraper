import type { OgObject } from './types';
type PaymentValidationField = 'paymentCurrency' | 'paymentAmount' | 'paymentStatus' | 'paymentSuccessUrl';
/** Returns the names of invalid, present beta payment fields without modifying the result. */
export default function validatePayment(result: OgObject): PaymentValidationField[];
export {};
