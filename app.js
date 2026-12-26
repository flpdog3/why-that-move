/* The board and the "Explain a move" part. learn.js adds the menu, puzzles, openings and games on top. */
const { Chess } = ChessLib, $ = id => document.getElementById(id), C = Coach;
const IMG = Object.fromEntries(Object.entries(PIECES).map(([k, s]) => [k, `url("data:image/svg+xml,${encodeURIComponent(s)}")`]));
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const SAMPLE = '[White "Sample"]\n[Black "Sample"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1';
// S: what is on screen. x = explanation, fen = the position being asked about, busy = message while thinking
let S = { ex: 0, x: null, raw: null, fen: '', you: 'w', movie: 0, step: 0, asking: false, sel: null, game: null, at: -1, busy: '', why: null, side: false, last: null, path: [], edit: null, act: null, ret: null };
// S.act = a puzzle, lesson or game from learn.js that is using the board. S.ret = the one to go back to after an explanation
// S.edit = { c: a Chess board being set up, turn, brush, from, prev } while "Set up a board" is open
// S.last = the computer's move just before your turn. S.path = [{label, s}] positions you branched from, s = a saved S
// S.why = { wait } or { text, spots, job, pick, k } while the child is asking "why that square?"
// pick = the coloured square open in the aside, k = how many moves of its line the small board shows
let atHome = true, ticket = 0, voiceOn = false, kid = 'w';

/* ---------- board ---------- */
const xy = sq => { let f = sq.charCodeAt(0) - 97, r = 8 - sq[1]; if (S.you === 'b') { f = 7 - f; r = 7 - r; } return [f, r]; };
const cells = {};
const board = $('board');
for (const r of '87654321') for (const f of 'abcdefgh') {
  const b = document.createElement('button'); b.type = 'button'; cells[f + r] = b; b.onclick = () => tap(f + r);
  if ((f.charCodeAt(0) + +r) % 2 === 0) b.className = 'd'; board.append(b);
}
const layer = document.createElement('div'); board.append(layer);
board.insertAdjacentHTML('beforeend', '<svg id="arr" viewBox="0 0 8 8" aria-hidden="true"></svg>');
let men = [];                                            // {el, k, sq}
function setPieces(fen) {
  const want = []; for (const row of (typeof fen === 'string' ? new Chess(fen) : fen).board()) for (const p of row) if (p) want.push({ k: p.color + p.type, sq: p.square });
  const old = men; men = []; const rest = [];
  for (const w of want) { const i = old.findIndex(m => m.k === w.k && m.sq === w.sq); if (i >= 0) men.push(old.splice(i, 1)[0]); else rest.push(w); }
  for (const w of rest) {
    const i = old.findIndex(m => m.k === w.k); let m;
    if (i >= 0) { m = old.splice(i, 1)[0]; m.sq = w.sq; layer.append(m.el); }
    else { const el = document.createElement('div'); el.className = 'pc'; el.style.backgroundImage = IMG[w.k]; layer.append(el); m = { el, k: w.k, sq: w.sq }; }
    men.push(m);
  }
  old.forEach(m => { m.el.style.opacity = 0; setTimeout(() => m.el.remove(), calm.matches ? 0 : 450); });
  men.forEach(m => { const [a, b] = xy(m.sq); m.el.style.transform = `translate(${a * 100}%,${b * 100}%)`; });
}
function arrow(from, to, col) {
  const [a, b] = xy(from), [c, d] = xy(to), x = a + .5, y = b + .5, X = c + .5, Y = d + .5, L = Math.hypot(X - x, Y - y), ux = (X - x) / L, uy = (Y - y) / L;
  const p = (s, w) => `${(x + ux * s - uy * w).toFixed(3)},${(y + uy * s + ux * w).toFixed(3)}`, h = L - .42, e = L - .06;
  return `<polygon points="${p(.3, .09)} ${p(h, .09)} ${p(h, .25)} ${p(e, 0)} ${p(h, -.25)} ${p(h, -.09)} ${p(.3, -.09)}" fill="${col}" stroke="#fff" stroke-width=".05" stroke-linejoin="round" opacity=".88"/>`;
}
const ring = (sq, col = '#e8402a') => { const [a, b] = xy(sq); return `<circle class="ring" cx="${a + .5}" cy="${b + .5}" r=".43" fill="none" stroke="${col}" stroke-width=".09"/>`; };
const COL = { bad: '#d42a1c', good: '#00876f', plan: '#d96b00' };

/* ---------- drawing ---------- */
const FACES = {
  sad: '<path d="M32 50q14-11 28 0" fill="none"/><path d="M26 24l10-5M66 24l-10-5"/>', oops: '<ellipse cx="46" cy="47" rx="6" ry="7" fill="#1d1942"/>',
  ok: '<path d="M35 46h22"/>', happy: '<path d="M31 42q15 17 30 0z" fill="#fff"/>', think: '<path d="M38 47q8-5 16 0" fill="none"/><path d="M27 22h12"/>' };
