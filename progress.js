/* Keeps a dated result for every skill, and draws the Progress page for grown-ups.
   Two kinds of skill. "elo": a number that goes up and down like a chess rating, against boards or a computer of a known strength.
   "pct": how close each try came to perfect, from 0 to 100. */
const SKILLS = {
  play: { name: 'Play the computer', kind: 'elo', from: 100, go: 'play', what: 'Full games with no hints. A higher number means a stronger player.' },
  puz: { name: 'Puzzles', kind: 'elo', from: 400, go: 'puzzles', what: 'Goes up for a puzzle solved first time with no hint, and down for a slip. Harder puzzles count for more.' },
  safe: { name: 'Is it safe?', kind: 'elo', from: 200, go: 'safe', what: 'Spotting every piece that could be taken. Harder boards count for more.' },
  plan: { name: 'Guessing the plan', kind: 'pct', go: 'games', what: 'Right answers to "What was the other side trying to do?" when going through a game. There are three answers, so pure guessing gets about 33%.' },
  open: { name: 'Openings from memory', kind: 'pct', go: 'openings', what: 'Moves remembered first time in the memory test.' },
  endg: { name: 'Endgames from memory', kind: 'pct', go: 'endings', what: 'Right moves first time in the endgame tests. Every move that keeps the win, or the draw, counts as right.' },
  name: { name: 'Naming openings and defenses', kind: 'pct', go: 'openings', what: 'Right on the first guess in "Which opening is this?" and "Which defense is this?".' },
  pawn: { name: 'Pawn race', kind: 'elo', from: 200, go: 'mini', mini: 1, what: 'Like Play the computer: the computer gets stronger or easier to match.' },
  coins: { name: 'Coin hunt', kind: 'pct', go: 'mini', mini: 0, what: '100% means every coin in the fewest moves possible.' },
  queen: { name: 'Queen checkmate', kind: 'pct', go: 'mini', mini: 2, what: '100% means checkmate in 10 moves or fewer. A draw counts as 0%.' },
  rooks: { name: 'Two rooks checkmate', kind: 'pct', go: 'mini', mini: 3, what: '100% means checkmate in 7 moves or fewer. A draw counts as 0%.' },
};
const DAY = 864e5, chance = (me, foe) => 1 / (1 + 10 ** ((foe - me) / 400));
// one line of the log: "time,skill,number after,score,chance", with score and chance from 0 to 100
const readLog = () => store.get('log', []).map(l => { const [t, k, is, s, e] = l.split(','); return { t: parseInt(t, 36), k, is: +is, s: +s, e: +e }; });
const writeLog = (k, is, s, e) => store.set('log', JOIN.log([`${Date.now().toString(36)},${k},${is},${Math.round(s)},${Math.round(e)}`], store.get('log', [])));
const numOf = k => { const l = readLog().filter(x => x.k === k); return l.length ? l[l.length - 1].is : SKILLS[k].from; };
/* A try at something with a known strength. won: 1, .5 or 0. The number moves fast for the first few tries, to find the right level */
function scoreElo(k, won, foe, step = 32) {
  const n = readLog().filter(x => x.k === k).length, was = numOf(k), e = chance(was, foe), is = Math.max(100, Math.min(3200, Math.round(was + (n < 8 ? 2 : 1) * step * (won - e))));
  writeLog(k, is, won * 100, e * 100); return [was, is];
}
const scorePct = (k, p) => writeLog(k, 0, Math.max(0, Math.min(100, p)), 0);
const newsOf = ([was, is]) => is > was ? `Your number goes up from ${was} to ${is}!` : is < was ? `Your number goes from ${was} to ${is}. You can win it back!` : `Your number stays ${is}.`;

