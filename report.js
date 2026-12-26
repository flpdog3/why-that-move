/* The key measures on the Progress page: how strong players are judged, worked out from every finished game.
   accuracy  : the formula lichess publishes for one move, from the chance to win before and after it, averaged over the game
   blunders  : moves that throw away 15 points or more of the chance to win, as in studies of world champions ("blunder rate")
   chances   : how often the other side's blunder is made to count (lichess calls it opportunism)
   won       : games that were as good as won, and were won
   parts     : accuracy in the opening (first 10 moves), the middle and the ending (6 or fewer knights, bishops, rooks and queens left, as on lichess)
   Moves in a game that is already decided say little about skill, so all but "won" only count while it was open. */
const OPEN = w => w > 5 && w < 95, SURE = 85;
const moveAcc = lost => Math.max(0, Math.min(100, 103.1668 * Math.exp(-.04354 * Math.max(0, lost)) - 3.1669));
function phaseOf(fen) {
  const [b, , , , , no] = fen.split(' '), big = b.replace(/[^nbrq]/gi, '').length;
  return big <= 6 ? 2 : +no <= 10 ? 0 : 1;
}
/* raws: Stockfish's answer for every move of one game. Gives the small numbers kept with the game */
function measure(raws, you) {
  const z = raws.map(r => ({ fen: r.fen, me: r.fen.split(' ')[1], a: C.win(r.best.score), b: C.win(r.after.score) })), kid = z.filter(q => q.me === you); if (!kid.length) return null;
  const out = { v: 1, n: 0, acc: 0, bl: [0, 0], ch: [0, 0], top: 0, ph: [[0, 0], [0, 0], [0, 0]] }; let sure = 0, sum = 0;
  z.forEach((q, i) => {
    const lost = q.a - q.b;
    if (q.me === you) {
      if (q.a >= SURE) sure++; if (!OPEN(q.a)) return;
      out.bl[1]++; if (lost >= 15) out.bl[0]++; const s = moveAcc(lost), p = out.ph[phaseOf(q.fen)]; sum += s; out.n++; p[0] += s; p[1]++;
    } else if (OPEN(q.a) && lost >= 15 && z[i + 1] && new Chess(z[i + 1].fen).moves().length > 1) { out.ch[1]++; if (z[i + 1].a - z[i + 1].b < lost / 2) out.ch[0]++; }      // kept at least half of the gift
  });
  out.ph.forEach(p => { p[0] = Math.round(p[0]); }); out.top = sure >= 2 ? 1 : 0; out.acc = out.n ? Math.round(sum / out.n * 10) / 10 : 0; return out;
}
const done_ = g => !g.help && g.hist.length >= 10 && (g.vs !== 'computer' || g.result);
const measured = () => Games.all().filter(g => done_(g) && g.m?.v === 1).sort((a, b) => a.at - b.at);

/* ---------- the measures ----------
   of: a game -> [how much, out of how many], or null when the game says nothing about it. show: that share as the number on the card.
   least: how many chances are needed in each half before a change is called real. wide: how much one game differs from the next anyway */
