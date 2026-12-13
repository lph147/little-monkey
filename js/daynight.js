// Day and night, and rain (decided 7 November 2026, the owner's idea: the seasons, the evening and the night were only in
// the master's year, and everywhere else it was always a summer's day). Where the area's dayNight.if matches (Flower
// Fruit Mountain from chapter 1, once the troop has its home in the Water Curtain Cave; the human world always), a clock
// runs while you're out on the map, never in a card, a battle, a scene or a conversation: a day is DAY_MS, about 15
// minutes of day, the light warming towards evening, then about 5 minutes of night, and dawn (S.clock: t, how far into
// today, n, the days gone by, and what you've done today, for the recap at bedtime; an old game starts in the morning).
// At night it's dark blue, a tint you can still see through on a phone, lamplit windows and fires glowing through it, the
// moon and stars over the places outdoors, and fireflies on Flower Fruit Mountain; the troop sleeps in the Water Curtain
// Cave and the human world's streets are quieter (the area's dayNight.sleep: who sleeps where, js/world.js's
// placeCharacters asking nightSpot), but anyone with a ! or ? over them, following you, in a lesson or hiding stays up, and
// someone you're beside never vanishes in front of you (they go to bed once you've gone). Sleeping (the sleep step) skips
// to the next morning, after a recap of the day: the words you caught, the questions you answered and the friends you
// made, with a quick review of the day's words if you like (bedtimeCard). Every so often in the daytime it rains outdoors
// for a minute or two (rainNow: one spell a day, at its own time), never in winter, light or heavy (rainHeavy); the first
// rain teaches 下雨, and the first heavy rain 大雨 (下大雨了！).
// (Loaded after js/snowball.js: it draws over everything js/draw.js and js/seasons.js draw.)

/* ---- the clock ---- */
const DAY_MS = 20 * 60000;                     // a day, on the map
const DUSK = .65, NIGHT = .75, DAWN = .975;    // where in the day evening begins (13 minutes in), night (15) and dawn (19½)
const NIGHT_DARK = .5, INDOOR_DARK = .22;      // how dark it gets at night, outdoors and indoors (a cave, the classroom)
const NIGHT_FADE_MS = 900;                           // someone going to bed or getting up, fading out or in, while you're there
const clockOn = () => !!(AREA.dayNight && S && S.clock && S.areas && S.areas[AREA.number] && matches(AREA.dayNight.if || {}));
const dayFrac = () => ((S.clock.t || 0) % DAY_MS + DAY_MS) % DAY_MS / DAY_MS;
function dayPart(){ if (!clockOn()) return null; const f = dayFrac(); return f < DUSK ? 'day' : f < NIGHT ? 'evening' : f < DAWN ? 'night' : 'dawn'; }
const isNight = () => { const p = dayPart(); return p === 'night' || p === 'dawn'; };   // (who's asleep: from nightfall till the day begins)
const indoors = (id = PLACE) => !!(PLACES[id] || {}).indoors;
function newDay(c = S.clock){ Object.assign(c, {turn0:S.turn || 0, friends0:[...S.friends], caught:[]}); }   // what's done today starts again (the recap)
function noteCaught(w){ if (S.clock && !(S.clock.caught || (S.clock.caught = [])).includes(w)) S.clock.caught.push(w); }   // a word caught today (setSeen, js/state.js)
// The clock runs a frame at a time (update, js/input.js), while you're out on the map; a frame's time at most a quarter
// of a second, so a pause (a card, the page hidden) never jumps it on. It's saved now and then, and whenever the game is.
let clockLast = 0, clockSaved = 0;
function tickClock(now){
  const dt = clockLast ? clamp(now - clockLast, 0, 250) : 0; clockLast = now;
  if (mode === 'play' && skyPart() !== skyShown) drawSky();   // (the sun or the moon in the screen's corner, as the time of day changes)
  if (sleepAt){ nightPasses(now); return; }   // (asleep at bedtime: the night going by)
  if (!clockOn() || !modal.hidden || talkNext) return;
  S.clock.t = (S.clock.t || 0) + dt;
  if (S.clock.t >= DAY_MS){ S.clock.t -= DAY_MS; S.clock.n = (S.clock.n || 0) + 1; newDay(); }   // (a new day, without sleeping: today starts again)
  if (Math.abs(S.clock.t - clockSaved) > 30000){ clockSaved = S.clock.t; save(); }
}
// Night falling or the day coming (or rain beginning or stopping), since the world was last placed for it: everyone's
// placed again, those going to bed or getting up fading out or in (nightFall), and the area's events run (the first night
// teaches 晚上, the first rain 下雨). update (js/input.js) asks, whenever you're free to move.
let clockSeen = null, nightFall = false;
function clockNews(){
  const k = (isNight() ? 'n' : 'd') + (rainingHere() ? 'r' : '');
  if (clockSeen === null || k === clockSeen){ clockSeen = k; return false; }
  const was = clockSeen; clockSeen = k;
  if (was[0] !== k[0]){ nightFall = true; try { placeCharacters(); } finally { nightFall = false; } }
  return true;
}

/* ---- who sleeps where ---- */
// The area's dayNight.sleep: a list of {who, if, place, at, stay}. who: 'monkeys' (the troop: no look of an animal's, not
// flying, not a person) or 'people'; if: while it applies; place and at: where they sleep, a spot each ([x, y, facing],
// facing 'bed' for one lying in a bed), the first to go to bed the first spot, and anyone more than its spots elsewhere in
// it, out of sight; with no place, they go indoors, out of sight; stay: those who stay up all the same, such as the night
// market's stallholders.
const isMonkey = c => !c.person && !c.look && !c.flies && !c.cart;
const CHARACTER = new Map(AREA.characters.map(c => [c.id, c]));
const ruleFor = n => { const c = CHARACTER.get(n.id) || {};
  return (AREA.dayNight && AREA.dayNight.sleep || []).find(r => (r.who === 'people' ? !!c.person : isMonkey(c)) && (!r.if || matches(r.if)) && !(r.stay || []).includes(n.id)); };
