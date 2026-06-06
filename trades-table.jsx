/* ============================================================
   TRADES TABLE — sortable / filterable / paginated / CSV
   ============================================================ */
function TradesTable({ trades, accountSize, compact, pageSize = 12 }) {
  const [sort, setSort] = useState({ key: 'closeTime', dir: 'desc' });
  const [page, setPage] = useState(0);
  const [fSym, setFSym] = useState('ALL');
  const [fType, setFType] = useState('ALL');
  const [q, setQ] = useState('');

  const symbols = useMemo(() => ['ALL', ...Array.from(new Set(trades.map(t => t.symbol)))], [trades]);
  const recentId = useMemo(() => {
    let id = null, max = 0;
    trades.forEach(t => { if (t.createdAt > max) { max = t.createdAt; id = t.id; } });
    return (Date.now() - max < 1000 * 60 * 60) ? id : null;
  }, [trades]);

  // running totals computed in chronological order
  const withRunning = useMemo(() => {
    const chrono = [...trades].sort((a, b) => a.closeTime - b.closeTime);
    let run = 0; const map = {};
    chrono.forEach(t => { run += t.profitLoss; map[t.id] = run; });
    return trades.map(t => ({ ...t, running: map[t.id] }));
  }, [trades]);

  const filtered = useMemo(() => {
    let r = withRunning;
    if (fSym !== 'ALL') r = r.filter(t => t.symbol === fSym);
    if (fType !== 'ALL') r = r.filter(t => t.type === fType);
    if (q.trim()) { const s = q.toLowerCase(); r = r.filter(t => t.symbol.toLowerCase().includes(s) || t.type.toLowerCase().includes(s)); }
    const dir = sort.dir === 'asc' ? 1 : -1;
    r = [...r].sort((a, b) => { const av = a[sort.key], bv = b[sort.key]; return av < bv ? -dir : av > bv ? dir : 0; });
    return r;
  }, [withRunning, fSym, fType, q, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const cur = Math.min(page, pages - 1);
  const rows = filtered.slice(cur * pageSize, cur * pageSize + pageSize);

  const setSortKey = (key) => setSort(s => ({ key, dir: s.key === key && s.dir === 'desc' ? 'asc' : 'desc' }));

  const exportCSV = () => {
    const head = ['#','Symbol','Type','Open Time','Close Time','Lot','Open','Close','SL','TP','P/L','Running'];
    const lines = [head.join(',')];
    filtered.forEach((t, i) => lines.push([i+1, t.symbol, t.type, new Date(t.openTime).toISOString(), new Date(t.closeTime).toISOString(), t.lot, t.openPrice, t.closePrice, t.stopLoss ?? '', t.takeProfit ?? '', t.profitLoss.toFixed(2), t.running.toFixed(2)].join(',')));
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'elara-trades.csv'; a.click();
  };

  const cols = [
    { k: 'idx', l: '#', w: 44, sticky: 0 },
    { k: 'symbol', l: 'Symbol', w: 92, sticky: 44, sortable: true },
    { k: 'type', l: 'Type', w: 78, sortable: true },
    { k: 'openTime', l: 'Open Time', w: 150, sortable: true },
    { k: 'closeTime', l: 'Close Time', w: 150, sortable: true },
    { k: 'lot', l: 'Lot', w: 64, sortable: true, num: true },
    { k: 'openPrice', l: 'Open', w: 94, num: true },
    { k: 'closePrice', l: 'Close', w: 94, num: true },
    { k: 'stopLoss', l: 'SL', w: 92, num: true },
    { k: 'takeProfit', l: 'TP', w: 92, num: true },
    { k: 'profitLoss', l: 'P/L ($)', w: 110, sortable: true, num: true },
    { k: 'running', l: 'Running', w: 116, num: true },
  ];

  const SortArrow = ({ k }) => sort.key === k ? React.createElement('span', { style: { color: 'var(--or-1)', marginLeft: 4 } }, sort.dir === 'asc' ? '↑' : '↓') : null;

  return React.createElement('div', { className: 'card', style: { overflow: 'hidden' } },
    /* toolbar */
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 12, padding: '16px 18px', borderBottom: '1px solid var(--line-1)', flexWrap: 'wrap' } },
      React.createElement('div', { style: { fontWeight: 700, fontFamily: 'var(--f-display)', fontSize: 15, marginRight: 'auto', display: 'flex', alignItems: 'center', gap: 10 } },
        'Trade History',
        React.createElement('span', { className: 'chip chip-neutral' }, filtered.length + ' trades')),
      React.createElement('div', { style: { position: 'relative' } },
        React.createElement('span', { style: { position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--tx-3)', display: 'flex' } }, React.createElement(Icon, { name: 'search', size: 14 })),
        React.createElement('input', { className: 'field field-mono', placeholder: 'Search…', value: q, onChange: e => { setQ(e.target.value); setPage(0); }, style: { width: 130, padding: '8px 10px 8px 30px', fontSize: 13 } })),
      React.createElement('select', { className: 'field', value: fSym, onChange: e => { setFSym(e.target.value); setPage(0); }, style: { width: 'auto', padding: '8px 10px', fontSize: 13 } },
        symbols.map(s => React.createElement('option', { key: s, value: s }, s === 'ALL' ? 'All symbols' : s))),
      React.createElement('div', { style: { display: 'flex', gap: 2, padding: 3, background: 'var(--bg-0)', border: '1px solid var(--line-1)', borderRadius: 'var(--r-sm)' } },
        ['ALL', 'BUY', 'SELL'].map(t => React.createElement('button', { key: t, onClick: () => { setFType(t); setPage(0); },
          style: { padding: '5px 11px', fontSize: 12, fontWeight: 600, border: 'none', borderRadius: 5, background: fType === t ? (t==='BUY'?'var(--up-soft)':t==='SELL'?'var(--down-soft)':'var(--bg-3)') : 'transparent', color: fType === t ? (t==='BUY'?'var(--up)':t==='SELL'?'var(--down)':'var(--tx-1)') : 'var(--tx-3)' } }, t))),
      React.createElement('button', { className: 'btn btn-soft btn-sm', onClick: exportCSV }, React.createElement(Icon, { name: 'download', size: 14 }), 'CSV')),

    /* table */
    React.createElement('div', { className: 'table-scroll', style: { overflowX: 'auto' } },
      React.createElement('table', { style: { width: '100%', borderCollapse: 'collapse', minWidth: 1080, fontSize: 13 } },
        React.createElement('thead', null,
          React.createElement('tr', null, cols.map(c => React.createElement('th', { key: c.k,
            onClick: c.sortable ? () => setSortKey(c.k) : undefined,
            style: { position: 'sticky', top: 0, background: 'var(--bg-3)', textAlign: c.num ? 'right' : 'left', padding: '11px 14px', fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--tx-2)', whiteSpace: 'nowrap', cursor: c.sortable ? 'pointer' : 'default', borderBottom: '1px solid var(--line-2)', left: c.sticky != null ? c.sticky : undefined, zIndex: c.sticky != null ? 2 : 1, minWidth: c.w } },
            c.l, React.createElement(SortArrow, { k: c.k })))) ),
        React.createElement('tbody', null,
          rows.length === 0 && React.createElement('tr', null, React.createElement('td', { colSpan: cols.length, style: { padding: 40, textAlign: 'center', color: 'var(--tx-3)' } }, 'No trades match your filters.')),
          rows.map((t, i) => {
            const live = t.id === recentId;
            return React.createElement('tr', { key: t.id, style: { background: i % 2 ? 'var(--bg-1)' : 'var(--bg-2)' } },
              React.createElement('td', { style: tdSticky(0, i, 'var(--tx-3)') }, cur * pageSize + i + 1),
              React.createElement('td', { style: { ...tdSticky(44, i), fontWeight: 600 } },
                React.createElement('span', { className: 'mono', style: { display: 'inline-flex', alignItems: 'center', gap: 6 } }, t.symbol,
                  live && React.createElement('span', { className: 'chip chip-or', style: { fontSize: 9, padding: '1px 6px', animation: 'pulse 1.4s infinite' } }, 'LIVE'))),
              React.createElement('td', td(), React.createElement('span', { className: 'chip ' + (t.type === 'BUY' ? 'chip-buy' : 'chip-sell') }, t.type)),
              React.createElement('td', tdMono('var(--tx-2)'), fmtDate(t.openTime)),
              React.createElement('td', tdMono('var(--tx-2)'), fmtDate(t.closeTime)),
              React.createElement('td', tdMono(null, 'right'), t.lot.toFixed(2)),
              React.createElement('td', tdMono(null, 'right'), window.ElaraDB.fmtPrice(t.symbol, t.openPrice)),
              React.createElement('td', tdMono(null, 'right'), window.ElaraDB.fmtPrice(t.symbol, t.closePrice)),
              React.createElement('td', tdMono('var(--tx-3)', 'right'), t.stopLoss ? window.ElaraDB.fmtPrice(t.symbol, t.stopLoss) : '—'),
              React.createElement('td', tdMono('var(--tx-3)', 'right'), t.takeProfit ? window.ElaraDB.fmtPrice(t.symbol, t.takeProfit) : '—'),
              React.createElement('td', { style: { ...tdBase, textAlign: 'right', fontFamily: 'var(--f-mono)', fontWeight: 700, color: t.profitLoss >= 0 ? 'var(--up)' : 'var(--down)' } }, fmtSigned(t.profitLoss)),
              React.createElement('td', { style: { ...tdBase, textAlign: 'right', fontFamily: 'var(--f-mono)', color: 'var(--tx-2)' } }, fmtMoney(accountSize + t.running)));
          }))
      )),

    /* pagination */
    pages > 1 && React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderTop: '1px solid var(--line-1)' } },
      React.createElement('span', { style: { fontSize: 12.5, color: 'var(--tx-3)' } }, `Page ${cur + 1} of ${pages}`),
      React.createElement('div', { style: { display: 'flex', gap: 6 } },
        React.createElement('button', { className: 'btn btn-soft btn-sm', disabled: cur === 0, onClick: () => setPage(cur - 1) }, 'Prev'),
        [...Array(pages)].slice(0, 6).map((_, i) => React.createElement('button', { key: i, onClick: () => setPage(i),
          className: 'btn btn-sm', style: { background: i === cur ? 'var(--or-1)' : 'var(--bg-3)', color: i === cur ? '#fff' : 'var(--tx-2)', border: '1px solid ' + (i === cur ? 'var(--or-1)' : 'var(--line-1)'), minWidth: 34 } }, i + 1)),
        React.createElement('button', { className: 'btn btn-soft btn-sm', disabled: cur >= pages - 1, onClick: () => setPage(cur + 1) }, 'Next')))
  );
}
const tdBase = { padding: '11px 14px', borderBottom: '1px solid var(--line-1)', whiteSpace: 'nowrap' };
const td = () => ({ style: tdBase });
const tdMono = (color, align) => ({ style: { ...tdBase, fontFamily: 'var(--f-mono)', color: color || 'var(--tx-1)', textAlign: align || 'left' } });
const tdSticky = (left, i, color) => ({ ...tdBase, position: 'sticky', left, background: i % 2 ? 'var(--bg-1)' : 'var(--bg-2)', fontFamily: 'var(--f-mono)', color: color || 'var(--tx-1)', zIndex: 1 });

window.TradesTable = TradesTable;
