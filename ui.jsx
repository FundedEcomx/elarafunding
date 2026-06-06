/* ============================================================
   ELARA FUNDING — Shared UI kit (React, exported to window)
   ============================================================ */
const { useState, useEffect, useRef, useMemo, useCallback } = React;

/* ---------- Brand mark ----------
   Three ascending bars forming an abstract "E" / candlestick ladder. */
function Mark({ size = 28, mono = false }) {
  const a = mono ? 'currentColor' : 'var(--or-1)';
  const b = mono ? 'currentColor' : '#F4F2EE';
  return (
    React.createElement('svg', { width: size, height: size, viewBox: '0 0 32 32', fill: 'none', 'aria-hidden': true },
      React.createElement('rect', { x: 4, y: 20, width: 24, height: 5, rx: 1.5, fill: a }),
      React.createElement('rect', { x: 4, y: 13, width: 17, height: 5, rx: 1.5, fill: b, opacity: mono ? 0.85 : 1 }),
      React.createElement('rect', { x: 4, y: 6, width: 10, height: 5, rx: 1.5, fill: b, opacity: mono ? 0.6 : 0.55 }),
    )
  );
}

function Wordmark({ size = 19, light }) {
  return (
    React.createElement('span', {
      style: { display: 'inline-flex', alignItems: 'center', gap: 10, fontFamily: 'var(--f-display)',
        fontWeight: 800, fontSize: size, letterSpacing: '-0.02em', color: 'var(--tx-1)' }
    },
      React.createElement(Mark, { size: size * 1.45 }),
      React.createElement('span', null,
        'ELARA',
        React.createElement('span', { style: { color: 'var(--or-1)', marginLeft: 6, fontWeight: 700 } }, 'FUNDING')
      )
    )
  );
}

/* ---------- Formatters ---------- */
const fmtMoney = (v, dp = 2) =>
  (v < 0 ? '-$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
const fmtMoneyShort = (v) => {
  const a = Math.abs(v); const s = v < 0 ? '-' : '';
  if (a >= 1e6) return s + '$' + (a / 1e6).toFixed(2) + 'M';
  if (a >= 1e3) return s + '$' + (a / 1e3).toFixed(1) + 'K';
  return s + '$' + a.toFixed(0);
};
const fmtSigned = (v, dp = 2) => (v >= 0 ? '+' : '-') + '$' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
const fmtNum = (v, dp = 0) => Number(v).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
const fmtDate = (ts) => {
  const d = new Date(ts);
  const mo = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()];
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())} ${mo} ${d.getFullYear()}, ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};
const fmtDateShort = (ts) => {
  const d = new Date(ts);
  const mo = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()];
  return `${String(d.getDate()).padStart(2,'0')} ${mo}`;
};
const timeAgo = (ts) => {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return s + 's ago';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  return Math.floor(s / 86400) + 'd ago';
};

/* ---------- Icons (minimal line set, lucide-ish) ---------- */
const ICONS = {
  dashboard: 'M3 13h8V3H3v10zm10 8h8V3h-8v18zM3 21h8v-6H3v6z',
  trades: 'M3 3v18h18 M7 14l4-4 3 3 5-6',
  stats: 'M12 20V10 M6 20V4 M18 20v-7',
  payout: 'M3 7h18v12H3z M3 11h18 M7 15h4',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-2.82 1.17V21a2 2 0 11-4 0v-.09A1.65 1.65 0 008 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.6 14a1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 8a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 008 4.6a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09A1.65 1.65 0 0017 4.6a1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0021 9.4',
  users: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M9 11a4 4 0 100-8 4 4 0 000 8z M23 21v-2a4 4 0 00-3-3.87 M16 3.13a4 4 0 010 7.75',
  add: 'M12 5v14 M5 12h14',
  overview: 'M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z',
  logout: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9',
  bell: 'M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 01-3.46 0',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16z M21 21l-4.35-4.35',
  check: 'M20 6L9 17l-5-5',
  x: 'M18 6L6 18 M6 6l12 12',
  chevron: 'M6 9l6 6 6-6',
  chevronR: 'M9 18l6-6-6-6',
  arrowUp: 'M12 19V5 M5 12l7-7 7 7',
  arrowDown: 'M12 5v14 M19 12l-7 7-7-7',
  arrowRight: 'M5 12h14 M12 5l7 7-7 7',
  download: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 15V3',
  upload: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M17 8l-5-5-5 5 M12 3v12',
  filter: 'M22 3H2l8 9.46V19l4 2v-8.54z',
  clock: 'M12 22a10 10 0 100-20 10 10 0 000 20z M12 6v6l4 2',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  zap: 'M13 2L3 14h9l-1 8 10-12h-9z',
  globe: 'M12 22a10 10 0 100-20 10 10 0 000 20z M2 12h20 M12 2a15 15 0 010 20 15 15 0 010-20z',
  star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z',
  trophy: 'M6 9a6 6 0 0012 0V3H6v6z M6 5H3v2a3 3 0 003 3 M18 5h3v2a3 3 0 01-3 3 M9 21h6 M12 15v6',
  wallet: 'M21 12V7H5a2 2 0 010-4h14v4 M3 5v14a2 2 0 002 2h16v-5 M18 12a2 2 0 000 4h4v-4z',
  menu: 'M3 12h18 M3 6h18 M3 18h18',
  refresh: 'M23 4v6h-6 M1 20v-6h6 M3.51 9a9 9 0 0114.85-3.36L23 10 M1 14l4.64 4.36A9 9 0 0020.49 15',
  trend: 'M23 6l-9.5 9.5-5-5L1 18 M17 6h6v6',
  lock: 'M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z M7 11V7a5 5 0 0110 0v4',
  mail: 'M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z M22 6l-10 7L2 6',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 15a3 3 0 100-6 3 3 0 000 6z',
  trash: 'M3 6h18 M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6 M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2',
  edit: 'M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7 M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4z',
  ban: 'M12 22a10 10 0 100-20 10 10 0 000 20z M4.93 4.93l14.14 14.14',
  support: 'M12 22a10 10 0 100-20 10 10 0 000 20z M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3 M12 17h.01',
  infinity: 'M18.178 8c-2.347 0-3.515 1.704-4.93 3.563l-.014.018C11.78 13.5 10.77 16 7.822 16 5.16 16 3 14.21 3 12s2.16-4 4.822-4c2.348 0 3.516 1.704 4.93 3.563l.014.018C14.22 13.5 15.23 16 18.178 16 20.84 16 23 14.21 23 12s-2.16-4-4.822-4z',
  plus: 'M12 5v14 M5 12h14',
};
function Icon({ name, size = 18, stroke = 1.7, style, className }) {
  const d = ICONS[name] || ICONS.dashboard;
  return React.createElement('svg', {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', strokeWidth: stroke, strokeLinecap: 'round', strokeLinejoin: 'round',
    style, className, 'aria-hidden': true,
  }, d.split(' M').map((seg, i) => React.createElement('path', { key: i, d: (i ? 'M' : '') + seg })));
}