// Staying up: with a ! or ? over them, something kept for you, in a lesson, hiding, or out of their place for the story
// just now (someone a step has walked somewhere and parked).
const staysUp = n => S.following.includes(n.id) || inClass.has(n.id) || !!keptFor(n) || sealFor(n) || (AREA.bubbles[n.id] || []).some(b => matches(b.if)) || (HIDE && HIDE.by === n.id) || n.calls > performance.now();
let placedIn = null;   // the place characters were last placed for (placeCharacters): a fresh place puts everyone where they are tonight
const ghosts = [];     // those fading out where they were, as they go to bed or get up while you're there: {n, x, y, dir, asleep, bed, t0}
// Where everyone sleeps tonight (placeCharacters asks once each time it places them): a Map from each sleeper's id to
// {place, x, y, facing, bed} (place 'gone': indoors, or elsewhere in the cave, out of sight). Each rule's spots go to its
// characters in the content's order, whether they're up or not, so no-one moves from bed to bed as others get up.
function nightPlan(){
  const plan = new Map();
  if (!isNight()) return plan;
  const count = new Map();
  for (const n of ALL_NPCS){
    const r = ruleFor(n); if (!r) continue;
    const i = count.get(r) || 0; count.set(r, i + 1);
    if (staysUp(n)) continue;
    const at = r.place && (r.at || [])[i];
    plan.set(n.id, at ? {place:r.place, x:at[0], y:at[1], facing:at[2] === 'bed' ? 'down' : at[2], bed:at[2] === 'bed'} : {place:'gone', x:-9, y:-9});
  }
  return plan;
}
// Where n is tonight, from the plan: its spot, or null if it's up. Someone beside you, up, stays up till you've gone,
// except as night falls: then they go to bed, fading out (nightFall).
function nightSpot(n, plan){
  const spot = plan.get(n.id);
  if (!spot || (!n.asleep && n.place === PLACE && placedIn === PLACE && !nightFall)) return null;
  return spot;
}
// Someone going to bed or getting up while you're there (placeCharacters): they fade out where they were, and in where
// they are now.
function sleptOrWoke(n, was){
  const now = performance.now();
  if (was.here) ghosts.push({n, x:was.x, y:was.y, dir:was.dir, asleep:was.asleep, bed:was.bed, t0:now});
  if (n.place === PLACE) n.fadeIn = now;
}
function asleepNote(n){ const c = CHARACTER.get(n.id), en = c && c.name ? c.name.en : 'monkey'; return `The ${en.charAt(0).toLowerCase() + en.slice(1)} is fast asleep. Shh!`; }
const fadeOf = (n, now) => n.fadeIn && now - n.fadeIn < NIGHT_FADE_MS ? (now - n.fadeIn) / NIGHT_FADE_MS : 1;
// Asleep: lying in a bed, under a blanket, or curled up on the floor, eyes shut, little Zs floating up from them; a little
// one smaller. A at them: they're fast asleep (interact, js/world.js).
function drawSleeper(n, X, Y, now, bed){
  const small = SMALL.has(n.kind);
  if (bed){ drawInBed(n.kind, X, Y); }
  else {
    const spr = sittingSprite(n.kind, n.dir === 'left' ? 'left' : 'right', true, true), px = small ? SMALL_PX : T;
    R(b, X + 3, Y + 15, 10, 1, 'rgba(0,0,0,.22)');
    b.drawImage(spr, X + (T - px) / 2, Y + T - px + 1, px, px);
  }
  const ph = ((now + n.x * 731 + n.y * 377) % 2600) / 2600;   // a Z drifting up now and then
  b.globalAlpha *= 1 - ph; zee(X + 10 + Math.round(ph * 6), Y - 2 - Math.round(ph * 12), 3 + Math.round(ph * 2), '#CFE8F7'); b.globalAlpha = 1;
}
function drawInBed(kind, X, Y){   // in a stone bed: its head on the pillow, the rest under a blanket (as you are: drawAsleep, js/draw.js)
  b.drawImage(asleepSpriteOf(kind), X + 2, Y - 1);
  const pal = PALS[kind] || PALS.player;
  R(b, X + 1, Y + 6, 14, 7, '#2E2A26'); R(b, X + 2, Y + 6, 12, 6, '#8A6A9E'); R(b, X + 2, Y + 6, 12, 1, '#B49AC4');
  R(b, X + 4, Y + 5, 8, 2, '#8A6A9E'); R(b, X + 4, Y + 5, 8, 1, '#B49AC4'); R(b, X + 2, Y + 11, 12, 1, '#5E4A70');
  R(b, X + 11, Y + 6, 3, 2, pal.f || '#8C5A33');
}
function asleepSpriteOf(kind){
  const k = 'asleepOf' + kind; if (spriteCache[k]) return spriteCache[k];
  return spriteCache[k] = sprite(ASLEEP, PALS[kind] || PALS.player);
}
function drawGhosts(cx, cy, now){   // those fading out, going to bed or getting up
  for (let i = ghosts.length - 1; i >= 0; i--){
    const g = ghosts[i], p = (now - g.t0) / NIGHT_FADE_MS;
    if (p >= 1){ ghosts.splice(i, 1); continue; }
    const X = g.x*T - cx, Y = g.y*T - cy;
    if (X < -T || Y < -T || X > VW*T || Y > VH*T) continue;
    b.globalAlpha = 1 - p;
    if (g.asleep) drawSleeper({...g.n, x:g.x, y:g.y, dir:g.dir}, X, Y, now, g.bed);
    else drawEntityMonkey(g.n.kind, X, Y, g.dir, now, 0, 0, g.x + g.y);
    b.globalAlpha = 1;
  }
}

