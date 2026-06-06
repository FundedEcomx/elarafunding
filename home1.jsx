/* ============================================================
   HOMEPAGE — Part A: Nav, Hero, Trust, How It Works, Pricing
   ============================================================ */

/* ---------- Animated candlestick canvas (subtle hero bg) ---------- */
function CandlestickCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext('2d');
    let raf, w, h, dpr;
    let candles = [];
    const COUNT = 70;
    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function seed() {
      candles = []; let price = h * 0.55;
      for (let i = 0; i < COUNT; i++) {
        const dir = Math.random() > 0.48 ? 1 : -1;
        const body = 6 + Math.random() * 34;
        const open = price;
        price += dir * (Math.random() * 26 - 6);
        price = Math.max(h * 0.2, Math.min(h * 0.85, price));
        const close = price;
        candles.push({ open, close, hi: Math.min(open, close) - Math.random() * 22,
          lo: Math.max(open, close) + Math.random() * 22, up: close < open });
      }
    }
    let t = 0;
    function draw() {
      ctx.clearRect(0, 0, w, h);
      const cw = w / COUNT;
      const drift = (t * 0.15) % cw;
      candles.forEach((c, i) => {
        const x = i * cw - drift;
        const bob = Math.sin(t * 0.012 + i * 0.5) * 4;
        const cx = x + cw / 2;
        const up = c.up;
        const col = up ? '52,199,123' : '240,86,74';
        const o = 0.10 + (i / COUNT) * 0.06;
        ctx.strokeStyle = `rgba(${col},${o})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(cx, c.hi + bob); ctx.lineTo(cx, c.lo + bob); ctx.stroke();
        ctx.fillStyle = `rgba(${col},${o + 0.04})`;
        const top = Math.min(c.open, c.close) + bob;
        const bh = Math.max(2, Math.abs(c.close - c.open));
        ctx.fillRect(cx - cw * 0.28, top, cw * 0.56, bh);
      });
      t += 1;
      raf = requestAnimationFrame(draw);
    }
    resize(); seed(); draw();
    const onR = () => { resize(); seed(); };
    window.addEventListener('resize', onR);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onR); };
  }, []);
  return React.createElement('canvas', { ref, style: { position: 'absolute', inset: 0, width: '100%', height: '100%' } });
}

/* ---------- Navbar ---------- */
function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', on); on();
    return () => window.removeEventListener('scroll', on);
  }, []);
  const links = ['How It Works', 'Challenges', 'Pricing', 'FAQ', 'Blog'];
  const anchor = (l) => '#' + l.toLowerCase().replace(/[^a-z]/g, '');
  return (
    React.createElement('header', {
      style: {
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: scrolled ? 'rgba(20,20,19,0.86)' : 'rgba(20,20,19,0)',
        backdropFilter: scrolled ? 'blur(14px)' : 'none',
        borderBottom: `1px solid ${scrolled ? 'var(--line-1)' : 'transparent'}`,
        transition: 'all .3s var(--ease)',
      }
    },
      React.createElement('div', { style: { maxWidth: 1240, margin: '0 auto', padding: '0 28px', height: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
        React.createElement('a', { href: 'index.html' }, React.createElement(Wordmark, { size: 18 })),
        React.createElement('nav', { className: 'nav-links', style: { display: 'flex', gap: 30 } },
          links.map(l => React.createElement('a', {
            key: l, href: anchor(l),
            style: { fontSize: 14, fontWeight: 500, color: 'var(--tx-2)', transition: 'color .15s' },
            onMouseEnter: e => e.target.style.color = 'var(--tx-1)',
            onMouseLeave: e => e.target.style.color = 'var(--tx-2)',
          }, l))
        ),
        React.createElement('div', { className: 'nav-cta', style: { display: 'flex', alignItems: 'center', gap: 12 } },
          React.createElement('a', { href: 'auth.html', className: 'btn btn-ghost btn-sm' }, 'Login'),
          React.createElement('a', { href: 'auth.html?mode=register', className: 'btn btn-primary btn-sm' }, 'Start Challenge'),
        ),
        React.createElement('button', {
          className: 'nav-burger', onClick: () => setOpen(o => !o),
          style: { display: 'none', background: 'none', border: 'none', color: 'var(--tx-1)' }
        }, React.createElement(Icon, { name: open ? 'x' : 'menu', size: 24 })),
      ),
      open && React.createElement('div', {
        style: { background: 'var(--bg-1)', borderBottom: '1px solid var(--line-1)', padding: '12px 28px 20px', display: 'flex', flexDirection: 'column', gap: 4 }
      },
        links.map(l => React.createElement('a', { key: l, href: anchor(l), onClick: () => setOpen(false),
          style: { padding: '12px 0', fontSize: 16, color: 'var(--tx-1)', borderBottom: '1px solid var(--line-1)' } }, l)),
        React.createElement('div', { style: { display: 'flex', gap: 10, marginTop: 14 } },
          React.createElement('a', { href: 'auth.html', className: 'btn btn-ghost', style: { flex: 1 } }, 'Login'),
          React.createElement('a', { href: 'auth.html?mode=register', className: 'btn btn-primary', style: { flex: 1 } }, 'Start Challenge'),
        )
      )
    )
  );
}

/* ---------- Hero ---------- */
function Hero() {
  const traders = useCountUp(12000, { duration: 1400 });
  return (
    React.createElement('section', { className: 'grain', style: { position: 'relative', overflow: 'hidden', paddingTop: 70 } },
      React.createElement('div', { style: { position: 'absolute', inset: 0, opacity: 0.6 } }, React.createElement(CandlestickCanvas)),
      React.createElement('div', { style: {
        position: 'absolute', top: '-10%', left: '50%', transform: 'translateX(-50%)',
        width: 900, height: 520, background: 'radial-gradient(ellipse at center, var(--or-soft), transparent 65%)', pointerEvents: 'none'
      } }),
      React.createElement('div', { style: { position: 'relative', zIndex: 2, maxWidth: 1000, margin: '0 auto', padding: '110px 28px 90px', textAlign: 'center' } },
        React.createElement('div', { className: 'chip chip-or', style: { marginBottom: 26 } },
          React.createElement('span', { style: { width: 6, height: 6, borderRadius: 99, background: 'var(--or-1)', boxShadow: '0 0 8px var(--or-1)' } }),
          'SIMULATED EVALUATION ACCOUNTS'
        ),
        React.createElement('h1', { style: { fontSize: 'clamp(40px, 6.4vw, 76px)', fontWeight: 800, lineHeight: 1.02, letterSpacing: '-0.035em' } },
          'Prove Your Edge.', React.createElement('br'),
          React.createElement('span', { style: { color: 'var(--or-1)' } }, 'Trade Our Capital.')
        ),
        React.createElement('p', { style: { fontSize: 'clamp(16px,2vw,20px)', color: 'var(--tx-2)', maxWidth: 620, margin: '24px auto 0', lineHeight: 1.55 } },
          'Join thousands of funded traders earning performance rewards on simulated accounts up to ',
          React.createElement('span', { style: { color: 'var(--tx-1)', fontWeight: 600 } }, '$200,000'), '.'
        ),
        React.createElement('div', { style: { display: 'flex', gap: 14, justifyContent: 'center', marginTop: 36, flexWrap: 'wrap' } },
          React.createElement('a', { href: 'auth.html?mode=register', className: 'btn btn-primary btn-lg' }, 'Start Challenge', React.createElement(Icon, { name: 'arrowRight', size: 17 })),
          React.createElement('a', { href: '#pricing', className: 'btn btn-ghost btn-lg' }, 'Free Trial'),
        ),
        React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 26, color: 'var(--tx-2)', fontSize: 13.5 } },
          React.createElement('div', { style: { display: 'flex', gap: 2 } },
            [0,1,2,3,4].map(i => React.createElement('span', { key: i, style: { color: 'var(--gold)' } }, React.createElement(Icon, { name: 'star', size: 15, stroke: 0, style: { fill: 'var(--gold)' } })))),
          React.createElement('span', null, React.createElement('b', { style: { color: 'var(--tx-1)' } }, '4.8/5'), ' from 2,400+ reviews'),
        ),
        /* stat bar */
        React.createElement('div', { style: { display: 'flex', justifyContent: 'center', gap: 0, marginTop: 64, flexWrap: 'wrap' } },
          [['12,000+', 'Funded Traders'], ['$8.5M+', 'Total Paid Out'], ['95', 'Countries Served']].map((s, i) =>
            React.createElement('div', { key: i, style: { padding: '0 38px', borderLeft: i ? '1px solid var(--line-1)' : 'none' } },
              React.createElement('div', { className: 'mono', style: { fontSize: 30, fontWeight: 700, color: 'var(--or-1)', letterSpacing: '-0.02em' } }, s[0]),
              React.createElement('div', { style: { fontSize: 13, color: 'var(--tx-2)', marginTop: 4 } }, s[1]),
            ))
        )
      )
    )
  );
}

/* ---------- Trust bar ---------- */
function TrustBar() {
  const logos = ['BLOOMBERG', 'REUTERS', 'FINANCIAL POST', 'TRADERVUE', 'YAHOO FINANCE', 'INVESTING.COM', 'BENZINGA'];
  return (
    React.createElement('section', { style: { borderTop: '1px solid var(--line-1)', borderBottom: '1px solid var(--line-1)', background: 'var(--bg-1)', overflow: 'hidden' } },
      React.createElement('div', { style: { maxWidth: 1240, margin: '0 auto', padding: '26px 28px', display: 'flex', alignItems: 'center', gap: 40, flexWrap: 'wrap', justifyContent: 'center' } },
        React.createElement('span', { className: 'eyebrow', style: { color: 'var(--tx-3)', whiteSpace: 'nowrap' } }, 'As seen in'),
        logos.map(l => React.createElement('span', { key: l, style: { fontFamily: 'var(--f-display)', fontWeight: 700, fontSize: 15, color: 'var(--tx-3)', letterSpacing: '0.04em', opacity: 0.75 } }, l))
      )
    )
  );
}

/* ---------- How It Works ---------- */
function HowItWorks() {
  useReveal();
  const steps = [
    { n: '01', icon: 'trades', t: 'Take the Challenge', d: 'Hit your Phase 1 profit target trading a simulated account. Trade your own strategy, your own hours — no minimum days pressure.' },
    { n: '02', icon: 'shield', t: 'Pass Verification', d: 'Prove consistency in Phase 2 with a lower target. Stay within drawdown rules and confirm your edge is repeatable.' },
    { n: '03', icon: 'trophy', t: 'Get Funded', d: 'Trade a simulated Elara account and earn up to 90% of the performance reward. Scale your allocation as you grow.' },
  ];
  return (
    React.createElement('section', { id: 'howitworks', style: { maxWidth: 1240, margin: '0 auto', padding: '110px 28px' } },
      React.createElement('div', { className: 'reveal', style: { textAlign: 'center', marginBottom: 64 } },
        React.createElement('div', { className: 'eyebrow', style: { marginBottom: 14 } }, 'The Process'),
        React.createElement('h2', { style: { fontSize: 'clamp(30px,4vw,46px)' } }, 'Your Path to Getting Funded'),
        React.createElement('p', { style: { color: 'var(--tx-2)', fontSize: 17, maxWidth: 520, margin: '16px auto 0' } }, 'Three clear stages. Transparent rules. No hidden gotchas.')
      ),
      React.createElement('div', { className: 'steps-grid', style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24, position: 'relative' } },
        React.createElement('div', { className: 'steps-line', style: { position: 'absolute', top: 38, left: '17%', right: '17%', height: 1, borderTop: '1.5px dashed var(--or-line)', zIndex: 0 } }),
        steps.map((s, i) => React.createElement('div', { key: i, className: 'reveal', style: { transitionDelay: i * 90 + 'ms', position: 'relative', zIndex: 1, textAlign: 'center' } },
          React.createElement('div', { style: { width: 76, height: 76, borderRadius: '50%', background: 'var(--bg-2)', border: '1px solid var(--or-line)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 22px', boxShadow: '0 0 0 8px var(--bg-0)', position: 'relative' } },
            React.createElement('span', { className: 'mono', style: { position: 'absolute', top: -8, right: -8, fontSize: 11, fontWeight: 700, color: 'var(--or-1)', background: 'var(--bg-0)', padding: '2px 7px', borderRadius: 99, border: '1px solid var(--or-line)' } }, s.n),
            React.createElement('span', { style: { color: 'var(--or-1)' } }, React.createElement(Icon, { name: s.icon, size: 28 }))
          ),
          React.createElement('h3', { style: { fontSize: 21, marginBottom: 10 } }, s.t),
          React.createElement('p', { style: { color: 'var(--tx-2)', fontSize: 14.5, lineHeight: 1.6, maxWidth: 300, margin: '0 auto' } }, s.d)
        ))
      )
    )
  );
}

/* ---------- Pricing ---------- */
const PLAN_DATA = {
  '2-Step': { p1: '8%', p2: '5%', dd: '10%', daily: '5%', split: '90%' },
  '1-Step': { p1: '10%', p2: '—', dd: '6%', daily: '4%', split: '90%' },
  'Instant': { p1: '—', p2: '—', dd: '5%', daily: '4%', split: '80%' },
};
const SIZES = [
  { size: 5000, label: '$5K', fee: { '2-Step': 49, '1-Step': 59, 'Instant': 99 } },
  { size: 10000, label: '$10K', fee: { '2-Step': 89, '1-Step': 99, 'Instant': 179 } },
  { size: 25000, label: '$25K', fee: { '2-Step': 189, '1-Step': 219, 'Instant': 349 } },
  { size: 50000, label: '$50K', fee: { '2-Step': 289, '1-Step': 329, 'Instant': 549 } },
  { size: 100000, label: '$100K', fee: { '2-Step': 489, '1-Step': 549, 'Instant': 999 }, popular: true },
  { size: 200000, label: '$200K', fee: { '2-Step': 949, '1-Step': 1049, 'Instant': 1799 } },
];
function Pricing() {
  useReveal();
  const [tab, setTab] = useState('2-Step');
  const plan = PLAN_DATA[tab];
  return (
    React.createElement('section', { id: 'pricing', style: { background: 'var(--bg-1)', borderTop: '1px solid var(--line-1)', borderBottom: '1px solid var(--line-1)' } },
      React.createElement('div', { style: { maxWidth: 1240, margin: '0 auto', padding: '110px 28px' } },
        React.createElement('div', { className: 'reveal', style: { textAlign: 'center', marginBottom: 40 } },
          React.createElement('div', { className: 'eyebrow', style: { marginBottom: 14 } }, 'Challenges'),
          React.createElement('h2', { style: { fontSize: 'clamp(30px,4vw,46px)' } }, 'Choose Your Challenge'),
          React.createElement('p', { style: { color: 'var(--tx-2)', fontSize: 17, maxWidth: 520, margin: '16px auto 0' } }, 'One-time fee. Refunded with your first reward. No subscriptions, ever.')
        ),
        React.createElement('div', { className: 'reveal', style: { display: 'flex', justifyContent: 'center', marginBottom: 44 } },
          React.createElement('div', { style: { display: 'inline-flex', gap: 4, padding: 4, background: 'var(--bg-0)', border: '1px solid var(--line-1)', borderRadius: 'var(--r-pill)' } },
            Object.keys(PLAN_DATA).map(t => React.createElement('button', {
              key: t, onClick: () => setTab(t),
              style: {
                padding: '9px 22px', borderRadius: 'var(--r-pill)', border: 'none', fontSize: 14, fontWeight: 600,
                background: tab === t ? 'var(--or-1)' : 'transparent', color: tab === t ? '#fff' : 'var(--tx-2)',
                transition: 'all .2s var(--ease)',
              }
            }, t))
          )
        ),
        React.createElement('div', { className: 'pricing-grid', style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 } },
          SIZES.map((s, i) => React.createElement(PriceCard, { key: s.size, s, plan, tab, delay: (i % 3) * 70 }))
        )
      )
    )
  );
}
function PriceCard({ s, plan, tab, delay }) {
  const [hov, setHov] = useState(false);
  const rows = [
    ['Phase 1 target', plan.p1], ['Phase 2 target', plan.p2],
    ['Max drawdown', plan.dd], ['Daily loss limit', plan.daily], ['Reward split', 'up to ' + plan.split],
  ];
  return (
    React.createElement('div', {
      className: 'reveal',
      onMouseEnter: () => setHov(true), onMouseLeave: () => setHov(false),
      style: {
        transitionDelay: delay + 'ms',
        position: 'relative', background: 'var(--bg-2)',
        border: `1px solid ${s.popular ? 'var(--or-line)' : (hov ? 'var(--line-3)' : 'var(--line-1)')}`,
        borderRadius: 'var(--r-lg)', padding: '28px 26px',
        transform: hov ? 'translateY(-6px)' : 'none',
        boxShadow: hov ? '0 18px 40px rgba(0,0,0,.4)' + (s.popular ? ', 0 0 0 1px var(--or-line)' : '') : (s.popular ? '0 0 40px var(--or-soft)' : 'none'),
        transition: 'transform .25s var(--ease), box-shadow .25s var(--ease), border-color .25s',
      }
    },
      s.popular && React.createElement('div', { className: 'chip chip-or', style: { position: 'absolute', top: -11, left: 26, fontSize: 10.5, fontWeight: 700, background: 'var(--or-1)', color: '#fff', border: 'none' } }, 'MOST POPULAR'),
      React.createElement('div', { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' } },
        React.createElement('div', { className: 'mono', style: { fontSize: 34, fontWeight: 700, color: 'var(--or-1)', letterSpacing: '-0.02em' } }, s.label),
        React.createElement('div', { style: { fontSize: 12.5, color: 'var(--tx-3)' } }, 'account')
      ),
      React.createElement('hr', { className: 'divider', style: { margin: '20px 0' } }),
      React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 11 } },
        rows.map((r, i) => React.createElement('div', { key: i, style: { display: 'flex', justifyContent: 'space-between', fontSize: 13.5 } },
          React.createElement('span', { style: { color: 'var(--tx-2)' } }, r[0]),
          React.createElement('span', { className: 'mono', style: { color: r[1] === '—' ? 'var(--tx-3)' : 'var(--tx-1)', fontWeight: 600 } }, r[1]),
        ))
      ),
      React.createElement('hr', { className: 'divider', style: { margin: '20px 0' } }),
      React.createElement('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 18 } },
        React.createElement('span', { className: 'mono', style: { fontSize: 26, fontWeight: 700 } }, '$' + s.fee[tab]),
        React.createElement('span', { style: { fontSize: 12.5, color: 'var(--tx-3)' } }, 'one-time fee'),
      ),
      React.createElement('a', { href: 'auth.html?mode=register', className: `btn ${s.popular ? 'btn-primary' : 'btn-soft'}`, style: { width: '100%' } }, 'Get Started')
    )
  );
}

Object.assign(window, { Nav, Hero, TrustBar, HowItWorks, Pricing });