const PARTS = ['Opening', 'Middle of the game', 'Ending'], PART_IS = ['in the first 10 moves', 'after move 10', 'when few big pieces are left'];
const pc = r => Math.round(r * 100), per10 = r => Math.round(r * 100) / 10;
const KEYS = [
  { k: 'acc', name: 'Accuracy', of: g => g.m.n >= 5 ? [g.m.acc / 100, 1] : null, show: pc, u: '%', least: 5, wide: .06, what: 'How close the moves were to the computer\'s best moves. 100% is perfect. Moves in a game that is already decided are left out, so it can differ from the score on a chess website.', go: ['Go through a game', () => { location.hash = 'games'; }] },
  { k: 'bl', name: 'Blunders', of: g => g.m.bl[1] >= 5 ? g.m.bl : null, show: per10, u: '', small: 'in every 10 moves', less: 1, least: 40, what: 'Moves that threw away a big part of the chance to win. Lower is better, and it falls steadily as players get stronger.', go: ['Practise Is it safe?', () => { location.hash = 'safe'; }] },
  { k: 'ch', name: 'Chances taken', of: g => g.m.ch[1] ? g.m.ch : null, show: pc, u: '%', least: 10, unit: 'chance', what: 'When the other side blundered, how often your child made it count on the next move.', go: ['Practise free pieces', () => practise('hangingPiece', 'progress')] },
  { k: 'won', name: 'Winning games won', of: g => g.m.top && g.result ? [g.result === 'win' ? 1 : 0, 1] : null, show: pc, u: '%', least: 5, unit: 'winning game', what: 'Games where Stockfish said your child was almost sure to win, and they did win. Good players finish the job.', go: ['Practise checkmates', () => { miniAt = 2; location.hash = 'mini'; }] },
];
const PART_KEYS = PARTS.map((name, i) => ({ k: 'ph' + i, name, of: g => g.m.ph[i][1] >= 3 ? [g.m.ph[i][0] / 100, g.m.ph[i][1]] : null, show: pc, u: '%', least: 15, wide: .06 }));
const share = l => l.reduce((a, x) => a + x.k, 0) / (l.reduce((a, x) => a + x.n, 0) || 1), plenty = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
/* The newer games against the ones before them. Games differ from each other, so it asks how big a change luck alone would make */
function keyTrend(K, l) {
  if (!l.length) return { is: 'none', text: 'No games yet' };
  if (l.length < 10) return { is: 'early', text: `Too early to say: ${plenty(10 - l.length, 'more game')}` };
  const h = Math.min(10, l.length >> 1), a = l.slice(-h), b = l.slice(-2 * h, -h), N = x => x.reduce((s, y) => s + y.n, 0);
  if (Math.min(N(a), N(b)) < K.least) return { is: 'early', text: 'Too early to say: more games needed' };
  const all = share([...a, ...b]), noise = x => { const n = N(x), r = share(x), m = x.length, seen = x.reduce((s, y) => s + (y.k - r * y.n) ** 2, 0) / n ** 2 * m / (m - 1); return Math.max(seen, K.wide ? K.wide ** 2 / m : (all * (1 - all) || .02) / n); };
  const now = share(a), was = share(b), z = (now - was) / Math.sqrt(noise(a) + noise(b)) * (K.less ? -1 : 1), far = 2;
  return { h, now, was, ...(z >= far ? { is: 'up', text: 'Getting better' } : z <= -far ? { is: 'down', text: 'Slipping' } : { is: 'flat', text: 'No clear change' }) };
}
const historyKey = K => { const l = measured().map(g => { const p = K.of(g); return p && { t: g.at, k: p[0], n: p[1] }; }).filter(Boolean); l.forEach((x, i) => { x.s = K.show(x.k / x.n); x.v = K.show(share(l.slice(Math.max(0, i - 4), i + 1))); }); return l; };
const ARROW = { up: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1l5 6H8v4H4V7H1z"/></svg>', down: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 11L1 5h3V1h4v4h3z"/></svg>', flat: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M0 4h12v4H0z"/></svg>' };
const elem = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const chipOf = is => { const c = elem('span', 'pchip ' + is.is); c.innerHTML = { up: ARROW.up, down: ARROW.down, flat: ARROW.flat }[is.is] || ''; c.append(is.text); return c; };
const compare = (K, T) => T.h ? `Last ${T.h} ${K.k === 'won' ? 'winning ' : ''}games: ${K.show(T.now)}${K.u}. The ${T.h} before: ${K.show(T.was)}${K.u}.` : '';

