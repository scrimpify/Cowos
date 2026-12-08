# C1. Pricing: a Fixed plan or a Usage plan (metered server usage and notifications in slabs) + 0% commission (decided, D1)

> Cowos requirements change record · decided, D1 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Original:** Charge tenants only for their EC2 cost, shown with a transparent cost breakdown.

**v0.1 recommendation (superseded):** flat monthly plans, because a pass-through charge of ₹100–₹400 per tenant per month cannot fund support, development or sales. One EC2 per tenant was rejected as too expensive (C2).

**Decision (D1, product owner, 2026-11-02, revised 2026-11-04 and again the same day in revision 2; Premise 5):** each tenant chooses two pricing plans the owner chooses between: a **Fixed plan** (one flat monthly fee, unlimited server usage that is not metered for billing, and messages included up to a monthly fair-use allowance per channel) and a **Usage plan** (no monthly fee; server usage and messages metered and priced in slabs like an electricity bill). There are no feature tiers, plan limits or commission: every tenant gets every feature on either plan (Pricing Rule #2). SSPL sets the prices, so they may include a margin. The 2026-11-02 version (an equal share of the AWS bill plus messaging at cost) is replaced.

How the charge works (Pricing Rules #3–#7, #10, #12; full rules in BRD §7):
- **Plans (Rule #12; amended in v0.7 by C23 and C27: SSPL configures the plans in a catalogue, Usage plans only when their flag is on, and at launch SSPL makes the choice for the Owner):** the Owner chooses Fixed or Usage when the tenant becomes Active, and can switch at any time with effect from the 1st of the next month. **Fixed:** one flat monthly fee set by SSPL on the rate card; server usage unlimited and not billed; messages included up to a monthly allowance per channel, then paid from the wallet; the fee is billed in arrears on the monthly invoice, prorated by day only in the first and last month. **Usage:** no fee; the meters and slabs below apply.
- **Meters (Rule #3):** server request units (1 unit = 1,000 page views and API calls on the tenant's website and booking-app hosts, read from CloudFront logs: page views are HTML document requests, API calls are `/api/*` requests; only 2xx and 304 responses count; static files, WAF-blocked requests, SSPL monitoring and Tenant Admin, Super Admin and support traffic are not counted; C2-A1, R21, R22); server storage units (1 unit = 1 GB-month of the tenant's media and files, averaged from daily snapshots); notification units (1 unit = 1 message, metered separately for OTP SMS, other SMS, WhatsApp and email).
- **Slabs (Rule #4):** every meter has its own slab table, applied telescopically. SSPL sets slab boundaries and prices in a Super Admin rate card. A slab price can be ₹0 (a free allowance). Each rate card version takes effect on the 1st of a month. Counts reset at the start of each calendar month in IST.
- **Server invoice (Rule #5):** monthly in arrears, issued on the 1st for the previous month: a Fixed plan line, or (Usage plan) one line per server meter with units and slab breakdown; plus GST; due in 10 days. Paid by Razorpay payment link, or by optional UPI Autopay or e-mandate (₹5,000 per-tenant maximum, RBI pre-debit notice).
- **Notifications (Rule #6):** prepaid wallet. Each message is debited at its channel's slab price for the month-to-date count, in one atomic step with the count (eng R4).
- **Trial (Rule #7):** 14 days; no plan fee and server usage is not billed; notifications need wallet balance.
- **Transparency:** the pricing page shows the current rate card (28A, Rule #5). The billing page shows units per meter, the slab breakdown and a daily month-to-date estimate. The wallet page shows the month-to-date count and current slab per channel.
- **SSPL cost view (Rule #10):** SSPL loads AWS Data Exports (CUR 2.0) from production only to compare its actual AWS and messaging-provider cost with billed revenue each month. CUR is not used to bill tenants.
- **Prices:** the product owner configures the Fixed plan fee and message allowances (13 OQ35) and the slab boundaries and prices (13 OQ21) in the rate card before launch.
- **Timing:** metering, the rate card, server invoices and the wallet ship at launch (P1). Every tenant pays from the end of its trial.

**What "0% commission" means (and doesn't mean):**
- It is a promise from **Cowos to the tenant**: Cowos takes no percentage or per-booking fee from the tenant's booking revenue. The tenant's only charges from Cowos are its plan: the Fixed plan fee (plus wallet messages above the allowance), or its metered server usage and notifications on the Usage plan.
- It says **nothing about what the tenant charges its customers.** Prices, member rates, promo codes, discounts, convenience fees, deposits and whether to pass gateway fees on to customers are all set by the tenant in the Tenant Admin. Cowos never adds its own fee to a customer's bill.
- Payment gateway charges (Razorpay's MDR) are between the tenant and Razorpay. Cowos doesn't mark them up.

**Revenue:** SSPL's revenue is the Fixed plan fees (predictable) plus metered charges from Usage plan tenants and wallet messages, at the prices it sets. The earlier accepted risk that cost-only charges can't fund SSPL (13 R1) no longer applies. Goal G3 compares billed revenue with SSPL's production AWS and messaging-provider cost (CEO-A5, Rule #10).

Affects: 01 Vision, 03 BRD §7, 04 SRS (FR-MW-002/003/004, FR-PL-060/061/062, FR-TA-175/176, FR-SA-020/021), 08 Architecture, 09 Data model, 12 Release plan, 13 Decisions.
