// Server-rendered by tools/test/package.mjs: each case renders with renderToString from the built package.
export default ({ h, D }) => ({
  BarList: h(D.BarList, { label: 'Pages', valueLabel: 'Visitors', items: [{ label: '/', value: 1204, href: '#home' }, { label: '/pricing', value: 380 }] }),
});
