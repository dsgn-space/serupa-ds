import * as React from 'react';
import { ContentCopy, Repeat } from '../../material/icons';
import { Avatar } from '../../components/Avatar/Avatar';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { Icon } from '../../components/Icon/Icon';

/* The demo's pictures: small pieces of the product, built from the same components, so they follow the theme. The
   page hides them from screen readers. Yours are screenshots or pieces of your own screens. */

/** A share panel with its link. */
export function SharePicture() {
  return (
    <Card variant="elevated" className="flex w-full max-w-sm flex-col gap-4">
      <p className="m-0 font-semibold">Share board</p>
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate rounded-md border border-separator px-3 py-2 text-sm text-fg-secondary">acme.example/b/launch</span>
        <Button startIcon={ContentCopy}>Copy link</Button>
      </div>
      <div className="flex items-center gap-3 text-sm"><Avatar size="sm" name="Dewi Lestari" /><span className="flex-1">Dewi Lestari</span><span className="text-fg-secondary">Can comment</span></div>
      <div className="flex items-center gap-3 text-sm"><Avatar size="sm" name="Chen Wei" /><span className="flex-1">Chen Wei</span><span className="text-fg-secondary">Can view</span></div>
    </Card>
  );
}

const Board = () => (
  <div className="flex w-full min-w-0 flex-col gap-3 bg-bg p-4 text-fg">
    <p className="m-0 text-sm font-semibold">Website redesign</p>
    {['Write the release notes', 'Test on a slow phone'].map((t, i) => (
      <div key={t} className="flex min-w-0 flex-col items-start gap-2 rounded-md border border-separator bg-bg-raised p-3 text-sm"><span className="w-full truncate">{t}</span><Badge tone={i ? 'success' : 'info'}>{i ? 'Quality' : 'Content'}</Badge></div>
    ))}
  </div>
);

/** The same board in light and in dark, side by side. */
export function ThemePicture() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 overflow-hidden rounded-lg border border-separator shadow-md">
      <div className="min-w-0" data-theme="blue-light"><Board /></div>
      <div className="min-w-0" data-theme="blue-dark"><Board /></div>
    </div>
  );
}

/** A card that comes back every Monday. */
export function RepeatPicture() {
  return (
    <Card variant="elevated" className="flex w-full max-w-xs flex-col items-start gap-3">
      <p className="m-0 font-semibold">Weekly review</p>
      <Badge tone="info"><span className="inline-flex items-center gap-1"><Icon icon={Repeat} size="xs" />Every Monday</span></Badge>
      <Checkbox>Check the numbers</Checkbox>
      <Checkbox>Plan the week</Checkbox>
    </Card>
  );
}
