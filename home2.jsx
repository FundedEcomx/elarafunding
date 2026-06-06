/* ============================================================
   HOMEPAGE — Part B: Stats, Testimonials, Platforms, Why, FAQ, CTA, Footer
   ============================================================ */

/* ---------- Animated stats counter ---------- */
function StatBig({ target, prefix = '', suffix = '', dp = 0, trigger }) {
  const [run, setRun] = useState(false);
  useEffect(() => { if (trigger) setRun(true); }, [trigger]);
  const v = useCountUp(run ? target : 0, { duration: 1600, dp });
  return React.createElement('span', { className: 'mono' }, prefix + v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }) + suffix);
}
function StatsCounter() {
  const ref = useRef(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { threshold: 0.3 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const stats = [
    { t: 12847, label: 'Funded Accounts Created' },
    { t: 8521340, label: 'Total Rewards Distributed', prefix: '$' },
    { t: 95, label: 'Countries Reached' },
    { t: 4.8, label: 'Average Trustpilot Rating', suffix: '★', dp: 1 },
  ];
  return (
    React.createElement('section', { ref, style: { maxWidth: 1240, margin: '0 auto', padding: '90px 28px' } },
      React.createElement('div', { style: { background: 'var(--bg-2)', border: '1px solid var(--line-1)', borderRadius: 'var(--r-xl)', padding: '50px 40px', position: 'relative', overflow: 'hidden' } },
        React.createElement('div', { style: { position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, transparent, var(--or-1), transparent)' } }),
        React.createElement('div', { className: 'stats-grid', style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 30 } },
          stats.map((s, i) => React.createElement('div', { key: i, style: { textAlign: 'center', borderLeft: i ? '1px solid var(--line-1)' : 'none' } },
            React.createElement('div', { style: { fontSize: 'clamp(28px,3.4vw,42px)', fontWeight: 700, color: i === 3 ? 'var(--gold)' : 'var(--tx-1)', letterSpacing: '-0.02em' } },
              React.createElement(StatBig, { target: s.t, prefix: s.prefix || '', suffix: s.suffix || '', dp: s.dp || 0, trigger: show })),
            React.createElement('div', { style: { fontSize: 13.5, color: 'var(--tx-2)', marginTop: 8 } }, s.label)
          ))
        )
      )
    )
  );
}

/* ---------- Testimonials ---------- */
const TESTIMONIALS = [
  { name: 'Marcus T.', flag: '🇬🇧', style: 'Scalper', earned: 18420, q: 'Cleanest evaluation I have traded. Rules are spelled out up front, payouts arrived on the date they said. No moving goalposts.' },
  { name: 'Priya N.', flag: '🇮🇳', style: 'Swing', earned: 9650, q: 'Passed Phase 2 on my second attempt. The dashboard makes it obvious exactly where you stand against every rule.' },
  { name: 'Diego R.', flag: '🇪🇸', style: 'Day', earned: 24100, q: 'I have used three other firms. Elara is the only one where support answered in minutes and the numbers actually reconciled.' },
  { name: 'Anaïs L.', flag: '🇫🇷', style: 'Scalper', earned: 13780, q: 'No time limit took all the stress out of the challenge. I traded my normal sessions and the funded stage just felt natural.' },
  { name: 'Kofi A.', flag: '🇬🇭', style: 'Swing', earned: 31200, q: 'Scaling plan is real. My allocation grew twice this year. Transparent splits, transparent metrics, zero drama.' },
  { name: 'Yuki S.', flag: '🇯🇵', style: 'Day', earned: 7340, q: 'The trade log is precise to the second. As someone who journals everything, this is exactly the rigor I wanted.' },
];
function Testimonials() {
  useReveal();
  const trackRef = useRef(null);
  const scrollBy = (d) => { if (trackRef.current) trackRef.current.scrollBy({ left: d, behavior: 'smooth' }); };
  useEffect(() => {
    const el = trackRef.current; if (!el) return;
    let id = setInterval(() => {
      if (!el.matches(':hover')) {
        if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) el.scrollTo({ left: 0, behavior: 'smooth' });
        else el.scrollBy({ left: 340, behavior: 'smooth' });
      }
    }, 4200);
    return () => clearInterval(id);
  }, []);
  return (
    React.createElement('section', { style: { padding: '110px 0' } },
      React.createElement('div', { style: { maxWidth: 1240, margin: '0 auto', padding: '0 28px' } },
        React.createElement('div', { className: 'reveal', style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 40, flexWrap: 'wrap', gap: 16 } },
          React.createElement('div', null,
            React.createElement('div', { className: 'eyebrow', style: { marginBottom: 14 } }, 'Social Proof'),
            React.createElement('h2', { style: { fontSize: 'clamp(30px,4vw,46px)' } }, 'Real Traders. Real Results.')
          ),
          React.createElement('div', { style: { display: 'flex', gap: 10 } },
            React.createElement('button', { className: 'btn btn-ghost', style: { padding: 11 }, onClick: () => scrollBy(-340) }, React.createElement(Icon, { name: 'chevron', size: 18, style: { transform: 'rotate(90deg)' } })),
            React.createElement('button', { className: 'btn btn-ghost', style: { padding: 11 }, onClick: () => scrollBy(340) }, React.createElement(Icon, { name: 'chevron', size: 18, style: { transform: 'rotate(-90deg)' } })),
          )
        )
      ),
      React.createElement('div', { ref: trackRef, className: 'testi-track', style: { display: 'flex', gap: 20, overflowX: 'auto', padding: '4px 28px 20px', scrollSnapType: 'x mandatory', maxWidth: 1240, margin: '0 auto', scrollbarWidth: 'none' } },
        TESTIMONIALS.map((t, i) => React.createElement('div', { key: i, style: {
          flex: '0 0 320px', scrollSnapAlign: 'start', background: 'var(--bg-2)', border: '1px solid var(--line-1)',
          borderRadius: 'var(--r-lg)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16
        } },
          React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 12 } },
            React.createElement('div', { style: { width: 44, height: 44, borderRadius: '50%', background: 'var(--bg-4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--f-display)', fontWeight: 700, color: 'var(--or-2)', fontSize: 16 } }, t.name[0]),
            React.createElement('div', { style: { flex: 1 } },
              React.createElement('div', { style: { fontWeight: 600, fontSize: 14.5 } }, t.name, ' ', React.createElement('span', { style: { fontSize: 15 } }, t.flag)),
              React.createElement('div', { className: 'chip chip-neutral', style: { marginTop: 4, fontSize: 10.5 } }, t.style)
            ),
            React.createElement('div', { className: 'chip chip-buy', style: { fontWeight: 700 } }, '+' + fmtMoneyShort(t.earned))
          ),
          React.createElement('p', { style: { color: 'var(--tx-2)', fontSize: 14, lineHeight: 1.6, margin: 0 } }, '“' + t.q + '”'),
          React.createElement('div', { style: { display: 'flex', gap: 2, marginTop: 'auto' } },
            [0,1,2,3,4].map(j => React.createElement(Icon, { key: j, name: 'star', size: 13, stroke: 0, style: { fill: 'var(--gold)', color: 'var(--gold)' } })))
        ))
      )
    )
  );
}

