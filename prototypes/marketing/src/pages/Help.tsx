import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, Mail, MessageCircle, Search } from 'lucide-react';
import { FeatRef } from '../App';

/* Help centre (FR-MW-010): searchable articles, DNS guides per registrar, Razorpay, GST, and how to buy a domain (no prices, C30). */

type Article = { cat: string; title: string; body: React.ReactNode; words: string };
const dns = (reg: string, where: string): Article => ({
  cat: 'Your domain', title: `Connect a domain bought at ${reg}`, words: `dns domain ${reg} cname record www booking`,
  body: <ol>
    <li>In Tenant Admin, open <b>Website, Address</b> and choose <b>My own domain</b>. Type your domain, like yourspace.in.</li>
    <li>Sign in to {reg} and open {where}.</li>
    <li>Add a <b>CNAME</b> record: name <span className="mono">www</span>, value as shown in Tenant Admin.</li>
    <li>Add a second <b>CNAME</b>: name <span className="mono">booking</span>, value as shown in Tenant Admin.</li>
    <li>Save. Tenant Admin checks every few minutes and shows <b>Live</b> when it works, usually within an hour. SSL is added for you.</li>
  </ol>,
});

const ARTICLES: Article[] = [
  { cat: 'Getting started', title: 'Set up your space in 4 steps', words: 'setup wizard start business city address', body: <ol><li>Sign up with your email, name and mobile.</li><li>Add your business name and city.</li><li>Pick your web address: a free Cowos address or your own domain.</li><li>Choose website or booking app only, then publish.</li></ol> },
  { cat: 'Getting started', title: 'Draw your seat map', words: 'seat map floor plan desk cabin room builder', body: <p>Open <b>Workspaces, Seat maps</b>. Upload your floor plan as a photo or PDF, then paint desks, cabins and rooms over it. Give each seat a type, like open or cubicle, to set its price. Publish the map when it looks right.</p> },
  dns('GoDaddy', 'My Products, your domain, DNS'),
  dns('Hostinger', 'Domains, your domain, DNS / Nameservers'),
  dns('BigRock', 'Manage Domains, your domain, DNS Management'),
  dns('Namecheap', 'Domain List, Manage, Advanced DNS'),
  { cat: 'Your domain', title: 'How to buy a domain', words: 'buy domain register registrar godaddy hostinger bigrock', body: <><p>Cowos never buys domains for you, so the domain stays yours. Any registrar works.</p><ol><li>Go to a registrar such as GoDaddy, Hostinger, BigRock or Namecheap.</li><li>Search for the name you want. A <span className="mono">.in</span> or <span className="mono">.com</span> ending is easiest for customers.</li><li>Buy it in your business's name, with your own email.</li><li>Then follow the guide for your registrar above to connect it.</li></ol><p className="muted">Or skip this: every space gets a free address like yourspace.sites.scrimpifysoftware.com.</p></> },
  { cat: 'Payments', title: 'Connect Razorpay to get paid', words: 'razorpay kyc payments upi bank settlement', body: <ol><li>In Tenant Admin, open <b>Payments, Razorpay KYC</b>.</li><li>Fill in your business and bank details; Razorpay checks them, usually in 2 to 3 working days.</li><li>Until then bookings run in test mode. Once verified, customer payments settle to your bank account.</li></ol> },
  { cat: 'Payments', title: 'GST on your invoices', words: 'gst gstin invoice sac tax', body: <p>Add your GSTIN in <b>Settings, Business details</b>. Every booking then gets a GST invoice with your GSTIN, your invoice numbering and SAC 997212. If you are not registered for GST, invoices show no GST.</p> },
  { cat: 'Your Cowos plan', title: 'How the free trial works', words: 'trial free plan ends', body: <p>The trial is free for your first bookings or days, whichever comes first (see Pricing). Every feature is on. Before it ends we tell you; choose a plan to stay live.</p> },
  { cat: 'Your Cowos plan', title: 'Do you take commission on bookings?', words: 'commission fee share', body: <p>No. Customers pay you directly. Cowos charges your space a plan fee only.</p> },
];

export function Help() {
  const [sp] = useSearchParams();
  const [q, setQ] = useState(sp.get('q') ?? '');
  const [cat, setCat] = useState('All');
  const cats = ['All', ...new Set(ARTICLES.map((a) => a.cat))];
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    return ARTICLES.filter((a) => (cat === 'All' || a.cat === cat) && (!t || `${a.title} ${a.words} ${a.cat}`.toLowerCase().includes(t)));
  }, [q, cat]);

  return (
    <>
      <section className="sec tight">
        <div className="wrap">
          <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Help centre</h1>
          <p className="lead" style={{ margin: '12px 0 24px' }}>Short guides for setting up and running your space on Cowos.</p>
          <div className="search" style={{ maxWidth: 640 }}><Search size={20} aria-hidden /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, for example GoDaddy or Razorpay" aria-label="Search help articles" /></div>
        </div>
      </section>
      <section className="sec white" style={{ paddingTop: 40 }}>
        <div className="wrap helpgrid">
          <div>
            <ul className="cats" aria-label="Categories">{cats.map((c) => <li key={c}><button className={cat === c ? 'on' : ''} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}<span className="small">{c === 'All' ? ARTICLES.length : ARTICLES.filter((a) => a.cat === c).length}</span></button></li>)}</ul>
            <div className="panel" style={{ padding: 18, marginTop: 24 }}>
              <h3>Still stuck?</h3>
              <p className="muted small">We answer on working days, 9:00 to 19:00.</p>
              <div style={{ display: 'grid', gap: 8 }}>
                <a className="btn" href="https://wa.me/919848000000"><MessageCircle size={18} aria-hidden />WhatsApp us</a>
                <a className="btn" href="mailto:help@cowos.scrimpifysoftware.com"><Mail size={18} aria-hidden />Email help</a>
              </div>
            </div>
          </div>
          <div aria-live="polite">
            <p className="muted small" style={{ margin: 0 }}>{hits.length} {hits.length === 1 ? 'article' : 'articles'}{q.trim() ? ` for "${q.trim()}"` : ''}</p>
            {hits.map((a, i) => (
              <details key={a.title} className="article" open={!!q.trim() && i === 0}>
                <summary><span><span className="cat">{a.cat}</span>{a.title}</span><ChevronDown size={20} aria-hidden /></summary>
                <div className="body">{a.body}</div>
              </details>
            ))}
            {hits.length === 0 && <div className="panel" style={{ padding: 22, marginTop: 14 }}><b>No articles match "{q}".</b><p className="muted" style={{ margin: '6px 0 0' }}>Try a shorter word, or <Link to="/demo">ask us on a call</Link>.</p></div>}
          </div>
        </div>
      </section>
      <FeatRef>F01 · FR-MW-010</FeatRef>
    </>
  );
}
