/*
 * Where each prototype app lives. Served together (npm run demo, Vercel) they share one origin
 * under these paths, so they share one mock database. In development each runs on its own port.
 * The real hosts are in docs/designs/2026-12-08-urls-and-domains.md (D25).
 */
export type AppKey = 'admin' | 'booking' | 'site' | 'marketing' | 'ops';

export const APPS: Record<AppKey, { path: string; port: number; realHost: string; name: string }> = {
  marketing: { path: '/marketing/', port: 5175, realHost: 'cowos.scrimpifysoftware.com', name: 'Cowos marketing site' },
  admin: { path: '/admin/', port: 5173, realHost: 'admin.cowos.scrimpifysoftware.com', name: 'Tenant Admin' },
  site: { path: '/site/', port: 5176, realHost: 'lakeside.sites.scrimpifysoftware.com', name: 'Tenant website' },
  booking: { path: '/booking/', port: 5174, realHost: 'lakeside.booking.scrimpifysoftware.com', name: 'Booking app' },
  ops: { path: '/ops/', port: 5177, realHost: 'ops.cowos.scrimpifysoftware.com', name: 'Super Admin' },
};

/** The URL of another prototype app, with an optional hash route such as '#/signup'. */
export function appUrl(app: AppKey, hash = ''): string {
  const devPorts = Object.values(APPS).map((a) => String(a.port));
  const dev = typeof location !== 'undefined' && devPorts.includes(location.port);
  const base = dev ? `${location.protocol}//${location.hostname}:${APPS[app].port}/` : APPS[app].path;
  return base + hash;
}
