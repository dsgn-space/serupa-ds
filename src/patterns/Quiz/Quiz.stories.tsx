import type { Meta, StoryObj } from '@storybook/react-vite';
import { Quiz } from './Quiz';

/* Quiz: one question at a time, whether the answer was right and why, then the score and every question again.
   Quiz.mdx says why each part is there and what stays the app's job. */
const meta = {
  title: 'Patterns/Quiz',
  component: Quiz,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Quiz>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Five questions on accessible forms, one at a time. */
export const Default: Story = {};

/** Back where they left off: two answered, and a question with more than one answer. */
export const PartWay: Story = { args: { saved: { q1: ['label'], q2: ['toast'] } } };

/** The end: the score, what's next, and each question with its answer and why. */
export const Passed: Story = { args: { saved: { q1: ['label'], q2: ['toast'], q3: ['autocomplete', 'types'], q4: ['answer'], q5: ['both'] } } };

/** Two questions, both needed to pass. */
export const Short: Story = {
  args: {
    title: 'Colors: a quick check',
    pass: 2,
    questions: [
      { id: 'c1', question: 'What contrast does body text need against its background?', options: [{ value: '45', label: '4.5 to 1' }, { value: '3', label: '3 to 1' }, { value: '2', label: '2 to 1' }], answer: ['45'], why: 'Body text needs 4.5 to 1; large text and the edges of controls need 3 to 1.' },
      { id: 'c2', question: 'Can color alone say a field has a problem?', options: [{ value: 'no', label: 'No: say it in words too' }, { value: 'yes', label: 'Yes, if it’s red' }], answer: ['no'], why: 'Some people can’t tell red from other colors, and a screen reader doesn’t read color.' },
    ],
  },
};

/** While the quiz loads: one placeholder. */
export const Loading: Story = { args: { loading: true } };

/** Couldn't load: it says so, with Try again. */
// With onRetry, as an app passes it: Try again shows only when there is something to try again.
export const LoadFailed: Story = { args: { loadFailed: true, onRetry: () => {} } };

/** Offline: the page as it was loaded, with “You’re offline” at the top and what still works. */
export const Offline: Story = { args: { online: false } };
