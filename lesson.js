/* What a game teaches: one thing done well, one thing to work on, and practice that fits. Each explanation from coach.js carries a tag for its kind of reason. */
// bad tags: [what to work on (for the child), the same slip as a line on the Progress page, practice: a puzzle theme or a page, its button]
const SLIPS = {
  hang: ['Before you move, ask: who can take my piece there?', 'Put a piece where it could be taken', '#safe', 'Practise: Is it safe?'],
  notice: ['Look for your own pieces that are in danger before you move.', 'Did not see a piece was already in danger', '#safe', 'Practise: Is it safe?'],
  unguard: ['Before a piece leaves, ask: is it guarding a friend?', 'Moved a guard away', '#safe', 'Practise: Is it safe?'],
  road: ['Before you move, ask: does this open a road to my pieces?', 'Opened a road to a piece', '#safe', 'Practise: Is it safe?'],
  hang2: ['Before you move, look at everything the other side can take next.', 'Did not see what could be taken next', '#safe', 'Practise: Is it safe?'],
  later: ['Try to look two or three moves ahead.', 'Lost pieces a few moves later', 'mateIn2', 'Practise thinking ahead'],
  fork: ['Watch out for forks: one piece attacking two of yours.', 'Walked into a fork', 'fork', 'Practise forks'],
  pin: ['Watch out for pins: a piece stuck in front of a bigger one.', 'Walked into a pin', 'pin', 'Practise pins'],
  skewer: ['Watch out for skewers: two of your pieces standing in a line.', 'Walked into a skewer', 'skewer', 'Practise skewers'],
  discover: ['Watch out for surprise attacks from the piece behind.', 'Walked into a surprise attack', 'discoveredAttack', 'Practise surprise attacks'],
  mated: ['Keep your king safe. Look for the other side\'s checks before you move.', 'Left the king open to checkmate', 'defensiveMove', 'Practise defending'],
  missmate: ['Look for checkmate! Try every check.', 'Missed a checkmate', 'mateIn1', 'Practise checkmates'],
  missfree: ['Look for pieces that nobody is guarding. You can take them for free.', 'Missed a free piece', 'hangingPiece', 'Practise taking free pieces'],
  missfork: ['Look for forks: one piece attacking two.', 'Missed a fork', 'fork', 'Practise forks'],
  misspin: ['Look for pins: their pieces standing in a line.', 'Missed a pin', 'pin', 'Practise pins'],
  missskewer: ['Look for skewers: a big piece with another one behind it.', 'Missed a skewer', 'skewer', 'Practise skewers'],
  missdiscover: ['Look for surprise attacks: move one piece, and the one behind it attacks.', 'Missed a surprise attack', 'discoveredAttack', 'Practise surprise attacks'],
  misswin: ['Before a quiet move, ask: is there something I can win?', 'Missed a chance to win something', 'hangingPiece', 'Practise winning pieces'],
  king: ['Keep the wall of pawns in front of your king, and castle early.', 'Made the king less safe', 'kingsideAttack', 'Practise attacks on the king'],
  sleep: ['Bring out your knights and bishops, then castle.', 'Left pieces asleep at home', '#openings', 'Practise openings'],
  stuck: ['Before you move, ask: can this piece still get away?', 'Let a piece get stuck', 'trappedPiece', 'Practise trapped pieces'],
  pawns: ['Keep your pawns side by side, so they can guard each other.', 'Left pawns that cannot guard each other', 'pawnEndgame', 'Practise pawn puzzles'],
  runner: ['Watch for pawns that can run to the end.', 'Let a pawn run to the end', 'advancedPawn', 'Practise running pawns'],
  kingout: ['When few pieces are left, bring your king out to help.', 'Left the king at home in the endgame', 'pawnEndgame', 'Practise pawn endings'],
  missidea: ['Ask: which of my pieces could do more?', 'A quiet move was better', 'quietMove', 'Practise quiet moves'],
  unclear: ['', 'No single simple reason'],
};
// good tags, best first: what to say about them. n = how many times
const times = n => n === 1 ? '' : n === 2 ? ' twice' : ` ${n} times`;
const WINS = {
  mate: () => 'You found the way to checkmate!', stop: n => `You saw the other side's plan and stopped it${times(n)}.`, fork: n => `You made a fork${times(n)}.`, skewer: n => `You made a skewer${times(n)}.`,
  discover: n => `You made a surprise attack${times(n)}.`, pin: n => `You made a pin${times(n)}.`, free: n => `You took a free piece${times(n)}.`, escape: n => `You saw a piece was in danger and moved it to safety${times(n)}.`,
  win: n => `You won something${times(n)}.`, castle: () => 'You castled and made your king safe.', guard: n => `You guarded a friend${times(n)}.`, wake: n => n > 1 ? `You woke up ${n} sleepy pieces.` : 'You woke up a sleepy piece.',
};
/* list = the moves of a game with their explanations */
function lessonOf(list, you) {
  const mine = list.map((z, i) => ({ ...z, i })).filter(z => z.color === you && z.x); if (mine.length < 3) return null;
  const fine = mine.filter(z => !z.x.bad), best = fine.filter(z => z.x.grade === 'super' && z.x.tag !== 'fine')[0]; let good = null;
  for (const t of Object.keys(WINS)) { const l = fine.filter(z => z.x.tag === t); if (l.length) { good = { text: WINS[t](l.length), at: (l.find(z => z === best) || l[0]).i }; break; } }
  good ||= { text: fine.length ? `${fine.length} of your ${mine.length} moves were good ones.` : 'You played a whole game and looked at every move. That is how players get better!', at: fine.length ? fine[0].i : -1 };
  const cost = {}; for (const z of mine) if (z.x.bad && z.x.tag !== 'unclear') { const c = cost[z.x.tag] ||= { tag: z.x.tag, n: 0, lost: 0, worst: z }; c.n++; const d = Math.max(5, z.x.winBefore - z.x.winAfter); c.lost += d; if (d > Math.max(5, c.worst.x.winBefore - c.worst.x.winAfter)) c.worst = z; }
  const top = Object.values(cost).filter(c => SLIPS[c.tag]).sort((a, b) => b.lost - a.lost)[0];
  return { good, work: top ? { tag: top.tag, text: SLIPS[top.tag][0], n: top.n, at: top.worst.i } : null, slips: mine.filter(z => z.x.bad).length };
}
const countTags = (list, you) => { const t = {}; for (const z of list) if (z.color === you && z.x?.bad) t[z.x.tag] = (t[z.x.tag] || 0) + 1; return t; };
function drawLesson(G) {
  const L = !G.failed && G.list.every(z => z.x) && lessonOf(G.list, G.you), box = $('lesson'); box.hidden = !L; if (!L) return;
  box.textContent = ''; const row = (head, text, buttons) => { const d = document.createElement('div'), h = document.createElement('h4'), p = document.createElement('p'), r = document.createElement('div'); h.textContent = head; p.textContent = text; r.className = 'row'; for (const [n, f] of buttons) { const b = document.createElement('button'); b.textContent = n; b.onclick = f; r.append(b); } d.append(h, p, r); box.append(d); };
  row('Well done', L.good.text, L.good.at >= 0 ? [['Show me', () => { openMove(L.good.at); toBoard(); }]] : []);
  if (L.work) row('Work on this', `${L.work.text}${L.work.n > 1 ? ` It happened ${L.work.n} times.` : ''}`, [['Show me', () => { openMove(L.work.at); toBoard(); }], [SLIPS[L.work.tag][3], () => practise(SLIPS[L.work.tag][2], G.id)]]);
  else row('Work on this', L.slips ? 'The slips in this game were tricky ones, with no simple reason. Look at them together with a grown-up.' : 'Nothing went wrong here! Next time, try a stronger computer.', []);
}

