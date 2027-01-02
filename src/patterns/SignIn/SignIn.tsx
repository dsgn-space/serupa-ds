'use client';
import * as React from 'react';
import { AuthCard, type AuthStep } from '../../blocks/AuthCard/AuthCard';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Button } from '../../components/Button/Button';
import { Divider } from '../../components/Divider/Divider';
import { Link } from '../../components/Link/Link';
import { Domain, Passkey } from '../../material/outlined';
import { AuthLayout } from '../../blocks/AuthLayout/AuthLayout';

/* Sign-in: email and password, then a one-time code, as a page of its own, for an app to copy. The card is the
   Auth card block (src/blocks/AuthCard), which says what it carries for WCAG 2.2: 3.3.8 accessible authentication,
   an ErrorSummary that takes focus (3.3.1, 3.3.3), and focus on each new step's heading (2.4.3, 4.1.3). This page
   adds the skip link, main, the product's name and the one h1 (the card's heading).
   The checks against a server are the app's job: here `check` and `verify` stand in for it. */


export type SignInStep = AuthStep;
export interface SignInProps {
  /** Which step it starts on. Default: 'password'. */
  start?: SignInStep;
  /** Starts as after a failed try: 'empty' (sent with nothing filled in) or 'wrong' (an unknown email or password). */
  failed?: 'empty' | 'wrong';
  /** The app's check of the email and password. Default: the demo account (ada@example.com, "correct horse"). */
  check?: (email: string, password: string) => boolean;
  /** The app's check of the one-time code. Default: "123456". */
  verify?: (code: string) => boolean;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
  /** “Sign in with a passkey” was pressed: ask the browser for one (navigator.credentials.get). */
  onPasskey?: (() => void) | undefined;
}

const demoCheck = (email: string, password: string) => email === 'ada@example.com' && password === 'correct horse';
const demoVerify = (code: string) => code === '123456';

/** The sign-in page: a skip link, then main with the step's form, in the middle of the screen (Center). */
export function SignIn({ start = 'password', failed, check = demoCheck, verify = demoVerify, online, onPasskey }: SignInProps) {
  const more = (
    <div className="flex flex-col gap-3">
      <Divider label="or" />
      <Button variant="secondary" startIcon={Passkey} onClick={onPasskey}>Sign in with a passkey</Button>
      <Button variant="secondary" startIcon={Domain} href="#company-sign-in">Sign in with SSO</Button>
      <p className="m-0 pt-2 text-center text-sm text-fg-secondary">New to Acme? <Link href="#sign-up">Create an account</Link></p>
    </div>
  );
  return (
    <AuthLayout>
          <OfflineBanner online={online} placement="inline">Signing in needs a connection.</OfflineBanner>
        <AuthCard bare idPrefix="sign-in" start={start} failed={failed} check={check} verify={verify} forgotHref="#forgot" doneHref="#dashboard"
          defaultEmail={failed === 'wrong' ? 'ada@example.com' : ''} defaultPassword={failed === 'wrong' ? 'correct hose' : ''}
          labels={{ title: 'Sign in to Acme' }} more={more} />
    </AuthLayout>
  );
}
