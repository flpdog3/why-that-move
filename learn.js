/* The menu and everything a child can play: puzzles, openings, fix my mistakes, is it safe, the computer, mini-games.
   Each one fills S.act and calls render(); app.js draws the board and sends taps here.
   act = { fen, you, title, text, mood, buttons: [[label, fn, main]], onMove(uci), onTap(sq), arrows, marks: {square: kind}, coins, note, prev, next } */
const START = new Chess().fen(), after = (fen, u) => { const c = new Chess(fen); c.move(C.mv(u)); return c.fen(); };
const pickOne = a => a[Math.floor(Math.random() * a.length)], foeOf = c => c === 'w' ? 'b' : 'w';
const CHEER = ['Yes!', 'You got it!', 'Great move!', 'Well done!', 'Super!'];
let mode = '';

/* ---------- menu ---------- */
const pic = (list, extra = '') => { let g = ''; for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) g += `<rect x="${x}" y="${y}" width="1.01" height="1.01" fill="${(x + y) % 2 ? '#5b83e6' : '#eaf0ff'}"/>`;
  return `<svg viewBox="0 0 5 3" aria-hidden="true">${g}${list.map(([k, x, y, s = 1]) => `<image x="${x - (s - 1) / 2}" y="${y - (s - 1) / 2}" width="${s}" height="${s}" href="${IMG[k].slice(5, -2)}"/>`).join('')}${extra}</svg>`; };
const ln = (x, y, X, Y, c) => { const L = Math.hypot(X - x, Y - y), a = (X - x) / L, b = (Y - y) / L; return `<path d="M${x} ${y}L${X - a * .3} ${Y - b * .3}" stroke="${c}" stroke-width=".16"/><path d="M${X} ${Y}L${X - a * .42 - b * .22} ${Y - b * .42 + a * .22}L${X - a * .42 + b * .22} ${Y - b * .42 - a * .22}z" fill="${c}"/>`; };
const coin = (x, y) => `<circle cx="${x}" cy="${y}" r=".3" fill="#ffb400" stroke="#a85f00" stroke-width=".08"/>`;
const ringAt = (x, y, c) => `<circle cx="${x}" cy="${y}" r=".46" fill="none" stroke="${c}" stroke-width=".1"/>`;
const MODES = {
  play: ['Play the computer', 'It gets stronger as you do.', pic([['wk', 1, 1, 1.5], ['bk', 3, 1, 1.5]]), () => playMenu()],
  openings: ['Openings', 'Hear each move, then play it on the board.', pic([['wp', 2, 1], ['wn', 3, 1], ['wb', 0, 1], ['wk', 2, 2], ['wq', 1, 2], ['wr', 4, 2], ['bp', 2, 0]]), () => allOpenings()],
  puzzles: ['Puzzles', 'From easy to hard, one at a time.', pic([['wr', 0, 0], ['bk', 4, 0], ['bp', 3, 1], ['bp', 4, 1], ['wk', 1, 2]], ln(.9, .5, 3, .5, '#d42a1c')), () => puzzles()],
  endings: ['Endgames', 'Learn how to win when only a few pieces are left.', pic([['bk', 2, 0], ['wk', 2, 1.6], ['wp', 3.4, 1.7]], ln(3.9, 1.6, 3.9, .3, '#00876f')), () => endings()],
  explain: ['Explain a move', 'See why a move is good or bad. Add your own game here.', pic([['wn', 1, 2], ['bq', 2, 0], ['bk', 4, 0]], ln(1.7, 2.2, 2.3, 1.1, '#00876f')), () => openExplain()],
  mistakes: ['Fix my mistakes', 'Try again on moves from your games.', pic([['wq', 1, 1, 1.2], ['bn', 3, 0], ['bp', 4, 1]], ln(1.7, 1.2, 3.2, .8, '#d42a1c') + ln(1.7, 1.8, 3.4, 2.4, '#00876f')), () => mistakes()],
  safe: ['Is it safe?', 'Find the pieces that could be taken.', pic([['wb', 1, 1], ['br', 1, 0], ['wn', 3, 1], ['wp', 2, 2]], ringAt(1.5, 1.5, '#d42a1c') + ringAt(3.5, 1.5, '#00876f')), () => safe(store.get('safePick', 0))],
  games: ['My games', 'Every game you played, move by move.', pic([['wk', 0, 1], ['bq', 2, 1], ['wr', 4, 1]], ln(.95, 1.5, 1.95, 1.5, '#00876f') + ln(2.95, 1.5, 3.95, 1.5, '#d42a1c')), () => myGames()],
  mini: ['Mini-games', 'Little games with just a few pieces.', pic([['wn', 1, 2]], coin(2.5, .5) + coin(4.5, 1.5) + coin(3.5, 2.5)), () => mini(miniAt)],
  progress: ['Progress', 'For grown-ups: what is going up, and what needs practice.', pic([], '<path d="M.5 2.4L1.5 1.7L2.5 2L4.2 .7" fill="none" stroke="#1d1942" stroke-width=".16" stroke-linejoin="round" stroke-linecap="round"/>' + [[.5, 2.4], [1.5, 1.7], [2.5, 2], [4.2, .7]].map(([x, y]) => coin(x, y)).join('')), () => progress()],
};
let miniAt = 0;                                          // the mini-game to open first
$('home').innerHTML = Object.entries(MODES).map(([k, m]) => `<button id="m_${k}">${m[2]}<span>${m[0]}<small>${m[1]}</small></span></button>`).join('');
Object.keys(MODES).forEach(k => $('m_' + k).onclick = () => { location.hash = k; });
function route() {
  const k = location.hash.slice(1); if (k === mode && !atHome) return;
  stop(); S.edit = null; S.ret = null; S.act = null;
  if (!MODES[k]) { atHome = true; mode = ''; draw(); checkGames(); return; }
  atHome = false; mode = k; MODES[k][3](); scrollTo(0, 0);
}
addEventListener('hashchange', route);
$('homeb').onclick = () => { if (location.hash.length > 1) location.hash = ''; else { mode = 'x'; route(); } };
function openExplain() {
  S.act = S.ret = null; mode = 'explain'; atHome = false;
  if (S.game?.id) { stopGame(); S.game = S.x = null; S.asking = false; S.busy = ''; }                     // a saved game is opened from My games
  const G = S.game;
  if (S.busy || S.asking || S.x && !S.fromAct) return draw();
  S.fromAct = false; if (G) openMove(Math.max(0, bigAfter())); else scenario();
}
/* go to "Explain a move" from another game without starting it afresh */
function toExplain() { mode = 'explain'; atHome = false; S.act = S.ret = null; if (location.hash !== '#explain') location.hash = 'explain'; }

/* the row of choices under the title */
let choice = { list: [], on: -1, pick: null };
function chips() {
  const own = !S.act && S.game?.id, c = atHome ? null : S.act ? choice : S.ret ? null : { list: [...(own ? [] : ['Generate Scenario']), 'Set up a board', 'Add your game'], on: S.edit ? (own ? 0 : 1) : -1, lead: !own, pick: i => [scenario, setUpBoard, addGame][own ? i + 1 : i]() };
  $('ex').hidden = !c || !c.list.length; if (!c) return; $('ex').classList.toggle('wrap', !S.act);
  const key = c.list.join('|'); if ($('ex').dataset.key !== key) { $('ex').dataset.key = key; $('ex').innerHTML = c.list.map((n, i) => `<button id="ex${i}"></button>`).join(''); }
  c.list.forEach((n, i) => { const b = $('ex' + i); b.textContent = n; b.className = c.lead && !i ? 'main' : ''; b.setAttribute('aria-pressed', i === c.on); b.onclick = () => c.pick(i); });
}

/* ---------- drawing and tapping, shared by every game ---------- */
const spots = {};                                        // how far down each page of tiles was, to come back to
function render(a, quiet) {
  const was = S.act?.gal?.title, to = a.gal?.title; if (was && was !== to) spots[was] = scrollY;
  S.act = a; S.you = a.you; S.sel = null; S.busy = ''; S.edit = null; draw(); if (was !== to) scrollTo(0, to ? spots[to] || 0 : 0); if (!quiet) speak(a.aloud || a.text);
}
function change(o, quiet) { Object.assign(S.act, o); render(S.act, quiet); }
const fetchChess = fen => { const c = new Chess(); c.load(fen, { skipValidation: true }); return c; };
function drawAct() {
  $('main').classList.remove('ingame');
  if (S.act.gal) return drawGallery(); if (S.act.prog) return drawProgress();
  const A = S.act, c = fetchChess(A.fen); setPieces(c);
  const can = S.sel ? c.moves({ square: S.sel, verbose: true }).map(m => m.to) : [];
  for (const [sq, b] of Object.entries(cells)) {
    const [x, y] = xy(sq), p = c.get(sq), k = A.marks?.[sq]; b.style.left = x * 12.5 + '%'; b.style.top = y * 12.5 + '%';
    b.classList.remove('spot', 'pick', 'kbad', 'kmeh', 'ksame', 'kbetter');
    b.classList.toggle('sel', S.sel === sq || k === 'on'); b.classList.toggle('can', can.includes(sq)); b.classList.toggle('last', !!A.last && A.last.includes(sq));
    b.innerHTML = (x === 0 ? `<small class="r">${sq[1]}</small>` : '') + (y === 7 ? `<small class="f">${sq[0]}</small>` : '');
    b.setAttribute('aria-label', sq + (p ? `, ${side(p.color).toLowerCase()} ${C.NAME[p.type]}` : A.coins?.includes(sq) ? ', coin' : ', empty') + (k === 'on' ? ', picked' : ''));
  }
  let g = A.box ? (() => { const [x, y] = xy(A.box[0]), [X, Y] = xy(A.box[1]), a = Math.min(x, X), b = Math.min(y, Y); return `<rect x="${a + .06}" y="${b + .06}" width="${Math.abs(x - X) + .88}" height="${Math.abs(y - Y) + .88}" rx=".15" fill="#ffd338" fill-opacity=".28" stroke="#ff9d00" stroke-width=".1"/>`; })() : '';
  g += (A.coins || []).map(q => { const [x, y] = xy(q); return coin(x + .5, y + .5); }).join('');
  for (const [q, k] of Object.entries(A.marks || {})) { const [x, y] = xy(q); if (k !== 'on') g += ringAt(x + .5, y + .5, k === 'good' ? '#00a884' : k === 'hint' ? '#ff9d00' : '#e8402a'); }
  $('arr').innerHTML = g + (A.arrows || []).map(([f, t, col]) => arrow(f, t, col || '#d96b00')).join('');
  $('top').innerHTML = $('bot').innerHTML = '';
  face(A.mood || 'think'); $('title').textContent = A.title; $('why').textContent = A.sub || '';
  $('actt').textContent = A.text; $('actn').textContent = A.note || '';
  $('actb').innerHTML = (A.buttons || []).map((b, i) => `<button id="ab${i}" ${b[2] ? 'class="main"' : ''} ${b[1] ? '' : 'disabled'}></button>`).join('');
  (A.buttons || []).forEach((b, i) => { $('ab' + i).textContent = b[0]; $('ab' + i).onclick = b[1]; });
  for (const id of ['film', 'tabs', 'aside', 'tip', 'path', 'strip']) $(id).hidden = true;
  $('listbox').hidden = !A.list; if (A.list) { $('find').hidden = !A.search; $('find').placeholder = A.search || ''; showList(); }
}
/* A page of tiles in place of the board. gallery({ title, text, note, search, buttons, tiles(words) })
   tiles: [{ head }] or [{ label, sub, badge, tone, fen or pos (moves in SAN), you, num, on, go }]. Boards are drawn when they scroll into view. */
$('sprite').innerHTML = Object.entries(PIECES).map(([k, s]) => `<symbol id="pc-${k}" viewBox="0 0 45 45">${s.slice(s.indexOf('>') + 1, s.lastIndexOf('<'))}</symbol>`).join('');
function tinyBoard(fen, you = 'w') {
  let g = ''; fen.split(' ')[0].split('/').forEach((row, y) => { let x = 0; for (const c of row) { if (+c) { x += +c; continue; } const w = c < 'a', X = you === 'b' ? 7 - x : x, Y = you === 'b' ? 7 - y : y; g += `<use href="#pc-${w ? 'w' : 'b'}${c.toLowerCase()}" x="${X}" y="${Y}" width="1" height="1"/>`; x++; } });
  return `<path d="M0 0h8v8h-8z" fill="#eaf0ff"/><path d="${[0, 1, 2, 3, 4, 5, 6, 7].map(y => [0, 1, 2, 3].map(x => `M${x * 2 + (y + 1) % 2} ${y}h1v1h-1z`).join('')).join('')}" fill="#5b83e6"/>${g}`;
}
const fenOf = line => { const c = new Chess(); line.split(' ').forEach(m => c.move(m)); return c.fen(); };
const watch = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; watch.unobserve(e.target); const q = e.target.tile; e.target.innerHTML = tinyBoard(q.fen || fenOf(q.pos), q.you); }), { rootMargin: '300px' });
function gallery(o) { stop(); $('gfind').value = ''; $('gfind').hidden = !o.search; $('gfind').placeholder = o.search || ''; render({ fen: START, you: 'w', gal: o, text: o.text }, true); }
function drawGallery() {
  const o = S.act.gal; $('gt').textContent = o.title; $('gx').textContent = o.text || ''; $('gx').hidden = !o.text; $('gz').textContent = o.note || '';
  $('gb_').innerHTML = ''; for (const [n, f, main] of o.buttons || []) { const b = document.createElement('button'); b.textContent = n; b.onclick = f; if (main) b.className = 'main'; $('gb_').append(b); }
  const box = $('tiles'), rows = o.tiles($('gfind').value.trim().toLowerCase()); watch.disconnect(); box.textContent = ''; box.className = o.small ? 'small' : '';
  for (const q of rows) {
    if (q.head) { const h = document.createElement('h3'); h.textContent = q.head; box.append(h); continue; }
    const b = document.createElement('button'); b.onclick = q.go; if (q.tone) b.classList.add(q.tone); if (q.on) b.setAttribute('aria-current', 'step');
    if (q.fen || q.pos) { const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('viewBox', '0 0 8 8'); v.setAttribute('aria-hidden', 'true'); v.tile = q; b.append(v); watch.observe(v); }
    const t = document.createElement('span'); t.append(q.label); if (q.sub) { const m = document.createElement('small'); m.textContent = q.sub; t.append(m); } if (q.badge) { const m = document.createElement('i'); m.textContent = q.badge; t.append(m); } b.append(t); box.append(b);
  }
  if (!rows.length) { const p = document.createElement('p'); p.textContent = o.empty || 'Nothing found. Try another word.'; box.append(p); }
}
$('gfind').oninput = () => { if (S.act?.gal) drawGallery(); };
/* a long list with an optional search box. list(words) returns [{ head }] or [{ label, sub, go }] rows */
function showList() {
  const A = S.act, rows = A.list(A.search ? $('find').value.trim().toLowerCase() : ''), box = $('list'); box.textContent = '';
  for (const q of rows) {
    if (q.head) { const h = document.createElement('h3'); h.textContent = q.head; box.append(h); continue; }
    const b = document.createElement('button'); b.textContent = q.label; if (q.sub) { const t = document.createElement('small'); t.textContent = q.sub; b.append(t); } b.onclick = q.go; box.append(b);
  }
  if (!rows.length) box.textContent = 'Nothing found. Try another word.';
}
$('find').oninput = () => { if (S.act?.list) { showList(); $('list').scrollTop = 0; } };
function tapAct(sq) {
  const A = S.act; if (A.onTap) return A.onTap(sq); if (!A.onMove) return;
  const c = fetchChess(A.fen), p = c.get(sq);
  if (S.sel) {
    const m = c.moves({ square: S.sel, verbose: true }).filter(z => z.to === sq);
    if (m.length) { const u = m.find(z => z.promotion === 'q') || m[0]; S.sel = null; return A.onMove(u.from + u.to + (u.promotion || '')); }
  }
  S.sel = p && p.color === c.turn() && S.sel !== sq ? sq : null; draw();
}
/* Hand one move to the full explanation, with a button to come back */
function explainMove(fen, uci, you, back) {
  const from = S.act; stop();
  Object.assign(S, { x: null, raw: null, fen, you, ex: -1, at: -1, game: null, path: [], last: null, asking: true, act: null, ret: from, fromAct: true, step: 0, movie: 0, busy: '' });
  $('ret').textContent = back; judge(fen, uci);
}
$('ret').onclick = () => { const a = S.ret; stop(); S.ret = null; S.x = null; S.asking = false; S.busy = ''; render(a); };
const later = (ms, f) => { const t = ticket; setTimeout(() => { if (t === ticket) f(); }, calm.matches ? Math.min(ms, 300) : ms); };
const uciSquares = u => [u.slice(0, 2), u.slice(2, 4)];
const nameOf = (fen, sq) => C.NAME[fetchChess(fen).get(sq).type];

