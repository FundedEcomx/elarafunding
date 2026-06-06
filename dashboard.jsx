/* ============================================================
   TRADER DASHBOARD
   ============================================================ */

const PHASE_LABEL = { PHASE_1: 'Phase 1', PHASE_2: 'Phase 2', FUNDED: 'Funded', FAILED: 'Failed' };

function KpiCard({ label, value, sub, icon, accent, children, flash }) {
  return React.createElement('div', { className: 'card', style: { padding: 20, position: 'relative', overflow: 'hidden', transition: 'box-shadow .4s', boxShadow: flash ? '0 0 0 1px var(--or-line), 0 0 30px var(--or-soft)' : 'none' } },
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 } },
      React.createElement('span', { style: { fontSize: 12.5, color: 'var(--tx-2)', fontWeight: 500 } }, label),
      React.createElement('span', { style: { width: 32, height: 32, borderRadius: 'var(--r-sm)', background: accent ? 'var(--or-soft)' : 'var(--bg-3)', color: accent ? 'var(--or-1)' : 'var(--tx-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, React.createElement(Icon, { name: icon, size: 16 }))),
    React.createElement('div', { className: 'mono', style: { fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' } }, value),
    sub && React.createElement('div', { style: { fontSize: 12.5, color: 'var(--tx-2)', marginTop: 6 } }, sub),
    children);
}

function RuleRow({ ok, label, detail }) {
  return React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '1px solid var(--line-1)' } },
    React.createElement('span', { style: { width: 22, height: 22, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: ok ? 'var(--up-soft)' : 'var(--down-soft)', color: ok ? 'var(--up)' : 'var(--down)' } }, React.createElement(Icon, { name: ok ? 'check' : 'x', size: 13, stroke: 2.4 })),
    React.createElement('span', { style: { fontSize: 13.5, color: 'var(--tx-1)', flex: 1 } }, label),
    React.createElement('span', { className: 'mono', style: { fontSize: 12.5, color: 'var(--tx-2)' } }, detail));
}

function StatLine({ label, value, color }) {
  return React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--line-1)' } },
    React.createElement('span', { style: { fontSize: 13, color: 'var(--tx-2)' } }, label),
    React.createElement('span', { className: 'mono', style: { fontSize: 13.5, fontWeight: 600, color: color || 'var(--tx-1)' } }, value));
}

