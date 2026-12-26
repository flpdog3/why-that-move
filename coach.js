/* The coach: turns engine lines into short, kid-sized explanations.
   Pure logic, no page code. Scores are centipawns for the side that moves; checkmate in n is +/-(100000-n). */
(function (root) {
const { Chess } = root.ChessLib || require('./lib/chess.js');
const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const COINS = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const SIDE = { w: 'White', b: 'Black' };
const other = c => (c === 'w' ? 'b' : 'w');
const isMate = s => Math.abs(s) > 90000;
const mateIn = s => 100000 - Math.abs(s);
const win = s => isMate(s) ? (s > 0 ? 100 : 0) : 100 / (1 + Math.exp(-0.00368208 * s));   // the formula lichess publishes
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const cap = s => s[0].toUpperCase() + s.slice(1);
const listOf = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const mv = u => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });

// "you / your" for the child, "Black / Black's" for the other side
function voice(you) {
  return {
    who: c => c === you ? 'you' : SIDE[c],
    whose: c => c === you ? 'your' : SIDE[c] + "'s",
    does: (c, a, b) => c === you ? 'you ' + a : SIDE[c] + ' ' + b,
  };
}
const nameList = ps => {
  const n = {}; ps.forEach(p => n[p] = (n[p] || 0) + 1);
  return listOf(Object.keys(n).sort((a, b) => COINS[b] - COINS[a]).map(p => n[p] === 1 ? 'a ' + NAME[p] : `${n[p]} ${NAME[p]}s`));
};
const sum = ps => ps.reduce((t, p) => t + COINS[p], 0);

/* Which important pieces does the piece on sq attack? */
function targets(ch, sq) {
  const me = ch.get(sq); if (!me) return [];
  const foe = other(me.color), out = [];
  for (const row of ch.board()) for (const p of row) {
    if (!p || p.color !== foe || !ch.attackers(p.square, me.color).includes(sq)) continue;
    const loose = ch.attackers(p.square, foe).length === 0;
    if (p.type === 'k' || COINS[p.type] > COINS[me.type] || (loose && COINS[p.type] >= 3)) out.push(p);
  }
  return out.sort((a, b) => (b.type === 'k' ? 99 : COINS[b.type]) - (a.type === 'k' ? 99 : COINS[a.type]));
}

/* What is this piece doing on its square? Only things that are plainly true on the board. */
function jobs(ch, sq, v) {
  const p = ch.get(sq), c = p.color, foe = other(c), out = [];
  const k = kingSq(ch.fen(), foe);
  for (const row of ch.board()) for (const q of row) {
    if (!q || q.square === sq || !ch.attackers(q.square, c).includes(sq)) continue;
    const near = Math.max(Math.abs(q.square.charCodeAt(0) - k.charCodeAt(0)), Math.abs(q.square[1] - k[1])) === 1;
    if (q.color === foe) {
      const guards = ch.attackers(q.square, foe);
      if (q.type !== 'k' && near && guards.length === 1 && guards[0] === k) out.push({ id: 'eye' + q.square, w: 5, sq: q.square, text: `it points at the ${NAME[q.type]} on ${q.square}, right next to ${v.whose(foe)} king` });
      else if (q.type !== 'k' && COINS[q.type] > COINS[p.type]) out.push({ id: 'hit' + q.square, w: COINS[q.type], sq: q.square, text: `it attacks ${v.whose(foe)} ${NAME[q.type]}` });
      else if (q.type !== 'k' && !guards.length) out.push({ id: 'hit' + q.square, w: 2 + COINS[q.type], sq: q.square, text: `it attacks the ${NAME[q.type]} on ${q.square}, and nobody is guarding that` });
    } else if (q.type !== 'k' && ch.attackers(q.square, foe).length && ch.attackers(q.square, c).length === 1)
      out.push({ id: 'guard' + q.square, w: 2 + COINS[q.type], sq: q.square, text: `it guards the ${NAME[q.type]} on ${q.square}, which is under attack` });
  }
  return out.sort((a, b) => b.w - a.w);
}

/* After the reply, is the piece on sq newly attacked by something cheaper (often from behind the piece that moved)? */
function chaser(hit, sq, foe, type) {
  if (!hit || hit.captured) return null;
  const hunt = f => { const c = new Chess(f); return c.attackers(sq, foe).map(s => c.get(s).type).filter(t => t !== 'k' && COINS[t] < COINS[type]); };
  return hunt(hit.before).length ? null : hunt(hit.fen)[0] || null;
}

/* Why did the piece go to THIS square? Compares every square it could have reached.
   kinds: bad = trouble, meh = not as good, same = just as good, better = stronger than the move played */