/* ---------- CountUp ---------- */
function useCountUp(target, { duration = 1100, dp = 0, start = 0 } = {}) {
  const [val, setVal] = useState(start);
  const ref = useRef({ raf: 0, from: start });
  useEffect(() => {
    const from = ref.current.from;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const e = 1 - Math.pow(1 - p, 3);
      const v = from + (target - from) * e;
      setVal(v);
      if (p < 1) ref.current.raf = requestAnimationFrame(tick);
      else ref.current.from = target;
    };
    ref.current.raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(ref.current.raf);
  }, [target, duration]);
  return val;
}

/* ---------- Reveal on scroll ---------- */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal:not(.in)');
    const io = new IntersectionObserver((ents) => {
      ents.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  });
}

/* ---------- Live DB subscription ---------- */
function useDbChange(cb) {
  useEffect(() => {
    const onLocal = (e) => cb(e.detail);
    const onStorage = (e) => { if (e.key === 'elara_ping' || e.key && e.key.startsWith('elara_')) cb({ type: 'storage' }); };
    window.addEventListener('elara:change', onLocal);
    window.addEventListener('storage', onStorage);
    return () => { window.removeEventListener('elara:change', onLocal); window.removeEventListener('storage', onStorage); };
  }, [cb]);
}

/* ---------- Toast ---------- */
function useToasts() {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((msg, kind = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts(t => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3600);
  }, []);
  const node = React.createElement('div', {
    style: { position: 'fixed', top: 18, right: 18, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10 }
  }, toasts.map(t => React.createElement('div', {
    key: t.id,
    style: {
      display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
      background: 'var(--bg-4)', border: '1px solid var(--line-2)', borderLeft: `3px solid ${t.kind==='error'?'var(--down)':'var(--up)'}`,
      borderRadius: 'var(--r-md)', boxShadow: 'var(--sh-3)', fontSize: 14, fontWeight: 500,
      color: 'var(--tx-1)', minWidth: 220, animation: 'slideIn .3s var(--ease)',
    }
  },
    React.createElement('span', { style: { color: t.kind==='error'?'var(--down)':'var(--up)', display:'flex' } },
      React.createElement(Icon, { name: t.kind==='error'?'x':'check', size: 16 })),
    t.msg
  )));
  return { push, node };
}

/* ---------- Guard: redirect if not authed / wrong role ---------- */
function requireAuth(role) {
  const u = window.ElaraDB.currentUser();
  if (!u) { location.href = 'auth.html'; return null; }
  if (role && u.role !== role) {
    location.href = u.role === 'ADMIN' ? 'admin.html' : 'dashboard.html';
    return null;
  }
  return u;
}

Object.assign(window, {
  Mark, Wordmark, Icon, useCountUp, useReveal, useDbChange, useToasts, requireAuth,
  fmtMoney, fmtMoneyShort, fmtSigned, fmtNum, fmtDate, fmtDateShort, timeAgo,
});

/* keyframes used by toasts */
(function () {
  const s = document.createElement('style');
  s.textContent = '@keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:none}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.45}}';
  document.head.appendChild(s);
})();
