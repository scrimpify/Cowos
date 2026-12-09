# C4. Payments: Razorpay Route (split settlement) → tenant's own Razorpay account via OAuth

> Cowos requirements change record · original recommendation, pack v0.1 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Original question:** Tenant's own keys, or Razorpay Route for split settlements?

**Problem with Route:** Route is built for marketplaces that collect money and split it. With 0% commission there is nothing to split. Using Route puts SSPL in the money flow: SSPL becomes responsible for refunds, chargebacks, disputes and settlement reconciliation for every tenant, and needs linked-account KYC for each tenant. That brings regulatory and operational load with no benefit.

**Problem with pasting API keys:** Works, but tenants paste secrets into a form (support burden, leaked keys, keys rotate and break silently).

**Better:**
1. **Primary: Razorpay Partner OAuth ("Connect with Razorpay").** Cowos registers as a Razorpay Technology Partner. The tenant clicks "Connect Razorpay", logs into their own Razorpay account, approves access. Cowos gets a scoped token to create orders and refunds on the tenant's account. Money settles directly to the tenant's bank. The tenant's Razorpay KYC covers the merchant.
2. **Fallback: API key + secret**, stored encrypted with AWS KMS, for tenants whose account can't use OAuth.
3. **Offline payments:** front desk can record cash, bank transfer or UPI received outside the gateway. Monthly members in India often pay this way. Without it, tenants keep a second spreadsheet and churn.
4. **Phase 2:** add a second gateway (Cashfree or PhonePe PG) behind the same `IPaymentGateway` interface.

Cowos uses Razorpay Checkout (hosted/modal). Card data never touches Cowos servers, so PCI-DSS scope stays at SAQ-A level.

SSPL's own platform billing (tenant pays its server invoice and tops up its notification wallet) uses SSPL's own Razorpay account: a payment link per monthly server invoice, or optional UPI Autopay / e-mandate with a ₹5,000 per-tenant maximum and the RBI pre-debit notice (Pricing Rule #5). It ships at launch (P1).

Affects: 04 SRS (FR-TA-PAY, FR-BA-PAY), 08 Architecture, 11 Integrations.