/* ---------- a line the child has to find: used by puzzles and by "now you try" ---------- */
function drill(o) {
  // o = { fen, moves (uci), you, title, ask, good(k), done(), wrong(uci), note, back, anyMate }
  let k = o.k || 0, fen = o.fen, miss = 0; stop();
  const say = (text, more = {}) => render({ fen, you: o.you, title: o.title, sub: o.sub, note: o.note, text, onMove: go, buttons: tools(), ...more });
  const tools = extra => [...(extra || []), ...(o.exam ? [] : [['Hint', hint]]), ...(o.tools || [])];
  function hint() { o.onHint?.(); const [f, t] = uciSquares(o.moves[k]); miss = Math.min(2, miss + 1);
    say(miss === 1 ? `Look at the ${nameOf(fen, f)} with the ring around it.` : 'Follow the arrow.', miss === 1 ? { marks: { [f]: 'hint' } } : { arrows: [[f, t]] }); }
  function go(u) {
    const right = u === o.moves[k], mate = o.anyMate && new Chess(after(fen, u)).isCheckmate();
    if (!right && !mate) {
      miss++; const at = fen;
      return say(o.wrong(u, fen, k), { mood: 'oops', arrows: [[...uciSquares(u), '#d42a1c']], buttons: tools(o.exam ? [] : [['Why not?', () => explainMove(at, u, o.you, o.back)]]) });
    }
    if (mate && !right) o.moves = [...o.moves.slice(0, k), u];
    fen = after(fen, u); k++; miss = 0; const last = uciSquares(u);
    if (k >= o.moves.length) return o.done(fen, last);
    render({ fen, you: o.you, title: o.title, sub: o.sub, note: o.note, mood: 'happy', last, text: o.good(k - 1), buttons: [] });
    later(o.pause || 1100, reply);
  }
  function reply() { const u = o.moves[k]; fen = after(fen, u); k++;
    if (k >= o.moves.length) return o.done(fen, uciSquares(u));
    say(o.ask(k), { last: uciSquares(u) }); }
  if (new Chess(fen).turn() === o.you) say(o.ask(k)); else { render({ fen, you: o.you, title: o.title, sub: o.sub, note: o.note, text: o.lead || 'Watch the other side move first.', buttons: [] }); later(900, reply); }
}
MOOD.oops = ['oops', '#ffab5e']; MOOD.happy = ['happy', '#5fd6be'];

/* ---------- openings ---------- */
let book1 = null;                                        // every named opening: [name, 'e4 e5 Nf3']
async function names() { if (!book1) { const r = await fetch('openings-all.json'); if (!r.ok) throw Error('openings'); book1 = await r.json(); } return book1; }
const family = n => n.split(':')[0];
/* Whose idea is it? An opening belongs to the side whose move gives it its name, which is nearly always the last move of its shortest line.
   The names below are the ones where the list only starts a move later, or gets there by another road. */
const OWNER = { "King's Indian Defense": 'b', 'Old Indian Defense': 'b', 'Rat Defense': 'b', 'Latvian Gambit Accepted': 'b', 'Englund Gambit Declined': 'b', 'Benko Gambit Declined': 'b', 'Colle System': 'w', 'Amsterdam Attack': 'w', 'Creepy Crawly Formation': 'w', 'Four Knights Game': 'w', "King's Indian Attack, with Bf5": 'w', "King's Indian Attack, with e6": 'w', 'Polish Opening, with d5': 'w',
  'Slav Defense: Two Knights Attack': 'w', 'Benoni Defense: Four Pawns Attack': 'w', 'Neo-Grünfeld Defense: Goglidze Attack': 'w', "Queen's Pawn Game: Veresov Attack": 'w', 'Ruy Lopez: Wormald Attack': 'w', 'Ruy Lopez: Exchange': 'w', 'Sicilian Defense: Delayed Alapin Variation': 'w', 'French Defense: Steinitz Variation': 'w', "Queen's Gambit Declined: Three Knights": 'w', "King's Gambit Accepted: Allgaier": 'w', "King's Gambit Accepted: Kieseritzky": 'w', 'Vienna Game: Hamppe-Muzio': 'w' };
const last = k => k.split(' ').length % 2 ? 'w' : 'b', plies = k => k.split(' ').length, rootOf = n => n.split(',')[0].trim();      // rootOf: "Ruy Lopez: Berlin Defense, Rio Gambit" is a line of "Ruy Lopez: Berlin Defense"
function shelves() {                                     // every family once: { name, side, main (its shortest line), lines, roots: [{ name, side, main, lines }] }
  if (shelves.all) return shelves.all; const short = (l, n) => { const own = l.filter(r => r[0] === n); return (own.length ? own : l).reduce((a, r) => plies(r[1]) < plies(a[1]) ? r : a); }, by = (l, f) => { const m = new Map(); for (const r of l) { const k = f(r[0]); m.has(k) ? m.get(k).push(r) : m.set(k, [r]); } return m; };
  const all = new Map([...by(book1, family)].map(([name, lines]) => { const main = short(lines, name); return [name, { name, lines, main, side: OWNER[name] || (/ (Accepted|Declined)$/.test(name) ? 'b' : last(main[1])),
    roots: [...by(lines.filter(r => family(r[0]) !== r[0] && r[0] !== name), rootOf)].map(([n, l]) => { const m = short(l, n); return { name: n, lines: l, main: m, side: OWNER[n] || (/Defen[sc]e/.test(n.slice(name.length)) && !/Reversed/.test(n) ? 'b' : last(m[1])) }; }) }]; }));
  return shelves.all = all;
}
const sideOf = r => { const F = shelves().get(family(r[0])); return !F ? last(r[1]) : r[0] === F.name ? F.side : F.roots.find(x => x.name === r[0] || x.lines.length === 1 && x.main[1] === r[1])?.side || last(r[1]); };      // whose move gives the line its name
// the colour the child plays: Black in every line of a defense, also where the name comes from White's try against it
const playAs = r => { const F = shelves().get(family(r[0])); return F?.side === 'b' && !STARTS.includes(F.name) ? 'b' : sideOf(r); };
/* An opening is known by its moves ("e4 e5 Nf3"). opSeen = walked through once, so ready for the test. opKnown = played alone without help,
   so it can come up in "Which opening is this?" */
const has = (k, key) => store.get(k, []).includes(key), addTo = (k, key) => { if (!has(k, key)) store.set(k, [...store.get(k, []), key]); };
const keyOf = O => O.key ||= O.moves.map(m => m[0]).join(' ');
/* The first lessons are written by hand (openings.js). Every other opening and defense has one too (lessons.js: moves, main idea, how many moves give it its name);
   its reasons are read off the board by reasons.js. All of them live in OPENINGS, by hand ones first. */
const HAND = OPENINGS.length; for (const [name, [moves, idea, n, was]] of Object.entries(globalThis.LESSONS || {})) OPENINGS.push({ name, you: moves[0] === 'w' ? 'w' : 'b', idea, moves: moves.slice(2).split(' ').map(m => [m]), named: n, was });
const lessonAt = new Map(OPENINGS.map((O, i) => [keyOf(O), i])), lessonOn = new Map(OPENINGS.map((O, i) => [O.name, i]));
for (const n of store.get('opDone', [])) { const O = OPENINGS.find(o => o.name === ({ 'Four Knights': 'Four Knights Game', 'Spanish Game': 'Ruy Lopez', 'Caro-Kann': 'Caro-Kann Defense', 'French Defence': 'French Defense', Scandinavian: 'Scandinavian Defense' }[n] || n)); if (O) addTo('opSeen', keyOf(O)); } try { localStorage.removeItem('kc.opDone'); } catch {}
// some lessons became shorter: what was learned or walked through with the old moves still counts
function carryOver() { for (const k of ['opSeen', 'opKnown']) { const l = store.get(k, []); if (!l.length) continue; const old = new Map(OPENINGS.filter(O => O.was).map(O => [O.was, keyOf(O)])); if (l.some(x => old.has(x) && !l.includes(old.get(x)))) store.set(k, [...new Set(l.flatMap(x => old.has(x) ? lessonAt.has(x) ? [x, old.get(x)] : [old.get(x)] : [x]))]); } }
const opTabs = on => { choice = { list: ['All openings', 'My openings', 'My defenses', 'Which opening is this?', 'Which defense is this?'], on, pick: i => [allOpenings, myOpenings, myDefenses, whichOpening, whichDefense][i]() }; };
const stage = key => has('opKnown', key) ? { badge: 'Completed \u2713', tone: 'done' } : has('opSeen', key) ? { badge: 'Lesson done, test next', tone: 'ready' } : {};
async function withBook(go) { stop(); carryOver(); const t = ticket;
  if (!book1) { render({ fen: START, you: 'w', title: 'Openings', text: 'Getting the openings.', buttons: [] }, true); try { await names(); } catch { if (t === ticket) noBook(() => withBook(go)); return; } if (t !== ticket) return; }
  go(); }
function guided(i, home = allOpenings) { const O = OPENINGS[i]; lesson({ ...O, list: home, next: i + 1 < HAND && OPENINGS[i + 1].you === O.you ? () => guided(i + 1, home) : null }); }
function openLine(r, home, straight) { const g = lessonAt.get(r[1]) ?? -1; if (g >= 0 && (g < HAND || OPENINGS[g].name === r[0])) return guided(g, home); const sans = r[1].split(' ');
  lesson({ name: r[0], you: playAs(r), idea: `Named after ${sans.length} ${sans.length === 1 ? 'move' : 'moves'} from the starting board.`, moves: sans.map(m => [m]), list: home }, straight); }
