import type { Meta, StoryObj } from '@storybook/react-vite';
import * as React from 'react';
import { Field } from '../Field/Field';
import { TreeView, type TreeViewItem } from './TreeView';

const files: TreeViewItem[] = [
  { id: 'src', label: 'src', icon: 'folder', children: [
    { id: 'components', label: 'components', icon: 'folder', children: [
      { id: 'button', label: 'Button.tsx', icon: 'code' },
      { id: 'menu', label: 'Menu.tsx', icon: 'code' },
    ] },
    { id: 'index', label: 'index.ts', icon: 'code' },
  ] },
  { id: 'docs', label: 'docs', icon: 'folder', children: [
    { id: 'intro', label: 'Introduction.mdx', icon: 'description' },
    { id: 'old', label: 'Archive (read only)', icon: 'folder', disabled: true, children: [] },
  ] },
  { id: 'readme', label: 'README.md', icon: 'description' },
];

const meta = {
  title: 'Components/Navigation/TreeView',
  component: TreeView,
  args: { 'aria-label': 'Files', items: files, defaultExpanded: ['src', 'components'], defaultValue: ['menu'], style: { maxWidth: '320px' } },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['single', 'multiple', 'none'] }, items: { control: false } },
} satisfies Meta<typeof TreeView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** In a Field with an error: the tree is marked invalid (aria-invalid) and the message describes it. */
export const InAFieldWithAnError: Story = {
  render: (args) => <Field group label="Folder" error="Choose a folder." required><TreeView {...args} defaultValue={[]} /></Field>,
};

/** Several items can be picked. */
export const Multiple: Story = {
  args: { selectionMode: 'multiple', defaultExpanded: ['src', 'components', 'docs'], defaultValue: ['button', 'index', 'intro'] },
};

/** cascade: a checkbox on each item. Checking a folder checks everything in it, and a folder with some of its files checked shows a dash. */
export const Cascade: Story = {
  args: { selectionMode: 'multiple', cascade: true, defaultExpanded: ['src', 'components', 'docs'], defaultValue: ['components', 'intro'] },
};

/** Items open and close, and none can be picked. */
export const NoSelection: Story = {
  args: { selectionMode: 'none', 'aria-label': 'Contents', defaultValue: [], defaultExpanded: ['docs'] },
};

/** The arrows and the indents mirror. */
export const RightToLeft: Story = {
  args: { dir: 'rtl' },
};

/** Text that's longer than there's room for. */
export const LongLabels: Story = {
  args: {
    items: [
      { id: 'src', label: 'a-folder-with-a-very-long-name-for-every-component', icon: 'folder', children: [
        { id: 'long', label: 'Donaudampfschifffahrtsgesellschaftskapitänskajüte.tsx', icon: 'code' },
        { id: 'menu', label: 'Menu.tsx', icon: 'code' },
      ] },
    ],
    defaultExpanded: ['src'],
    defaultValue: ['long'],
    style: { maxWidth: '200px' },
  },
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: open the folders down to the selected item, so people see where they are. */
export const DoOpenToSelection: Story = { name: 'Do: open down to the selection' };
/** Don't: everything closed, which hides the selected item. */
export const DontHideSelection: Story = { tags: ['!visual'], name: "Don't: hide the selection", args: { defaultExpanded: [] } };

/** Folders whose children load when they open: "Loading…" holds the place, and a failure says how to try again. */
export const LoadingAndErrors: Story = {
  name: 'Loading and failed',
  args: {
    defaultValue: [], defaultExpanded: ['src', 'docs'],
    items: [
      { id: 'src', label: 'src', icon: 'folder', children: [{ id: 'src-wait', label: 'Loading…', disabled: true }] },
      { id: 'docs', label: 'docs', icon: 'folder', children: [{ id: 'docs-wait', label: 'Didn’t load. Close and open the folder to try again.', disabled: true }] },
      { id: 'readme', label: 'README.md', icon: 'description' },
    ],
  },
};