const MOOD = { blunder: ['sad', '#ff8f7d'], mistake: ['oops', '#ffab5e'], soso: ['ok', '#fff'], good: ['happy', '#5fd6be'], best: ['happy', '#5fd6be'], super: ['happy', '#5fd6be'], think: ['think', '#fff'], happy: ['happy', '#5fd6be'], ok: ['ok', '#fff'], oops: ['oops', '#ffab5e'] };
function face(g) {
  const [f, c] = MOOD[g];
  $('face').innerHTML = `<g stroke="#1d1942" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 101q0-15 14-20 6-9 6-18h24q0 9 6 18 14 5 14 20z" fill="${c}"/><circle cx="46" cy="35" r="31" fill="${c}"/>${FACES[f]}</g><g fill="#1d1942"><circle cx="35" cy="32" r="4.5"/><circle cx="57" cy="32" r="4.5"/></g>`
    + (g === 'super' ? '<path d="M78 2l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#fff" stroke="#1d1942" stroke-width="3" stroke-linejoin="round"/>' : '');
}
const side = c => c === 'w' ? 'White' : 'Black';
const film = () => S.x?.movies[S.movie];
function tray(el, c, t) {
  const n = t.reduce((a, p) => a + C.COINS[p], 0), foe = c === 'w' ? 'b' : 'w';
  el.innerHTML = `<span>${c === S.you ? 'You' : c === 'w' ? 'White' : 'Black'} took</span><span>${[...t].sort((a, b) => C.COINS[b] - C.COINS[a]).map(p => `<i style='background-image:${IMG[foe + p]}'></i>`).join('')}</span><b><span class="coin"></span>${n}</b>`;
}
function draw() {
  const gal = !atHome && !!S.act?.gal, prog = !atHome && !!S.act?.prog; $('home').hidden = !atHome; $('gal').hidden = !gal; $('prog').hidden = !prog; $('main').hidden = atHome || gal || prog; $('homeb').hidden = atHome; $('guess').hidden = true; chips(); if (atHome) return;      // the question belongs to one move, so every other screen starts without it
  $('act').hidden = !S.act; $('ret').hidden = !S.ret || !!S.act; if (S.act) { $('edit').hidden = true; return drawAct(); }
  $('edit').hidden = !S.edit; if (S.edit) return drawEdit();
  const m = film(), st = m && S.step ? m.line.steps[S.step - 1] : null, nx = m?.line.steps[S.step];
  const W = S.why, spot = W?.pick, look = W && st ? st.before : null;
  const fen = look || (st ? st.fen : m && !S.asking ? m.from : S.fen);
  setPieces(fen);
  const now = new Chess(fen);
  const can = S.sel ? now.moves({ square: S.sel, verbose: true }).map(z => z.to) : [];
  for (const [sq, b] of Object.entries(cells)) {
    const [a, c] = xy(sq), p = now.get(sq); b.style.left = a * 12.5 + '%'; b.style.top = c * 12.5 + '%';
    b.classList.toggle('sel', S.sel === sq); b.classList.toggle('can', can.includes(sq)); b.classList.toggle('last', !!st && !W && (st.from === sq || st.to === sq));
    const z = W?.spots?.find(q => q.to === sq); for (const k of ['bad', 'meh', 'same', 'better']) b.classList.toggle('k' + k, z?.kind === k); b.classList.toggle('spot', !!z); b.classList.toggle('pick', !!z && z === spot);
    b.innerHTML = (a === 0 ? `<small class="r">${sq[1]}</small>` : '') + (c === 7 ? `<small class="f">${sq[0]}</small>` : '');
    b.setAttribute('aria-label', sq + (p ? `, ${p.color === 'w' ? 'white' : 'black'} ${C.NAME[p.type]}` : ', empty'));
  }
  const G_ = !(S.asking || !S.x) && !S.busy && S.guess; let a = '';
  if (W && st) {
    a = (W.job ? arrowThin(st.to, W.job) + ring(W.job) : '') + arrow(st.from, st.to, '#3f3a7a');
  } else if (m && !S.asking) {
    if (st) { const show = S.step === 1 && S.movie === 0 && S.x.show, col = show && !S.x.bad ? '#00876f' : '#e8402a';
      a = G_ ? '' : st.marks.map(q => q === st.to ? '' : arrowThin(st.to, q) + ring(q)).join('') + (st.lines || []).map(([f, t]) => arrowThin(f, t) + ring(t)).join('') + (show ? show.lines.map(([f, t]) => arrowThin(f, t, col)).join('') + show.marks.map(q => ring(q, col)).join('') : ''); a += arrow(st.from, st.to, S.step === 1 ? COL[m.kind] : st.color === m.line.steps[0].color ? '#3f3a7a' : '#d96b00'); }
    else if (nx) a = arrow(nx.from, nx.to, COL[m.kind]);
  } else if (!S.x && S.last && !S.busy) a = arrow(S.last.st.from, S.last.st.to, '#d96b00');
  $('arr').innerHTML = a;
  const T = st?.taken || { w: [], b: [] }, foe = S.you === 'w' ? 'b' : 'w';
  tray($('top'), foe, T[foe]); tray($('bot'), S.you, T[S.you]);

  const ask = S.asking || !S.x;
  face(S.busy || ask || G_ ? 'think' : S.x.grade);
  $('title').textContent = S.busy ? 'Let me think' : ask ? 'Your turn!' : G_ ? guessTitle(G_) : S.x.title;
  if (!S.busy && ask && now.turn() !== S.you) $('title').textContent = `${now.turn() === 'w' ? 'White' : 'Black'} to move`;
  $('why').textContent = S.busy || (ask && !S.x && S.last ? `${side(S.last.x.me)} ${S.last.st.castle ? 'castled' : 'played ' + S.last.x.movies[0].move.toLowerCase()}. ${S.last.x.why} Now tap a piece to move.` : ask ? 'Tap a piece, then tap where it should go. I will tell you what happens next.' : G_ ? guessText(G_) : (S.said || '') + S.x.why);
  const over = ask || S.busy ? true : new Chess(S.x.movies[0].line.steps[0].fen).isGameOver();
  $('keep').hidden = over; $('swap').hidden = !ask || !!S.x || !!S.busy; $('lastb').hidden = !ask || !!S.x || !S.last || !!S.busy;
  $('hint').hidden = !ask || !!S.busy;
  if (S.last) $('lastb').textContent = `Why did ${side(S.last.x.me)} do that?`;
  $('path').hidden = S.path.length < 2;
  $('crumbs').innerHTML = S.path.map((c, i) => `<button id="cr${i}" ${i === S.path.length - 1 ? 'aria-current="step"' : ''}></button>`).join('');
  S.path.forEach((c, i) => { $('cr' + i).textContent = c.label; $('cr' + i).onclick = () => back(i); });
  aside();
  for (const id of ['film', 'tabs', 'tipbox', 'more']) $('tip').hidden = false, $(id).hidden = ask || !!S.busy || !!G_;
  $('guess').hidden = !G_; if (G_) drawGuess(); $('guessb').textContent = store.get('noGuess', 0) ? 'Guessing questions are off. Turn on' : 'Guessing questions are on. Turn off';
  if (G_) $('keep').hidden = true; $('try').hidden = ask && !S.x || !!S.busy || !!G_; $('try').textContent = S.asking ? 'Go back to the answer' : 'Try a different move';
  if (!ask && !S.busy) {
    $('cap').textContent = W ? W.wait ? W.deep ? 'Some squares are close, so Stockfish is looking further ahead.' : 'Let me look at the other squares.' : `${W.text}${W.spots.length ? ' Tap a coloured square!' : ''}` : words();
    $('endw').textContent = !W && !S.side && st && S.step === m.line.steps.length ? m.line.end : ''; $('endw').hidden = !$('endw').textContent;
    $('key').hidden = !W?.spots?.length; for (const k of ['bad', 'meh', 'same', 'better']) document.querySelector('#key .k' + k).hidden = !W?.spots?.some(q => q.kind === k);
    $('whyb').hidden = !st; $('two').hidden = S.side; $('ctl').hidden = $('dots').hidden = S.side || !!W; $('side').hidden = !S.side;
    $('snap').hidden = m.kind === 'plan' || !!W || now.isGameOver();
    if (S.side) for (const c of 'wb') $('s' + c).innerHTML = `${side(c)}<small>${now.turn() === c ? 'You move now' : 'The computer moves first'}</small>`; $('whyb').disabled = !!W?.wait; $('whyb').textContent = W && !W.wait ? 'Back to the moves' : 'Why that square?';
    $('dots').innerHTML = m.line.steps.map((_, i) => `<i class="${i < S.step ? 'on' : ''}"></i>`).join('');
    $('prev').disabled = S.step <= 1; $('next').disabled = S.step >= m.line.steps.length;
    $('tabs').innerHTML = S.x.movies.map((q, i) => `<button id="tab${i}" class="${q.kind}" aria-pressed="${i === S.movie}"><small>${q.head}</small><b>${q.move}</b><span class="res ${q.res.tone}">${q.res.text}</span></button>`).join('');
    S.x.movies.forEach((_, i) => $('tab' + i).onclick = () => { stop(); S.movie = i; S.step = 1; draw(); speak(words()); });
    $('tipt').textContent = S.x.tip;
    const say = s => C.isMate(s) ? `checkmate in ${C.mateIn(s)} ${s > 0 ? 'for' : 'against'} the mover` : (s > 0 ? '+' : '') + (s / 100).toFixed(1);
    $('nerd').textContent = `${S.raw.best.depth ? `Stockfish 19 looked ${S.raw.best.depth} half-moves ahead${S.raw.deep === false ? ' and stopped there, because the answer was clear' : ''}. ` : ''}Its first choice: ${new Chess(S.raw.fen).move(C.mv(S.raw.best.pv[0])).san}. Winning chances for the side that moved: ${Math.round(S.x.winBefore)}% with the best move, ${Math.round(S.x.winAfter)}% after this one (score ${say(S.raw.best.score)} and ${say(S.raw.after.score)}). A drop of 5, 10 or 15 points counts as not the best, a mistake or a blunder. Losing a lot of material counts too, even in a game that is already won or lost. This line: ${m.line.steps.map(s => s.san).join(' ')}.`;
  }
  const G = S.game; $('strip').hidden = !G; $('main').classList.toggle('ingame', !!G);
  if (G) {
    const done = G.list.filter(z => z.x).length, big = G.list.filter(z => z.x?.bad && z.x.grade !== 'soso' && z.color === G.you).length;
    $('sh').textContent = G.failed ? `Tap a move to see why it was good or bad` : done < G.list.length ? `Checking the game: ${done} of ${G.list.length} moves` : `The whole game. ${big ? `You had ${big} big ${big === 1 ? 'moment' : 'moments'} to look at` : 'No big slips from you'}`;
    const count = c => { const n = g => G.list.filter(z => z.color === c && z.x?.grade === g).length, w = (k, s, p) => `${k} ${k === 1 ? s : p}`;
      return `${w(n('blunder'), 'blunder', 'blunders')}, ${w(n('mistake'), 'mistake', 'mistakes')}, ${w(n('super') + n('best') + n('good'), 'good move', 'good moves')}`; };
    $('score').textContent = `You: ${count(G.you)}. ${side(G.you === 'w' ? 'b' : 'w')}: ${count(G.you === 'w' ? 'b' : 'w')}.`;
    drawLesson(G); const saved = G.id && Games.get(G.id); $('flag').hidden = $('mine').hidden = !saved; $('more_').hidden = !saved || saved.vs !== 'computer' || !!saved.result;
    if (saved) { $('flag').setAttribute('aria-pressed', !!saved.reviewed); $('flag').textContent = saved.reviewed ? 'Reviewed' : 'Mark as reviewed'; }
    $('gp').disabled = S.at <= 0; $('gn').disabled = S.at >= G.list.length - 1; $('gb').disabled = bigAfter() < 0;
    $('moves').innerHTML = G.list.map((z, i) => `<button id="mv${i}" class="${z.x?.grade || ''}" aria-pressed="${i === S.at}" ${z.x ? `aria-label="${z.no} ${z.san}, ${z.x.title}"` : ''}><small>${z.no} ${z.color === G.you ? 'you' : z.color === 'w' ? 'White' : 'Black'}</small>${z.san}</button>`).join('');
    G.list.forEach((_, i) => $('mv' + i).onclick = () => openMove(i));
  }
}
/* The aside: a small board of its own, so the main board and step stay where they are */
function aside() {
  const z = !S.busy && !S.asking && S.why?.pick; $('aside').hidden = !z; if (!z) return;
  const k = S.why.k, s = z.steps[k - 1], c = new Chess(s.fen); let g = '';
  for (const r of '87654321') for (const f of 'abcdefgh') {
    const [x, y] = xy(f + r), p = c.get(f + r), on = f + r === s.from || f + r === s.to;
    g += `<rect x="${x}" y="${y}" width="1.01" height="1.01" fill="${(f.charCodeAt(0) + +r) % 2 ? '#eaf0ff' : '#5b83e6'}"/>${on ? `<rect x="${x}" y="${y}" width="1" height="1" fill="#ffd338" opacity=".6"/>` : ''}`
      + (p ? `<image x="${x}" y="${y}" width="1" height="1" href="${IMG[p.color + p.type].slice(5, -2)}"/>` : '');
  }
  if (k === 1 && z.reply) g += arrow(z.reply.from, z.reply.to, '#d42a1c');
  $('mini').innerHTML = g + arrow(s.from, s.to, '#3f3a7a');
  $('mini').setAttribute('aria-label', `Small board, ${s.san}`);
  $('ah').textContent = `What about ${z.to}?`; $('at').textContent = asideWords();
  $('ap').disabled = k <= 1; $('an').disabled = k >= z.steps.length;
  $('aw').hidden = $('ab').hidden = c.isGameOver() || film().kind === 'plan';
}
const asideWords = () => { const w = S.why; return w.k > 1 ? w.pick.steps[w.k - 1].text + (w.k === w.pick.steps.length && w.pick.end ? ' ' + w.pick.end : '') : w.pick.text; };
const bigAfter = () => S.game ? S.game.list.findIndex((z, i) => i > S.at && z.x?.bad && z.x.grade !== 'soso') : -1;
function arrowThin(a, b, col = '#e8402a') { const [x, y] = xy(a), [X, Y] = xy(b); return `<line x1="${x + .5}" y1="${y + .5}" x2="${X + .5}" y2="${Y + .5}" stroke="${col}" stroke-width=".08" stroke-dasharray=".16 .12"/>`; }