/* ---- the light ---- */
// How the light is now: dark (0 to 1, how far into the night), warm (the evening's glow) and rose (dawn's), or null by day.
function lightNow(){
  const p = dayPart(); if (!p || p === 'day') return null;
  const f = dayFrac();
  if (p === 'evening'){ const k = (f - DUSK) / (NIGHT - DUSK); return {dark:k * k, warm:Math.sin(Math.min(1, k * 1.3) * Math.PI), rose:0}; }
  if (p === 'night') return {dark:1, warm:0, rose:0};
  const k = (f - DAWN) / (1 - DAWN); return {dark:1 - k, warm:0, rose:Math.sin(k * Math.PI)};
}
// The light, each frame, over the world (drawWorld, js/draw.js): the evening's warmth, then the dark blue of night, lamplit
// windows and doorways, lanterns and fires glowing through it, and outdoors the moon and stars in the water, and fireflies; at dawn,
// a rosy light. Not in a place that's always night (its own night, js/mountain.js), nor in the master's year's evening
// (js/seasons.js draws its own).
function drawDaylight(cx, cy, sh, now){
  const L = lightNow(); if (!L) return;
  const P = PLACES[PLACE] || {};
  if (P.night || (AREA.seasons && AREA.seasons.evening && seasonNow() && matches(AREA.seasons.evening))) return;
  const W = VW*T, inside = indoors();
  if (L.warm){ b.globalAlpha = L.warm * (inside ? .07 : .2); R(b, 0, 0, W, sh, '#FF8A3C'); b.globalAlpha = L.warm * .08; R(b, 0, 0, W, sh, '#6A2A6A'); }
  if (L.dark){ b.globalAlpha = L.dark * (inside ? INDOOR_DARK : NIGHT_DARK); R(b, 0, 0, W, sh, '#0A1030'); }
  if (L.rose){ b.globalAlpha = L.rose * .14; R(b, 0, 0, W, sh, '#FF9EB0'); }
  b.globalAlpha = 1;
  if (L.dark > .25) lamplight(cx, cy, Math.min(1, (L.dark - .25) / .5), now);
  if (!inside && L.dark > .4 && !GLOOM) skyInWater(cx, cy, sh, now, Math.min(1, (L.dark - .4) / .4));
  if (!inside && L.dark > .6 && (AREA.number === 1 || P.borrowed || P.fireflies) && fireflyPlace()) fireflies(cx, cy, sh, now, (L.dark - .6) / .4);   // (on Flower Fruit Mountain, and over the human world's rice fields: a place's fireflies)
  if (!inside && L.dark > .5 && P.nightBats) nightBats(cx, cy, now, P.nightBats, Math.min(1, (L.dark - .5) / .3));   // (bats round the town's lanterns)
  if (L.dark > .25) glowingAnimals(cx, cy, now, Math.min(1, (L.dark - .25) / .5));   // (fireflies you've met glowing, a moth at its lamp)
  if (!inside && L.dark > .6 && mode === 'play' && now > cricketAt){ cricketAt = now + 2500 + Math.random() * 4500; SFX.cricket(); }   // crickets, now and then
}
// Lamplight at night: the windows and doors of the houses, warm yellow, a soft glow round them; the teahouse's lanterns;
// and any fire, drawn again over the dark, as it shines (drawFires, js/year.js).
const LIT_HOUSES = ['jHouse', 'townSchool', 'teahouse'];
let cricketAt = 0;
function lamplight(cx, cy, k, now){
  const glow = (x, y, w, h, a) => { b.globalAlpha = a * .18 * k; R(b, x - 2, y - 2, w + 4, h + 4, '#FFC870'); b.globalAlpha = a * .85 * k; R(b, x, y, w, h, '#F4CF7A'); };
  for (const p of OBJECT_PIECES){
    const X = p.x * T - cx, Y = p.y * T - cy, W = p.w * T, H = p.h * T;
    if (X > VW*T + 8 || Y > VH*T + 8 || X + W < -8 || Y + H < -8) continue;
    const flick = .9 + .1 * Math.sin(now / 400 + p.x * 3);
    if (LIT_HOUSES.includes(p.look)){
      const d = doorOf(X, W, Y + H);
      if (W >= 64) for (const wx of [X + 8, X + W - 16, ...(W >= 112 ? [X + Math.round(W / 4) - 4, X + Math.round(W * 3 / 4) - 4] : [])]) glow(wx + 1, d.y + 2, 6, 6, flick);
      else if (W >= 48) for (const wx of [X + 6, X + W - 12]) glow(wx + 1, d.y + 2, 4, 6, flick);
      b.globalAlpha = .35 * k; R(b, d.x + 1, d.y + 1, 8, 15, '#F4CF7A');   // light round the door's edges
      if (p.look === 'teahouse') for (const lx of [X + 10, X + W - 12]){ b.globalAlpha = .3 * k * flick; disc(b, lx + 1, Y + H - 30, 6, '#FF6A40'); b.globalAlpha = .9 * k; oval(b, lx + 1, Y + H - 30, 3, 4, '#F05A40'); }
    } else if (p.look === 'mudHouse'){
      const y0 = p.y * T - 6 - cy, h0 = H + 6, roofH = Math.round(h0 * .5);
      glow(X + 7, y0 + roofH + 8, 5, 3, flick);
    }
    b.globalAlpha = 1;
  }
  b.globalAlpha = 1;
  if (typeof drawFires === 'function') drawFires(cx, cy, now);
}
// The time of day, in the screen's top right corner (decided 10 November 2026, after playing it: the moon and stars were
// painted over the map, on the trees, though you see the world from above): a sun by day, a low sun in the evening and at
// dawn, a moon at night, on a small round plate, wherever the day goes round, so you know when the animals and treasures
// of the day or the night are about. A place that's always night shows its moon, and the master's year's evening its low sun.
const SKY_ICONS = {day:['☀️', 'Daytime'], evening:['🌅', 'Evening'], night:['🌙', 'Night'], dawn:['🌅', 'Dawn']};
function skyPart(){
  const P = PLACES[PLACE] || {};
  if (P.night) return 'night';
  if (AREA.seasons && AREA.seasons.evening && seasonNow() && matches(AREA.seasons.evening)) return 'evening';
  return dayPart();
}
let skyShown = null;   // (what the corner shows now)
function drawSky(){
  const el = $('#sky'); if (!el) return;
  const part = mode === 'play' ? skyPart() : null;
  el.hidden = !part;
  if (part && part !== skyShown){ el.innerHTML = pixelIcons(SKY_ICONS[part][0]); el.setAttribute('aria-label', SKY_ICONS[part][1]); }
  el.onclick = skyTap;   // (a tap tells you more: skyWords)
  skyShown = part;
}
// What the time of day's badge tells you when you tap it (decided 11 November 2026, from a mock-up), in a message like any
// other: what time it is and how long till it changes, in minutes out on the map (the clock only runs there); and at
// night, that the animals of the day are asleep, and how many of the area's night animals you've found, if it has a group
// of them. short: just the time and how long, for the map's corner, which a keyboard or a controller can reach.
function skyWords(short){
  const part = skyPart(); if (!part) return '';
  const [icon, name] = SKY_ICONS[part], clock = dayPart() === part && !(PLACES[PLACE] || {}).night;   // (by the clock, not a place that's always night, nor the master's year's evening)
  const mins = f => Math.max(1, Math.round((f * DAY_MS - (S.clock.t || 0)) / 60000)), till = f => mins(f) === 1 ? 'about a minute' : `about ${mins(f)} minutes`;
  const next = !clock ? '' : part === 'night' ? `Morning comes in ${till(1)}.` : part === 'dawn' ? 'Morning is coming.' : `Night falls in ${till(NIGHT)}.`;
  if (short) return !clock || part === 'dawn' ? `${icon} ${name}` : `${icon} ${part === 'night' ? `Morning in ${mins(1)}` : `Night in ${mins(NIGHT)}`} min`;   // (short enough not to cover the map's places)
  const night = part === 'night' ? ANIMALS.filter(a => a.group === 'night' && inChapter(a)) : [];
  return [`${icon} ${name}.`, part === 'night' ? 'The animals of the day are asleep.' : '',
    night.length ? `${(AREA.animalGroups || {}).night || 'Night animals'} found: ${night.filter(a => S.met.includes(a.id)).length}/${night.length}.` : '', next].filter(Boolean).join(' ');
}
function skyTap(){ if (canAct() && $('#saybox').hidden) toast(skyWords()); }   // (only while you're free to move about, and never over another message)
// The night sky, where you'd really see it from above: in the water (decided the same day). Stars shimmer in every square
// of open water in view. The moon lies only in still water, a pond or a pool, in its middle (moonSpot; decided 10 November
// 2026, after playing it: in a river it didn't feel natural, and one river runs through several places, so you met its
// moon again and again; nor in the sea, for now): rivers, brooks and the sea have stars alone. Never over a bank (SKY_EDGE
// pixels in from one), nor over anything on the water or above it: a tree's leaves, someone standing or swimming in it.
// It's drawn on a canvas of its own, the screen's size (the water its window, then what's over the water rubbed out), and
// put on the screen over the dark, so it shines.
const SKY_WATER = ['water', 'sea'], SKY_EDGE = 4, MOON_ROOM = 2, MOON_POND = 8, SKY_STAR = '#BFD0F5';   // (MOON_ROOM: the open water the moon needs every way from its middle, in half squares; MOON_POND: a pond is no longer than this, in squares)
const skyCanvas = document.createElement('canvas'); skyCanvas.width = VW*T; skyCanvas.height = VH*T;
const skyG = skyCanvas.getContext('2d');
const skyWet = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && SKY_WATER.includes(tileAt(x, y).look);
// The place's ponds: each stretch of water that's shut in (it never reaches the map's edge, as a river does, even under a
// bridge, stepping stones or a walkway) and no longer than MOON_POND squares either way (a brook can be shut in too, behind
// the trees at each end, such as the south slope's). Each square of open water in one, 'x,y', with its pond's middle (in
// half squares).
function pondSquares(){
  const joined = (x, y) => { if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return false; const l = tileAt(x, y).look; return WATERY.includes(l) || WET_TOO.includes(l) || OVER_WATER.includes(l); };
  const seen = new Set(), ponds = new Map();
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++){
    if (!joined(x, y) || seen.has(x + ',' + y)) continue;
    const todo = [[x, y]], all = []; let edge = false, x0 = x, x1 = x, y0 = y, y1 = y;
    seen.add(x + ',' + y);
    while (todo.length){
      const [a, c] = todo.pop(); all.push([a, c]);
      if (a === 0 || c === 0 || a === COLS - 1 || c === ROWS - 1) edge = true;
      x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, c); y1 = Math.max(y1, c);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (joined(a + dx, c + dy) && !seen.has((a + dx) + ',' + (c + dy))){ seen.add((a + dx) + ',' + (c + dy)); todo.push([a + dx, c + dy]); }
    }
    if (edge || Math.max(x1 - x0, y1 - y0) + 1 > MOON_POND) continue;
    const middle = [all.reduce((n, [a]) => n + a * 2 + 1, 0) / all.length, all.reduce((n, [, c]) => n + c * 2 + 1, 0) / all.length];
    for (const [a, c] of all) if (tileAt(a, c).look === 'water') ponds.set(a + ',' + c, middle);
  }
  return ponds;
}
let moonPlace = null, moonAt = null;   // (worked out once for the place you're in)
function moonSpot(){   // where the moon lies in this place's water, [x, y] in the map's pixels (null: it has no pond with room for it)
  if (moonPlace === PLACE) return moonAt;
  moonPlace = PLACE; moonAt = null;
  // every point half a square apart in a pond: how many half squares of its water lie every way from it (4 at most); the most wins, and of those, the nearest its pond's middle
  const ponds = pondSquares(), still = (x, y) => ponds.has(x + ',' + y);
  const open = (hx, hy, r) => { for (let y = Math.floor((hy - r) / 2); y < Math.ceil((hy + r) / 2); y++) for (let x = Math.floor((hx - r) / 2); x < Math.ceil((hx + r) / 2); x++) if (!still(x, y)) return false; return true; };
  let best = MOON_ROOM - 1, near = 0;
  if (ponds.size) for (let hy = 1; hy < ROWS * 2; hy++) for (let hx = 1; hx < COLS * 2; hx++){
    const middle = ponds.get(Math.floor(hx / 2) + ',' + Math.floor(hy / 2)); if (!middle) continue;
    let r = 0; while (r < 4 && open(hx, hy, r + 1)) r++;
    const d = Math.hypot(hx - middle[0], hy - middle[1]);
    if (r > best || (r === best && moonAt && d < near)){ best = r; near = d; moonAt = [hx * T / 2, hy * T / 2]; }
  }
  return moonAt;
}
function waterInView(cx, cy, sh){   // the water in view, a rectangle a square, [x, y, w, h] on the screen, in from each bank it has; and which square, [.., x, y]
  const out = [];
  for (let y = Math.floor(cy / T); y*T < cy + sh; y++) for (let x = Math.floor(cx / T); x*T < cx + VW*T; x++){
    if (!skyWet(x, y)) continue;
    const l = noBank(x - 1, y) ? 0 : SKY_EDGE, r = noBank(x + 1, y) ? 0 : SKY_EDGE, t = noBank(x, y - 1) ? 0 : SKY_EDGE, d = noBank(x, y + 1) ? 0 : SKY_EDGE;
    out.push([x*T - cx + l, y*T - cy + t, T - l - r, T - t - d, x, y]);
  }
  return out;
}
// Something seen on the water only (the night sky in it, the rain's rings on it): painted on a canvas of its own, the
// screen's size, through the water in view as its window (paint(g, pools): pools as waterInView gives them), then whatever
// is over the water rubbed out of it, a tree's leaves, someone standing or swimming in it, and the canvas put on the
// screen, a see-through (1: as painted).
function throughWater(cx, cy, sh, a, paint){
  const pools = waterInView(cx, cy, sh); if (!pools.length) return;
  const g = skyG, W = VW*T, H = VH*T;
  if (skyCanvas.width !== W || skyCanvas.height !== H){ skyCanvas.width = W; skyCanvas.height = H; }   // (the screen's size changed: setView, js/art.js)
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  g.save(); g.beginPath(); for (const [x, y, w, h] of pools) g.rect(x, y, w, h); g.clip();   // the water: its window
  paint(g, pools);
  g.restore();
  g.globalCompositeOperation = 'destination-out';   // and whatever's over the water hides it
  for (const c of [baseCanvas, topCanvas]){ const x = Math.max(0, cx), y = Math.max(0, cy), w = Math.min(c.width, cx + W) - x, h = Math.min(c.height, cy + H) - y; if (w > 0 && h > 0) g.drawImage(c, x, y, w, h, x - cx, y - cy, w, h); }   // (as drawLayer, js/draw.js)
  for (const p of OBJECT_PIECES) if (!p.baked) for (const pic of [p.base, p.top]) if (pic) g.drawImage(pic, p.x0 - cx, p.y0 - cy);   // the fruit trees
  const hide = (x, y) => R(g, x*T - cx - 2, y*T - cy - 10, T + 4, T + 10, '#000');
  for (const n of [...NPCS, ...FOLLOWERS]) hide(n.x, n.y);   // someone in the water, such as the little monkeys splashing in the brook
  if (canWild()) for (const an of ANIMALS) if (an.swims && atSpot(an)) hide(an.at[0], an.at[1]);   // or swimming on it, such as the duck
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  b.globalAlpha = a; b.drawImage(skyCanvas, 0, 0); b.globalAlpha = 1;
}
function skyInWater(cx, cy, sh, now, a){
  throughWater(cx, cy, sh, a, (g, pools) => {
    // stars: single pale blue dots (SKY_STAR), one or two in most squares, each shimmering slowly and never going out, so that
    // nothing in the water looks like the gold cross that twinkles on something with a word to find (sparkle, js/draw.js;
    // decided 10 November 2026, after playing it: a few bigger stars, cream crosses that flared, were taken for it)
    for (const [, , , , x, y] of pools){
      const X = x*T - cx, Y = y*T - cy;
      for (let i = 0; i < 2; i++){
        if (rnd(x, y, 980 + i) < .45) continue;
        g.globalAlpha = .45 + .25 * Math.sin(now / 1100 + x * 3 + y * 5 + i * 2);
        R(g, X + 2 + Math.floor(rnd(x, y, 960 + i) * 12), Y + 2 + Math.floor(rnd(x, y, 970 + i) * 12), 1, 1, SKY_STAR);
      }
    }
    g.globalAlpha = 1;
    const moon = moonSpot();
    if (moon){
      const mx = Math.round(moon[0] - cx), my = Math.round(moon[1] - cy), wob = Math.floor(now / 500) % 3;
      g.globalCompositeOperation = 'destination-out'; disc(g, mx, my, 8, '#000');                       // no stars where the moon is
      g.globalCompositeOperation = 'source-over'; disc(g, mx - 1, my + 1, 6, '#F2EBC2');                // the moon:
      g.globalCompositeOperation = 'destination-out'; disc(g, mx + 3, my - 2, 6, '#000');               // a crescent,
      R(g, mx - 8, my - 1 + wob, 9, 1, '#000'); R(g, mx - 6, my + 4 - wob, 8, 1, '#000');               // rippling,
      g.globalCompositeOperation = 'destination-over'; g.globalAlpha = .22; disc(g, mx - 1, my + 1, 9, '#F2EBC2');   // its glow on the water behind it
    }
  });
}
// Fireflies, on Flower Fruit Mountain at night (not in winter, nor among thick trees): little green-gold lights drifting
// and blinking over the grass.
const fireflyPlace = () => { const s = seasonNow(); return !GLOOM && s !== 'winter' && s !== 'autumn'; };
function fireflies(cx, cy, sh, now, a){
  const W = VW*T;
  for (let i = 0; i < 12; i++){
    const x = ((rnd(i, 11, 950) * (W + 60) + Math.sin(now / 1900 + i * 1.7) * 18 - cx * .9) % (W + 60) + W + 60) % (W + 60) - 30;
    const y = ((rnd(i, 12, 951) * (sh + 40) + Math.cos(now / 2300 + i) * 12 - cy * .9) % (sh + 40) + sh + 40) % (sh + 40) - 20;
    const blink = Math.max(0, Math.sin(now / 520 + i * 2.4));
    if (blink < .2) continue;
    b.globalAlpha = a * blink * .35; R(b, Math.round(x) - 1, Math.round(y) - 1, 3, 3, '#D8F27A');
    b.globalAlpha = a * blink; R(b, Math.round(x), Math.round(y), 1, 1, '#F6FFB0');
  }
  b.globalAlpha = 1;
}

