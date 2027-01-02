'use client';
import * as React from 'react';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Checkbox, CheckboxGroup } from '../../components/Checkbox/Checkbox';
import { Dialog } from '../../components/Dialog/Dialog';
import { Field } from '../../components/Field/Field';
import { Heading } from '../../components/Heading/Heading';
import { useLocale } from '../../internal/provider';
import type { LoanApplication } from './loanSums';
import { answerTime, reasonsFor } from './loanWords';

/* A no, and what the customer will read: the real reasons, each in a sentence they can do something about. */

export interface LoanLetterProps {
  application: LoanApplication;
  open: boolean;
  today: string;
  sendsAt: string;
  /** Where focus goes as it closes, when the button that opened it is gone. */
  finalFocus: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  onSend: (reasons: string[]) => void;
}

/** The dialog that says no. */
export function LoanLetter({ application: a, open, today, sendsAt, finalFocus, onClose, onSend }: LoanLetterProps) {
  const locale = useLocale(), form = React.useId();
  const all = reasonsFor(a, locale);
  const [off, setOff] = React.useState<readonly string[]>([]);
  const [asked, setAsked] = React.useState(false);
  const reasons = all.filter((r) => !off.includes(r.id));
  const first = a.person.split(' ')[0];
  return (
    <Dialog open={open} finalFocus={finalFocus} onOpenChange={(o) => { if (!o) onClose(); }} title={`Decline to ${a.person}`}
      description={`The applicant is notified at ${answerTime(sendsAt, today, locale)}. You can undo this until then.`}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form={form}>Decline</Button></>}>
      <form id={form} noValidate className="flex flex-col gap-6" onSubmit={(e) => { e.preventDefault(); setAsked(true); if (reasons.length) onSend(reasons.map((r) => r.letter)); }}>
        <Field group label="Why" error={asked && !reasons.length ? 'Choose at least one reason. They have a right to know why.' : undefined}>
          <CheckboxGroup value={reasons.map((r) => r.id)} onValueChange={(v) => setOff(all.filter((r) => !v.includes(r.id)).map((r) => r.id))}>
            {all.map((r) => <Checkbox key={r.id} value={r.id}>{r.id === 'income' ? 'Too much of their income' : r.id}</Checkbox>)}
          </CheckboxGroup>
        </Field>
        <section aria-label={`What ${first} will read`} className="flex flex-col gap-3">
          <Heading level={3} size="sm">{`What ${first} will read`}</Heading>
          <Card variant="filled" className="flex flex-col gap-3">
            <p className="m-0">{`Hi ${first}, we can’t lend you this right now.`}</p>
            {reasons.map((r) => <p key={r.id} className="m-0">{r.letter}</p>)}
            <p className="m-0">If something here is wrong, reply and a person will look again.</p>
          </Card>
        </section>
      </form>
    </Dialog>
  );
}