/* ---------- stepping ---------- */
function speak(t) {
  if (!voiceOn || !self.speechSynthesis) return;
  try {
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/\b([a-h])([1-8])\b/g, (_, f, r) => f.toUpperCase() + ' ' + r)); u.lang = 'en-US'; u.rate = .9;
    speechSynthesis.speak(u);
  } catch {}
}
function stop() { S.why = null; S.side = false; ticket++; Engine.skip(); try { self.speechSynthesis?.cancel(); } catch {} }
function go(n) { S.step = Math.max(1, Math.min(film().line.steps.length, n)); S.asking = false; S.sel = null; draw(); }
$('whyb').onclick = async () => {
  if (S.why) { stop(); draw(); speak(words()); return; }
  stop(); const st = film().line.steps[S.step - 1], mine = ticket; S.why = { wait: true }; draw();
  try { st.whyThere ||= await C.whyThere(now(), st, S.you, () => { if (mine === ticket && S.why) { S.why.deep = true; draw(); } }); if (mine !== ticket) return; S.why = { ...st.whyThere, pick: null }; draw(); speak(S.why.text); }
  catch { if (mine !== ticket) return; S.why = { text: 'The chess engine could not start in this browser, so I cannot compare squares.', spots: [] }; draw(); }
};
const hop = d => { const w = S.why; w.k = Math.max(1, Math.min(w.pick.steps.length, w.k + d)); draw(); speak(asideWords()); };
$('ap').onclick = () => hop(-1); $('an').onclick = () => hop(1);
$('ax').onclick = () => { S.why.pick = null; try { self.speechSynthesis?.cancel(); } catch {} draw(); };
for (const c of 'wb') $('a' + c).onclick = () => { const w = S.why, s = w.pick.steps[w.k - 1]; enter(s.fen, c, w.k > 1 ? 'After ' + s.san : 'What about ' + w.pick.to); };
const words = () => S.step > 1 ? film().line.steps[S.step - 1].text : film().intro;
$('prev').onclick = () => { stop(); go(S.step - 1); speak(words()); };
$('next').onclick = () => { stop(); go(S.step + 1); speak(`${words()} ${$('endw').textContent}`); };
addEventListener('keydown', e => {
  if (S.act && !$('dlg').open && !atHome) { const f = /^Arrow(Left|Right)$/.test(e.key) && S.act[e.key === 'ArrowLeft' ? 'prev' : 'next']; if (f) { e.preventDefault(); f(); } return; }
  if (atHome || $('dlg').open || S.edit || S.asking || S.guess || !S.x || S.busy || !/^Arrow(Left|Right)$/.test(e.key)) return;
  e.preventDefault(); if (S.why?.pick) return hop(e.key === 'ArrowRight' ? 1 : -1);
  stop(); go(S.step + (e.key === 'ArrowRight' ? 1 : -1)); speak(words());
});
$('voice').onclick = () => { voiceOn = !voiceOn; $('voice').setAttribute('aria-pressed', voiceOn); try { localStorage.voice = voiceOn ? 1 : ''; } catch {} if (!voiceOn) stop(); else speak(S.act ? S.act.text : S.x && !S.asking && !S.guess ? `${S.x.title} ${S.x.why}` : $('why').textContent); draw(); };