// Bats flitting round the town's lanterns at night (a place's nightBats: where they circle), dark little shapes, their wings
// flapping, two at each (decided 8 November 2026, the polish plan).
function nightBats(cx, cy, now, spots, a){
  b.globalAlpha = a;
  spots.forEach(([x, y], i) => { for (let j = 0; j < 2; j++){
    const t = now / (700 + j * 230) + i * 2 + j * 3, X = Math.round(x * T - cx + 8 + Math.cos(t) * (10 + j * 4)), Y = Math.round(y * T - cy + 2 + Math.sin(t * 1.3) * 5), up = Math.floor(now / 90 + j + i) % 2;
    R(b, X - 1, Y, 3, 2, '#100C16'); R(b, X - 1, Y - 1, 1, 1, '#100C16'); R(b, X + 1, Y - 1, 1, 1, '#100C16');   // its body and ears
    R(b, X - 5, Y + (up ? -1 : 1), 4, 1, '#100C16'); R(b, X + 2, Y + (up ? -1 : 1), 4, 1, '#100C16'); R(b, X - 2, Y, 1, 1, '#100C16'); R(b, X + 2, Y, 1, 1, '#100C16');   // wings, flapping
  }});
  b.globalAlpha = 1;
}
// Animals that glow at night, drawn again over the dark: the fireflies you've met, out over the grass (an animal's glows),
// and a moth circling its lamp (glows: 'lamp'), its lantern lit.
function glowingAnimals(cx, cy, now, k){
  if (!canWild()) return;
  const glowAt = (a, x, y) => {
    const X = x * T - cx + 8, Y = y * T - cy + 4, fl = .75 + .25 * Math.sin(now / 300 + x * 2 + y);
    if (a.glows === 'lamp'){ b.globalAlpha = .26 * k * fl; disc(b, X, Y + 4, 10, '#FFB860'); b.globalAlpha = .95 * k; oval(b, X, Y + 9, 2, 3, '#FFD27A'); R(b, X - 1, Y + 5, 2, 1, '#5A3A1E'); }
    else { b.globalAlpha = .32 * k * fl; disc(b, X, Y + 2, 6, '#E6F6A0'); b.globalAlpha = .85 * k * fl; disc(b, X, Y + 3, 2, '#F6FFB0'); }
  };
  for (const o of outHere()) if (o.a.glows) glowAt(o.a, o.x, o.y);
  for (const a of ANIMALS) if (a.glows && atSpot(a) && awakeNow(a)) glowAt(a, a.at[0], a.at[1]);
  b.globalAlpha = 1;
}

