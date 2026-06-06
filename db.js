/* ============================================================
   ELARA FUNDING — Client data layer
   A localStorage-backed mock "database" shared across all pages.
   Admin writes a trade -> trader dashboard reflects it (same tab
   on reload, other tabs live via the `storage` event).
   ============================================================ */
(function () {
  const K = {
    users: 'elara_users_v3',
    accounts: 'elara_accounts_v3',
    trades: 'elara_trades_v3',
    session: 'elara_session_v3',
    seeded: 'elara_seeded_v3',
  };

  /* ---- Symbol config: decimals + $ per 1.0 price move per 1.0 lot ---- */
  const SYMBOLS = {
    EURUSD: { decimals: 5, mult: 100000, group: 'Forex',  range: [1.06, 1.12],  pip: 0.0001 },
    GBPUSD: { decimals: 5, mult: 100000, group: 'Forex',  range: [1.26, 1.32],  pip: 0.0001 },
    USDJPY: { decimals: 3, mult: 1000,   group: 'Forex',  range: [148, 158],    pip: 0.01 },
    AUDUSD: { decimals: 5, mult: 100000, group: 'Forex',  range: [0.63, 0.68],  pip: 0.0001 },
    XAUUSD: { decimals: 2, mult: 100,    group: 'Metals', range: [2300, 2500],  pip: 0.1, alias: 'GOLD' },
    NAS100: { decimals: 2, mult: 1,      group: 'Indices', range: [17000, 20000], pip: 1 },
    US30:   { decimals: 2, mult: 1,      group: 'Indices', range: [37000, 40000], pip: 1 },
    BTCUSD: { decimals: 2, mult: 1,      group: 'Crypto', range: [58000, 72000], pip: 1 },
    USOIL:  { decimals: 2, mult: 100,    group: 'Energy', range: [68, 84],      pip: 0.01 },
  };

  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const uid = (p) => p + '_' + Math.random().toString(36).slice(2, 9);

  /* ---- deterministic-ish RNG for stable seed ---- */
  function mulberry(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function calcPL(symbol, type, lot, open, close) {
    const cfg = SYMBOLS[symbol] || { mult: 100000 };
    const dir = type === 'BUY' ? 1 : -1;
    return (close - open) * dir * lot * cfg.mult;
  }

  function pad(n) { return String(n).padStart(2, '0'); }
  function fmtPrice(symbol, v) {
    const d = (SYMBOLS[symbol] || { decimals: 5 }).decimals;
    return Number(v).toFixed(d);
  }

  /* ---- Seed ---- */
  function buildTradesFor(account, rng, count, profile) {
    const syms = profile.symbols;
    const trades = [];
    const DAY = 1000 * 60 * 60 * 24;
    const now = Date.now();
    let t = now - DAY * 30; // 30 days ago
    const dayStep = 27 / count; // spread trades across ~27 days, bounded before now
    for (let i = 0; i < count; i++) {
      const symbol = syms[Math.floor(rng() * syms.length)];
      const cfg = SYMBOLS[symbol];
      const type = rng() > 0.46 ? 'BUY' : 'SELL';
      const lot = +(profile.lotBase + rng() * profile.lotVar).toFixed(2);
      const base = cfg.range[0] + rng() * (cfg.range[1] - cfg.range[0]);
      const open = +base.toFixed(cfg.decimals);
      // win ~ profile.winRate
      const win = rng() < profile.winRate;
      const pipMove = (profile.movePips * (0.4 + rng() * 1.3));
      const movePrice = pipMove * cfg.pip;
      const favorable = (type === 'BUY' ? 1 : -1) * (win ? 1 : -1);
      const close = +(open + favorable * movePrice).toFixed(cfg.decimals);
      const slDist = cfg.pip * profile.movePips * (1.4 + rng());
      const tpDist = cfg.pip * profile.movePips * (1.8 + rng() * 1.5);
      const stopLoss  = +(type === 'BUY' ? open - slDist : open + slDist).toFixed(cfg.decimals);
      const takeProfit= +(type === 'BUY' ? open + tpDist : open - tpDist).toFixed(cfg.decimals);
      // session times
      const openTime = t + Math.floor(rng() * 1000 * 60 * 60 * 6) + 1000 * 60 * 60 * 8;
      const dur = 1000 * 60 * (8 + Math.floor(rng() * 240));
      const closeTime = Math.min(openTime + dur, now - 1000 * 60 * 90);
      const pl = +calcPL(symbol, type, lot, open, close).toFixed(2);
      trades.push({
        id: uid('trd'), accountId: account.id, symbol, type,
        openTime, closeTime, lot, openPrice: open, closePrice: close,
        stopLoss, takeProfit, profitLoss: pl, notes: '', createdAt: closeTime,
      });
      t += DAY * dayStep * (0.7 + rng() * 0.6);
    }
    trades.sort((a, b) => a.closeTime - b.closeTime);
    return trades;
  }

  function seed(force) {
    if (read(K.seeded) && !force) return;

    const users = [], accounts = [], trades = [];

    const admin = { id: uid('usr'), email: 'admin@elarafunding.com', password: 'Admin123!',
      firstName: 'Mara', lastName: 'Okonkwo', country: 'United Kingdom', role: 'ADMIN', createdAt: Date.now() };
    users.push(admin);

    const defs = [
      { first: 'Daniel', last: 'Reyes', email: 'daniel@trader.com', pass: 'Trader123!', country: 'Philippines', flag: '🇵🇭',
        size: 100000, phase: 'PHASE_1', n: 19,
        profile: { symbols: ['EURUSD','XAUUSD','NAS100','GBPUSD'], winRate: 0.63, lotBase: 0.4, lotVar: 0.9, movePips: 22 } },
      { first: 'Sofia', last: 'Kowalski', email: 'sofia@trader.com', pass: 'Trader123!', country: 'Poland', flag: '🇵🇱',
        size: 50000, phase: 'PHASE_2', n: 17,
        profile: { symbols: ['XAUUSD','US30','EURUSD'], winRate: 0.66, lotBase: 0.3, lotVar: 0.5, movePips: 18 } },
      { first: 'Aarav', last: 'Mehta', email: 'aarav@trader.com', pass: 'Trader123!', country: 'India', flag: '🇮🇳',
        size: 200000, phase: 'FUNDED', n: 21,
        profile: { symbols: ['NAS100','BTCUSD','EURUSD','USOIL'], winRate: 0.6, lotBase: 0.6, lotVar: 1.2, movePips: 26 } },
    ];

    defs.forEach((d, idx) => {
      const u = { id: uid('usr'), email: d.email, password: d.pass, firstName: d.first, lastName: d.last,
        country: d.country, flag: d.flag, role: 'TRADER', createdAt: Date.now() - idx * 8.64e7, status: 'ACTIVE' };
      users.push(u);
      const acc = { id: uid('acc'), userId: u.id, accountSize: d.size, balance: d.size,
        phase: d.phase, status: 'ACTIVE', createdAt: u.createdAt };
      const rng = mulberry(1000 + idx * 137);
      const ts = buildTradesFor(acc, rng, d.n, d.profile);
      acc.balance = +(d.size + ts.reduce((s, t) => s + t.profitLoss, 0)).toFixed(2);
      accounts.push(acc); ts.forEach(t => trades.push(t));
    });

    write(K.users, users); write(K.accounts, accounts); write(K.trades, trades);
    write(K.seeded, true);
  }

  /* ---- Mutations broadcast a change so open pages live-update ---- */
  function broadcast(detail) {
    try { window.dispatchEvent(new CustomEvent('elara:change', { detail })); } catch {}
    // bump a heartbeat key so other tabs' `storage` listeners fire
    localStorage.setItem('elara_ping', String(Date.now()));
  }

  function recalcBalance(accountId) {
    const accs = read(K.accounts, []);
    const acc = accs.find(a => a.id === accountId);
    if (!acc) return;
    const total = read(K.trades, []).filter(t => t.accountId === accountId)
      .reduce((s, t) => s + t.profitLoss, 0);
    acc.balance = +(acc.accountSize + total).toFixed(2);
    write(K.accounts, accs);
  }

  const ElaraDB = {
    SYMBOLS, calcPL, fmtPrice,
    seed, reseed: () => seed(true),

    /* auth */
    login(email, password) {
      const u = read(K.users, []).find(x => x.email.toLowerCase() === String(email).toLowerCase());
      if (!u || u.password !== password) return { ok: false, error: 'Invalid email or password.' };
      write(K.session, { userId: u.id, at: Date.now() });
      return { ok: true, user: u };
    },
    register(data) {
      const users = read(K.users, []);
      if (users.some(u => u.email.toLowerCase() === data.email.toLowerCase()))
        return { ok: false, error: 'An account with that email already exists.' };
      const u = { id: uid('usr'), role: 'TRADER', status: 'ACTIVE', createdAt: Date.now(), ...data };
      users.push(u); write(K.users, users);
      const acc = { id: uid('acc'), userId: u.id, accountSize: 100000, balance: 100000,
        phase: 'PHASE_1', status: 'ACTIVE', createdAt: Date.now() };
      const accs = read(K.accounts, []); accs.push(acc); write(K.accounts, accs);
      write(K.session, { userId: u.id, at: Date.now() });
      return { ok: true, user: u };
    },
    logout() { localStorage.removeItem(K.session); },
    session() { return read(K.session, null); },
    currentUser() {
      const s = read(K.session, null); if (!s) return null;
      return read(K.users, []).find(u => u.id === s.userId) || null;
    },

    /* reads */
    users() { return read(K.users, []).filter(u => u.role === 'TRADER'); },
    allUsers() { return read(K.users, []); },
    user(id) { return read(K.users, []).find(u => u.id === id) || null; },
    account(userId) { return read(K.accounts, []).find(a => a.userId === userId) || null; },
    accountById(id) { return read(K.accounts, []).find(a => a.id === id) || null; },
    accounts() { return read(K.accounts, []); },
    trades(accountId) {
      return read(K.trades, []).filter(t => t.accountId === accountId)
        .sort((a, b) => a.closeTime - b.closeTime);
    },
    allTrades() { return read(K.trades, []); },

    /* mutations */
    addTrade(accountId, data) {
      const trades = read(K.trades, []);
      const t = { id: uid('trd'), accountId, createdAt: Date.now(), notes: '', ...data };
      trades.push(t); write(K.trades, trades);
      recalcBalance(accountId);
      broadcast({ type: 'trade:add', accountId, trade: t });
      return t;
    },
    updateTrade(id, patch) {
      const trades = read(K.trades, []); const t = trades.find(x => x.id === id);
      if (!t) return; Object.assign(t, patch); write(K.trades, trades);
      recalcBalance(t.accountId); broadcast({ type: 'trade:update', accountId: t.accountId });
    },
    deleteTrade(id) {
      let trades = read(K.trades, []); const t = trades.find(x => x.id === id);
      trades = trades.filter(x => x.id !== id); write(K.trades, trades);
      if (t) { recalcBalance(t.accountId); broadcast({ type: 'trade:delete', accountId: t.accountId }); }
    },
    setUserStatus(userId, status) {
      const users = read(K.users, []); const u = users.find(x => x.id === userId);
      if (u) { u.status = status; write(K.users, users); }
      const accs = read(K.accounts, []); const a = accs.find(x => x.userId === userId);
      if (a) { a.status = status; write(K.accounts, accs); }
      broadcast({ type: 'user:status' });
    },
    setPhase(userId, phase) {
      const accs = read(K.accounts, []); const a = accs.find(x => x.userId === userId);
      if (a) { a.phase = phase; write(K.accounts, accs); broadcast({ type: 'phase' }); }
    },

    /* analytics */
    stats(accountId) {
      const ts = this.trades(accountId);
      const wins = ts.filter(t => t.profitLoss > 0);
      const losses = ts.filter(t => t.profitLoss < 0);
      const gross = wins.reduce((s, t) => s + t.profitLoss, 0);
      const grossLoss = Math.abs(losses.reduce((s, t) => s + t.profitLoss, 0));
      const net = ts.reduce((s, t) => s + t.profitLoss, 0);
      return {
        total: ts.length,
        winRate: ts.length ? (wins.length / ts.length) * 100 : 0,
        profitFactor: grossLoss ? gross / grossLoss : (gross > 0 ? Infinity : 0),
        best: ts.length ? Math.max(...ts.map(t => t.profitLoss)) : 0,
        worst: ts.length ? Math.min(...ts.map(t => t.profitLoss)) : 0,
        avgWin: wins.length ? gross / wins.length : 0,
        avgLoss: losses.length ? -grossLoss / losses.length : 0,
        net, wins: wins.length, losses: losses.length,
      };
    },
    /* equity curve as cumulative points */
    equity(accountId) {
      const acc = this.accountById(accountId);
      const ts = this.trades(accountId);
      let bal = acc ? acc.accountSize : 100000;
      const pts = [{ t: acc ? acc.createdAt : Date.now(), v: bal, trade: null }];
      ts.forEach(t => { bal += t.profitLoss; pts.push({ t: t.closeTime, v: +bal.toFixed(2), trade: t }); });
      return pts;
    },

    /* rule evaluation for phase progress */
    rules(accountId) {
      const acc = this.accountById(accountId);
      const stats = this.stats(accountId);
      const size = acc.accountSize;
      const target = acc.phase === 'PHASE_2' ? 0.05 : 0.08;     // profit target
      const maxDD = 0.10, dailyDD = 0.05;
      const profit = stats.net;
      const profitPct = profit / size;
      // approximate max drawdown from equity peak
      const eq = this.equity(accountId);
      let peak = -Infinity, maxDrawdown = 0;
      eq.forEach(p => { peak = Math.max(peak, p.v); maxDrawdown = Math.max(maxDrawdown, peak - p.v); });
      const ddPct = maxDrawdown / size;
      return {
        target, profit, profitPct,
        targetMet: profitPct >= target,
        maxDD, ddPct, ddOk: ddPct < maxDD,
        dailyDD,
        daysTraded: new Set(eq.slice(1).map(p => new Date(p.t).toDateString())).size,
        minDays: 3,
      };
    },
  };

  ElaraDB.seed();
  window.ElaraDB = ElaraDB;
})();
