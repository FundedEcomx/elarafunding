/* ============================================================
   ADMIN — Add Trade form (auto-calc) + Bulk CSV import
   ============================================================ */
const SYMBOL_LIST = ['EURUSD','GBPUSD','USDJPY','AUDUSD','XAUUSD','NAS100','US30','BTCUSD','USOIL'];

function toLocalInput(ts) {
  const d = new Date(ts); const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function AddTradeForm({ account, user, onAdded, toast }) {
  const cfg = (s) => window.ElaraDB.SYMBOLS[s] || {};
  const [symbol, setSymbol] = useState('EURUSD');
  const [type, setType] = useState('BUY');
  const now = Date.now();
  const [openTime, setOpenTime] = useState(toLocalInput(now - 36e5));
  const [closeTime, setCloseTime] = useState(toLocalInput(now - 6e5));
  const [lot, setLot] = useState('0.50');
  const [openPrice, setOpenPrice] = useState('');
  const [closePrice, setClosePrice] = useState('');
  const [sl, setSl] = useState('');
  const [tp, setTp] = useState('');
  const [plOverride, setPlOverride] = useState(null);
  const [notes, setNotes] = useState('');
  const [live, setLive] = useState(null);
  const [fetching, setFetching] = useState(false);
  const [errors, setErrors] = useState({});

  const c = cfg(symbol);
  const placeholderPrice = () => { const r = c.range || [1, 2]; return ((r[0] + r[1]) / 2).toFixed(c.decimals); };

  const autoPL = useMemo(() => {
    const o = parseFloat(openPrice), cl = parseFloat(closePrice), l = parseFloat(lot);
    if (isNaN(o) || isNaN(cl) || isNaN(l)) return null;
    return window.ElaraDB.calcPL(symbol, type, l, o, cl);
  }, [openPrice, closePrice, lot, symbol, type]);
  const effectivePL = plOverride != null ? parseFloat(plOverride) : autoPL;

  const fetchLive = () => {
    setFetching(true);
    setTimeout(() => {
      const r = c.range || [1, 2];
      const mid = r[0] + Math.random() * (r[1] - r[0]);
      const spread = (c.pip || 0.0001) * (1 + Math.random() * 2);
      const bid = mid, ask = mid + spread;
      setLive({ bid: bid.toFixed(c.decimals), ask: ask.toFixed(c.decimals), at: new Date().toLocaleTimeString('en-US', { hour12: false }) });
      setFetching(false);
    }, 700);
  };
  useEffect(() => { setLive(null); setOpenPrice(''); setClosePrice(''); setSl(''); setTp(''); setPlOverride(null); }, [symbol]);

  const submit = () => {
    const e = {};
    if (!parseFloat(lot) || parseFloat(lot) <= 0) e.lot = 1;
    if (!parseFloat(openPrice)) e.openPrice = 1;
    if (!parseFloat(closePrice)) e.closePrice = 1;
    if (new Date(closeTime) < new Date(openTime)) e.closeTime = 1;
    setErrors(e);
    if (Object.keys(e).length) { toast('Please fix the highlighted fields.', 'error'); return; }
    window.ElaraDB.addTrade(account.id, {
      symbol, type,
      openTime: new Date(openTime).getTime(), closeTime: new Date(closeTime).getTime(),
      lot: parseFloat(lot), openPrice: parseFloat(openPrice), closePrice: parseFloat(closePrice),
      stopLoss: sl ? parseFloat(sl) : null, takeProfit: tp ? parseFloat(tp) : null,
      profitLoss: +(effectivePL || 0).toFixed(2), notes, createdAt: Date.now(),
    });
    toast(`Trade added to ${user.firstName}'s account · ${fmtSigned(effectivePL || 0)}`);
    setOpenPrice(''); setClosePrice(''); setSl(''); setTp(''); setPlOverride(null); setNotes('');
    onAdded && onAdded();
  };

  const lbl = (t) => React.createElement('label', { className: 'label' }, t);
  const numField = (val, set, key, ph, opts = {}) => React.createElement('input', {
    className: 'field field-mono' + (errors[key] ? ' err' : ''), type: 'number', value: val, placeholder: ph,
    step: opts.step || 'any', onChange: e => { set(e.target.value); if (key === 'openPrice' || key === 'closePrice') setPlOverride(null); } });

  return React.createElement('div', { className: 'card', style: { padding: 24 } },
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 } },
      React.createElement('span', { style: { width: 38, height: 38, borderRadius: 'var(--r-sm)', background: 'var(--or-soft)', color: 'var(--or-1)', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, React.createElement(Icon, { name: 'add', size: 19 })),
      React.createElement('div', null,
        React.createElement('div', { style: { fontWeight: 700, fontFamily: 'var(--f-display)', fontSize: 16 } }, 'Add Trade'),
        React.createElement('div', { style: { fontSize: 12.5, color: 'var(--tx-2)' } }, 'Posting to ', React.createElement('b', { style: { color: 'var(--or-2)' } }, user.firstName + ' ' + user.lastName), ' · ' + fmtMoneyShort(account.accountSize) + ' account'))),

    /* symbol + type */
    React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 } },
      React.createElement('div', null, lbl('Symbol'),
        React.createElement('select', { className: 'field field-mono', value: symbol, onChange: e => setSymbol(e.target.value) },
          SYMBOL_LIST.map(s => React.createElement('option', { key: s, value: s }, s + (s === 'XAUUSD' ? ' (GOLD)' : ''))))),
      React.createElement('div', null, lbl('Trade Type'),
        React.createElement('div', { style: { display: 'flex', gap: 8 } },
          ['BUY', 'SELL'].map(t => React.createElement('button', { key: t, type: 'button', onClick: () => setType(t),
            style: { flex: 1, padding: '10px', borderRadius: 'var(--r-sm)', fontWeight: 700, fontSize: 13.5, fontFamily: 'var(--f-mono)',
              border: '1px solid ' + (type === t ? (t === 'BUY' ? 'var(--up)' : 'var(--down)') : 'var(--line-2)'),
              background: type === t ? (t === 'BUY' ? 'var(--up-soft)' : 'var(--down-soft)') : 'var(--bg-1)',
              color: type === t ? (t === 'BUY' ? 'var(--up)' : 'var(--down)') : 'var(--tx-3)' } }, t)))) ),

    /* live price reference */
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 14px', background: 'var(--bg-1)', border: '1px solid var(--line-1)', borderRadius: 'var(--r-sm)', marginBottom: 14 } },
      React.createElement('div', { style: { fontSize: 12.5, color: 'var(--tx-2)', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } },
        React.createElement('span', { style: { width: 7, height: 7, borderRadius: 99, background: live ? 'var(--up)' : 'var(--tx-4)', boxShadow: live ? '0 0 8px var(--up)' : 'none' } }),
        live ? React.createElement(React.Fragment, null,
          'Market ', React.createElement('b', { className: 'mono', style: { color: 'var(--tx-1)' } }, symbol), ' — bid ',
          React.createElement('b', { className: 'mono', style: { color: 'var(--down)' } }, live.bid), ' / ask ',
          React.createElement('b', { className: 'mono', style: { color: 'var(--up)' } }, live.ask),
          React.createElement('span', { style: { color: 'var(--tx-3)', marginLeft: 6 } }, '· ' + live.at))
          : 'Pull a live market reference price for ' + symbol),
      React.createElement('button', { type: 'button', className: 'btn btn-soft btn-sm', onClick: fetchLive, disabled: fetching },
        fetching ? React.createElement('span', { style: { width: 13, height: 13, border: '2px solid var(--line-3)', borderTopColor: 'var(--or-1)', borderRadius: '50%', display: 'inline-block', animation: 'spin .7s linear infinite' } })
          : React.createElement(Icon, { name: 'refresh', size: 13 }),
        'Fetch Live Price')),

    /* times */
    React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 } },
      React.createElement('div', null, lbl('Open Time'), React.createElement('input', { className: 'field field-mono', type: 'datetime-local', step: '1', value: openTime, onChange: e => setOpenTime(e.target.value) })),
      React.createElement('div', null, lbl('Close Time'), React.createElement('input', { className: 'field field-mono' + (errors.closeTime ? ' err' : ''), type: 'datetime-local', step: '1', value: closeTime, onChange: e => setCloseTime(e.target.value) }))),

    /* lot + prices */
    React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 14 } },
      React.createElement('div', null, lbl('Lot Size'), numField(lot, setLot, 'lot', '0.50', { step: '0.01' })),
      React.createElement('div', null, lbl('Open Price'),
        React.createElement('div', { style: { display: 'flex', gap: 6 } }, numField(openPrice, setOpenPrice, 'openPrice', placeholderPrice()),
          live && React.createElement('button', { type: 'button', title: 'Use ask', className: 'btn btn-soft', style: { padding: '0 10px' }, onClick: () => setOpenPrice(live.ask) }, '↵'))),
      React.createElement('div', null, lbl('Close Price'),
        React.createElement('div', { style: { display: 'flex', gap: 6 } }, numField(closePrice, setClosePrice, 'closePrice', placeholderPrice()),
          live && React.createElement('button', { type: 'button', title: 'Use bid', className: 'btn btn-soft', style: { padding: '0 10px' }, onClick: () => setClosePrice(live.bid) })))),

    React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 18 } },
      React.createElement('div', null, lbl('Stop Loss (optional)'), numField(sl, setSl, 'sl', '—')),
      React.createElement('div', null, lbl('Take Profit (optional)'), numField(tp, setTp, 'tp', '—'))),

    /* auto P/L */
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, padding: '14px 16px', borderRadius: 'var(--r-md)', background: effectivePL == null ? 'var(--bg-1)' : (effectivePL >= 0 ? 'var(--up-soft)' : 'var(--down-soft)'), border: '1px solid ' + (effectivePL == null ? 'var(--line-1)' : (effectivePL >= 0 ? 'rgba(52,199,123,0.3)' : 'rgba(240,86,74,0.3)')), marginBottom: 18 } },
      React.createElement('div', null,
        React.createElement('div', { style: { fontSize: 12, color: 'var(--tx-2)', marginBottom: 4 } }, 'Calculated Profit / Loss', plOverride != null && React.createElement('span', { style: { color: 'var(--or-2)', marginLeft: 6 } }, '· manual override')),
        React.createElement('div', { className: 'mono', style: { fontSize: 26, fontWeight: 700, color: effectivePL == null ? 'var(--tx-3)' : (effectivePL >= 0 ? 'var(--up)' : 'var(--down)') } }, effectivePL == null ? '—' : fmtSigned(effectivePL))),
      React.createElement('div', { style: { textAlign: 'right' } },
        React.createElement('div', { style: { fontSize: 11, color: 'var(--tx-3)', marginBottom: 4 } }, 'Override ($)'),
        React.createElement('input', { className: 'field field-mono', type: 'number', placeholder: autoPL != null ? autoPL.toFixed(2) : '0.00', value: plOverride ?? '', onChange: e => setPlOverride(e.target.value === '' ? null : e.target.value), style: { width: 120, textAlign: 'right' } }))),

    React.createElement('div', { style: { marginBottom: 18 } }, lbl('Notes (internal only — not shown to trader)'),
      React.createElement('textarea', { className: 'field', rows: 2, placeholder: 'e.g. London session breakout', value: notes, onChange: e => setNotes(e.target.value), style: { resize: 'vertical', fontFamily: 'var(--f-body)' } })),

    React.createElement('button', { type: 'button', className: 'btn btn-primary btn-lg', style: { width: '100%' }, onClick: submit },
      React.createElement(Icon, { name: 'add', size: 17 }), 'Add Trade to Account'));
}