/* ---- rain ---- */
// One spell of rain a day, RAIN_MS long, at its own time in the day (RAIN_AT: the first day's, after a while; later days'
// anywhere in the morning and afternoon), never at night, nor in winter (it snows: js/seasons.js); fading in and out over
// RAIN_FADE. Outdoors only. Each day's rain is light or heavy (heavy on about RAIN_HEAVY of the days, by the day, so it
// stays as it began), and looks it; never heavy till you know 雨, nor on the day you learnt it, so the first rain you see
// is a light one, teaching 雨, and heavy rain teaches 大雨 another day (decided 7 November 2026, the owner's idea).
const RAIN_MS = 100000, RAIN_FADE = 6000, RAIN_HEAVY = 1 / 3;
const RAIN_AT = n => n === 0 ? .3 : .06 + rnd(n, 3, 960) * .5;
const heavyDay = n => rnd(n, 7, 962) < RAIN_HEAVY;   // is day n's rain heavy?
const rainHeavy = () => heavyDay(S.clock.n || 0) && lvl('雨') >= 1 && !(S.clock.caught || []).includes('雨');
function rainNow(){   // how hard it's raining now, 0 to 1 (0 when it isn't)
  if (!clockOn() || isNight() || seasonNow() === 'winter') return 0;
  const start = RAIN_AT(S.clock.n || 0) * DAY_MS, t = (S.clock.t || 0) - start;
  if (t < 0 || t > RAIN_MS) return 0;
  return Math.min(1, t / RAIN_FADE, (RAIN_MS - t) / RAIN_FADE);
}
const rainingHere = () => rainNow() > 0 && !indoors() && !(PLACES[PLACE] || {}).night && !(PLACES[PLACE] || {}).underwater;   // (never under the sea: js/sea.js)
const rainHere = () => rainingHere() && (rainHeavy() ? 'heavy' : 'light');   // how it's raining where you are: 'heavy', 'light', or false

