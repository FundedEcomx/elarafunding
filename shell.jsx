/* ============================================================
   APP SHELL — sidebar + topbar, shared by dashboard & admin
   ============================================================ */

function SideNav({ items, active, user, collapsed, setCollapsed, brandHref }) {
  return React.createElement('aside', { className: 'side' + (collapsed ? ' side-collapsed' : ''), style: {
    width: collapsed ? 76 : 244, flexShrink: 0, background: 'var(--bg-1)', borderRight: '1px solid var(--line-1)',
    display: 'flex', flexDirection: 'column', height: '100vh', position: 'sticky', top: 0, transition: 'width .22s var(--ease)', zIndex: 30,
  } },
    React.createElement('div', { style: { height: 70, display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', padding: collapsed ? 0 : '0 18px', borderBottom: '1px solid var(--line-1)' } },
      collapsed ? React.createElement('a', { href: brandHref }, React.createElement(Mark, { size: 26 }))
        : React.createElement('a', { href: brandHref }, React.createElement(Wordmark, { size: 16 })),
      !collapsed && React.createElement('button', { onClick: () => setCollapsed(true), style: { background: 'none', border: 'none', color: 'var(--tx-3)', display: 'flex', padding: 4 } }, React.createElement(Icon, { name: 'chevron', size: 16, style: { transform: 'rotate(90deg)' } }))),

    collapsed && React.createElement('button', { onClick: () => setCollapsed(false), style: { background: 'none', border: 'none', color: 'var(--tx-3)', display: 'flex', justifyContent: 'center', padding: '12px 0' } }, React.createElement(Icon, { name: 'chevron', size: 16, style: { transform: 'rotate(-90deg)' } })),

    React.createElement('nav', { style: { flex: 1, padding: '14px 12px', display: 'flex', flexDirection: 'column', gap: 4 } },
      items.map(it => {
        const on = it.id === active;
        return React.createElement('a', { key: it.id, href: it.href || '#', onClick: it.onClick, title: it.label,
          style: { display: 'flex', alignItems: 'center', gap: 12, padding: collapsed ? '11px 0' : '11px 13px', justifyContent: collapsed ? 'center' : 'flex-start',
            borderRadius: 'var(--r-sm)', color: on ? 'var(--tx-1)' : 'var(--tx-2)', background: on ? 'var(--or-soft)' : 'transparent',
            fontSize: 14, fontWeight: on ? 600 : 500, position: 'relative', transition: 'background .15s, color .15s' },
          onMouseEnter: e => { if (!on) e.currentTarget.style.background = 'var(--bg-3)'; },
          onMouseLeave: e => { if (!on) e.currentTarget.style.background = 'transparent'; } },
          on && React.createElement('span', { style: { position: 'absolute', left: 0, top: 8, bottom: 8, width: 3, borderRadius: 99, background: 'var(--or-1)' } }),
          React.createElement('span', { style: { color: on ? 'var(--or-1)' : 'inherit', display: 'flex' } }, React.createElement(Icon, { name: it.icon, size: 19 })),
          !collapsed && React.createElement('span', null, it.label),
          !collapsed && it.badge && React.createElement('span', { className: 'chip chip-or', style: { marginLeft: 'auto', fontSize: 10, padding: '1px 7px' } }, it.badge));
      })),

    React.createElement('div', { style: { padding: 12, borderTop: '1px solid var(--line-1)' } },
      React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 11, padding: collapsed ? 0 : '6px 6px', justifyContent: collapsed ? 'center' : 'flex-start' } },
        React.createElement('div', { style: { width: 36, height: 36, borderRadius: '50%', background: 'var(--bg-4)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--f-display)', fontWeight: 700, color: 'var(--or-2)', fontSize: 14 } }, (user.firstName[0] || '') + (user.lastName[0] || '')),
        !collapsed && React.createElement('div', { style: { flex: 1, minWidth: 0 } },
          React.createElement('div', { style: { fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, user.firstName + ' ' + user.lastName),
          React.createElement('div', { style: { fontSize: 11, color: 'var(--tx-3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, user.email)),
        !collapsed && React.createElement('button', { onClick: () => { window.ElaraDB.logout(); location.href = 'index.html'; }, title: 'Log out', style: { background: 'none', border: 'none', color: 'var(--tx-3)', display: 'flex', padding: 4 },
          onMouseEnter: e => e.currentTarget.style.color = 'var(--down)', onMouseLeave: e => e.currentTarget.style.color = 'var(--tx-3)' }, React.createElement(Icon, { name: 'logout', size: 17 }))))
  );
}

function MobileTabBar({ items, active }) {
  return React.createElement('nav', { className: 'mobile-tabs', style: {
    position: 'fixed', bottom: 0, left: 0, right: 0, height: 62, background: 'var(--bg-1)', borderTop: '1px solid var(--line-1)',
    display: 'none', alignItems: 'stretch', zIndex: 60,
  } },
    items.slice(0, 5).map(it => {
      const on = it.id === active;
      return React.createElement('a', { key: it.id, href: it.href || '#', onClick: it.onClick,
        style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, color: on ? 'var(--or-1)' : 'var(--tx-3)', fontSize: 10, fontWeight: 600 } },
        React.createElement(Icon, { name: it.icon, size: 20 }), it.label.split(' ')[0]);
    }));
}

function Topbar({ title, subtitle, badge, right }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  const ds = now.toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: 'short' });
  const ts = now.toLocaleTimeString('en-US', { hour12: false });
  return React.createElement('header', { style: { height: 70, borderBottom: '1px solid var(--line-1)', background: 'rgba(20,20,19,0.7)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', gap: 16 } },
    React.createElement('div', { style: { minWidth: 0 } },
      React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } },
        React.createElement('h1', { style: { fontSize: 19, fontWeight: 700, whiteSpace: 'nowrap' } }, title),
        badge),
      subtitle && React.createElement('div', { style: { fontSize: 12.5, color: 'var(--tx-2)', marginTop: 2 } }, subtitle)),
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 14 } },
      right,
      React.createElement('div', { className: 'topbar-clock mono', style: { textAlign: 'right', fontSize: 12, color: 'var(--tx-2)', lineHeight: 1.3 } },
        React.createElement('div', null, ds), React.createElement('div', { style: { color: 'var(--or-2)', fontWeight: 600 } }, ts)),
      React.createElement('button', { style: { width: 38, height: 38, borderRadius: 'var(--r-sm)', background: 'var(--bg-2)', border: '1px solid var(--line-1)', color: 'var(--tx-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' } },
        React.createElement(Icon, { name: 'bell', size: 17 }),
        React.createElement('span', { style: { position: 'absolute', top: 8, right: 9, width: 6, height: 6, borderRadius: 99, background: 'var(--or-1)' } }))));
}

function AppShell({ items, active, user, brandHref, children, title, subtitle, badge, headerRight }) {
  const [collapsed, setCollapsed] = useState(false);
  return React.createElement('div', { style: { display: 'flex', minHeight: '100vh', background: 'var(--bg-0)' } },
    React.createElement(SideNav, { items, active, user, collapsed, setCollapsed, brandHref }),
    React.createElement('div', { className: 'main-col', style: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' } },
      React.createElement(Topbar, { title, subtitle, badge, right: headerRight }),
      React.createElement('main', { className: 'main-pad', style: { padding: 28, flex: 1 } }, children),
      React.createElement('div', { style: { height: 70 }, className: 'mobile-spacer' })),
    React.createElement(MobileTabBar, { items, active }));
}

Object.assign(window, { AppShell, SideNav, Topbar, MobileTabBar });
