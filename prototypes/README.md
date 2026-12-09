# Cowos prototypes

Working prototypes with mock data (React + TypeScript, no backend). Each app reads and writes one shared mock database in the browser (`shared/`), so a booking made in the booking app shows up in the Tenant Admin.

| App | Folder | Dev | Demo sign-in |
|-----|--------|-----|--------------|
| Tenant Admin | `tenant-admin/` | `npm run admin` (port 5173) | Suresh Kumar, see the demo accounts box on the sign-in page |
| Customer booking app | `booking-app/` | `npm run booking` (port 5174) | Ananya Rao, mobile 98480 11223, code 123456 |

Dev servers on different ports each keep their own copy of the data (browser storage is per origin). To see both apps on one shared database, run `npm run demo`, which builds both and serves them at `http://localhost:5180/admin/` and `http://localhost:5180/booking/`.

`npm run typecheck` checks both apps. Both have "Reset demo data" (Tenant Admin top-right menu, booking app Profile page).