const lineTile = (r, name, home) => ({ label: name, sub: ending(r[1]), pos: r[1], you: playAs(r), ...stage(r[1]), go: () => openLine(r, home) });
const guideTile = (O, i, home) => ({ label: O.name, sub: O.idea, pos: keyOf(O), you: O.you, ...stage(keyOf(O)), go: () => guided(i, home) });
// a short wait, or until the voice has finished reading
function soon(ms, f) { const t = ticket, end = Date.now() + 15000, look = () => { if (t !== ticket) return; if (voiceOn && self.speechSynthesis?.speaking && Date.now() < end) return setTimeout(look, 250); f(); }; setTimeout(look, ms); }
/* One lesson, from the starting board. O = { name, you, idea, moves: [[san, why or nothing]], next, list }. straight = true skips the question and starts the lesson */
// what the child is asked to play, in words: "Move your knight to f3"
function order(fen, m) {
  if (/O-O/.test(m.san)) return `Castle! Move your king to ${m.to}`;
  const twin = fetchChess(fen).moves({ verbose: true }).filter(z => z.piece === m.piece && z.to === m.to).length > 1, who = twin ? `the ${C.NAME[m.piece]} on ${m.from}` : `your ${C.NAME[m.piece]}`;
  return m.captured ? `Take the ${C.NAME[m.captured]} on ${m.isEnPassant?.() ? m.to[0] + m.from[1] : m.to} with ${who}` : `Move ${who} to ${m.to}`;
}
function lesson(O, straight) {
  opTabs(-1); const key = keyOf(O);
  const c = new Chess(), line = O.moves.map(([san, why]) => { const fen = c.fen(), m = c.move(san); return { u: m.lan, why, fen, after: c.fen(), color: m.color, say: C.NAME[m.piece], san: m.san, order: order(fen, m) }; });
  // moves without a hand-written reason get one read off the board, the same way as in "Explain a move"
  const steps = C.walk(START, line.map(s => s.u), O.you, true).steps, auto = steps.map((_, k) => ({ get text() { return Reasons.reason(steps, k, O.you); } }));
  const byName = new Map((book1 || []).map(r => [r[1], r[0]])), called = k => { for (let n = k; n; n--) { const q = byName.get(O.moves.slice(0, n).map(m => m[0]).join(' ')); if (q) return q; } return ''; };
  const moveName = s => /O-O/.test(s.san) ? (s.color === O.you ? 'you castle' : `${side(s.color)} castles`) : `${s.color === O.you ? 'you move' : side(s.color) + ' moves'} the ${s.say} to ${s.u.slice(2, 4)}`;
  const tell = k => line[k].why ? `${cap1(moveName(line[k]))}. ${line[k].why}` : auto[k].text;
  const isPlan = /^Stop/.test(O.name), onward = book1 && O.you === 'w' && library().next(O.name, 'w').length ? [['What can come next?', () => opening(O.name), 1]] : [];
  /* The guided lesson. It tells and shows the child's move, waits for them to play it, then plays the other side's reply by itself and tells
     the next one. The reason for the child's move stays on screen above the reply, so nothing is lost if they read slowly. */
  const reason = k => line[k].why || auto[k].text, isMine = k => line[k]?.color === O.you, finish = ` That is the whole ${isPlan ? 'plan' : O.you === 'b' ? 'defense' : 'opening'}!`;
  function at(k, before = '') {                          // before = what was just said about the child's own move
    stop(); const s = line[k - 1], n = line[k], mine = isMine(k), nm = k && called(k), back = line.findLastIndex((_, q) => q < k && isMine(q));
    const now_ = !s ? `This is how every game starts. You are ${side(O.you)}.${mine ? '' : ' White goes first.'}` : s.color === O.you ? before || tell(k - 1) : tell(k - 1);
    const say = (s && s.color !== O.you && before ? `${before}\n${now_}` : now_) + (n ? '' : finish);
    const show = (text, more = {}) => render({ fen: s ? s.after : START, you: O.you, title: mine ? n.order : O.name, sub: mine ? O.name : O.idea, mood: before || !n ? 'happy' : 'ok', last: s && uciSquares(s.u),
      arrows: mine ? [[...uciSquares(n.u), '#00876f']] : [], text, aloud: `${now_}${n ? '' : finish}${mine ? ` ${n.order}.` : ''}`, note: `Move ${k} of ${line.length}.${nm ? ` The name so far: ${nm}.` : ''}`,
      prev: back >= 0 ? () => at(back) : null, onMove: mine ? go : null,
      buttons: [...(n ? [] : [['Test my memory', exam, 1], ['Do the lesson again', () => at(0)], ...onward]), ['Back', back >= 0 && (mine || !n) ? () => at(back) : null],
        ...(s && (mine || !n) ? [['Why this move?', () => explainMove(s.fen, s.u, O.you, 'Back to the opening')]] : []), ...(n ? [] : [['Play on from here', () => startPlay({ start: s.after, you: O.you })]]), ['All the tiles', O.list]], ...more });
    function go(u) {
      if (u === n.u) return at(k + 1, `${pickOne(CHEER)} ${reason(k)}`);
      const [f, t] = uciSquares(n.u), [f2, t2] = uciSquares(u);
      const text = f2 === f ? `That's the right piece! You put it on ${t2}. Follow the green arrow to ${t}.` : t2 === t ? `That's the right square! But use the ${n.say} on ${f}.` : `That was the ${nameOf(n.fen, f2)} on ${f2}. Look for your ${n.say} on ${f}, where the green arrow starts.`;
      show(text, { mood: 'oops', aloud: `${text} ${n.order}.`, arrows: [[f2, t2, '#d42a1c'], [f, t, '#00876f']] });
    }
    show(say); if (!n) return addTo('opSeen', key);
    if (!mine) soon(s ? 2600 : 2000, () => at(k + 1, before));
  }
  const yours = line.map((s, k) => s.color === O.you ? k : -1).filter(k => k >= 0);
  const base = { fen: START, you: O.you, title: O.name, back: 'Back to the opening', pause: 2200, good: k => `${pickOne(CHEER)} ${line[k].why || auto[k].text}` };
  const no = `not the ${isPlan ? 'plan here' : O.name + ' move'}`;
  const tryIt = () => drill({ ...base, moves: line.map(s => s.u), sub: 'Practice. Hints are fine here.',
    ask: k => k ? `${tell(k - 1)} What do you play now?` : 'You go first. What is the first move?', wrong: () => `You can play that in a game, but it's ${no}. Try again!`,
    tools: [['Tell me the moves', () => at(0)]],
    done: (fen, last) => { addTo('opSeen', key); render({ fen, you: O.you, last, title: 'Well done!', mood: 'happy', text: `That was the whole ${isPlan ? 'plan' : O.name}. Can you do it all by yourself?`, buttons: [['Test my memory', exam, 1], ['Practise again', tryIt], ['All the tiles', O.list]] }); } });
  // the test: the same moves with no hints. Asking for help is allowed, but turns it back into practice
  function exam() { let slips = 0, upTo = 0; const missed = new Set();
    drill({ ...base, moves: line.map(s => s.u), sub: `The test. ${yours.length} ${yours.length === 1 ? 'move' : 'moves'} to find, all by yourself.`, exam: true,
      ask: k => { upTo = k; return k ? `${cap1(moveName(line[k - 1]))}. Your move!` : 'You go first!'; }, wrong: (u, f, k) => { slips++; missed.add(k); return `That's ${no}. Think again!`; },
      tools: [['I need help', () => { const found = yours.filter(k => k < upTo && !missed.has(k)).length; if (upTo > 1 || missed.size) scorePct('open', 100 * found / yours.length); tryIt(); }]],
      done: (fen, last) => { addTo('opSeen', key); addTo('opKnown', key); scorePct('open', 100 * (yours.length - missed.size) / yours.length);
        render({ fen, you: O.you, last, title: 'You learned it!', mood: 'super', text: `You played the whole ${isPlan ? 'plan' : O.name} with no hints${slips ? '' : ' and no slips'}!${isPlan ? '' : ` Now it can come up in "Which ${O.you === 'b' ? 'defense' : 'opening'} is this?".`}`,
          buttons: [...(O.next ? [[O.you === 'w' ? 'Next opening' : 'Next defense', O.next, 1]] : onward), ['All the tiles', O.list, !O.next && !onward.length], ...(isPlan ? [] : [O.you === 'b' ? ['Which defense is this?', whichDefense] : ['Which opening is this?', whichOpening]]), ['Play on from here', () => startPlay({ start: fen, you: O.you })]] }); } }); }
  // the first time goes straight into the lesson; after that the child picks
  const choose = () => { stop(); const done = has('opKnown', key); render({ fen: START, you: O.you, title: O.name, sub: O.idea, mood: 'happy',
    text: `${done ? 'You learned this one!' : 'You have played this one before!'} Do you want the guided lesson, or do you want to test your memory?`,
    buttons: [['Guided lesson', () => at(0), 1], ['Test my memory', exam, 1], ['All the tiles', O.list]] }); };
  if (straight || !has('opSeen', key) && !has('opKnown', key)) at(0); else choose();
  if (!book1) names().then(b => b.forEach(r => byName.set(r[1], r[0]))).catch(() => {});
}
const noBook = again => change({ text: 'The list of openings did not load. Check your internet and try again.', buttons: [['Try again', again, 1]] });
const FIRST = ["King's Pawn Game", "Queen's Pawn Game", "King's Knight Opening", 'Italian Game', 'Ruy Lopez', 'Scotch Game', 'Four Knights Game', 'Vienna Game', "King's Gambit", "Petrov's Defense", 'Philidor Defense', 'Sicilian Defense', 'French Defense', 'Caro-Kann Defense', 'Scandinavian Defense', "Queen's Gambit", 'London System', "King's Indian Defense", 'Nimzo-Indian Defense', 'Indian Defense', 'Dutch Defense', 'Old Indian Defense', 'Englund Gambit', 'Catalan Opening', 'English Opening', "Queen's Gambit Declined", "Queen's Gambit Accepted", 'Slav Defense'];
/* The openings are a tree that follows the moves. An OPENING is always White's: the first screen has White's first moves, and every other opening sits
   under the last named White opening that its moves pass through (King's Pawn Game > King's Knight Opening > Italian Game > Evans Gambit). A DEFENSE is always Black's: it is listed on the page of the last opening before Black plays it, and on more than one
   page when different roads lead to it (ALSO). It is the same defense everywhere, so seen once is seen everywhere. */
