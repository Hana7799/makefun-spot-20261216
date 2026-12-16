// DOUBLETAKE — THE WITNESS LIES
// 48 scenes · 478 differences · 14 ways to lie · 7 modes · accuse the lie.
// Every scene pair comes with a witness statement: three claims, exactly one
// of them a lie about a real difference. Spot the slips, then accuse the lie.
import { CHAPTERS, SCENES, WITNESSES, MODES, TROPHIES, MUTATIONS, PROP_KINDS, CHAPTER_PROPS, LABELS, TOTAL_DIFFS } from './data.js';
import { drawProp, PALETTE } from './props.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
let viewScale = 1, viewOX = 0, viewOY = 0;
function resize(){
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  viewScale = Math.min(canvas.width / W, canvas.height / H);
  viewOX = (canvas.width - W * viewScale) / 2; viewOY = (canvas.height - H * viewScale) / 2;
}
addEventListener('resize', resize); resize();

// ---------- deterministic rng ----------
function rng(seed){ let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0;
  let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hashStr = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
function shuffled(arr, r){ const a = [...arr]; for (let i = a.length - 1; i > 0; i--){ const j = (r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- save ----------
const SAVE_KEY = 'doubletake-witness-lies-v3';
const freshSave = () => ({ stars:{}, unlocked:1, foundTotal:0, lies:0, flawless:0, trophies:[],
  daily:{date:'', streak:0, plays:0}, seenTypes:{}, lensFinds:0, zenClears:0, endlessClears:0,
  blitzBest:0, interrogationLies:0, coldClears:0, witnessCaught:[], sound:true,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, bestCombo:0 });
let save = freshSave();
try { const raw = localStorage.getItem(SAVE_KEY); if (raw) save = { ...freshSave(), ...JSON.parse(raw) }; } catch(e){}
function persist(){ try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch(e){} }

// ---------- scene composition (one composed scene feeds both panels) ----------
const PANEL = { w: 588, h: 392 };
function compose(sceneIdx, seedSalt = 0){
  const scene = SCENES[sceneIdx], chapter = (sceneIdx / 6) | 0;
  const r = rng(hashStr('doubletake-' + sceneIdx) + seedSalt * 7919);
  const propCount = Math.min(30, scene.diffs + 17);
  // Dress the scene from its own chapter's world first, then fill from the
  // full catalogue — a parlour reads as a parlour, a pier as a pier.
  const themed = shuffled(CHAPTER_PROPS[chapter], r);
  const rest = shuffled(PROP_KINDS.filter(k => !themed.includes(k)), r);
  const kinds = [...themed, ...rest].slice(0, propCount);
  const slots = [];
  for (let row = 0; row < 5; row++) for (let col = 0; col < 6; col++)
    slots.push({ x: 58 + col * 95 + (r() - .5) * 26, y: 52 + row * 74 + (r() - .5) * 18 });
  const placed = shuffled(slots, r);
  const props = kinds.map((kind, i) => ({ kind, x: placed[i].x, y: placed[i].y,
    s: 0.72 + r() * 0.34, color: PALETTE[(r() * PALETTE.length) | 0], seed: (r() * 997) | 0,
    label: LABELS[(r() * LABELS.length) | 0] }));
  const order = shuffled(props.map((_, i) => i), r);
  const targets = order.slice(0, scene.diffs);
  const bystanders = order.slice(scene.diffs);
  const diffs = targets.map((pi, i) => {
    const type = MUTATIONS[(i * 5 + sceneIdx * 3) % MUTATIONS.length][0];
    const d = { id: i, prop: pi, type, partner: -1, altLabel: LABELS[(props[pi].seed + 5) % LABELS.length],
      pattern: i % 2 ? 'dots' : 'stripes', restless: false };
    if (type === 'swapped'){
      let best = bystanders[0], bd = 1e9;
      for (const b of bystanders){ const dist = Math.hypot(props[b].x - props[pi].x, props[b].y - props[pi].y);
        if (dist < bd){ bd = dist; best = b; } }
      d.partner = best;
    }
    return d;
  });
  if (chapter >= 5){ // one restless, drifting difference in the late chapters
    const cand = diffs.find(d => !['swapped','vanished'].includes(d.type)) || diffs[0];
    if (cand) cand.restless = true;
  }
  // witness statement: two true claims + exactly one lie about a real difference
  const claimIdx = shuffled(diffs.map(d => d.id), r).slice(0, 3);
  const lieDiff = diffs[claimIdx[0]];
  const wrongTypes = MUTATIONS.map(m => m[0]).filter(t => t !== lieDiff.type);
  const lieType = wrongTypes[(r() * wrongTypes.length) | 0];
  const phrase = t => MUTATIONS.find(m => m[0] === t)[1];
  const claims = shuffled([
    { diffId: lieDiff.id, lie: true, text: `The ${props[lieDiff.prop].kind} ${phrase(lieType)}.` },
    { diffId: claimIdx[1], lie: false, text: `The ${props[diffs[claimIdx[1]].prop].kind} ${phrase(diffs[claimIdx[1]].type)}.` },
    { diffId: claimIdx[2], lie: false, text: `The ${props[diffs[claimIdx[2]].prop].kind} ${phrase(diffs[claimIdx[2]].type)}.` },
  ], r);
  return { sceneIdx, scene, chapter, props, diffs, claims, witness: WITNESSES[CHAPTERS[chapter].witness] };
}
function audit(){
  const typeCounts = {}; let total = 0, liesOk = true;
  for (let i = 0; i < SCENES.length; i++){
    const c = compose(i); total += c.diffs.length;
    for (const d of c.diffs) typeCounts[d.type] = (typeCounts[d.type] || 0) + 1;
    const lies = c.claims.filter(x => x.lie);
    if (lies.length !== 1 || !c.diffs[lies[0].diffId]) liesOk = false;
    if (new Set(c.props.map(p => p.kind)).size !== c.props.length) liesOk = false;
  }
  return { scenes: SCENES.length, totalDiffs: total, declared: TOTAL_DIFFS, typeCounts,
    typesUsed: Object.keys(typeCounts).length, liesOk, propKinds: PROP_KINDS.length };
}

// ---------- audio (synth, no assets) ----------
let actx = null;
function tone(freq, dur = 0.12, type = 'sine', gain = 0.08, when = 0){
  if (!save.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + when;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
  } catch(e){}
}
const sfx = {
  find: c => { tone(660 + c * 60, .14, 'triangle', .1); tone(990 + c * 60, .18, 'sine', .07, .06); },
  wrong: () => tone(160, .22, 'sawtooth', .05),
  lie: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .2, 'triangle', .09, i * .09)),
  fail: () => [392, 330, 262].forEach((f, i) => tone(f, .2, 'triangle', .07, i * .1)),
  click: () => tone(440, .06, 'sine', .04),
  clear: () => [523, 587, 659, 784, 1046].forEach((f, i) => tone(f, .26, 'triangle', .09, i * .1)),
};

// ---------- game state ----------
const G = {
  screen: 'title', chapterTab: 0, journalTab: 'witnesses', buttons: [],
  mouse: { x: 640, y: 360 }, cursor: { x: 300, y: 200 }, useCursor: false,
  play: null, toast: '', toastUntil: 0, paused: false, helpFrom: 'title', t0: performance.now(),
};
function toast(msg){ G.toast = msg; G.toastUntil = performance.now() + 3400; statusEl.textContent = msg; }
function award(id){
  if (save.trophies.includes(id)) return;
  save.trophies.push(id); persist();
  const t = TROPHIES.find(x => x.id === id);
  if (t) toast('🏆 Trophy: ' + t.name);
}
function checkTrophies(){
  const stars = Object.values(save.stars).reduce((a, b) => a + b, 0);
  const cleared = Object.keys(save.stars).length;
  const cond = [
    save.foundTotal >= 1, save.foundTotal >= 10, save.foundTotal >= 50, save.foundTotal >= 100,
    save.foundTotal >= 200, save.foundTotal >= TOTAL_DIFFS,
    save.lies >= 1, save.lies >= 10, save.lies >= 25, save.witnessCaught.length >= 8,
    save.flawless >= 1, save.flawless >= 5, save.bestCombo >= 3, save.bestCombo >= 5,
    false, save.lensFinds >= 10, cleared >= 6, cleared >= 24, cleared >= 48, stars >= 144,
    save.daily.plays >= 3, save.daily.streak >= 7, save.blitzBest > 0, save.blitzBest >= 20,
    save.coldClears >= 1, save.interrogationLies >= 1, save.zenClears >= 3, save.endlessClears >= 5,
    false, false, new Date().getHours() < 5,
    (save.seenTypes.recoloured || 0) >= 1, (save.seenTypes.haloed || 0) >= 1,
    (save.seenTypes.shadowed || 0) >= 1, (save.seenTypes.doubled || 0) >= 1, false,
  ];
  cond.forEach((ok, i) => { if (ok) award('t' + i); });
}

// ---------- play session ----------
function startPlay(mode, sceneIdx, salt = 0){
  let comp = compose(sceneIdx, salt);
  if (mode === 'coldcase'){ // exactly 12 differences on the clock
    comp = { ...comp, diffs: comp.diffs.slice(0, 12) };
    comp.claims = comp.claims.map(cl => cl.diffId < 12 ? cl
      : { ...cl, diffId: 0, text: cl.text });
    // rebuild a valid statement from the trimmed set
    const lie = comp.diffs[0];
    const wrong = MUTATIONS.map(m => m[0]).find(t => t !== lie.type);
    const phrase = t => MUTATIONS.find(m => m[0] === t)[1];
    comp.claims = [
      { diffId: 1, lie: false, text: `The ${comp.props[comp.diffs[1].prop].kind} ${phrase(comp.diffs[1].type)}.` },
      { diffId: 0, lie: true, text: `The ${comp.props[lie.prop].kind} ${phrase(wrong)}.` },
      { diffId: 2, lie: false, text: `The ${comp.props[comp.diffs[2].prop].kind} ${phrase(comp.diffs[2].type)}.` },
    ];
  }
  G.play = { mode, comp, sceneIdx, salt, found: new Set(), score: G.play?.carryScore || 0,
    combo: 0, bestCombo: 0, wrong: 0, hints: 0, hintTier: 0, hintDiff: -1, hintUntil: 0,
    lens: false, blinkHold: false, blinkAuto: false, blinkFlips: 0,
    accuseArmed: false, accused: -1, lieCaught: false, banner: '', bannerUntil: 0,
    elapsed: 0, timeLeft: mode === 'blitz' ? 90 : mode === 'coldcase' ? 75 : Infinity,
    marks: [], cleared: false, scenesDone: G.play?.scenesDone || 0, findsRun: G.play?.findsRun || 0,
    startedAt: performance.now(), firstFindAt: 0 };
  G.screen = 'play'; G.paused = false;
  statusEl.textContent = `${comp.scene.name}: find ${comp.diffs.length} differences, then accuse the lie.`;
}
function startMode(mode){
  if (G.play){ G.play.carryScore = 0; G.play.scenesDone = 0; G.play.findsRun = 0; }
  const today = new Date().toISOString().slice(0, 10);
  if (mode === 'daily'){
    const idx = hashStr('daily-' + today) % SCENES.length;
    if (save.daily.date !== today){
      const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      save.daily.streak = save.daily.date === yesterday ? save.daily.streak + 1 : 1;
      save.daily.date = today; save.daily.plays++; persist();
    }
    startPlay('daily', idx, hashStr(today) % 1000);
  } else if (mode === 'coldcase'){
    const pool = SCENES.map((s, i) => i).filter(i => SCENES[i].diffs >= 12);
    startPlay('coldcase', pool[(Math.random() * pool.length) | 0]);
  } else if (mode === 'endless' || mode === 'blitz' || mode === 'zen' || mode === 'interrogation'){
    startPlay(mode, (Math.random() * SCENES.length) | 0, (Math.random() * 999) | 0);
  } else startPlay('casebook', Math.min(save.unlocked - 1, 47));
  checkTrophies();
}
const comboMult = p => Math.min(5, 1 + Math.floor(p.combo / 3));
function driftOffset(d, now){
  if (!d.restless || save.reduced) return { x: 0, y: 0 };
  const t = now / 900;
  return { x: Math.sin(t) * 16, y: Math.cos(t * 1.3) * 10 };
}
function diffPos(p, d, now){
  const prop = p.comp.props[d.prop], dr = driftOffset(d, now);
  return { x: prop.x + dr.x, y: prop.y + dr.y };
}
function panelClick(sx, sy){
  const p = G.play; if (!p || p.cleared || G.paused) return;
  const now = performance.now();
  let best = null, bd = 52; // generous hit radius
  for (const d of p.comp.diffs){
    if (p.found.has(d.id)) continue;
    const pos = diffPos(p, d, now);
    let dist = Math.hypot(sx - pos.x, sy - pos.y);
    if (d.type === 'swapped' && d.partner >= 0){
      const q = p.comp.props[d.partner];
      dist = Math.min(dist, Math.hypot(sx - q.x, sy - q.y));
    }
    if (dist < bd){ bd = dist; best = d; }
  }
  if (best){
    p.found.add(best.id); p.combo++; p.bestCombo = Math.max(p.bestCombo, p.combo);
    save.bestCombo = Math.max(save.bestCombo, p.combo);
    if (!p.firstFindAt){ p.firstFindAt = now; if (now - p.startedAt < 3000) award('t28'); }
    const gain = 100 * comboMult(p);
    p.score += gain; p.findsRun++;
    if (p.mode === 'blitz') p.timeLeft = Math.min(99, p.timeLeft + 2);
    if (p.lens) save.lensFinds++;
    save.foundTotal++; save.seenTypes[best.type] = (save.seenTypes[best.type] || 0) + 1;
    persist(); sfx.find(p.combo);
    p.marks.push({ x: sx, y: sy, good: true, until: now + 700, text: '+' + gain });
    statusEl.textContent = `Found: the ${p.comp.props[best.prop].kind} ${MUTATIONS.find(m => m[0] === best.type)[1]}. ${p.found.size} of ${p.comp.diffs.length}.`;
    if (p.found.size >= p.comp.diffs.length) clearScene();
    checkTrophies();
  } else {
    p.combo = 0; p.wrong++; sfx.wrong();
    if (p.mode === 'coldcase'){ p.timeLeft -= 10; toast('Wrong — 10 seconds gone.'); }
    else if (p.mode !== 'zen') p.score = Math.max(0, p.score - 50);
    p.marks.push({ x: sx, y: sy, good: false, until: now + 700, text: p.mode === 'coldcase' ? '-10s' : p.mode === 'zen' ? '·' : '-50' });
    if (p.mode === 'coldcase' && p.timeLeft <= 0) timeUp();
  }
}
function useHint(){
  const p = G.play; if (!p || p.cleared) return;
  if (p.mode === 'interrogation'){ toast('Interrogation: no hints. The witness is watching.'); sfx.fail(); return; }
  const next = p.comp.diffs.find(d => !p.found.has(d.id));
  if (!next) return;
  p.hintTier = (p.hintTier % 3) + 1; p.hintDiff = next.id; p.hints++;
  p.hintUntil = performance.now() + 2600;
  const cost = [0, 50, 100, 200][p.hintTier];
  if (p.mode !== 'zen') p.score = Math.max(0, p.score - cost);
  toast(['', 'Hint: the quadrant glows.', 'Hint: search the lit row.', 'Hint: there — exactly there.'][p.hintTier] + (cost ? ` (-${cost})` : ''));
  sfx.click();
}
function accuse(i){
  const p = G.play; if (!p || p.accused >= 0) return;
  if (!p.accuseArmed){ toast('Arm the accusation first — press ACCUSE THE LIE (or A), then pick the false claim.'); return; }
  p.accused = i; p.accuseArmed = false;
  const claim = p.comp.claims[i];
  const big = p.mode === 'interrogation';
  if (claim.lie){
    p.lieCaught = true; p.score += big ? 600 : 300; save.lies++;
    if (!save.witnessCaught.includes(p.comp.witness.name)) save.witnessCaught.push(p.comp.witness.name);
    if (big) save.interrogationLies++;
    p.banner = `LIE CAUGHT +${big ? 600 : 300} — ${p.comp.witness.name} blinks first.`;
    sfx.lie();
  } else {
    p.score = Math.max(0, p.score - (big ? 300 : 200)); p.combo = 0;
    p.banner = `WRONG ACCUSATION -${big ? 300 : 200} — that claim was true.`;
    sfx.fail();
  }
  p.bannerUntil = performance.now() + 4200; persist(); checkTrophies();
  if (p.found.size >= p.comp.diffs.length && !p.cleared) clearScene();
}
function clearScene(){
  const p = G.play; if (p.cleared) return;
  // let the player still accuse before the curtain, unless already done
  if (p.accused < 0 && p.mode !== 'blitz' && p.mode !== 'endless'){
    p.banner = 'All differences found — now ACCUSE THE LIE to close the case.';
    p.bannerUntil = performance.now() + 6000; p.accuseArmed = true;
    p.awaitingAccuse = true; return;
  }
  finishClear();
}
function finishClear(){
  const p = G.play; p.cleared = true; p.scenesDone++;
  const par = p.comp.scene.par;
  let stars = 1;
  if (p.wrong <= 2) stars++;
  if (p.wrong === 0 && p.elapsed <= par && p.lieCaught) stars++;
  if (p.elapsed <= par) award('t29');
  if (p.wrong === 0){ save.flawless++; }
  if (p.hints === 0) award('t14');
  if (p.mode === 'casebook' || p.mode === 'daily'){
    save.stars[p.sceneIdx] = Math.max(save.stars[p.sceneIdx] || 0, stars);
    save.unlocked = Math.max(save.unlocked, Math.min(48, p.sceneIdx + 2));
  }
  if (p.mode === 'zen') save.zenClears++;
  if (p.mode === 'endless') save.endlessClears++;
  if (p.mode === 'coldcase') save.coldClears++;
  if (p.sceneIdx === 47 && p.lieCaught) award('t35');
  p.starsEarned = stars;
  p.score += 250 + stars * 100;
  persist(); sfx.clear(); checkTrophies();
  if (p.mode === 'blitz' || p.mode === 'endless'){
    p.carryScore = p.score; p.timeLeft = Math.min(99, p.timeLeft + 10);
    const keep = { score: p.score, scenes: p.scenesDone, finds: p.findsRun, timeLeft: p.timeLeft };
    startPlay(p.mode, (Math.random() * SCENES.length) | 0, (Math.random() * 999) | 0);
    G.play.score = keep.score; G.play.scenesDone = keep.scenes; G.play.findsRun = keep.finds;
    if (p.mode === 'blitz') G.play.timeLeft = keep.timeLeft;
    toast(p.mode === 'blitz' ? 'Scene cleared — +10s, next pair!' : 'Scene cleared — next pair!');
  }
}
function timeUp(){
  const p = G.play; if (!p || p.cleared) return;
  p.cleared = true; p.timedOut = true; sfx.fail();
  if (p.mode === 'blitz'){ save.blitzBest = Math.max(save.blitzBest, p.findsRun); persist(); checkTrophies(); }
}

// ---------- drawing helpers ----------
const INK = '#241a2e', PAPER = '#f7ecd2', GOLD = '#e8b34b';
function rr(x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function text(str, x, y, size = 16, color = PAPER, align = 'left', font = 'Georgia,serif', weight = 'bold'){
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y);
}
function wrap(str, x, y, maxW, size, color, lh = 1.25, align = 'left'){
  ctx.font = `${size}px Georgia,serif`;
  const words = str.split(' '); let line = '', yy = y;
  for (const w of words){
    if (ctx.measureText(line + ' ' + w).width > maxW && line){ text(line, x, yy, size, color, align, 'Georgia,serif', 'normal'); line = w; yy += size * lh; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) text(line, x, yy, size, color, align, 'Georgia,serif', 'normal');
  return yy;
}
function button(x, y, w, h, label, action, opts = {}){
  const hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  ctx.save();
  rr(x, y, w, h, opts.r ?? 10);
  ctx.fillStyle = opts.fill || (hover ? '#5c3a6e' : '#3d2a52'); ctx.fill();
  ctx.lineWidth = opts.armed ? 3.5 : 2; ctx.strokeStyle = opts.armed ? '#ff5d73' : GOLD; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 16, opts.color || PAPER, 'center');
  ctx.restore();
  G.buttons.push({ x, y, w, h, label, action });
}
function countsStrip(y = 0){
  ctx.fillStyle = '#1b1226'; ctx.fillRect(0, y, W, 40);
  ctx.fillStyle = GOLD; ctx.fillRect(0, y + 40, W, 2);
  text('DOUBLETAKE — THE WITNESS LIES', 24, y + 21, 17, GOLD);
  text('48 SCENES · 478 DIFFERENCES · 14 WAYS TO LIE · 7 MODES · BLINK A/B · ACCUSE THE LIE', W - 24, y + 21, 15, PAPER, 'right');
}
// One coherent painted set per chapter, drawn behind the props: the parlour
// has its fireplace and curtains, the pier its water and lighthouse, and so
// on — a place, not a scatter of icons on a gradient.
function dressChapter(chapter, ch, r){
  const W2 = PANEL.w, sil = 'rgba(14,9,26,.55)', lite = 'rgba(255,240,200,.20)';
  ctx.save();
  if (chapter === 0){ // parlour: striped wallpaper, fireplace, curtains, chandelier
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    for (let x = 0; x < W2; x += 36) ctx.fillRect(x, 0, 14, 250);
    ctx.fillStyle = sil; ctx.fillRect(224, 148, 140, 104);
    ctx.fillStyle = '#1a0f14'; ctx.fillRect(244, 178, 100, 74);
    const fire = ctx.createRadialGradient(294, 240, 4, 294, 240, 52);
    fire.addColorStop(0, 'rgba(255,190,80,.95)'); fire.addColorStop(1, 'rgba(255,90,40,0)');
    ctx.fillStyle = fire; ctx.beginPath(); ctx.arc(294, 240, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ch.accent; ctx.fillRect(212, 140, 164, 10);
    for (const side of [0, 1]){ ctx.fillStyle = 'rgba(107,45,74,.85)';
      ctx.beginPath(); const x = side ? W2 : 0, d = side ? -1 : 1;
      ctx.moveTo(x, 0); ctx.lineTo(x + d * 58, 0); ctx.quadraticCurveTo(x + d * 26, 130, x + d * 46, 252);
      ctx.lineTo(x, 252); ctx.fill(); }
    ctx.strokeStyle = ch.accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(294, 0); ctx.lineTo(294, 34); ctx.stroke();
    for (let i = -2; i <= 2; i++){ ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(294 + i * 26, 44 + Math.abs(i) * 5, 5, 0, Math.PI * 2); ctx.fill(); }
  } else if (chapter === 1){ // harbour: moon, lighthouse beam, water, pier
    ctx.fillStyle = '#f4ecd2'; ctx.beginPath(); ctx.arc(512, 52, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sil; ctx.beginPath();
    ctx.moveTo(52, 250); ctx.lineTo(66, 96); ctx.lineTo(92, 96); ctx.lineTo(106, 250); ctx.fill();
    ctx.fillStyle = 'rgba(255,233,168,.28)'; ctx.beginPath();
    ctx.moveTo(79, 88); ctx.lineTo(430, 40); ctx.lineTo(430, 128); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(64, 78, 30, 18);
    ctx.strokeStyle = 'rgba(190,230,240,.5)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 26; i++){ const y = 258 + r() * 118, x = r() * (W2 - 60);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 16, y - 6, x + 34, y); ctx.stroke(); }
    ctx.fillStyle = sil;
    for (const bx of [180, 360]){ ctx.beginPath(); ctx.moveTo(bx, 238); ctx.lineTo(bx + 92, 238);
      ctx.lineTo(bx + 74, 256); ctx.lineTo(bx + 16, 256); ctx.fill();
      ctx.fillRect(bx + 42, 196, 4, 42); ctx.beginPath();
      ctx.moveTo(bx + 46, 198); ctx.lineTo(bx + 46, 234); ctx.lineTo(bx + 76, 234); ctx.fill(); }
  } else if (chapter === 2){ // clockmaker's attic: beams, great gears, round window
    ctx.strokeStyle = 'rgba(30,18,8,.8)'; ctx.lineWidth = 14;
    for (const bx of [70, 294, 518]){ ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx - 60, 250); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx + 60, 250); ctx.stroke(); }
    for (const [gx, gy, gr] of [[120, 92, 58], [470, 76, 44], [300, 150, 34]]){
      ctx.save(); ctx.translate(gx, gy); ctx.fillStyle = 'rgba(240,192,96,.30)';
      for (let i = 0; i < 8; i++){ ctx.save(); ctx.rotate(i * Math.PI / 4); ctx.fillRect(-7, -gr, 14, 18); ctx.restore(); }
      ctx.beginPath(); ctx.arc(0, 0, gr - 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ch.sky[0]; ctx.beginPath(); ctx.arc(0, 0, gr * 0.42, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = 'rgba(255,240,200,.85)'; ctx.beginPath(); ctx.arc(294, 64, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = sil; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(294, 64, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(294, 30); ctx.lineTo(294, 98); ctx.moveTo(260, 64); ctx.lineTo(328, 64); ctx.stroke();
  } else if (chapter === 3){ // garden: hedge arches, fountain, flower beds
    ctx.fillStyle = 'rgba(20,60,32,.75)';
    for (const hx of [26, 196, 366]){ ctx.beginPath(); ctx.arc(hx + 78, 252, 82, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = ch.sky[0];
    for (const hx of [26, 196, 366]){ ctx.beginPath(); ctx.arc(hx + 78, 252, 52, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(516, 54, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(190,230,240,.75)'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++){ ctx.beginPath(); ctx.moveTo(294, 300);
      ctx.quadraticCurveTo(294 + i * 34, 238, 294 + i * 58, 318); ctx.stroke(); }
    ctx.fillStyle = sil; ctx.beginPath(); ctx.ellipse(294, 330, 92, 20, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 60; i++){ ctx.fillStyle = ['#ef476f', '#ffd166', '#ff9ecb', '#ffffff'][i % 4];
      ctx.beginPath(); ctx.arc(r() * W2, 330 + r() * 52, 3.4, 0, Math.PI * 2); ctx.fill(); }
  } else if (chapter === 4){ // night train: carriage, lit windows, signal, steam
    ctx.fillStyle = sil; ctx.fillRect(30, 92, 528, 128);
    ctx.fillStyle = ch.accent; ctx.fillRect(30, 92, 528, 8); ctx.fillRect(30, 206, 528, 6);
    for (let i = 0; i < 7; i++){ ctx.fillStyle = i % 3 ? 'rgba(255,233,168,.9)' : 'rgba(120,140,200,.55)';
      rr(54 + i * 72, 118, 50, 58, 8); ctx.fill();
      if (i % 3 === 0){ ctx.fillStyle = sil; ctx.beginPath();
        ctx.arc(79 + i * 72, 150, 13, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(64 + i * 72, 160, 30, 16); } }
    ctx.fillStyle = '#0d0a18'; for (const wx of [90, 200, 390, 500]){ ctx.beginPath(); ctx.arc(wx, 232, 20, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = sil; ctx.fillRect(548, 60, 8, 190);
    ctx.fillStyle = '#3ddc84'; ctx.beginPath(); ctx.arc(552, 76, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(240,244,255,.35)';
    for (let i = 0; i < 9; i++){ ctx.beginPath(); ctx.arc(70 + i * 46 + r() * 18, 66 - r() * 30, 17 + r() * 15, 0, Math.PI * 2); ctx.fill(); }
  } else if (chapter === 5){ // forger's gallery: gilt frames, pedestals, rope
    for (let i = 0; i < 4; i++){ const x = 34 + i * 140;
      ctx.fillStyle = '#e8b34b'; ctx.fillRect(x, 40, 116, 142);
      ctx.fillStyle = ['#33526b', '#6b3348', '#3f6b4a', '#57406b'][i]; ctx.fillRect(x + 10, 50, 96, 122);
      ctx.fillStyle = lite; ctx.beginPath(); ctx.arc(x + 58, 96, 24, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 16, 172); ctx.lineTo(x + 58, 116); ctx.lineTo(x + 100, 172); ctx.fill(); }
    ctx.fillStyle = sil; for (const px of [110, 294, 478]) ctx.fillRect(px - 26, 300, 52, 66);
    ctx.strokeStyle = '#a4133c'; ctx.lineWidth = 6; ctx.beginPath();
    ctx.moveTo(20, 292); ctx.quadraticCurveTo(160, 326, 294, 292);
    ctx.quadraticCurveTo(428, 326, 568, 292); ctx.stroke();
  } else if (chapter === 6){ // observatory: dome slit, telescope, orrery rings
    ctx.strokeStyle = 'rgba(207,227,255,.65)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(294, 258, 252, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(294, 258, 196, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(207,227,255,.16)'; ctx.beginPath();
    ctx.moveTo(268, 20); ctx.lineTo(330, 20); ctx.lineTo(430, 250); ctx.lineTo(300, 250); ctx.fill();
    ctx.save(); ctx.translate(400, 210); ctx.rotate(-0.62);
    ctx.fillStyle = sil; ctx.fillRect(-16, -110, 32, 150);
    ctx.fillStyle = ch.accent; ctx.fillRect(-20, -118, 40, 16); ctx.restore();
    ctx.strokeStyle = sil; ctx.lineWidth = 9; ctx.beginPath();
    ctx.moveTo(400, 226); ctx.lineTo(356, 316); ctx.moveTo(400, 226); ctx.lineTo(448, 316); ctx.stroke();
    ctx.strokeStyle = 'rgba(232,179,75,.7)'; ctx.lineWidth = 2.4;
    for (const orr of [44, 72, 100]){ ctx.beginPath(); ctx.ellipse(140, 316, orr, orr * 0.34, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(140, 316, 11, 0, Math.PI * 2); ctx.fill();
  } else { // picture palace: proscenium, screen, marquee bulbs, seat rows
    ctx.fillStyle = '#e8e2d2'; ctx.fillRect(150, 34, 288, 178);
    ctx.fillStyle = '#8fb8d8'; ctx.fillRect(162, 46, 264, 154);
    ctx.fillStyle = sil; ctx.beginPath(); ctx.arc(294, 118, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(252, 146, 84, 54);
    for (const side of [0, 1]){ ctx.fillStyle = 'rgba(140,24,52,.92)';
      const x = side ? W2 : 0, d = side ? -1 : 1; ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + d * 150, 0);
      ctx.quadraticCurveTo(x + d * 84, 130, x + d * 128, 258); ctx.lineTo(x, 258); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 5;
      for (let i = 1; i < 5; i++){ ctx.beginPath(); ctx.moveTo(x + d * i * 28, 0);
        ctx.quadraticCurveTo(x + d * i * 18, 130, x + d * i * 25, 258); ctx.stroke(); } }
    ctx.fillStyle = '#ffd76e';
    for (let x = 138; x <= 450; x += 26){ ctx.beginPath(); ctx.arc(x, 22, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, 224, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(90,16,40,.9)';
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++){
      rr(56 + i * 56, 300 + row * 30, 44, 26, 9); ctx.fill(); }
  }
  ctx.restore();
}
function backdrop(comp){
  const ch = CHAPTERS[comp.chapter];
  const g = ctx.createLinearGradient(0, 0, 0, PANEL.h);
  g.addColorStop(0, ch.sky[1]); g.addColorStop(0.62, ch.sky[0]); g.addColorStop(0.63, ch.ground); g.addColorStop(1, ch.ground);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  const r = rng(hashStr('backdrop-' + comp.sceneIdx));
  ctx.save();
  dressChapter(comp.chapter, ch, r);
  // lit windows / stars / fireflies
  for (let i = 0; i < 46; i++){
    ctx.fillStyle = i % 4 ? 'rgba(255,233,168,.75)' : ch.accent;
    const sx = r() * PANEL.w, sy = r() * 235;
    ctx.beginPath(); ctx.arc(sx, sy, i % 5 ? 1.8 : 3, 0, Math.PI * 2); ctx.fill();
  }
  // floorboards / paving
  ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++){ ctx.beginPath(); ctx.moveTo(0, 262 + i * 24); ctx.lineTo(PANEL.w, 262 + i * 24); ctx.stroke(); }
  for (let i = 0; i < 9; i++){ ctx.beginPath(); ctx.moveTo(i * 74, 250); ctx.lineTo(i * 74 - 26, PANEL.h); ctx.stroke(); }
  // rug ellipse centre-stage
  ctx.fillStyle = 'rgba(232,179,75,.16)';
  ctx.beginPath(); ctx.ellipse(PANEL.w / 2, 336, 240, 40, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,75,.4)'; ctx.stroke();
  ctx.restore();
}
// Draw one panel's scene. side: 'L' original, 'R' mutated.
function drawScene(comp, side, now, found = new Set()){
  backdrop(comp);
  const diffByProp = new Map(comp.diffs.map(d => [d.prop, d]));
  const partnerOf = new Map();
  for (const d of comp.diffs) if (d.type === 'swapped' && d.partner >= 0) partnerOf.set(d.partner, d);
  const order = comp.props.map((_, i) => i).sort((a, b) => comp.props[a].y - comp.props[b].y);
  for (const i of order){
    const prop = comp.props[i], d = diffByProp.get(i);
    let x = prop.x, y = prop.y, s = prop.s, rot = 0, flip = 1;
    const o = { color: prop.color, seed: prop.seed, label: prop.label };
    if (side === 'R' && d){
      const dr = driftOffset(d, now); x += dr.x; y += dr.y;
      switch (d.type){
        case 'vanished': continue;
        case 'recoloured': o.color = PALETTE[(prop.seed + 5) % PALETTE.length]; o.pattern = d.pattern; break;
        case 'moved': x += prop.x < PANEL.w / 2 ? 44 : -44; y += prop.y < PANEL.h / 2 ? 26 : -26; break;
        case 'resized': s *= prop.seed % 2 ? 1.5 : 0.62; break;
        case 'tilted': rot = 0.52; break;
        case 'mirrored': flip = -1; break;
        case 'dressed': o.dressed = true; break;
        case 'relabelled': o.label = d.altLabel; break;
        case 'swapped': { const q = comp.props[d.partner]; x = q.x; y = q.y; break; }
        case 'glowing': o.glow = true; break;
        case 'haloed': o.halo = true; break;
        case 'shadowed': o.shadow = true; break;
        case 'doubled': case 'appeared': break;
      }
    }
    if (side === 'L' && d && d.type === 'appeared') continue;
    if (side === 'R' && partnerOf.has(i)){
      const d2 = partnerOf.get(i), q = comp.props[d2.prop]; x = q.x; y = q.y;
    }
    // soft ground shadow
    ctx.save(); ctx.fillStyle = 'rgba(10,6,20,.35)';
    ctx.beginPath(); ctx.ellipse(x, y + 30 * s, 30 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(flip, 1);
    drawProp(ctx, prop.kind, s, o);
    ctx.restore();
    if (side === 'R' && d && d.type === 'doubled'){
      ctx.save(); ctx.translate(x + 40, y + 16);
      drawProp(ctx, prop.kind, s * 0.46, { color: prop.color, seed: prop.seed, label: prop.label });
      ctx.restore();
    }
    if (d && d.restless && side === 'R' && !save.reduced && !found.has(d.id)){
      // sparkle trail behind the restless difference
      for (let k = 1; k <= 5; k++){
        const back = driftOffset(d, now - k * 130);
        ctx.save(); ctx.fillStyle = `rgba(255,215,110,${0.75 - k * 0.13})`;
        const sx = prop.x + back.x + Math.sin(now / 160 + k) * 8, sy = prop.y + back.y - 26 - k * 3;
        ctx.beginPath(); ctx.moveTo(sx, sy - 6); ctx.lineTo(sx + 2, sy); ctx.lineTo(sx, sy + 6);
        ctx.lineTo(sx - 2, sy); ctx.closePath(); ctx.fill(); ctx.restore();
      }
    }
  }
  // found rings
  for (const d of comp.diffs){
    if (!found.has(d.id)) continue;
    const pos = side === 'R' ? diffPos({ comp }, d, now) : comp.props[d.prop];
    let rx = pos.x, ry = pos.y;
    if (side === 'R' && d.type === 'moved'){ rx += comp.props[d.prop].x < PANEL.w / 2 ? 44 : -44; ry += comp.props[d.prop].y < PANEL.h / 2 ? 26 : -26; }
    if (side === 'R' && d.type === 'swapped' && d.partner >= 0){ rx = comp.props[d.partner].x; ry = comp.props[d.partner].y; }
    ctx.save(); ctx.strokeStyle = '#3ddc84'; ctx.lineWidth = 4;
    ctx.shadowColor = '#3ddc84'; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(rx, ry, 40, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#3ddc84'; ctx.beginPath(); ctx.arc(rx + 28, ry - 28, 11, 0, Math.PI * 2); ctx.fill();
    text('✓', rx + 28, ry - 27, 15, '#10331f', 'center'); ctx.restore();
  }
}
function drawPanel(comp, side, x, y, scale, now, found){
  ctx.save(); ctx.translate(x, y);
  rr(-7, -7, PANEL.w * scale + 14, PANEL.h * scale + 14, 14);
  ctx.fillStyle = '#6b4a1f'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = GOLD; ctx.stroke();
  rr(-2, -2, PANEL.w * scale + 4, PANEL.h * scale + 4, 10);
  ctx.strokeStyle = '#2b1c10'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.rect(0, 0, PANEL.w * scale, PANEL.h * scale); ctx.clip();
  ctx.scale(scale, scale);
  drawScene(comp, side, now, found);
  ctx.restore();
}

// ---------- screens ----------
const titleComp = compose(47);
function drawTitle(now){
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241733'); g.addColorStop(1, '#120b1e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  countsStrip(0);
  text('DOUBLETAKE', W / 2, 92, 64, GOLD, 'center', 'Georgia,serif');
  text('— THE WITNESS LIES —', W / 2, 138, 30, '#ff9ecb', 'center');
  text('Two pictures. One witness. Three claims — exactly one is a lie about a real difference.', W / 2, 168, 18, PAPER, 'center', 'Georgia,serif', 'normal');
  // living picture pair
  const found = new Set([0, 2, 5, 8]);
  drawPanel(titleComp, 'L', 84, 196, 0.86, now, found);
  drawPanel(titleComp, 'R', 688, 196, 0.86, now, found);
  text('THE PICTURE', 84 + PANEL.w * 0.43, 186, 14, '#cbb8e8', 'center');
  text('THE PICTURE, AGAIN — BUT WRONG', 688 + PANEL.w * 0.43, 186, 14, '#ff9ecb', 'center');
  if (!save.reduced){ // roaming sparkle over the pair
    const sx = 640 + Math.sin(now / 1400) * 470, sy = 330 + Math.cos(now / 900) * 110;
    ctx.save(); ctx.fillStyle = '#ffd76e'; ctx.shadowColor = '#ffd76e'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  text(`“I saw it exactly as it was. Mostly.” — ${titleComp.witness.name}, ${titleComp.witness.role.toLowerCase()}`, W / 2, 556, 17, '#e8d9b0', 'center', 'Georgia,serif', 'italic');
  const stars = Object.values(save.stars).reduce((a, b) => a + b, 0);
  text(`Casebook: ${Object.keys(save.stars).length}/48 scenes · ★ ${stars}/144 · lies caught ${save.lies} · daily streak ${save.daily.streak}`, W / 2, 584, 16, '#cbb8e8', 'center', 'Georgia,serif', 'normal');
  button(190, 612, 260, 56, '▶  OPEN THE CASEBOOK', () => { G.screen = 'casebook'; sfx.click(); }, { size: 19, fill: '#6b2d4a' });
  button(470, 612, 200, 56, 'DAILY DOUBLE', () => startMode('daily'), { size: 18 });
  button(690, 612, 170, 56, 'JOURNAL', () => { G.screen = 'journal'; sfx.click(); });
  button(880, 612, 170, 56, 'TROPHIES', () => { G.screen = 'trophies'; sfx.click(); });
  button(1070, 612, 130, 56, 'HOW TO', () => { G.helpFrom = 'title'; G.screen = 'help'; sfx.click(); });
}
function starStr(n){ return '★'.repeat(n) + '☆'.repeat(3 - n); }
function drawCasebook(now){
  ctx.fillStyle = '#1d142e'; ctx.fillRect(0, 0, W, H); countsStrip(0);
  text('THE CASEBOOK', 36, 72, 34, GOLD);
  text('Pick a scene, or take a mode below. Every pair hides one lying witness.', 36, 102, 16, '#cbb8e8', 'left', 'Georgia,serif', 'normal');
  button(1030, 52, 100, 42, 'JOURNAL', () => G.screen = 'journal', { size: 14 });
  button(1142, 52, 100, 42, '← TITLE', () => G.screen = 'title', { size: 14 });
  CHAPTERS.forEach((ch, i) => {
    const x = 36 + i * 151;
    button(x, 122, 142, 46, `CH ${i + 1}`, () => { G.chapterTab = i; sfx.click(); },
      { size: 17, fill: i === G.chapterTab ? '#6b2d4a' : undefined, armed: i === G.chapterTab });
  });
  const ch = CHAPTERS[G.chapterTab], wit = WITNESSES[ch.witness];
  text(`${ch.name} — ${ch.place}. Witness: ${wit.name} (${wit.role}). “${wit.tell}”`, 36, 190, 17, '#e8d9b0', 'left', 'Georgia,serif', 'italic');
  for (let i = 0; i < 6; i++){
    const idx = G.chapterTab * 6 + i, sc = SCENES[idx];
    const x = 36 + (i % 3) * 408, y = 212 + ((i / 3) | 0) * 128;
    const locked = idx >= save.unlocked, st = save.stars[idx] || 0;
    ctx.save(); rr(x, y, 392, 114, 12);
    const grad = ctx.createLinearGradient(x, y, x + 392, y + 114);
    grad.addColorStop(0, ch.sky[1]); grad.addColorStop(1, ch.sky[0]);
    ctx.fillStyle = locked ? '#2a2138' : grad; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = st === 3 ? GOLD : '#57406b'; ctx.stroke(); ctx.restore();
    text(`${idx + 1}. ${sc.name}`, x + 18, y + 26, 19, locked ? '#8a7ba8' : PAPER);
    text(locked ? '🔒 Clear the previous scene to unlock.' : sc.note, x + 18, y + 54, 14.5, '#d9c9f2', 'left', 'Georgia,serif', 'italic');
    text(`${sc.diffs} differences · par ${sc.par}s · ${starStr(st)}`, x + 18, y + 86, 16, GOLD);
    if (!locked) G.buttons.push({ x, y, w: 392, h: 114, label: sc.name, action: () => startPlay('casebook', idx) });
  }
  text('MODES — same lying witness, different pressure:', 36, 488, 18, GOLD);
  MODES.slice(1).forEach((m, i) => {
    const x = 36 + i * 202, y = 508;
    ctx.save(); rr(x, y, 190, 150, 12); ctx.fillStyle = '#2e2044'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#7a5aa0'; ctx.stroke(); ctx.restore();
    text(m.name, x + 95, y + 28, 17, '#ff9ecb', 'center');
    wrap(m.desc, x + 95, y + 58, 168, 14, PAPER, 1.3, 'center');
    G.buttons.push({ x, y, w: 190, h: 150, label: m.name, action: () => startMode(m.id) });
  });
  text('Campaign progress saves automatically · ★ 144 to earn · one lie per scene, always', W / 2, 692, 15, '#8a7ba8', 'center', 'Georgia,serif', 'normal');
}
function drawJournal(now){
  ctx.fillStyle = '#1d142e'; ctx.fillRect(0, 0, W, H); countsStrip(0);
  text('JOURNAL OF ODDITIES', 36, 72, 34, GOLD);
  button(1142, 52, 100, 42, '← BACK', () => G.screen = 'casebook', { size: 14 });
  [['witnesses', 'THE 8 WITNESSES'], ['ledger', 'MUTATION LEDGER · 14'], ['postcards', 'SCENE POSTCARDS · 48']].forEach(([id, label], i) => {
    button(36 + i * 300, 104, 286, 44, label, () => { G.journalTab = id; sfx.click(); },
      { size: 16, fill: G.journalTab === id ? '#6b2d4a' : undefined, armed: G.journalTab === id });
  });
  if (G.journalTab === 'witnesses'){
    WITNESSES.forEach((wit, i) => {
      const x = 36 + (i % 4) * 306, y = 168 + ((i / 4) | 0) * 252;
      ctx.save(); rr(x, y, 290, 236, 12); ctx.fillStyle = '#2e2044'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = CHAPTERS[i].accent; ctx.stroke(); ctx.restore();
      // portrait: initial in a gilt ring
      ctx.save(); ctx.beginPath(); ctx.arc(x + 46, y + 48, 32, 0, Math.PI * 2);
      ctx.fillStyle = CHAPTERS[i].sky[1]; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore();
      text(wit.name.split(' ').map(w => w[0]).join('').slice(0, 2), x + 46, y + 49, 24, GOLD, 'center');
      text(wit.name, x + 90, y + 34, 18, PAPER);
      text(wit.role, x + 90, y + 60, 14, '#ff9ecb', 'left', 'Georgia,serif', 'italic');
      wrap(wit.quirk, x + 18, y + 104, 254, 14.5, '#e6dcf5', 1.3);
      wrap('Tell: ' + wit.tell, x + 18, y + 158, 254, 14.5, '#ffd76e', 1.3);
      text('Reliability', x + 18, y + 206, 13, '#cbb8e8', 'left', 'Georgia,serif', 'normal');
      rr(x + 104, y + 199, 120, 12, 6); ctx.fillStyle = '#1b1226'; ctx.fill();
      rr(x + 104, y + 199, 120 * wit.reliability / 100, 12, 6); ctx.fillStyle = wit.reliability > 70 ? '#3ddc84' : '#f2a541'; ctx.fill();
      text(wit.reliability + '%', x + 232, y + 206, 14, PAPER);
      if (save.witnessCaught.includes(wit.name)) text('LIE CAUGHT ✓', x + 272, y + 222, 12, '#3ddc84', 'right');
    });
  } else if (G.journalTab === 'ledger'){
    text('Every way a picture can lie to you — and how often you have caught each one.', 36, 172, 17, '#e8d9b0', 'left', 'Georgia,serif', 'italic');
    MUTATIONS.forEach(([id, phrase], i) => {
      const x = 36 + (i % 2) * 612, y = 196 + ((i / 2) | 0) * 66;
      ctx.save(); rr(x, y, 596, 56, 10); ctx.fillStyle = '#2e2044'; ctx.fill();
      ctx.strokeStyle = '#57406b'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
      text(`${i + 1}. ${id.toUpperCase()}`, x + 18, y + 20, 17, GOLD);
      text(`“It ${phrase}.”`, x + 18, y + 42, 14, '#d9c9f2', 'left', 'Georgia,serif', 'italic');
      text(`caught × ${save.seenTypes[id] || 0}`, x + 578, y + 28, 16, '#3ddc84', 'right');
    });
  } else {
    SCENES.forEach((sc, i) => {
      const x = 36 + (i % 8) * 152, y = 168 + ((i / 8) | 0) * 84, ch = CHAPTERS[(i / 6) | 0];
      ctx.save(); rr(x, y, 140, 72, 9);
      const grad = ctx.createLinearGradient(x, y, x, y + 72);
      grad.addColorStop(0, ch.sky[1]); grad.addColorStop(1, ch.ground);
      ctx.fillStyle = grad; ctx.fill(); ctx.strokeStyle = '#57406b'; ctx.stroke(); ctx.restore();
      text('#' + (i + 1), x + 10, y + 16, 14, GOLD);
      text(starStr(save.stars[i] || 0), x + 130, y + 16, 13, GOLD, 'right');
      wrap(sc.name, x + 10, y + 38, 122, 11.5, PAPER, 1.2);
      text(sc.diffs + ' slips', x + 10, y + 62, 11, '#cbb8e8', 'left', 'Georgia,serif', 'normal');
    });
  }
}
function drawTrophies(){
  ctx.fillStyle = '#1d142e'; ctx.fillRect(0, 0, W, H); countsStrip(0);
  text(`TROPHY CABINET — ${save.trophies.length} / 36`, 36, 72, 34, GOLD);
  button(1142, 52, 100, 42, '← BACK', () => G.screen = 'title', { size: 14 });
  TROPHIES.forEach((t, i) => {
    const x = 36 + (i % 6) * 204, y = 108 + ((i / 6) | 0) * 96;
    const got = save.trophies.includes(t.id);
    ctx.save(); rr(x, y, 192, 84, 10); ctx.fillStyle = got ? '#43300f' : '#241a36'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = got ? GOLD : '#45355e'; ctx.stroke(); ctx.restore();
    text(got ? '🏆' : '🔒', x + 24, y + 26, 20, PAPER, 'center');
    wrap(t.name, x + 46, y + 20, 140, 13.5, got ? GOLD : '#8a7ba8', 1.15);
    wrap(t.desc, x + 14, y + 54, 166, 11.5, got ? '#e6dcf5' : '#6f5f8f', 1.2);
  });
}
function drawHelp(){
  ctx.fillStyle = '#1d142e'; ctx.fillRect(0, 0, W, H); countsStrip(0);
  text('HOW TO PLAY', 36, 74, 36, GOLD);
  button(1142, 52, 100, 42, '← BACK', () => G.screen = G.helpFrom, { size: 14 });
  const lines = [
    ['SPOT THE SLIPS', 'Click a difference in either picture. 14 ways to lie: vanished, appeared, recoloured-with-pattern, moved, resized, tilted, mirrored, dressed-up, relabelled, swapped pair, doubled twin, glowing, haloed, long-shadowed. Late chapters hide one restless difference that drifts with a sparkle trail.'],
    ['ACCUSE THE LIE', 'The witness makes three claims about real differences. Exactly one claim is false. Arm ACCUSE THE LIE (or press A), then click the false claim: +300 if right, -200 if wrong. One accusation per scene — Interrogation pays +600 / -300.'],
    ['BLINK & LOUPE', 'Hold B and the right picture snaps back to the original; release and the wrong one returns — differences pop in the flicker. The BLINK A/B button auto-flips every 700ms. The twin loupe (M) magnifies the same spot in both pictures at once, 2x.'],
    ['COMBO & HINTS', 'Chained finds build a combo multiplier up to x5. Wrong clicks break the chain and cost 50. Hints escalate: quadrant, then row, then exact — 50 / 100 / 200.'],
    ['KEYBOARD', 'Arrow keys move the reticle, Enter clicks, H hint, M loupe, hold B to blink, A accuse, P pause, Esc back. Reduced-motion and sound toggles live on the pause screen.'],
    ['THE CASEBOOK', '48 scenes in 8 chapters, 478 differences, 144 stars, 36 trophies. Seven modes: Casebook, Daily Double, Endless Twins, Blitz 90, Zen Parlour, Interrogation, Cold Case. Progress saves on this device.'],
  ];
  lines.forEach(([head, body], i) => {
    const y = 118 + i * 96;
    text(head, 60, y, 21, '#ff9ecb');
    wrap(body, 60, y + 34, 1160, 17, PAPER, 1.35);
  });
}

// ---------- play screen ----------
const PANEL_L = { x: 36, y: 108 }, PANEL_R = { x: 656, y: 108 };
function fmtTime(s){ s = Math.max(0, Math.ceil(s)); return `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`; }
function drawPlay(now){
  const p = G.play, comp = p.comp, ch = CHAPTERS[comp.chapter];
  ctx.fillStyle = '#1d142e'; ctx.fillRect(0, 0, W, H); countsStrip(0);
  const modeName = MODES.find(m => m.id === p.mode).name;
  text(`${modeName} · Ch ${comp.chapter + 1} · ${comp.sceneIdx + 1}. ${comp.scene.name}`, 36, 66, 22, PAPER);
  text(`${p.found.size} / ${comp.diffs.length} slips`, 36, 90, 16, GOLD);
  // progress pips
  comp.diffs.forEach((d, i) => {
    ctx.beginPath(); ctx.arc(150 + i * 17, 90, 6, 0, Math.PI * 2);
    ctx.fillStyle = p.found.has(d.id) ? '#3ddc84' : '#45355e'; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1; ctx.stroke();
  });
  const timeStr = p.mode === 'zen' ? 'zen — no clock'
    : isFinite(p.timeLeft) ? `⏱ ${fmtTime(p.timeLeft)}` : `⏱ ${fmtTime(p.elapsed)} / par ${comp.scene.par}s`;
  text(timeStr, 760, 66, 20, isFinite(p.timeLeft) && p.timeLeft < 15 ? '#ff5d73' : PAPER, 'center');
  text(`SCORE ${p.score}`, 1010, 66, 22, GOLD, 'center');
  text(p.combo > 1 ? `COMBO x${comboMult(p)} · chain ${p.combo}` : 'chain finds for combo x5', 1010, 90, 15, p.combo > 1 ? '#ff9ecb' : '#8a7ba8', 'center');
  button(1168, 52, 76, 40, '❚❚ P', () => { G.paused = true; }, { size: 15 });

  // BLINK COMPARATOR: hold B (or the BLINK button) and the right panel shows
  // the ORIGINAL; release and the wrong one snaps back. Differences pop.
  // The BLINK toggle auto-flips A/B every 700ms for hands-free flicker.
  const blinkShowingOriginal = p.blinkHold || (p.blinkAuto && Math.floor(now / 700) % 2 === 0);
  drawPanel(comp, 'L', PANEL_L.x, PANEL_L.y, 1, now, p.found);
  drawPanel(comp, blinkShowingOriginal ? 'L' : 'R', PANEL_R.x, PANEL_R.y, 1, now, p.found);
  if (blinkShowingOriginal){
    ctx.save(); rr(PANEL_R.x + 158, PANEL_R.y + 12, 272, 38, 10);
    ctx.fillStyle = 'rgba(20,12,34,.92)'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd76e'; ctx.stroke(); ctx.restore();
    text('👁 BLINK — SHOWING ORIGINAL', PANEL_R.x + PANEL.w / 2, PANEL_R.y + 32, 16, '#ffd76e', 'center');
  }
  text('THE PICTURE', PANEL_L.x + PANEL.w / 2, PANEL_L.y + PANEL.h + 18, 13, '#cbb8e8', 'center');
  text(blinkShowingOriginal ? 'BLINK: ORIGINAL (RELEASE B FOR THE WRONG ONE)' : 'THE PICTURE, AGAIN — BUT WRONG · HOLD B TO BLINK',
    PANEL_R.x + PANEL.w / 2, PANEL_R.y + PANEL.h + 18, 13, blinkShowingOriginal ? '#ffd76e' : '#ff9ecb', 'center');

  // hint overlays on both panels
  if (now < p.hintUntil && p.hintDiff >= 0){
    const d = comp.diffs[p.hintDiff], pos = diffPos(p, d, now);
    for (const base of [PANEL_L, PANEL_R]){
      ctx.save(); ctx.beginPath(); ctx.rect(base.x, base.y, PANEL.w, PANEL.h); ctx.clip();
      if (p.hintTier === 1){
        ctx.fillStyle = 'rgba(255,215,110,.28)';
        ctx.fillRect(base.x + (pos.x < PANEL.w / 2 ? 0 : PANEL.w / 2), base.y + (pos.y < PANEL.h / 2 ? 0 : PANEL.h / 2), PANEL.w / 2, PANEL.h / 2);
      } else if (p.hintTier === 2){
        ctx.fillStyle = 'rgba(255,215,110,.32)';
        ctx.fillRect(base.x, base.y + Math.floor(pos.y / 78) * 78, PANEL.w, 78);
      } else {
        ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 4; ctx.shadowColor = '#ffd76e'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(base.x + pos.x, base.y + pos.y, 34 + Math.sin(now / 140) * 6, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
  }
  // click marks
  p.marks = p.marks.filter(m => m.until > now);
  for (const m of p.marks) for (const base of [PANEL_L, PANEL_R]){
    ctx.save(); ctx.strokeStyle = m.good ? '#3ddc84' : '#ff5d73'; ctx.lineWidth = 4;
    const x = base.x + m.x, y = base.y + m.y;
    if (m.good){ ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
      ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14); ctx.stroke(); }
    text(m.text, x, y - 44, 19, m.good ? '#3ddc84' : '#ff5d73', 'center');
    ctx.restore();
  }
  // twin loupe: same spot, both panels, 2x
  if (p.lens){
    const src = G.useCursor ? G.cursor : panelCoords(G.mouse.x, G.mouse.y) || G.cursor;
    for (const [base, side] of [[PANEL_L, 'L'], [PANEL_R, 'R']]){
      const lx = base.x + src.x, ly = base.y + src.y;
      ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, 86, 0, Math.PI * 2); ctx.clip();
      ctx.translate(lx, ly); ctx.scale(2, 2); ctx.translate(-src.x, -src.y);
      drawScene(comp, side, now, p.found);
      ctx.restore();
      ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(lx, ly, 86, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(lx + 60, ly + 60); ctx.lineTo(lx + 96, ly + 96);
      ctx.lineWidth = 10; ctx.strokeStyle = '#6b4a1f'; ctx.stroke(); ctx.restore();
    }
  }
  if (G.useCursor){
    for (const base of [PANEL_L, PANEL_R]){
      ctx.save(); ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 2.5;
      const x = base.x + G.cursor.x, y = base.y + G.cursor.y;
      ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 28, y); ctx.lineTo(x - 10, y); ctx.moveTo(x + 10, y); ctx.lineTo(x + 28, y);
      ctx.moveTo(x, y - 28); ctx.lineTo(x, y - 10); ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 28); ctx.stroke();
      ctx.restore();
    }
  }
  // witness statement bar
  const wy = 532;
  ctx.save(); rr(36, wy, 1208, 104, 12); ctx.fillStyle = '#2a1c40'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = p.accuseArmed ? '#ff5d73' : GOLD; ctx.stroke(); ctx.restore();
  text(`🗣 ${comp.witness.name}, ${comp.witness.role} — “Three claims. One is a lie.”`, 56, wy + 22, 17, '#e8d9b0', 'left', 'Georgia,serif', 'italic');
  comp.claims.forEach((claim, i) => {
    const x = 56 + i * 330, y = wy + 40;
    const judged = p.accused === i;
    ctx.save(); rr(x, y, 316, 52, 10);
    ctx.fillStyle = judged ? (claim.lie ? '#14532d' : '#5b1a24') : p.accuseArmed ? '#4a2438' : '#3d2a52';
    ctx.fill(); ctx.lineWidth = p.accuseArmed && p.accused < 0 ? 3 : 1.6;
    ctx.strokeStyle = judged ? (claim.lie ? '#3ddc84' : '#ff5d73') : p.accuseArmed ? '#ff5d73' : '#7a5aa0'; ctx.stroke(); ctx.restore();
    text(`${'ABC'[i]}.`, x + 16, y + 27, 17, GOLD);
    wrap(claim.text, x + 40, y + 18, 262, 15.5, PAPER, 1.2);
    if (judged) text(claim.lie ? 'THE LIE ✓' : 'TRUE — OOPS', x + 300, y + 14, 12, claim.lie ? '#3ddc84' : '#ff5d73', 'right');
    G.buttons.push({ x, y, w: 316, h: 52, label: 'claim-' + i, action: () => accuse(i) });
  });
  const big = p.mode === 'interrogation';
  if (p.accused < 0)
    button(1058, wy + 40, 170, 52, p.accuseArmed ? '⚖ PICK THE LIE!' : `⚖ ACCUSE THE LIE`, () => { p.accuseArmed = !p.accuseArmed; sfx.click(); },
      { size: 15, armed: p.accuseArmed, fill: p.accuseArmed ? '#6b1f2e' : '#6b2d4a' });
  else text(p.lieCaught ? `Lie caught +${big ? 600 : 300} ✓` : 'Accusation spent', 1143, wy + 66, 16, p.lieCaught ? '#3ddc84' : '#ff9ecb', 'center');
  text(big ? '+600 / -300' : '+300 / -200', 1143, wy + 22, 14, '#cbb8e8', 'center');

  // controls row
  button(36, 652, 168, 50, p.mode === 'interrogation' ? 'HINT ✕ (NONE)' : '💡 HINT (H)', useHint, { size: 16 });
  button(216, 652, 216, 50, p.lens ? '🔍 LOUPE ON (M)' : '🔍 TWIN LOUPE (M)', () => { p.lens = !p.lens; sfx.click(); }, { size: 16, armed: p.lens });
  button(444, 652, 236, 50, p.blinkAuto ? '👁 BLINKING A/B…' : '👁 BLINK A/B (B)', () => { p.blinkAuto = !p.blinkAuto; p.blinkFlips++; sfx.click(); }, { size: 16, armed: p.blinkAuto || p.blinkHold });
  button(692, 652, 150, 50, '↺ RESTART', () => { const keep = { s: p.scenesDone, f: p.findsRun }; startPlay(p.mode, p.sceneIdx, p.salt); G.play.scenesDone = keep.s; G.play.findsRun = keep.f; }, { size: 16 });
  if (p.awaitingAccuse && !p.cleared)
    button(854, 652, 222, 50, 'CLOSE, NO ACCUSE', () => finishClear(), { size: 15, fill: '#57406b' });
  else text('hold B: blink', 965, 677, 15, '#8a7ba8', 'center', 'Georgia,serif', 'italic');
  button(1090, 652, 154, 50, 'CASEBOOK', () => { G.screen = 'casebook'; }, { size: 16 });

  if (now < p.bannerUntil){
    ctx.save(); rr(290, 452, 700, 52, 12); ctx.fillStyle = 'rgba(20,12,34,.92)'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore();
    text(p.banner, W / 2, 479, 20, '#ffd76e', 'center');
  }
  if (G.annotate){ // staged cover: name the systems in the action moment
    const tag = (x, y, label, color) => { ctx.save();
      ctx.font = 'bold 15px Georgia,serif';
      const w = ctx.measureText(label).width + 22;
      rr(x, y, w, 32, 9); ctx.fillStyle = 'rgba(16,9,28,.94)'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = color; ctx.stroke(); ctx.restore();
      text(label, x + w / 2, y + 17, 15, color, 'center'); };
    tag(52, 122, '① SPOT 478 SLIPS', '#3ddc84');
    tag(880, 122, '② HOLD B — BLINK A/B', '#ffd76e');
    tag(540, 404, '③ TWIN LOUPE 2x', '#ff9ecb');
  }
  if (G.paused) drawPause();
  if (p.cleared) drawClear(now);
}
function drawPause(){
  ctx.fillStyle = 'rgba(10,6,18,.78)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); rr(390, 170, 500, 380, 16); ctx.fillStyle = '#2a1c40'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore();
  text('PAUSED', W / 2, 222, 40, GOLD, 'center');
  text('The witness waits. Patiently. Lying.', W / 2, 262, 16, '#cbb8e8', 'center', 'Georgia,serif', 'italic');
  button(490, 292, 300, 52, '▶ RESUME (P)', () => G.paused = false, { size: 18 });
  button(490, 356, 300, 52, save.sound ? '🔊 SOUND ON' : '🔇 SOUND OFF', () => { save.sound = !save.sound; persist(); });
  button(490, 420, 300, 52, save.reduced ? '🐢 REDUCED MOTION ON' : '✨ REDUCED MOTION OFF', () => { save.reduced = !save.reduced; persist(); }, { size: 15 });
  button(490, 484, 300, 52, 'QUIT TO CASEBOOK', () => { G.paused = false; G.screen = 'casebook'; });
}
function drawClear(now){
  const p = G.play;
  ctx.fillStyle = 'rgba(10,6,18,.72)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); rr(340, 150, 600, 420, 16); ctx.fillStyle = '#2a1c40'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore();
  if (p.timedOut){
    text('TIME UP', W / 2, 216, 44, '#ff5d73', 'center');
    text(p.mode === 'blitz' ? `Blitz: ${p.findsRun} finds across ${p.scenesDone} scenes. Best: ${save.blitzBest}.`
      : `The cold case goes colder. ${p.found.size}/${p.comp.diffs.length} slips found.`,
      W / 2, 268, 18, PAPER, 'center', 'Georgia,serif', 'normal');
  } else {
    text('CASE CLOSED', W / 2, 208, 44, GOLD, 'center');
    text(starStr(p.starsEarned || 1), W / 2, 258, 44, GOLD, 'center');
    text(`${p.comp.scene.name} · ${p.found.size} slips · ${p.wrong} wrong · ${fmtTime(p.elapsed)} (par ${p.comp.scene.par}s)`,
      W / 2, 306, 17, PAPER, 'center', 'Georgia,serif', 'normal');
    text(p.lieCaught ? `✓ The lie was caught — ${p.comp.witness.name} has been noted in the journal.`
      : p.accused >= 0 ? '✗ The accusation missed. The witness smiles.' : 'The lie slipped away unaccused this time.',
      W / 2, 340, 16, p.lieCaught ? '#3ddc84' : '#ff9ecb', 'center', 'Georgia,serif', 'italic');
    text(`SCORE ${p.score}`, W / 2, 382, 26, GOLD, 'center');
  }
  const nextIdx = Math.min(47, p.sceneIdx + 1);
  if (!p.timedOut && p.mode === 'casebook' && p.sceneIdx < 47)
    button(440, 420, 400, 54, `NEXT SCENE → ${SCENES[nextIdx].name}`, () => startPlay('casebook', nextIdx), { size: 16, fill: '#6b2d4a' });
  else if (!p.timedOut && (p.mode === 'zen' || p.mode === 'interrogation' || p.mode === 'daily' || p.mode === 'coldcase'))
    button(440, 420, 400, 54, 'ANOTHER PAIR →', () => startMode(p.mode === 'daily' ? 'endless' : p.mode), { size: 17, fill: '#6b2d4a' });
  else
    button(440, 420, 400, 54, 'PLAY AGAIN', () => startMode(p.mode), { size: 17, fill: '#6b2d4a' });
  button(440, 488, 190, 50, 'CASEBOOK', () => G.screen = 'casebook');
  button(650, 488, 190, 50, 'JOURNAL', () => G.screen = 'journal');
}

// ---------- input ----------
function panelCoords(x, y){
  for (const base of [PANEL_L, PANEL_R])
    if (x >= base.x && x <= base.x + PANEL.w && y >= base.y && y <= base.y + PANEL.h)
      return { x: x - base.x, y: y - base.y };
  return null;
}
function toLogical(e){
  const rect = canvas.getBoundingClientRect();
  const px = (e.clientX - rect.left) * (canvas.width / rect.width);
  const py = (e.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - viewOX) / viewScale, y: (py - viewOY) / viewScale };
}
canvas.addEventListener('pointermove', e => { G.mouse = toLogical(e); });
canvas.addEventListener('pointerdown', e => {
  const { x, y } = toLogical(e); G.mouse = { x, y };
  handleClick(x, y);
});
function handleClick(x, y){
  for (let i = G.buttons.length - 1; i >= 0; i--){
    const b = G.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h){ b.action(); return; }
  }
  if (G.screen === 'play' && !G.paused && G.play && !G.play.cleared){
    const pc = panelCoords(x, y);
    if (pc){ G.cursor = pc; panelClick(pc.x, pc.y); }
  }
}
addEventListener('keyup', e => {
  if ((e.key === 'b' || e.key === 'B') && G.play) G.play.blinkHold = false;
});
addEventListener('keydown', e => {
  const p = G.play;
  if (e.key === 'Escape'){
    if (G.paused) G.paused = false;
    else if (G.screen === 'play') G.screen = 'casebook';
    else G.screen = 'title';
    return;
  }
  if (G.screen !== 'play' || !p) return;
  const step = e.shiftKey ? 40 : 16;
  if (e.key.startsWith('Arrow')){
    G.useCursor = true; e.preventDefault();
    if (e.key === 'ArrowLeft') G.cursor.x = Math.max(8, G.cursor.x - step);
    if (e.key === 'ArrowRight') G.cursor.x = Math.min(PANEL.w - 8, G.cursor.x + step);
    if (e.key === 'ArrowUp') G.cursor.y = Math.max(8, G.cursor.y - step);
    if (e.key === 'ArrowDown') G.cursor.y = Math.min(PANEL.h - 8, G.cursor.y + step);
  } else if (e.key === 'Enter' && !G.paused) panelClick(G.cursor.x, G.cursor.y);
  else if (e.key === 'h' || e.key === 'H') useHint();
  else if (e.key === 'm' || e.key === 'M'){ p.lens = !p.lens; }
  else if (e.key === 'b' || e.key === 'B'){ if (!p.blinkHold){ p.blinkHold = true; p.blinkFlips++; } }
  else if (e.key === 'a' || e.key === 'A'){ if (p.accused < 0) p.accuseArmed = !p.accuseArmed; }
  else if (e.key === 'p' || e.key === 'P') G.paused = !G.paused;
});

// ---------- main loop ----------
let lastT = performance.now();
function frame(now){
  const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
  if (G.screen === 'play' && G.play && !G.paused && !G.play.cleared){
    G.play.elapsed += dt;
    if (isFinite(G.play.timeLeft)){
      G.play.timeLeft -= dt;
      if (G.play.timeLeft <= 0){ G.play.timeLeft = 0; timeUp(); }
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d0817'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(viewScale, 0, 0, viewScale, viewOX, viewOY);
  G.buttons = [];
  if (G.screen === 'title') drawTitle(now);
  else if (G.screen === 'casebook') drawCasebook(now);
  else if (G.screen === 'journal') drawJournal(now);
  else if (G.screen === 'trophies') drawTrophies();
  else if (G.screen === 'help') drawHelp();
  else if (G.screen === 'play' && G.play) drawPlay(now);
  if (now < G.toastUntil){
    ctx.save(); rr(340, 656, 600, 46, 12); ctx.fillStyle = 'rgba(20,12,34,.94)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore();
    text(G.toast, W / 2, 680, 17, '#ffd76e', 'center');
  }
  requestAnimationFrame(frame);
}

// ---------- staged screenshots (?shot=cover|casebook|journal|accuse) ----------
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover'){
  startPlay('casebook', 47);
  const p = G.play;
  [0, 1, 2, 3, 4, 5, 6, 7, 8].forEach(id => p.found.add(id));
  p.combo = 11; p.bestCombo = 11; p.score = 2450; p.elapsed = 96;
  const lieIdx = p.comp.claims.findIndex(c => c.lie);
  p.accused = lieIdx; p.lieCaught = true;
  p.banner = `LIE CAUGHT +300 — ${p.comp.witness.name} blinks first.`;
  p.bannerUntil = performance.now() + 60000;
  p.lens = true; G.annotate = true;
  const target = p.comp.props[p.comp.diffs[10].prop];
  G.cursor = { x: target.x, y: target.y }; G.useCursor = true;
  G.mouse = { x: PANEL_L.x + target.x, y: PANEL_L.y + target.y };
} else if (shot === 'casebook'){
  save.unlocked = 48;
  for (let i = 0; i < 42; i++) save.stars[i] = 1 + (i % 3);
  G.chapterTab = 7; G.screen = 'casebook';
} else if (shot === 'journal'){
  save.witnessCaught = WITNESSES.slice(0, 5).map(w => w.name);
  G.journalTab = 'witnesses'; G.screen = 'journal';
} else if (shot === 'accuse'){
  startPlay('casebook', 20);
  const p = G.play;
  [0, 1, 2, 3].forEach(id => p.found.add(id));
  p.combo = 4; p.score = 780; p.elapsed = 58; p.accuseArmed = true;
  p.banner = 'ACCUSATION ARMED — one of these claims is false.';
  p.bannerUntil = performance.now() + 60000;
}
requestAnimationFrame(frame);

// hooks for the headless playtest (read-only state + the same click path)
window.__DT = {
  audit, G, save: () => save, startMode, startPlay, handleClick, panelClick, useHint, accuse,
  diffScreenPos(id, side = 'L'){
    const p = G.play, d = p.comp.diffs[id], pos = diffPos(p, d, performance.now());
    const base = side === 'L' ? PANEL_L : PANEL_R;
    return { x: base.x + pos.x, y: base.y + pos.y };
  },
  claimPos(i){ return { x: 56 + i * 330 + 158, y: 532 + 40 + 26 }; },
  buttonPos(label){ const b = G.buttons.find(b => b.label.includes(label)); return b ? { x: b.x + b.w / 2, y: b.y + b.h / 2 } : null; },
};