async function whyThere(go, step, you, onDeep) {
  const v = voice(you), ch = new Chess(step.before), c = step.color, foe = other(c), name = NAME[step.piece];
  const all = ch.moves({ square: step.from, verbose: true }).filter(m => !m.promotion || m.promotion === (m.to === step.to ? step.promotion : 'q'));
  const owner = v.whose(c), They = cap(owner) + ' ' + name;
  const threat = ch.attackers(step.from, foe).map(s => ch.get(s)).sort((a, b) => COINS[a.type] - COINS[b.type])[0];
  const inDanger = threat && step.piece !== 'k' && (COINS[threat.type] < COINS[step.piece] || !ch.attackers(step.from, c).length);
  const lead = ch.isCheck() ? `${cap(owner)} king was in check, so something had to be done.`
    : inDanger ? `${They} was in danger, because ${v.whose(foe)} ${threat.type === 'k' ? 'king' : NAME[threat.type]} was attacking it.` : '';
  const mineU = step.from + step.to + (step.promotion || ''), only = all.map(m => m.lan);
  let rows = all.length > 1 ? await go(step.before, { depth: 12, multipv: all.length, ms: 2500, only }) : [];
  // Look longer only if some square sits close to a line between two colours (see "kind" below)
  const q = rows.find(r => r.pv[0] === mineU);
  if (q && rows.some(r => r !== q && [-5, 4, 10].some(line => Math.abs(win(q.score) - win(r.score) - line) < 2))) {
    onDeep?.(); rows = await go(step.before, { depth: 18, multipv: all.length, ms: 6000, only });
  }
  const mine = rows.find(r => r.pv[0] === mineU);
  const now = new Chess(step.fen), job = step.mate ? [] : jobs(now, step.to, v);
  const spots = [];
  if (mine) {
    const base = walk(step.before, mine.pv, you);
    for (const r of rows) {
      if (r === mine) continue;
      const L = walk(step.before, r.pv, you), s = L.steps[0], hit = L.steps[1];
      const drop = win(mine.score) - win(r.score), cp = Math.min(mine.score, 3000) - Math.min(r.score, 3000);
      const kind = drop <= -5 ? 'better' : drop >= 10 || cp >= 250 ? 'bad' : drop >= 4 || cp >= 120 ? 'meh' : 'same';
      const at = new Chess(s.fen), alt = s.mate ? [] : jobs(at, s.to, v), lost = job.find(j => !alt.some(a => a.id === j.id));
      const vic = L.steps.find(x => x.color === foe && x.captured);
      let text, reply = null;
      if (s.mate) text = `That would be checkmate!`;
      else if (kind === 'same') text = rows.some(q => win(q.score) - win(mine.score) >= 5) ? `No better than ${step.to}. Look for a purple square.` : `This square was about as good. ${cap(v.does(c, 'could', 'could'))} pick either one.`;
      else if (kind === 'better') text = `This square was better! ${L.net > base.net && L.got.length ? `It wins ${nameList(L.got)}.` : base.steps[1]?.captured && base.steps[1].to === step.to && !(hit?.captured && hit.to === s.to) ? `On ${step.to}, ${v.whose(foe)} ${NAME[base.steps[1].piece]} can take the ${name}. Not here.` : `The computer likes it more than ${step.to}.`}`;
      else if (hit?.mate) { reply = hit; text = `Trouble! Then ${v.whose(foe)} ${NAME[hit.piece]} goes to ${hit.to} and it's checkmate.`; }
      else if (isMate(r.score) && r.score < 0) { reply = hit; text = `Trouble! Then ${v.who(foe)} can chase ${owner} king all the way to checkmate.`; }
      else if (isMate(mine.score) && mine.score > 0) text = `From there, the checkmate is gone.`;
      else if (hit?.captured && hit.to === s.to && L.net < base.net) { reply = hit; text = `Trouble! ${cap(v.whose(foe))} ${NAME[hit.piece]} can take the ${name} there.`; }
      else if (hit?.motif === 'fork' && L.net < base.net) { reply = hit; text = `Trouble! Then ${v.whose(foe)} ${NAME[hit.piece]} makes a fork and attacks two things.`; }
      else if (vic && vic === hit && L.net < base.net) { reply = hit; text = `From there it can't help the ${NAME[vic.captured]} on ${vic.to}. ${cap(v.whose(foe))} ${NAME[vic.piece]} takes it.`; }
      else if (base.net > L.net && base.got.length) text = `From there, ${v.does(c, 'miss', 'misses')} the chance to win ${nameList(base.got)}.`;
      else if (hit?.motif === 'attack' && hit.marks[0] === s.to) { reply = hit; text = `Then ${v.whose(foe)} ${NAME[hit.piece]} attacks it, and it has to move again.`; }
      else if (chaser(hit, s.to, foe, step.piece)) { reply = hit; text = `Then ${v.whose(foe)} ${NAME[hit.piece]} moves, and ${v.whose(foe)} ${NAME[chaser(hit, s.to, foe, step.piece)]} attacks the ${name}. It has to move again.`; }
      else if (lost) text = `It's not as good there. On ${step.to}, ${lost.text}.`;
      else text = `It's not as good there. The computer looked ahead and likes ${step.to} more.`;
      spots.push({ to: s.to, fen: s.fen, kind: text.startsWith('Trouble') ? 'bad' : kind, text, reply: reply && { from: reply.from, to: reply.to }, steps: L.steps, end: L.end });
    }
  }
  const n = k => spots.filter(s => s.kind === k).length, bits = [];
  if (lead) bits.push(lead);
  const others = spots.length === 1 ? 'The only other square' : null;
  if (step.mate) bits.push(`On ${step.to} it is checkmate, so the game is won.${spots.length && !spots.some(s => s.kind === 'same' || s.kind === 'better') ? ' No other square does that.' : ''}`);
  else if (step.castle) bits.push(`Castling keeps the king safe behind its pawns.`);
  else if (all.length === 1) bits.push(`${step.to} was the only square it could go to.`);
  else {
    if (n('better')) bits.push(`There was a better square than ${step.to}. Look for purple.`);
    else if (step.captured) bits.push(`On ${step.to} it takes ${v.whose(foe)} ${NAME[step.captured]}.`);
    if (!n('better') && !step.captured) {
      const fork = step.motif === 'fork' && step.marks.length > 1;
      // only call something the reason when most other squares don't offer it
      const special = job[0];
      if (fork) bits.push(`On ${step.to} it attacks two things at the same time.`);
      else if (special) bits.push(`On ${step.to}, ${special.text}.`);
      else if (inDanger && step.piece !== 'p' && !now.attackers(step.to, foe).length) bits.push(`On ${step.to} nobody can take it.`);
    }
    if (n('bad') && !n('better')) bits.push(others ? `${others} was trouble.` : n('bad') === spots.length ? `All ${n('bad')} other squares were trouble.` : `${n('bad')} of the other ${spots.length} squares ${n('bad') === 1 ? 'was' : 'were'} trouble.`);
    if (n('same') && !n('better')) bits.push(`${n('same') < 4 ? cap(listOf(spots.filter(s => s.kind === 'same').map(s => s.to)).replace(/^(\w)/, 'the squares $1')).replace(/^The squares (\w\d)$/, 'The square $1') : n('same') + ' other squares'} ${n('same') === 1 ? 'was' : 'were'} about as good.`);
    else if (!n('better') && n('bad') < spots.length) bits.push(`No other square was as good.`);
  }
  return { text: bits.join(' ') || `The computer looked ahead and liked ${step.to}.`, spots, job: !n('better') && !step.captured ? job[0]?.sq : null };
}

/* ---------- pins, skewers and surprise (discovered) attacks ---------- */
const at = (x, y) => x < 0 || x > 7 || y < 1 || y > 8 ? null : 'abcdefgh'[x] + y;
const DIRS = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]] }; DIRS.q = [...DIRS.r, ...DIRS.b];
/* Along each line of a rook, bishop or queen: the first piece it meets, and the one behind that */
function rays(ch, sq) {
  const p = ch.get(sq), out = []; if (!p || !DIRS[p.type]) return out;
  for (const [dx, dy] of DIRS[p.type]) { const hit = []; let x = sq.charCodeAt(0) - 97 + dx, y = +sq[1] + dy, q;
    while ((q = at(x, y)) && hit.length < 2) { const z = ch.get(q); if (z) hit.push({ ...z, square: q }); x += dx; y += dy; }
    out.push(hit); }
  return out;
}
/* Two enemy pieces in a row. pin: the front one shields something bigger. skewer: the big one is in front and must run */
function lineUp(ch, sq) {
  const me = ch.get(sq), out = [];
  for (const [a, b] of rays(ch, sq)) {
    if (!a || !b || a.color === me.color || b.color === me.color) continue;
    if (a.type !== 'p' && a.type !== 'k' && (b.type === 'k' || COINS[b.type] > COINS[a.type] && COINS[b.type] > COINS[me.type])) out.push({ kind: 'pin', a, b });
    else if (b.type !== 'k' && COINS[b.type] >= 3 && (a.type === 'k' || COINS[a.type] > COINS[me.type] && COINS[a.type] > COINS[b.type]) && (!ch.attackers(b.square, b.color).filter(q => q !== a.square).length || COINS[b.type] > COINS[me.type])) out.push({ kind: 'skewer', a, b });
  }
  return out;
}
/* The mover stepped off a line, and the rook, bishop or queen behind it now hits something */
function uncovered(before, after, m) {
  const foe = other(m.color);
  for (const row of after.board()) for (const p of row) {
    if (!p || p.color !== m.color || !DIRS[p.type] || p.square === m.to) continue;
    for (const [a] of rays(after, p.square)) if (a && a.color === foe && !before.attackers(a.square, m.color).includes(p.square) && rays(before, p.square).some(h => h[0]?.square === m.from && h[1]?.square === a.square)
      && (a.type === 'k' || COINS[a.type] > COINS[p.type] || COINS[a.type] >= 3 && !after.attackers(a.square, foe).length)) return { from: p, to: a };
  }
  return null;
}

