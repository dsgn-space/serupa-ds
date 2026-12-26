import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pagination } from './Pagination';

const meta = {
  title: 'Components/Navigation/Pagination',
  component: Pagination,
  args: { count: 10, defaultPage: 1 },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof Pagination>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** You keep the value in state, and can change it from outside. */
export const Controlled: Story = {
  render: function Render() {
    const [page, setPage] = React.useState(6);
    return <div className="flex flex-col gap-2 text-sm text-fg"><Pagination count={12} page={page} onPageChange={setPage} /><span>Showing page {page} of 12</span></div>;
  },
};

/** Each page is a real link, with an address of its own. */
export const Links: Story = { args: { count: 20, defaultPage: 10, getHref: (n: number) => '#page-' + n } };

/** Fewer numbers and smaller buttons, for a narrow place. */
export const Small: Story = { args: { count: 8, size: 'sm', siblings: 0 } };
/** 44px squares with 16px text, beside large fields and buttons or on a touch screen. */
export const Large: Story = { args: { count: 8, size: 'lg', siblings: 1, total: 160, pageSize: 20, pageSizeOptions: [20, 50] } };

/** Many pages in a narrow place: the numbers in between fold into "…". */
export const Overflow: Story = {
  args: { count: 120, defaultPage: 60 },
  render: (args) => <div className="w-60"><Pagination {...args} /></div>,
};

/** Says which rows are shown, out of how many. */
export const Summary: Story = {
  args: { count: 25, defaultPage: 3, total: 245, pageSize: 10 },
  render: (args) => <div style={{ maxWidth: 560 }}><Pagination {...args} /></div>,
};

/** pageSizeOptions: a select of page sizes after the summary. A new size keeps the first item shown in view. */
/** Jump: 400 pages, with a field to go straight to one. */
export const Jump: Story = { name: 'Go to page', args: { count: 400, defaultPage: 120, jump: true } };

/** People choose how many rows a page holds. */
export const PageSize: Story = {
  args: { total: 245, pageSizeOptions: [10, 25, 50] },
  render: function Render(args) {
    const [per, setPer] = React.useState(10), [page, setPage] = React.useState(3);
    return <div style={{ maxWidth: 640 }}><Pagination {...args} count={Math.ceil(245 / per)} page={page} onPageChange={setPage} pageSize={per} onPageSizeChange={(n, { page: p }) => { setPer(n); setPage(p); }} /></div>;
  },
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: say how many items there are and which ones show. */
export const DoShowTotal: Story = {
  name: 'Do: show the total',
  args: { count: 25, defaultPage: 3, total: 245, pageSize: 10 },
  render: (args) => <div style={{ maxWidth: 640 }}><Pagination {...args} /></div>,
};
/** Don't: pagination for one page; everything already shows, so leave it out. */
export const DontOnePage: Story = { tags: ['!visual'], name: "Don't: page a list that fits", args: { count: 1, defaultPage: 1 } };