/* ---------- the history of one skill: [{ t, v (what the chart shows), s, e }] ---------- */
function playHistory() {
  const l = Games.all().filter(g => g.rated && g.result && g.vs === 'computer').sort((a, b) => a.at - b.at), won = { win: 1, draw: .5, loss: 0 }, out = [];
  // games from before this page existed kept no number, so work backwards from the next one that is known
  let next = store.get('elo', 100);
  for (const g of [...l].reverse()) {
    let [was, is] = g.num || []; const w = won[g.result], foe = +g.elo || 100;
    if (!g.num) { is = next; let lo = 100, hi = 3200; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; m + 50 * (w - chance(m, foe)) < is ? lo = m : hi = m; } was = Math.round(lo); }
    out.unshift({ t: g.at, v: is, was, s: w * 100, e: chance(was, foe) * 100 }); next = was;
  }
  return out;
}
const mean = l => l.reduce((a, x) => a + x, 0) / (l.length || 1);
function historyOf(k, log) {
  const S_ = SKILLS[k], l = k === 'play' ? playHistory() : log.filter(x => x.k === k).map(x => ({ t: x.t, v: x.is, s: x.s, e: x.e }));
  if (S_.kind === 'pct') l.forEach((x, i) => { x.v = Math.round(mean(l.slice(Math.max(0, i - 4), i + 1).map(y => y.s))); });      // the average of the last 5
  return l;
}
/* Getting better, steady or slipping? Only says so when the last tries differ from what was expected by more than luck usually explains */
function trend(kind, l) {
  if (!l.length) return { is: 'none', text: 'Not tried yet' };
  if (Date.now() - l[l.length - 1].t > 30 * DAY) return { is: 'idle', text: 'Not practised for a month' };
  const early = n => ({ is: 'early', text: `Too early to say: ${n} more ${n === 1 ? 'try' : 'tries'}` }); let z;
  if (kind === 'elo') {
    const r = l.slice(5).slice(-15); if (r.length < 8) return early(13 - l.length);                                                // the first 5 only find the level
    z = r.reduce((a, x) => a + (x.s - x.e) / 100, 0) / Math.sqrt(r.reduce((a, x) => a + Math.max(.05, x.e / 100 * (1 - x.e / 100)), 0));
  } else {
    if (l.length < 10) return early(10 - l.length);
    const n = Math.min(8, l.length >> 1), a = l.slice(-n).map(x => x.s), b = l.slice(-2 * n, -n).map(x => x.s), d = mean(a) - mean(b), v = x => mean(x.map(y => (y - mean(x)) ** 2));
    z = Math.abs(d) < 5 ? 0 : d / Math.sqrt(Math.max(25, v(a) + v(b)) / n);
  }
  const far = kind === 'elo' ? 1.5 : 1.8; return z >= far ? { is: 'up', text: 'Getting better' } : z <= -far ? { is: 'down', text: 'Slipping' } : { is: 'flat', text: 'Steady' };
}