/* ---------- reasons for quiet moves ----------
   Every reason is a plain fact about the board. For a mistake it must also be something the better move avoids or does. */
const pieces = (ch, c) => ch.board().flat().filter(p => p && p.color === c);
const turned = (fen, c) => { const f = fen.split(' '); if (f[1] !== c) { f[1] = c; f[3] = '-'; } const x = new Chess(); try { x.load(f.join(' '), { skipValidation: true }); } catch { return null; } return x; };
/* Squares a piece could go to without being lost there */
function safeSpots(fen, sq) {
  const ch = new Chess(fen), p = ch.get(sq), x = p && turned(fen, p.color); if (!x || x.isCheck()) return null; const foe = other(p.color);
  return [...new Set(x.moves({ square: sq, verbose: true }).filter(m => { if (m.captured === 'k') return true; if (m.captured && COINS[m.captured] >= COINS[p.type]) return true;
    const y = turned(m.after, foe), hits = y.attackers(m.to, foe); return !hits.length || y.attackers(m.to, p.color).length > 0 && hits.every(h => y.get(h).type === 'k' || COINS[y.get(h).type] >= COINS[p.type]); }).map(m => m.to))];
}
const fileOf = q => q.charCodeAt(0) - 97, dist = (a, b) => Math.max(Math.abs(fileOf(a) - fileOf(b)), Math.abs(a[1] - b[1]));
const asleep = (ch, c) => { const h = c === 'w' ? '1' : '8'; return ['b', 'g'].map(f => [f + h, 'n']).concat(['c', 'f'].map(f => [f + h, 'b'])).filter(([q, t]) => { const p = ch.get(q); return p && p.color === c && p.type === t; }).map(x => x[0]); };
const lonely = (ch, c) => { const ps = pieces(ch, c).filter(p => p.type === 'p').map(p => p.square); return ps.filter(q => !ps.some(o => Math.abs(fileOf(o) - fileOf(q)) === 1)); };
const doubled = (ch, c) => { const ps = pieces(ch, c).filter(p => p.type === 'p').map(p => p.square); return ps.filter(q => ps.some(o => o !== q && o[0] === q[0])); };
const passed = (ch, c) => { const up = c === 'w' ? 1 : -1, foes = pieces(ch, other(c)).filter(p => p.type === 'p').map(p => p.square); return pieces(ch, c).filter(p => p.type === 'p' && !foes.some(o => Math.abs(fileOf(o) - fileOf(p.square)) <= 1 && (o[1] - p.square[1]) * up > 0)).map(p => p.square); };
const ringOf = k => { const out = []; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { const q = at(fileOf(k) + dx, +k[1] + dy); if (q && q !== k) out.push(q); } return out; };
const reached = (ch, k, foe) => ringOf(k).filter(q => ch.attackers(q, foe).some(a => !'pk'.includes(ch.get(a).type)));
const big = ch => ch.board().flat().filter(p => p && !'pk'.includes(p.type)).reduce((n, p) => n + COINS[p.type], 0);

/* Does a longer look at the same line show coins being lost? Returns the step where it is settled. The very last moves of a line are the least sure, so they do not count. */
function later(fen, pv) {
  const c = new Chess(fen), me = c.turn(), nets = []; let n = 0;
  for (const u of pv.slice(0, 14)) { let m; try { m = c.move(mv(u)); } catch { break; } n += (m.color === me ? 1 : -1) * ((m.captured ? COINS[m.captured] : 0) + (m.promotion ? COINS[m.promotion] - 1 : 0)); nets.push({ n, cap: !!m.captured }); }
  const last = nets.length - 3; if (last < 3) return { net: 0, end: 0 };
  const net = nets[last].n, steady = nets.slice(last).every(x => x.n === net); let end = last; while (end > 0 && nets[end - 1].n === net) end--;
  return { net: steady ? net : 0, end };
}
function quietBad(raw, P, B, you) {
  const start = new Chess(raw.fen), me = start.turn(), foe = other(me), v = voice(you), my = v.whose(me), foes = v.whose(foe), p = P.steps[0], b = B.steps[0], out = [];
  const A = new Chess(p.fen), Z = new Chess(b.fen), king = kingSq(p.fen, me), queens = pieces(A, foe).some(x => x.type === 'q'), You = me === you, Cap = cap(my), add = (tag, text, marks = [], lines = []) => out.push({ tag, text, marks, lines });
  const rights = f => (f.split(' ')[2].match(me === 'w' ? /[KQ]/g : /[kq]/g) || []).length;
  // the king
  if (rights(raw.fen) && !p.castle && !rights(p.fen) && (rights(b.fen) || b.castle) && queens) add('king', p.piece === 'k' ? `${Cap} king moved, so it can never castle now. It has to stay out in the open.` : `${Cap} rook moved, so ${my} king can't castle any more.`, [king]);
  if (p.piece === 'p' && !'de'.includes(king[0]) && Math.abs(fileOf(p.from) - fileOf(king)) <= 1 && Math.abs(p.from[1] - king[1]) <= 2 && king[1] === (me === 'w' ? '1' : '8') && queens) {
    const now = reached(A, king, foe), then = reached(Z, kingSq(b.fen, me), foe); if (now.length > then.length) add('king', `That pawn was part of the wall in front of ${my} king. Now ${foes} pieces can reach the squares next to the king.`, now.filter(q => !then.includes(q)), []);
    else if (Math.abs(p.from[1] - p.to[1]) === 2 && p.from[1] === (me === 'w' ? '2' : '7') && pieces(A, foe).filter(x => 'nbr'.includes(x.type)).length >= 3 && !(b.piece === 'p' && Math.abs(fileOf(b.from) - fileOf(king)) <= 1)) add('king', `That pawn was part of the wall in front of ${my} king. Pawns can't go back, so now there is a hole.`, [king, p.from]); }
  // pawns that cannot guard each other, at the end of the two lines
  const E = new Chess(P.steps[P.steps.length - 1].fen), F = new Chess(B.steps[B.steps.length - 1].fen), al = lonely(E, me).filter(q => !lonely(F, me).some(o => o[0] === q[0])), dl = doubled(E, me).filter(q => !doubled(F, me).some(o => o[0] === q[0]));
  if (dl.length > 1) add('pawns', `${Cap} pawns on ${listOf(dl.slice(0, 2))} end up one behind the other, so they can't guard each other.`, dl.slice(0, 2)); else if (al.length && lonely(E, me).length > lonely(F, me).length) add('pawns', `${Cap} pawn on ${al[0]} ends up alone, with no pawn beside it to guard it.`, [al[0]]);
  // an enemy pawn with a clear road
  const ps = passed(E, foe).filter(q => (foe === 'w' ? +q[1] : 9 - q[1]) >= 4 && !passed(F, foe).some(o => o[0] === q[0])); if (ps.length) add('runner', `It lets ${foes} pawn on ${ps[0]} run. No pawn of ${You ? 'yours' : SIDE[me] + "'s"} can stop it from turning into a queen.`, [ps[0]]);
  // the king in the endgame
  const mid = q => Math.max(Math.abs(fileOf(q) - 3.5), Math.abs(q[1] - 4.5)); if (big(start) <= 14 && !pieces(start, foe).some(x => x.type === 'q') && b.piece === 'k' && mid(b.to) < mid(b.from) && !(p.piece === 'k' && mid(p.to) < mid(p.from))) add('kingout', `With few pieces left, the king is strong. The better move brings ${my} king out to help.`, [b.from]);
  // a piece with nowhere safe to go, but only when Stockfish's own line goes after it
  for (const x of pieces(A, me)) { if (!'nbrq'.includes(x.type)) continue; const now = safeSpots(p.fen, x.square); if (!now || now.length) continue; const was = x.square === p.to ? safeSpots(raw.fen, p.from) : b.from === x.square ? null : safeSpots(b.fen, x.square); if (!was || was.length < 2) continue;
    const c = new Chess(p.fen); let hunted = false; for (const u of raw.after.pv.slice(1, 7)) { try { c.move(mv(u)); } catch { break; } const q = c.get(x.square); if (!q || q.color !== me || q.type !== x.type) { hunted ||= !!q && q.color === foe; break; } if (c.attackers(x.square, foe).some(h => COINS[c.get(h).type] < COINS[x.type] && c.get(h).type !== 'k')) hunted = true; }
    if (hunted) { add('stuck', `${Cap} ${NAME[x.type]} on ${x.square} has nowhere safe to go now, and ${v.who(foe)} can go after it.`, [x.square]); break; } }
  const there = q => { const x = A.get(q); return x && x.type === 'p' && x.color === me; }; out.forEach(o => { if (o.tag === 'pawns') o.marks = o.marks.filter(there); });
  return out;
}