/* ---------- Platforms ---------- */
function Platforms() {
  useReveal();
  const items = [
    { t: 'MetaTrader 4', d: 'The industry standard for forex. Expert Advisors and custom indicators fully supported.' },
    { t: 'MetaTrader 5', d: 'Multi-asset depth with advanced order types, DOM, and an integrated economic calendar.' },
    { t: 'cTrader', d: 'Level II pricing and lightning execution favored by discretionary scalpers.' },
  ];
  return (
    React.createElement('section', { style: { background: 'var(--bg-1)', borderTop: '1px solid var(--line-1)', borderBottom: '1px solid var(--line-1)' } },
      React.createElement('div', { style: { maxWidth: 1240, margin: '0 auto', padding: '90px 28px', textAlign: 'center' } },
        React.createElement('h2', { className: 'reveal', style: { fontSize: 'clamp(28px,3.6vw,40px)', marginBottom: 14 } }, 'Trade on Platforms You Know'),
        React.createElement('p', { className: 'reveal', style: { color: 'var(--tx-2)', fontSize: 16, marginBottom: 48 } }, 'Connect the tools you already trade with — no new workflow to learn.'),
        React.createElement('div', { className: 'plat-grid', style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 } },
          items.map((it, i) => React.createElement('div', { key: i, className: 'reveal', style: { transitionDelay: i * 80 + 'ms', background: 'var(--bg-2)', border: '1px solid var(--line-1)', borderRadius: 'var(--r-lg)', padding: '34px 26px' } },
            React.createElement('div', { className: 'mono', style: { fontWeight: 700, fontSize: 18, color: 'var(--tx-1)', marginBottom: 12, letterSpacing: '-0.01em' } }, it.t),
            React.createElement('p', { style: { color: 'var(--tx-2)', fontSize: 14, lineHeight: 1.6, margin: 0 } }, it.d)
          ))
        )
      )
    )
  );
}

