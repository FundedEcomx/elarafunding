/* ============================================================
   AUTH — Login / Register (split panel, validated, wired to DB)
   ============================================================ */
const COUNTRIES = ['United Kingdom','United States','Canada','Germany','France','Spain','Italy','Poland','India','Philippines','Nigeria','Ghana','South Africa','Brazil','Mexico','Australia','Japan','Singapore','United Arab Emirates','Netherlands'];

function GoogleBtn() {
  return React.createElement('button', { type: 'button', className: 'btn btn-ghost', style: { width: '100%', gap: 10 } },
    React.createElement('svg', { width: 17, height: 17, viewBox: '0 0 24 24' },
      React.createElement('path', { fill: '#FFC107', d: 'M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z' }),
      React.createElement('path', { fill: '#FF3D00', d: 'M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z' }),
      React.createElement('path', { fill: '#4CAF50', d: 'M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.1-11.3-7.6l-6.5 5C9.6 39.6 16.2 44 24 44z' }),
      React.createElement('path', { fill: '#1976D2', d: 'M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4-4 5.3l6.3 5.3C41.5 35.7 44 30.4 44 24c0-1.3-.1-2.3-.4-3.5z' })),
    'Continue with Google');
}

function BrandPanel() {
  return React.createElement('div', { className: 'auth-brand grain', style: {
    position: 'relative', overflow: 'hidden', background: 'var(--bg-1)', borderRight: '1px solid var(--line-1)',
    padding: '52px 48px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '100%',
  } },
    React.createElement('div', { style: { position: 'absolute', top: '-15%', left: '-10%', width: 460, height: 460, background: 'radial-gradient(circle, var(--or-soft), transparent 65%)', pointerEvents: 'none' } }),
    React.createElement('a', { href: 'index.html', style: { position: 'relative' } }, React.createElement(Wordmark, { size: 19 })),
    React.createElement('div', { style: { position: 'relative' } },
      React.createElement('div', { className: 'chip chip-or', style: { marginBottom: 22 } }, 'TRADER PORTAL'),
      React.createElement('h2', { style: { fontSize: 34, lineHeight: 1.1, letterSpacing: '-0.03em' } }, 'Your evaluation,', React.createElement('br'), React.createElement('span', { style: { color: 'var(--or-1)' } }, 'measured to the second.')),
      React.createElement('p', { style: { color: 'var(--tx-2)', fontSize: 15, lineHeight: 1.6, marginTop: 18, maxWidth: 360 } }, 'Track every trade, every rule, and every dollar of simulated reward in one precise dashboard.'),
      React.createElement('div', { style: { display: 'flex', gap: 28, marginTop: 36 } },
        [['12,000+','Funded traders'], ['$8.5M+','Rewards paid'], ['4.8★','Avg. rating']].map((s,i) =>
          React.createElement('div', { key: i },
            React.createElement('div', { className: 'mono', style: { fontSize: 22, fontWeight: 700, color: 'var(--or-1)' } }, s[0]),
            React.createElement('div', { style: { fontSize: 12, color: 'var(--tx-2)', marginTop: 2 } }, s[1])))
      )
    ),
    React.createElement('div', { style: { position: 'relative', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--tx-3)', fontSize: 12.5 } },
      React.createElement(Icon, { name: 'shield', size: 15 }), 'Simulated environment · No live market risk')
  );
}

function Field({ label, type='text', value, onChange, err, placeholder, icon, half }) {
  const [show, setShow] = useState(false);
  const t = type === 'password' && show ? 'text' : type;
  return React.createElement('div', { style: { flex: half ? 1 : 'auto', minWidth: 0 } },
    label && React.createElement('label', { className: 'label' }, label),
    React.createElement('div', { style: { position: 'relative' } },
      React.createElement('input', { className: 'field' + (err ? ' err' : ''), type: t, value, placeholder,
        onChange: e => onChange(e.target.value), style: icon ? { paddingLeft: 38 } : (type==='password'?{paddingRight:40}:null) }),
      icon && React.createElement('span', { style: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--tx-3)', display:'flex' } }, React.createElement(Icon, { name: icon, size: 16 })),
      type === 'password' && React.createElement('button', { type: 'button', onClick: () => setShow(s=>!s),
        style: { position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--tx-3)', display:'flex' } }, React.createElement(Icon, { name: 'eye', size: 16 }))
    ),
    err && React.createElement('div', { style: { color: 'var(--down)', fontSize: 12, marginTop: 6, display: 'flex', alignItems:'center', gap: 5 } }, React.createElement(Icon, { name:'x', size: 12 }), err)
  );
}

function Spinner() {
  return React.createElement('span', { style: { width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin .7s linear infinite' } });
}

function AuthApp() {
  const params = new URLSearchParams(location.search);
  const [mode, setMode] = useState(params.get('mode') === 'register' ? 'register' : 'login');
  const [f, setF] = useState({ email:'', password:'', firstName:'', lastName:'', confirm:'', country:'', agree:false, remember:true });
  const [err, setErr] = useState({});
  const [loading, setLoading] = useState(false);
  const [formErr, setFormErr] = useState('');
  const set = (k) => (v) => setF(s => ({ ...s, [k]: v }));

  const validate = () => {
    const e = {};
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) e.email = 'Enter a valid email address.';
    if (f.password.length < 6) e.password = 'Password must be at least 6 characters.';
    if (mode === 'register') {
      if (!f.firstName.trim()) e.firstName = 'Required.';
      if (!f.lastName.trim()) e.lastName = 'Required.';
      if (f.confirm !== f.password) e.confirm = 'Passwords do not match.';
      if (!f.country) e.country = 'Select your country.';
      if (!f.agree) e.agree = 'You must accept the terms.';
    }
    setErr(e); return Object.keys(e).length === 0;
  };

  const submit = (ev) => {
    ev.preventDefault(); setFormErr('');
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      let res;
      if (mode === 'login') res = window.ElaraDB.login(f.email, f.password);
      else res = window.ElaraDB.register({ email: f.email, password: f.password, firstName: f.firstName, lastName: f.lastName, country: f.country });
      setLoading(false);
      if (!res.ok) { setFormErr(res.error); return; }
      location.href = res.user.role === 'ADMIN' ? 'admin.html' : 'dashboard.html';
    }, 850);
  };

  const isReg = mode === 'register';
  return React.createElement('div', { className: 'auth-wrap', style: { minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' } },
    React.createElement(BrandPanel),
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 28px', overflowY: 'auto' } },
      React.createElement('form', { onSubmit: submit, style: { width: '100%', maxWidth: 400 } },
        React.createElement('a', { href: 'index.html', className: 'auth-mobile-logo', style: { display: 'none', marginBottom: 28 } }, React.createElement(Wordmark, { size: 18 })),
        React.createElement('h1', { style: { fontSize: 28 } }, isReg ? 'Create your account' : 'Welcome back'),
        React.createElement('p', { style: { color: 'var(--tx-2)', fontSize: 14.5, marginTop: 8, marginBottom: 28 } },
          isReg ? 'Start your evaluation in minutes.' : 'Sign in to your trader dashboard.'),

        formErr && React.createElement('div', { style: { background: 'var(--down-soft)', border: '1px solid rgba(240,86,74,0.3)', color: 'var(--down)', padding: '11px 14px', borderRadius: 'var(--r-sm)', fontSize: 13.5, marginBottom: 18, display:'flex', gap: 8, alignItems:'center' } },
          React.createElement(Icon, { name: 'ban', size: 15 }), formErr),

        React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 16 } },
          isReg && React.createElement('div', { style: { display: 'flex', gap: 12 } },
            React.createElement(Field, { label: 'First name', value: f.firstName, onChange: set('firstName'), err: err.firstName, placeholder: 'Daniel', half: true }),
            React.createElement(Field, { label: 'Last name', value: f.lastName, onChange: set('lastName'), err: err.lastName, placeholder: 'Reyes', half: true })),
          React.createElement(Field, { label: 'Email', type: 'email', value: f.email, onChange: set('email'), err: err.email, placeholder: 'you@email.com', icon: 'mail' }),
          React.createElement(Field, { label: 'Password', type: 'password', value: f.password, onChange: set('password'), err: err.password, placeholder: '••••••••', icon: 'lock' }),
          isReg && React.createElement(Field, { label: 'Confirm password', type: 'password', value: f.confirm, onChange: set('confirm'), err: err.confirm, placeholder: '••••••••', icon: 'lock' }),
          isReg && React.createElement('div', null,
            React.createElement('label', { className: 'label' }, 'Country'),
            React.createElement('select', { className: 'field' + (err.country ? ' err' : ''), value: f.country, onChange: e => set('country')(e.target.value), style: { color: f.country ? 'var(--tx-1)' : 'var(--tx-3)' } },
              React.createElement('option', { value: '' }, 'Select your country'),
              COUNTRIES.map(c => React.createElement('option', { key: c, value: c, style: { color: 'var(--tx-1)' } }, c))),
            err.country && React.createElement('div', { style: { color: 'var(--down)', fontSize: 12, marginTop: 6 } }, err.country)),

          !isReg && React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
            React.createElement('label', { style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: 'var(--tx-2)', cursor: 'pointer' } },
              React.createElement('input', { type: 'checkbox', checked: f.remember, onChange: e => set('remember')(e.target.checked), style: { accentColor: 'var(--or-1)' } }), 'Remember me'),
            React.createElement('a', { href: '#', style: { fontSize: 13.5, color: 'var(--or-2)' } }, 'Forgot password?')),

          isReg && React.createElement('label', { style: { display: 'flex', alignItems: 'flex-start', gap: 9, fontSize: 13, color: 'var(--tx-2)', cursor: 'pointer' } },
            React.createElement('input', { type: 'checkbox', checked: f.agree, onChange: e => set('agree')(e.target.checked), style: { accentColor: 'var(--or-1)', marginTop: 2 } }),
            React.createElement('span', null, 'I agree to the ', React.createElement('a', { href: '#', style: { color: 'var(--or-2)' } }, 'Terms of Service'), ' and ', React.createElement('a', { href: '#', style: { color: 'var(--or-2)' } }, 'Privacy Policy'), '.')),
          err.agree && React.createElement('div', { style: { color: 'var(--down)', fontSize: 12, marginTop: -8 } }, err.agree),

          React.createElement('button', { type: 'submit', className: 'btn btn-primary btn-lg', disabled: loading, style: { width: '100%', marginTop: 4 } },
            loading ? React.createElement(Spinner) : (isReg ? 'Create Account' : 'Sign In'),
            !loading && React.createElement(Icon, { name: 'arrowRight', size: 16 })),

          React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 14, color: 'var(--tx-3)', fontSize: 12, margin: '4px 0' } },
            React.createElement('div', { style: { flex: 1, height: 1, background: 'var(--line-1)' } }), 'OR', React.createElement('div', { style: { flex: 1, height: 1, background: 'var(--line-1)' } })),
          React.createElement(GoogleBtn),
        ),

        React.createElement('p', { style: { textAlign: 'center', color: 'var(--tx-2)', fontSize: 14, marginTop: 24 } },
          isReg ? 'Already have an account? ' : "Don't have an account? ",
          React.createElement('a', { href: '#', onClick: e => { e.preventDefault(); setErr({}); setFormErr(''); setMode(isReg ? 'login' : 'register'); },
            style: { color: 'var(--or-2)', fontWeight: 600 } }, isReg ? 'Sign in' : 'Register')),

        !isReg && React.createElement('div', { style: { marginTop: 22, padding: 14, background: 'var(--bg-2)', border: '1px solid var(--line-1)', borderRadius: 'var(--r-md)', fontSize: 12.5, color: 'var(--tx-2)', lineHeight: 1.7 } },
          React.createElement('div', { style: { fontWeight: 700, color: 'var(--tx-1)', marginBottom: 6, fontSize: 12, letterSpacing: '0.04em' } }, 'DEMO LOGINS'),
          React.createElement('div', null, React.createElement('span', { className: 'mono', style: { color: 'var(--or-2)' } }, 'daniel@trader.com'), ' · Trader123!  ', React.createElement('span', { style: { color: 'var(--tx-3)' } }, '(trader)')),
          React.createElement('div', null, React.createElement('span', { className: 'mono', style: { color: 'var(--or-2)' } }, 'admin@elarafunding.com'), ' · Admin123!  ', React.createElement('span', { style: { color: 'var(--tx-3)' } }, '(admin)')),
        )
      )
    )
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(AuthApp));
