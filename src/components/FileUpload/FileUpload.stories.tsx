import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileUpload } from './FileUpload';

const meta = {
  title: 'Components/Forms/FileUpload',
  component: FileUpload,
  args: { multiple: true, accept: 'image/*,.pdf', maxSize: 5_000_000, maxFiles: 5, hint: 'Images or PDF, up to 5 MB each', disabled: false },
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
} satisfies Meta<typeof FileUpload>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** One file. A new one takes the place of the last. */
export const SingleFile: Story = { args: { multiple: false, maxFiles: undefined, accept: 'image/png,image/jpeg', hint: 'PNG or JPG, up to 5 MB' } };
/** Each file has its size and a button that removes it. Check the types and sizes on your server too. */
export const WithFiles: Story = {
  render: function Render(args) {
    const [files, setFiles] = React.useState<File[]>(() => [new File([new Uint8Array(240_000)], 'site-plan.pdf', { type: 'application/pdf' }), new File([new Uint8Array(1_600_000)], 'cover.jpg', { type: 'image/jpeg' })]);
    return <FileUpload {...args} files={files} onFilesChange={setFiles} />;
  },
};
// Each file's upload, as an app reports it from its own state (here, fixed so the screenshot holds still).
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
/** Progress for each file, with a preview for pictures and a retry for one that failed. */
export const Uploading: Story = {
  render: function Render(args) {
    const [files, setFiles] = React.useState<File[]>(() => [
      new File([Uint8Array.from(atob(PNG), (c) => c.charCodeAt(0))], 'site-photo.png', { type: 'image/png' }),
      new File([new Uint8Array(240 * 1024)], 'site-plan.pdf', { type: 'application/pdf' }),
      new File([new Uint8Array(1.6 * 1024 * 1024)], 'invoice-0412.pdf', { type: 'application/pdf' }),
    ]);
    const status = (f: File) => f.name === 'site-photo.png' ? { state: 'done' as const } : f.name === 'site-plan.pdf' ? { state: 'uploading' as const, progress: 45 } : { state: 'error' as const, message: 'The server didn\'t answer. Try again in a moment.' };
    return <FileUpload {...args} files={files} onFilesChange={setFiles} fileStatus={status} onRetry={() => {}} thumbnails />;
  },
};
/** It can't be used or focused, and its value isn't sent with the form. */
export const Disabled: Story = { args: { disabled: true } };
/** The red edge goes with an error message from Field. */
export const Invalid: Story = { args: { invalid: true, required: true, hint: 'Add at least one image or PDF' } };
/** The value can be read and copied, but not changed. */
export const ReadOnly: Story = { name: 'Read-only', ...WithFiles, args: { readOnly: true } };

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: { title: 'Drag your signed contracts, invoices and receipts here', buttonLabel: 'Choose files from this device', hint: 'Images or PDF, up to 5 MB each, and no more than five files at a time' },
  decorators: [(Story) => <div style={{ width: 220 }}><Story /></div>],
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a hint that names the allowed types and the largest size, matching `accept` and `maxSize`. */
export const DoSayLimits: Story = { name: 'Do: say what it takes', args: { multiple: false, maxFiles: undefined, accept: 'image/png,image/jpeg', maxSize: 5_000_000, hint: 'PNG or JPG, up to 5 MB' } };
/** Don't: limits that people only learn when a file is refused. */
export const DontHideLimits: Story = { tags: ['!visual'], name: "Don't: hide the limits", args: { multiple: false, maxFiles: undefined, accept: 'image/png,image/jpeg', maxSize: 5_000_000, hint: undefined } };
