'use client';
import * as React from 'react';
import { Button } from '../../components/Button/Button';
import { Container, type ContainerSize } from '../../components/Container/Container';
import { IconButton } from '../../components/IconButton/IconButton';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Stack } from '../../components/Stack/Stack';
import { Stepper } from '../../components/Stepper/Stepper';
import { Brand } from '../AppHeader/AppHeader';

/* Flow layout: the frame of a task people finish one step at a time, such as sending money or booking, built for an app
   to copy. The app's menu gives way to where they are and a way out, so nothing pulls them off the task. What it
   carries (WCAG 2.2):
   - 2.4.1: a skip link first, into main.
   - 1.3.1, 4.1.2: the steps are a named list that says which are done and which is the current one in words.
   - 3.2.3: the brand, the steps, Back and Close are in the same place on every step.
   - 2.1.1, 4.1.2: Back and Close are a button or a link each, named in words.
   - 1.4.10: on a phone the steps take their own row, under the brand and Close. */

export interface FlowLayoutProps {
  /** The product's name. Default: "Acme". */
  product?: string | undefined;
  /** Its mark, as AppHeader's. */
  mark?: React.ReactNode;
  /** The steps' titles, a word or two each. Leave them out for a task of one step. */
  steps?: readonly string[] | undefined;
  /** The step people are on, from 0. steps.length marks them all done. Default: 0. */
  current?: number | undefined;
  /** Names the steps: "Transfer steps". Default: "Progress". */
  stepsLabel?: string | undefined;
  /** Goes back to a step that's done. With it, those steps are buttons. */
  onStepClick?: ((index: number) => void) | undefined;
  /** Goes back one step: a Back button above the content. */
  onBack?: (() => void) | undefined;
  /** Back's name. Default: "Back". */
  backLabel?: string | undefined;
  /** Where Close goes: the page the task started from. */
  closeHref?: string | undefined;
  /** Closes the task, in place of closeHref: to ask first, say. */
  onClose?: (() => void) | undefined;
  /** Close's name. Default: "Close". */
  closeLabel?: string | undefined;
  /** How wide the content gets: 'narrow' (512px) for one question, or a Container size for a form beside a summary.
      Default: "narrow". */
  size?: 'narrow' | ContainerSize | undefined;
  /** The step: its h1 and what it asks. */
  children: React.ReactNode;
}

/** The frame of a task in steps: the brand, where people are, a way out, and one narrow column. */
export function FlowLayout({ product = 'Acme', mark, steps, current = 0, stepsLabel = 'Progress', onStepClick, onBack, backLabel = 'Back', closeHref, onClose, closeLabel = 'Close', size = 'narrow', children }: FlowLayoutProps) {
  const narrow = size === 'narrow';
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <SkipLink />
      <header className="border-b border-separator bg-bg-raised">
        <Container size="lg" className="flex min-h-14 flex-wrap items-center justify-between gap-3 py-2">
          <p className="m-0 flex min-w-0 text-base font-semibold lg:flex-1"><Brand product={product} mark={mark} /></p>
          {steps?.length ? (
            <div className="order-last w-full md:order-none md:max-w-lg md:flex-1">
              <Stepper variant="bar" size="sm" aria-label={stepsLabel} steps={steps.map((title) => ({ title }))} current={current} onStepClick={onStepClick} />
            </div>
          ) : null}
          <div className="flex justify-end lg:flex-1">
            {onClose ? <IconButton icon="close" label={closeLabel} variant="ghost" onClick={onClose} />
              : closeHref ? <IconButton icon="close" label={closeLabel} variant="ghost" href={closeHref} /> : null}
          </div>
        </Container>
      </header>
      <Container as="main" id="main" size={narrow ? 'prose' : size} className="grow py-8 outline-none">
        <Stack gap={0} className={narrow ? 'mx-auto max-w-lg' : undefined}>
          {onBack ? <Button variant="link" startIcon="arrow_back" className="mb-4 self-start px-0" onClick={onBack}>{backLabel}</Button> : null}
          {children}
        </Stack>
      </Container>
    </div>
  );
}
