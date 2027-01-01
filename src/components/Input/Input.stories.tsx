import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input, InputAction } from './Input';
import { NumberInput } from '../NumberInput/NumberInput';
import { Field } from '../Field/Field';
import { iconArg } from '../../../.storybook/icon-arg';

const meta = {
  title: 'Components/Forms/Input',
  component: Input,
  args: { type: 'email', autoComplete: 'email', placeholder: 'you@example.com', 'aria-label': 'Email', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, startIcon: iconArg, endIcon: iconArg },
} satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;

const Col = ({ children }: { children: React.ReactNode }) => <div className="flex flex-col gap-3 max-w-xs">{children}</div>;

export const Playground: Story = {};

/** Use the size of the controls beside it. The large one suits touch screens. */
export const Sizes: Story = {
  render: () => <Col>
    <Input size="sm" aria-label="Small" placeholder="Small" />
    <Input aria-label="Medium" placeholder="Medium" />
    <Input size="lg" aria-label="Large" placeholder="Large" />
  </Col>,
};

/** An icon at the start or the end hints at what to type. */
export const Icons: Story = {
  render: () => <Col>
    <Input type="email" startIcon="mail" autoComplete="email" aria-label="Email" placeholder="you@example.com" />
    <Input type="url" endIcon="link" aria-label="Website" placeholder="https://" />
    <Input aria-label="Invite link" readOnly defaultValue="https://serupa.app/join/7f3k2" actions={<InputAction icon="content_copy" label="Copy invite link" />} />
  </Col>,
};

/** Fixed text around what's typed. It's added to the field's description, so screen readers hear it too. */
export const PrefixAndSuffix: Story = {
  name: 'Prefix and suffix',
  render: () => <Col>
    <Input type="url" prefix="https://" aria-label="Website" placeholder="example.com" />
    <Input prefix="@" aria-label="Username" placeholder="ana" />
    <Input suffix=".serupa.app" aria-label="Workspace address" placeholder="atlas" />
    <NumberInput suffix="kg" aria-label="Weight (kg)" defaultValue={12} />
  </Col>,
};

/** Invalid, read-only and disabled. */
export const States: Story = {
  render: () => <Col>
    <Input aria-label="Default" defaultValue="Default" />
    <Input aria-label="Invalid" invalid defaultValue="not-an-email" />
    <Input aria-label="Read-only" readOnly defaultValue="Read-only" />
    <Input aria-label="Disabled" disabled defaultValue="Disabled" />
  </Col>,
};

/** How many characters are used, and how many are allowed. */
export const Count: Story = {
  render: () => <Col>
    <Input showCount maxLength={30} aria-label="Title" defaultValue="Quarterly report" />
    <Input showCount maxLength={10} aria-label="Code" defaultValue="WELCOME-10" />
    <Input showCount aria-label="Note" defaultValue="No limit" />
  </Col>,
};

/** `mask`: a card number, a date and an IBAN; type only the digits and letters. */
export const Masked: Story = {
  render: () => <Col>
    <Input mask="9999 9999 9999 9999" autoComplete="cc-number" aria-label="Card number" defaultValue="4242424242424242" />
    <Input mask="99/99" autoComplete="cc-exp" aria-label="Expiry date, MM/YY" placeholder="MM/YY" />
    <Input mask="AA99 **** **** **** **** **" aria-label="IBAN" defaultValue="de89370400440532013000" />
  </Col>,
};

/** Buttons inside the box, at the end: an icon action named by its label, or a text action such as Apply. Each comes
    after the field in the Tab order, and a disabled Input disables them too. */
function ActionsDemo() {
  const [code, setCode] = React.useState('WELCOME10');
  return <Col>
      <Input aria-label="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} actions={<InputAction label="Apply" />} />
      <Input aria-label="Invite link" readOnly defaultValue="https://serupa.app/join/7f3k2" actions={<InputAction icon="content_copy" label="Copy invite link" />} />
      <Input size="sm" aria-label="Reference" defaultValue="INV-2026-0042" actions={<InputAction icon="close" label="Clear reference" />} />
      <Input size="lg" aria-label="Gift card number" defaultValue="GC-4417" actions={<InputAction label="Redeem" />} />
      <Input aria-label="Referral code" disabled defaultValue="ANA-2026" actions={<InputAction label="Check" />} />
    </Col>;
}
/** Buttons inside the field, such as one that clears it. */
export const Actions: Story = { render: () => <ActionsDemo /> };

/** A `<fieldset disabled>` disables the fields inside, and they look disabled too. */
export const InDisabledFieldset: Story = {
  name: 'In a disabled fieldset',
  render: () => <fieldset disabled className="border-0 m-0 p-0">
    <Col>
      <Input aria-label="Company" defaultValue="Atlas Ltd" />
      <Input aria-label="Tax ID" placeholder="Tax ID" />
    </Col>
  </fieldset>,
};

/** Text that's longer than there's room for. */
export const LongValue: Story = {
  render: (args) => (
    <div className="flex flex-col gap-2" style={{ width: 200 }}>
      <Input {...args} defaultValue="grace.brewster.murray.hopper@navy.example.com" startIcon="mail" />
      <Input {...args} placeholder="A placeholder far longer than the input is wide" />
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** A field people can leave empty. The × clears it and puts focus back in the field. Empty, disabled and read-only fields have none. */
export const Clearable: Story = { args: { 'aria-label': 'Nickname', clearable: true, defaultValue: 'Rani' } };

/** Do: a width that fits what goes in, so the field says how much to type. */
export const DoFitWidth: Story = {
  name: 'Do: a width that fits',
  render: () => <Col><Field label="Postcode"><Input className="w-24" inputMode="numeric" defaultValue="10110" /></Field><Field label="Street address"><Input defaultValue="Jalan Sudirman 12" /></Field></Col>,
};
/** Don't: every field full width, a five-digit postcode as wide as a street address. */
export const DontFullWidthShort: Story = { tags: ['!visual'],
  name: "Don't: everything full width",
  render: () => <Col><Field label="Postcode"><Input inputMode="numeric" defaultValue="10110" /></Field><Field label="Street address"><Input defaultValue="Jalan Sudirman 12" /></Field></Col>,
};
/** Do: an error that says how to fix it. */
export const DoHelpfulError: Story = {
  name: 'Do: an error that helps',
  render: () => <Col><Field label="Email" error="Enter an email with an @, like ana@example.com."><Input type="email" defaultValue="ana.example.com" /></Field></Col>,
};
/** Don't: an error that only says something is wrong. */
export const DontVagueError: Story = { tags: ['!visual'],
  name: "Don't: a vague error",
  render: () => <Col><Field label="Email" error="Invalid input."><Input type="email" defaultValue="ana.example.com" /></Field></Col>,
};