/* ---------- Why Elara ---------- */
function WhyElara() {
  useReveal();
  const feats = [
    { icon: 'wallet', t: 'Up to $200K Capital', d: 'Scale into larger simulated allocations as you prove consistency.' },
    { icon: 'trophy', t: '90% Reward Split', d: 'Keep up to 90% of the performance reward on your funded account.' },
    { icon: 'infinity', t: 'No Time Limit', d: 'Take as long as you need to pass. Trade your own rhythm, not a clock.' },
    { icon: 'support', t: '24/7 Live Support', d: 'Real humans, fast answers, every hour the markets are open.' },
    { icon: 'zap', t: 'Free Trial Available', d: 'Test the platform and rules risk-free before committing a fee.' },
    { icon: 'trend', t: 'Scaling Plan Included', d: 'Hit milestones and your allocation grows automatically over time.' },
  ];
  return (
    React.createElement('section', { style: { maxWidth: 1240, margin: '0 auto', padding: '110px 28px' } },
      React.createElement('div', { className: 'reveal', style: { textAlign: 'center', marginBottom: 56 } },
        React.createElement('div', { className: 'eyebrow', style: { marginBottom: 14 } }, 'Why Elara'),
        React.createElement('h2', { style: { fontSize: 'clamp(30px,4vw,46px)' } }, 'Built for Traders Who Are Serious'),
      ),
      React.createElement('div', { className: 'why-grid', style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 } },
        feats.map((f, i) => React.createElement('div', { key: i, className: 'reveal', style: { transitionDelay: (i % 3) * 70 + 'ms', background: 'var(--bg-2)', border: '1px solid var(--line-1)', borderRadius: 'var(--r-lg)', padding: 28, transition: 'border-color .2s' },
          onMouseEnter: e => e.currentTarget.style.borderColor = 'var(--line-3)',
          onMouseLeave: e => e.currentTarget.style.borderColor = 'var(--line-1)' },
          React.createElement('div', { style: { width: 46, height: 46, borderRadius: 'var(--r-md)', background: 'var(--or-soft)', border: '1px solid var(--or-line)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--or-1)', marginBottom: 18 } },
            React.createElement(Icon, { name: f.icon, size: 22 })),
          React.createElement('h3', { style: { fontSize: 18, marginBottom: 8 } }, f.t),
          React.createElement('p', { style: { color: 'var(--tx-2)', fontSize: 14, lineHeight: 1.6, margin: 0 } }, f.d)
        ))
      )
    )
  );
}

