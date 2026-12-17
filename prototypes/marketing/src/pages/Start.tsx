import { useEffect } from 'react';
import { appUrl } from '@cowos/proto-shared';
import { savedRef } from '../App';

/* Sign-up start (FR-MW-005 as changed by C37, FR-MW-006). Owner, 2026-12-17: "Start free trial" and "Sign in" open the
   Tenant Admin sign-up and sign-in pages themselves, so an owner sees one sign-up screen, not a marketing copy of it.
   Any referral code from the marketing site is passed on. */

export const signupUrl = () => {
  const ref = savedRef();
  return appUrl('admin', `#/signup${ref ? `?ref=${encodeURIComponent(ref)}` : ''}`);
};

export function Start() {
  // replace, so Back returns to the marketing page the owner came from
  useEffect(() => { window.location.replace(signupUrl()); }, []);
  return (
    <div className="wrap" style={{ padding: '64px 0' }}>
      <p>Opening the sign-up page… <a href={signupUrl()}>Continue to sign up</a></p>
    </div>
  );
}
