import type { AuthPageConfig, Brand, Section, SectionType, SiteConfig, ThemeKey } from './types';
import { contrast } from './brand';

export interface ThemeDef {
  key: ThemeKey;
  name: string;
  madeFor: string;
  hero: 'overlay' | 'split';
  spaces: 'grid' | 'rows' | 'list';
  density: 'tight' | 'normal' | 'airy';
  radius: number;
  primaryAction: string;
  order: SectionType[];
  fonts: [string, string];
}

/** The theme registry (pack 08): a theme is added here, never named inside an app. */
export const THEMES: Record<ThemeKey, ThemeDef> = {
  loft: { key: 'loft', name: 'Loft', madeFor: 'Creative and maker spaces: studios, workshops, big open rooms.', hero: 'overlay', spaces: 'grid', density: 'normal', radius: 0, primaryAction: 'Book a desk',
    order: ['header', 'hero', 'about', 'spaces', 'gallery', 'amenities', 'testimonials', 'faq', 'location', 'contact', 'cta', 'footer'], fonts: ['loft-a', 'loft-b'] },
  metro: { key: 'metro', name: 'Metro', madeFor: 'Business-district and tech-park spaces selling desks and meeting rooms by the hour or day.', hero: 'split', spaces: 'rows', density: 'tight', radius: 6, primaryAction: 'Book now',
    order: ['header', 'hero', 'spaces', 'amenities', 'about', 'location', 'faq', 'testimonials', 'gallery', 'contact', 'cta', 'footer'], fonts: ['metro-a', 'metro-b'] },
  courtyard: { key: 'courtyard', name: 'Courtyard', madeFor: 'Boutique, neighbourhood and wellness-led spaces.', hero: 'overlay', spaces: 'list', density: 'airy', radius: 10, primaryAction: 'Visit us',
    order: ['header', 'hero', 'about', 'gallery', 'amenities', 'spaces', 'testimonials', 'location', 'faq', 'contact', 'cta', 'footer'], fonts: ['courtyard-a', 'courtyard-b'] },
  campus: { key: 'campus', name: 'Campus', madeFor: 'Startup and community hubs selling memberships and day passes.', hero: 'split', spaces: 'grid', density: 'normal', radius: 10, primaryAction: 'Join the community',
    order: ['header', 'hero', 'spaces', 'testimonials', 'amenities', 'about', 'gallery', 'faq', 'location', 'contact', 'cta', 'footer'], fonts: ['campus-a', 'campus-b'] },
  suite: { key: 'suite', name: 'Suite', madeFor: 'Managed offices, private cabins and virtual offices sold through tours.', hero: 'split', spaces: 'list', density: 'airy', radius: 3, primaryAction: 'Book a tour',
    order: ['header', 'hero', 'spaces', 'about', 'gallery', 'contact', 'location', 'faq', 'testimonials', 'cta', 'footer'], fonts: ['suite-a', 'suite-b'] },
};

export const SECTION_META: Record<SectionType, { label: string; job: string; locked?: boolean }> = {
  header: { label: 'Header', job: 'Logo, menu and one call to action.', locked: true },
  hero: { label: 'Hero', job: 'Say where and for whom, with one action.' },
  about: { label: 'About', job: 'What is different here (60 words at most).' },
  amenities: { label: 'Amenities', job: 'What is included, from your amenity list.' },
  spaces: { label: 'Spaces and pricing', job: 'What people can book, from your products.' },
  gallery: { label: 'Gallery', job: 'Real photos of the space.' },
  testimonials: { label: 'Testimonials', job: 'Up to 3 short quotes.' },
  faq: { label: 'FAQ', job: 'Short answers (40 words at most).' },
  location: { label: 'Location', job: 'Where you are and how to get there.' },
  contact: { label: 'Contact form', job: 'Let visitors write to you.' },
  cta: { label: 'Call to action band', job: 'One action, 8 words at most.' },
  footer: { label: 'Footer', job: 'Links, contact and social.', locked: true },
};

export const BANNED = ['vibrant', 'unlock', 'all-in-one', 'welcome to'];

export const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

const base = (type: SectionType, content: Section['content']): Section => ({ id: `sec-${type}`, type, enabled: true, style: {}, content });