function Dashboard() {
  const user = requireAuth('TRADER');
  if (!user) return null;
  const [, force] = useState(0);
  const [flash, setFlash] = useState(false);
  const acc = window.ElaraDB.account(user.id);
  const refresh = useCallback(() => force(n => n + 1), []);
  useDbChange(useCallback((d) => {
    if (!d || d.type === 'storage' || (acc && d.accountId === acc.id)) {
      refresh();
      if (d && d.type === 'trade:add') { setFlash(true); setTimeout(() => setFlash(false), 2200); }
    }
  }, [acc, refresh]));

  const [range, setRange] = useState('All');

  if (!acc) return React.createElement('div', { style: { padding: 40 } }, 'No account found.');
  const trades = window.ElaraDB.trades(acc.id);
  const stats = window.ElaraDB.stats(acc.id);
  const rules = window.ElaraDB.rules(acc.id);
  let equity = window.ElaraDB.equity(acc.id);
  const now = Date.now();
  const ranges = { '1D': 864e5, '1W': 6048e5, '1M': 2592e6, 'All': Infinity };
  if (range !== 'All') equity = equity.filter((p, i) => i === 0 || now - p.t <= ranges[range]);
  if (equity.length < 2) equity = window.ElaraDB.equity(acc.id);

  const profit = stats.net;
  const targetAmt = acc.accountSize * rules.target;
  const targetPct = Math.min(100, (profit / targetAmt) * 100);
  const ddRemaining = acc.accountSize * rules.maxDD - rules.ddPct * acc.accountSize;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', href: 'dashboard.html' },
    { id: 'trades', label: 'My Trades', icon: 'trades', href: '#', onClick: e => { e.preventDefault(); document.getElementById('tradetable').scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
    { id: 'stats', label: 'Account Stats', icon: 'stats', href: '#' },
    { id: 'payout', label: 'Payout', icon: 'payout', href: '#' },
    { id: 'settings', label: 'Settings', icon: 'settings', href: '#' },
  ];

  const phaseBadge = React.createElement('span', { className: 'chip chip-or' }, PHASE_LABEL[acc.phase] + ' · ' + fmtMoneyShort(acc.accountSize) + ' Account');

  return React.createElement(AppShell, {
    items: navItems, active: 'dashboard', user, brandHref: 'index.html',
    title: 'Welcome back, ' + user.firstName, subtitle: 'Account ' + acc.id.slice(-6).toUpperCase() + ' · ' + (user.country || ''),
    badge: phaseBadge,
    headerRight: React.createElement('button', { className: 'btn btn-soft btn-sm', onClick: refresh }, React.createElement(Icon, { name: 'refresh', size: 14 }), React.createElement('span', { className: 'hide-sm' }, 'Refresh')),
  },
    /* KPI ROW */
    React.createElement('div', { className: 'kpi-grid', style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 } },
      React.createElement(KpiCard, { label: 'Account Balance', value: fmtMoney(acc.balance), icon: 'wallet', accent: true, flash, sub: 'Starting ' + fmtMoney(acc.accountSize, 0) }),
      React.createElement(KpiCard, { label: 'Total Profit', value: React.createElement('span', { style: { color: profit >= 0 ? 'var(--up)' : 'var(--down)' } }, fmtSigned(profit)), icon: profit >= 0 ? 'arrowUp' : 'arrowDown', sub: ((profit / acc.accountSize) * 100).toFixed(2) + '% of account' }),
      React.createElement(KpiCard, { label: 'Profit Target · ' + (rules.target * 100) + '%', value: fmtMoney(targetAmt, 0), icon: 'trend',
        sub: React.createElement('span', null, React.createElement('span', { style: { color: 'var(--or-2)' } }, targetPct.toFixed(0) + '%'), ' reached') },
        React.createElement('div', { style: { marginTop: 12 } }, React.createElement(ProgressBar, { value: targetPct }))),
      React.createElement(KpiCard, { label: 'Drawdown Used', value: (rules.ddPct * 100).toFixed(1) + '%', icon: 'shield',
        sub: 'Limit ' + (rules.maxDD * 100) + '% · ' + fmtMoneyShort(Math.max(0, ddRemaining)) + ' left' },
        React.createElement('div', { style: { marginTop: 12 } }, React.createElement(ProgressBar, { value: (rules.ddPct / rules.maxDD) * 100, color: rules.ddPct / rules.maxDD > 0.8 ? 'var(--down)' : rules.ddPct / rules.maxDD > 0.5 ? 'var(--gold)' : 'var(--up)' })))),

    /* PROGRESS + CHART ROW */
    React.createElement('div', { className: 'mid-grid', style: { display: 'grid', gridTemplateColumns: '320px 1fr', gap: 16, marginBottom: 20 } },
      React.createElement('div', { className: 'card', style: { padding: 22 } },
        React.createElement('div', { style: { fontWeight: 700, fontFamily: 'var(--f-display)', fontSize: 15, marginBottom: 18 } }, PHASE_LABEL[acc.phase] + ' Progress'),
        React.createElement('div', { style: { display: 'flex', justifyContent: 'center', marginBottom: 18 } },
          React.createElement(CircularProgress, { value: targetPct / 100, label: 'to target' })),
        React.createElement('div', { style: { textAlign: 'center', marginTop: -8, marginBottom: 16, fontSize: 12.5, color: 'var(--tx-2)' } },
          React.createElement('span', { className: 'mono', style: { color: 'var(--tx-1)', fontWeight: 600 } }, fmtMoneyShort(profit)), ' of ', React.createElement('span', { className: 'mono' }, fmtMoneyShort(targetAmt)), ' target'),
        React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--tx-2)', marginBottom: 14 } },
          React.createElement('span', null, React.createElement('b', { className: 'mono', style: { color: 'var(--tx-1)' } }, rules.daysTraded), ' days traded'),
          React.createElement('span', null, 'Min ', React.createElement('b', { className: 'mono', style: { color: 'var(--tx-1)' } }, rules.minDays))),
        React.createElement(RuleRow, { ok: rules.targetMet, label: 'Profit target', detail: targetPct.toFixed(0) + '%' }),
        React.createElement(RuleRow, { ok: rules.ddOk, label: 'Max drawdown', detail: (rules.ddPct * 100).toFixed(1) + '% / ' + (rules.maxDD * 100) + '%' }),
        React.createElement(RuleRow, { ok: rules.daysTraded >= rules.minDays, label: 'Min. trading days', detail: rules.daysTraded + ' / ' + rules.minDays }),
        React.createElement('div', { style: { marginTop: 16, padding: 12, borderRadius: 'var(--r-sm)', background: rules.targetMet && rules.ddOk ? 'var(--up-soft)' : 'var(--bg-3)', border: '1px solid ' + (rules.targetMet && rules.ddOk ? 'rgba(52,199,123,0.25)' : 'var(--line-1)'), fontSize: 12.5, color: rules.targetMet && rules.ddOk ? 'var(--up)' : 'var(--tx-2)', display: 'flex', alignItems: 'center', gap: 8 } },
          React.createElement(Icon, { name: rules.targetMet && rules.ddOk ? 'check' : 'clock', size: 15 }),
          rules.targetMet && rules.ddOk ? 'All rules met — eligible to advance.' : 'On track. Keep within drawdown to advance.')),

      React.createElement('div', { className: 'card', style: { padding: 22 } },
        React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 10 } },
          React.createElement('div', null,
            React.createElement('div', { style: { fontWeight: 700, fontFamily: 'var(--f-display)', fontSize: 15 } }, 'Account Equity'),
            React.createElement('div', { style: { fontSize: 12.5, color: 'var(--tx-2)', marginTop: 2 } }, 'Balance over time')),
          React.createElement('div', { style: { display: 'flex', gap: 2, padding: 3, background: 'var(--bg-0)', border: '1px solid var(--line-1)', borderRadius: 'var(--r-sm)' } },
            ['1D', '1W', '1M', 'All'].map(r => React.createElement('button', { key: r, onClick: () => setRange(r),
              style: { padding: '5px 12px', fontSize: 12, fontWeight: 600, border: 'none', borderRadius: 5, background: range === r ? 'var(--or-1)' : 'transparent', color: range === r ? '#fff' : 'var(--tx-3)' } }, r)))),
        React.createElement(EquityChart, { points: equity, height: 264 }))),

    /* TABLE + STATS ROW */
    React.createElement('div', { id: 'tradetable', className: 'bot-grid', style: { display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16 } },
      React.createElement(TradesTable, { trades, accountSize: acc.accountSize, pageSize: 8 }),
      React.createElement('div', { className: 'card', style: { padding: 22, height: 'fit-content' } },
        React.createElement('div', { style: { fontWeight: 700, fontFamily: 'var(--f-display)', fontSize: 15, marginBottom: 6 } }, 'Trade Statistics'),
        React.createElement('div', { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '14px 0 6px' } },
          React.createElement('span', { style: { fontSize: 12.5, color: 'var(--tx-2)' } }, 'Win Rate'),
          React.createElement('span', { className: 'mono', style: { fontWeight: 700, fontSize: 16, color: 'var(--or-2)' } }, stats.winRate.toFixed(1) + '%')),
        React.createElement(ProgressBar, { value: stats.winRate }),
        React.createElement('div', { style: { display: 'flex', gap: 6, fontSize: 11, color: 'var(--tx-3)', marginTop: 8, marginBottom: 10 } },
          React.createElement('span', { className: 'up' }, stats.wins + ' wins'), '·', React.createElement('span', { className: 'down' }, stats.losses + ' losses')),
        React.createElement(StatLine, { label: 'Profit Factor', value: isFinite(stats.profitFactor) ? stats.profitFactor.toFixed(2) : '∞', color: 'var(--tx-1)' }),
        React.createElement(StatLine, { label: 'Best Trade', value: fmtSigned(stats.best), color: 'var(--up)' }),
        React.createElement(StatLine, { label: 'Worst Trade', value: fmtSigned(stats.worst), color: 'var(--down)' }),
        React.createElement(StatLine, { label: 'Average Win', value: fmtSigned(stats.avgWin), color: 'var(--up)' }),
        React.createElement(StatLine, { label: 'Average Loss', value: fmtSigned(stats.avgLoss), color: 'var(--down)' }),
        React.createElement(StatLine, { label: 'Total Trades', value: stats.total, color: 'var(--tx-1)' }))));
}

ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(Dashboard));
