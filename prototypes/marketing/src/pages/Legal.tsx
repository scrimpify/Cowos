import { Link, useParams } from 'react-router-dom';
import { FeatRef } from '../App';

/* About and legal pages (FR-MW-001). Placeholder text for the prototype: the real wording comes from SSPL's lawyers. */

const DOCS: Record<string, { title: string; parts: [string, string][] }> = {
  about: { title: 'About SSPL', parts: [['Who we are', 'Scrimpify Software Private Limited (SSPL) builds Cowos in Hyderabad, for independent coworking spaces across India.'], ['What we believe', 'Your bookings are yours. We charge a plan fee for the software and never take a share of what your customers pay you.']] },
  terms: { title: 'Terms of service', parts: [['Sample text', 'This prototype shows where the terms of service will be. The final terms are written by SSPL\'s lawyers before launch.'], ['Your data', 'You own your business data and your customers\' data. You can download it at any time.']] },
  privacy: { title: 'Privacy policy', parts: [['Sample text', 'This prototype shows where the privacy policy will be. It will follow the Digital Personal Data Protection Act, 2023.'], ['Demo and sign-up forms', 'We use the details you give only to contact you about Cowos.']] },
  dpa: { title: 'Data processing agreement', parts: [['Sample text', 'SSPL processes your customers\' personal data on your behalf. The agreement sets out how, and is accepted at sign-up.']] },
  refunds: { title: 'Refund policy', parts: [['Sample text', 'Plan fees are billed monthly. This page will set out when SSPL refunds a plan fee. Your customers\' refunds follow your own cancellation policy.']] },
};

export function Legal() {
  const { doc = 'terms' } = useParams();
  const d = DOCS[doc] ?? DOCS.terms;
  return (
    <>
      <div className="wrap"><article className="legal">
        <h1 style={{ fontSize: 'clamp(2rem,4vw,2.75rem)' }}>{d.title}</h1>
        {d.parts.map(([h, t]) => <section key={h}><h2>{h}</h2><p>{t}</p></section>)}
        <p className="muted" style={{ marginTop: 32 }}>Questions? <Link to="/help">Visit the help centre</Link>.</p>
      </article></div>
      <FeatRef>F01 · FR-MW-001 (legal pages, placeholder text)</FeatRef>
    </>
  );
}