/* What did a quiet move do? Null when nothing plain can be said. */
function quietGood(s, you) {
  const a = new Chess(s.before), z = new Chess(s.fen), c = s.color, foe = other(c), v = voice(you), my = v.whose(c), foes = v.whose(foe), pc = NAME[s.piece], ok = (tag, text, marks = [], lines = []) => ({ tag, text, marks, lines });
  const hitters = a.attackers(s.from, foe).map(q => a.get(q)).sort((x, y) => (COINS[x.type] || 99) - (COINS[y.type] || 99));
  if ('nbrq'.includes(s.piece) && hitters.length && (COINS[hitters[0].type] && COINS[hitters[0].type] < COINS[s.piece] || !a.attackers(s.from, c).length) && !z.attackers(s.to, foe).length) return ok('escape', `${cap(my)} ${pc} was in danger. Now it is safe.`, [s.to]);
  const g = jobs(z, s.to, v).find(j => j.id.startsWith('guard')), was = g && a.attackers(g.sq, c).length === 0; if (was) return ok('guard', `It guards ${my} ${NAME[z.get(g.sq).type]} on ${g.sq}. Before this, nobody was guarding it.`, [g.sq], [[s.to, g.sq]]);
  if (s.piece === 'p') {
    if (passed(z, c).includes(s.to)) { const left = c === 'w' ? 8 - s.to[1] : s.to[1] - 1; return ok('runner', `No pawn can stop this one. It is ${plural(left, 'step')} away from turning into a queen.`, [s.to]); }
  }
  if (s.piece === 'r') { const col = q => pieces(a, c).concat(pieces(a, foe)).some(p => p.type === 'p' && p.square[0] === q[0]); if (!col(s.to) && col(s.from)) return ok('road', `The rook now has an open road: there are no pawns on its column.`, []); }
  if (s.piece === 'k' && big(a) <= 14) { const mid = q => Math.max(Math.abs(fileOf(q) - 3.5), Math.abs(q[1] - 4.5)); if (mid(s.to) < mid(s.from)) return ok('kingout', `With few pieces left, the king is strong. It comes closer to the middle to help.`, []); }
  // another piece gets room
  for (const p of pieces(z, c).sort((x, y) => COINS[x.type] - COINS[y.type])) { if (!'bqr'.includes(p.type) || p.square === s.to) continue; const n = safeSpots(s.fen, p.square), o = safeSpots(s.before, p.square); if (n && o && o.length <= 2 && n.length - o.length >= (p.type === 'r' ? 3 : 2)) return ok('road', `It opens the road for ${my} ${NAME[p.type]} on ${p.square}, so that piece can join the game.`, [p.square]); }
  if ('nbrq'.includes(s.piece)) { const o = safeSpots(s.before, s.from), n = safeSpots(s.fen, s.to); if (o && n && n.length - o.length >= 2) return ok('better', `${cap(my)} ${pc} has more room here. It can go to ${n.length} safe squares, and before it had ${o.length || 'none'}.`, []); }
  // a pawn keeps a piece away
  if (s.piece === 'p') { const x = turned(s.before, foe), dy = c === 'w' ? 1 : -1, eye = [-1, 1].map(d => at(fileOf(s.to) + d, +s.to[1] + dy)).filter(q => q && !z.get(q) && !a.attackers(q, c).some(k => a.get(k).type === 'p'));
    if (x && !x.isCheck()) for (const q of eye) { const m = x.moves({ verbose: true }).find(m => m.to === q && 'nbrq'.includes(m.piece)); if (m) return ok('keepout', `It stops ${foes} ${NAME[m.piece]} from coming to ${q}, because the pawn could take it there.`, [q], [[s.to, q]]); }
    const pal = [-1, 1].map(d => at(fileOf(s.to) + d, +s.to[1] + dy)).find(q => q && z.get(q)?.color === c && !a.attackers(q, c).some(k => a.get(k).type === 'p')); if (pal) return ok('guard', `This pawn now guards ${my} ${NAME[z.get(pal).type]} on ${pal}.`, [pal], [[s.to, pal]]); }
  const j = jobs(z, s.to, v)[0]; if (j) return ok('job', `From ${s.to}, ${j.text}.`, [j.sq], [[s.to, j.sq]]);
  return null;
}

