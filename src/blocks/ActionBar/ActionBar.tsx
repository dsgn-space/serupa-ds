import * as React from 'react';
import { Container, type ContainerSize } from '../../components/Container/Container';

/* Action bar: a bar across the foot of a page with the one thing to do next, and what it's about beside it, built for
   an app to copy. What it carries (WCAG 2.2):
   - 1.3.1: with a label it's a region named by it, so a screen reader can jump to it.
   - 2.4.11: it stays in the page's flow unless `sticky`, so it never covers what has focus. Sticky, keep what it says
     to a line or two, as it takes that much of a short screen.
   - 1.4.1: its tone tints the bar; what happened is said in the words you put in it.
   - 1.4.10: on a phone a sticky bar stays one row, and one in the flow stacks with its button the full width. */

export interface ActionBarProps {
  /** What the action is about: a price and its dates, what just happened, a short note. */
  children?: React.ReactNode;
  /** The one button. */
  action: React.ReactElement<{ className?: string | undefined }>;
  /** Names the bar as a region: "Your stay". Leave it out inside a form, where the form already names it. */
  label?: string | undefined;
  /** Stays at the foot of the window while the page scrolls. Default: false, at the foot of the page. */
  sticky?: boolean | undefined;
  /** Tints the bar for what just happened. Default: 'neutral'. */
  tone?: 'neutral' | 'success' | 'danger' | undefined;
  /** The page's own Container size, so the bar's words start at the page's edge. Default: "lg". */
  size?: ContainerSize | undefined;
}

const TONES = { neutral: 'border-separator bg-bg', success: 'border-success bg-success-subtle', danger: 'border-danger bg-danger-subtle' } as const;

/** A bar across the foot of a page: the one thing to do next, and what it's about beside it. */
export function ActionBar({ children, action, label, sticky = false, tone = 'neutral', size = 'lg' }: ActionBarProps) {
  const Tag = label ? 'section' : 'div';
  return (
    <Tag aria-label={label} className={`border-t ${TONES[tone]} ${sticky ? 'sticky bottom-0 z-sticky' : ''}`}>
      <Container size={size} className={`flex justify-between gap-4 ${sticky ? 'items-center py-3' : 'flex-col py-5 sm:flex-row sm:items-center sm:gap-8'}`}>
        <div className="min-w-0">{children}</div>
        {React.cloneElement(action, { className: `shrink-0 ${action.props.className ?? ''}` })}
      </Container>
    </Tag>
  );
}
