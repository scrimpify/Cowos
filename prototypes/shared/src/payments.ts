// C41: the ways a customer can pay through the tenant's own Razorpay account. The tenant turns each on or off in
// Tenant Admin → Customer payments; the booking app's Pay screen lists the ones that are on.
import type { Db } from './types';

export const PAY_METHODS: { key: string; hint: string }[] = [
  { key: 'UPI', hint: 'Google Pay, PhonePe, Paytm, BHIM or any UPI app' },
  { key: 'Card', hint: 'Debit or credit card, RuPay, Visa, Mastercard, Amex' },
  { key: 'Netbanking', hint: 'All major banks' },
  { key: 'Wallet', hint: 'Paytm, PhonePe, Amazon Pay and others' },
  { key: 'EMI', hint: 'Card or cardless EMI, for larger amounts' },
  { key: 'Pay later', hint: 'Simpl, LazyPay and others' },
];

export function payMethodsFor(db: Db) {
  const on = db.tenant.payMethods;
  return PAY_METHODS.filter((m) => !on || on.includes(m.key));
}
