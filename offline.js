/* Standalone copy only: works without internet, lives on the Home Screen, and the grown-ups' corner under the menu. */
{
const say = (id, t) => { $(id).textContent = t; $(id).hidden = !t; };
const touch = /iPad|iPhone/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const icon = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const mb = n => Math.round(n / 1e6);
if (touch && !icon) $('addhome').hidden = false;

/* ---------- backup ---------- */
const lots = () => Games.all().length + store.get('solved', []).length;
function told() {
  const at = store.get('backupAt', 0), old = lots() > 9 && Date.now() - at > 14 * 864e5;
  say('bk', at ? `Last backup: ${when(at).day}.` : 'No backup made yet.'); $('due').hidden = !old;
}
const made = () => { store.put('backupAt', Date.now()); told(); };
$('bsave').onclick = async () => {
  const d = new Date(), name = `chess-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`, file = new File([Backup.make()], name, { type: 'application/json' });
  if (touch && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); made(); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); made();
};
$('bfile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const a = [Games.all().length, store.get('solved', []).length];
  try { Backup.bring(await f.text()); const b = [Games.all().length - a[0], store.get('solved', []).length - a[1]]; draw(); told();
    say('bmsg', Cloud.state() === 'no' ? 'This device has no room to save that backup.' : `Done. Added ${b[0]} ${b[0] === 1 ? 'game' : 'games'} and ${b[1]} solved ${b[1] === 1 ? 'puzzle' : 'puzzles'} that were not here yet.`); }
  catch { say('bmsg', 'That file is not a backup from this app. Nothing was changed.'); }
};
document.addEventListener('visibilitychange', told); addEventListener('hashchange', told); told();
navigator.storage?.persist?.().catch(() => {});

/* ---------- no internet needed ---------- */
const CACHE = 'why-that-move';
if (!('serviceWorker' in navigator && self.caches)) say('off', 'This browser cannot keep the app for use without internet.');
else {
  const sw = navigator.serviceWorker; let swap = false, going = false, files = null;
  sw.addEventListener('controllerchange', () => { if (swap) location.reload(); });
  const fresh = w => { swap = true; w.postMessage('go'); };
  sw.register('sw.js', { updateViaCache: 'none' }).then(async r => {
    if (r.waiting && sw.controller) return fresh(r.waiting);              // a newer version came in last time: switch now, before anyone plays
    r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && sw.controller) say('upd', 'A newer version is ready. It starts the next time you open the app.'); if (w.state === 'redundant' && !sw.controller) say('off', 'The app could not be kept for use without internet. Open it again while online.'); }); });
    await sw.ready; if (!sw.controller) await new Promise(ok => sw.addEventListener('controllerchange', ok, { once: true }));
    await count();
  }).catch(() => say('off', 'The app could not be kept for use without internet. Open it again while online.'));

  async function left() {                                                 // the parts not on this device yet
    files ||= await (await fetch('files.json')).json();
    const c = await caches.open(CACHE), have = new Set((await c.keys()).map(k => { const u = new URL(k.url); return u.pathname + u.search; }));
    return files.filter(f => !have.has(new URL(`${f[0]}?h=${f[1]}`, document.baseURI).pathname + `?h=${f[1]}`));
  }
  async function count() {
    const l = await left(), n = l.reduce((a, f) => a + f[2], 0), all = !l.length;
    say('off', all ? 'Everything is on this device, so it all works without internet.' : 'Works without internet: the puzzle stream, openings, playing the computer, explaining moves and saved games. Puzzles by theme need internet the first time, unless you download them.');
    $('all').hidden = all; $('all').textContent = `Download all puzzles (${mb(n)} MB)`;
  }
  $('all').onclick = async () => {
    if (going) { going = false; return; } going = true; $('all').textContent = 'Pause';
    let lock = null, bad = ''; try { lock = await navigator.wakeLock?.request('screen'); } catch {}
    const l = await left(), total = files.reduce((a, f) => a + f[2], 0); let done = total - l.reduce((a, f) => a + f[2], 0);
    const show = () => say('dl', `${mb(done)} of ${mb(total)} MB. Keep this page open.`); show();
    await Promise.all([0, 1, 2, 3].map(async () => { while (going && l.length) { const f = l.shift();
      try { const r = await fetch(f[0]); if (!r.ok) throw Error('net'); await r.arrayBuffer(); done += f[2]; show(); }       // the service worker keeps what it fetches
      catch { bad = 'The download stopped. Check your internet, then press the button to carry on.'; going = false; } } }));
    going = false; lock?.release?.(); await count(); say('dl', bad || (l.length ? 'Paused. Press the button to carry on.' : ''));
    if (!bad && !l.length && !$('all').hidden) say('dl', 'Some parts did not fit on this device. Free up some space and try again.');
  };
}
}
