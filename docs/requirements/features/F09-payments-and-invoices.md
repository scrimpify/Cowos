# F09 · Payments, invoices and credit notes

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

The tenant's own Razorpay account, offline payments, GST invoices, credit notes and deposits.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Tenant Admin: Payments, invoices, credit notes (was 04 §3.9)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-130 | Connect Razorpay via Partner OAuth; show connected account name/ID, mode (test/live), and connection health; disconnect with warning. While KYC is pending, the payments screen shows "Razorpay: waiting for approval (usually 1–5 days)" with a daily status check; the owner can continue and publish with Book a tour, Request to Book and offline payment. On activation the owner gets a one-tap "Turn on instant booking" (33A). | M | P1 |
| FR-TA-131 | Fallback: enter Razorpay key ID and secret; system validates by a test API call and stores the secret encrypted (KMS); secret never displayed again. **Proposed (00 §C41, OQ78):** The payments screen offers three choices side by side until an account is connected: "I have a Razorpay account" (FR-TA-130 sign-in), "Use API keys" (this requirement; a `rzp_test_` key connects in test mode with a prompt to add live keys) and "I don't have one" (the KYC form through Cowos). Once connected it shows the account, its ID, the key ID if any, the mode and how it was connected, with Disconnect behind a warning. | M | P1 |
| FR-TA-130a | **Proposed v0.7 (00 §C41, OQ78).** Ways customers can pay: one switch per method (UPI, card, netbanking, wallet, EMI, pay later), all on by default, at least one always on. The booking app's Pay screen (FR-BA-052) and Payments tab (FR-BA-055) list only the methods that are on. Customers pay into the tenant's own Razorpay account; Cowos takes 0% and never holds the money. | S | P1 |
| FR-TA-132 | Test mode toggle for previews and demos; live mode required for publish of Instant Book products. | M | P1 |
| FR-TA-133 | Payments list: date, customer, booking, method, amount, gateway fee (from gateway data), status, refund status; filter and export. | M | P1 |
| FR-TA-134 | Record offline payment: method (cash, UPI direct, bank transfer, cheque), reference, date, amount, against booking or invoice. **Clarified 2026-12-17 (prototype):** offered on bookings Awaiting payment, and on a booking that owes a price difference after a move (FR-TA-095). A reference is required for every method except cash; the amount can't be less than what is due. Everything booked in one checkout (00 §C34) is paid together: every part becomes Confirmed and one invoice is made (FR-TA-136). | M | P1 |
| FR-TA-135 | Invoice settings: invoice prefix per location, numbering series per FY (auto-reset 1 April), logo, address, GSTIN, bank details, signature image, footer notes, terms. | M | P1 |
| FR-TA-136 | Invoices generated automatically on payment (or on booking confirmation for credit/offline flows, configurable); B2B invoice when customer/company GSTIN present; Bill of Supply / receipt when tenant has no GSTIN. | M | P1 |
| FR-TA-137 | Credit note on refund or price reduction after invoice, referencing the original invoice. | M | P1 |
| FR-TA-138 | Monthly consolidated invoice for a company (all member bookings in the month). | S | P2 |
| FR-TA-139 | GSTR-1 friendly export (B2B, B2C, credit notes, HSN/SAC summary). | S | P2 |
| FR-TA-140 | Security deposits: record collection, hold, refund with deductions and notes. | S | P1 |
| FR-TA-141 | Record TDS deducted by corporate customers against an invoice. | C | P2 |
| FR-TA-142 | Second gateway option (Cashfree / PhonePe PG). | C | P2 |
| FR-TA-143 | E-invoicing (IRN, QR) through a GSP for eligible tenants. | C | P3 |
| FR-TA-144 | Accounting export / sync to Tally and Zoho Books. | C | P3 |