// The rain, over the world: the sky a little darker, streaks slanting down, little splashes on the ground, and on the
// water, rings spreading where the drops land (decided 11 November 2026, from a mock-up; the ground's splashes fell on the
// water too). Heavy rain as it always was; light rain fewer, shorter and fainter drops, falling a little slower, the sky
// barely darker, and few splashes. Its rings follow it: in light rain one now and then in a square of water, small and
// faint; in heavy rain three times as many, bigger and brighter, each with a little splash as its drop lands (rings: how
// many a square at most; ringOdds: how often each comes; ringMs: how long one takes; ringSize: how far it spreads, in
// pixels; ringLight: how bright; plop: the splash). No sound (decided 7 November 2026, after playing it: its rush, every
// few seconds, wasn't wanted).
const RAIN_LOOKS = {heavy:{dark:.16, drops:110, len:5, fall:4, splashes:14, rings:3, ringOdds:.8, ringMs:750, ringSize:4, ringLight:.9, plop:true},
  light:{dark:.07, drops:50, len:3, fall:5, splashes:5, rings:1, ringOdds:.55, ringMs:1300, ringSize:3, ringLight:.6, plop:false}};
const RAIN_RING = '#E8F4FF';
// A ring on the water: an oval, wider than it's tall, as you see it from above and a little to the south: [x, y, w, h] each side of it.
function ringSides(px, py, r){
  const ry = Math.max(1, Math.round(r * .6));
  if (r < 3) return [[px - r + 1, py - ry, 2 * r - 1, 1], [px - r + 1, py + ry, 2 * r - 1, 1], [px - r, py - ry + 1, 1, 2 * ry - 1], [px + r, py - ry + 1, 1, 2 * ry - 1]];
  return [[px - r + 2, py - ry, 2 * r - 3, 1], [px - r + 2, py + ry, 2 * r - 3, 1], [px - r, py - ry + 2, 1, 2 * ry - 3], [px + r, py - ry + 2, 1, 2 * ry - 3],   // a bigger one's corners are cut, so it's round, not a box
    [px - r + 1, py - ry + 1, 1, 1], [px + r - 1, py - ry + 1, 1, 1], [px - r + 1, py + ry - 1, 1, 1], [px + r - 1, py + ry - 1, 1, 1]];
}
function rainRings(cx, cy, sh, now, k, L){
  throughWater(cx, cy, sh, 1, (g, pools) => {
    for (const [X, Y, w, h, x, y] of pools){
      if (w < 6 || h < 6) continue;
      for (let i = 0; i < L.rings; i++){
        const every = L.ringMs * (.8 + .4 * rnd(x, y, 700 + i)), t = (now + rnd(x, y, 710 + i) * 5000) / every, n = Math.floor(t), ph = t - n;   // (n: which drop of this square's; ph: how far its ring has spread, 0 to 1)
        if (rnd(x + n * 7, y + i * 3, 720) > L.ringOdds) continue;
        const px = Math.round(X + 3 + rnd(x + n, y, 730 + i) * (w - 6)), py = Math.round(Y + 3 + rnd(x, y + n, 740 + i) * (h - 6));
        g.globalAlpha = (1 - ph) * L.ringLight * k;
        for (const [rx, ry, rw, rh] of ringSides(px, py, Math.round(1 + ph * L.ringSize))) R(g, rx, ry, rw, rh, RAIN_RING);
        if (L.plop && ph < .18){ g.globalAlpha = k; R(g, px, py - 2, 1, 2, '#FFFFFF'); }
      }
    }
    g.globalAlpha = 1;
  });
}
function drawRain(cx, cy, sh, now){
  const k = rainNow(); if (!k || indoors() || (PLACES[PLACE] || {}).night) return;
  const W = VW*T, L = RAIN_LOOKS[rainHeavy() ? 'heavy' : 'light'];
  b.globalAlpha = L.dark * k; R(b, 0, 0, W, sh, '#1A2436'); b.globalAlpha = 1;
  rainRings(cx, cy, sh, now, k, L);
  b.globalAlpha = .55;
  for (let i = 0; i < Math.round(L.drops * k); i++){
    const x = Math.floor(rnd(i, 4, 973) * (W + 40)) - Math.floor(now / 12 + cx) % 40, y = ((rnd(i, 5, 974) * sh + now / L.fall - cy) % sh + sh) % sh;
    for (let j = 0; j < L.len; j++) R(b, x - Math.floor(j / 2), Math.round(y) + j, 1, 1, '#D8E4F4');
  }
  b.globalAlpha = .7;
  for (let i = 0; i < Math.round(L.splashes * k); i++){   // splashes on the ground, a ring for a moment (on the water, rainRings')
    const ph = (now / 420 + rnd(i, 6, 975)) % 1, sx = Math.floor(rnd(i, Math.floor(now / 420 + rnd(i, 6, 975)), 976) * W), sy = Math.floor(rnd(i, Math.floor(now / 420 + rnd(i, 6, 975)), 977) * sh);
    if (ph < .5 && !WATERY.includes(tileAt(Math.floor((sx + cx) / T), Math.floor((sy + cy) / T)).look)){ const r = Math.round(ph * 4); R(b, sx - r, sy, 1 + 2 * r, 1, '#E8F0FA'); }
  }
  b.globalAlpha = 1;
}