/* ---------- showing an answer ---------- */
function show(raw, x, more = {}) {
  stop(); Object.assign(S, { raw, x, fen: raw.fen, you: x.you, movie: 0, step: 1, asking: false, sel: null, busy: '', edit: null, act: null, said: '' }, more);
  S.guess = more.at != null || x.me === x.you && !(more.ex >= 0) ? guessOf(raw, x) : null; if (S.guess) S.step = S.guess.step; draw();
  speak(S.guess ? `${guessTitle(S.guess)} ${guessText(S.guess)}` : `${x.title} ${x.why}`);
}
function example(i) { stopGame(); const r = EXAMPLES[i].raw; show(r, C.explain(r), { ex: i, game: null, at: -1, path: [], last: null, ret: null }); }
function stopGame() { if (S.game) { S.game.off = true; Engine.clear(); } }

/* tap a piece, tap a square */
function tap(sq) {
  if (S.act) return tapAct(sq);
  if (S.edit) return place(sq);
  if (S.busy) return;
  if (S.why) { const z = S.why.spots?.find(q => q.to === sq); if (z) { S.why.pick = z; S.why.k = 1; draw(); speak(`What about ${z.to}? ${z.text}`); if (innerWidth < 700) $('aside').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); } return; }
  const at = new Chess(S.fen), p = at.get(sq);
  if (!S.asking) return;                                 // an explanation is showing; "Try a different move" opens the board
  if (S.sel) {
    const m = at.moves({ square: S.sel, verbose: true }).filter(z => z.to === sq);
    if (m.length) { const u = (m.find(z => z.promotion === 'q') || m[0]); return judge(S.fen, u.from + u.to + (u.promotion || '')); }
  }
  S.sel = p && p.color === at.turn() && S.sel !== sq ? sq : null; draw();
}
$('try').onclick = () => { stop(); S.asking = !S.asking; S.step = S.asking ? 0 : 1; S.movie = 0; S.sel = null; draw(); };

