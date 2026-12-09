# C11. Things missing from the brief that coworking tenants will ask for in week one

> Cowos requirements change record · original recommendation, pack v0.1 · [All changes](README.md) · [Pack start](../00-start-here.md)

These are added to the requirements:
- **Customer companies (B2B):** a company account with multiple team members, one GSTIN, consolidated monthly invoice. Corporates need the GSTIN on the invoice to claim input tax credit. Without it they won't pay through the app.
- **Memberships with credits:** e.g. "Dedicated Desk ₹7,000/month includes 5 meeting room hours". Credits are consumed by bookings.
- **Security deposits** for monthly plans (recorded, refundable).
- **Check-in** (QR code or front-desk tap) for day passes and meeting rooms, plus no-show marking.
- **Lead and tour pipeline** (see C7).
- **Holidays and blackout dates** per location.
- **Offline payment recording** (see C4).
- **Credit notes** for refunds after an invoice is issued (GST requires it; a deleted or edited invoice is not compliant).
- **Customer GSTIN validation** and correct place of supply. For services tied to immovable property, the place of supply is the property's location, so most invoices are CGST + SGST. Confirm with a tax advisor.
- **Exports** (bookings, customers, invoices to CSV/Excel) because accountants will ask.
