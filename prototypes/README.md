# Cowos prototypes

Working prototypes with mock data (React + TypeScript, no backend). Each app reads and writes one shared mock database in the browser (`shared/`), so a booking made in the booking app shows up in the Tenant Admin.

| App | Folder | Dev | Demo sign-in |
|-----|--------|-----|--------------|
| Tenant Admin | `tenant-admin/` | `npm run admin` (port 5173) | Suresh Kumar, see the demo accounts box on the sign-in page |
| Customer booking app | `booking-app/` | `npm run booking` (port 5174) | Ananya Rao, mobile 98480 11223, code 123456 |

Sign-up and sign-in follow SSPL's "Best Practices of Signup and Login Page Building" deck. Tenant Admin: sign-in at `#/`, owner sign-up at `#/signup` (add `?ref=workloft` for a referral), staff invitation at `#/invite/<staff id>`. Booking app: signed-out customers see only the sign-in page (`#/signin`, `#/signup`); a pass link (`#/pass/…`) still opens. The tenant designs that page in Tenant Admin, Website, Sign-in tab (layout, photos, words, what Create account asks), and it goes live on Publish. Every code in the prototypes is `123456`.

Dev servers on different ports each keep their own copy of the data (browser storage is per origin). To see both apps on one shared database, run `npm run demo`, which builds both and serves them at `http://localhost:5180/admin/` and `http://localhost:5180/booking/`.

`npm run typecheck` checks both apps. Both have "Reset demo data" (Tenant Admin top-right menu, booking app Profile page).