/* ---- bedtime ---- */
// What you've done today (since you last woke, or the day began): the words you caught, how many questions you answered,
// and the friends you made.
function today(){
  const c = S.clock || {};
  return {words:(c.caught || []).filter(w => WORDS[w] && lvl(w) >= 1), questions:Math.max(0, (S.turn || 0) - (c.turn0 || 0)), friends:S.friends.filter(f => !(c.friends0 || []).includes(f))};
}
const friendText = id => { const a = ANIMALS.find(x => x.id === id), c = CHARACTER.get(id);
  return a && WORDS[a.hz] ? chipHTML(a.hz) : c && c.name ? `<span class="fname">${c.name.zh} <span class="small">${esc(c.name.en)}</span></span>` : ''; };
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
// Before you sleep, the day's recap (decided 7 November 2026, the owner's idea: going to bed is a moment to look back on
// what you've learned): today's new words, to tap and hear, how many questions you answered and your new friends; and a
// quick review, REVIEW questions on today's words, if you like. Gives false for Not now (you don't go to sleep), true to
// sleep. With nothing done today, nothing to show: you just sleep.
const REVIEW = 5;
function bedtimeCard(){
  const d = today();
  if (!d.words.length && !d.questions && !d.friends.length) return Promise.resolve(true);
  return new Promise(res => {
    const show = () => {
      openCard(`<div class="who" aria-hidden="true">🌙</div><p class="label">Time for bed</p>
        <p>What you did today:</p>
        <div class="stats"><span>${plural(d.words.length, 'new word')}</span><span>${plural(d.questions, 'question')} answered</span>${d.friends.length ? `<span>${plural(d.friends.length, 'new friend')}</span>` : ''}</div>
        ${d.words.length ? `<div class="chips">${d.words.map(chipHTML).join('')}</div><div class="gloss">Tap a word to hear it.</div>` : ''}
        ${d.friends.length ? `<p class="small">New friends: ${d.friends.map(friendText).join(' ')}</p>` : ''}
        <div class="actions"><button class="btn" data-a="no" data-b data-label="Not now">Not now</button>${reviewable(d).length ? `<button class="btn" data-a="review" data-label="Review">Quick review</button>` : ''}<button class="btn primary" data-a="sleep">Sleep</button></div>`);
      bindMissed();
      on('[data-a=no]', () => { closeCard(); res(false); });
      on('[data-a=sleep]', () => { closeCard(); res(true); });
      if (sheet.querySelector('[data-a=review]')) on('[data-a=review]', async () => { const r = await reviewToday(d); await reviewDone(r); res(true); });
    };
    show();
  });
}
// The words a quick review asks about: today's with pictures, and, if that's fewer than REVIEW, the words you know that
// need it most (the review list).
function reviewable(d){
  const mine = shuffle(d.words.filter(w => WORDS[w].pic)).slice(0, REVIEW);
  return mine.length >= REVIEW ? mine : [...mine, ...nextWords(trainable().filter(w => !mine.includes(w)), REVIEW - mine.length)];
}
async function reviewToday(d){
  const words = reviewable(d);
  let right = 0;
  for (const [i, w] of words.entries()){
    lessonBar = `Today’s words · ${i + 1} of ${words.length}`;
    const q = wordQuestion(w);
    if (await pictureQ({head:'', body:q.body, word:w, type:q.type, options:q.options, text:q.text, answerIdx:q.answerIdx,
      onShow:() => { if (q.type !== 'read') setTimeout(() => say(w), 300); }})) right++;
  }
  lessonBar = null; save();
  return {right, asked:words.length};
}
function reviewDone(r){
  SFX.fanfare();
  return new Promise(res => {
    openCard(`<div class="who" aria-hidden="true">🌙</div><p class="label">Review done!</p><p>You got <b>${r.right} of ${r.asked}</b> right first time. Now, time to sleep.</p>
      <div class="actions"><button class="btn primary" data-a="sleep">Sleep</button></div>`);
    on('[data-a=sleep]', () => { closeCard(); res(); });
  });
}
// Asleep at bedtime (the sleep step): the night goes by while you sleep, the light turning to evening, night and dawn
// (tickClock), then it's the next morning: a new day, your health full, everyone up for the day.
const BEDTIME_MS = 4200;
let sleepLen = 2400;   // how long you're asleep (the dark, and Zs floating up: js/draw.js)
function nightPasses(now){ if (sleepAt && sleepAt.from !== undefined){ const k = clamp((now - sleepT) / sleepLen, 0, 1); S.clock.t = sleepAt.from + (DAY_MS - 1 - sleepAt.from) * k; } }
function morning(){
  S.clock.t = 0; S.clock.n = (S.clock.n || 0) + 1; newDay();
  S.health = maxHealth(); save();
  ghosts.length = 0; placeCharacters(); clockSeen = null;
}
const goodMorning = () => fill((AREA.dayNight && AREA.dayNight.morning) || 'Good morning! You wake up with your health full.');