/* ---------- FAQ ---------- */
const FAQS = [
  { q: 'What exactly is Elara Funding?', a: 'Elara is an educational, fully simulated trading evaluation platform. You trade demo accounts in a realistic environment. Passing earns you a simulated funded account and performance rewards — there is no live retail trading and no client capital at risk.' },
  { q: 'How do payouts and performance rewards work?', a: 'Once funded, you keep up to 90% of the simulated profit as a performance reward. Rewards are processed on a fixed cycle and paid by your chosen method. Your first reward also refunds your challenge fee.' },
  { q: 'What are the trading rules?', a: 'Each plan defines a profit target, a maximum overall drawdown, and a daily loss limit. As long as you stay inside those limits and hit your target, you advance. All limits are shown live on your dashboard.' },
  { q: 'Which platforms can I use?', a: 'MetaTrader 4, MetaTrader 5, and cTrader are all supported, with the same instruments and execution model across each.' },
  { q: 'How does the drawdown rule work?', a: 'Maximum drawdown is measured from your starting balance (and trailing on funded accounts). The daily loss limit resets at the start of each trading day. Breaching either ends the evaluation.' },
  { q: 'Is there a time limit to pass?', a: 'No. Elara challenges have no expiry. You can take as long as you need, trading only the sessions that suit your strategy.' },
  { q: 'How does scaling work?', a: 'On funded accounts, consistent performance over defined milestones increases your simulated allocation automatically — up to several multiples of your starting size.' },
  { q: 'Do you offer a free trial?', a: 'Yes. You can run a free trial account to experience the platform, dashboard, and rule tracking before purchasing any challenge.' },
];
function FAQ() {
  useReveal();
  const [open, setOpen] = useState(0);
  return (
    React.createElement('section', { id: 'faq', style: { background: 'var(--bg-1)', borderTop: '1px solid var(--line-1)' } },
      React.createElement('div', { style: { maxWidth: 820, margin: '0 auto', padding: '110px 28px' } },
        React.createElement('div', { className: 'reveal', style: { textAlign: 'center', marginBottom: 48 } },
          React.createElement('div', { className: 'eyebrow', style: { marginBottom: 14 } }, 'FAQ'),
          React.createElement('h2', { style: { fontSize: 'clamp(30px,4vw,46px)' } }, 'Questions, Answered')
        ),
        React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
          FAQS.map((f, i) => {
            const isOpen = open === i;
            return React.createElement('div', { key: i, className: 'reveal', style: { background: 'var(--bg-2)', border: `1px solid ${isOpen ? 'var(--or-line)' : 'var(--line-1)'}`, borderRadius: 'var(--r-md)', overflow: 'hidden', transition: 'border-color .2s' } },
              React.createElement('button', { onClick: () => setOpen(isOpen ? -1 : i),
                style: { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '20px 22px', background: 'none', border: 'none', color: 'var(--tx-1)', textAlign: 'left', fontSize: 16, fontWeight: 600, fontFamily: 'var(--f-display)' } },
                f.q,
                React.createElement('span', { style: { color: 'var(--or-1)', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform .25s var(--ease)', flexShrink: 0 } }, React.createElement(Icon, { name: 'chevron', size: 18 }))
              ),
              React.createElement('div', { style: { maxHeight: isOpen ? 240 : 0, overflow: 'hidden', transition: 'max-height .3s var(--ease)' } },
                React.createElement('p', { style: { padding: '0 22px 22px', margin: 0, color: 'var(--tx-2)', fontSize: 14.5, lineHeight: 1.65 } }, f.a))
            );
          })
        )
      )
    )
  );
}

/* ---------- CTA banner ---------- */
function CtaBanner() {
  return (
    React.createElement('section', { style: { padding: '90px 28px' } },
      React.createElement('div', { style: { maxWidth: 1100, margin: '0 auto', borderRadius: 'var(--r-xl)', overflow: 'hidden', position: 'relative', background: 'linear-gradient(120deg, var(--or-3), var(--or-1) 55%, #C94A0E)', padding: '64px 40px', textAlign: 'center' } },
        React.createElement('div', { className: 'grain', style: { position: 'absolute', inset: 0 } }),
        React.createElement('div', { style: { position: 'relative' } },
          React.createElement('h2', { style: { fontSize: 'clamp(30px,4.4vw,48px)', color: '#fff' } }, 'Ready to Prove Your Edge?'),
          React.createElement('p', { style: { color: 'rgba(255,255,255,0.9)', fontSize: 17, margin: '16px auto 30px', maxWidth: 460 } }, 'Start with a free trial or jump straight into a challenge. Funded in as little as two phases.'),
          React.createElement('div', { style: { display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' } },
            React.createElement('a', { href: 'auth.html?mode=register', className: 'btn btn-lg', style: { background: '#fff', color: 'var(--or-3)' } }, 'Start Free Trial'),
            React.createElement('a', { href: '#pricing', className: 'btn btn-lg', style: { background: 'rgba(0,0,0,0.18)', color: '#fff', border: '1px solid rgba(255,255,255,0.4)' } }, 'View Challenges'),
          )
        )
      )
    )
  );
}

/* ---------- Footer ---------- */
function Footer() {
  const cols = [
    { h: 'Quick Links', items: ['How It Works', 'Pricing', 'FAQ', 'Blog', 'About'] },
    { h: 'Challenges', items: ['2-Step Challenge', '1-Step Challenge', 'Instant Funding', 'Scaling Plan', 'Free Trial'] },
    { h: 'Support', items: ['Help Center', 'Contact', 'Trading Rules', 'Status', 'Affiliates'] },
  ];
  return (
    React.createElement('footer', { style: { borderTop: '1px solid var(--line-1)', background: 'var(--bg-1)' } },
      React.createElement('div', { style: { maxWidth: 1240, margin: '0 auto', padding: '64px 28px 0' } },
        React.createElement('div', { className: 'footer-grid', style: { display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr 1fr', gap: 40 } },
          React.createElement('div', null,
            React.createElement(Wordmark, { size: 18 }),
            React.createElement('p', { style: { color: 'var(--tx-2)', fontSize: 14, lineHeight: 1.6, marginTop: 16, maxWidth: 280 } }, 'Educational, fully simulated trading evaluations. Prove your edge and earn performance rewards — no client capital, no live market risk.'),
            React.createElement('div', { style: { display: 'flex', gap: 10, marginTop: 20 } },
              ['globe', 'mail', 'support', 'bell'].map(ic => React.createElement('a', { key: ic, href: '#', style: { width: 36, height: 36, borderRadius: 'var(--r-sm)', border: '1px solid var(--line-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tx-2)' } }, React.createElement(Icon, { name: ic, size: 16 })))
            )
          ),
          cols.map(c => React.createElement('div', { key: c.h },
            React.createElement('div', { style: { fontSize: 13, fontWeight: 700, color: 'var(--tx-1)', marginBottom: 16, fontFamily: 'var(--f-display)' } }, c.h),
            React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 11 } },
              c.items.map(it => React.createElement('a', { key: it, href: '#', style: { fontSize: 13.5, color: 'var(--tx-2)', transition: 'color .15s' },
                onMouseEnter: e => e.target.style.color = 'var(--or-2)', onMouseLeave: e => e.target.style.color = 'var(--tx-2)' }, it)))
          ))
        ),
        React.createElement('div', { style: { marginTop: 48, padding: 0 } },
          React.createElement('div', { className: 'marquee', style: { overflow: 'hidden', borderTop: '1px solid var(--line-1)', borderBottom: '1px solid var(--line-1)', padding: '18px 0' } },
            React.createElement('div', { className: 'marquee-inner', style: { display: 'flex', gap: 40, whiteSpace: 'nowrap', color: 'var(--tx-3)', fontFamily: 'var(--f-mono)', fontSize: 13, fontWeight: 600 } },
              [...Array(2)].flatMap((_, k) => ['VISA', 'MASTERCARD', 'PAYPAL', 'WISE', 'USDT', 'USDC', 'SKRILL', 'BANK TRANSFER', 'APPLE PAY'].map(p => React.createElement('span', { key: p + k }, p))))
          )
        ),
        React.createElement('div', { style: { padding: '28px 0', color: 'var(--tx-3)', fontSize: 12, lineHeight: 1.7 } },
          React.createElement('p', { style: { margin: '0 0 12px' } },
            React.createElement('b', { style: { color: 'var(--tx-2)' } }, 'Risk & simulation disclaimer. '),
            'Elara Funding provides educational simulated trading evaluations only. All accounts, balances, trades, and rewards are simulated and do not represent real money or live market positions. Nothing on this site constitutes financial, investment, or trading advice. Performance rewards are discretionary and contingent on adherence to the program rules. Trading involves substantial risk; past simulated performance does not guarantee future results.'),
          React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, paddingTop: 12, borderTop: '1px solid var(--line-1)' } },
            React.createElement('span', null, '© 2026 Elara Funding. All rights reserved.'),
            React.createElement('span', { style: { display: 'flex', gap: 20 } },
              React.createElement('a', { href: '#', style: { color: 'var(--tx-3)' } }, 'Terms'),
              React.createElement('a', { href: '#', style: { color: 'var(--tx-3)' } }, 'Privacy'),
              React.createElement('a', { href: '#', style: { color: 'var(--tx-3)' } }, 'Cookies'))
          )
        )
      )
    )
  );
}

Object.assign(window, { StatsCounter, Testimonials, Platforms, WhyElara, FAQ, CtaBanner, Footer });