const STARTS = ["King's Pawn Game", "King's Knight Opening", "Queen's Pawn Game", 'Indian Defense'];      // names for the first moves: what hangs under them goes by its own short name
const TRAP = 'Stop the quick checkmate', TRAPPED = "King's Pawn Game: Wayward Queen Attack", MOVES = { 'London System': 'd4 d5 Bf4' };      // MOVES: the list only has a longer road to it, the lesson plays this one
const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`, popular = (a, b) => { const o = F => { const i = FIRST.indexOf(F.name); return i < 0 ? 99 : i; }; return o(a) - o(b) || (b.size || b.lines.length) - (a.size || a.lines.length); };
const lessonFor = name => lessonOn.get(name) ?? -1, taught = X => X.lesson >= 0, starred = X => taught(X) && X.lesson < HAND, famous = X => FIRST.includes(X.name) || starred(X) || X.id === TRAPPED || X.side === 'w' && (X.stars > 0 || X.after >= 8) || (X.size || X.lines.length) >= 20;
/* item = { id, name, side, main: 'e4 e5 Nf3', lines, roots (families only), lesson: number or -1, up: [ids of the openings it comes after], after / stars: how many openings, defenses and lessons come later } */
function library() {
  if (library.all) return library.all; const items = new Map(), fams = [...shelves().values()], names = new Set(fams.map(F => F.name)), toBlack = k => { const m = k.split(' '); return (m.length % 2 && m.length > 1 ? m.slice(0, -1) : m).join(' '); };
  const under = (key, k) => key !== k && `${key} `.startsWith(`${k} `), add = o => items.set(o.id, { lesson: lessonFor(o.id), up: [], ...o, main: o.side === 'b' ? toBlack(o.main) : o.main });
  for (const F of fams) { const start = STARTS.includes(F.name), own = F.lines.filter(r => r[0] === F.name);
    add({ id: F.name, name: F.name, side: F.name === 'Indian Defense' ? 'b' : start ? 'w' : F.side, main: MOVES[F.name] || F.main[1], ...(start ? {} : { size: F.lines.length }), lines: start || F.side === 'w' ? own : F.lines, ...(!start && F.side === 'b' ? { roots: F.roots } : {}) });
    // the choices inside White's openings are steps of the tree too; the choices inside a defense stay on the defense's own page
    if (start || F.side === 'w') for (const R of F.roots) add({ id: R.name, name: R.lines.length === 1 ? R.lines[0][0] : R.name, side: R.side, main: R.main[1], lines: R.lines }); }
  const white = [...items.values()].filter(x => x.side === 'w');
  for (const x of items.values()) { const up = white.filter(o => under(x.main, o.main)).sort((a, b) => plies(b.main) - plies(a.main))[0]; if (up) x.up.push(up.id); }
  for (const x of items.values()) { const F = family(x.id); if (F === x.id || !STARTS.includes(F) && x.up[0] && family(x.up[0]) !== F) continue;      // the short name will do, unless it hangs under another family
    const n = x.name.slice(F.length + 1).trim(); x.name = F === 'Indian Defense' && x.side === 'w' ? `Indian Game: ${n}` : STARTS.includes(F) && names.has(n) ? `${n} (${numbered(x.main)})` : n; }
  const t = lessonFor(TRAP); add({ id: TRAP, name: TRAP, side: 'b', main: keyOf(OPENINGS[t]), lines: [], up: [TRAPPED] });
  for (const [id, ups] of Object.entries(globalThis.ALSO || {})) { const x = items.get(id); if (x) for (const u of ups) if (items.has(u) && !x.up.includes(u)) x.up.push(u); }
  const next = new Map(); for (const x of items.values()) for (const u of x.up) (next.get(u) || next.set(u, []).get(u)).push(x);
  const below = (id, met = new Set()) => { for (const y of next.get(id) || []) if (!met.has(y)) { met.add(y); below(y.id, met); } return met; };
  for (const x of items.values()) { const l = [...below(x.id)]; x.below = l; x.after = l.length; x.stars = l.filter(starred).length; }
  return library.all = { items, next: (id, side) => (next.get(id) || []).filter(x => x.side === side).sort((a, b) => famous(b) - famous(a) || (side === 'b' ? plies(a.main) - plies(b.main) : 0) || popular(a, b)), first: [...items.values()].filter(x => x.side === 'w' && !x.up.length), get: id => items.get(id) };
}
const allSeen = () => new Set([...store.get('opSeen', []), ...store.get('opKnown', [])]);
const seen = (D, all = allSeen()) => D.lines.some(r => all.has(r[1])) || taught(D) && all.has(keyOf(OPENINGS[D.lesson]));
const learnedIn = l => l.filter(r => has('opKnown', r[1])).length, tick = n => n ? `${n} completed \u2713` : '', badges = (...l) => l.filter(Boolean).join(' \u00b7 ');
// learned = the no-hints test of its lesson is passed
const learned = X => taught(X) && has('opKnown', keyOf(OPENINGS[X.lesson])), begun = X => taught(X) && has('opSeen', keyOf(OPENINGS[X.lesson]));
const tally = side => { const l = [...library().items.values()].filter(X => X.side === side), known = new Set(store.get('opKnown', [])); return [l.filter(X => taught(X) && known.has(keyOf(OPENINGS[X.lesson]))).length, l.length]; };
const inside = X => { const known = new Set(store.get('opKnown', [])); if (!known.size) return ''; const n = X.below.filter(y => taught(y) && known.has(keyOf(OPENINGS[y.lesson]))).length; return n ? `${n} of ${X.below.length} completed inside` : ''; };
const openingTile = O => ({ label: O.name, sub: ending(O.main), pos: O.main, you: 'w', ...(learned(O) ? { tone: 'done' } : begun(O) ? { tone: 'ready' } : {}), badge: badges(learned(O) ? 'Completed \u2713' : begun(O) && 'Lesson done, test next', inside(O)), go: () => opening(O.id) });
const defenseTile = (D, from) => ({ label: D.name, sub: D.id === TRAP ? 'Block the queen before she wins.' : ending(D.main), pos: D.main, you: 'b', ...(learned(D) ? { tone: 'done' } : seen(D) ? { tone: 'ready' } : {}), badge: learned(D) ? 'Completed \u2713' : begun(D) ? 'Lesson done, test next' : seen(D) ? 'Started' : '', go: () => D.id === TRAP ? guided(D.lesson, from) : defense(D.id, from) });
const lessonTile = (X, home) => taught(X) ? [{ ...guideTile(OPENINGS[X.lesson], X.lesson, home), label: `Lesson: ${X.name}` }] : [];
const byLength = (a, b) => plies(a[1]) - plies(b[1]), part = (head, l) => l.length ? [{ head }, ...l] : [], first = [['All openings', () => allOpenings()]];
const isMain = (X, r) => r[0] === X.id || STARTS.includes(r[0]) || !X.roots && X.lines.length === 1, shortLines = (X, home) => [...X.lines.filter(r => isMain(X, r) && !(taught(X) && keyOf(OPENINGS[X.lesson]) === r[1])).sort(byLength).map((r, i) => lineTile(r, !i ? X.name : r[0] !== X.id && STARTS.includes(r[0]) ? r[0] : `${X.name}, longer or by another road`, home))];
const linesOf = (X, side, home) => X.lines.filter(r => !isMain(X, r) && sideOf(r) === side).sort(byLength).map(r => lineTile(r, r[0].slice(X.id.length + 1).trim(), home));

const tallies = () => { const [a, b] = tally('w'), [c, d] = tally('b'); return ` A green check means it is completed: the memory test was passed with no help. Completed so far: ${a} of ${b} openings and ${c} of ${d} defenses.`; };
function allOpenings() {
  withBook(() => { opTabs(0); const l = library().first.sort((a, b) => b.stars - a.stars || famous(b) - famous(a) || popular(a, b)), top = l.filter(famous), rest = l.filter(O => !famous(O));
    const ours = r => { const F = shelves().get(family(r[0])); return STARTS.includes(F.name) ? sideOf(r) === 'w' : F.side === 'w'; };
    const find = q => { const hit = book1.filter(r => `${r[0]} ${r[1]}`.toLowerCase().includes(q.replace(/\d+\.\s*/g, ''))), some = l => l.slice(0, 80).map(r => lineTile(r, r[0], allOpenings)); return [...part("In White's openings", some(hit.filter(ours))), ...part("In Black's defenses", some(hit.filter(r => !ours(r))))]; };
    gallery({ title: 'Openings', text: "White moves first. Pick White's first move, then see what can come next. Every opening and defense has a lesson and a test." + tallies(), search: 'Search, such as dragon or e4 c5', note: `${book1.length.toLocaleString('en')} named lines, from Lichess.`,
      tiles: q => q ? find(q) : [{ head: "White's first move" }, ...top.map(openingTile), { label: 'More first moves', sub: `${rest.length} less common ones`, fen: START, you: 'w', go: () => more('More first moves', 'Less common ways for White to start.', first, () => rest.map(openingTile)) }] }); });
}
function more(title, text, buttons, tiles) { withBook(() => { opTabs(-1); gallery({ title, text, buttons, tiles }); }); }
/* The moves between the opening before and this one, one small board for each */
function road(O, home) {
  const up = library().get(O.up[0]); if (!up) return []; const m = O.main.split(' '), row = O.lines.find(r => r[1] === O.main); if (!`${O.main} `.startsWith(`${up.main} `)) return [];
  return m.slice(plies(up.main)).map((san, i) => { const n = plies(up.main) + i, pos = m.slice(0, n + 1).join(' '); return { label: `${n % 2 ? 'Black' : 'White'} plays ${san}`, sub: `Move ${(n >> 1) + 1}`, pos, you: 'w', go: () => row ? openLine(row, home) : starred(O) ? guided(O.lesson, home) : opening(O.id) }; });
}
const pathTo = O => { const l = [], L = library(); for (let x = O; x; x = L.get(x.up[0])) l.unshift(x.name); return l; };      // King's Pawn Game, King's Knight Opening, Italian Game
/* One opening: the main idea, the openings that can come next, and the defenses Black can choose here */
function opening(id) {
  withBook(() => { opTabs(-1); const L = library(), O = L.get(id), up = L.get(O.up[0]), home = () => opening(id), all = allSeen(), back = [`Back to the ${O.name}`, home], W = L.next(id, 'w'), B = L.next(id, 'b'), short = l => l.length > 16 ? l.filter(famous) : l;
    const tiles = (l, tile, label, text) => { const top = short(l), rest = l.filter(x => !top.includes(x)); return [...top.map(tile), ...(rest.length ? [{ label, sub: `${rest.length} less common ones`, pos: O.main, you: 'w', go: () => { const here = () => more(label, text, [back, ...first], () => rest.map(x => x.side === 'w' ? openingTile(x) : defenseTile(x, here))); here(); } }] : [])]; };
    gallery({ title: O.name, text: `${up ? `${pathTo(O).join(' \u203a ')}. ` : ''}White's opening: ${numbered(O.main)}.${B.length ? ` ${B.filter(learned).length} of ${count(B.length, 'defense')} here completed.` : ''}`, buttons: [...(up ? [[`Back to the ${up.name}`, () => opening(up.id)]] : []), ...first],
      tiles: () => [...part(up ? `The moves after the ${up.name}` : '', up && plies(O.main) - plies(up.main) > 1 ? road(O, home) : []), ...part('The Main Idea', lessonTile(O, home)),
        ...part('White Choices from Here', [...tiles(W, openingTile, 'More openings', `Less common openings after the ${O.name}.`), ...linesOf(O, 'w', home)]),
        ...part('Black Choices to Defend', [...tiles(B, D => defenseTile(D, home), 'More defenses', `Less common ways for Black to defend in the ${O.name}.`), ...linesOf(O, 'b', home)]), ...part('Just the first moves, no lesson', shortLines(O, home))] }); });
}
/* One defense. from = the page it was opened from */
function defense(id, from = allOpenings) {
  withBook(() => { opTabs(-1); const L = library(), D = L.get(id), home = () => defense(id, from), then = D.up.flatMap(u => L.next(u, 'w')).filter(O => `${O.main} `.startsWith(`${D.main} `)), short = n => n.slice(D.id.length + 1).trim();
    const choices = side => D.roots ? D.roots.filter(R => R.side === side).sort((a, b) => plies(a.main[1]) - plies(b.main[1]) || b.lines.length - a.lines.length).map(R => R.lines.length === 1 ? lineTile(R.lines[0], short(R.lines[0][0]), home)
      : { label: short(R.name), sub: `${count(R.lines.length, 'line')} inside`, pos: R.main[1], you: 'b', badge: tick(learnedIn(R.lines)), go: () => branch(R, short(R.name), D.name, home) }) : linesOf(D, side, home);
    gallery({ title: D.name, text: `A defense for Black: ${numbered(D.main)}.${learned(D) ? ' Completed \u2713' : seen(D) ? ' You have started this one.' : ' Play any line here once and it counts as started.'}`, buttons: [['Back', from], ...first], search: D.lines.length > 12 ? 'Search in here' : '',
      tiles: q => q ? D.lines.filter(r => `${r[0]} ${r[1]}`.toLowerCase().includes(q)).sort(byLength).map(r => lineTile(r, short(r[0]) || D.name, home)) : [...part('The Main Idea', lessonTile(D, home)), ...part('White Choices from Here', [...then.map(openingTile), ...choices('w')]), ...part('Black Choices from Here', choices('b')), ...part(D.up.length > 1 ? 'Black can play this in more than one opening' : '', D.up.length > 1 ? D.up.map(u => openingTile(library().get(u))) : []), ...part('Just the first moves, no lesson', shortLines(D, home))] }); });
}
/* One choice inside a defense, with more named lines in it */
function branch(R, title, of, from) {
  withBook(() => { opTabs(-1); const X = { id: R.name, name: title, lines: R.lines, lesson: -1 }, home = () => branch(R, title, of, from);
    gallery({ title, text: `${R.side === 'w' ? "White's" : "Black's"} choice in the ${of}.`, buttons: [[`Back to the ${of}`, from], ...first], tiles: () => [...part('The Main Idea', shortLines(X, home)), ...part('White Choices from Here', linesOf(X, 'w', home)), ...part('Black Choices from Here', linesOf(X, 'b', home))] }); });
}
const called = key => { let n = ''; const byName = called.map ||= new Map(book1.map(r => [r[1], r[0]])), m = key.split(' '); for (let k = m.length; k && !n; k--) n = byName.get(m.slice(0, k).join(' ')) || ''; return n; };
const lineOf = key => { const O = OPENINGS[lessonAt.get(key)]; return { key, name: O ? O.name : called(key), O }; };
/* What the child has played so far, White's openings on one tab and Black's defenses on the other. Both read the same opSeen and opKnown. */
const youIn = k => { const L = lineOf(k); return L.O ? L.O.you : playAs([called(k), k]); };
const myOpenings = () => mine('w'), myDefenses = () => mine('b');
function mine(you) {
  withBook(() => { const black = you === 'b', here = black ? myDefenses : myOpenings, ours = key => store.get(key, []).filter(k => youIn(k) === you); opTabs(black ? 2 : 1);
    const known = ours('opKnown'), ready = ours('opSeen').filter(k => !known.includes(k)).reverse(), all = [...known, ...ready], [done, total] = tally(you), fresh = OPENINGS.slice(0, HAND).map((O, i) => ({ O, i })).filter(({ O }) => O.you === you && !all.includes(keyOf(O)));
    const tile = k => { const L = lineOf(k); return { label: L.name, sub: numbered(k), pos: k, you, ...stage(k), go: () => L.O ? lesson({ ...L.O, list: here }) : openLine([L.name, k], here) }; };
    gallery({ title: black ? 'My defenses' : 'My openings', note: `Completed so far: ${done} of ${total} ${black ? 'defenses' : 'openings'}.`, text: black ? 'You play Black. White moves first, and you find the right answer. Play a defense through once, then take the test with no hints to learn it.' : 'You play White. Play through an opening once, then take the test with no hints to learn it.',
      buttons: black ? [...(all.length ? [['Answer White', answerWhite, 1]] : []), ...(known.some(k => !/^Stop/.test(lineOf(k).name)) ? [['Which defense is this?', whichDefense, 1]] : []), ['Find a defense', allOpenings]] : known.length ? [['Which opening is this?', whichOpening, 1]] : [['Find an opening', allOpenings, 1]],
      tiles: () => [...part('Ready for the test', ready.map(tile)), ...part(`Completed: ${known.length}`, [...known].reverse().map(tile)), ...part(all.length ? 'More lessons to try' : 'Nothing here yet. Start with one of these', fresh.map(({ O, i }) => guideTile(O, i, here)))] }); });
}
/* Answer White: White's moves come from any of the child's own defenses, so the child must see what White did before choosing. Every answer the child has played is right. */
function answerWhite() {
  withBook(() => { opTabs(-1); const all = [...new Set([...store.get('opKnown', []), ...store.get('opSeen', [])])].filter(k => youIn(k) === 'b').map(k => { const c = new Chess(), O = lineOf(k).O; return { k, O, moves: k.split(' ').map((san, i) => { const fen = c.fen(), m = c.move(san); return { u: m.lan, fen, after: c.fen(), san: m.san, name: C.NAME[m.piece], why: O?.moves[i][1] }; }) }; });
    if (!all.length) return myDefenses(); let asked = 0, missed = 0;
    const base = { you: 'b', title: 'Answer White', sub: 'White picks the moves. You answer with the defenses you know.' }, end = [['All the tiles', myDefenses]];
    const reason = (l, k) => l.moves[k].why || Reasons.reason(l.auto ||= C.walk(START, l.moves.map(m => m.u), 'b', true).steps, k, 'b');
    function white(lines, k, said) {                     // lines = the defenses that still fit the moves so far
      stop(); const live = lines.filter(l => l.moves.length > k + 1); if (!live.length) return finish(lines[0], k, said);
      const l = pickOne(live), m = l.moves[k], fit = live.filter(x => x.moves[k].u === m.u);
      black(fit, k + 1, `${said ? `${said}\n` : ''}White ${/O-O/.test(m.san) ? 'castles' : `moves the ${m.name} to ${m.u.slice(2, 4)}`}. What is your answer?`);
    }
    function black(lines, k, text) {
      stop(); const before = lines[0].moves[k - 1], fen = before.after, right = [...new Set(lines.map(l => l.moves[k].u))], last = uciSquares(before.u); let slip = false; asked++;
      const miss = () => { if (!slip) missed++; slip = true; };
      const show = (text, more = {}) => render({ ...base, fen, last, text, mood: 'ok', onMove: go, buttons: [['Show me', help], ...end], ...more });
      const help = () => { miss(); show(right.length > 1 ? 'You know more than one answer here. Pick a green arrow!' : 'Follow the green arrow.', { arrows: right.map(u => [...uciSquares(u), '#00876f']) }); };
      function go(u) {
        const l = lines.find(l => l.moves[k].u === u); if (!l) { miss(); return show('That is not one of the answers you learned. Look at what White just did, and think again!', { mood: 'oops' }); }
        const said = `${pickOne(CHEER)} ${reason(l, k)}`, m = l.moves[k], fit = lines.filter(x => x.moves[k].u === u);
        if (!fit.some(x => x.moves.length > k + 2)) return finish(l, k + 1, said);
        render({ ...base, fen: m.after, last: uciSquares(u), text: said, mood: 'happy', buttons: end }); soon(2200, () => white(fit, k + 1, said));
      }
      show(text);
    }
    function finish(l, k, said) {
      const m = l.moves[k - 1], name = l.moves.length === k && l.O ? l.O.name : called(l.moves.slice(0, k).map(m => m.san).join(' ')); scorePct('open', 100 * (asked - missed) / asked);
      render({ ...base, fen: m.after, last: uciSquares(m.u), title: 'Good defending!', mood: missed ? 'happy' : 'super', text: `${said}\nYou played ${/^Stop/.test(name) ? 'the plan to stop the quick checkmate' : `the ${name}`}. ${missed ? `You found ${asked - missed} of ${asked} answers on the first try.` : 'You found every answer on the first try!'}`, buttons: [['Play again', answerWhite, 1], ...end, ['Play on from here', () => startPlay({ start: m.after, you: 'b' })]] });
    }
    white(all, 0, ''); });
}
const ending = l => { const m = l.split(' '), n = numbered(l); if (!n.endsWith('…')) return n; const k = m.length - 3; return '… ' + m.slice(k).map((x, i) => (k + i) % 2 ? i ? x : `${(k + i + 1) / 2}… ${x}` : `${(k + i) / 2 + 1}. ${x}`).join(' '); };     // a long line shows its last moves, which are what tells it apart
const numbered = l => { const m = l.split(' ').map((s, i) => i % 2 ? s : `${i / 2 + 1}. ${s}`).join(' '); return m.length > 26 ? m.slice(0, 24) + '…' : m; };
/* Recognise an opening by its shape */
const FAMOUS = ['Italian Game', 'Ruy Lopez', 'Scotch Game', 'Four Knights Game', 'Vienna Game', "King's Gambit", 'Petrov\'s Defense', 'Philidor Defense', 'Sicilian Defense', 'French Defense', 'Caro-Kann Defense', 'Scandinavian Defense', 'Pirc Defense', 'Alekhine Defense', "Queen's Gambit", "Queen's Gambit Declined", 'Slav Defense', "King's Indian Defense", 'Nimzo-Indian Defense', 'London System', 'Indian Defense', 'Dutch Defense', 'Old Indian Defense', 'Englund Gambit', 'Catalan Opening', 'English Opening', 'Bird Opening', "Bishop's Opening", "Center Game", 'Grünfeld Defense'];
let lastAsked = '';
const whichOpening = () => whichIs('w'), whichDefense = () => whichIs('b');
function whichIs(you) { withBook(() => { const black = you === 'b', word = black ? 'defense' : 'opening', title = `Which ${word} is this?`, wins = black ? 'namedB' : 'named', list = black ? myDefenses : myOpenings, again = black ? whichDefense : whichOpening;
  opTabs(black ? 4 : 3); const known = store.get('opKnown', []).filter(k => youIn(k) === you).map(lineOf).filter(L => !/^Stop/.test(L.name)).map(L => L.O?.named ? { ...L, whole: L.key, key: L.key.split(' ').slice(0, L.O.named).join(' ') } : L), won = store.get(wins, 0);
  if (!known.length) return render({ fen: START, you, title, sub: `Only ${word}s you learned come up here.`, text: `Learn one first: play through ${black ? 'a defense' : 'an opening'}, then play it by yourself with no hints.`, buttons: [[black ? 'Go to my defenses' : 'Go to my openings', list, 1], ['Find one', allOpenings]] });
  const r = pickOne(known.length > 1 ? known.filter(L => L.key !== lastAsked) : known); lastAsked = r.key;
  // wrong answers must really be wrong: another name, and not a shorter or longer version of the same moves. Learned ones come first
  const apart = L => L.name !== r.name && !`${L.key} `.startsWith(`${r.key} `) && !`${r.key} `.startsWith(`${L.key} `), fam = family(called(r.key)), mix = a => a.sort(() => Math.random() - .5);
  const famous = FAMOUS.map(n => book1.find(q => q[0] === n)).filter(q => q && family(q[0]) !== fam && playAs(q) === you).map(q => ({ name: q[0], key: q[1] })).filter(q => !known.some(L => family(called(L.key)) === family(q.name)));
  const opts = [r]; for (const L of [...mix(known.filter(apart)), ...mix(famous.filter(apart))]) if (opts.length < 3 && !opts.some(o => o.name === L.name)) opts.push(L); mix(opts);
  const c = new Chess(); r.key.split(' ').forEach(m => c.move(m));
  const h = c.history({ verbose: true }), end = h[h.length - 1], base = { fen: c.fen(), you, last: [end.from, end.to], title, sub: `${won} named so far. ${known.length} learned.` };
  const see = ['Build it from the start', () => r.O ? lesson({ ...r.O, list }, true) : openLine([r.name, r.key], list, true)];
  const ask = (text, gone = [], mood) => render({ ...base, text, mood, buttons: opts.map(o => [o.name, gone.includes(o) ? null : () => guess(o, gone)]) });
  const guess = (o, gone) => { if (!gone.length) scorePct('name', o === r ? 100 : 0); if (o !== r) return ask(`Not the ${o.name}. Look at the pawns and pieces in the middle.`, [...gone, o], 'oops');
    if (!gone.length) store.set(wins, won + 1);
    render({ ...base, title: 'You know it!', mood: 'super', text: `Yes, this is the ${r.name}: ${numbered(r.key)}`, buttons: [['Next one', again, 1], see] }); };
  ask('Look at the board. What is it called?');
}); }
const cap1 = s => s[0].toUpperCase() + s.slice(1);