/* ---------- playing on from any position ---------- */
// The position on the board right now
const shown = () => { const m = film(); return S.step ? m.line.steps[S.step - 1].fen : m.from; };
const label = () => { const m = film(); return S.step ? 'After ' + m.line.steps[S.step - 1].san : 'Before ' + m.line.steps[0].san; };
const frozen = () => ({ ...S, why: S.why?.spots ? { ...S.why } : null, side: false, sel: null, busy: '' });
async function enter(fen, you, name) {
  const from = frozen(), path = S.path.slice();
  if (path.length) path[path.length - 1] = { ...path[path.length - 1], s: from };
  else if (S.x) path.push({ label: S.ex >= 0 ? 'Scenario' : S.at >= 0 ? `Your game, ${S.game.list[S.at].no} ${S.game.list[S.at].san}` : 'Start', s: from });
  path.push({ label: name, s: null });
  stop(); Object.assign(S, { x: null, raw: null, fen, you, asking: true, sel: null, step: 0, movie: 0, last: null, path, edit: null, act: null });
  const c = new Chess(fen);
  if (c.turn() !== you) {
    S.busy = `${side(c.turn())} is thinking of the best move.`; draw(); const mine = ticket;
    try {
      const raw = await C.analyse(now(), fen, null, { onDeep: further(`${side(c.turn())} has a close choice, so Stockfish is looking further ahead.`) });
      if (mine !== ticket) return;
      const x = C.explain(raw, you), st = x.movies[0].line.steps[0];
      if (new Chess(st.fen).isGameOver()) { show(raw, x); path[path.length - 1].s = frozen(); return; }
      Object.assign(S, { last: { raw, x, st }, fen: st.fen, busy: '' });
    } catch {
      if (mine !== ticket) return;
      S = from.x ? from : { ...frozen(), you: c.turn() }; draw(); $('why').textContent = 'The chess engine could not start in this browser, so I cannot play on from here.'; return;
    }
  }
  path[path.length - 1].s = frozen(); draw(); speak($('why').textContent);
}
function back(i) { const c = S.path[i]; if (!c.s) return; const path = S.path.slice(0, i + 1); stop(); S = { ...c.s, game: S.game, path }; draw(); }
$('snap').onclick = () => { S.side = true; try { self.speechSynthesis?.cancel(); } catch {} draw(); };
$('sx').onclick = () => { S.side = false; draw(); };
$('sw').onclick = () => enter(shown(), 'w', label()); $('sb').onclick = () => enter(shown(), 'b', label());
$('keep').onclick = () => { const s = S.x.movies[0].line.steps[0]; enter(s.fen, S.you, 'After ' + s.san); };
$('swap').onclick = () => { const you = S.you === 'w' ? 'b' : 'w'; enter(S.fen, you, 'Playing ' + side(you)); };
$('lastb').onclick = () => show(S.last.raw, S.last.x);
// swaps the waiting message when a close call needs the longer look
const further = t => { const mine = ticket; return () => { if (mine === ticket) { S.busy = t; draw(); } }; };
$('hint').onclick = () => judge(S.fen, null);

