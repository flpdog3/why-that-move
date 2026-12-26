/* A reason for every move of an opening, read off the board. Used wherever a lesson has no hand-written reason.
   Each sentence below is checked on the position first, so it is only said when it is true. */
(() => {
const COINS = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 }, NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }, MID = ['d4', 'e4', 'd5', 'e5'];
const other = c => c === 'w' ? 'b' : 'w', cap = s => s[0].toUpperCase() + s.slice(1), list = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0];
const sq = (f, r) => f >= 0 && f < 8 && r > 0 && r < 9 ? 'abcdefgh'[f] + r : null, F = q => q.charCodeAt(0) - 97, R = q => +q[1];
const men = (c, side) => c.board().flat().filter(x => x && x.color === side);
// how many squares a bishop, rook or queen can reach
function reach(c, q, type) { let n = 0; const d = [...(type !== 'r' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : []), ...(type !== 'b' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [])]; for (const [x, y] of d) for (let i = 1; ; i++) { const t = sq(F(q) + x * i, R(q) + y * i); if (!t || c.get(t)) break; n++; } return n; }
const worth = (c, side) => men(c, side).reduce((n, x) => n + (x.type === 'k' ? 0 : COINS[x.type]), 0);
const clear = (c, me) => { const r = me === 'w' ? 1 : 8; return ['fg', 'bcd'].map(s => [...s].every(f => !c.get(f + r))); };
const canTake = (fen, side, q) => { const p = fen.split(' '); p[1] = side; p[3] = '-'; try { return new ChessLib.Chess(p.join(' ')).moves({ verbose: true }).filter(m => m.to === q); } catch { return []; } };
/* steps = C.walk(...).steps, k = which move, you = the child's colour */
function reason(steps, k, you) {
  const s = steps[k], me = s.color, foe = other(me), mine = me === you, my = mine ? 'your' : me === 'w' ? "White's" : "Black's", foes = mine ? (foe === 'w' ? "White's" : "Black's") : 'your', Foe = mine ? (foe === 'w' ? 'White' : 'Black') : 'you';
  const pc = NAME[s.piece], a = new ChessLib.Chess(s.before), z = new ChessLib.Chess(s.fen), up = me === 'w' ? 1 : -1, home = me === 'w' ? 1 : 8, next = steps[k + 2], reply = steps[k + 1], prev = steps[k - 1];
  if (s.castle) return `${mine ? 'You castle' : `${me === 'w' ? 'White' : 'Black'} castles`}! The king is safe behind the pawns, and the rook wakes up.`;
  if (s.motif === 'check') return `${s.text} The king has to deal with that first.`;
  if (['mate', 'fork', 'pin', 'skewer', 'discover'].includes(s.motif)) return s.text;
  const facts = [], say = (w, t) => facts.push([w, t]), hit = c => { const m = {}; for (const x of men(c, foe)) if (x.type !== 'k') m[x.square] = c.attackers(x.square, me); return m; };
  const from0 = 'nb'.includes(s.piece) && s.from[1] == home, takers = canTake(s.fen, foe, s.to), guards = z.attackers(s.to, me).length, back = prev?.captured && prev.to === s.to;
  // what it attacks now
  const ZA = hit(z); const hits = men(z, foe).filter(x => x.type !== 'k' && ZA[x.square].includes(s.to));
  for (const x of hits.sort((p, q) => COINS[q.type] - COINS[p.type])) { const n = NAME[x.type], g = z.attackers(x.square, foe).length;
    if (COINS[x.type] > COINS[s.piece]) say(95, s.piece === 'p' ? `The little pawn chases ${foes} ${n}. A pawn is worth 1 coin and a ${n} is worth ${COINS[x.type]}, so the ${n} has to watch out.` : `It attacks ${foes} ${n}.`);
    else if (!g) say(88, `It attacks ${foes} ${n} on ${x.square}, and nobody is guarding that ${n}.`);
    else if (x.type === 'p' && s.piece === 'p') { if (MID.includes(x.square)) say(80, `It bumps into ${foes} pawn in the middle.`); else say(50, `It bumps into ${foes} pawn on ${x.square}.`); }
    else if (ZA[x.square].length > g) say(84, `Now ${mine ? 'you attack' : `${me === 'w' ? 'White' : 'Black'} attacks`} the ${n} on ${x.square} more times than it is guarded.`);
    else say(x.type === 'p' && MID.includes(x.square) ? 58 : 44, `It attacks ${foes} ${n} on ${x.square}.`); }
  // what it guards that needed guarding
  for (const x of men(z, me)) { if (x.square === s.to || x.type === 'k' || !z.attackers(x.square, me).includes(s.to)) continue; const at = z.attackers(x.square, foe), had = a.attackers(x.square, me).length;
    if (at.length && a.get(x.square) && (!had || at.length > had)) say(82, `It guards ${my} ${NAME[x.type]} on ${x.square}, which ${mine ? `${Foe} is` : 'you are'} attacking.`);
    else if (x.type === 'p' && MID.includes(x.square) && a.get(x.square)) say(s.piece === 'p' ? 66 : 46, `It backs up ${my} pawn on ${x.square}.`); }
  // running away
  const chasers = a.attackers(s.from, foe).map(q => a.get(q)); if (s.piece !== 'p' && !s.captured && chasers.length && (chasers.some(x => COINS[x.type] < COINS[s.piece]) || !a.attackers(s.from, me).length) && !takers.length) say(90, `${foes === 'your' ? 'You were' : `${Foe} was`} attacking it, so it goes to a safe square.`);
  // an offer
  if (s.piece === 'p' && !s.captured && takers.length && !guards) say(78, `${cap(Foe)} can take this pawn. Giving a pawn on purpose is called a gambit: the idea is to get pieces out faster.`);
  // getting ready for the next move
  if (next) { const d = next.piece === 'p' && MID.includes(next.to) && !next.captured && z.attackers(next.to, me).includes(s.to) && !a.attackers(next.to, me).includes(s.from);
    if (d && s.piece === 'p') say(76, `It gets ready to help another pawn come to ${next.to}.`);
    if (next.piece === 'b' && s.piece === 'p' && next.to === s.from) say(77, `It makes a little window, so the bishop can sit on ${next.to} and look across the board.`); }
  const c0 = clear(a, me), c1 = clear(z, me), rights = s.before.split(' ')[2]; const kq = me === 'w' ? 'KQ' : 'kq'; if (c1[0] && !c0[0] && rights.includes(kq[0])) say(72, `Now nothing stands between the king and the rook, so ${mine ? 'you' : me === 'w' ? 'White' : 'Black'} can castle soon.`); else if (c1[1] && !c0[1] && rights.includes(kq[1])) say(56, `Now nothing stands between the king and the other rook, so the king could castle on that side.`);
  if (s.piece === 'p') {
    const doors = men(z, me).filter(x => 'bq'.includes(x.type) && a.get(x.square)?.type === x.type && !reach(a, x.square, x.type) && reach(z, x.square, x.type)).map(x => x.type === 'b' ? 'bishop' : 'queen');
    if (MID.includes(s.to) && !s.captured) say(74, `It stands in the middle, where the pawns help all the other pieces.`);
    if (doors.length) say(64, `It opens the door for ${my} ${list([...new Set(doors)])}.`);
    const eyes = [-1, 1].map(d => sq(F(s.to) + d, R(s.to) + up)).filter(q => q && MID.includes(q) && !z.get(q)); if (!MID.includes(s.to) && eyes.length) say('cf'.includes(s.to[0]) && Math.abs(R(s.to) - R(s.from)) === 2 ? 68 : 45, `It keeps an eye on ${list(eyes)}, in the middle of the board.`);
    if (!doors.length && 'ah'.includes(s.to[0])) say(24, `It takes some room at the edge of the board.`); if ('bg'.includes(s.to[0]) && Math.abs(R(s.to) - R(s.from)) === 2) say(26, `It takes a lot of room on that side.`);
    if (s.from[0] === 'f' && s.from[1] == (me === 'w' ? 2 : 7) && z.get('e' + home)?.type === 'k') say(38, `Be careful, though: this pawn was helping to keep the king safe.`);
  } else if (s.piece === 'n') {
    const eyes = MID.filter(q => z.attackers(q, me).includes(s.to) && !z.get(q)); if (eyes.length) say(60, `From there it watches ${list(eyes)}, in the middle of the board.`); else if ('ah'.includes(s.to[0])) say(40, `At the edge a knight can reach fewer squares, so it often moves again later.`);
    if (MID.includes(s.to)) say(62, `A knight in the middle can jump to lots of squares.`);
  } else if (s.piece === 'b') {
    if (['b2', 'g2', 'b7', 'g7'].includes(s.to)) say(65, `Here it looks right across the middle of the board, from one corner to the other.`); const n = reach(z, s.to, 'b'); if (n >= 7) say(42, `It has a long road here and can reach ${n} squares.`); if (R(s.to) === home + up && !facts.length) say(30, `It is a quiet, safe square.`);
    const f7 = sq(5, me === 'w' ? 7 : 2), seen = z.attackers(f7, me).includes(s.to); if (seen && z.get(f7)?.type === 'p' && z.get('e' + (9 - home))?.type === 'k') say(75, `It points at ${f7}, the weak spot right next to ${foes} king.`);
  } else if (s.piece === 'q') { if (k < 9 && !s.captured && takers.length === 0) say(35, `Be careful when the queen comes out early: smaller pieces can chase her.`); const n = reach(z, s.to, 'q'); if (n - reach(a, s.from, 'q') >= 4) say(34, `She has much more room here.`);
  } else if (s.piece === 'r') { const col = me_ => men(z, me_).some(x => x.type === 'p' && x.square[0] === s.to[0]); if (!col(me) && !col(foe)) say(70, `There are no pawns on this column, so the rook has an open road.`); else if (!col(me)) say(55, `None of ${my} pawns are in the way here.`); else say(33, `It stands behind ${my} pawn to help it.`);
  } else if (s.piece === 'k' && /[kq]/i.test(rights) && [...kq].some(x => rights.includes(x))) say(86, `Now the king has moved, so it can't castle any more.`);
  // the first words: what moved
  let head; const Me = cap(my);
  if (s.captured) { const v = NAME[s.captured]; head = back ? `${Me} ${pc} takes back${worth(z, 'w') === worth(z, 'b') ? ', so the coins are even again' : ''}.` : `${Me} ${pc} takes ${foes} ${v}${s.san.includes('x') && a.get(s.to) == null ? ' in passing. That special pawn move is called en passant' : ''}.`;
    if (!back && !takers.length) say(92, `Nobody can take back.`); else if (!back && reply?.captured && reply.to === s.to) say(70, COINS[s.captured] === COINS[s.piece] ? `It will be a swap: one ${pc} for one ${v}.`.replace(/one (\w+) for one \1/, 'one $1 for another') : COINS[s.captured] < COINS[s.piece] ? `${cap(Foe)} can take back, so this gives up a ${pc} for a ${v}.` : `That ${v} is worth more than the ${pc}.`); }
  else head = from0 ? `${Me} ${pc} ${s.piece === 'n' ? 'jumps' : 'comes'} out to ${s.to}.` : `${Me} ${pc} ${s.piece === 'n' ? 'jumps' : s.piece === 'p' && Math.abs(R(s.to) - R(s.from)) === 2 ? 'takes a big step' : 'moves'} to ${s.to}.`;
  if (!facts.length) { const j = C.quietGood(s, you); if (j) say(20, j.text); }
  if (!facts.length) say(1, from0 ? 'One more piece is out and ready to help.' : s.piece === 'p' ? 'A small step that keeps everything together.' : 'It looks for a better square.');
  facts.sort((x, y) => y[0] - x[0]); const top = facts.slice(0, facts[0][0] >= 90 || facts[0][1].length > 90 ? 1 : 2).map(f => f[1]);
  return [head, ...top].join(' ');
}
globalThis.Reasons = { reason };
})();
