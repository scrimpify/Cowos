# C7. Booking modes: not everything should be "Book and pay now"

> Cowos requirements change record · original recommendation, pack v0.1 · [All changes](README.md) · [Pack start](../00-start-here.md)

Generic booking software assumes every product is bought instantly. Coworking is different:

| Product | How it actually sells | Default Cowos booking mode |
|---------|----------------------|----------------------------|
| Day pass / hot desk (day) | Impulse, same day | Instant Book + pay |
| Meeting room (hourly) | Planned, often by members | Instant Book + pay, or use member credits |
| Event space | Needs approval, custom setup | Request to Book (tenant approves, then customer pays) |
| Dedicated desk (monthly) | Tour, then commit | Enquire / Book a Tour, or Request to Book |
| Private cabin (monthly) | Tour, quote, agreement, deposit | Enquire / Book a Tour (lead goes to CRM) |
| Virtual office | KYC documents, agreement | Apply online + upload KYC, tenant approves, then pay |

"Book a Tour" is the single highest-value call to action on a coworking website. The MVP includes lead capture and a simple lead pipeline because most of a tenant's revenue (cabins, dedicated desks) comes through it, even though it isn't instant booking.
