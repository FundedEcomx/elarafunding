/* ============================================================
   CHARTS — lightweight SVG visualizations (no deps)
   ============================================================ */

/* ---------- Equity line chart with hover tooltip + range ---------- */
function EquityChart({ points, height = 280, accent = 'var(--or-1)' }) {
  const wrapRef = useRef(null);
  const [w, setW] = useState(800);
  const [hover, setHover] = useState(null);
  useEffect(() => {
    const ro = new ResizeObserver(es => setW(es[0].contentRect.width));
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);
  const pad = { l: 64, r: 18, t: 18, b: 30 };
  const iw = Math.max(10, w - pad.l - pad.r), ih = height - pad.t - pad.b;
  const vals = points.map(p => p.v);
  let min = Math.min(...vals), max = Math.max(...vals);
  const span = (max - min) || 1; min -= span * 0.12; max += span * 0.12;
  const n = points.length;
  const x = (i) => pad.l + (n <= 1 ? iw / 2 : (i / (n - 1)) * iw);
  const y = (v) => pad.t + ih - ((v - min) / (max - min)) * ih;
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const area = `${line} L${x(n - 1).toFixed(1)},${pad.t + ih} L${x(0).toFixed(1)},${pad.t + ih} Z`;
  const ticks = 4;
  const start = points[0]?.v ?? 0;

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    let best = 0, bd = Infinity;
    for (let i = 0; i < n; i++) { const d = Math.abs(x(i) - mx); if (d < bd) { bd = d; best = i; } }
    setHover(best);
  };
  return React.createElement('div', { ref: wrapRef, style: { position: 'relative', width: '100%' } },
    React.createElement('svg', { width: w, height, onMouseMove: onMove, onMouseLeave: () => setHover(null), style: { display: 'block' } },
      React.createElement('defs', null,
        React.createElement('linearGradient', { id: 'eqfill', x1: 0, y1: 0, x2: 0, y2: 1 },
          React.createElement('stop', { offset: '0%', stopColor: accent, stopOpacity: 0.22 }),
          React.createElement('stop', { offset: '100%', stopColor: accent, stopOpacity: 0 }))),
      [...Array(ticks + 1)].map((_, i) => {
        const v = min + (i / ticks) * (max - min); const yy = y(v);
        return React.createElement('g', { key: i },
          React.createElement('line', { x1: pad.l, y1: yy, x2: w - pad.r, y2: yy, stroke: 'var(--line-1)', strokeWidth: 1 }),
          React.createElement('text', { x: pad.l - 10, y: yy + 4, textAnchor: 'end', fill: 'var(--tx-3)', fontSize: 10.5, fontFamily: 'var(--f-mono)' }, fmtMoneyShort(v)));
      }),
      React.createElement('line', { x1: pad.l, y1: y(start), x2: w - pad.r, y2: y(start), stroke: 'var(--line-3)', strokeWidth: 1, strokeDasharray: '4 4' }),
      React.createElement('path', { d: area, fill: 'url(#eqfill)' }),
      React.createElement('path', { d: line, fill: 'none', stroke: accent, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' }),
      hover != null && React.createElement('g', null,
        React.createElement('line', { x1: x(hover), y1: pad.t, x2: x(hover), y2: pad.t + ih, stroke: 'var(--line-3)', strokeWidth: 1 }),
        React.createElement('circle', { cx: x(hover), cy: y(points[hover].v), r: 4.5, fill: accent, stroke: 'var(--bg-2)', strokeWidth: 2 })),
    ),
    hover != null && points[hover] && (() => {
      const p = points[hover]; const left = Math.min(Math.max(x(hover) - 80, 6), w - 168);
      return React.createElement('div', { style: { position: 'absolute', top: 8, left, pointerEvents: 'none', background: 'var(--bg-4)', border: '1px solid var(--line-2)', borderRadius: 'var(--r-sm)', padding: '9px 12px', fontSize: 12, boxShadow: 'var(--sh-2)', minWidth: 150 } },
        React.createElement('div', { className: 'mono', style: { fontWeight: 700, fontSize: 14 } }, fmtMoney(p.v)),
        React.createElement('div', { style: { color: 'var(--tx-3)', fontSize: 11, marginTop: 2 } }, fmtDate(p.t)),
        p.trade && React.createElement('div', { style: { marginTop: 6, paddingTop: 6, borderTop: '1px solid var(--line-1)', display: 'flex', justifyContent: 'space-between', gap: 8 } },
          React.createElement('span', { className: 'mono', style: { color: 'var(--tx-2)' } }, p.trade.symbol + ' ' + p.trade.type),
          React.createElement('span', { className: 'mono', style: { color: p.trade.profitLoss >= 0 ? 'var(--up)' : 'var(--down)', fontWeight: 600 } }, fmtSigned(p.trade.profitLoss))));
    })()
  );
}

/* ---------- Circular progress (phase progress arc) ---------- */
function CircularProgress({ value, size = 168, stroke = 13, label, sub }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  const off = c * (1 - pct);
  return React.createElement('div', { style: { position: 'relative', width: size, height: size } },
    React.createElement('svg', { width: size, height: size, style: { transform: 'rotate(-90deg)' } },
      React.createElement('circle', { cx: size/2, cy: size/2, r, fill: 'none', stroke: 'var(--bg-4)', strokeWidth: stroke }),
      React.createElement('circle', { cx: size/2, cy: size/2, r, fill: 'none', stroke: 'var(--or-1)', strokeWidth: stroke, strokeLinecap: 'round', strokeDasharray: c, strokeDashoffset: off, style: { transition: 'stroke-dashoffset 1s var(--ease)' } })),
    React.createElement('div', { style: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' } },
      React.createElement('div', { className: 'mono', style: { fontSize: size * 0.2, fontWeight: 700, color: 'var(--tx-1)' } }, Math.round(pct * 100) + '%'),
      label && React.createElement('div', { style: { fontSize: 11.5, color: 'var(--tx-2)', marginTop: 2 } }, label),
      sub && React.createElement('div', { style: { fontSize: 10.5, color: 'var(--tx-3)' } }, sub))
  );
}

/* ---------- Linear progress bar ---------- */
function ProgressBar({ value, color = 'var(--or-1)', height = 8, track = 'var(--bg-4)' }) {
  return React.createElement('div', { style: { width: '100%', height, background: track, borderRadius: 99, overflow: 'hidden' } },
    React.createElement('div', { style: { width: Math.max(0, Math.min(100, value)) + '%', height: '100%', background: color, borderRadius: 99, transition: 'width 1s var(--ease)' } }));
}

/* ---------- Drawdown gauge (half circle) ---------- */
function Gauge({ value, max, size = 150, label }) {
  const pct = Math.max(0, Math.min(1, value / max));
  const r = size / 2 - 12;
  const cx = size / 2, cy = size / 2;
  const a0 = Math.PI, a1 = 0;
  const ang = a0 + (a1 - a0) * pct;
  const pt = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [sx, sy] = pt(a0), [ex, ey] = pt(a1), [hx, hy] = pt(ang);
  const col = pct < 0.5 ? 'var(--up)' : pct < 0.8 ? 'var(--gold)' : 'var(--down)';
  return React.createElement('div', { style: { textAlign: 'center' } },
    React.createElement('svg', { width: size, height: size / 2 + 16 },
      React.createElement('path', { d: `M${sx},${sy} A${r},${r} 0 0 1 ${ex},${ey}`, fill: 'none', stroke: 'var(--bg-4)', strokeWidth: 11, strokeLinecap: 'round' }),
      React.createElement('path', { d: `M${sx},${sy} A${r},${r} 0 0 1 ${hx},${hy}`, fill: 'none', stroke: col, strokeWidth: 11, strokeLinecap: 'round', style: { transition: 'all 1s var(--ease)' } })),
    React.createElement('div', { style: { marginTop: -8 } },
      React.createElement('div', { className: 'mono', style: { fontSize: 22, fontWeight: 700, color: col } }, Math.round(pct * 100) + '%'),
      label && React.createElement('div', { style: { fontSize: 11.5, color: 'var(--tx-2)' } }, label)));
}

Object.assign(window, { EquityChart, CircularProgress, ProgressBar, Gauge });