/* The top of the Progress page. Returns the measures for the summary line */
function drawKeys() {
  const box = $('pkeys'); box.textContent = ''; const out = [], span = l => progSpan ? l.filter(x => x.t >= Date.now() - 30 * DAY) : l;
  $('pcheck').textContent = checking; $('pcheck').hidden = !checking; const games = measured().length;
  if (!games) { box.append(elem('p', 'pempty', 'These fill in after the first finished game: accuracy, blunders, chances taken, winning games won, and which part of the game is strongest. Play the computer, or add a game you played somewhere else. Games with hints are left out.')); return out; }
  for (const K of KEYS) {
    const l = historyKey(K), T = keyTrend(K, l), card = elem('article', 'pcard'), head = elem('div', 'phead'); out.push({ name: K.name, is: T }); head.append(elem('h3', '', K.name), chipOf(T)); card.append(head);
    if (l.length) {
      const total = l.slice(-5).reduce((a, x) => a + x.n, 0), num = elem('p', 'pnum', l[l.length - 1].v + K.u), last = Math.min(5, l.length);
      num.append(elem('small', '', ` ${K.small ? K.small + ', ' : ''}${K.k === 'won' ? last === 1 ? 'from 1 winning game' : `of the last ${last} winning games` : K.k === 'ch' ? `of ${plenty(total, 'chance')} in the last ${plenty(last, 'game')}` : last > 1 ? `${K.small ? '' : 'average of the '}last ${last} games` : 'from 1 game'}`)); card.append(num);
      const c = compare(K, T); card.append(elem('p', 'pline', c || `${plenty(l.length, 'game')} so far. After 10, this says if it is improving.`));
      const s = span(l); if (s.length > 1) card.append(chart(s, true, K.name, K.less ? { hi: Math.max(2, Math.ceil(Math.max(...s.map(x => Math.max(x.v, x.s))) / 2) * 2), u: ' in 10' } : null)); else if (progSpan && !s.length) card.append(elem('p', 'pline', 'Nothing in the last 30 days.'));
    } else card.append(elem('p', 'pline', K.k === 'won' ? 'No game has been as good as won yet.' : K.k === 'ch' ? 'The other side has not blundered yet.' : 'The games so far were too short.'));
    card.append(elem('p', 'pwhat', K.what)); const row = elem('div', 'row'), b = elem('button', '', K.go[0]); b.onclick = K.go[1]; row.append(b); card.append(row); box.append(card);
  }
  // the three parts of the game share a card
  const card = elem('article', 'pcard'), rows = PART_KEYS.map((K, i) => { const l = historyKey(K), T = keyTrend(K, l); out.push({ name: `accuracy in the ${K.name.toLowerCase()}`, is: T }); return { K, i, l, T, now: l.length ? share(l.slice(-10)) : null }; });
  const h = elem('div', 'phead'); h.append(elem('h3', '', 'Opening, middle, ending')); card.append(h); const ready = rows.filter(r => r.l.length >= 5).sort((a, b) => a.now - b.now), gap = ready.length > 1 ? pc(ready[1].now) - pc(ready[0].now) : 0;
  card.append(elem('p', 'pline', ready.length < 2 ? 'Too few games to compare the three parts yet.' : gap >= 6 ? `${ready[0].K.name} has the lowest score right now.` : 'The three parts score about the same.'));
  for (const r of rows) {
    const d = elem('div', 'ppart'), t = elem('div', 'phead'); t.append(elem('b', '', r.K.name), chipOf(r.T)); d.append(t);
    if (r.l.length) { const n = elem('p', 'pnum', pc(r.now) + '%'); n.append(elem('small', '', ` ${PART_IS[r.i]}`)); d.append(n); const c = compare(r.K, r.T); if (c) d.append(elem('p', 'pline', c)); } else d.append(elem('p', 'pline', 'Not reached yet.'));
    card.append(d);
  }
  card.append(elem('p', 'pwhat', 'The same accuracy, split by part of the game. It shows what to practise next: openings, puzzles or endings.')); box.append(card); return out;
}

/* ---------- checking games that nobody has gone through yet ----------
   Runs while the Progress page or the menu is open, one game at a time. One quick look at each move is enough for
   averages. Going through the game in "My games" looks longer at close moves and then replaces these numbers */
let checking = '', atWork = false; const partly = new Map();
const lookups = () => { const kept = new Map(); return fen => { if (!kept.has(fen)) kept.set(fen, C.look(Engine.go, fen, { depth: 14, multipv: 2, ms: 700 })); return kept.get(fen); }; };
const results = (raws, you) => { const list = raws.map(raw => ({ color: raw.fen.split(' ')[1], x: C.explain(raw, you) })), n = k => list.filter(z => z.color === you && z.x.grade === k).length; return { slips: [n('blunder'), n('mistake')], tags: countTags(list, you), m: measure(raws, you) }; };
const say_ = t => { if (checking === t) return; checking = t; if (!atHome && S.act?.prog) { $('pcheck').textContent = t; $('pcheck').hidden = !t; } };
async function checkGames() {
  if (atWork) return; atWork = true; const free = () => atHome || S.act?.prog, todo = () => Games.all().filter(g => done_(g) && g.m?.v !== 1).sort((a, b) => b.at - a.at).slice(0, 40);
  try {
    const all = todo().length; let at = 0;
    for (let g; (g = todo()[0]);) {
      const h = posAt(g).history({ verbose: true }), key = g.hist.join(); at++; let raws = partly.get(g.id); if (!raws || raws.key !== key) { raws = []; raws.key = key; const old = await Cloud.review(g.id); if (old?.length === h.length && old.every((r, i) => r.played === h[i].lan)) raws.push(...old); partly.set(g.id, raws); }
      const get = lookups();
      while (raws.length < h.length) { if (!free()) { say_(''); return; } say_(`Stockfish is checking ${all > 1 ? `game ${Math.min(at, all)} of ${Math.max(at, all)}` : 'the last game'}: move ${raws.length + 1} of ${h.length}. The numbers fill in when it is done.`); const m = h[raws.length]; raws.push(await C.analyse(Engine.go, m.before, m.lan, { get })); }
      const now = Games.get(g.id); if (now && now.hist.join() === key) { Games.save({ id: g.id, ...results(raws, g.you) }); } partly.delete(g.id);
      if (!atHome && S.act?.prog) { const y = scrollY; drawProgress(); scrollTo(0, y); }
    }
    say_('');
  } catch { say_(free() ? 'Some games are not checked yet. This goes on the next time this page is opened.' : ''); } finally { atWork = false; }
}