/* Play a line of moves and stop once the action settles. */
function walk(fen, ucis, you, all, far) {     // all = keep every move, for opening lessons. far = the step to stop at
  const ch = new Chess(fen), v = voice(you), raw = [];
  for (const u of (all ? ucis : ucis.slice(0, 14))) {
    const before = ch.fen(); let m;
    const attackedBefore = ch.attackers(u.slice(0, 2), other(ch.turn())).length > 0;
    try { m = ch.move(mv(u)); } catch { break; }
    const recapture = ch.moves({ verbose: true }).some(x => x.to === m.to && x.captured);
    raw.push({ m, before, after: ch.fen(), check: ch.isCheck(), mate: ch.isCheckmate(), draw: ch.isDraw() || ch.isStalemate(),
      free: !!m.captured && !recapture, attackedBefore,
      safeNow: ch.attackers(m.to, ch.turn()).length === 0,
      targets: targets(ch, m.to), pair: ch.attackers(m.to, ch.turn()).length === 0 && lineUp(ch, m.to).find(x => !lineUp(new Chess(before), m.from).some(y => y.a.square === x.a.square && y.b.square === x.b.square)), open: uncovered(new Chess(before), ch, m) });
    if (ch.isGameOver()) break;
  }
  let end = all ? raw.length - 1 : far ? Math.min(far, raw.length - 1) : raw.findIndex(r => r.mate || r.draw);
  if (end < 0) {
    end = 0;
    raw.forEach((r, i) => { if ((r.m.captured || r.m.promotion) && i <= 7 && i - end <= 3) end = i; });
    while (raw[end + 1]?.m.captured) end++;
    // Stop as soon as the result is clear: later moves don't change who is ahead by more than a coin.
    let n = 0; const mover = raw[0].m.color;
    const nets = raw.slice(0, end + 1).map(({ m }) => n += (m.color === mover ? 1 : -1) * ((m.captured ? COINS[m.captured] : 0) + (m.promotion ? COINS[m.promotion] - 1 : 0)));
    const F = nets[end], calm = i => i === end || !raw[i + 1].m.captured;
    const near = x => Math.abs(x - F) <= (F ? Math.max(1, Math.abs(F) / 4) : 0) && Math.sign(x) === Math.sign(F);
    for (let i = F ? 1 : 2; i < end; i++) if (calm(i) && nets.every((x, j) => j < i || !calm(j) || near(x))) { end = i; break; }
    if (!raw.slice(0, end + 1).some(r => r.m.captured || r.m.promotion)) end = Math.min(2, raw.length - 1);
  }
  const taken = { w: [], b: [] };                       // taken[c] = what side c has collected
  const steps = raw.slice(0, end + 1).map((r, i) => {
    const { m } = r, c = m.color, foe = other(c), prev = raw[i - 1]?.m;
    if (m.captured) taken[c] = [...taken[c], m.captured];
    let gain = m.captured ? COINS[m.captured] : 0;
    const me = `${v.whose(c)} ${NAME[m.piece]}`;
    let t;
    const castle = /[kq]/.test(m.flags) && m.piece === 'k' && Math.abs(m.from.charCodeAt(0) - m.to.charCodeAt(0)) === 2;
    if (castle) t = `${cap(v.does(c, 'castle', 'castles'))}. The king hides behind his pawns.`;
    else if (m.captured) {
      const back = prev?.captured && prev.to === m.to;
      t = `${cap(me)} takes ${back ? 'back' : `${v.whose(foe)} ${NAME[m.captured]}`}${back ? `, and gets ${v.whose(foe)} ${NAME[m.captured]}` : ''}.`;
      const nx = raw[i + 1]?.m.captured;
      if (r.free && !(nx && COINS[nx] >= COINS[m.captured]) && !back && !r.mate && !r.check && COINS[m.captured] >= 3) t += ` Nobody can take back, so it's free!`;
    } else if (r.attackedBefore && r.safeNow && m.piece !== 'p' && m.piece !== 'k') t = `${cap(me)} runs to a safe square.`;
    else t = `${cap(me)} moves to ${m.to}.`;
    if (m.promotion) { t += ` It turns into a ${NAME[m.promotion]}!`; gain += COINS[m.promotion] - 1; }
    let marks = [], motif = '', lines = [];
    if (r.mate) { t += ` Checkmate! ${cap(v.whose(foe))} king has nowhere to go.`; motif = 'mate'; marks = [kingSq(r.after, foe)]; }
    else if (r.draw) { t += ` The game stops here. It's a draw.`; }
    else {
      const tg = r.targets;
      if (tg.length > 1 && r.safeNow) {
        motif = 'fork'; marks = tg.map(p => p.square);
        t += ` Fork! It attacks ${listOf(tg.slice(0, 3).map(p => 'the ' + NAME[p.type]))} at the same time.`;
      } else if (r.open) { const { from: f, to: o } = r.open; motif = 'discover'; lines = [[f.square, o.square]]; marks = [];
        t += ` Surprise attack! The ${NAME[m.piece]} moved out of the way, and now the ${NAME[f.type]} behind it ${o.type === 'k' ? 'gives check' : `attacks ${v.whose(foe)} ${NAME[o.type]}`}.`;
      } else if (r.pair) { const { kind, a, b } = r.pair; motif = kind; lines = [[m.to, b.square]]; marks = [];
        t += kind === 'pin' ? ` Pin! ${cap(v.whose(foe))} ${NAME[a.type]} on ${a.square} is stuck, because the ${NAME[b.type]} is behind it.`
          : ` Skewer! ${r.check ? 'Check! ' : ''}When the ${NAME[a.type]} moves away, the ${NAME[m.piece]} can take the ${NAME[b.type]} behind it.`;
      } else if (r.check) { t += ` Check!`; motif = 'check'; marks = [kingSq(r.after, foe)]; }
      else if (tg.length && r.safeNow) { t += ` Now it attacks ${v.whose(foe)} ${NAME[tg[0].type]}.`; marks = [tg[0].square]; motif = 'attack'; }
      else if (!m.captured && !castle) { const j = jobs(new Chess(r.after), m.to, v)[0]; if (j) t += ` There ${j.text}.`; }
    }
    return { from: m.from, to: m.to, color: c, piece: m.piece, captured: m.captured, promotion: m.promotion, san: m.san, before: r.before, fen: r.after,
      text: t, marks, lines, motif, pair: r.pair || null, castle, free: r.free, mate: r.mate, gain, taken: { w: [...taken.w], b: [...taken.b] } };
  });
  const mover = new Chess(fen).turn(), foe = other(mover);
  const promo = c => steps.filter(s => s.color === c && s.promotion).reduce((t, s) => t + COINS[s.promotion] - 1, 0);
  const got = [...taken[mover]], lost = [...taken[foe]];
  for (const p of [...got]) {                           // cancel fair swaps, so only the difference is left
    const j = lost.findIndex(q => COINS[q] === COINS[p]);
    if (j >= 0) { lost.splice(j, 1); got.splice(got.indexOf(p), 1); }
  }
  const net = sum(taken[mover]) - sum(taken[foe]) + promo(mover) - promo(foe), lastStep = steps[steps.length - 1], ahead = net > 0 ? mover : foe;
  // Why the line ends here, for the child to read at its last step
  const end_ = !lastStep || lastStep.mate ? '' : raw[steps.length - 1].draw ? '' :
    net ? `We stop here because the taking has settled down. ${cap(v.does(ahead, 'are', 'is'))} ${plural(Math.abs(net), 'coin')} ahead in this line.`
    : steps.some(s => s.captured) ? 'We stop here because the swaps are done and the coins are even.'
    : 'We stop here because nothing big gets taken soon. These moves just show the idea.';
  return { steps, got, lost, net, end: end_,
    mateBy: steps[steps.length - 1]?.mate ? steps[steps.length - 1].color : null, promoted: promo(mover) > 0, foePromoted: promo(foe) > 0 };
}
function kingSq(fen, c) { return new Chess(fen).findPiece({ type: 'k', color: c })[0]; }

