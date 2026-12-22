import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Switch } from './Switch';
import { Checkbox } from '../Checkbox/Checkbox';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import { Stack } from '../Stack/Stack';

const meta = {
  title: 'Components/Forms/Switch',
  component: Switch,
  args: { children: 'Wi-Fi', size: 'md', labelPlacement: 'end' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, labelPlacement: { control: 'inline-radio', options: ['end', 'start'] } },
  // What a visitor to the docs site can change on the live example.
  parameters: { tryIt: ['size', 'labelPlacement', 'description', 'icon', 'loading', 'invalid', 'disabled'] },
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

const Col = ({ children }: { children: React.ReactNode }) => <div className="flex flex-col gap-3">{children}</div>;

export const Playground: Story = {};
/** The label comes first and the switches line up at the end of each row. */
export const SettingsList: Story = {
  name: 'A settings list',
  render: () => <Card><Stack gap={4}>
    <Switch labelPlacement="start" className="w-full justify-between" defaultChecked>Autoplay videos</Switch>
    <Switch labelPlacement="start" className="w-full justify-between">Save data</Switch>
    <Switch labelPlacement="start" className="w-full justify-between" defaultChecked>Subtitles</Switch>
  </Stack></Card>,
};
/** A second line says what the setting does. */
export const WithDescription: Story = { name: 'With a description', args: { children: 'Auto-update', description: 'Install updates overnight', defaultChecked: true } };

/** Small for dense settings, large for touch. */
export const Sizes: Story = {
  render: () => <Col><Switch size="sm">Small</Switch><Switch defaultChecked>Medium</Switch><Switch size="lg">Large</Switch></Col>,
};

/** On, invalid, read-only, disabled, and the label first for a settings list. */
export const States: Story = {
  render: () => <Col>
    <Switch defaultChecked>On</Switch>
    <Switch invalid>Required setting</Switch>
    <Switch readOnly defaultChecked>Read-only and on</Switch>
    <Switch disabled>Disabled</Switch>
    <Switch disabled defaultChecked>Disabled and on</Switch>
    <div style={{ maxWidth: 320 }}><Switch labelPlacement="start" className="w-full justify-between">Label first</Switch></div>
  </Col>,
};

/** `loading` holds the switch while a change is saved, so it can't be sent twice. */
export const Pending: Story = {
  name: 'Saving a change',
  render: function Render() {
    const [on, setOn] = React.useState(false), [saving, setSaving] = React.useState(false);
    return <Switch checked={on} loading={saving} onChange={(e) => { setOn(e.currentTarget.checked); setSaving(true); setTimeout(() => { setSaving(false); }, 1500); }}>Sync contacts</Switch>;
  },
};

/** `icon` adds a check while it's on, so on and off differ by shape, not only by color. */
export const WithIcon: Story = {
  name: 'With a check icon',
  render: () => <Col><Switch icon defaultChecked>Dark mode</Switch><Switch icon>Reduce motion</Switch><Switch icon size="lg" defaultChecked>Large</Switch></Col>,
};

/** A long label wraps, and the switch stays beside its first line. */
export const LongLabel: Story = {
  render: (args) => (
    <div style={{ width: 240 }}>
      <Switch {...args} description="Updates install overnight while the device is charging and connected to Wi-Fi.">
        Install updates automatically, including {'Donaudampfschifffahrtsgesellschaft'} add-ons
      </Switch>
    </div>
  ),
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: name the setting; the switch shows on or off. */
export const DoNameTheSetting: Story = {
  name: 'Do: name the setting',
  render: () => <div style={{ maxWidth: 280 }}><Switch labelPlacement="start" className="w-full justify-between" defaultChecked>Email notifications</Switch></div>,
};
/** Don't: a label that states the state, and changes with it. */
export const DontLabelTheState: Story = { tags: ['!visual'],
  name: "Don't: label the state",
  render: () => <div style={{ maxWidth: 280 }}><Switch labelPlacement="start" className="w-full justify-between" defaultChecked>Notifications are on</Switch></div>,
};
/** Do: checkboxes in a form that waits for Save. */
export const DoCheckboxInForm: Story = {
  name: 'Do: checkboxes in a form',
  render: () => <Col><Checkbox defaultChecked>Send me the weekly summary</Checkbox><Checkbox>Send me product news</Checkbox><div><Button>Save preferences</Button></div></Col>,
};
/** Don't: switches that wait for Save, so a flip seems to do nothing. */
export const DontSwitchInForm: Story = { tags: ['!visual'],
  name: "Don't: switches that wait for Save",
  render: () => <Col><Switch defaultChecked>Weekly summary</Switch><Switch>Product news</Switch><div><Button>Save preferences</Button></div></Col>,
};