/* ---------- fix my mistakes ---------- */
function keepMistake(raw) {
  const l = store.get('mistakes', []); if (l.some(m => m.raw.fen === raw.fen && m.raw.played === raw.played)) return;
  store.set('mistakes', [{ raw, fixed: false, t: Date.now() }, ...l].slice(0, 80));
}
function mistakes(skip = 0) {
  const all = store.get('mistakes', []), mine = all.filter(m => !m.fixed), own = all.length > 0;
  const pool = own ? mine : EXAMPLES.filter(e => C.explain(e.raw).bad).map(e => ({ raw: e.raw })); stop();
  choice = { list: [], on: -1 };
  const addMine = () => { toExplain(); openExplain(); addGame(); };
  if (!pool.length) return render({ fen: START, you: 'w', title: 'All fixed!', mood: 'super', text: `You fixed all ${all.length} of your mistakes. Add another game to find more.`, buttons: [['Add a game', addMine, 1], ['Practise them again', () => { store.set('mistakes', all.map(m => ({ ...m, fixed: false }))); mistakes(); }]] });
  const i = skip % pool.length, { raw } = pool[i], you = new Chess(raw.fen).turn(), x = C.explain(raw, you), old = uciSquares(raw.played);
  const base = { fen: raw.fen, you, title: 'Find a better move', sub: own ? `${mine.length} left to fix` : 'These are practice ones. Add your own game and its mistakes will come here.' };
  const next = [pool.length > 1 ? 'Next one' : 'Again', () => mistakes(i + 1)];
  const extra = [['Hint', hint], next, ...(own ? [] : [['Add a game', addMine]])]; let hints = 0;
  function hint() { const [f, t] = uciSquares(raw.best.pv[0]); hints++; render({ ...base, onMove: go, text: hints === 1 ? `Look at the ${nameOf(raw.fen, f)} with the ring around it.` : 'Follow the arrow.', ...(hints === 1 ? { marks: { [f]: 'hint' } } : { arrows: [[f, t]] }), buttons: extra }); }
  const win = (u, text) => { if (own) store.set('mistakes', all.map(m => m.raw.fen === raw.fen && m.raw.played === raw.played ? { ...m, fixed: true } : m));
    render({ ...base, fen: after(raw.fen, u), last: uciSquares(u), title: 'You fixed it!', mood: 'super', text, buttons: [[pool.length > 1 ? 'Next one' : 'Again', () => mistakes(own ? i : i + 1), 1], ['Show me why', () => explainMove(raw.fen, u, you, 'Back to my mistakes')]] }); };
  async function go(u) {
    if (u === raw.best.pv[0]) return win(u, `${pickOne(CHEER)} ${x.bestIdea}`);
    if (u === raw.played) return render({ ...base, onMove: go, mood: 'oops', text: `That's the move from the game. ${x.why} Try a different one!`, arrows: [[...old, '#d42a1c']], buttons: extra });
    render({ ...base, fen: after(raw.fen, u), last: uciSquares(u), text: 'Let me check that move.', buttons: [] }, true); const t = ticket;
    try {
      const y = C.explain(await C.analyse(now(), raw.fen, u), you); if (t !== ticket) return;
      if (!y.bad) return win(u, `${pickOne(CHEER)} That's a good move too. ${y.why}`);
      render({ ...base, onMove: go, mood: 'oops', text: `Not that one. ${y.why} Try again!`, arrows: [[...uciSquares(u), '#d42a1c']], buttons: [...extra, ['Show me why', () => explainMove(raw.fen, u, you, 'Back to my mistakes')]] });
    } catch { if (t === ticket) render({ ...base, onMove: go, text: 'I could not check that move. Try the hint!', buttons: extra }); }
  }
  render({ ...base, onMove: go, arrows: [[...old, '#d42a1c']], text: `${own ? 'In your game you' : 'Somebody'} played the red arrow. It was ${x.grade === 'blunder' ? 'a blunder' : 'a mistake'}. What is better?`, buttons: extra });
}

/* ---------- is it safe? ---------- */
/* What does the other side win by starting to take on sq? Plays the swaps out with the cheapest taker each time. */
function swap(c, sq) {
  const ms = c.moves({ verbose: true }).filter(m => m.to === sq && m.captured); if (!ms.length) return { win: 0 };
  const m = ms.sort((a, b) => (a.piece === 'k' ? 99 : C.COINS[a.piece]) - (b.piece === 'k' ? 99 : C.COINS[b.piece]))[0];
  c.move(m); const back = swap(c, sq).win; c.undo();
  return { win: Math.max(0, C.COINS[m.captured] - back), by: m, back };
}
function dangers(fen, you) {
  const f = C.flip(fen); if (!f) return {}; const c = new Chess(f), out = {};
  for (const row of c.board()) for (const p of row) if (p && p.color === you && p.type !== 'k') { const s = swap(c, p.square); if (s.win > 0) out[p.square] = { ...s, type: p.type, guarded: c.attackers(p.square, you).length > 0 }; }
  return out;
}
const seenSafe = [];                                     // boards already shown, so they do not come back soon
function safe(pick) {                                    // 0 = boards that match the child's number, 1 to 3 = easy, medium, tricky
  stop(); store.set('safePick', pick); choice = { list: ['Match me', 'Easy', 'Medium', 'Tricky'], on: pick, pick: safe };
  const me = numOf('safe'), pool = SAFE.flatMap((l, k) => pick && k !== pick - 1 ? [] : l.map((f, i) => [f, SAFE_R[k][i]])).filter(b => !seenSafe.includes(b[0]));
  const [fen, hard] = pickOne(pick ? pool : pool.sort((a, b) => Math.abs(a[1] - me) - Math.abs(b[1] - me)).slice(0, 12)); seenSafe.push(fen); if (seenSafe.length > 40) seenSafe.shift();
  const you = new Chess(fen).turn(), D = dangers(fen, you), picked = new Set(), foe = foeOf(you), score = store.get('safe', 0);
  const base = { fen, you, title: 'Is it safe?', sub: `Your number: ${me}. ${score} solved so far.` };
  const ask = () => render({ ...base, marks: Object.fromEntries([...picked].map(q => [q, 'on'])), onTap: tapIt,
    text: `You are ${side(you)}. Tap each of your pieces that ${side(foe)} could win by taking it. Then press Check.`,
    buttons: [['Check', check, 1], ['They are all safe', () => { picked.clear(); check(); }]] }, picked.size > 0);
  function tapIt(q) { const p = new Chess(fen).get(q); if (p?.color !== you || p.type === 'k') return; picked.has(q) ? picked.delete(q) : picked.add(q); ask(); }
  const why = q => { const d = D[q], who = `${side(foe)}'s ${C.NAME[d.by.piece]}`, me = C.NAME[d.type];
    return !d.guarded ? `${cap1(who)} can take the ${me} on ${q}, and nobody guards it.` : C.COINS[d.by.piece] < C.COINS[d.type] ? `The ${me} on ${q} is guarded, but ${who} is worth less, so ${side(foe)} is happy to swap.` : `The ${me} on ${q} is guarded, but there are more pieces attacking it than guarding it.`; };
  function check() {
    const bad = Object.keys(D), wrong = [...picked].filter(q => !D[q]), missed = bad.filter(q => !picked.has(q)), ok = !wrong.length && !missed.length;
    if (ok) store.set('safe', score + 1); const news = newsOf(scoreElo('safe', ok ? 1 : 0, hard));
    const okay = wrong.map(q => { const c = new Chess(C.flip(fen)); return c.moves({ verbose: true }).some(m => m.to === q) ? `The ${nameOf(fen, q)} on ${q} is guarded well enough, so taking it would not help ${side(foe)}.` : `Nobody can take the ${nameOf(fen, q)} on ${q}.`; });
    render({ ...base, title: ok ? 'You got it!' : 'Good try!', mood: ok ? 'super' : 'oops', sub: news,
      marks: { ...Object.fromEntries(wrong.map(q => [q, 'good'])), ...Object.fromEntries(bad.map(q => [q, 'bad'])) }, arrows: bad.map(q => [D[q].by.from, q, '#d42a1c']),
      text: [...bad.map(why), ...okay].join(' ') || `Yes, everything is safe. ${side(foe)} can't win anything by taking.`, buttons: [['Next one', () => safe(pick), 1]] });
  }
  ask();
}

/* ---------- playing the computer ---------- */
// Ratings. From 1320 up this is Stockfish's own rating setting. Below that Stockfish has none, so the computer sometimes plays a random
// move (silly) and otherwise picks loosely among its best few (loose, in hundredths of a pawn). The ratings of these settings were
// measured by playing them against each other in a chain up to Stockfish's 1320 (elo.js), so they are approximate.
const WEAK = [[-115, .7, 2, 12, 300], [328, .35, 3, 12, 260], [639, .22, 3, 10, 200], [844, .17, 4, 9, 170], [1144, .12, 4, 8, 140], [1320, .09, 5, 7, 115]];
const LOW = 100, TOP = 3200, near = r => Math.max(LOW, Math.min(TOP, Math.round(r / 25) * 25));
function strength(elo) {
  const i = Math.max(1, WEAK.findIndex(w => w[0] > elo)), a = WEAK[i - 1], b = WEAK[i], t = (elo - a[0]) / (b[0] - a[0]), [, silly, depth, lines, loose] = a.map((v, k) => v + (b[k] - v) * t);
  return { silly, depth: Math.round(depth), lines: Math.round(lines), loose };
}
async function botMove(fen, elo) {
  if (elo >= TOP) return (await now()(fen, { depth: 24, multipv: 1, ms: 2000 }))[0].pv[0];
  if (elo >= 1320) return (await now()(fen, { depth: Math.min(20, Math.round(6 + (elo - 1320) / 130)), multipv: 1, ms: 1500, elo: Math.min(3190, elo) })).move;
  const L = strength(elo), c = new Chess(fen); if (Math.random() < L.silly) return pickOne(c.moves({ verbose: true })).lan;
  const top = await now()(fen, { depth: L.depth, multipv: L.lines, ms: 1500 });
  const w = top.map(m => Math.exp((Math.max(m.score, -2000) - Math.min(top[0].score, 2000)) / L.loose)); let r = Math.random() * w.reduce((a, b) => a + b, 0);
  return (top.find((m, i) => (r -= w[i]) <= 0) || top[0]).pv[0];
}
const endText = (c, you) => c.isCheckmate() ? (c.turn() === you ? ['Checkmate', 'The computer got your king this time. Look at the game to see what happened, then try again!', 'ok'] : ['You win!', 'Checkmate! You beat the computer.', 'super'])
  : c.isStalemate() ? ['A draw', `Stalemate! ${c.turn() === you ? 'You have' : side(c.turn()) + ' has'} no moves, but the king is not in check. So nobody wins.`, 'ok'] : ['A draw', 'Nobody can win this one. Good game!', 'ok'];