function grade(best, played, same, second, legalCount) {
  const loss = win(best) - win(played), cp = Math.min(best, 3000) - Math.max(Math.min(played, 3000), -3000);
  let g = loss >= 15 ? 'blunder' : loss >= 10 ? 'mistake' : loss >= 5 ? 'soso' : loss >= 1.5 ? 'good' : 'best';
  if (same) g = 'best';
  else {
    // A child who is far ahead (or behind) can still drop a rook. Percentages hide that, so look at the size of the loss too.
    if (cp >= 450 && !isMate(best) && !isMate(played) && 'soso good best'.includes(g)) g = 'mistake';
    else if (cp >= 250 && !isMate(best) && 'good best'.includes(g)) g = 'soso';
    if (isMate(played) && played < 0 && mateIn(played) <= 2 && !isMate(best) && 'soso good best'.includes(g)) g = 'mistake';
    if (isMate(best) && best > 0 && !isMate(played) && mateIn(best) <= 4 && 'good best'.includes(g)) g = 'soso';
  }
  if (g === 'best' && same && second != null && legalCount > 1 && win(best) - win(second) >= 15) g = 'super';
  return g;
}

/* raw = { fen, played, best:{score,pv}, second:{score,pv}|null, after:{score,pv}, threat:{score,pv}|null } */
const CALM = `It's a calm move. Nothing gets lost, and nothing big changes.`;
function explain(raw, you) {
  const start = new Chess(raw.fen), me = start.turn(), foe = other(me);
  you = you || me;
  const v = voice(you);
  const same = raw.best.pv[0] === raw.played;
  const g = grade(raw.best.score, raw.after.score, same, raw.second?.score, start.moves().length);
  let P = walk(raw.fen, raw.after.pv, you); const B = same ? P : walk(raw.fen, raw.best.pv, you);
  const first = P.steps[0], bf = B.steps[0], bad = ['blunder', 'mistake', 'soso'].includes(g);
  let T = null;
  if (raw.threat?.pv?.length) {
    const tf = flip(raw.fen);
    if (tf) { T = walk(tf, raw.threat.pv, you); if (!(T.mateBy === foe || T.net >= 2)) T = null; }
  }
  const pc = p => NAME[p], You = cap(v.who(me)), my = v.whose(me), foeN = v.who(foe), foes = v.whose(foe);
  const had = me === you ? 'you' : SIDE[me];
  const say = s => s.castle ? 'Castle' : `${cap(NAME[s.piece])} ${s.captured ? 'takes on' : 'to'} ${s.to}`;
  let why, tip;

  let tag = 'other', show = null;                              // tag = the kind of reason, for lessons and patterns. show = what to point at on the board
  const idea = (L, s, score, point) => {                       // what is good about a move
    if (s.mate) return `It's checkmate! ${cap(foes)} king is stuck, and ${v.does(me, 'win', 'wins')} the game.`;
    if (L.mateBy === me) return `It leads to checkmate. ${cap(foes)} king can't get away!`;
    if (L.promoted && L.net >= 3) return `It helps ${my} pawn turn into a queen.`;
    const parried = T && L.mateBy !== foe && L.net >= 0;
    if (L.net >= 1 && L.got.length && !(parried && T.mateBy)) {
      if (s.motif === 'fork') return `It's a fork! One ${pc(s.piece)} attacks two pieces, and ${foeN} can't save both. ${cap(v.does(me, 'get', 'gets'))} ${nameList(L.got)}${L.lost.length ? ' for just ' + nameList(L.lost) : ''}.`;
      if (s.motif === 'pin' || s.motif === 'skewer' || s.motif === 'discover') return `It's a ${s.motif === 'discover' ? 'surprise attack: one piece steps away, and the one behind it attacks' : s.motif}! ${cap(v.does(me, 'get', 'gets'))} ${nameList(L.got)}${L.lost.length ? ' for just ' + nameList(L.lost) : ''}.`;
      if (s.captured && s.free) return `The ${pc(s.captured)} was free! Nobody could take back.`;
      if (L.lost.length) return `${cap(v.does(me, 'get', 'gets'))} ${nameList(L.got)} and ${me === you ? 'give' : 'gives'} only ${nameList(L.lost)}. That's a good swap.`;
      return `It wins ${nameList(L.got)}.`;
    }
    if (parried) return T.mateBy === foe ? `${cap(foeN)} wanted to checkmate ${v.whose(me)} king. This move stops it!`
      : `${cap(foeN)} wanted to win ${nameList(T.got)}. This move stops it!`;
    if (s.castle) return `Castling tucks ${my} king away safely and wakes up the rook.`;
    if (s.motif === 'fork') return `It attacks two things at the same time.`;
    if (s.motif === 'pin' && L.net >= 0) return `It's a pin! ${cap(foes)} ${pc(s.pair.a.type)} is stuck, because the ${pc(s.pair.b.type)} is behind it.`;
    if (s.motif === 'skewer' && L.net >= 0) return `It's a skewer! The ${pc(s.pair.a.type)} has to move, and the ${pc(s.pair.b.type)} behind it is in trouble.`;
    if (s.motif === 'discover' && L.net >= 0) return `It's a surprise attack! One piece steps away, and the piece behind it attacks.`;
    if (L.net <= -1) return score >= -100 && L.lost.length ? `${cap(v.does(me, 'give', 'gives'))} up ${nameList(L.lost)}, but ${my} pieces get good squares for it.`
      : `It's a hard spot, and this move keeps the trouble small.`;
    const home = me === 'w' ? '1' : '8';
    if ('nb'.includes(s.piece) && s.from[1] === home && start.moveNumber() < 16) return `It wakes up a sleepy ${pc(s.piece)} and brings it into the game.`;
    if (s.piece === 'p' && !s.captured && /^[cdef][45]$/.test(s.to) && start.moveNumber() < 12) return `It grabs space in the middle, where pieces are strongest.`;
    if (s.captured) return `It's a fair swap. Both sides get the same number of coins.`;
    if (s.motif === 'attack') return `It attacks ${foes} ${pc(new Chess(s.fen).get(s.marks[0]).type)}, so ${v.does(foe, 'have', 'has')} to be careful.`;
    if (s.motif === 'check') return `It gives check, so ${foeN} must look after the king.`;
    const q = quietGood(s, you); if (q) { if (point) show = q; return q.text; }
    return CALM;
  };

  if (bad) {
    const reply = P.steps[1];
    if (P.mateBy === foe || (isMate(raw.after.score) && raw.after.score < 0)) {
      const n = mateIn(raw.after.score);
      why = n <= 1 ? `Now ${foeN} can checkmate ${my} king in one move!` : `Now ${foeN} can chase ${my} king and checkmate it in ${n} moves.`;
      tip = `Is my king safe? Look for checks first.`; tag = 'mated';
    } else if (isMate(raw.best.score) && raw.best.score > 0) {
      const n = mateIn(raw.best.score);
      why = `${You} could have won the game! There was a checkmate in ${plural(n, 'move')}.`; tag = 'missmate';
      tip = `Can I give check? Can the king get away?`;
    } else if (P.net <= -1 && P.net < B.net) {
      const vic = P.steps.filter(s => s.color === foe && s.captured).sort((a, b) => COINS[b.captured] - COINS[a.captured])[0];
      const vi = P.steps.indexOf(vic);
      const swap = P.got.length ? `${cap(v.does(me, 'give', 'gives'))} ${nameList(P.lost)} (${plural(sum(P.lost), 'coin')}) and ${me === you ? 'get' : 'gets'} only ${nameList(P.got)} (${plural(sum(P.got), 'coin')}).`
        : P.lost.length ? `${cap(v.does(me, 'lose', 'loses'))} ${nameList(P.lost)}.` : `${cap(foeN)} comes out ahead.`;
      let cause = '';
      const after = new Chess(first.fen);
      if (!vic) { cause = `${cap(foes)} pawn gets to the end and turns into a queen.`; tip = `Can I stop that pawn?`; tag = 'runner'; }
      else if (vi === 1 && vic.to === first.to) {
        cause = `${cap(my)} ${pc(first.piece)} landed where ${foes} ${pc(vic.piece)} can take it.`;
        tip = `If I put my piece here, who can take it?`; tag = 'hang';
      } else if (reply?.motif === 'fork') {
        cause = `Now ${foes} ${pc(reply.piece)} can attack two pieces at the same time. That's a fork!`;
        tip = `What will the other side do next? Watch out for forks.`; tag = 'fork';
      } else if (reply && ['pin', 'skewer', 'discover'].includes(reply.motif)) {
        cause = reply.motif === 'discover' ? `Now ${foes} ${pc(reply.piece)} can step away, and the piece behind it attacks. That's a surprise attack!` : reply.motif === 'pin' ? `Now ${foes} ${pc(reply.piece)} can pin ${my} ${pc(reply.pair.a.type)}. It is stuck in front of the ${pc(reply.pair.b.type)}.` : `Now ${foes} ${pc(reply.piece)} can attack ${my} ${pc(reply.pair.a.type)}, and the ${pc(reply.pair.b.type)} behind it is in trouble too. That's a skewer!`;
        tip = `Are two of my pieces standing in a line?`; tag = reply.motif;
      } else if (vi === 1 && start.attackers(vic.to, me).includes(first.from) && !after.attackers(vic.to, me).includes(first.to)) {
        cause = `${cap(my)} ${pc(first.piece)} was guarding ${vic.captured === first.piece ? my + ' other' : 'the'} ${pc(vic.captured)}. Then it walked away!`;
        tip = `Is this piece guarding a friend?`; tag = 'unguard';
      } else if (vi === 1 && start.attackers(vic.to, foe).length) {
        cause = `${cap(foeN)} was already attacking ${my} ${pc(vic.captured)}, and this move didn't help it.`;
        tip = `Is one of my pieces in danger right now?`; tag = 'notice';
      } else if (vi === 1 && 'brq'.includes(vic.piece)) {
        cause = `This move opened the road for ${foes} ${pc(vic.piece)}.`;
        tip = `If I move this, does it open a road to my pieces?`; tag = 'road';
      } else {
        cause = vi > 1 && reply ? reply.motif === 'attack' ? `${cap(foes)} ${pc(reply.piece)} can go to ${reply.to} and attack ${my} ${pc(new Chess(reply.fen).get(reply.marks[0]).type)}. Soon after that, ${my} ${pc(vic.captured)} gets taken.` : `First comes ${foes} ${say(reply).toLowerCase()}. Soon after that, ${my} ${pc(vic.captured)} gets taken.` : `${cap(foes)} ${pc(vic.piece)} takes ${my} ${pc(vic.captured)}.`;
        tip = `What can the other side take after I move?`; tag = 'hang2';
      }
      why = `${cause} ${vic ? swap : ''}`.trim();
    } else if (B.net >= 1 && B.net > P.net) {
      const M = { fork: 'a fork', pin: 'a pin', skewer: 'a skewer', discover: 'a surprise attack' }[bf.motif];
      why = M ? `${You} missed ${M}! It could win ${nameList(B.got) || 'coins'}.`
        : bf.captured && bf.free ? `${You} missed a free ${pc(bf.captured)}! Nobody was guarding it.`
        : B.got.length ? `${You} missed a chance to win ${nameList(B.got)}.` : `${You} missed a chance to get a new queen.`;
      tag = ['fork', 'pin', 'skewer', 'discover'].includes(bf.motif) ? 'miss' + bf.motif : bf.captured && bf.free ? 'missfree' : 'misswin';
      tip = bf.motif === 'fork' ? `Can one piece attack two at the same time?` : ['pin', 'skewer', 'discover'].includes(bf.motif) ? `Are two of their pieces standing in a line?` : `Is there anything I can take for free?`;
    } else {
      // Nothing big is taken. Look for a plain reason, else say what the better move does, else say that there is no simple reason.
      const D = later(raw.fen, raw.after.pv), D2 = later(raw.fen, raw.best.pv), slow = D.net <= -2 && D2.net - D.net >= 2 && D.end >= P.steps.length - 1 && D.end <= 11;
      // Weak pawns alone never explain a very big drop while many pieces are still on the board
      const drop = win(raw.best.score) - win(raw.after.score), heavy = (raw.fen.split(' ')[0].match(/[nbrq]/gi) || []).length > 4;
      const Q = slow ? null : quietBad(raw, P, B, you).find(q => q.tag !== 'pawns' || drop < 15 || !heavy), opens = P.net <= -1 ? `${cap(v.does(me, 'lose', 'loses'))} ${nameList(P.lost) || 'a little'} here, and the better move does too. But there is more. ` : P.net >= 1 ? `It wins ${nameList(P.got) || 'something'}, but there is a problem. ` : `Nothing gets taken right away, but there is a problem. `;
      const plus = Q || slow ? '' : idea(B, bf, raw.best.score), said = plus && plus !== CALM && !/hard spot|fair swap|give up|gives up/.test(plus) && !(g === 'blunder' && !T) && drop < 20;
      const naps = !Q && !slow && start.moveNumber() <= 14 && (bf.castle || 'nb'.includes(bf.piece) && asleep(start, me).includes(bf.from)) ? asleep(new Chess(first.fen), me) : [];
      if (slow) { P = walk(raw.fen, raw.after.pv, you, false, D.end); why = `It takes a few moves to see. ${cap(foeN)} ${foe === you ? 'end' : 'ends'} up ${plural(-P.net, 'coin')} ahead${P.foePromoted ? `, because ${foe === you ? 'your' : 'a'} pawn turns into a queen` : P.lost.length ? `, because ${v.does(me, 'lose', 'loses')} ${nameList(P.lost)}${P.got.length ? ` for ${nameList(P.got)}` : ''}` : ''}. Press Next to watch how.`; tag = 'later'; }
      else if (Q) { why = opens + Q.text; tag = Q.tag; show = Q; }
      else if (said) { why = `${P.net >= 1 ? `It wins ${nameList(P.got) || 'something'}, but another move was stronger` : 'Nothing goes wrong right away, but another move did more'}: ${say(bf).toLowerCase()}. ${plus.replace('This move', 'That move')}${naps.length > 1 ? ` ${cap(my)} other sleepy pieces need to come out too.` : ''}`; tag = naps.length || bf.castle ? 'sleep' : 'missidea'; if (naps.length > 1) show = { marks: naps, lines: [] }; }
      else { why = `I can't find one simple reason for this one. ${P.net <= -1 ? 'Both moves lose something' : 'Nothing gets lost right away'}, but the computer looked far ahead and likes ${foes} side more now. Look at the better move to compare.`; tag = 'unclear'; }
      tip = { stuck: `Does this piece still have somewhere to go?`, king: `Is my king still safe behind its pawns?`, sleep: `Which of my pieces is still sleeping?`, pawns: `Can my pawns still guard each other?`, runner: `Can a pawn run to the end?`, kingout: `Can my king help now?`, later: `What happens after the next few moves?` }[tag] || `Are all my pieces awake? Is my king safe?`;
    }
  } else {
    why = idea(P, first, raw.after.score, true);
    tag = first.mate || P.mateBy === me ? 'mate' : T && P.mateBy !== foe && P.net >= 0 && /^\S+ wanted/.test(why) ? 'stop' : first.captured && first.free && P.net >= 1 ? 'free' : ['fork', 'pin', 'skewer', 'discover'].includes(first.motif) && P.net >= 0 ? first.motif : first.castle ? 'castle' : /sleepy/.test(why) ? 'wake' : show?.tag || (P.net >= 1 ? 'win' : 'fine');
    tip = first.mate ? `Can I give check? Can the king get away?` : first.motif === 'fork' ? `Can one piece attack two at the same time?` : first.castle ? `Is my king safe?` : first.captured ? `Is there anything I can take for free?` : T ? `What does the other side want to do?` : `Which of my pieces is still sleeping?`;
  }

  const result = L => {
    if (L.mateBy) return { tone: L.mateBy === me ? 'up' : 'down', text: L.mateBy === me ? (me === you ? 'You win' : SIDE[me] + ' wins') : (foe === you ? 'You win' : SIDE[foe] + ' wins') };
    if (!L.net) return { tone: 'even', text: 'Coins stay even' };
    const c = me, up = L.net > 0;
    return { tone: up ? 'up' : 'down', text: `${cap(v.does(c, up ? 'win' : 'lose', up ? 'wins' : 'loses'))} ${plural(Math.abs(L.net), 'coin')}` };
  };
  const act = s => s.castle ? v.does(me, 'castle', 'castles') : `${v.does(me, 'play', 'plays')} ${say(s).toLowerCase()}`;
  const extra = s => s.text.replace(/^.*?[.!](?= |$)/, '');       // the step's text without "your knight moves to e7"
  // Each movie opens with its first move already on the board, so the intro stands in for that step's text.
  const movies = [{ id: 'played', kind: bad ? 'bad' : 'good', head: me === you ? 'Your move' : `${SIDE[me]}'s move`, move: say(first), line: P, from: raw.fen, res: result(P), intro: `${cap(act(first))}.${extra(first)}${P.steps.length > 1 ? ' What happens next?' : ''}` }];
  if (!same && (bad || g === 'good')) movies.push({ id: 'best', kind: 'good', head: bad ? 'Better move' : 'Even better', move: say(bf), line: B, from: raw.fen, res: result(B),
    intro: `Here is the better idea: ${say(bf).toLowerCase()}. ${idea(B, bf, raw.best.score)}` });
  else if (raw.second?.pv?.length && raw.second.pv[0] !== raw.played && win(raw.best.score) - win(raw.second.score) >= 5) {
    const S = walk(raw.fen, raw.second.pv, you);
    movies.push({ id: 'other', kind: 'bad', head: 'A different move', move: say(S.steps[0]), line: S, from: raw.fen, res: result(S), intro: `What if ${act(S.steps[0])} instead? It's not as good.` });
  }
  if (T) movies.push({ id: 'threat', kind: 'plan', head: foe === you ? 'Your plan' : `${SIDE[foe]}'s plan`, move: say(T.steps[0]), line: T, from: flip(raw.fen),
    res: T.mateBy ? { tone: 'down', text: 'Checkmate!' } : { tone: 'down', text: `Wins ${plural(T.net, 'coin')}` },
    intro: `Before the move, ${v.does(foe, 'were', 'was')} planning this. Let's pretend it's ${foes} turn. ${T.steps[0].text}` });
  const title = { super: 'Super move!', best: 'Best move!', good: 'Good move!', soso: 'Hmm, not the best', mistake: 'Oops, a mistake', blunder: 'Uh-oh, a blunder' }[g];
  return { grade: g, bad, title, why, tip, tag, show, movies, me, you, bestIdea: bad ? idea(B, bf, raw.best.score) : '', winBefore: win(raw.best.score), winAfter: win(raw.after.score) };
}

