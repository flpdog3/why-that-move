/* Runs Stockfish in a background worker. The engine files are the page's own, so nothing leaves the browser. */
{
let worker = null, booting = null, cur = null, busy = false;
const queue = [];
async function boot() {
  const [src, wasm] = await Promise.all([
    fetch('engine/stockfish.js').then(r => { if (!r.ok) throw Error('engine'); return r.text(); }),
    fetch('engine/stockfish-wasm.json').then(r => { if (!r.ok) throw Error('engine'); return r.json(); })]);
  // The engine asks for its .wasm by address; answer that request from memory.
  const head = `{const s=atob(${JSON.stringify(wasm[0])}),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);self.fetch=async()=>new Response(b,{headers:{'Content-Type':'application/wasm'}});}\n`;
  const w = new Worker(URL.createObjectURL(new Blob([head, src], { type: 'text/javascript' })) + '#stockfish.wasm');
  await new Promise((ok, no) => {
    const t = setTimeout(() => no(Error('engine timeout')), 30000);
    w.onerror = e => { clearTimeout(t); no(Error(e.message || 'engine')); };
    w.onmessage = e => { if (String(e.data).startsWith('uciok')) { clearTimeout(t); ok(); } };
    w.postMessage('uci');
  });
  w.postMessage('setoption name Hash value 64');
  w.onmessage = e => line(String(e.data));
  w.onerror = () => { worker = booting = null; const c = cur; cur = null; busy = false; c?.no(Error('engine stopped')); pump(); };
  worker = w;
}
function line(l) {
  if (!cur) return;
  const m = !/ (lower|upper)bound /.test(l) && l.match(/ depth (\d+) .*?multipv (\d+) .*?score (cp|mate) (-?\d+) .* pv (.+)$/);
  if (m) { const n = +m[4]; (cur.d[m[1]] ||= [])[m[2] - 1] = { depth: +m[1], score: m[3] === 'cp' ? n : n > 0 ? 100000 - n : -100000 - n, pv: m[5].trim().split(' ').slice(0, 14) }; }
  if (l.startsWith('bestmove')) {
    // Time can run out halfway through a depth. Its list is then a mix that repeats some moves and misses others,
    // so answer from the deepest depth that has every line.
    const c = cur, all = c.d.filter(Boolean), most = Math.max(0, ...all.map(x => x.filter(Boolean).length));
    const full = all.filter(x => x.filter(Boolean).length === most); c.r = (full[full.length - 1] || []).filter(Boolean);
    const h = full.slice(-4).map(x => x[0]);
    // steady: same favourite and nearly the same score over the last four depths
    if (c.r[0]) c.r[0] = { ...c.r[0], steady: h.length === 4 && h.every(x => x.pv[0] === c.r[0].pv[0] && Math.abs(x.score - c.r[0].score) <= 60) };
    cur = null; busy = false; const out = c.r.filter(Boolean); out.move = l.split(' ')[1]; c.ok(out); pump(); }
}
async function pump() {
  if (busy || !queue.length) return;
  busy = true;
  try { if (!worker) await (booting ||= boot()); }
  catch (e) { booting = null; busy = false; queue.splice(0).forEach(q => q.no(e)); return; }
  cur = queue.shift();
  if (!cur) { busy = false; return; }
  worker.postMessage(`setoption name UCI_LimitStrength value ${!!cur.o.elo}`); if (cur.o.elo) worker.postMessage(`setoption name UCI_Elo value ${cur.o.elo}`);
  worker.postMessage(`setoption name MultiPV value ${cur.o.multipv || 1}`);
  worker.postMessage(`position fen ${cur.fen}`);
  worker.postMessage(`go depth ${cur.o.depth} movetime ${cur.o.ms || 1500}${cur.o.only ? ' searchmoves ' + cur.o.only.join(' ') : ''}`);
}
globalThis.Engine = {
  // now:true jumps the queue, so a tapped move is not stuck behind a whole-game check
  go: (fen, o) => new Promise((ok, no) => { const q = { fen, o, ok, no, r: [], d: [] }; o.now ? queue.unshift(q) : queue.push(q); pump(); }),
  // the child moved on: drop what they were waiting for so the next answer starts at once
  skip: () => { for (let i = queue.length; i--;) if (queue[i].o.now) queue.splice(i, 1)[0].no(Error('stopped')); if (cur?.o.now) worker?.postMessage('stop'); },
  clear: () => queue.splice(0).forEach(q => q.no(Error('stopped'))),
};
}