/* ---------- practice that fits ---------- */
/* n unsolved puzzles with one idea, near a rating, from all of the puzzles. Without internet they come from the stream */
async function similar(theme, rating, n) {
  const done = solvedSet(), near_ = l => l.filter(r => !done.has(r.id)).sort((a, b) => Math.abs(a.rating - rating) - Math.abs(b.rating - rating)).slice(0, 40), lv = Math.max(0, Math.min(book.levels - 1, Math.floor((rating - 400) / 200))), T = THEME(theme);
  const files = [lv, lv + 1, lv - 1, lv + 2, lv + 3].map(k => T.levels[k]?.[1]).find(Boolean); let l = [];
  if (files) try { l = near_((await Promise.race([chunk(pickOne(files)), new Promise((_, no) => setTimeout(() => no(Error('slow')), 6000))])).map(q => toRow(q, theme))); } catch {}
  if (l.length < n) l = near_(stream.filter(r => r.theme === theme));
  const out = []; while (out.length < n && l.length) out.push(l.splice(Math.floor(Math.random() * l.length), 1)[0]);
  await Promise.all([...new Set(out.filter(r => !r.pos).map(r => Math.floor(r.at / stream.per)))].map(piece));
  return out.sort((a, b) => a.rating - b.rating);
}
function practise(what, game) {
  if (what[0] === '#') { location.hash = what.slice(1); return; }
  const back_ = () => game === 'progress' || game === 'endings' ? (location.hash = game) : game && Games.get(game) ? openGame(game) : (location.hash = 'explain');
  S.ret = null; mode = 'puzzles'; atHome = false; if (location.hash !== '#puzzles') location.hash = 'puzzles';
  tabs(-1); load(async t => { wait('Finding puzzles for you.'); const rows = await similar(what, numOf('puz'), 5); if (t !== ticket) return; if (!rows.length) return wait('You have solved all of these!', [['Back', back_, 1]]);
    one({ name: 'Practice', rows, all: back_, allName: game && !MODES[game] ? 'Back to my game' : 'Back' }, 0); });
}