/* ---------- the page ---------- */
let progSpan = 0;
const dayOf = t => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: new Date(t).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
const ago = t => { const a = new Date(), b = new Date(t); a.setHours(12, 0, 0, 0); b.setHours(12, 0, 0, 0); const d = Math.round((a - b) / DAY); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`; };
function progress() {
  stop(); choice = { list: ['All time', 'Last 30 days'], on: progSpan, pick: i => { progSpan = i; progress(); } };
  render({ fen: START, you: 'w', prog: true, text: '' }, true); checkGames();
}
function drawProgress() {
  const keys = drawKeys(), log = readLog(), all = Object.entries(SKILLS).map(([k, s]) => { const l = historyOf(k, log); return { k, s, l, is: trend(s.kind, l) }; });
  const named = w => [...keys, ...all].filter(x => x.is.is === w).map(x => (x.s?.name || x.name).replace('?', '')), list = n => n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}` : n[0], up = named('up'), down = named('down'), idle = named('idle');
  $('psum').textContent = [down.length && `Slipping: ${list(down)}.`, up.length && `Getting better: ${list(up)}.`, idle.length && `Not practised for a month: ${list(idle)}.`].filter(Boolean).join(' ')
    || ([...keys, ...all].some(x => x.is.is === 'flat') ? 'Nothing is slipping. Everything with enough tries is steady.' : 'Every try is kept from now on. After about 10 to 13 tries at something, this page says if it is getting better, steady or slipping.');
  drawPatterns(); all.sort((a, b) => !a.l.length - !b.l.length);         // the ones not tried yet go last
  const box = $('pcards'); box.textContent = '';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  for (const { k, s, l, is } of all) {
    const card = el('article', 'pcard'), head = el('div', 'phead'), pct = s.kind === 'pct', u = pct ? '%' : '', unit = n => `${n} ${s.unit ? n === 1 ? 'game' : 'games' : n === 1 ? 'try' : 'tries'}`;
    head.append(el('h3', '', s.name)); const chip = el('span', 'pchip ' + is.is); chip.innerHTML = { up: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1l5 6H8v4H4V7H1z"/></svg>', down: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 11L1 5h3V1h4v4h3z"/></svg>', flat: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M0 4h12v4H0z"/></svg>' }[is.is] || ''; chip.append(is.text); head.append(chip); card.append(head);
    if (l.length) {
      const now = l[l.length - 1], from = l.filter(x => x.t < Date.now() - 30 * DAY).pop(), solid = pct ? l.slice(4) : l, best = solid.reduce((a, x) => !a || x.v > a.v ? x : a, null);
      const num = el('p', 'pnum', now.v + u); if (pct) num.append(el('small', '', l.length > 1 ? ` average of the last ${Math.min(5, l.length)}` : '')); card.append(num);
      const bits = []; if (best && l.length > 1) bits.push(best.v > now.v ? `Best: ${best.v}${u}, on ${dayOf(best.t)}.` : 'This is the best so far.'); if (from) bits.push(`A month ago: ${from.v}${u}.`); bits.push(`${unit(l.length)}, the last one ${ago(now.t)}.`);
      if (k === 'open') bits.push(`${store.get('opKnown', []).length} completed.`); if (k === 'endg') bits.push(`${store.get('egKnown', []).length} of ${ENDINGS.length} completed.`); if (k === 'puz') bits.push(`${store.get('solved', []).length.toLocaleString('en')} solved in all.`);
      card.append(el('p', 'pline', bits.join(' ')));
      const show = progSpan ? l.filter(x => x.t >= Date.now() - 30 * DAY) : l; if (show.length > 1) card.append(chart(show, pct, s.name)); else if (progSpan && !show.length) card.append(el('p', 'pline', 'Nothing in the last 30 days.'));
    } else if (k === 'puz' && store.get('solved', []).length) card.append(el('p', 'pline', `${store.get('solved', []).length.toLocaleString('en')} solved before results were kept.`));
    card.append(el('p', 'pwhat', s.what));
    const row = el('div', 'row'), b = el('button', '', k === 'plan' ? 'Go through a game' : 'Practise'); b.onclick = () => { if (s.mini != null) miniAt = s.mini; location.hash = s.go; }; row.append(b); card.append(row);
    if (l.length) { const d = el('details'), t = el('table'); d.append(el('summary', '', 'Latest results')); t.innerHTML = `<tr><th>Day</th><th>Result</th>${pct ? '' : '<th>Number</th>'}</tr>`;
      for (const x of l.slice(-20).reverse()) { const r = el('tr'); r.append(el('td', '', dayOf(x.t)), el('td', '', k === 'plan' ? x.s ? 'Right' : 'Missed' : pct ? `${Math.round(x.s)}%` : k === 'puz' || k === 'safe' ? x.s ? 'Right' : 'Missed' : x.s === 100 ? 'Won' : x.s ? 'Draw' : 'Lost')); if (!pct) r.append(el('td', '', x.v)); t.append(r); } d.append(t); card.append(d); }
    box.append(card);
  }
}
function chart(l, pct, name, scale) {                                // one point a try, oldest on the left
  const W = 340, H = 130, L = 34, R = 10, T = 10, B = 24, vs = l.map(x => x.v); let lo = 0, hi = 100;
  if (scale) hi = scale.hi; if (!pct) { lo = Math.min(...vs); hi = Math.max(...vs); const gap = Math.max(0, 100 - (hi - lo)) / 2; lo = Math.floor((lo - gap) / 50) * 50; hi = Math.ceil((hi + gap) / 50) * 50; if (lo < 0) lo = 0; }
  const x = i => L + i / (l.length - 1) * (W - L - R), y = v => T + (hi - v) / (hi - lo) * (H - T - B), wrap = document.createElement('div'); wrap.className = 'pchart';
  wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img">${[lo, (lo + hi) / 2, hi].map(v => `<path class="g" d="M${L} ${y(v)}H${W - R}"/><text x="${L - 5}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
<text x="${L}" y="${H - 6}">${dayOf(l[0].t)}</text>${dayOf(l[0].t) === dayOf(l[l.length - 1].t) ? '' : `<text x="${W - R}" y="${H - 6}" text-anchor="end">${dayOf(l[l.length - 1].t)}</text>`}
${pct && l.length <= 60 ? l.map((p, i) => `<circle class="o" cx="${x(i)}" cy="${y(p.s)}" r="2.5"/>`).join('') : ''}<path class="l" d="M${l.map((p, i) => `${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join('L')}"/><circle class="e" cx="${x(l.length - 1)}" cy="${y(vs[vs.length - 1])}" r="4.5"/><g class="h" visibility="hidden"><path d="M0 ${T}V${H - B}"/><circle r="4.5"/></g></svg><span class="ptip" hidden></span>`;
  const svg = wrap.firstChild, h = svg.querySelector('.h'), tip = wrap.lastChild; svg.setAttribute('aria-label', `${name}: from ${vs[0]} to ${vs[vs.length - 1]} over ${l.length} tries`);
  svg.onpointermove = svg.onpointerdown = e => { const b = svg.getBoundingClientRect(), i = Math.max(0, Math.min(l.length - 1, Math.round(((e.clientX - b.left) / b.width * W - L) / (W - L - R) * (l.length - 1)))), p = l[i];
    h.setAttribute('visibility', 'visible'); h.firstChild.setAttribute('transform', `translate(${x(i)} 0)`); h.lastChild.setAttribute('cx', x(i)); h.lastChild.setAttribute('cy', y(p.v));
    tip.hidden = false; tip.textContent = pct ? `${dayOf(p.t)}: ${scale ? p.s + scale.u : Math.round(p.s) + '%'}, average ${p.v}${scale ? '' : '%'}` : `${dayOf(p.t)}: ${p.v}`; tip.style.left = Math.max(22, Math.min(78, x(i) / W * 100)) + '%'; };
  svg.onpointerleave = () => { h.setAttribute('visibility', 'hidden'); tip.hidden = true; };
  return wrap;
}