let party = null;
const myElo = () => store.get('elo', LOW), LADDER = [100, 200, 300, 400, 600, 800, 1000, 1200, 1500, 1800, 2100, 2500, TOP];
const botName = e => e >= TOP ? 'top strength, about 3200' : e;
function playMenu() {
  if (party && !party.goal) return table(); party = null; stop();            // a mini-game is not carried over to here
  const pin = store.get('botElo', 0), elo = pin || near(myElo());                // 0 = match me
  choice = { list: ['Match me', ...LADDER.map(e => e >= TOP ? 'Top' : `${e}`)], on: pin ? 1 + LADDER.indexOf(pin) : 0, pick: i => { store.set('botElo', i ? LADDER[i - 1] : 0); playMenu(); } };
  render({ fen: START, you: 'w', title: 'Play the computer', sub: `Your number: ${myElo()}. Computer: ${botName(elo)}.`,
    text: `${pin ? '' : 'The computer is about as strong as you. When you win, your number goes up and so does the computer\'s. '}Which colour do you want? White goes first.`,
    note: 'A bigger number means a stronger player. Numbers below 1320 are a good guess, not an official rating.',
    buttons: [['Play White', () => startPlay({ you: 'w', elo }), 1], ['Play Black', () => startPlay({ you: 'b', elo }), 1], ['Change my number', setNumber]] });
}
function setNumber() {
  const go = d => { store.set('elo', Math.max(LOW, Math.min(TOP, myElo() + d))); setNumber(); };
  render({ fen: START, you: 'w', title: `Your number is ${myElo()}`, sub: 'For grown-ups: set this if 100 is too easy.', text: 'A child who just learned the rules is about 100 to 300. If you already have a chess.com or Lichess rating, start a bit below it.',
    buttons: [['Done', playMenu, 1], ...[-100, -25, 25, 100, 500].map(d => [(d > 0 ? '+' : '\u2212') + Math.abs(d), () => go(d)])] }, true);
}
function startPlay(o) {                                  // o = { you, start, goal, elo } ; goal is set by the mini-games
  party = { start: START, hist: [], goal: null, elo: store.get('botElo', 0) || near(myElo()), ...o };
  if (!party.goal && mode !== 'play') { mode = 'play'; location.hash = 'play'; }
  S.ret = null; atHome = false; table();
}
/* A full game without hints or take-backs moves the child's number, the usual way for chess ratings: 25 points against an equal player */
function rate(P, c) {
  if (P.rated || P.help || P.start !== START) return P.rated ? P.news : P.help ? 'You used some help, so your number stays the same.' : 'This game started in the middle, so your number stays the same.';
  const was = myElo(), won = c.isCheckmate() ? c.turn() === P.you ? 0 : 1 : .5, is = Math.max(LOW, Math.min(TOP, Math.round(was + 50 * (won - 1 / (1 + 10 ** ((P.elo - was) / 400))))));
  P.rated = true; P.num = [was, is]; store.set('elo', is);
  return P.news = newsOf(P.num);
}
const posAt = (p, n = p.hist.length) => { let c = new Chess(p.start); p.hist.slice(0, n).forEach(u => c.move(C.mv(u))); return c; };
function table(extra = {}) {
  const P = party, G = P.goal, c = posAt(P), last = P.hist[P.hist.length - 1], mine = c.turn() === P.you; stop();
  if (!G) choice = { list: [], on: -1 };
  const over = G?.over?.(c, P) || (c.isGameOver() ? endText(c, P.you) : null);
  const news = !over ? '' : G ? P.rated ? P.news : P.help ? 'You used some help, so this one is not counted.' : (P.rated = true, P.news = G.score(over, P)) : rate(P, c); keepGame(P, c, over);
  const lastMine = P.hist.length - (mine ? 2 : 1), before = lastMine >= 0 && posAt(P, lastMine);
  const undo = () => { P.help = true; P.hist.length = Math.max(0, lastMine); table(); };
  const base = { fen: c.fen(), you: P.you, last: last && uciSquares(last), sub: G ? G.sub : `You: ${myElo()}. Computer: ${botName(P.elo)}.`, title: G ? G.title : 'Your turn!' };
  const again = ['New game', () => G ? G.again() : (party = null, playMenu())];
  if (over) return render({ ...base, title: over[0], text: `${over[1]} ${news}`.trim(), mood: over[2], buttons: [...(G ? [[...again, 1]] : [['Go through my game', () => lookBack(P), 1], again]), ...(lastMine >= 0 ? [['Take back my move', undo]] : [])] });
  const isGood = before && before.turn() === P.you && [['Was my move good?', () => explainMove(before.fen(), P.hist[lastMine], P.you, 'Back to the game')]];
  if (mine) return render({ ...base, text: `${last ? `The computer played ${describe(posAt(P, P.hist.length - 1), last)}. ` : ''}${c.isCheck() ? 'Your king is in check! ' : ''}${last ? 'Your turn.' : G?.ask || 'You go first. Tap a piece, then tap where it goes.'}`,
    onMove: u => { P.hist.push(u); table(); }, buttons: [['Hint', hint], ...(isGood || []), ...(lastMine >= 0 ? [['Take back my move', undo]] : []), ...(G || P.hist.length < 6 ? [] : [['Go through my game', () => lookBack(P)]]), again], ...extra });
  render({ ...base, title: G ? G.title : 'Computer\'s turn', text: 'The computer is thinking.', buttons: [] }, true); const t = ticket;
  botMove(c.fen(), G ? G.elo : P.elo).then(u => { if (t === ticket) later(450, () => { P.hist.push(u); table(); }); })
    .catch(() => { if (t === ticket) change({ text: 'The chess engine could not start in this browser, so the computer cannot play.', buttons: [again] }); });
  async function hint() {
    P.help = true; const t2 = ticket; change({ text: 'Let me think.', buttons: [] }, true);
    try { const top = await now()(c.fen(), { depth: 14, multipv: 1, ms: 1500 }); if (t2 === ticket) table({ text: 'Try the arrow. Can you see why?', arrows: [uciSquares(top[0].pv[0])] }); } catch { if (t2 === ticket) table(); }
  }
}
const describe = (c, u) => { const m = c.move(C.mv(u)); return /O-O/.test(m.san) ? 'castles' : `${C.NAME[m.piece]} ${m.captured ? 'takes on' : 'to'} ${m.to}`; };
function lookBack(P) { P.kept = 0; keepGame(P, posAt(P), posAt(P).isGameOver()); if (P.id && Games.get(P.id)) return openGame(P.id); const h = posAt(P).history({ verbose: true }); if (h.length) { toExplain(); stopGame(); review(h, P.you); } }

/* ---------- my games ---------- */
const when = t => { const d = new Date(t); return { day: d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }), time: d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) }; };
let gamesTab = 0;
function myGames() {
  choice = { list: ['All my games', 'Not reviewed yet', 'Reviewed'], on: gamesTab, pick: i => { gamesTab = i; myGames(); } };
  const end = { win: 'You won', loss: 'You lost', draw: 'A draw' };
  const tiles = () => { const all = Games.all().map((g, i) => ({ ...g, no: i + 1 })), l = all.filter(g => gamesTab === 0 || !!g.reviewed === (gamesTab === 2)).reverse(), out = []; let day = '';
    for (const g of l) { const w = when(g.at); if (w.day !== day) out.push({ head: day = w.day });
      const slips = g.slips && `${g.slips[0]} ${g.slips[0] === 1 ? 'blunder' : 'blunders'}, ${g.slips[1]} ${g.slips[1] === 1 ? 'mistake' : 'mistakes'}`;
      out.push({ label: `Game ${g.no}. ${end[g.result] || (g.vs === 'computer' ? 'Not finished' : 'Added')}`, sub: [`${w.time}.`, g.vs === 'computer' ? `Computer${g.elo ? ` ${g.elo}` : ''}.` : `${g.name}.`, slips && `${slips}.`].filter(Boolean).join(' '),
        fen: posAt(g).fen(), you: g.you, badge: g.reviewed ? 'Reviewed' : '', tone: g.reviewed ? 'done' : '', go: () => openGame(g.id) }); }
    return out; };
  const keep = { yes: 'Saved on this device only. To keep them safe, make a backup from the menu, under "For grown-ups".', wait: 'Saved in this browser. Looking for your saved games.', no: 'This device has no room left, so new games may not be kept. Make a backup from the menu, under "For grown-ups".' }[Cloud.state()];
  gallery({ title: 'My games', text: 'Newest first. Pick a game to go through it move by move.', note: keep, tiles, empty: ['No games yet. Play the computer, or add a game you played somewhere else.', 'You have reviewed them all!', 'Nothing here yet. Open a game and press "Mark as reviewed" when you have gone through it.'][gamesTab],
    buttons: [['Play a game', () => { location.hash = 'play'; }, 1], ['Add a game', () => { toExplain(); openExplain(); addGame(); }]] });
}
Cloud.onChange(() => { if (mode === 'games' && !atHome && S.act?.gal) myGames(); if (S.act?.prog && !atHome) draw(); });
function openGame(id) { const g = Games.get(id), h = posAt(g).history({ verbose: true }); if (!h.length) return; toExplain(); stopGame(); review(h, g.you, id); scrollTo(0, 0); }
function resume(g) { stopGame(); S.game = null; startPlay({ id: g.id, you: g.you, start: g.start, hist: [...g.hist], elo: +g.elo || near(myElo()), help: g.help, rated: g.rated, num: g.num }); }
function keepGame(P, c, over) {                          // called after every move against the computer
  if (P.goal || P.hist.length < 2 || P.kept === P.hist.length) return; P.kept = P.hist.length; P.id ||= newId();
  Games.save({ id: P.id, you: P.you, start: P.start, hist: [...P.hist], vs: 'computer', elo: P.elo, help: !!P.help, rated: !!P.rated, ...(P.num ? { num: P.num } : {}), result: over ? c.isCheckmate() ? c.turn() === P.you ? 'loss' : 'win' : 'draw' : '', slips: null, m: null });
}

/* ---------- mini-games ---------- */
const sqs = [...'abcdefgh'].flatMap(f => [...'12345678'].map(r => f + r));
const MINI = ['Coin hunt', 'Pawn race', 'Queen checkmate', 'Two rooks checkmate'];
let hunt = 0;
function mini(i) {
  stop(); party = null; choice = { list: MINI, on: i, pick: mini };
  miniAt = i; if (i === 0) return coins();
  if (i === 1) return startPlay({ you: 'w', start: '4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1', goal: { title: 'Pawn race', sub: `Your number: ${numOf('pawn')}. First to turn a pawn into a queen wins!`, elo: near(numOf('pawn')), score: o => newsOf(scoreElo('pawn', o[2] === 'super' ? 1 : o[0] === 'A draw' ? .5 : 0, near(numOf('pawn')))), again: () => mini(1), ask: 'Get one of your pawns to the other end. Tap a pawn to start.',
    over: (c, P) => { const m = P.hist.find(u => u.length === 5); return m ? (P.hist.indexOf(m) % 2 === 0 ? ['You win!', 'Your pawn made it all the way and turned into a queen!', 'super'] : ['So close!', 'The computer\'s pawn got there first. Try to block it next time!', 'ok']) : null; } } });
  const two = i === 3, good = two ? 7 : 10;             // with perfect play, no start needs more moves than this
  startPlay({ you: 'w', start: endgame(two ? ['r', 'r'] : ['q']), goal: { title: MINI[i], sub: `Trap the lonely king. A great score is ${good} moves or fewer.`, elo: 1500, score: (o, P) => { const n = Math.ceil(P.hist.length / 2), won = o[2] === 'super'; scorePct(two ? 'rooks' : 'queen', won ? 100 * good / n : 0); return !won ? '' : n <= good ? 'That is as quick as an expert!' : `Can you do it in ${good}?`; }, again: () => mini(i),
    ask: two ? 'Use your rooks like a lawnmower. One rook guards a row, the other gives check on the next one.' : 'Push the king to the edge with your queen, then bring your own king to help. Careful: if he has no moves and is not in check, it is a draw!',
    over: (c, P) => c.isCheckmate() ? ['You win!', `Checkmate in ${Math.ceil(P.hist.length / 2)} ${P.hist.length < 3 ? 'move' : 'moves'}!`, 'super'] : null } });
}
function endgame(ps) {                                   // a random fair start: White to move, nothing can be taken, Black has moves
  for (;;) {
    const s = [...sqs].sort(() => Math.random() - .5), c = new Chess(); c.clear();
    c.put({ type: 'k', color: 'w' }, s[0]); c.put({ type: 'k', color: 'b' }, s[1]); ps.forEach((t, i) => c.put({ type: t, color: 'w' }, s[2 + i]));
    const rows = c.fen().split(' ')[0];
    try { const b = new Chess(rows + ' b - - 0 1'), w = new Chess(rows + ' w - - 0 1');
      if (!b.isCheck() && !w.isCheck() && b.moves().length > 2 && !b.moves({ verbose: true }).some(m => m.captured)) return w.fen(); } catch {}
  }
}
function fewestMoves(t, start, coins) {                   // tries every route, one move at a time, on an empty board
  const go = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], n: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] }; go.q = [...go.r, ...go.b];
  const at = q => (q.charCodeAt(0) - 97) + 8 * (q[1] - 1), bit = new Map(coins.map((q, i) => [at(q), 1 << i])), all = (1 << coins.length) - 1, seen = new Set([at(start) << 5]); let now = [at(start) << 5];
  for (let n = 1; now.length; n++) { const next = [];
    for (const s of now) { const q = s >> 5, m = s & 31; for (const [dx, dy] of go[t]) for (let x = q % 8 + dx, y = (q >> 3) + dy; x >= 0 && x < 8 && y >= 0 && y < 8; x += dx, y += dy) {
      const p = y * 8 + x, m2 = m | (bit.get(p) || 0), k = p << 5 | m2; if (m2 === all) return n; if (!seen.has(k)) { seen.add(k); next.push(k); } if (t === 'n') break; } }
    now = next; }
}
function coins() {
  const t = ['r', 'b', 'q', 'n'][hunt % 4], c = new Chess(); let left, moves = 0; const start = pickOne(sqs), dark = q => (q.charCodeAt(0) + +q[1]) % 2;
  left = sqs.filter(q => q !== start && (t !== 'b' || dark(q) === dark(start))).sort(() => Math.random() - .5).slice(0, 5);
  const fewest = fewestMoves(t, start, left);
  const board = q => { c.clear(); c.put({ type: t, color: 'w' }, q); return c.fen().split(' ')[0] + ' w - - 0 1'; };
  const how = { r: 'The rook goes straight: up, down and sideways.', b: 'The bishop goes corner to corner and never changes colour.', q: 'The queen goes straight and corner to corner.', n: 'The knight jumps in an L: two squares one way, then one to the side.' }[t];
  const show = (q, text, last) => render({ fen: board(q), you: 'w', coins: left, last, title: 'Coin hunt', sub: `${moves} ${moves === 1 ? 'move' : 'moves'} so far`, text,
    onMove: u => { const to = u.slice(2, 4), hit = left.includes(to); moves++; left = left.filter(x => x !== to);
      if (left.length) return show(to, hit ? `Got one! ${left.length} to go.` : `${left.length} ${left.length === 1 ? 'coin' : 'coins'} to go. ${how}`, uciSquares(u));
      hunt++; scorePct('coins', 100 * fewest / moves); render({ fen: board(to), you: 'w', last: uciSquares(u), title: 'All the coins!', mood: 'super', text: `You got them all in ${moves} moves! ${moves <= fewest ? 'That is the fewest possible!' : `The fewest is ${fewest}.`}`, buttons: [['Next piece', coins, 1]] }); },
    buttons: [['Different piece', () => { hunt++; coins(); }]] });
  show(start, `Get all 5 coins with your ${C.NAME[t]}. ${how}`);
}

/* ---------- puzzles ---------- */
/* puzzles/index.json lists the ideas; each holds packed files of lines "id,position,moves,rating" (see mkpuzzles.py, repack.py and pack.py).
   Files are fetched only when needed. The best-liked puzzles come first in each level. */