/* ---------- "What was the other side trying to do?" ---------- */
/* Three answers to pick from. One is the real idea, and each of the others is checked to be false on this board. Returns null when the idea is not clear enough to ask about */
function guessOf(raw, x) {
  if (store.get('noGuess', 0)) return null;
  const id = hash36(raw.fen + raw.played); if (store.get('guessed', []).includes(id)) return null;
  const mine = x.me === x.you, foe = x.you === 'w' ? 'b' : 'w', T = x.movies.find(m => m.id === 'threat')?.line, tag = x.tag, name = p => C.NAME[p.type], squares = c => c.board().flat().filter(Boolean);
  let yes = '', at, first, line;
  if (mine) {                                            // the child's own move went wrong, and the other side had a plan: what was it?
    if (!x.bad || !T) return null; at = new Chess(raw.fen); line = T.steps; first = line[0]; const hit = line.find((s, i) => i % 2 === 0 && at.get(s.to)?.color === x.you && line.slice(0, i).every(q => q.to !== s.to && q.from !== s.to));
    yes = T.mateBy === foe ? 'Checkmate your king' : hit ? `Take your ${name(at.get(hit.to))} on ${hit.to}` : line.some((s, i) => i % 2 === 0 && s.piece === 'p' && /[18]$/.test(s.to)) ? 'Turn a pawn into a queen' : '';
  } else {
    if (x.bad) return null; line = x.movies[0].line.steps; first = line[0]; at = new Chess(first.fen); if (at.isGameOver()) return null;
    yes = { fork: 'Attack two pieces at once', pin: 'Pin a piece, so it gets stuck', skewer: 'Attack two pieces in a line', discover: 'Make a surprise attack with the piece behind', escape: 'Move a piece out of danger', castle: 'Hide the king in a safe place', wake: 'Wake up a sleepy piece', runner: 'Run a pawn to the end', guard: 'Guard a friend' }[tag] || (tag === 'mate' ? 'Checkmate your king' : '');
  }
  if (!yes) return null;
  // wrong answers. Each one is only used when the board shows that it is not true
  const no = [], was = new Chess(raw.fen), hits = squares(at).filter(p => p.color === x.you && at.attackers(p.square, foe).length), quiet = squares(at).filter(p => p.color === x.you && p.type !== 'k' && !at.attackers(p.square, foe).length && !line.some(s => s.to === p.square)), seed = parseInt(id.slice(-5), 36);
  quiet.sort((a, b) => C.COINS[b.type] - C.COINS[a.type]); for (const p of quiet.slice(0, 2)) no.push(`Take your ${name(p)} on ${p.square}`);
  if (!line.some(s => s.motif === 'mate') && !(C.isMate(raw.best.score) || C.isMate(raw.after.score) || raw.threat && C.isMate(raw.threat.score))) no.push('Checkmate your king');
  if (!mine) {
    if (first.piece !== 'k' && !was.attackers(first.from, x.you).length) no.push('Move a piece out of danger');
    if (first.piece !== 'p' && !line.some(s => s.color === foe && s.piece === 'p')) no.push('Run a pawn to the end');
    if (hits.length < 2 && !['fork', 'skewer', 'discover', 'pin'].includes(tag)) no.push('Attack two pieces at once');
  } else if (!squares(at).some(p => p.color === foe && p.type === 'p' && (foe === 'w' ? +p.square[1] >= 5 : +p.square[1] <= 4)) && !line.some(s => s.piece === 'p')) no.push('Turn a pawn into a queen');
  const wrong = no.filter(t => t !== yes); if (wrong.length < 2) return null;
  const a = wrong.splice(seed % wrong.length, 1)[0], b = wrong[(seed >> 3) % wrong.length], all = [a, b]; all.splice(seed % 3, 0, yes);
  return { id, yes, all, foe, mine, step: mine ? 0 : 1 };
}
const hash36 = t => { let h = 5381, k = 52711; for (let i = 0; i < t.length; i++) { h = (h * 33 ^ t.charCodeAt(i)) >>> 0; k = (k * 31 + t.charCodeAt(i)) >>> 0; } return h.toString(36) + k.toString(36).padStart(5, '0'); };
const guessTitle = g => `What was ${g.foe === 'w' ? 'White' : 'Black'} trying to do?`;
const guessText = g => { const who = g.foe === 'w' ? 'White' : 'Black'; return g.mine ? `Look at the board before your move. ${who} had a plan. Can you guess it?` : `${S.x.movies[0].intro.split(/[.!] /)[0].replace(/[.!]$/, '')}. Can you guess why?`; };
function answerGuess(t) {
  const g = S.guess; if (!g) return; S.guess = null; store.set('guessed', [...store.get('guessed', []), g.id].slice(-400)); S.step = 1;
  if (t != null) { const ok = t === g.yes; scorePct('plan', ok ? 100 : 0); S.said = ok ? 'Yes, you got it! ' : `Good try! The plan was: ${g.yes[0].toLowerCase()}${g.yes.slice(1)}. `; }
  draw(); speak(`${S.said || ''}${S.x.title} ${S.x.why}`);
}
function drawGuess() {
  const g = S.guess, box = $('guess'); box.hidden = !g; if (!g) return; box.textContent = '';
  const add = (t, f, c) => { const b = document.createElement('button'); b.textContent = t; if (c) b.className = c; b.onclick = f; return b; }, row = document.createElement('div'); row.className = 'row';
  row.append(add('Just tell me', () => answerGuess(null)), add('Stop asking', () => { store.set('noGuess', 1); answerGuess(null); })); box.append(...g.all.map(t => add(t, () => answerGuess(t), 'pickb')), row);
}
$('guessb').onclick = () => { store.set('noGuess', store.get('noGuess', 0) ? 0 : 1); draw(); };