export function defaultSite(brandName = 'Lakeside Cowork', area = 'Madhapur'): SiteConfig {
  return {
    theme: 'metro',
    seoTitle: `Coworking in ${area} | ${brandName}`,
    seoDescription: `Hot desks, private cabins and meeting rooms in ${area}, Hyderabad. Book online by the day or month.`,
    analyticsId: '',
    auth: defaultAuthPage(),
    sections: THEMES.metro.order.map((type) => {
      switch (type) {
        case 'header': return base(type, { ctaLabel: 'Book now', ctaTarget: 'Book' });
        case 'hero': return base(type, { h1: `Coworking in ${area} for teams that like quiet`, sub: 'Pick your desk on the map and pay by UPI.', primaryCta: 'Book a desk', secondaryCta: 'Book a tour', proof: 'Day passes from ₹400 + GST', image: '', imageAlt: '' });
        case 'about': return base(type, { heading: 'A calm floor by the lake', body: 'Forty desks, two meeting rooms and four lockable cabins. Fibre internet, filter coffee and a front desk that knows your name. No contracts for day passes.' });
        case 'amenities': return base(type, { heading: 'Included with your desk' });
        case 'spaces': return base(type, { heading: 'Spaces and prices', showPrices: true, productIds: [] });
        case 'gallery': return base(type, { heading: 'Inside the space', images: [] });
        case 'testimonials': return base(type, { heading: 'What members say', items: [{ name: 'Ananya Rao', role: 'Founder, Pixelforge', quote: 'I pick the same window seat every morning and it is always mine.', rating: 5 }, { name: 'Meera Iyer', role: 'Lumen Labs', quote: 'Booking a meeting room takes less time than finding the Wi-Fi password.', rating: 5 }] });
        case 'faq': return base(type, { heading: 'Questions', items: [{ q: 'Can I try a day first?', a: 'Yes. Day passes need no contract. Pick a desk and pay by UPI.' }, { q: 'Is GST included?', a: 'Prices show + GST. The total is clear before you pay.' }, { q: 'Do you have parking?', a: 'Yes, paid parking at ₹50 a day.' }] });
        case 'location': return base(type, { heading: 'Find us', directions: 'Five minutes from Madhapur metro. Take the lift to the 3rd floor.' });
        case 'contact': return base(type, { heading: 'Write to us', fields: { name: true, phone: true, email: true, company: false, interest: true, message: true } });
        case 'cta': return base(type, { text: 'See a desk for yourself', button: 'Book a tour' });
        case 'footer': return base(type, { text: 'Lakeside Cowork, Lakeview Plaza, Madhapur, Hyderabad.', links: [{ label: 'Privacy', href: '#' }, { label: 'Terms', href: '#' }], instagram: '', linkedin: '', whatsapp: '98480 10101', phone: '98480 10101', email: 'hello@lakeside.example' });
      }
    }),
  };
}

/** The booking app's sign-in page before the owner changes anything. */
export function defaultAuthPage(): AuthPageConfig {
  return {
    layout: 'split',
    images: [
      { src: 'images/hall.jpg', alt: 'Open desks by tall windows' },
      { src: 'images/room-1.jpg', alt: 'Meeting room with a long table' },
      { src: 'images/lounge-1.jpg', alt: 'Quiet corner with a plant' },
    ],
    headline: 'Your desk is waiting',
    welcome: 'Book desks, cabins and meeting rooms in a minute. Your passes and GST invoices stay in one place.',
    points: ['Pick your seat on the map', 'Pay by UPI or card', 'GST invoice for every booking'],
    askEmail: 'optional',
    askCompany: false,
  };
}
/** Older saved sites have no sign-in page yet: fall back to the default. */
export const authPageOf = (site?: SiteConfig): AuthPageConfig => ({ ...defaultAuthPage(), ...(site?.auth ?? {}) });

/** Switching theme keeps all content; only section order and styling change (FR-TA-021). */
export function applyTheme(site: SiteConfig, theme: ThemeKey): SiteConfig {
  const order = THEMES[theme].order;
  const rank = (t: SectionType) => { const i = order.indexOf(t); return i < 0 ? 99 : i; };
  return { ...site, theme, sections: [...site.sections].sort((a, b) => rank(a.type) - rank(b.type)) };
}

export interface Check { ok: boolean; level: 'block' | 'warn'; text: string }

/** Pre-publish checks (FR-TA-041, FR-TA-033, FR-TA-024, 23A contrast). */
export function siteChecks(brand: Brand, site: SiteConfig): Check[] {
  const sec = (t: SectionType) => site.sections.find((s) => s.type === t);
  const hero = sec('hero'), header = sec('header'), footer = sec('footer');
  const out: Check[] = [];
  out.push({ ok: !!hero?.enabled && words(hero.content.h1 ?? '') > 0 && words(hero.content.h1) <= 12, level: 'block', text: 'Hero headline is there and has at most 12 words' });
  out.push({ ok: !!hero?.content.primaryCta?.trim() || !!header?.content.ctaLabel?.trim(), level: 'block', text: 'One primary action (Book or Tour) is set' });
  out.push({ ok: !!header?.enabled && !!footer?.enabled, level: 'block', text: 'Header and footer are on' });
  out.push({ ok: !hero?.content.image || !!hero.content.imageAlt?.trim(), level: 'block', text: 'Hero photo has alt text' });
  const gal = sec('gallery');
  out.push({ ok: !gal?.enabled || (gal.content.images ?? []).every((i: { alt: string }) => i.alt?.trim()), level: 'block', text: 'Every gallery photo has alt text' });
  const auth = authPageOf(site);
  out.push({ ok: auth.images.every((i) => i.alt?.trim()), level: 'block', text: 'Every booking app sign-in photo has alt text' });
  out.push({ ok: words(auth.headline) > 0 && words(auth.headline) <= 8, level: 'warn', text: 'Booking app sign-in headline has 1 to 8 words' });
  out.push({ ok: !!sec('spaces')?.enabled, level: 'warn', text: 'A spaces and pricing section is on so visitors can book' });
  out.push({ ok: contrast(brand.primary, brand.background) >= 3, level: 'warn', text: `Brand colour on your background is ${contrast(brand.primary, brand.background).toFixed(1)}:1 (needs 3:1 for buttons)` });
  const hero_ = hero?.content ?? {};
  const hit = BANNED.find((b) => [hero_.h1, hero_.sub, sec('about')?.content.body].join(' ').toLowerCase().includes(b));
  out.push({ ok: !hit, level: 'warn', text: hit ? `The word "${hit}" is on the banned list` : 'No banned phrases in your copy' });
  out.push({ ok: words(sec('about')?.content.body ?? '') <= 60, level: 'warn', text: 'About text is 60 words or fewer' });
  return out;
}