### Platform services (was 04 §8)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-PL-050 | Payment service: gateway adapter interface; order creation on tenant account; signature verification; webhook ingestion (idempotent, signature-verified, stored raw); reconciliation job comparing gateway payments to bookings daily. | M | P1 |
| FR-PL-052 | Invoice service: numbering with gap-free sequences per series per FY (transactional), PDF generation, storage, regeneration of the same PDF on demand. | M | P1 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E5 · Payment gateway and invoicing -->
**US-5.1 Connect Razorpay** (FR-TA-130, FR-TA-131, FR-TA-007)
As a tenant owner, I want to connect my Razorpay account so that payments come straight to my bank.
- **Given** I have MFA enabled, **when** I click "Connect Razorpay" and approve access on Razorpay, **then** I return to Cowos with status "Connected: Acme Hub LLP (live)" and Instant Book products can be published.
- **Given** I don't have MFA enabled, **when** I click "Connect Razorpay", **then** I'm asked to set up MFA first.
- **Given** my Razorpay KYC is pending, **when** I open Payments, **then** I see "Razorpay: waiting for approval (usually 1–5 days)", I can still publish with Book a tour, Request to Book and offline payment, and my Instant Book products show as "Request" until Razorpay is live; on activation I get a one-tap "Turn on instant booking" (33A).
- **Given** OAuth isn't available for my account, **when** I choose "Use API keys", **then** keys are validated with a test call, the secret is stored encrypted, and only the last 4 characters of the key ID are shown afterwards.

<!-- E5 · Payment gateway and invoicing -->
**US-5.2 GST invoice for a company customer** (FR-TA-136, FR-BA-023)
As a startup admin, I want invoices with my company GSTIN so that my company can claim input tax credit.
- **Given** I belong to company "Byteloom Pvt Ltd" with a valid GSTIN and choose "Bill to company", **when** my payment succeeds, **then** a tax invoice is generated with the tenant's GSTIN, Byteloom's GSTIN and address, SAC 997212, taxable value, CGST 9% + SGST 9% (property in the same state as the tenant registration), and a sequential number in the tenant's series for the FY.

<!-- E5 · Payment gateway and invoicing -->
**US-5.3 Credit note on refund** (FR-TA-137)
As a tenant owner, I want refunds after invoicing to create credit notes so that my GST filings are correct.
- **Given** invoice `WL/26-27/0042` for ₹1,180 exists, **when** a ₹590 refund is processed, **then** credit note `WL-CN/26-27/0007` for ₹590 (₹500 taxable + ₹90 GST) referencing `WL/26-27/0042` is generated, and the original invoice is unchanged.

<!-- E5 · Payment gateway and invoicing -->
**US-5.4 Record an offline payment** (FR-TA-134)
As a front-desk executive, I want to record a cash payment so that the booking is confirmed without online payment.
- **Given** a walk-in customer pays ₹350 cash for a day pass, **when** I create the booking and choose "Record offline payment: Cash", **then** the booking is confirmed, an invoice is generated, the payment appears with method "Cash" and my name as recorder.

<!-- E5 · Payment gateway and invoicing -->
**US-5.5 Set up my invoices** (FR-TA-135, FR-PL-052) · **Draft, not approved**
As an owner, I want my numbering and details on invoices so that my accounts are in order.
- **Given** a prefix `WL` for Madhapur, **when** two invoices are issued at the same moment, **then** they get consecutive numbers with no gap or repeat.
- **Given** 1 April, **when** the first invoice of the year is issued, **then** numbering restarts for the new financial year.
- **Given** I change my logo or footer, **when** I download an old invoice, **then** it is the same as when issued.

<!-- E5 · Payment gateway and invoicing -->
**US-5.6 See payments and test safely** (FR-TA-132, FR-TA-133) · **Draft, not approved**
As an owner, I want a payments list and a test mode so that I can check money and try things without charging.
- **Given** payments this month, **when** I open Payments, **then** each shows date, customer, booking, method, amount, gateway fee, status and refund status, and I can filter and export.
- **Given** test mode, **when** I book in preview, **then** no real money moves, and Instant Book products need live mode before publishing.

<!-- E5 · Payment gateway and invoicing -->
**US-5.7 Manage security deposits** (FR-TA-140 S) · **Draft, not approved**
As an owner, I want to track deposits so that I return the right amount.
- **Given** a ₹5,000 deposit held, **when** I refund it with a ₹500 deduction and a note, **then** ₹4,500 is refunded and both appear on the record.
## Related

