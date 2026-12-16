// DOUBLETAKE — THE WITNESS LIES · catalogue data
// 48 hand-authored scenes in 8 chapters, 478 differences, 8 witnesses.
export const MUTATIONS = [
  ['vanished','vanished entirely'],['appeared','appeared from nowhere'],
  ['recoloured','changed colour and pattern'],['moved','moved to a new spot'],
  ['resized','grew or shrank'],['tilted','tilted over'],['mirrored','flipped mirror-wise'],
  ['dressed','got dressed up'],['relabelled','was relabelled'],['swapped','swapped places with its neighbour'],
  ['doubled','gained a small twin'],['glowing','started glowing'],
  ['haloed','gained a golden halo'],['shadowed','cast a long shadow'],
];
export const CHAPTERS = [
  {name:'The Parlour of Small Hours', place:'a lamplit parlour', sky:['#2b2140','#57406b'], ground:'#3a2c4e', accent:'#e8b34b', witness:0},
  {name:'Harbour of Second Glances', place:'a foggy harbour', sky:['#17344a','#2e6b7a'], ground:'#1d4356', accent:'#7fd4c1', witness:1},
  {name:'The Clockmaker\u2019s Attic', place:'a ticking attic', sky:['#3a2a18','#6b4a26'], ground:'#4a3520', accent:'#f0c060', witness:2},
  {name:'Garden of Borrowed Bees', place:'a walled garden', sky:['#1e4028','#3f7a4a'], ground:'#2a5434', accent:'#ffd166', witness:3},
  {name:'Night Train to Nowhere', place:'a midnight platform', sky:['#141c38','#2c3a6b'], ground:'#20294a', accent:'#9db4ff', witness:4},
  {name:'The Forger\u2019s Gallery', place:'a gilt gallery', sky:['#40202a','#6b3040'], ground:'#4e2833', accent:'#e8b34b', witness:5},
  {name:'Observatory of Echoes', place:'a star observatory', sky:['#10182e','#27355e'], ground:'#1a2440', accent:'#cfe3ff', witness:6},
  {name:'The Last Picture Palace', place:'a grand picture palace', sky:['#33163a','#5c2560'], ground:'#421e4a', accent:'#ff9ecb', witness:7},
];
const S = (name, diffs, par, note) => ({name, diffs, par, note});
export const SCENES = [
  // Chapter 1 — 39 differences
  S('Tea for Two Liars',5,75,'Two cups. One story too many.'), S('The Mantelpiece Alibi',6,85,'Every ornament swears it never moved.'),
  S('Curtains, Drawn Twice',6,85,'The drapes remember a different evening.'), S('A Chair Out of Place',7,95,'Someone sat here. Someone else denies it.'),
  S('The Parlour Clock Strikes Thirteen',7,95,'Thirteen chimes, twelve hours, one lie.'), S('Letters Never Sent',8,105,'Ink dries. Stories do not.'),
  // Chapter 2 — 46
  S('Fog Over Pier Nine',7,95,'The fog lifted exactly where it should not.'), S('Boats That Came Back Wrong',7,95,'Every hull returned. Not every shadow did.'),
  S('The Lighthouse Keeper\u2019s Nap',8,105,'He slept through the light changing its mind.'), S('Crates Marked Fragile',8,105,'Fragile, said the stencil. It lied twice.'),
  S('Tide Tables and Tall Tales',7,110,'The tide keeps better records than sailors.'), S('Anchor, Aweigh, Astray',9,115,'Something heavy decided to wander.'),
  // Chapter 3 — 52
  S('Gears in the Gloaming',8,105,'A gear turned the wrong way all night.'), S('The Pendulum Confession',8,105,'It swings. It also, occasionally, points.'),
  S('Dust on the Hourglass',8,110,'Dust settles where hands have been.'), S('Springs, Coiled and Otherwise',9,115,'Tension, in every sense.'),
  S('A Dozen Faces, None Agreeing',9,120,'Twelve clocks. Thirteen opinions.'), S('The Minute That Went Missing',10,125,'Sixty seconds, unaccounted for.'),
  // Chapter 4 — 58
  S('Bees in Borrowed Stripes',9,115,'The stripes are painted on. Ask the bees.'), S('The Sundial at Midnight',9,115,'It tells the time it wishes it were.'),
  S('Roses, Rearranged',9,120,'Someone pruned the evidence.'), S('The Gardener\u2019s Gloves',10,125,'Clean gloves. Muddy story.'),
  S('A Fountain Running Backwards',10,130,'Water, climbing. Witnesses, shrugging.'), S('Topiary With Intent',11,135,'The hedge is shaped like an accusation.'),
  // Chapter 5 — 64
  S('Platform Nine and Three Lies',10,125,'The departure board blinks in code.'), S('Luggage Without Owners',10,125,'Every suitcase claims it travelled alone.'),
  S('The Conductor\u2019s Second Whistle',10,130,'One whistle for leaving. One for lying.'), S('Windows on a Sleeping Train',11,135,'Reflections board without tickets.'),
  S('Signals in the Steam',11,140,'Green means go. It also means guess.'), S('The Last Carriage',12,145,'The last carriage is longer on the inside.'),
  // Chapter 6 — 68
  S('Portraits That Blink',11,135,'Blink back. They dare you.'), S('The Gilt Frame Problem',11,135,'Gold leaf hides a multitude of edits.'),
  S('Still Life, Moving Fruit',11,140,'The pear has relocated. Again.'), S('A Signature, Twice Signed',11,140,'Signed, sealed, re-signed.'),
  S('The Copy of the Copy',12,145,'Originality, at one remove.'), S('Varnish and Verdicts',12,150,'Under the varnish, another painting confesses.'),
  // Chapter 7 — 73
  S('Stars in the Wrong Order',11,140,'Constellations, editorialised.'), S('The Telescope\u2019s Alibi',12,145,'It was pointing at the moon. Allegedly.'),
  S('Comets, Catalogued Twice',12,150,'One comet, two entries, no apology.'), S('The Orrery Incident',12,150,'A brass planet defected to another orbit.'),
  S('Moonlight, Bottled',13,155,'Someone has been decanting the moon.'), S('Echoes From the Dome',13,160,'The dome repeats everything, slightly wrong.'),
  // Chapter 8 — 78
  S('Reel One: The Usherette',12,150,'She saw the film. She also saw through it.'), S('Marquee of Missing Letters',13,155,'The title is missing exactly one truth.'),
  S('The Projectionist\u2019s Cut',13,160,'Four frames removed. One of them mattered.'), S('Balcony Seats, Empty Twice',13,160,'Reserved for guests who never existed.'),
  S('Intermission Confessions',13,165,'Ice cream melts. Alibis too.'), S('The Final Frame',14,180,'Freeze it here. Now accuse the lie.'),
];
export const WITNESSES = [
  {name:'Madame Odile Vane', role:'Parlour hostess', quirk:'Counts teacups when nervous. There are never the same number twice.', tell:'Her left eyebrow rises on the lie.', reliability:72},
  {name:'Captain Bram Holt', role:'Harbour master', quirk:'Swears by the tide table he himself rewrites nightly.', tell:'He salutes the wrong boat.', reliability:64},
  {name:'Elsie Cogwright', role:'Clockmaker', quirk:'Hears a tick where others hear silence; usually right.', tell:'She winds an invisible key.', reliability:81},
  {name:'Thaddeus Bramble', role:'Head gardener', quirk:'Talks to the topiary. The topiary, worryingly, answers.', tell:'He prunes the air mid-sentence.', reliability:58},
  {name:'Inspector Vera Quill', role:'Railway inspector', quirk:'Has inspected every train twice and believed none of them.', tell:'Her pencil stops exactly on the lie.', reliability:88},
  {name:'Casimir Faux', role:'Art restorer', quirk:'Restores paintings to how they never were.', tell:'He admires his own forgery.', reliability:41},
  {name:'Dr. Noor Aster', role:'Astronomer', quirk:'Catalogues comets she insists are following her.', tell:'She looks up before lying.', reliability:79},
  {name:'Lola Marquee', role:'Picture-palace usherette', quirk:'Has seen the final frame four hundred times. It changes.', tell:'Her torch flickers on the lie.', reliability:67},
];
export const MODES = [
  {id:'casebook', name:'CASEBOOK', desc:'48 scenes, 8 chapters, 144 stars. The full investigation.'},
  {id:'daily', name:'DAILY DOUBLE', desc:'One seeded scene a day. Keep the streak alive.'},
  {id:'endless', name:'ENDLESS TWINS', desc:'Scene after scene until you close the book.'},
  {id:'blitz', name:'BLITZ 90', desc:'90 seconds. Every find buys time. How far can you get?'},
  {id:'zen', name:'ZEN PARLOUR', desc:'No timer, no penalties. Just looking, slowly.'},
  {id:'interrogation', name:'INTERROGATION', desc:'No hints. Accuse the lie for +600, miss for \u2212300.'},
  {id:'coldcase', name:'COLD CASE', desc:'75 seconds, 12 differences, wrong click costs 10s.'},
];
export const TROPHIES = [
  'First Slip Spotted','Ten Slips','Fifty Slips','A Hundred Slips','Two Hundred Slips','All 478 Slips',
  'First Lie Accused','Ten Lies Caught','Twenty-Five Lies','Every Witness Caught','Flawless Scene','Five Flawless',
  'Combo x3','Combo x5','Hintless Hero','Lens Master','Chapter One Closed','Half the Casebook','Casebook Complete',
  '144 Stars','Daily Double x3','Daily Streak 7','Blitz Runner','Blitz 20 Finds','Cold Case Cracked','Interrogator',
  'Zen Master','Endless x5','Speed Reader','Par Beater','Night Owl','Pattern Spotter','Halo Hunter','Shadow Chaser',
  'Twin Finder','The Witness Lies — Solved',
].map((name,i)=>({id:'t'+i, name, desc:[
  'Find your first difference.','Find 10 differences.','Find 50 differences.','Find 100 differences.','Find 200 differences.','Find all 478 campaign differences.',
  'Accuse a lie correctly.','Catch 10 lies.','Catch 25 lies.','Catch a lie from every witness.','Clear a scene with no wrong clicks.','Clear 5 scenes flawlessly.',
  'Reach a x3 combo.','Reach a x5 combo.','Clear a scene without hints.','Find 10 differences with the lens open.','Finish chapter 1.','Finish 4 chapters.','Finish all 48 scenes.',
  'Earn all 144 stars.','Play 3 Daily Doubles.','Hold a 7-day daily streak.','Score in Blitz 90.','Find 20 in one Blitz.','Clear a Cold Case.','Accuse correctly in Interrogation.',
  'Clear 3 Zen scenes.','Clear 5 Endless scenes.','Find a difference in under 3 seconds.','Beat par time.','Play after midnight.','Spot a recoloured pattern.','Spot a halo.','Spot a long shadow.',
  'Spot a doubled twin.','Clear the Final Frame and catch its lie.',
][i]}));
export const PROP_KINDS = [
  'house','tree','lamp','boat','clock','chair','table','book','bottle','key','hat','shoe','umbrella','teapot','cup',
  'flower','mushroom','cat','dog','bird','fish','butterfly','star','moon','sun','cloud','mountain','bridge','tower',
  'windmill','car','bicycle','train','plane','rocket','balloon','kite','guitar','drum','bell','candle','lantern',
  'mirror','door','window','sign','barrel','crate','jewel','crown','sword','shield','potion','scroll','telescope','anchor','lighthouse',
  'gear','planet','rope',
];
// Short tags only: every label fits its paper tag whole, never truncated.
export const LABELS = ['FRAGILE','UP ↑','NO. 9','EST. 1899','SHAKE? NO','PARLOUR','TICKETS','MIND GAP','FRESH','ARCHIVE','WET PAINT','RESERVED'];
// Chapter-coherent prop pools: each chapter's scenes are dressed from its own
// world (parlour things in the parlour, harbour things on the pier, ...),
// filled out from the full catalogue only when a scene needs more props.
export const CHAPTER_PROPS = [
  ['lamp','chair','table','teapot','cup','book','clock','candle','mirror','door','window','hat','key','bottle','cat','guitar'],
  ['boat','anchor','lighthouse','barrel','crate','sign','bird','fish','lamp','rope','bridge','cloud','moon','bottle','key','dog'],
  ['clock','key','gear','candle','lantern','book','bottle','mirror','bell','scroll','hat','chair','table','door','window','cat'],
  ['flower','mushroom','tree','butterfly','bird','cat','dog','sun','cloud','hat','umbrella','shoe','bicycle','kite','balloon','cup'],
  ['train','sign','lamp','clock','hat','shoe','book','bottle','key','door','window','lantern','crate','barrel','cat','moon'],
  ['mirror','crown','jewel','sword','shield','book','scroll','candle','lantern','door','window','hat','key','cat','flower','bottle'],
  ['telescope','star','moon','rocket','planet','cloud','book','scroll','lantern','candle','key','mirror','window','cat','bird','jewel'],
  ['lantern','lamp','hat','shoe','guitar','drum','bell','crown','star','moon','mirror','door','sign','cat','flower','key'],
].map(pool => pool.filter(k => PROP_KINDS.includes(k)));
export const TOTAL_DIFFS = SCENES.reduce((a,s)=>a+s.diffs,0);