/* ---------- setting up a board ---------- */
const TOOLS = [['move', 'Move'], ...'kqrbnp'.split('').map(p => ['w' + p]), ['x', 'Erase'], ...'kqrbnp'.split('').map(p => ['b' + p])];
$('brush').innerHTML = TOOLS.map(([k, t]) => `<button id="b_${k}" ${t ? '' : `class="pcb" aria-label="${side(k[0])} ${C.NAME[k[1]]}" style='background-image:${IMG[k]}'`}>${t || ''}</button>`).join('');
TOOLS.forEach(([k]) => $('b_' + k).onclick = () => { S.edit.brush = k; S.edit.from = null; draw(); });
function openEdit(fen, turn, you) {
  const prev = frozen(); stop(); const c = new Chess(); if (fen) c.load(fen + ' w - - 0 1', { skipValidation: true });
  S.edit = { c, turn: turn || 'w', brush: 'move', from: null, prev }; S.busy = ''; S.sel = null; if (you) S.you = you; $('eerr').textContent = ''; draw();
}
function drawEdit() {
  const E = S.edit; setPieces(E.c); $('arr').innerHTML = ''; $('top').innerHTML = $('bot').innerHTML = '';
  for (const [sq, b] of Object.entries(cells)) {
    const [a, c] = xy(sq), p = E.c.get(sq); b.style.left = a * 12.5 + '%'; b.style.top = c * 12.5 + '%';
    b.classList.remove('can', 'last', 'spot', 'pick'); b.classList.toggle('sel', E.from === sq);
    b.innerHTML = (a === 0 ? `<small class="r">${sq[1]}</small>` : '') + (c === 7 ? `<small class="f">${sq[0]}</small>` : '');
    b.setAttribute('aria-label', sq + (p ? `, ${side(p.color).toLowerCase()} ${C.NAME[p.type]}` : ', empty'));
  }
  face('think'); $('title').textContent = 'Set up your board'; $('why').textContent = 'Make any position, then play from it or ask for the best move.';
  for (const id of ['film', 'tabs', 'aside', 'tip', 'path', 'strip']) $(id).hidden = true;
  TOOLS.forEach(([k]) => $('b_' + k).setAttribute('aria-pressed', E.brush === k));
  for (const c of 'wb') { $('et' + c).setAttribute('aria-pressed', E.turn === c); $('ey' + c).setAttribute('aria-pressed', S.you === c); }
}
function put(sq, p) {                                    // a second king replaces the first one
  if (p.type === 'k') for (const k of S.edit.c.findPiece(p)) S.edit.c.remove(k);
  S.edit.c.remove(sq); S.edit.c.put(p, sq);
}
function place(sq) {
  const E = S.edit, p = E.c.get(sq); $('eerr').textContent = '';
  if (E.brush === 'move') {
    if (E.from) { if (E.from !== sq) { const q = E.c.get(E.from); E.c.remove(E.from); put(sq, q); } E.from = null; }
    else if (p) E.from = sq;
  } else if (E.brush === 'x' || p && p.color + p.type === E.brush) E.c.remove(sq);
  else put(sq, { color: E.brush[0], type: E.brush[1] });
  draw();
}
function setUpBoard() { if (!S.edit) openEdit(null, 'w', 'w'); }
// on a phone the board can be off screen after a button lower down
const toBoard = () => { if (innerWidth < 700) $('say').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); };
$('efull').onclick = () => { S.edit.c = new Chess(); S.edit.from = null; draw(); };
$('eclear').onclick = () => { S.edit.c.clear(); S.edit.from = null; if (S.edit.brush === 'move') S.edit.brush = 'wk'; draw(); };
for (const c of 'wb') { $('et' + c).onclick = () => { S.edit.turn = c; draw(); }; $('ey' + c).onclick = () => { S.you = c; draw(); }; }
$('ex_').onclick = () => { const p = S.edit.prev, G = S.game; if (p.x || p.asking) { S = { ...p, game: G, edit: null }; draw(); } else if (G) openMove(0); else example(0); };
const layout = () => S.edit.c.fen().split(' ')[0];
$('euse').onclick = () => {
  const E = S.edit, at = (sq, k) => { const p = E.c.get(sq); return p && p.color + p.type === k; };
  // a king and rook still on their home squares are allowed to castle
  const castle = (at('e1', 'wk') ? (at('h1', 'wr') ? 'K' : '') + (at('a1', 'wr') ? 'Q' : '') : '') + (at('e8', 'bk') ? (at('h8', 'br') ? 'k' : '') + (at('a8', 'br') ? 'q' : '') : '');
  let fen; try { fen = vet(`${layout()} ${E.turn} ${castle || '-'} - 0 1`); } catch (e) { $('eerr').textContent = e.message; return; }
  stopGame(); Object.assign(S, { ex: -1, x: null, raw: null, game: null, at: -1, path: [], last: null, ret: null }); enter(fen, S.you, 'My board'); toBoard();
};
const now = () => { const mine = ticket; return (f, o) => mine === ticket ? Engine.go(f, { ...o, now: true }) : Promise.reject(Error('stopped')); };
async function judge(fen, uci) {
  const you = S.you, keep = { ...S, sel: null }; stop(); S.sel = null; S.busy = 'Stockfish is looking ahead.'; draw();
  const mine = ticket;
  try { const raw = await C.analyse(now(), fen, uci, { onDeep: further('This one is close, so Stockfish is looking further ahead.') }); if (mine !== ticket) return; show(raw, C.explain(raw, you)); }
  catch { if (mine !== ticket) return; S = { ...keep, busy: '' }; draw(); $('why').textContent = 'The chess engine could not start in this browser. The examples still work.'; }
}

