'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Heading } from '../../components/Heading/Heading';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Alert } from '../../components/Alert/Alert';
import { Icon } from '../../components/Icon/Icon';
import { announce } from '../../internal/announce';
import { useLocale } from '../../internal/provider';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { AppHeader } from '../../blocks/AppHeader/AppHeader';
import { Container } from '../../components/Container/Container';
import { Avatar } from '../../components/Avatar/Avatar';
import { IconTile } from '../../components/IconTile/IconTile';
import { ANA, BUDI, CHEN, DEWI } from './permissionRequestPictures';
import { Stack } from '../../components/Stack/Stack';

/* Permission request: asks for the camera only when someone chooses to use it, says why first, and has a way on
   when the answer is no. For an app to copy. What it carries:
   - Asked at the moment of use, never on load: the page works without the camera ("Join with audio only"), and the
     browser's question comes only after a press on "Turn on camera".
   - Why, before the browser asks: one sentence on what the camera is for, and one button that opens the browser's
     own question. No second action beside it on that card, and nothing dressed up to look like the browser's.
   - 4.1.3, 2.4.3: each outcome is said (camera on, blocked, not available), the button says what's happening while
     the browser waits, and focus goes on to Join rather than being lost with the button that asked.
   - Blocked is not a dead end: an Alert says where to change it in the browser and offers Try again; the call can
     still go ahead without video. A browser with no camera at all gets an info Alert, not an error.
   Asking the browser (navigator.mediaDevices.getUserMedia) and using the stream are the app's job; here `request`
   stands in for it. */

export type PermissionAnswer = 'granted' | 'denied' | 'unsupported';
export type PermissionStep = 'before' | 'asking' | PermissionAnswer;

