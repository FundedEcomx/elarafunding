/* ============================================================
   ADMIN PORTAL — overview, users, user detail, add trades
   ============================================================ */
const PHASES = { PHASE_1: 'Phase 1', PHASE_2: 'Phase 2', FUNDED: 'Funded', FAILED: 'Failed' };
const PHASE_COLOR = { PHASE_1: 'chip-or', PHASE_2: 'chip-neutral', FUNDED: 'chip-buy', FAILED: 'chip-sell' };

function MiniStat({ label, value, icon, accent, delta }) {
  return React.createElement('div', { className: 'card', style: { padding: 20 } },
    React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: 14 } },
      React.createElement('span', { style: { fontSize: 12.5, color: 'var(--tx-2)' } }, label),
      React.createElement('span', { style: { width: 32, height: 32, borderRadius: 'var(--r-sm)', background: accent ? 'var(--or-soft)' : 'var(--bg-3)', color: accent ? 'var(--or-1)' : 'var(--tx-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, React.createElement(Icon, { name: icon, size: 16 }))),
    React.createElement('div', { className: 'mono', style: { fontSize: 26, fontWeight: 700 } }, value),
    delta && React.createElement('div', { style: { fontSize: 12, color: 'var(--tx-3)', marginTop: 6 } }, delta));
}

function Overview({ go }) {
  const users = window.ElaraDB.users();
  const accounts = window.ElaraDB.accounts();
  const trades = window.ElaraDB.allTrades();
  const totalPL = trades.reduce((s, t) => s + t.profitLoss, 0);
  const activity = [...trades].sort((a, b) => b.createdAt - a.createdAt).slice(0, 8).map(t => {
    const acc = accounts.find(a => a.id === t.accountId); const u = acc && window.ElaraDB.user(acc.userId);
    return { t, u };
  });
  return React.createElement('div', null,
    React.createElement('div', { className: 'kpi-grid', style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 } },
      React.createElement(MiniStat, { label: 'Total Users', value: users.length, icon: 'users', accent: true, delta: 'Across ' + new Set(users.map(u => u.country)).size + ' countries' }),
      React.createElement(MiniStat, { label: 'Active Accounts', value: accounts.filter(a => a.status === 'ACTIVE').length, icon: 'wallet', delta: accounts.filter(a => a.phase === 'FUNDED').length + ' funded' }),
      React.createElement(MiniStat, { label: 'Trades Logged', value: fmtNum(trades.length), icon: 'trades', delta: 'All accounts' }),
      React.createElement(MiniStat, { label: 'Net P/L (all)', value: React.createElement('span', { style: { color: totalPL >= 0 ? 'var(--up)' : 'var(--down)' } }, fmtSigned(totalPL)), icon: 'trend', delta: 'Simulated' })),
    React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }, className: 'mid-grid' },
      React.createElement('div', { className: 'card', style: { padding: 22 } },
        React.createElement('div', { style: { fontWeight: 700, fontFamily: 'var(--f-display)', fontSize: 15, marginBottom: 16 } }, 'Recent Activity'),
        React.createElement('div', null, activity.map((a, i) => React.createElement('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--line-1)' } },
          React.createElement('span', { style: { width: 30, height: 30, borderRadius: '50%', background: 'var(--bg-4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'var(--or-2)', flexShrink: 0 } }, a.u ? a.u.firstName[0] + a.u.lastName[0] : '??'),
          React.createElement('div', { style: { flex: 1, minWidth: 0, fontSize: 13 } },
            React.createElement('span', { style: { color: 'var(--tx-1)', fontWeight: 600 } }, a.u ? a.u.firstName + ' ' + a.u.lastName : 'Unknown'),
            React.createElement('span', { style: { color: 'var(--tx-2)' } }, ' · '),
            React.createElement('span', { className: 'chip ' + (a.t.type === 'BUY' ? 'chip-buy' : 'chip-sell'), style: { fontSize: 10 } }, a.t.type),
            React.createElement('span', { className: 'mono', style: { color: 'var(--tx-2)', marginLeft: 6 } }, a.t.symbol)),
          React.createElement('span', { className: 'mono', style: { fontSize: 13, fontWeight: 700, color: a.t.profitLoss >= 0 ? 'var(--up)' : 'var(--down)' } }, fmtSigned(a.t.profitLoss)),
          React.createElement('span', { style: { fontSize: 11, color: 'var(--tx-3)', width: 56, textAlign: 'right' } }, timeAgo(a.t.createdAt))))) ),
      React.createElement('div', { className: 'card', style: { padding: 22 } },
        React.createElement('div', { style: { fontWeight: 700, fontFamily: 'var(--f-display)', fontSize: 15, marginBottom: 16 } }, 'Accounts by Phase'),
        React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
          ['PHASE_1', 'PHASE_2', 'FUNDED'].map(ph => {
            const n = accounts.filter(a => a.phase === ph).length;
            const pct = accounts.length ? (n / accounts.length) * 100 : 0;
            return React.createElement('div', { key: ph },
              React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 } },
                React.createElement('span', { style: { color: 'var(--tx-2)' } }, PHASES[ph]),
                React.createElement('span', { className: 'mono', style: { fontWeight: 600 } }, n + ' · ' + pct.toFixed(0) + '%')),
              React.createElement(ProgressBar, { value: pct, color: ph === 'FUNDED' ? 'var(--up)' : 'var(--or-1)' }));
          })),
        React.createElement('button', { className: 'btn btn-soft', style: { width: '100%', marginTop: 20 }, onClick: () => go('users') }, React.createElement(Icon, { name: 'users', size: 16 }), 'Manage all users'))));
}

