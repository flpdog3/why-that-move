/* Keeps progress on this device. store.get / store.set are used everywhere. How a backup is joined depends on the key: */
const union = (here, there) => [...new Set([...there, ...here])];   
const JOIN = {
  solved: union, opSeen: union, opKnown: union, egSeen: union, egKnown: union, solvedAt: union,
  // every result with its date (see progress.js). Older than 60 days, the rating skills keep one a day, so the log stays small
  log(a, b) { const day = 864e5, old = Date.now() - 60 * day, per = {}, last = new Map(), out = [];
    const l = union(a, b).filter(x => /^[0-9a-z]{6,9},[a-z]+(,\d+){3}$/.test(x)).map(x => { const [t, k] = x.split(','); return { x, k, t: parseInt(t, 36) }; }).sort((p, q) => q.t - p.t);
    for (const e of l) { if (e.t < old && /^(puz|safe|pawn)$/.test(e.k)) { const d = e.k + Math.floor(e.t / day); if (last.has(d)) continue; last.set(d, 1); } if ((per[e.k] = (per[e.k] || 0) + 1) <= 1000) out.push(e.x); }
    return out.reverse(); },
  mistakes: (a, b) => { const m = new Map(); for (const x of [...b, ...a]) { const k = x.raw.fen + x.raw.played, o = m.get(k); m.set(k, o ? { ...o, fixed: o.fixed || x.fixed } : x); } return [...m.values()].sort((x, y) => (y.t || 0) - (x.t || 0)).slice(0, 80); },
};                                                       // any other key: the newest write wins
const SOLO = ['solved', 'mistakes', 'log', 'solvedAt'];                     // big ones get a document each; the rest share "small"
const LOCAL = ['theme2', 'op'];                          // only matters on this device
const store = {
  get(k, d) { try { return JSON.parse(localStorage['kc.' + k]) ?? d; } catch { return memo[k] ?? d; } },
  put(k, v) { memo[k] = v; try { localStorage['kc.' + k] = JSON.stringify(v); } catch { Cloud.failed(); } },
  set(k, v) { store.put(k, v); if (LOCAL.includes(k)) return; const t = store.get('times', {}); t[k] = Date.now(); store.put('times', t); Cloud.dirty(SOLO.includes(k) ? k : 'small'); },
};
const memo = {};

/* ---------- saved games ---------- */
// { id, at, u (last change), you, start, hist: [uci], vs: 'computer' | 'added', elo, name, result: 'win' | 'loss' | 'draw' | '', slips: [blunders, mistakes], reviewed }
const Games = {
  all: () => store.get('games', []),                     // oldest first
  get: id => Games.all().find(g => g.id === id),
  save(g) {
    const l = Games.all(), i = l.findIndex(x => x.id === g.id), n = { ...(l[i] || { at: Date.now() }), ...g, u: Date.now() };
    if (i < 0) l.push(n); else l[i] = n;
    store.put('games', l); Cloud.dirty('game:' + n.id); return n;
  },
};

/* Standalone copy: progress lives on this device only. Reviews of whole games are big, so they go in IndexedDB. */
const Cloud = (() => {
  let state = 'yes'; const told = [];
  const open = () => new Promise((ok, no) => { const r = indexedDB.open('kc', 1); r.onupgradeneeded = () => r.result.createObjectStore('reviews'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  let db = null;
  const ask = async (how, f) => { db ||= open(); try { const s = (await db).transaction('reviews', how).objectStore('reviews'); return await new Promise((ok, no) => { const r = f(s); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); } catch (e) { db = null; throw e; } };
  return {
    start() {}, dirty() {}, state: () => state, onChange: f => told.push(f),
    failed() { if (state !== 'no') { state = 'no'; told.forEach(f => f()); } },
    async keepReview(id, raws) { try { await ask('readwrite', s => s.put(raws, id)); } catch {} },
    async review(id) { try { return await ask('readonly', s => s.get(id)) || null; } catch { return null; } },
  };
})();

/* A backup is one file with all progress and games. Bringing one back adds to what is here and never removes anything. */
const Backup = {
  make() {
    const keys = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('kc.') && !['kc.theme2', 'kc.op', 'kc.backupAt'].includes(k)) keys[k.slice(3)] = store.get(k.slice(3), null); }
    return JSON.stringify({ app: 'why-that-move', version: 1, made: Date.now(), keys });
  },
  bring(text) {
    let b; try { b = JSON.parse(text); } catch {}
    const k = b?.keys, okGame = g => g && typeof g.id === 'string' && Array.isArray(g.hist) && g.hist.every(u => /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u)) && /^[wb]$/.test(g.you) && g.at > 0;
    if (b?.app !== 'why-that-move' || !k || typeof k !== 'object') throw Error('not a backup');
    const l = Games.all(), at = new Map(l.map((g, i) => [g.id, i]));
    for (const g of Array.isArray(k.games) ? k.games.filter(okGame) : []) { if (!at.has(g.id)) { at.set(g.id, l.length); l.push(g); } else if ((g.u || 0) > (l[at.get(g.id)].u || 0)) l[at.get(g.id)] = g; }
    l.sort((a, b) => a.at - b.at); store.put('games', l);
    const t = store.get('times', {}), t2 = k.times || {};
    for (const [n, v] of Object.entries(k)) { if (n === 'games' || n === 'times' || v == null) continue;
      if (JOIN[n]) { if (Array.isArray(v)) store.put(n, JOIN[n](store.get(n, []), v)); } else if (!(n in t) || (t2[n] || 0) > t[n]) store.put(n, v);
      t[n] = Math.max(t[n] || 0, t2[n] || 0); }
    store.put('times', t);
  },
};