/* ---------- Bulk CSV import ---------- */
function BulkImport({ account, user, onAdded, toast }) {
  const [rows, setRows] = useState([]);
  const [raw, setRaw] = useState('');
  const sample = 'symbol,type,openTime,closeTime,lot,openPrice,closePrice,profitLoss\nEURUSD,BUY,2025-06-02 09:30:00,2025-06-02 11:15:00,0.50,1.08420,1.08650,115.00\nXAUUSD,SELL,2025-06-03 14:00:00,2025-06-03 15:30:00,0.30,2410.50,2404.20,189.00';

  const parse = (text) => {
    const lines = text.trim().split(/\r?\n/).filter(Boolean);
    if (!lines.length) { setRows([]); return; }
    const head = lines[0].split(',').map(h => h.trim());
    const out = lines.slice(1).map((ln, i) => {
      const cells = ln.split(','); const obj = {}; head.forEach((h, j) => obj[h] = (cells[j] || '').trim());
      const valid = obj.symbol && (obj.type === 'BUY' || obj.type === 'SELL') && !isNaN(parseFloat(obj.lot)) && !isNaN(parseFloat(obj.openPrice)) && !isNaN(parseFloat(obj.closePrice));
      return { ...obj, _row: i + 1, _valid: valid };
    });
    setRows(out);
  };
  const onFile = (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { setRaw(r.result); parse(r.result); }; r.readAsText(f); };

  const confirm = () => {
    const valid = rows.filter(r => r._valid);
    valid.forEach(r => {
      const o = parseFloat(r.openPrice), cl = parseFloat(r.closePrice), l = parseFloat(r.lot);
      const pl = r.profitLoss && !isNaN(parseFloat(r.profitLoss)) ? parseFloat(r.profitLoss) : window.ElaraDB.calcPL(r.symbol, r.type, l, o, cl);
      window.ElaraDB.addTrade(account.id, { symbol: r.symbol, type: r.type,
        openTime: new Date(r.openTime).getTime() || Date.now(), closeTime: new Date(r.closeTime).getTime() || Date.now(),
        lot: l, openPrice: o, closePrice: cl, stopLoss: r.stopLoss ? parseFloat(r.stopLoss) : null, takeProfit: r.takeProfit ? parseFloat(r.takeProfit) : null,
        profitLoss: +pl.toFixed(2), notes: 'Bulk import', createdAt: Date.now() });
    });
    toast(`${valid.length} trades imported to ${user.firstName}'s account.`);
    setRows([]); setRaw(''); onAdded && onAdded();
  };

  return React.createElement('div', { className: 'card', style: { padding: 24 } },
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, gap: 12, flexWrap: 'wrap' } },
      React.createElement('div', null,
        React.createElement('div', { style: { fontWeight: 700, fontFamily: 'var(--f-display)', fontSize: 16 } }, 'Bulk Import'),
        React.createElement('div', { style: { fontSize: 12.5, color: 'var(--tx-2)' } }, 'Upload a CSV — validated before anything is written')),
      React.createElement('div', { style: { display: 'flex', gap: 8 } },
        React.createElement('button', { className: 'btn btn-soft btn-sm', onClick: () => { setRaw(sample); parse(sample); } }, 'Load sample'),
        React.createElement('label', { className: 'btn btn-soft btn-sm', style: { cursor: 'pointer' } }, React.createElement(Icon, { name: 'upload', size: 14 }), 'Choose CSV',
          React.createElement('input', { type: 'file', accept: '.csv', onChange: onFile, style: { display: 'none' } })))),
    React.createElement('textarea', { className: 'field field-mono', rows: 4, placeholder: sample, value: raw, onChange: e => { setRaw(e.target.value); parse(e.target.value); }, style: { resize: 'vertical', fontSize: 12, marginBottom: 14 } }),
    rows.length > 0 && React.createElement('div', null,
      React.createElement('div', { style: { display: 'flex', gap: 10, marginBottom: 10, fontSize: 12.5 } },
        React.createElement('span', { className: 'chip chip-buy' }, rows.filter(r => r._valid).length + ' valid'),
        rows.some(r => !r._valid) && React.createElement('span', { className: 'chip chip-sell' }, rows.filter(r => !r._valid).length + ' invalid')),
      React.createElement('div', { style: { maxHeight: 220, overflowY: 'auto', border: '1px solid var(--line-1)', borderRadius: 'var(--r-sm)' } },
        React.createElement('table', { style: { width: '100%', borderCollapse: 'collapse', fontSize: 12 } },
          React.createElement('thead', null, React.createElement('tr', null, ['#','Symbol','Type','Lot','Open','Close','P/L',''].map(h => React.createElement('th', { key: h, style: { textAlign: 'left', padding: '8px 10px', color: 'var(--tx-3)', fontSize: 10.5, textTransform: 'uppercase', position: 'sticky', top: 0, background: 'var(--bg-3)' } }, h)))),
          React.createElement('tbody', null, rows.map((r, i) => React.createElement('tr', { key: i, style: { background: r._valid ? 'transparent' : 'var(--down-soft)' } },
            React.createElement('td', { style: cellS }, r._row),
            React.createElement('td', { style: { ...cellS, fontFamily: 'var(--f-mono)' } }, r.symbol || '—'),
            React.createElement('td', { style: cellS }, React.createElement('span', { className: 'chip ' + (r.type === 'BUY' ? 'chip-buy' : r.type === 'SELL' ? 'chip-sell' : 'chip-neutral') }, r.type || '?')),
            React.createElement('td', { style: { ...cellS, fontFamily: 'var(--f-mono)' } }, r.lot),
            React.createElement('td', { style: { ...cellS, fontFamily: 'var(--f-mono)' } }, r.openPrice),
            React.createElement('td', { style: { ...cellS, fontFamily: 'var(--f-mono)' } }, r.closePrice),
            React.createElement('td', { style: { ...cellS, fontFamily: 'var(--f-mono)' } }, r.profitLoss || 'auto'),
            React.createElement('td', { style: cellS }, r._valid ? React.createElement('span', { style: { color: 'var(--up)' } }, React.createElement(Icon, { name: 'check', size: 13 })) : React.createElement('span', { style: { color: 'var(--down)' } }, React.createElement(Icon, { name: 'x', size: 13 }))))))) ),
      React.createElement('button', { className: 'btn btn-primary', style: { width: '100%', marginTop: 14 }, disabled: !rows.some(r => r._valid), onClick: confirm },
        'Import ' + rows.filter(r => r._valid).length + ' Trades')));
}
const cellS = { padding: '7px 10px', borderTop: '1px solid var(--line-1)', whiteSpace: 'nowrap' };

Object.assign(window, { AddTradeForm, BulkImport });