function UsersTable({ go, openUser }) {
  const [q, setQ] = useState('');
  const [phase, setPhase] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [, force] = useState(0);
  const users = window.ElaraDB.users();
  let rows = users.map(u => ({ u, acc: window.ElaraDB.account(u.id) }));
  if (q.trim()) { const s = q.toLowerCase(); rows = rows.filter(r => (r.u.firstName + ' ' + r.u.lastName).toLowerCase().includes(s) || r.u.email.toLowerCase().includes(s) || (r.acc && r.acc.id.toLowerCase().includes(s))); }
  if (phase !== 'ALL') rows = rows.filter(r => r.acc && r.acc.phase === phase);
  if (status !== 'ALL') rows = rows.filter(r => (r.u.status || 'ACTIVE') === status);

  return React.createElement('div', null,
    React.createElement('div', { style: { display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' } },
      React.createElement('div', { style: { position: 'relative', flex: 1, minWidth: 200 } },
        React.createElement('span', { style: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--tx-3)', display: 'flex' } }, React.createElement(Icon, { name: 'search', size: 16 })),
        React.createElement('input', { className: 'field', placeholder: 'Search name, email, or account ID…', value: q, onChange: e => setQ(e.target.value), style: { paddingLeft: 38 } })),
      React.createElement('select', { className: 'field', value: phase, onChange: e => setPhase(e.target.value), style: { width: 'auto' } },
        React.createElement('option', { value: 'ALL' }, 'All phases'), ...['PHASE_1', 'PHASE_2', 'FUNDED'].map(p => React.createElement('option', { key: p, value: p }, PHASES[p]))),
      React.createElement('select', { className: 'field', value: status, onChange: e => setStatus(e.target.value), style: { width: 'auto' } },
        React.createElement('option', { value: 'ALL' }, 'All statuses'), React.createElement('option', { value: 'ACTIVE' }, 'Active'), React.createElement('option', { value: 'SUSPENDED' }, 'Suspended'))),

    React.createElement('div', { className: 'card', style: { overflow: 'hidden' } },
      React.createElement('div', { className: 'table-scroll', style: { overflowX: 'auto' } },
        React.createElement('table', { style: { width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 920 } },
          React.createElement('thead', null, React.createElement('tr', null, ['Trader', 'Country', 'Account', 'Phase', 'Balance', 'P/L', 'Status', ''].map(h =>
            React.createElement('th', { key: h, style: { textAlign: h === 'Balance' || h === 'P/L' ? 'right' : 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--tx-2)', borderBottom: '1px solid var(--line-2)', background: 'var(--bg-3)', whiteSpace: 'nowrap' } }, h)))),
          React.createElement('tbody', null, rows.map(({ u, acc }, i) => {
            const pl = acc ? acc.balance - acc.accountSize : 0;
            const suspended = (u.status || 'ACTIVE') === 'SUSPENDED';
            return React.createElement('tr', { key: u.id, style: { background: i % 2 ? 'var(--bg-1)' : 'var(--bg-2)', opacity: suspended ? 0.6 : 1, cursor: 'pointer' }, onClick: () => openUser(u.id) },
              React.createElement('td', { style: cellPad },
                React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 11 } },
                  React.createElement('span', { style: { width: 34, height: 34, borderRadius: '50%', background: 'var(--bg-4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--or-2)', flexShrink: 0 } }, u.firstName[0] + u.lastName[0]),
                  React.createElement('div', null,
                    React.createElement('div', { style: { fontWeight: 600 } }, u.firstName + ' ' + u.lastName, ' ', u.flag),
                    React.createElement('div', { style: { fontSize: 11.5, color: 'var(--tx-3)' } }, u.email)))),
              React.createElement('td', { style: { ...cellPad, color: 'var(--tx-2)' } }, u.country),
              React.createElement('td', { style: { ...cellPad, fontFamily: 'var(--f-mono)', color: 'var(--tx-2)' } }, acc ? fmtMoneyShort(acc.accountSize) : '—'),
              React.createElement('td', { style: cellPad }, acc && React.createElement('span', { className: 'chip ' + PHASE_COLOR[acc.phase] }, PHASES[acc.phase])),
              React.createElement('td', { style: { ...cellPad, textAlign: 'right', fontFamily: 'var(--f-mono)', fontWeight: 600 } }, acc ? fmtMoney(acc.balance) : '—'),
              React.createElement('td', { style: { ...cellPad, textAlign: 'right', fontFamily: 'var(--f-mono)', fontWeight: 700, color: pl >= 0 ? 'var(--up)' : 'var(--down)' } }, fmtSigned(pl)),
              React.createElement('td', { style: cellPad }, React.createElement('span', { className: 'chip ' + (suspended ? 'chip-sell' : 'chip-buy') }, suspended ? 'Suspended' : 'Active')),
              React.createElement('td', { style: { ...cellPad, textAlign: 'right' }, onClick: e => e.stopPropagation() },
                React.createElement('div', { style: { display: 'inline-flex', gap: 6 } },
                  React.createElement('button', { className: 'btn btn-soft btn-sm', title: 'View / Add trades', onClick: () => openUser(u.id) }, React.createElement(Icon, { name: 'eye', size: 14 })),
                  React.createElement('button', { className: 'btn btn-soft btn-sm', title: suspended ? 'Reactivate' : 'Suspend', onClick: () => { window.ElaraDB.setUserStatus(u.id, suspended ? 'ACTIVE' : 'SUSPENDED'); force(n => n + 1); } }, React.createElement(Icon, { name: suspended ? 'check' : 'ban', size: 14 })))));
          })))) ));
}

function UserDetail({ userId, back, toast }) {
  const [tab, setTab] = useState('add');
  const [, force] = useState(0);
  const refresh = useCallback(() => force(n => n + 1), []);
  const u = window.ElaraDB.user(userId);
  const acc = window.ElaraDB.account(userId);
  if (!u || !acc) return React.createElement('div', null, 'User not found.');
  const trades = window.ElaraDB.trades(acc.id);
  const stats = window.ElaraDB.stats(acc.id);
  const pl = acc.balance - acc.accountSize;

  return React.createElement('div', null,
    React.createElement('button', { className: 'btn btn-ghost btn-sm', style: { marginBottom: 16 }, onClick: back }, React.createElement(Icon, { name: 'chevron', size: 14, style: { transform: 'rotate(90deg)' } }), 'All users'),
    /* profile card */
    React.createElement('div', { className: 'card', style: { padding: 24, marginBottom: 18 } },
      React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' } },
        React.createElement('span', { style: { width: 60, height: 60, borderRadius: '50%', background: 'var(--bg-4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: 'var(--or-2)', fontFamily: 'var(--f-display)' } }, u.firstName[0] + u.lastName[0]),
        React.createElement('div', { style: { flex: 1, minWidth: 200 } },
          React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } },
            React.createElement('h2', { style: { fontSize: 22 } }, u.firstName + ' ' + u.lastName, ' ', React.createElement('span', { style: { fontSize: 18 } }, u.flag)),
            React.createElement('span', { className: 'chip ' + PHASE_COLOR[acc.phase] }, PHASES[acc.phase])),
          React.createElement('div', { style: { fontSize: 13, color: 'var(--tx-2)', marginTop: 4 } }, u.email + ' · ' + u.country + ' · Account ' + acc.id.slice(-6).toUpperCase())),
        React.createElement('div', { style: { display: 'flex', gap: 26 } },
          [['Balance', fmtMoney(acc.balance), 'var(--tx-1)'], ['Net P/L', fmtSigned(pl), pl >= 0 ? 'var(--up)' : 'var(--down)'], ['Win Rate', stats.winRate.toFixed(0) + '%', 'var(--or-2)'], ['Trades', stats.total, 'var(--tx-1)']].map((s, i) =>
            React.createElement('div', { key: i, style: { textAlign: 'right' } },
              React.createElement('div', { className: 'mono', style: { fontSize: 18, fontWeight: 700, color: s[2] } }, s[1]),
              React.createElement('div', { style: { fontSize: 11, color: 'var(--tx-3)' } }, s[0]))))),
      React.createElement('div', { style: { display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' } },
        ['PHASE_1', 'PHASE_2', 'FUNDED'].map(ph => React.createElement('button', { key: ph, className: 'btn btn-sm ' + (acc.phase === ph ? 'btn-primary' : 'btn-soft'), onClick: () => { window.ElaraDB.setPhase(u.id, ph); refresh(); } }, 'Set ' + PHASES[ph])))),

    /* tabs */
    React.createElement('div', { style: { display: 'flex', gap: 4, marginBottom: 16, borderBottom: '1px solid var(--line-1)' } },
      [['add', 'Add Trade'], ['bulk', 'Bulk Import'], ['history', 'Trade History (' + trades.length + ')']].map(t =>
        React.createElement('button', { key: t[0], onClick: () => setTab(t[0]),
          style: { padding: '11px 16px', background: 'none', border: 'none', borderBottom: '2px solid ' + (tab === t[0] ? 'var(--or-1)' : 'transparent'), color: tab === t[0] ? 'var(--tx-1)' : 'var(--tx-2)', fontWeight: 600, fontSize: 14, marginBottom: -1 } }, t[1]))),

    tab === 'add' && React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }, className: 'detail-grid' },
      React.createElement(AddTradeForm, { account: acc, user: u, toast, onAdded: refresh }),
      React.createElement('div', { className: 'card', style: { padding: 22, height: 'fit-content' } },
        React.createElement('div', { style: { fontWeight: 700, fontFamily: 'var(--f-display)', fontSize: 15, marginBottom: 14 } }, 'Latest Trades'),
        trades.length === 0 ? React.createElement('div', { style: { color: 'var(--tx-3)', fontSize: 13, padding: '20px 0', textAlign: 'center' } }, 'No trades yet.') :
        [...trades].sort((a, b) => b.closeTime - a.closeTime).slice(0, 8).map(t => React.createElement('div', { key: t.id, style: { display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '1px solid var(--line-1)' } },
          React.createElement('span', { className: 'chip ' + (t.type === 'BUY' ? 'chip-buy' : 'chip-sell'), style: { fontSize: 10 } }, t.type),
          React.createElement('span', { className: 'mono', style: { fontSize: 13, fontWeight: 600, flex: 1 } }, t.symbol),
          React.createElement('span', { style: { fontSize: 11, color: 'var(--tx-3)' } }, fmtDateShort(t.closeTime)),
          React.createElement('span', { className: 'mono', style: { fontSize: 13, fontWeight: 700, color: t.profitLoss >= 0 ? 'var(--up)' : 'var(--down)', width: 84, textAlign: 'right' } }, fmtSigned(t.profitLoss))))) ),

    tab === 'bulk' && React.createElement(BulkImport, { account: acc, user: u, toast, onAdded: refresh }),
    tab === 'history' && React.createElement(TradesTable, { trades, accountSize: acc.accountSize, pageSize: 10 }));
}

function AdminApp() {
  const user = requireAuth('ADMIN');
  if (!user) return null;
  const [view, setView] = useState('overview');
  const [selUser, setSelUser] = useState(null);
  const [, force] = useState(0);
  const { push, node } = useToasts();
  useDbChange(useCallback(() => force(n => n + 1), []));

  const go = (v) => { setView(v); setSelUser(null); };
  const openUser = (id) => { setSelUser(id); setView('users'); };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: 'overview', href: '#', onClick: e => { e.preventDefault(); go('overview'); } },
    { id: 'users', label: 'Users', icon: 'users', href: '#', onClick: e => { e.preventDefault(); go('users'); } },
    { id: 'add', label: 'Add Trades', icon: 'add', href: '#', onClick: e => { e.preventDefault(); setView('add'); setSelUser(null); } },
    { id: 'history', label: 'Trade History', icon: 'trades', href: '#', onClick: e => { e.preventDefault(); go('history'); } },
    { id: 'settings', label: 'Settings', icon: 'settings', href: '#', onClick: e => { e.preventDefault(); go('settings'); } },
  ];

  let title = 'Admin Overview', subtitle = 'Platform-wide operations', content;
  if (view === 'overview') { content = React.createElement(Overview, { go }); }
  else if (view === 'users' && selUser) { title = 'User Detail'; subtitle = 'Manage account & trades'; content = React.createElement(UserDetail, { userId: selUser, back: () => setSelUser(null), toast: push }); }
  else if (view === 'users') { title = 'User Management'; subtitle = window.ElaraDB.users().length + ' traders'; content = React.createElement(UsersTable, { go, openUser }); }
  else if (view === 'add') { title = 'Add Trades'; subtitle = 'Select a trader to post trades'; content = React.createElement(AddTradePicker, { openUser }); }
  else if (view === 'history') { title = 'All Trade History'; subtitle = 'Every trade across all accounts'; content = React.createElement(GlobalHistory); }
  else { title = 'Settings'; subtitle = 'Platform configuration'; content = React.createElement(SettingsPanel, { reseed: () => { window.ElaraDB.reseed(); push('Demo data reset.'); force(n => n + 1); } }); }

  const activeNav = view === 'users' && selUser ? 'users' : view;
  return React.createElement(React.Fragment, null, node,
    React.createElement(AppShell, {
      items: navItems, active: activeNav, user, brandHref: 'index.html',
      title, subtitle, badge: React.createElement('span', { className: 'chip chip-or' }, 'ADMIN'),
      headerRight: React.createElement('button', { className: 'btn btn-primary btn-sm', onClick: () => { setView('add'); setSelUser(null); } }, React.createElement(Icon, { name: 'add', size: 14 }), React.createElement('span', { className: 'hide-sm' }, 'Add Trade')),
    }, content));
}

function AddTradePicker({ openUser }) {
  const users = window.ElaraDB.users();
  return React.createElement('div', null,
    React.createElement('p', { style: { color: 'var(--tx-2)', fontSize: 14, marginBottom: 18 } }, 'Choose the trader whose account you want to post trades to.'),
    React.createElement('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 } },
      users.map(u => { const acc = window.ElaraDB.account(u.id); const pl = acc.balance - acc.accountSize;
        return React.createElement('button', { key: u.id, className: 'card', onClick: () => openUser(u.id), style: { padding: 20, textAlign: 'left', cursor: 'pointer', transition: 'border-color .2s' },
          onMouseEnter: e => e.currentTarget.style.borderColor = 'var(--or-line)', onMouseLeave: e => e.currentTarget.style.borderColor = 'var(--line-1)' },
          React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 } },
            React.createElement('span', { style: { width: 42, height: 42, borderRadius: '50%', background: 'var(--bg-4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--or-2)' } }, u.firstName[0] + u.lastName[0]),
            React.createElement('div', null, React.createElement('div', { style: { fontWeight: 600 } }, u.firstName + ' ' + u.lastName, ' ', u.flag),
              React.createElement('span', { className: 'chip ' + PHASE_COLOR[acc.phase], style: { marginTop: 4 } }, PHASES[acc.phase]))),
          React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 13 } },
            React.createElement('span', { style: { color: 'var(--tx-2)' } }, fmtMoneyShort(acc.accountSize) + ' account'),
            React.createElement('span', { className: 'mono', style: { fontWeight: 700, color: pl >= 0 ? 'var(--up)' : 'var(--down)' } }, fmtSigned(pl))),
          React.createElement('div', { className: 'btn btn-soft btn-sm', style: { width: '100%', marginTop: 14, pointerEvents: 'none' } }, React.createElement(Icon, { name: 'add', size: 14 }), 'Add trades')); })));
}