/* Same position, other side to move. Null when that would be illegal. */
function flip(fen) {
  const f = fen.split(' ');
  if (new Chess(fen).isCheck()) return null;
  f[1] = other(f[1]); f[3] = '-';
  try { const c = new Chess(f.join(' ')); return c.isGameOver() ? null : c.fen(); } catch { return null; }
}

/* go(fen, opts) -> [{score, pv}] sorted best first */
async function look(go, fen, opts) {
  const c = new Chess(fen);
  if (c.isCheckmate()) return [{ score: -100000, pv: [] }];
  if (c.isGameOver()) return [{ score: 0, pv: [] }];
  return go(fen, opts);
}
const QUICK = { depth: 14, ms: 1500 }, DEEP = { depth: 24, ms: 4000 };

/* Is the quick look enough? Only when more thinking could hardly change the grade:
   a forced checkmate, a move that is far ahead of the rest, or a move that is far behind the best.
   "steady" means the engine's favourite and its score stopped changing over the last few depths. */
function clear(r, chosen) {
  if (isMate(r.after.score) && (r.after.score < 0 || isMate(r.best.score))) return true;
  if (new Chess(r.fen).moves().length === 1) return true;
  if (!r.steady) return false;
  if (r.best.pv[0] !== r.played) return win(r.best.score) - win(r.after.score) >= 20;
  const gap = r.second ? win(r.best.score) - win(r.second.score) : 100;
  // The child played the engine's steady favourite: it is a good move whichever way the close ones are ranked.
  // When the engine is choosing for itself, it needs a real winner.
  return (chosen || gap >= 8) && Math.abs(gap - 15) > 2;            // 15 is the line for "super move", so near it look again
}