let book = null;
const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', sqAt = n => 'abcdefgh'[n % 8] + (1 + (n >> 3));
const unpack = s => (s.match(/..(=.)?/g) || []).map(m => sqAt(AB.indexOf(m[0])) + sqAt(AB.indexOf(m[1])) + (m[3] || ''));
// a puzzle file is packed small (see pack.py); this gives back its lines
async function open6(b64) {
  const all = new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  let at = all.indexOf(10) + 1; const text = u => new TextDecoder().decode(u);
  const [ids, rest, occ, men, moves, rated] = JSON.parse(text(all.subarray(0, at))).map((n, i) => { const u = all.subarray(at, at += n); return i === 2 ? u : i === 3 ? text(u) : text(u).split('\n'); });
  let m = 0;
  return ids.map((id, k) => { let fen = '', gap = 0;
    for (let q = 0; q < 64; q++) { if (q && q % 8 === 0) { fen += (gap || '') + '/'; gap = 0; } if (occ[k * 8 + (q >> 3)] >> (7 - q % 8) & 1) { fen += (gap || '') + men[m++]; gap = 0; } else gap++; }
    return `${id},${fen}${gap || ''} ${rest[k]},${moves[k]},${rated[k]}`; });
}
const chunks = new Map();
function chunk(name) {
  if (!chunks.has(name)) { if (chunks.size > 7) chunks.delete(chunks.keys().next().value);
    const p = fetch('puzzles/' + name + '.txt').then(r => { if (!r.ok) throw Error('puzzles'); return r.text(); }).then(open6); p.catch(() => chunks.delete(name)); chunks.set(name, p); }
  return chunks.get(name);
}
// A walk is a row of puzzles to go through in order: the stream, or one theme. rows: [{ id, pos, packed, rating, theme }], easiest first
const toRow = (l, theme) => { const [id, pos, packed, rating, th] = l.split(','); return { id, pos, packed, rating: +rating, theme: th || theme }; };
/* How many puzzles are solved in each theme and each of its levels. The stream knows its own puzzles. For the rest, solvedAt keeps "id,theme,level" when one is solved,
   or when a page with older solved ones is opened. { fork: [all, level 1, level 2, ...] } */
const levelOf = r => Math.max(0, Math.min(book.levels - 1, Math.floor((r.rating - 400) / 200)));
function solvedPer() {
  const done = solvedSet(), per = {}, add = (t, lv) => { const l = per[t] ||= Array(book.levels + 1).fill(0); l[0]++; l[lv + 1]++; };
  for (const r of stream) if (done.has(r.id)) { add(r.theme, levelOf(r)); done.delete(r.id); }
  for (const x of store.get('solvedAt', [])) { const [id, t, lv] = x.split(','); if (done.delete(id)) add(t, +lv); } return per;
}
function placeSolved(rows) { const old = new Set(store.get('solvedAt', []).map(x => x.slice(0, 5))), mine = solvedSet(), fresh = rows.filter(r => mine.has(r.id) && !old.has(r.id) && !inStream(r.id)).map(r => `${r.id},${r.theme},${levelOf(r)}`); if (fresh.length) store.set('solvedAt', [...store.get('solvedAt', []), ...fresh].slice(-10000)); }
const inStream = id => (stream.ids ||= new Set(stream.map(r => r.id))).has(id), solvedText = n => n ? `${n.toLocaleString('en')} completed \u2713` : '';
const THEME = id => book.themes.find(t => t.id === id), solvedSet = () => new Set(store.get('solved', []));
let stream = null, PAGE = 100;
const wait = (text, b = []) => render({ fen: START, you: 'w', title: 'Puzzles', text, buttons: b }, true);
const tabs = on => { choice = { list: ['Puzzle stream', 'My path', 'By theme'], on, pick: i => [puzzles, () => path(), kinds][i]() }; };
async function load(go) {                                // runs go once the lists are here
  stop(); const t = ticket;
  try {
    if (!book || !stream) { wait('Getting the puzzles.'); await lists(); if (t !== ticket) return; }
    await go(t);
  } catch (e) { if (t === ticket) wait('The puzzles did not load. Check your internet and try again.', [['Try again', () => load(go), 1]]); }
}
async function lists() { if (book && stream) return; const [a, b] = await Promise.all(['index', 'stream'].map(f => fetch(`puzzles/${f}.json`).then(r => { if (!r.ok) throw Error('puzzles'); return r.json(); })));
      const n = c => AB.indexOf(c), k = b.keys, l = Array(k.length / 8);     // 8 letters a puzzle: id, theme, rating. The boards come later, 2,000 at a time
      for (let i = 0, p = 0; i < l.length; i++, p += 8) l[i] = { id: k.slice(p, p + 5), theme: b.themes[n(k[p + 5])], rating: n(k[p + 6]) * 64 + n(k[p + 7]), at: i };
      book = a; stream = l; stream.per = b.per; stream.pics = b.pics;
}
const pieces = new Map();
function piece(n) {                                      // the full puzzles of one part of the stream
  if (!pieces.has(n)) { const p = fetch(`puzzles/stream-${n}.csv`).then(r => { if (!r.ok) throw Error('puzzles'); return r.text(); }).then(x => x.trim().split('\n').forEach((l, i) => Object.assign(stream[n * stream.per + i], toRow(l)))); p.catch(() => pieces.delete(n)); pieces.set(n, p); }
  return pieces.get(n);
}
// where the child is: the next unsolved puzzle from the last one they looked at (or solved) in the stream
function streamHere() {
  const id = store.get('streamId', ''); let i = stream.findIndex(r => r.id === id);
  if (i < 0) { const mine = store.get('solved', []), at = new Map(stream.map((r, k) => [r.id, k])); for (let k = mine.length; k-- && i < 0;) i = at.get(mine[k]) ?? -1; if (i >= 0 && stream[i].rating < 420) i = 0; }
  return Math.max(0, nextIn(stream, i - 1));
}
function puzzles() { tabs(0); load(onPath); }
/* Extra practice. A path puzzle that is not solved on the first try adds puzzles with the same idea and about the same rating, from all of the
   Lichess puzzles. The path goes on once one of them is solved on the first try, or after MOST of them; then the idea comes back later.
   extra = { t (theme), r (rating), n (missed so far), gap, now (the puzzle on show) }. later = [{ t, r, at (puzzles done on the path), gap }] */
const MOST = 4, extraNow = () => store.get('extra', null), doneOnPath = () => store.get('pathN', 0);
function onPath() {                                      // the next puzzle on the path: extra practice first, then an idea that is due back, then the stream
  if (extraNow()) return extraOne();
  const due = store.get('later', []).find(d => doneOnPath() >= d.at);
  if (due) { store.set('later', store.get('later', []).filter(d => d.t !== due.t)); store.set('extra', { t: due.t, r: due.r, n: 0, gap: due.gap * 2, back: true }); return extraOne(); }
  one(streamWalk(), streamHere());
}
function addExtra(r) { if (extraNow()) return; store.set('extra', { t: r.theme, r: r.rating, n: 0, gap: (store.get('later', []).find(d => d.t === r.theme)?.gap || 7.5) * 2 }); store.set('later', store.get('later', []).filter(d => d.t !== r.theme)); findExtra().catch(() => {}); }
function putOff() { const X = extraNow(); if (!X) return; store.set('later', [...store.get('later', []).filter(d => d.t !== X.t), { t: X.t, r: X.r, at: doneOnPath() + X.gap, gap: X.gap }]); store.set('extra', null); }
function missedExtra() { const X = extraNow(); if (!X) return; X.n++; X.r = Math.max(400, X.r - 40); X.now = null; store.set('extra', X); if (X.n >= MOST) putOff(); else findExtra().catch(() => {}); }   // a little easier each time
let finding = null;
function findExtra() {                                   // picks the next one and keeps it, so it is the same after closing the page
  return finding ||= (async () => {
    const X = extraNow(); if (!X || X.now) return X?.now; const done = solvedSet(), fits = l => { const near_ = l.filter(r => !done.has(r.id) && !tried.has(r.id)).sort((a, b) => Math.abs(a.rating - X.r) - Math.abs(b.rating - X.r)).slice(0, 20); return near_.length && Math.abs(near_[0].rating - X.r) <= 150 ? near_ : []; };
    const lv = Math.max(0, Math.min(book.levels - 1, Math.floor((X.r - 400) / 200))), files = THEME(X.t).levels[lv]?.[1]; let l = [];
    if (files) try { l = fits((await Promise.race([chunk(pickOne(files)), new Promise((_, no) => setTimeout(() => no(Error('slow')), 6000))])).map(q => toRow(q, X.t))); } catch {}
    if (!l.length) { const s = fits(stream.filter(r => r.theme === X.t)); if (s.length) { const q = pickOne(s); await piece(Math.floor(q.at / stream.per)); l = [q]; } }        // no internet: the stream has some of every idea
    const now = extraNow(); if (!l.length || !now || now.t !== X.t || now.n !== X.n) return null;
    const { id, pos, packed, rating } = pickOne(l); now.now = { id, pos, packed, rating, theme: X.t }; store.set('extra', now); return now.now;
  })().finally(() => { finding = null; });
}
async function extraOne() { const t = ticket; if (!extraNow().now) wait('Finding another one like that.'); let q = null; try { q = await findExtra() || await findExtra(); } catch {} if (t !== ticket) return; if (!q) { putOff(); return one(streamWalk(), streamHere()); } one(extraWalk(q), 0); }
const extraWalk = q => ({ name: 'Extra practice', extra: true, rows: [q], all: () => path(), allName: 'See my path' });
const streamWalk = () => ({ name: 'Puzzle stream', stream: true, rows: stream, all: () => path(), allName: 'See my path' });
// the next one after i that is not solved yet, else the first unsolved one, else -1
function nextIn(rows, i) { const done = solvedSet(), f = rows.findIndex((r, k) => k > i && !done.has(r.id)); return f >= 0 ? f : rows.findIndex(r => !done.has(r.id)); }
const numbers = (walk, from, to, now = -1) => { const done = solvedSet(); return walk.rows.slice(from, to).map((r, k) => ({ label: `${from + k + 1}`, badge: done.has(r.id) ? '\u2713' : '', tone: done.has(r.id) ? 'done' : '', on: from + k === now, go: () => one(walk, from + k) })); };
function pages(walk, at, go) { const n = Math.ceil(walk.rows.length / PAGE); return n < 2 ? [] : [['Easier ones', at ? () => go(at - 1) : null], ['Harder ones', at < n - 1 ? () => go(at + 1) : null]]; }
const ratings = (rows, at) => { const p = rows.slice(at * PAGE, at * PAGE + PAGE); return `${at * PAGE + 1} to ${at * PAGE + p.length} of ${rows.length.toLocaleString('en')}, rated ${p[0].rating} to ${p[p.length - 1].rating}`; };
// My path: first the steps, 50 rating points each, then the numbered puzzles of one step
const bandOf = r => Math.floor(Math.max(400, r.rating) / 50) * 50;
function bands() { if (!stream.bands) { stream.bands = []; stream.forEach((r, i) => { const b = bandOf(r), l = stream.bands[stream.bands.length - 1]; if (!l || b > l.from) stream.bands.push({ from: b, start: i, end: i + 1 }); else l.end = i + 1; }); } return stream.bands; }
const inBand = i => bands().findIndex(b => i >= b.start && i < b.end);
function path(i) {                                       // i = the puzzle to show; without it, all the steps
  tabs(1); load(() => { const done = solvedSet(), here = streamHere(); if (i >= 0) return stepPage(inBand(i), Math.floor((i - bands()[inBand(i)].start) / PAGE));
    gallery({ title: 'My path', text: `From easy to hard. ${stream.filter(r => done.has(r.id)).length.toLocaleString('en')} of ${stream.length.toLocaleString('en')} completed. Pick a step.`, buttons: [['Go on', puzzles, 1]], steps: true, note: store.get('later', []).length ? `Coming back later: ${store.get('later', []).map(d => THEME(d.t).name).join(', ')}.` : '',
      tiles: () => [...(extraNow() ? [{ head: 'Do this first' }, { label: `Extra practice: ${THEME(extraNow().t).name}`, sub: 'More puzzles like one that was tricky', badge: 'Next up', tone: 'ready', go: puzzles }, { head: 'The steps' }] : []), ...bands().map((b, k) => { const n = stream.slice(b.start, b.end).filter(r => done.has(r.id)).length, now = k === inBand(here); return { label: `Step ${k + 1}`, sub: `Rated ${b.from} to ${b.from + 49}. ${(b.end - b.start).toLocaleString('en')} puzzles`, badge: `${solvedText(n)}${now && !n ? 'You are here' : ''}`, tone: n === b.end - b.start ? 'done' : '', on: now, go: () => stepPage(k, now ? Math.floor((here - b.start) / PAGE) : 0) }; })] }); });
}
function stepPage(k, at) {
  tabs(1); load(() => { const b = bands()[k], here = streamHere(), n = Math.ceil((b.end - b.start) / PAGE), from = b.start + at * PAGE, to = Math.min(b.end, from + PAGE), go = (q, a) => stepPage(q, a);
    gallery({ title: `Step ${k + 1} of my path`, text: `Puzzles ${(from + 1).toLocaleString('en')} to ${to.toLocaleString('en')} of ${stream.length.toLocaleString('en')}. This step is rated ${b.from} to ${b.from + 49}.`, small: true, tiles: () => numbers(streamWalk(), from, to, here),
      buttons: [['Go on', puzzles, 1], ['All the steps', () => path()], ['Easier ones', at ? () => go(k, at - 1) : k ? () => { const p = bands()[k - 1]; go(k - 1, Math.ceil((p.end - p.start) / PAGE) - 1); } : null], ['Harder ones', at < n - 1 ? () => go(k, at + 1) : k < bands().length - 1 ? () => go(k + 1, 0) : null]] }); });
}
function kinds(only) {
  tabs(2); load(() => { const per = solvedPer(), groups = only ? [only] : ['Checkmates', 'Winning pieces', 'Checkmate patterns', 'Clever moves', 'Attack and defence', 'Endgames'];
    gallery({ title: only ? `${only}: puzzles` : 'Puzzles by theme', text: `All ${book.total.toLocaleString('en')} Lichess puzzles, by their main idea. Each one you solve gets a green check. Completed so far: ${solvedSet().size.toLocaleString('en')}.`, search: 'Search, such as fork or endings', tiles: q => groups.flatMap(g => { const l = book.themes.filter(t => t.group === g && t.name.toLowerCase().includes(q)); return l.length ? [{ head: g }, ...l.map(t => { const ex = stream.pics[t.id] && { pos: stream.pics[t.id] };
      return { label: t.name, sub: `${t.levels.reduce((a, l) => a + (l?.[0] || 0), 0).toLocaleString('en')} puzzles`, badge: solvedText(per[t.id]?.[0]), ...(ex ? picOf(ex) : {}), go: () => kind(t) }; })] : []; }) }); });
}
const fenFrom = r => { const p = r.pos.split(' '); return `${p[0]} ${p[1]} ${p.slice(2).find(x => /[KQkq]/.test(x)) || '-'} ${p.slice(2).find(x => /^[a-h]\d$/.test(x)) || '-'} 0 1`; };
const picOf = r => { const f = fenFrom(r); return { fen: f, you: foeOf(f.split(' ')[1]) }; };
// one theme: first the puzzles that are also in the stream, then everything else by level
function kind(t, at) {
  tabs(2); load(() => { const rows = stream.filter(r => r.theme === t.id), walk = { name: t.name, rows, all: i => kind(t, Math.floor((i || 0) / PAGE)), allName: `All ${t.name.toLowerCase()} puzzles` }, done = solvedSet(), per = solvedPer()[t.id] || [], next = nextIn(rows, -1); at ??= Math.floor(Math.max(0, next) / PAGE);
    gallery({ title: t.name, text: `${t.about} A green check means you solved it.`, small: true, buttons: [...(next >= 0 ? [['Start', () => one(walk, next), 1]] : []), ...pages(walk, at, a => kind(t, a)), ['All themes', () => kinds()]],
      tiles: () => [...(rows.length ? [{ head: `From your puzzle stream: ${rows.filter(r => done.has(r.id)).length.toLocaleString('en')} of ${rows.length.toLocaleString('en')} completed` }, ...numbers(walk, at * PAGE, at * PAGE + PAGE)] : []), { head: 'All of them, from easy to hard' },
        ...t.levels.map((l, i) => l && { label: `Level ${i + 1}`, sub: `${l[0].toLocaleString('en')} puzzles`, badge: solvedText(per[i + 1]), tone: per[i + 1] >= l[0] ? 'done' : '', go: () => shelf(t, i, 0, 0) }).filter(Boolean)] }); });
}
// one level of one theme. A big level is split over several files; "set" says which one
function shelf(t, lv, set, at, play) {
  tabs(2); load(async tk => { const files = t.levels[lv][1]; wait('Getting these puzzles.'); const lo = lv ? 400 + lv * 200 : 0, hi = lv === book.levels - 1 ? 9999 : 599 + lv * 200, key = `${files[set]}:${lv}`;
    if (shelf.key !== key) { const rows = (await chunk(files[set])).map(l => toRow(l, t.id)).filter(r => r.rating >= lo && r.rating <= hi).sort((a, b) => a.rating - b.rating); if (tk !== ticket) return; shelf.key = key; shelf.rows = rows; }
    placeSolved(shelf.rows);
    const rows = shelf.rows, solvedSet_ = solvedSet(), walk = { name: t.name, rows, all: i => shelf(t, lv, set, Math.floor((i || 0) / PAGE)), allName: 'See them all' }, go = a => shelf(t, lv, set, a);
    gallery({ title: `${t.name}, level ${lv + 1}`, text: `${files.length > 1 ? `Set ${set + 1} of ${files.length}. ` : ''}Now showing ${ratings(rows, at)}. Completed in this set: ${rows.filter(r => solvedSet_.has(r.id)).length.toLocaleString('en')} of ${rows.length.toLocaleString('en')}.`, small: true, tiles: () => numbers(walk, at * PAGE, at * PAGE + PAGE),
      buttons: [['Start', () => { const p = rows.slice(at * PAGE, at * PAGE + PAGE), k = nextIn(p, -1); one(walk, at * PAGE + Math.max(0, k)); }, 1], ...pages(walk, at, go), ...(files.length > 1 ? [['Another set', () => shelf(t, lv, (set + 1) % files.length, 0)]] : []), [`Back to ${t.name.toLowerCase()}`, () => kind(t)]] }); });
}