export interface PermissionRequestProps {
  /** Where it starts: 'before' (not asked yet, the default), or an answer the browser already gave (the Permissions API's state). */
  initial?: PermissionStep | undefined;
  /** Asks the browser and resolves with the answer. Default: a stand-in that says yes after a moment. */
  request?: (() => Promise<PermissionAnswer>) | undefined;
  /** Called with each answer. */
  onAnswer?: ((answer: PermissionAnswer) => void) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

/* The call's time, in the reader's own clock (3:00 – 3:30 PM, 15:00–15:30): a fixed "15.00" read as neither. */
const callTime = (locale: string | undefined) => {
  const at = (h: number, m: number) => { const d = new Date(2026, 0, 1); d.setHours(h, m, 0, 0); return d; };
  return new Intl.DateTimeFormat(locale, { timeStyle: 'short', numberingSystem: 'latn' }).formatRange(at(15, 0), at(15, 30)).replace(/[\u2009\u202f]/g, ' ');
};

const HERE = [{ name: 'Budi Santoso', role: 'Host', src: BUDI }, { name: 'Chen Wei', role: 'Engineer', src: CHEN }, { name: 'Dewi Lestari', role: 'Product', src: DEWI }];
const demo = () => new Promise<PermissionAnswer>((resolve) => { setTimeout(() => resolve('granted'), 600); });
const SAID: Record<PermissionAnswer, string> = {
  granted: 'Camera on.',
  denied: 'Camera blocked by the browser.',
  unsupported: 'This browser can’t share a camera.',
};

/** A "join a call" page that asks for the camera only when it's wanted, explains why first, and copes with a no. */
export function PermissionRequest({ initial = 'before', request = demo, onAnswer, online }: PermissionRequestProps) {
  const locale = useLocale();
  const [step, setStep] = React.useState<PermissionStep>(initial);
  const [joined, setJoined] = React.useState(false);
  const join = React.useRef<HTMLButtonElement>(null);
  const ask = async () => {
    setStep('asking');
    let answer: PermissionAnswer;
    try { answer = await request(); } catch { answer = 'denied'; }
    setStep(answer);
    announce(SAID[answer]);
    // The button just pressed is gone (or, on Try again, may be): focus goes on to the next step, not to the page's top.
    requestAnimationFrame(() => join.current?.focus());
    onAnswer?.(answer);
  };

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <AppHeader product="Acme Meet" />
      <Container as="main" size="lg" className="py-8 outline-none" id="main" tabIndex={-1}>
        <Stack gap={6}>
          <OfflineBanner online={online} placement="inline">Asking the browser works offline. What it lets the app do may need a connection.</OfflineBanner>
          <div className="flex flex-col gap-2">
            <Heading level={1}>Weekly design review</Heading>
            <p className="m-0 flex flex-wrap items-center gap-2 text-fg-secondary"><Icon name="schedule" size="sm" />Today, {callTime(locale)} · 6 people invited</p>
          </div>
          <div className="grid items-start gap-6 lg:grid-cols-3">
            <Card as="section" aria-labelledby="camera-title" padding="none" className="overflow-hidden lg:col-span-2">
              {/* The picture others would see: the camera's own once it's on. Here a drawn person stands in for it. */}
              <div aria-hidden="true" className="relative flex aspect-video items-center justify-center bg-bg-sunken text-fg-secondary">
                {step === 'granted' ? <img src={ANA} alt="" className="absolute inset-0 size-full object-cover" />
                  : <span className="flex flex-col items-center gap-3"><IconTile icon={step === 'before' || step === 'asking' ? 'videocam' : 'videocam_off'} size="xl" shape="circle" /></span>}
                <span className="absolute bottom-3 start-3 rounded-md bg-bg-raised px-2 py-1 text-sm font-medium text-fg shadow-sm">Ana Lima</span>
              </div>
              <div className="flex flex-col gap-4 p-4 sm:p-6">
                <Heading level={2} size="lg" id="camera-title">Camera</Heading>
                {step === 'granted' ? (
                  <p className="m-0 flex items-center gap-2"><Icon name="check_circle" className="text-fg-success" />Your camera is on. Others see you when you join.</p>
                ) : step === 'denied' ? (
                  <Alert tone="warning" title="Your browser is blocking the camera"
                    actions={<Button variant="outline" startIcon="refresh" onClick={ask}>Try again</Button>}>
                    To use it, allow the camera for this site in your browser’s site settings (the icon beside the address), then try again. You can still join with audio only.
                  </Alert>
                ) : step === 'unsupported' ? (
                  <Alert tone="info" title="No camera in this browser">
                    This browser can’t share a camera. You can still join with audio only, or open the call on another device.
                  </Alert>
                ) : (
                  <>
                    <p className="m-0 text-sm">Turn on your camera so others in the call can see you. Your browser will ask first, and you can turn it off at any time during the call.</p>
                    <div>
                      <Button startIcon="videocam" onClick={ask} loading={step === 'asking'} loadingLabel="Waiting for your browser…">Turn on camera</Button>
                    </div>
                  </>
                )}
              </div>
            </Card>
            <Card as="section" aria-labelledby="here-title" className="flex flex-col gap-4">
              <Heading level={2} size="lg" id="here-title">In the call now</Heading>
              <ul role="list" className="m-0 flex list-none flex-col gap-3 p-0">
                {HERE.map((p) => (
                  <li key={p.name} className="flex items-center gap-3"><Avatar name={p.name} src={p.src} alt="" />
                    <span className="flex min-w-0 flex-col"><span className="font-medium">{p.name}</span><span className="text-sm text-fg-secondary">{p.role}</span></span>
                  </li>
                ))}
              </ul>
              <Button ref={join} startIcon={step === 'granted' ? 'videocam' : 'mic'} variant={step === 'granted' ? 'primary' : 'secondary'} onClick={() => { setJoined(true); announce('You joined the call.'); }} disabled={joined} disabledReason="You’re in the call">
                {step === 'granted' ? 'Join call' : 'Join with audio only'}
              </Button>
              {joined ? <span className="text-sm text-fg-secondary">You’re in the call.</span> : null}
            </Card>
          </div>
        </Stack>
      </Container>
    </div>
  );
}
