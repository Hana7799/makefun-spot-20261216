// Headless playtest + staged screenshots via CDP. No dependencies:
// Node's global WebSocket speaks to chrome-headless-shell directly.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const CHROME = process.env.CHROME || `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell`;
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.jpg':'image/jpeg' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = resolve(join(root, 'game', normalize(p)));
  if (!file.startsWith(join(root, 'game') + sep) || !existsSync(file) || !statSync(file).isFile()){ res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const chrome = spawn(CHROME, ['--headless', '--disable-gpu', '--no-sandbox',
  '--remote-debugging-port=0', '--window-size=1280,720', 'about:blank'],
  { stdio: ['ignore', 'pipe', 'pipe'] });
let wsUrl = '';
await new Promise((res2, rej) => {
  const to = setTimeout(() => rej(new Error('chrome start timeout')), 20000);
  chrome.stderr.on('data', d => {
    const m = String(d).match(/DevTools listening on (ws:\/\/\S+)/);
    if (m){ wsUrl = m[1]; clearTimeout(to); res2(); }
  });
});
// browser-level WS -> create target
function connect(url){
  return new Promise((res2, rej) => {
    const ws = new WebSocket(url); let id = 0; const pending = new Map(); const events = [];
    ws.onmessage = e => {
      const msg = JSON.parse(e.data);
      if (msg.id && pending.has(msg.id)){ pending.get(msg.id)(msg); pending.delete(msg.id); }
      else events.push(msg);
    };
    ws.onerror = rej;
    ws.onopen = () => res2({ ws, events,
      send(method, params = {}){ return new Promise(r => { const i = ++id; pending.set(i, r);
        ws.send(JSON.stringify({ id: i, method, params })); }); } });
  });
}
const browser = await connect(wsUrl);
const { result: { targetId } } = await browser.send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId } } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
// session-scoped send
let sid = 1000; const sp = new Map(); const pageEvents = [];
browser.ws.addEventListener('message', e => {
  const msg = JSON.parse(e.data);
  if (msg.sessionId === sessionId){
    if (msg.id && sp.has(msg.id)){ sp.get(msg.id)(msg); sp.delete(msg.id); }
    else pageEvents.push(msg);
  }
});
const send = (method, params = {}) => new Promise(r => { const i = ++sid; sp.set(i, r);
  browser.ws.send(JSON.stringify({ id: i, sessionId, method, params })); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = [];
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

async function goto(url){
  await send('Page.navigate', { url });
  for (let i = 0; i < 60; i++){
    await sleep(150);
    const r = await ev('!!window.__DT');
    if (r === true) break;
  }
  await sleep(450);
}
async function ev(expr){
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result?.result?.value;
}
async function click(x, y){
  for (const type of ['mousePressed', 'mouseReleased'])
    await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  await sleep(160);
}
async function key(k, code){
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: code || k });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: code || k });
  await sleep(120);
}
const results = [];
function check(name, ok, extra = ''){ results.push({ name, ok: !!ok, extra }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${extra}`); }

// ---- audit ----
await goto(base + '/');
const audit = await ev('window.__DT.audit()');
console.log('AUDIT', JSON.stringify(audit));
check('audit 48 scenes', audit.scenes === 48);
check('audit 478 diffs', audit.totalDiffs === 478 && audit.declared === 478);
check('audit 14 types used', audit.typesUsed === 14, JSON.stringify(audit.typeCounts));
check('audit lie valid every scene', audit.liesOk);
check('title screen', await ev('window.__DT.G.screen') === 'title');

// ---- casebook map card click ----
let pos = await ev("window.__DT.buttonPos('OPEN THE CASEBOOK')");
await click(pos.x, pos.y);
check('casebook opens', await ev('window.__DT.G.screen') === 'casebook');
pos = await ev("window.__DT.buttonPos('Tea for Two')");
await click(pos.x, pos.y);
check('map card starts scene', await ev('window.__DT.G.screen') === 'play');
check('scene has 5 diffs', await ev('window.__DT.G.play.comp.diffs.length') === 5);

// ---- find + wrong click ----
pos = await ev('window.__DT.diffScreenPos(0)');
await click(pos.x, pos.y);
check('find registers', await ev('window.__DT.G.play.found.size') === 1);
const scoreAfterFind = await ev('window.__DT.G.play.score');
// wrong click: far corner of left panel away from diffs (verify via engine)
const wrongPos = await ev(`(()=>{ const p=window.__DT.G.play;
  for(let y=130;y<480;y+=24) for(let x=60;x<600;x+=24){
    let ok=true; for(const d of p.comp.diffs){ const q=window.__DT.diffScreenPos(d.id);
      if(Math.hypot(x-q.x,y-q.y)<70) ok=false; }
    if(ok) return {x,y}; } return null; })()`);
await click(wrongPos.x, wrongPos.y);
check('wrong click penalised', await ev('window.__DT.G.play.wrong') === 1 &&
  await ev('window.__DT.G.play.score') < scoreAfterFind);

// ---- hint tiers + lens ----
await ev('window.__DT.useHint()');
check('hint tier 1 quadrant', await ev('window.__DT.G.play.hintTier') === 1);
await key('h', 'KeyH');
check('hint tier 2 row (H key)', await ev('window.__DT.G.play.hintTier') === 2);
await key('m', 'KeyM');
check('lens on (M key)', await ev('window.__DT.G.play.lens') === true);
await key('m', 'KeyM');
check('lens off', await ev('window.__DT.G.play.lens') === false);

// ---- blink comparator: hold B shows original, release snaps back ----
await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'b', code: 'KeyB' });
await sleep(200);
check('blink hold B on', await ev('window.__DT.G.play.blinkHold') === true);
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'b', code: 'KeyB' });
await sleep(150);
check('blink release off', await ev('window.__DT.G.play.blinkHold') === false);
pos = await ev("window.__DT.buttonPos('BLINK A/B')");
await click(pos.x, pos.y);
check('blink auto-flip toggles', await ev('window.__DT.G.play.blinkAuto') === true);
await click(pos.x, pos.y);
check('blink auto-flip off', await ev('window.__DT.G.play.blinkAuto') === false);

// ---- accuse the lie ----
const lieIdx = await ev('window.__DT.G.play.comp.claims.findIndex(c=>c.lie)');
pos = await ev("window.__DT.buttonPos('ACCUSE THE LIE')");
await click(pos.x, pos.y);
check('accuse armed', await ev('window.__DT.G.play.accuseArmed') === true);
pos = await ev(`window.__DT.claimPos(${lieIdx})`);
const beforeAccuse = await ev('window.__DT.G.play.score');
await click(pos.x, pos.y);
check('lie caught +300', await ev('window.__DT.G.play.lieCaught') === true &&
  await ev('window.__DT.G.play.score') === beforeAccuse + 300);

// ---- pause ----
await key('p', 'KeyP');
check('pause', await ev('window.__DT.G.paused') === true);
await key('p', 'KeyP');
check('resume', await ev('window.__DT.G.paused') === false);

// ---- keyboard reticle find ----
pos = await ev('window.__DT.diffScreenPos(1)');
await ev(`window.__DT.G.cursor={x:${pos.x - 36},y:${pos.y - 108}}; window.__DT.G.useCursor=true`);
await key('Enter', 'Enter');
check('keyboard Enter finds', await ev('window.__DT.G.play.found.size') === 2);

// ---- clear the scene ----
await ev(`(()=>{ const p=window.__DT.G.play;
  for(const d of p.comp.diffs) if(!p.found.has(d.id)){ const q=window.__DT.diffScreenPos(d.id); window.__DT.handleClick(q.x,q.y); } })()`);
await sleep(200);
check('scene cleared', await ev('window.__DT.G.play.cleared') === true);
check('stars saved', await ev('(window.__DT.save().stars[0]||0) >= 1'));
check('unlock advanced', await ev('window.__DT.save().unlocked') >= 2);

// ---- all 7 modes boot + find ----
for (const mode of ['casebook','daily','endless','blitz','zen','interrogation','coldcase']){
  await ev(`window.__DT.startMode('${mode}')`); await sleep(200);
  const n = await ev('window.__DT.G.play.comp.diffs.length');
  pos = await ev('window.__DT.diffScreenPos(0)');
  await click(pos.x, pos.y);
  const found = await ev('window.__DT.G.play.found.size');
  check(`mode ${mode} boots (${n} diffs) + find`, found >= 1);
  if (mode === 'coldcase') check('cold case exactly 12 diffs / 75s', n === 12);
  if (mode === 'interrogation'){
    await ev('window.__DT.useHint()');
    check('interrogation hint blocked', await ev('window.__DT.G.play.hintTier') === 0);
  }
}
// cold case wrong click -10s
await ev("window.__DT.startMode('coldcase')"); await sleep(150);
const t0 = await ev('window.__DT.G.play.timeLeft');
const wp2 = await ev(`(()=>{ const p=window.__DT.G.play;
  for(let y=130;y<480;y+=24) for(let x=60;x<600;x+=24){
    let ok=true; for(const d of p.comp.diffs){ const q=window.__DT.diffScreenPos(d.id);
      if(Math.hypot(x-q.x,y-q.y)<70) ok=false; }
    if(ok) return {x,y}; } return null; })()`);
await click(wp2.x, wp2.y);
const t1 = await ev('window.__DT.G.play.timeLeft');
check('cold case wrong click -10s', t0 - t1 >= 9.5, `${t0.toFixed(1)} -> ${t1.toFixed(1)}`);

// ---- journal / trophies / help render ----
await ev("window.__DT.G.screen='journal'"); await sleep(250);
check('journal witnesses', await ev('window.__DT.G.screen') === 'journal');
await ev("window.__DT.G.journalTab='ledger'"); await sleep(200);
await ev("window.__DT.G.journalTab='postcards'"); await sleep(200);
await ev("window.__DT.G.screen='trophies'"); await sleep(250);
check('trophies render', await ev('window.__DT.G.screen') === 'trophies');
await ev("window.__DT.G.screen='help'"); await sleep(250);
check('help renders', await ev('window.__DT.G.screen') === 'help');

// ---- save persists across reload ----
const foundTotal = await ev('window.__DT.save().foundTotal');
await goto(base + '/');
check('save persists', await ev('window.__DT.save().foundTotal') === foundTotal && foundTotal > 0,
  `foundTotal=${foundTotal}`);

// ---- screenshots ----
mkdirSync(join(root, 'screenshots'), { recursive: true });
const shots = [['cover', '1-cover.jpg'], ['casebook', '2-casebook.jpg'],
  ['journal', '3-journal.jpg'], ['accuse', '4-accuse.jpg']];
for (const [name, file] of shots){
  await goto(`${base}/?shot=${name}`);
  await sleep(700);
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82,
    clip: { x: 0, y: 0, width: 1280, height: 720, scale: 1 }, captureBeyondViewport: false });
  const buf = Buffer.from(r.result.data, 'base64');
  writeFileSync(join(root, 'screenshots', file), buf);
  console.log(`SHOT ${file} ${buf.length} bytes`);
  check(`shot ${name} <256KiB`, buf.length < 262144, `${buf.length}B`);
}

// ---- page errors ----
for (const e of pageEvents){
  if (e.method === 'Runtime.exceptionThrown') errors.push(JSON.stringify(e.params).slice(0, 300));
  if (e.method === 'Log.entryAdded' && e.params.entry.level === 'error') errors.push(e.params.entry.text);
  if (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') errors.push('console.error');
}
check('zero page errors', errors.length === 0, errors.join(' | '));

const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
chrome.kill(); server.close();
process.exit(failed.length ? 1 : 0);