/* ================= JOBS AROUND THE HOME ================= */
// One job a day, once the area's jobs say (AREA.jobs: its if, how many shells it pays, pays, and its list), each a different
// kind, taking turns by the day: someone has it, with a thought bubble over them, by day, never while they've something
// for the story (a ! or ?), and nothing is lost if you leave it (decided 12 December 2026, the practice plan, the owner's
// idea from 9 November). Kinds: fetch, so many of something they ask for, only in Chinese (want, one a day in turn; says,
// each number's line), from a square (from), chosen on the How many card; call, the birds back on the melons, and they come
// with you to call which to shoo (call, its Which one?; birds, those it un-shoos); hide, the lost little one, found by
// hide and seek. here().jobDay: the day you last did one; jobAsked, the day you were asked; jobHave, how many you carry.
function jobToday(){
  const J = AREA.jobs;
  if (!J || !S.clock || !matches(J.if)) return null;
  if (here().jobDay === S.clock.n) return null;
  const list = J.list.filter(j => !j.if || matches(j.if));
  return list.length ? list[S.clock.n % list.length] : null;
}
const jobFor = n => { const j = jobToday(); return j && j.who === n.id && !isNight() && !(AREA.bubbles[n.id] || []).some(b => matches(b.if)) ? j : null; };
const jobWant = j => j.want[S.clock.n % j.want.length];
const jobFetching = () => { const j = jobToday(); return j && j.kind === 'fetch' && here().jobAsked === S.clock.n ? j : null; };
const jobFetchAt = (x, y) => { const j = jobFetching(); return !!j && !here().jobHave && j.from[0] === x && j.from[1] === y && j.from[2] === PLACE; };
async function jobDone(j){
  here().jobDay = S.clock.n; here().jobAsked = null; here().jobHave = 0; save();
  await STEPS.shells({shells:AREA.jobs.pays || 2, note:`A job done! +${AREA.jobs.pays || 2} ${MONEY()}`});
}
// The hide and seek job: done once you find the little one (from js/hide.js).
function jobFound(kind){ const j = jobToday(); if (j && j.kind === kind) jobDone(j); }
// Taking what they asked for, at the square it's at (A there: the How many card, then you pick them up).
async function jobTake(){
  const j = jobFetching(), n = await howManyCard(j.word, `How many ${wz(j.word)} did they ask for?`);
  if (!n) return;
  await pickUpAct(j.word);
  here().jobHave = n; save();
  toast(fill(`You take ${n === 1 ? 'one' : 'some'}. Take them back!`));
}
STEPS.job = async (s, who) => {
  const j = AREA.jobs.list.find(x => x.id === s.job), p = here(), face = speaker(who);
  if (j.kind === 'fetch'){
    const want = jobWant(j);
    if (p.jobHave){
      const have = p.jobHave; p.jobHave = 0; save();
      answer(HOW_MANY_WORDS[want - 1], have === want, 'listen');
      if (have === want){ await showDialog(face, L[j.right]); return jobDone(j); }
      await showDialog(face, L[j.wrong]); await showDialog(face, L[j.says[want]], {noEn:true});
      toast(fill(j.again)); return;
    }
    await showDialog(face, L[j.says[want]], {noEn:true});
    p.jobAsked = S.clock.n; save(); toast(fill(j.ask)); return;
  }
  if (j.kind === 'call'){
    await showDialog(face, L[j.line]);
    p.shooed = p.shooed.filter(id => !j.birds.includes(id)); p[j.call.call] = 0; save();   // (the birds back on the melons; the calling to start afresh)
    await STEPS.follow({follow:[...S.following.filter(id => id !== who), who]});
    toast(fill(j.ask)); return;
  }
  if (j.kind === 'hide') return STEPS.hideSeek({hideSeek:true}, who);
};
STEPS.jobDone = async () => { const j = jobToday(); if (j) await jobDone(j); };
Object.assign(STEP_OPTIONS, {job:[], jobDone:[]});
