// The start page that links to every prototype, and the path each app is served at.
// Used by serve.mjs (npm run demo) and build-site.mjs (Vercel).
export const apps = { '/marketing': 'marketing', '/admin': 'tenant-admin', '/site': 'tenant-site', '/booking': 'booking-app', '/ops': 'super-admin' };

const row = (href, name, host, note) => `<li><a href="${href}"><b>${name}</b></a><span>${host}</span><small>${note}</small></li>`;
export const home = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Cowos prototypes</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:640px;margin:48px auto;padding:0 16px;color:#17201D}h1{font-size:26px;margin:0 0 4px}
ul{list-style:none;padding:0;margin:24px 0}li{display:grid;gap:2px;padding:14px 0;border-bottom:1px solid #E7E3DA}a{color:#0F766E;font-size:18px}span{font:13px ui-monospace,monospace;color:#5E6A65}small{color:#5E6A65}</style>
<h1>Cowos prototypes</h1><p>All five apps share one mock database in this browser. Open two side by side: a change in one shows in the other.</p><ul>
${row('/marketing/', 'Cowos marketing site', 'cowos.scrimpifysoftware.com', 'Sprint 2 · P4. Pricing, Book a demo, and "Start free trial" into owner sign-up.')}
${row('/admin/', 'Tenant Admin', 'admin.cowos.scrimpifysoftware.com', 'Sprint 1 · P1. Sign in as Suresh, see the demo accounts box.')}
${row('/site/', 'Tenant website', 'lakeside.sites.scrimpifysoftware.com', 'Sprint 2 · P3. The published site from the website builder, in any of the five themes.')}
${row('/booking/', 'Booking app', 'lakeside.booking.scrimpifysoftware.com', 'Sprint 1 · P2. Customer 98480 11223, code 123456.')}
${row('/ops/', 'Super Admin', 'ops.cowos.scrimpifysoftware.com', 'Sprint 2 · P5. SSPL staff, see the sign-in page.')}
</ul>`;
