'use client';
import * as React from 'react';
import { MaskedValue } from '../../components/MaskedValue/MaskedValue';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { DescriptionItem, DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { Dialog } from '../../components/Dialog/Dialog';
import { payOff, type PayPlan } from './payPlans';

/* What leaves the bank account, before it does: the next payment, or everything left with what paying early saves. */

export interface PayAsk { plan: PayPlan; all: boolean }
export interface PayDialogProps {
  ask: PayAsk;
  open: boolean;
  /** Where the money comes from: the bank and the account's last four digits. */
  bank: { name: string; last4: string };
  money: (n: number) => string;
  finalFocus: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  onPay: (ask: PayAsk, amount: number) => Promise<unknown>;
}

/** Pay the next payment, or pay it all off. Give each new question its own key. */
export function PayDialog({ ask, open, bank, money, finalFocus, onClose, onPay }: PayDialogProps) {
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const inFlight = React.useRef(false);
  const { plan, all } = ask, left = plan.of - plan.paid, off = payOff(plan), amount = all ? off.amount : plan.amount;
  const item = plan.item.toLowerCase();
  const send = () => {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(true); setFailed(false);
    onPay(ask, amount).catch(() => setFailed(true)).finally(() => { inFlight.current = false; setBusy(false); });
  };
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }} finalFocus={finalFocus} title={all ? `Pay off the ${item}` : `Pay for the ${item}`}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={busy} onClick={send}>{`Pay ${money(amount)}`}</Button></>}>
      <div className="flex flex-col gap-4">
        <DescriptionList layout="split" dividers>
          <DescriptionItem term={all && left > 1 ? `${left} payments left` : `Payment ${plan.paid + 1} of ${plan.of}`}>{money(all ? left * plan.amount : plan.amount)}</DescriptionItem>
          {all && off.saves ? <DescriptionItem term="Saved by paying early">{money(-off.saves)}</DescriptionItem> : null}
          <DescriptionItem term="From">{bank.name} <MaskedValue label="account" value={`••••${bank.last4}`} /></DescriptionItem>
          <DescriptionItem term="You pay" emphasis>{money(amount)}</DescriptionItem>
        </DescriptionList>
        {failed ? <Alert tone="danger" title="Nothing was paid">Something went wrong on our side. Try again in a minute.</Alert> : null}
      </div>
    </Dialog>
  );
}