/* Grade one move. played = null lets the engine choose. Looks quickly first, then longer if it's close.
   o.get(fen, deep, lines) can supply cached searches, o.onDeep is told when the longer look starts. */
async function analyse(go, fen, played, o = {}) {
  const get = o.get || ((f, deep, n) => look(go, f, { ...(deep ? DEEP : QUICK), multipv: n }));
  const pass = async deep => {
    const top = await get(fen, deep, 2), mine = played || top[0].pv[0];
    const c = new Chess(fen); c.move(mv(mine));
    const next = (await get(c.fen(), deep, 1))[0];
    let after = { depth: (next.depth || 0) + 1, score: -next.score, pv: [mine, ...next.pv] }, best = top[0];
    if (best.pv[0] === mine) { after = { depth: best.depth, score: best.score, pv: best.pv.length >= after.pv.length ? best.pv : after.pv }; best = after; }
    else if (after.score > best.score) best = { ...best, score: after.score };  // a deeper look liked the played move just as much
    return { fen, played: mine, best, second: top[1] || null, after, steady: !!top[0].steady, deep };
  };
  let r = await pass(false);
  if (!clear(r, !!played)) { o.onDeep?.(); r = await pass(true); }
  const tf = flip(fen);
  r.threat = tf ? (await go(tf, { depth: 14, multipv: 1, ms: o.get ? 400 : 1000 }))[0] : null;
  return r;
}
const api = { quietBad, quietGood, whyThere, analyse, explain, look, walk, flip, grade, win, isMate, mateIn, COINS, NAME, mv };
root.Coach = api; if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