/* ---------- Generate Scenario ----------
   A move to explain, made fresh each time. The boards come from real games: every Lichess puzzle starts one move before somebody went wrong.
   blunder = the wrong move that was played there. best = the answer to it. mistake and good = another move Stockfish finds on such a board, by how much it loses.
   Stockfish on this device checks every one, and only a scenario of the right kind with a plain reason is kept. The next one is made while the child reads. */
const KINDS = { blunder: ['blunder', 'mistake'], best: ['best', 'super'], mistake: ['mistake', 'soso'], good: ['good', 'best'] };
let bag = [], fresh = null, making = null; const KIND_LIST = Object.keys(KINDS), usedRows = new Set();
const nextKind = () => { if (!bag.length) bag = [...KIND_LIST].sort(() => Math.random() - .5); return bag.pop(); };
async function scenarioRow() {
  await lists(); let top = stream.findIndex(r => r.rating > 1400); if (top < 0) top = stream.length;
  let i = Math.floor(Math.random() * top); try { await piece(Math.floor(i / stream.per)); } catch { const ok = stream.findIndex(r => r.pos); i = ok >= 0 ? ok + Math.floor(Math.random() * Math.min(stream.per, top)) : i; if (!stream[i]?.pos) { i = Math.floor(Math.random() * Math.min(stream.per, top)); await piece(0); } }      // no internet: use the boards that are here
  return stream[i];
}
async function makeScenario(kind) {
  const r = await scenarioRow(), men = fenFrom(r).split(' ')[0].replace(/[^a-z]/gi, '').length; if (usedRows.has(r.id) || men < (kind === 'mistake' || kind === 'good' ? 12 : 8)) return null; const first = fenFrom(r), moves = unpack(r.packed); let fen = first, uci = moves[0];
  if (kind === 'best') { fen = after(first, moves[0]); uci = moves[1]; }
  if (kind === 'mistake' || kind === 'good') {
    const l = await C.look(Engine.go, fen, { depth: 10, multipv: 14, ms: 900 }), c = new Chess(fen), loss = m => C.win(l[0].score) - C.win(m.score), fit = l.filter(m => kind === 'good' ? loss(m) < 3 : loss(m) >= 5 && loss(m) < 14);
    const quiet = fit.filter(m => { const z = c.moves({ verbose: true }).find(v => v.lan === m.pv[0]); return z && !z.captured && !(kind === 'good' && z.piece === 'k' && !z.san.startsWith('O')); }), from = kind === 'good' && quiet.length ? quiet : fit; if (!from.length) return null; uci = pickOne(from).pv[0]; }
  const raw = await C.analyse(Engine.go, fen, uci), x = C.explain(raw), mate = x.winAfter === 100 && x.grade === 'super';
  if (!KINDS[kind].includes(x.grade) || /can't find one simple reason|calm move|more room|good squares for it|grabs space|gets? .{0,20}into the game.{0,3}$/.test(x.why)) return null;
  if (x.bad ? x.winBefore < 25 : x.winAfter < 25 || x.winAfter > 97 && !mate) return null;      // a game that is already lost or won teaches little
  usedRows.add(r.id); return { raw, x, id: r.id, kind };
}
async function seek() { for (let n = 0; n < 30; n++) { const s = await makeScenario(KIND_LIST[n % 4]); if (s) return s; } throw Error('none'); }
/* scenarios.js holds ready ones, made the same way and checked beforehand, so the button always answers at once, also with no internet.
   A fresh one made on this device goes first when it is done. */
function warm() { if (!making && !fresh) making = seek().then(s => { fresh = s; }, () => {}).finally(() => { making = null; }); }
function nextScenario() {
  const kind = nextKind(); if (fresh) { const s = fresh; fresh = null; bag = bag.filter(k => k !== s.kind).concat(kind !== s.kind && bag.includes(s.kind) ? [kind] : []); return s; }
  let seen = store.get('scenes', []); const all = SCENARIOS.map((s, i) => i).filter(i => SCENARIOS[i].kind === kind); let left = all.filter(i => !seen.includes(i) && !usedRows.has(SCENARIOS[i].id));
  if (!left.length) { seen = seen.filter(i => !all.includes(i)); left = all; } const i = pickOne(left), s = SCENARIOS[i]; store.set('scenes', [...seen, i]); usedRows.add(s.id); return { raw: s.raw, x: C.explain(s.raw) };
}
function scenario() { stopGame(); stop(); const s = nextScenario(); Object.assign(S, { edit: null, act: null }); show(s.raw, s.x, { ex: 0, game: null, at: -1, path: [], last: null, ret: null }); warm(); }
let run = 0;                                             // solved in a row without a hint or a wrong try
const tried = new Set();
function one(W, i) {
  const r = W.rows[i]; if (!r.pos) return load(async t => { wait('Getting the next puzzle.'); await piece(Math.floor(r.at / stream.per)); if (t === ticket) one(W, i); });
  const T = THEME(r.theme), fen = fenFrom(r), moves = unpack(r.packed), you = foeOf(new Chess(fen).turn()), first = after(fen, moves[0]), done = solvedSet(), before = done.has(r.id);
  const path_ = W.stream || W.extra, X = W.extra && extraNow(); if (W.stream) { store.set('streamId', r.id); piece(Math.min(Math.floor((r.at + 60) / stream.per), Math.floor((stream.length - 1) / stream.per))).catch(() => {}); } tabs(0); choice.on = path_ ? 0 : -1;
  const num = `Puzzle ${(i + 1).toLocaleString('en')} of ${W.rows.length.toLocaleString('en')}.`, note = `Lichess puzzle ${r.id}, rated ${r.rating}`, go = () => { if (path_ && (W.extra || extraNow() || store.get('later', []).some(d => doneOnPath() >= d.at))) return load(onPath); const n = nextIn(W.rows, i); n < 0 ? W.all(i) : one(W, n); };
  const skip = () => { if (W.extra) { tried.add(r.id); const X = extraNow(); if (X?.now?.id === r.id) { X.now = null; store.set('extra', X); } return load(onPath); } if (W.stream && extraNow()) return load(onPath); const n = i + 1 < W.rows.length ? i + 1 : 0; one(W, n); };
  // the stream is long, so a child who finds it easy can move up (about 50 rating points at a time)
  const to = up => { const k = up ? stream.findIndex(x => x.rating >= r.rating + 50) : stream.findIndex(x => x.rating >= Math.max(0, r.rating - 50)); return k < 0 || k === i ? null : () => { run = 0; one(W, Math.max(0, nextIn(W.rows, k - 1))); }; }; let slips = 0;
  // the first try at a puzzle counts for the puzzle number: solved with no slip or hint, or not
  const count = won => { if (before || tried.has(r.id)) return; tried.add(r.id); scoreElo('puz', won, r.rating); if (won) return; if (W.stream) addExtra(r); if (W.extra) missedExtra(); }, slip = () => { slips++; count(0); };
  const speed = W.stream ? [['Easier', i ? to(false) : null], ['Harder', to(true)]] : W.extra ? [['Back to my path', () => { putOff(); load(onPath); }]] : [];
  drill({ fen, moves, you, title: W.stream ? 'Find the best move' : T.name, sub: W.extra ? `Extra practice. ${X?.back ? 'This idea is back for another go.' : `Number ${Math.min(MOST, (X?.n || 0) + 1)} of up to ${MOST}.`}` : `${num}${before ? ' You solved this one before. \u2713' : ''}`, note, back: 'Back to the puzzle', anyMate: true, tools: [['Skip', skip], ...speed, [W.allName, () => W.all(i)]], onHint: slip,
    lead: 'Watch the last move.', ask: k => k === 1 ? `You are ${side(you)}. ${W.stream ? 'What is your best move?' : T.ask}` : 'Good! Keep going. What next?', good: () => pickOne(CHEER), wrong: () => { slip(); return 'Not that one. Look again!'; },
    done: (end, last) => { if (!slips) { count(1); if (W.extra) store.set('extra', null); } if (path_ && !before) store.set('pathN', doneOnPath() + 1); const more = path_ && extraNow(), news = !path_ ? '' : more ? (W.extra ? ' Let\'s try one more like it.' : ' That one was tricky, so here are some more like it.') : W.extra ? (slips ? ' Good work! This idea will come back later. Now on with your path.' : ' You\'ve got it! Now on with your path.') : ''; if (!before) store.set('solved', [...store.get('solved', []), r.id].slice(-30000)); placeSolved([r]); const mate = new Chess(end).isCheckmate(), n = solvedSet(); run = slips ? 0 : run + 1; const jump = W.stream && run >= 5 && to(true);
      render({ fen: end, you, last, note, title: 'You solved it!', mood: 'super', sub: W.extra ? `Extra practice: ${T.name}` : W.stream ? `${W.rows.filter(x => n.has(x.id)).length.toLocaleString('en')} solved on your path.${run > 1 ? ` ${run} in a row with no help!` : ''}` : `${W.rows.filter(x => n.has(x.id)).length} solved here.`, text: `${pickOne(CHEER)} ${mate ? "It's checkmate!" : `The idea was: ${T.name.toLowerCase()}. ${T.about}`}${news}`,
        buttons: [[more && !W.extra ? 'More like this' : 'Next puzzle', go, 1], ...(jump ? [['Try harder ones', jump]] : []), ['Show me why', () => explainMove(first, moves[1], you, 'Back to the puzzle')], [W.allName, () => W.all(i)]] }); } });
}

/* ---------- start ---------- */
if (!self.speechSynthesis) $('voice').hidden = true;
try { voiceOn = !!localStorage.voice && !!self.speechSynthesis; $('voice').setAttribute('aria-pressed', voiceOn); } catch {}
const begin = d => {
  if (d?.pgn) { $('pgn').value = d.pgn; listGames(+d.which); setKid(d.kid); }
  if (d?.party && !d.party.goal && d.party.elo) party = d.party;
  if (location.hash.length > 1) route(); else draw();
  if (mode !== 'explain') return;
  if (d?.gid && Games.get(d.gid)) return openGame(d.gid);
  if (d?.game) { try { const g = read(d.pgn); if (g.h) return review(g.h, d.kid); } catch {} }
  if (d?.ex > 0) example(d.ex);
  if (d?.edit) openEdit(d.edit.rows, d.edit.turn, d.edit.you); else if (d?.ask) enter(d.ask.fen, d.ask.you, 'Where you were');
};
const hot = self.claude?.hot;
hot?.snapshot?.(() => ({ ex: S.ex, game: !!S.game && !S.game.id, gid: S.act ? null : S.game?.id, pgn: $('pgn').value, kid, which: $('which').value, party: party && !party.goal ? { ...party, goal: null } : null, edit: S.edit && { rows: layout(), turn: S.edit.turn, you: S.you }, ask: !S.game && !S.act && S.path.length ? { fen: S.fen, you: S.you } : null }));
Cloud.start();
hot?.ready ? hot.ready(begin) : begin(hot?.data ?? {});