/* ---------- whole games ---------- */
// Is this a position the engine can work with? Returns a clean FEN or throws a message for the person.
function vet(fen) {
  const rows = fen.split(' ')[0], n = r => (rows.match(r) || []).length;
  if (n(/K/g) !== 1 || n(/k/g) !== 1) throw Error('Each side needs exactly one king.');
  if (/[pP]/.test(rows.split('/')[0] + rows.split('/')[7])) throw Error('A pawn cannot stand on the first or last row.');
  if (n(/P/g) > 8 || n(/p/g) > 8 || n(/[A-Z]/g) > 16 || n(/[a-z]/g) > 16) throw Error('One side has too many pieces. The most is 16, with up to 8 pawns.');
  let c; try { c = new Chess(fen); } catch { throw Error('That position is missing something. Check it and try again.'); }
  const foe = c.turn() === 'w' ? 'b' : 'w', k = c.findPiece({ type: 'k', color: foe })[0];
  if (c.attackers(k, c.turn()).length) throw Error(`${side(foe)}'s king could be taken right now, so it must be ${side(foe)}'s turn, or a piece is on the wrong square.`);
  if (c.isGameOver()) throw Error('The game is already over in that position, so there is no move to explain.');
  return c.fen();
}
// A file can hold many games. Each one starts with its [Event ...] style headers.
const games = t => t.replace(/^\uFEFF/, '').split(/\n\s*\n(?=\s*\[)/).map(x => x.trim()).filter(Boolean);
const tag = (g, k) => g.match(new RegExp(`\\[${k}\\s+"([^"]*)"`))?.[1] || '';
/* Reads moves one by one, so a plain list works and a mistake can be pointed at */
function moveList(text) {
  const start = tag(text, 'FEN'); let c; try { c = start ? new Chess(start) : new Chess(); } catch { throw Error('I could not read the starting position of that game.'); }
  let t = text.replace(/^\s*\[[^\]]*\]\s*$/gm, ' ').replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ');
  while (/\([^()]*\)/.test(t)) t = t.replace(/\([^()]*\)/g, ' ');
  t = t.replace(/\$\d+/g, ' ').replace(/(1-0|0-1|1\/2-1\/2|½-½|\*)/g, ' ').replace(/\b\d+\s*\.+/g, ' ').replace(/[♔♚]/g, 'K').replace(/[♕♛]/g, 'Q').replace(/[♖♜]/g, 'R').replace(/[♗♝]/g, 'B').replace(/[♘♞]/g, 'N').replace(/[♙♟]\uFE0E?/g, '').replace(/[–—]/g, '-');
  for (const w of t.split(/[\s,]+/)) {
    const m = w.replace(/[!?]+$/, '').replace(/^\.+/, ''); if (!m || /^(\d+|e\.?p\.?|\+|#)$/i.test(m)) continue;
    const tries = [m, m.replace(/0/g, 'O').toUpperCase().replace(/^(O-O(-O)?).*$/, '$1'), m[0].toUpperCase() + m.slice(1)];
    const u = m.toLowerCase().match(/^[nbrqk]?([a-h][1-8])[-x:]?([a-h][1-8])=?([qrbn])?[+#]?$/);
    if (!tries.some(q => { try { return !!c.move(q); } catch { return false; } }) && !(u && (() => { try { return !!c.move({ from: u[1], to: u[2], promotion: u[3] || 'q' }); } catch { return false; } })())) {
      const n = c.history().length;
      throw Error(n ? `I read ${n} ${n === 1 ? 'move' : 'moves'}, then got stuck on "${m.slice(0, 20)}" (${side(c.turn())}'s move ${c.moveNumber()}). Check that move and try again.` : `I could not read "${m.slice(0, 20)}" as a chess move. Paste a list such as e4 e5 Nf3 Nc6, or a PGN.`);
    }
  }
  return c;
}
function read(text) {
  text = text.trim(); if (!text) throw Error('Paste a game or choose a file first.');
  if (/^[1-8pnbrqk]+(\/[1-8pnbrqk]+){7}(\s|$)/i.test(text)) {
    const f = text.split(/\s+/); return { fen: vet([f[0], f[1] || 'w', f[2] || '-', f[3] || '-', f[4] || 0, f[5] || 1].join(' ')) };
  }
  const list = games(text); text = list[Math.min(list.length - 1, Math.max(0, +$('which').value || 0))];
  let c = new Chess();
  try { c.loadPgn(text); if (!c.history().length) throw 0; } catch { c = moveList(text); }
  const h = c.history({ verbose: true }); if (!h.length) throw Error('There are no moves in that game.');
  return { h };
}
function listGames(pick) {
  const l = games($('pgn').value); $('many').hidden = l.length < 2;
  $('which').innerHTML = ''; if (l.length > 1) l.slice(0, 300).forEach((g, i) => $('which').add(new Option(`${i + 1}. ${tag(g, 'White') || 'White'} against ${tag(g, 'Black') || 'Black'} ${tag(g, 'Date').replace(/\.\?\?/g, '')}`, i)));
  if (pick && l.length > pick) $('which').value = pick;
}
$('pgn').oninput = () => listGames();
$('file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; $('err').textContent = '';
  if (f.size > 3e6) { $('err').textContent = 'That file is too big. Try a file with fewer games.'; return; }
  $('pgn').value = await f.text(); listGames();
};
const setKid = c => { kid = c; $('asw').setAttribute('aria-pressed', c === 'w'); $('asb').setAttribute('aria-pressed', c === 'b'); };
$('asw').onclick = () => setKid('w'); $('asb').onclick = () => setKid('b');
function addGame() { stop(); $('err').textContent = ''; $('dlg').showModal(); }
$('x').onclick = () => $('dlg').close();
$('sample').onclick = () => { $('pgn').value = SAMPLE; listGames(); setKid('w'); $('err').textContent = ''; };
$('go').onclick = () => {
  let g; try { g = read($('pgn').value); } catch (e) { $('err').textContent = e.message; return; }
  $('dlg').close(); stopGame();
  if (g.fen) { stop(); Object.assign(S, { ex: -1, x: null, raw: null, fen: g.fen, you: kid, sel: null, game: null, at: -1, busy: '', step: 0, movie: 0, path: [], last: null, act: null, ret: null }); enter(g.fen, kid, 'Start'); return; }
  const pgn = games($('pgn').value)[+$('which').value || 0] || '', names = ['White', 'Black'].map(k => tag(pgn, k)), hist = g.h.map(m => m.lan);
  const old = Games.all().find(x => x.you === kid && x.hist.join() === hist.join()), won = tag(pgn, 'Result');
  review(g.h, kid, $('pgn').value === SAMPLE ? null : (old || Games.save({ id: newId(), you: kid, start: g.h[0].before, hist, vs: 'added', name: names[0] && names[1] ? names.join(' against ') : 'A game you added',
    result: won === '1/2-1/2' ? 'draw' : /^(1-0|0-1)$/.test(won) ? (won === '1-0') === (kid === 'w') ? 'win' : 'loss' : new Chess(g.h[g.h.length - 1].after).isCheckmate() ? g.h[g.h.length - 1].color === kid ? 'win' : 'loss' : '' })).id);
};
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
async function review(h, you, id = null) {
  const G = { off: false, id, you, list: h.map(m => ({ fen: m.before, uci: m.lan, san: m.san, color: m.color, no: m.before.split(' ')[5] })) };
  stop(); Object.assign(S, { ex: -1, x: null, raw: null, fen: G.list[0].fen, you, game: G, at: -1, asking: false, sel: null, step: 0, movie: 0, path: [], last: null, edit: null, act: null, ret: null, busy: 'Stockfish is looking at every move in the game. The first big moment opens as soon as I find it.' }); draw();
  const stored = id && await Cloud.review(id); if (G.off) return;
  if (stored?.length === h.length) G.list.forEach((z, i) => { if (!z.x && stored[i]?.played === z.uci) { z.old = true; z.raw = stored[i]; z.x = C.explain(z.raw, you); } });
  try {
    // Neighbouring moves share positions, so each search is kept and used twice
    const kept = new Map(), get = (fen, deep) => { const k = fen + deep; if (!kept.has(k)) kept.set(k, C.look(Engine.go, fen, { depth: deep ? 20 : 14, multipv: 2, ms: deep ? 1500 : 700 })); return kept.get(k); };
    for (const z of G.list) {
      if (!z.x) { const raw = await C.analyse(Engine.go, z.fen, z.uci, { get }); if (G.off) return; if (!z.x) { z.raw = raw; z.x = C.explain(raw, you); } }
      if (z.color === you && z.x.bad && z.x.grade !== 'soso') keepMistake(z.raw);
      // first real slip by the child opens by itself, unless they already picked a move
      if (S.at < 0 && S.busy && !atHome && !S.act && z.x.bad && z.x.grade !== 'soso' && z.color === you) openMove(G.list.indexOf(z)); else refresh();
    }
    if (id) { const n = g => G.list.filter(z => z.color === you && z.x.grade === g).length; Games.save({ id, slips: [n('blunder'), n('mistake')], tags: countTags(G.list, you), m: measure(G.list.map(z => z.raw), you) }); if (!G.list[0].old) Cloud.keepReview(id, G.list.map(z => z.raw)); refresh(); }
    if (S.at < 0 && S.busy && (atHome || S.act)) S.busy = '';
    else if (S.at < 0 && S.busy) openMove(G.list.findIndex(z => z.color === you) < 0 ? 0 : G.list.findIndex(z => z.color === you));
  } catch { if (!G.off) { G.failed = true; S.busy = ''; draw(); $('title').textContent = 'Engine asleep'; $('why').textContent = 'The chess engine could not start in this browser. The examples still work.'; } }
}
function refresh() { if (atHome || S.act) return; const l = $('moves').scrollLeft; draw(); $('moves').scrollLeft = l; }
$('flag').onclick = () => { const g = Games.get(S.game.id); Games.save({ id: g.id, reviewed: !g.reviewed }); refresh(); };
$('mine').onclick = () => { location.hash = 'games'; };
$('more_').onclick = () => resume(Games.get(S.game.id));
for (const [id, to] of [['gp', () => S.at - 1], ['gn', () => S.at + 1], ['gb', bigAfter]]) $(id).onclick = () => { openMove(to()); toBoard(); };
async function openMove(i) {
  const G = S.game, z = G.list[i], l = $('moves').scrollLeft; S.at = i; S.edit = null; S.act = S.ret = null; S.you = G.you;
  if (z.x) show(z.raw, z.x, { ex: -1, at: i, path: [], last: null });
  else { S.path = []; S.last = null; S.x = null; S.fen = z.fen; await judge(z.fen, z.uci); if (S.game === G && S.at === i && S.x) { z.raw = S.raw; z.x = S.x; } }
  $('moves').scrollLeft = l; const b = $('mv' + i), box = $('moves');
  if (b && (b.offsetLeft - box.offsetLeft < l || b.offsetLeft - box.offsetLeft + b.offsetWidth > l + box.clientWidth)) box.scrollLeft = b.offsetLeft - box.offsetLeft - box.clientWidth / 2;
}

