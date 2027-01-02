import type { Meta, StoryObj } from '@storybook/react-vite';
import { LoanReview } from './LoanReview';
import { affordableOne, lateElsewhere, paperMissing } from './loanSums';

/* Loan application review: one application and the answer to it. LoanReview.mdx says why each part is there and what
   stays the app's job. Its day is Wednesday 25 March 2026, fixed, so the pictures don't move with today. */
const meta = {
  title: 'Patterns/Loan application review',
  component: LoanReview,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof LoanReview>;
export default meta;
type Story = StoryObj<typeof meta>;

/** They ask for more than they can afford: the most that fits is ready to offer. Drag the amount, or say no. */
export const Default: Story = {};

/** All of it fits, so there's one button. */
export const Affordable: Story = { args: { application: affordableOne } };

/** A payslip can't be read: nobody can decide, so the button asks for a new one. */
export const PaperMissing: Story = { args: { application: paperMissing } };

/** A check is a reason to say no. Decline shows the letter before it goes. */
export const ReasonToSayNo: Story = { args: { application: lateElsewhere } };

/** Answered, and not sent yet: it can still be taken back. */
export const Answered: Story = { args: { application: affordableOne, defaultAnswer: { kind: 'yes', amount: 12_000_000 } } };

/** The application is on its way: one placeholder, named once. */
export const Loading: Story = { args: { loading: true } };

/** The application didn't load: the page says so, and Try again loads it again. */
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Offline: the application as it was loaded, with “You’re offline” at the top and what needs the connection. */
export const Offline: Story = { args: { online: false } };

/** An answer that can't be saved: it's taken back, and a message says nothing was sent. */
export const SaveFails: Story = { tags: ['!visual'], args: { onAnswer: () => new Promise((_, no) => setTimeout(() => no(new Error('offline')), 600)) } };