function GlobalHistory() {
  const accounts = window.ElaraDB.accounts();
  const all = window.ElaraDB.allTrades().map(t => {
    const acc = accounts.find(a => a.id === t.accountId); const u = acc && window.ElaraDB.user(acc.userId);
    return { ...t, _trader: u ? u.firstName + ' ' + u.lastName : '—' };
  });
  // reuse trades table; accountSize 0 so running shows raw cumulative — acceptable for global view
  return React.createElement('div', null,
    React.createElement('div', { style: { fontSize: 13, color: 'var(--tx-2)', marginBottom: 14 } }, all.length + ' trades across ' + accounts.length + ' accounts. Open a user to manage their trades individually.'),
    React.createElement(TradesTable, { trades: all, accountSize: 0, pageSize: 14 }));
}

function SettingsPanel({ reseed }) {
  return React.createElement('div', { style: { maxWidth: 560 } },
    React.createElement('div', { className: 'card', style: { padding: 24 } },
      React.createElement('div', { style: { fontWeight: 700, fontFamily: 'var(--f-display)', fontSize: 16, marginBottom: 6 } }, 'Demo Data'),
      React.createElement('p', { style: { color: 'var(--tx-2)', fontSize: 13.5, lineHeight: 1.6 } }, 'This prototype stores all users, accounts, and trades in your browser. Reset to restore the original seeded traders and trades.'),
      React.createElement('button', { className: 'btn btn-soft', style: { marginTop: 14 }, onClick: reseed }, React.createElement(Icon, { name: 'refresh', size: 15 }), 'Reset demo data')));
}
const cellPad = { padding: '12px 16px', borderBottom: '1px solid var(--line-1)', whiteSpace: 'nowrap' };

Object.assign(window, { AdminApp, Overview, UsersTable, UserDetail, AddTradePicker, GlobalHistory });
ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(AdminApp));