/* ---------- patterns across games, for the Progress page ---------- */
const GROUPS = [
  ['Left a piece where it could be taken', ['hang', 'notice', 'unguard', 'road', 'hang2'], '#safe'],
  ['Walked into a fork, pin or other trick', ['fork', 'pin', 'skewer', 'discover', 'stuck'], 'fork'],
  ['Missed a chance to win something', ['missfree', 'misswin', 'missfork', 'misspin', 'missskewer', 'missdiscover'], 'hangingPiece'],
  ['Missed a checkmate', ['missmate'], 'mateIn1'],
  ['Left the king in danger', ['mated', 'king'], 'defensiveMove'],
  ['Did not look far enough ahead', ['later'], 'mateIn2'],
  ['Pieces not doing enough', ['sleep', 'missidea'], '#openings'],
  ['Pawns and endings', ['pawns', 'runner', 'kingout'], 'pawnEndgame'],
  ['No simple reason', ['unclear'], ''],
];
function patterns() {
  const games = Games.all().filter(g => g.tags && !g.help).sort((a, b) => a.at - b.at).slice(-20), per = games.map(g => GROUPS.map(([, tags]) => tags.reduce((n, t) => n + (g.tags[t] || 0), 0)));
  const rows = GROUPS.map(([name, , go], k) => { const l = per.map(p => p[k]), late = l.slice(-5), early = l.slice(0, -5); return { name, go, n: l.reduce((a, b) => a + b, 0), games: l.filter(Boolean).length, late: mean(late), early: early.length >= 3 ? mean(early) : null }; }).filter(r => r.n).sort((a, b) => !a.go - !b.go || b.n - a.n);
  return { games: games.length, slips: rows.reduce((a, r) => a + r.n, 0), rows };
}
function drawPatterns() {
  const P = patterns(), box = $('pat'), el = (tag, cls, t) => { const e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; }; box.textContent = '';
  const n = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`, top = P.rows[0]; box.append(el('h3', '', 'What goes wrong most in games'));
  const sure = P.games >= 3 && P.slips >= 5 && top?.go && top.n > (P.rows[1]?.go ? P.rows[1].n : 0);
  box.append(el('p', '', !P.games ? 'The slips in finished games are counted here.' : !P.slips ? `No slips in ${n(P.games, 'game')}.` : sure ? `The most common slip is "${top.name.toLowerCase()}": ${top.n} of ${P.slips} slips, in ${top.games} of ${n(P.games, 'game')}.` : P.games < 3 || P.slips < 5 ? `${n(P.slips, 'slip')} in ${n(P.games, 'game')} so far. That is too few to call anything a pattern.` : 'No kind of slip stands out.'));
  const most = Math.max(...P.rows.map(r => r.n), 1);
  for (const r of P.rows) {
    const d = el('div', 'patr'), t = el('div', 'patt'), bar = el('i'); bar.style.width = r.n / most * 100 + '%'; const track = el('div', 'patb'); track.append(bar); t.append(el('b', '', r.name), track, el('small', '', `${n(r.n, 'time')}, in ${n(r.games, 'game')}.${r.early != null ? ` Last 5 games: ${r.late.toFixed(1)} a game. Before that: ${r.early.toFixed(1)}.` : ''}`)); d.append(t);
    if (r.go) { const b = el('button', '', 'Practise'); b.onclick = () => practise(r.go, 'progress'); d.append(b); } box.append(d);
  }
  if (P.slips) box.append(el('p', 'pwhat', 'Counts every move marked not the best, a mistake or a blunder, in the last 20 games. Games with help are left out.'));
}
