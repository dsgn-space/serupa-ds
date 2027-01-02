// Server-rendered by tools/test/package.mjs: each case renders with renderToString from the built package.
export default ({ h, D }) => ({
  StatTabs: h(D.StatTabs, { 'aria-label': 'Traffic', items: [{ value: 'a', label: 'Visitors', stat: '1,204', change: { amount: '12%', direction: 'up' } }, { value: 'b', label: 'Page views', stat: '3,960' }], children: (v) => 'Chart of ' + v }),
});
