// The saved game: what you have learned and done, kept in the browser, and where each word is in the review list.

/* ================= STATE ================= */
const KEY = 'xiaohouzi-v2';   // where the save is kept in the browser (an old name; the version is inside the save)
const SAVE_VERSION = 42;
const HEALTH = 50;   // your health in battles at the start, and the most you can have (the save's maxHealth: the story can raise it)
function areaStart(){   // a new game's progress in the area: the area's own list, each request not asked yet, holding nothing,
  const p = {...AREA.progress};   // no square of the map changed yet (changed: 'place:x,y' to the letter it's become), and
  for (const r of REQUESTS) p[r.id] = 'not asked';   // nothing hidden found yet (finds: the ids of AREA.hidden you've found),
  return Object.assign(p, {holding:{}, wanted:{}, picked:{}, bought:[], changed:{}, finds:{}, kept:{}, done:false,   // and no one keeping food for you (kept: who has what, the bag step),
    hide:{spot:null, wrong:0, won:0, last:null}, out:{}, shooed:[], visited:[], part:-1});   // and the story not into its first part yet (part, js/world.js)   // and no one hiding (hide and seek, js/hide.js), nor out (out: animals that stay out once met, js/art.js),
                                                                           // nor shooed (shooed: birds you've shooed off for good, shooAway in js/world.js),
                                                                           // and no place been to yet (visited: the places you've been, for the map, js/map.js)
}
// The places on the way from the area's first place to place, by its ways (exits), however they open: the ones you must
// have walked through to be there (an old save, from before the game remembered where you'd been, starts its map with them).
function placesOnWayTo(place){
  const from = {[FIRST_PLACE]:null}, queue = [FIRST_PLACE];
  while (queue.length && !(place in from)){
    const p = queue.shift();
    for (const e of PLACES[p].exits || []) if (PLACES[e.to] && !(e.to in from)){ from[e.to] = p; queue.push(e.to); }
  }
  const way = [];
  for (let p = (place in from) ? place : FIRST_PLACE; p; p = from[p]) way.unshift(p);
  return way;
}
function fresh(){ return {version:SAVE_VERSION, w:{}, gloss:{}, shells:0, friends:[], area:AREA.number, pos:{place:START.place,x:START.x,y:START.y,dir:'down'}, areas:{[AREA.number]:areaStart()}, started:false, sound:true, music:true, tasksSeen:{}, tasksRead:{}, tips:{}, pinyin:true, replyEn:true, fps:false, voiceSpeed:1, typed:true, lines:{}, lineDay:{}, heard:{}, health:HEALTH, maxHealth:HEALTH, coins:0, howto:false, met:[], encounters:0, today:{d:'',ids:[]}, bag:{}, wardrobe:{owned:[], wearing:[]}, following:[], turn:0, clock:{t:0, n:0, turn0:0, friends0:[], caught:[]}, scroll:{has:false, sealed:[]}, tools:[], decor:[], decorNew:[], jarFish:false, helpLeft:0, scrollNew:[]}; }   // (clock: the time of day, and what you've done today: js/daynight.js; scroll: the old monkey's, once he's given it you, and its pages sealed, js/scrolls.js)

// Brings a save from an older version up to date, and fills in anything missing. Nothing is thrown away.
function upgradeSave(s){
  if (!s.version){   // version 2 (Little Monkey 8 until now): Flower Fruit Mountain's progress was loose at the top
    const q = s.q || {};
    if (q.hungry === 2){ q.hungry = 1; s.carry = '桃子'; }   // even older saves carried the peach as a task step
    s.areas = {1:{elder:q.elder || 0, hungry:q.hungry || 0, thirsty:q.thirsty || 0, gate:!!s.gate, story:!!s.story, done:!!s.area1Done}};
    s.area = 1;
    delete s.q; delete s.gate; delete s.story; delete s.area1Done;
    s.version = 3;
  }
  if (s.version === 3){   // version 3: the monkeys' tasks were numbers, the fruit you carried was loose at the top,
                          // and having the water was task step 2
    const a = (s.areas || {})[1];
    if (a){
      const state = n => (n === 3 ? 'done' : n >= 1 ? 'asked' : 'not asked');
      a.holding = {};
      if (a.thirsty === 2) a.holding.thirsty = '水';
      if (s.carry) a.holding.hungry = s.carry;
      a.hungry = state(a.hungry); a.thirsty = state(a.thirsty);
    }
    delete s.carry;
    s.version = 4;
  }
  if (s.version === 4){   // version 4: words heard in sentences weren't counted, so count the lines you've seen
                          // (and the story and its questions, if you've read it)
    s.heard = {};
    const lines = [...Object.values(L).map(l => l.t), toks(AREA.sign.says.zh)];
    for (const t of lines) if ((s.lines || {})[t.join('')]) hear(t, s.heard);
    if (((s.areas || {})[AREA.number] || {}).story) for (const t of [...STORY.map(x => x.t), ...AREA.storyQuestions.map(q => toks(q.zh))]) hear(t, s.heard);
    s.version = 5;
  }
  if (s.version === 5) s.version = 6;   // version 6 worked out XP from what you'd done (XP went in version 22)
  if (s.version === 6){   // version 6: there was no shop. What you've bought starts empty (filled in below).
    s.version = 7;
  }
  if (s.version === 7){   // version 7: there was no bag for food from the shop. It starts empty (filled in below).
    s.version = 8;
  }
  if (s.version === 8){   // version 8: building a sentence moved its words straight up to Used. Now a word is Used once
                          // you've used it and can read it, so words already at Used are marked as used (and stay Used).
    for (const r of Object.values(s.w || {})) if (r && r.lv === 4) r.used = 1;
    s.version = 9;
  }
  if (s.version === 9){   // version 9: there was no setting for English on reply choices. It starts on (filled in below).
    s.version = 10;
  }
  if (s.version === 10){   // version 10: there were no days or book of firsts. You're on day 1, and the firsts
                           // you've already had go in the book, as on day 1.
    const a = (s.areas || {})[AREA.number] || {}, w = s.w || {};
    s.firsts = {};
    const had = (id, yes) => { if (yes) s.firsts[id] = {day:1}; };
    had('word', Object.values(w).some(r => r && r.lv >= 1));
    had('reply', Object.entries(w).some(([k, r]) => WORDS[k] && WORDS[k].phrase && r && r.used));
    had('animal', (s.met || []).length);
    had('friend', (s.friends || []).length);
    had('want', REQUESTS.some(r => a[r.id] === 'done'));
    had('buy', (a.bought || []).length);
    had('story', a.story);
    s.day = 1;
    s.version = 11;
  }
  if (s.version === 11){   // version 11: there was no wardrobe. What you bought to wear is in it, and still on.
                           // Something now given in talk you've already had (a part for a word you've learned) is there too.
    const bought = (((s.areas || {})[AREA.number] || {}).bought || []).filter(i => AREA.wardrobe.some(c => c.item === i));
    s.wardrobe = {owned:[...bought], wearing:[...bought]};
    for (const parts of Object.values(AREA.talk)) for (const p of parts){
      const had = p.if && p.if.new && ((s.w || {})[p.if.new] || {}).lv >= 1;
      for (const st of p.do) if (st.give && had && !s.wardrobe.owned.includes(st.give)) s.wardrobe.owned.push(st.give);
    }
    s.version = 12;
  }
  if (s.version === 12){   // version 12: there was no picking things one by one, such as flowers for the big monkey.
    s.version = 13;        // Nothing picked yet, and its request not asked yet (filled in below).
  }
  if (s.version === 13){   // version 13: there were days and sleeping in a nest. They've gone, so the day count goes
    delete s.day; delete s.lastDay;   // (your words, firsts and everything else stay)
    s.version = 14;
  }
  if (s.version === 14){   // version 14: there was a book of firsts. It's gone (your words and everything else stay).
    delete s.firsts;
    s.version = 15;
  }
  if (s.version === 15){   // version 15: the money was peaches. It's shells now: the same number (just below).
    s.version = 16;
  }
  if (s.version === 16){   // version 16: there were no tips (js/tips.js). A game already started has had How to play
    s.tips = s.started ? Object.fromEntries(Object.keys(TIPS).map(id => [id, 1])) : {};   // instead, so its tips are all had.
    s.version = 17;
  }
  if (s.version === 17){   // version 17: the area was one map. It's places now, and that map is the first (the meadow).
    if (s.pos) s.pos = {...s.pos, place:FIRST_PLACE};
    s.version = 18;
  }
  if (s.version === 18){   // version 18: there were no chapters. You're in the prologue (filled in below); if it's all done,
    s.version = 19;        // chapter 1 begins the next time you do something.
  }
  if (s.version === 19){   // version 19: the hungry monkey asked for a peach, and flowers were picked one per patch.
    const a = (s.areas || {})[AREA.number];
    if (a){
      if (a.hungry === 'asked') a.wanted = {...a.wanted, hungry:'桃子'};   // you were told he wants a peach, so he still does
      const fl = (a.picked || {}).flowers;   // flowers are one of each colour now: if you had all 3, you have one of each
      if (Array.isArray(fl)) a.picked.flowers = fl.length >= 3 ? ['红', '黄', '白'] : [];
    }
    s.version = 20;
  }
  if (s.version === 20){   // version 20: tasks were shown in a box under the screen. They're on Select now, and the
    s.tasksRead = {...(s.tasksSeen || {})};   // ones you'd seen there count as looked at
    s.version = 21;
  }
  if (s.version === 21){   // version 21 had XP and levels, which did nothing: progress is the words you know
    delete s.xp;
    s.version = 22;
  }
  if (s.version === 22){   // version 22: the waterfall was in the meadow. It's at the top of the mountain path now, and a
    const a = (s.areas || {})[AREA.number];   // game that has read the story there has been up the path with the troop
    if (a && (a.story || (a.chapter || 0) >= 1)) a.climb = 3;
    s.version = 23;
  }
  if (s.version === 23){   // version 23: there were no battles. Your hearts start full.
    if (typeof s.hearts !== 'number') s.hearts = 5;
    s.version = 24;
  }
  if (s.version === 24){   // version 24: the way up the stream was one place, the path, with the waterfall at its top. It's three
    const a = (s.areas || {})[AREA.number] || {}, p = s.pos || {};   // places now: a game by the waterfall (past the boar) is put
    if (p.place === 'path'){                                         // in front of it again, any other at the bottom of the path
      const top = p.y <= 3 && (a.boar || (a.climb || 0) >= 2);
      s.pos = top ? {place:'falls', x:5, y:1, dir:'left'} : {place:'path', x:16, y:18, dir:'up'};
    }
    s.version = 25;
  }
  if (s.version === 25){   // version 25: the colours were 红, 黄 and 白. They're 红色, 黄色 and 白色 now: what you knew of them carries over
    const renamed = {'红':'红色', '黄':'黄色', '白':'白色'};
    for (const k of ['w', 'gloss', 'heard']) for (const [from, to] of Object.entries(renamed)){
      const o = s[k]; if (!o || !(from in o)) continue;
      if (!(to in o)) o[to] = o[from];
      delete o[from];
    }
    if (s.today && Array.isArray(s.today.ids)) s.today.ids = s.today.ids.map(w => renamed[w] || w);
    for (const a of Object.values(s.areas || {})) for (const [r, p] of Object.entries((a && a.picked) || {})) if (Array.isArray(p)) a.picked[r] = p.map(w => renamed[w] || w);
    s.version = 26;
  }
  if (s.version === 26){   // version 26: there was a prologue (chapter 0) before chapter 1. Now it's all chapter 1 (0, counting from 0)
    for (const a of Object.values(s.areas || {})) if (a && typeof a === 'object') a.chapter = 0;
    s.version = 27;
  }
  if (s.version === 27){   // version 27: bringing the troop up to the waterfall was climb 3, and they were there at once. Now they
    const a = (s.areas || {})[AREA.number];   // follow you up (climb 3, and following, filled in below), and 4 is when they've got there
    if (a && a.climb === 3) a.climb = 4;
    s.version = 28;
  }
  if (s.version === 28){   // version 28: a word came back for review after days (due). Now there are no days: the words are in one
    const caught = Object.values(s.w || {}).filter(r => r && r.lv >= 1).sort((a, b) => (a.due || 0) - (b.due || 0));   // list, worked
    caught.forEach((r, i) => { r.next = i; });   // through in turns: they go into it in the order they were due, the most overdue first
    for (const r of Object.values(s.w || {})) if (r) delete r.due;
    s.turn = 0;
    s.version = 29;
  }
  if (s.version === 29){   // version 29: the big monkey wanted flowers in the prologue. Now he wants them in chapter 1, to plant in front
    const a = (s.areas || {})[AREA.number];   // of the school once you've learned the colours there, so a game that has picked them,
    if (a){                                   // or brought them, is asked again then (the shells it had for them stay)
      a.flowers = 'not asked';
      if (a.holding) delete a.holding.flowers;
      if (a.picked) delete a.picked.flowers;
    }
    s.version = 30;
  }
  if (s.version === 30){   // version 30: you had hearts in battles, 5 at most. Now you have health, 10 for each heart, 50 at
    if (typeof s.health !== 'number') s.health = (typeof s.hearts === 'number' ? s.hearts : 5) * 10;   // most (decided 27 October 2026, so weapons, food and the
    s.maxHealth = 50;                                                  // story can make finer differences)
    delete s.hearts;
    s.version = 31;
  }
  if (s.version === 31){   // version 31: the feast's tables were set out with their bowls and chopsticks. Now you fetch the bowls
    const a = (s.areas || {})[AREA.number];   // from the cave, and the big monkey makes the chopsticks (decided 27 October 2026), so
    if (a && a.feast >= 2 && !('tableware' in a)){ a.bowls = 'done'; a.tableware = 2; }   // a game whose tables are out has them already
    s.version = 32;
  }
  if (s.version === 32){   // version 32 didn't remember the places you'd been. Your map starts with those you must have walked
    const a = (s.areas || {})[AREA.number];   // through to be where you are, and those where you've changed a square for good
    if (a){                                   // (others are drawn in when you next go there)
      const here = s.pos && PLACES[s.pos.place] ? s.pos.place : FIRST_PLACE;
      const changed = Object.keys(a.changed || {}).map(k => k.split(':')[0]).filter(p => PLACES[p]);
      a.visited = [...new Set([...placesOnWayTo(here), ...changed.flatMap(placesOnWayTo)])];
    }
    s.version = 33;
  }
  if (s.version === 33){   // version 33 had one area, and shells were the only money. Now a save says which area it's in (area, as
    s.version = 34;        // it always did), and coins (from Area 2, the human world) start at 0 (filled in below).
  }
  if (s.version === 34){   // version 34: the immortal's cave was a few chores, the master's lecture, then seven years. Now it's a
    const a = (s.areas || {})[2];   // whole year, a season at a time (the master's year, decided 7 November 2026): a game in the cave
    if (a && 'chores' in a){         // before the years starts the year in spring (after its naming, if it's been named), keeping its
      if (!a.grown && a.chapter === 1){   // words; the chores come round in their seasons, and the story's parts there are four, not one
        for (const k of ['waterFetch', 'axeFetch', 'carrying']) delete a[k];   // (a game from before the year remembers the senior
        if (a.picked) delete a.picked.sweep;                                    // pupil's chores, as it always did, from the prologue on)
        a.season = 0; a.evening = 0;
      }
      if (a.grown) a.lecture = 1;   // (the lecture came before the years then)
      delete a.chores;
      if (typeof a.part === 'number' && a.part >= 7) a.part += 3;   // (the cave's one part is four: spring, summer, autumn, winter)
    }
    s.version = 35;
  }
  if (s.version === 35){   // version 35: cooked rice was 饭. Now it's 米饭, and raw rice 米 (decided 7 November 2026, the owner's
    const was = '饭', now = '米饭', move = o => { if (o && was in o){ o[now] = o[now] || o[was]; delete o[was]; } };   // idea): what you know of
    move(s.w); move(s.heard); move(s.gloss); move(s.bag);                                                             // it, what you've heard, and the
    if (s.today && Array.isArray(s.today.ids)) s.today.ids = s.today.ids.map(w => w === was ? now : w);              // bowl the granny gave you for
    for (const a of Object.values(s.areas || {})) for (const k of ['holding', 'kept']) for (const [id, w] of Object.entries((a && a[k]) || {})) if (w === was) a[k][id] = now;   // the farmer, are 米饭's
    s.version = 36;
  }
  if (s.version === 36){   // version 36: there was no time of day. The clock starts in the morning, and today's recap (js/daynight.js)
    s.clock = {t:0, n:0, turn0:s.turn || 0, friends0:[...(s.friends || [])], caught:[]};   // from now, not from the start of the game
    s.version = 37;
  }
  if (s.version === 37){   // version 37: the Word Scroll had no story. The old monkey gives you his scroll as he checks your first
    const first = ((s.areas || {})[1] || {}).elder >= 2 || (s.area || 1) > 1;   // words: a game past that has it (js/scrolls.js), with the
    const caught = w => !!(s.w && s.w[w] && s.w[w].lv > 0), sealed = [];   // pages it had filled already sealed (not a pile of seals and presents at once)
    if (first) for (const a of AREAS.filter(a => a.number <= (s.area || 1))) for (const cat of Object.keys(CATEGORIES)){
      const ws = Object.keys(WORD_BANK).filter(w => WORD_BANK[w].area === a.number && WORD_BANK[w].category === cat && (!WORD_BANK[w].later || caught(w)));
      if (ws.length && ws.every(caught)) sealed.push(`${a.number}:${cat}`);
    }
    if (!s.scroll) s.scroll = {has:!!first, sealed};
    // the gentler prologue (8 November 2026): the hungry monkey has a second wish, the other fruit, once he's eaten one;
    // a game that fed him before then has done it
    const a1 = (s.areas || {})[1]; if (a1 && a1.hungry === 'done' && !a1.hungry2) a1.hungry2 = 'done';
    s.version = 38;
  }
  if (s.version === 38){   // version 38: no treasures or trading (js/trade.js). Tools and things for the cave, bought from the
    for (const k of ['tools', 'decor', 'decorNew']) if (!Array.isArray(s[k])) s[k] = [];   // shop, are kept for every area;
    s.jarFish = !!s.jarFish; s.helpLeft = s.helpLeft || 0;                                // nothing was bought before, so all
    s.version = 39;                                                                       // start empty
  }
  if (s.version === 39){   // version 39: no new words marked in the Word Scroll (js/scrolls.js, 9 November 2026). A game from
    if (!Array.isArray(s.scrollNew)) s.scrollNew = [];   // before has seen what it has: nothing new till its next word
    s.version = 40;
  }
  if (s.version === 40) s.version = 41;   // (version 41, live for a few hours on 9 November 2026, said which language a game learns)
  if (s.version === 41){   // version 41: a game learned Chinese or English (learn), with settings for learning English (ipa,
    delete s.learn; delete s.ipa; delete s.script;   // script). Learning English is on hold (DESIGN.md, the git branch
    s.version = 42;                                  // dual-language), so every game learns Chinese again, keeping its words
  }
  if ('peaches' in s){ if (!('shells' in s)) s.shells = s.peaches; delete s.peaches; }   // money was called peaches before version 16
  // A save from another area than the one this page plays (such as a game in Area 2, shown on the title screen while the page
  // plays Area 1) is only filled in with what every save has: what's kept for its own area waits till it's played there
  // (decided 4 November 2026: the page plays one area at a time, chosen as it loads: js/data.js).
  if ((s.area || 1) !== AREA.number){ const f = fresh(); delete f.areas; delete f.area; delete f.pos; return Object.assign(f, s); }
  const f = fresh(), start = f.areas[AREA.number];
  s = Object.assign(f, s);
  s.areas = Object.assign({}, s.areas);
  // (a game from before the story had parts, 5 November 2026, starts at the part it's reached, without its card: part null)
  const before = s.areas[AREA.number] && !('part' in s.areas[AREA.number]) ? {part:null} : {};
  s.areas[AREA.number] = Object.assign({}, start, before, s.areas[AREA.number]);
  s.areas[AREA.number].holding = Object.assign({}, s.areas[AREA.number].holding);
  s.areas[AREA.number].wanted = Object.assign({}, s.areas[AREA.number].wanted);
  if (!Array.isArray(s.areas[AREA.number].bought)) s.areas[AREA.number].bought = [];
  s.areas[AREA.number].picked = Object.assign({}, s.areas[AREA.number].picked);
  s.areas[AREA.number].changed = Object.assign({}, s.areas[AREA.number].changed);
  s.areas[AREA.number].finds = Object.assign({}, s.areas[AREA.number].finds);
  s.areas[AREA.number].kept = Object.assign({}, s.areas[AREA.number].kept);
  s.areas[AREA.number].out = Object.assign({}, s.areas[AREA.number].out);
  s.areas[AREA.number].hide = Object.assign({spot:null, wrong:0, won:0, last:null}, s.areas[AREA.number].hide);
  if (typeof s.maxHealth !== 'number' || !(s.maxHealth > 0)) s.maxHealth = HEALTH;
  s.health = typeof s.health === 'number' ? Math.max(0, Math.min(s.maxHealth, s.health)) : s.maxHealth;
  if (!Array.isArray(s.met)) s.met = [];
  if (!s.bag || typeof s.bag !== 'object' || Array.isArray(s.bag)) s.bag = {};
  s.following = Array.isArray(s.following) ? s.following.filter(id => AREA.characters.some(c => c.id === id)) : [];   // who's following you (characters still here)
  s.scroll = {has:!!(s.scroll || {}).has, sealed:Array.isArray((s.scroll || {}).sealed) ? s.scroll.sealed : []};
  for (const k of ['tools', 'decor', 'decorNew']) if (!Array.isArray(s[k])) s[k] = [];   // (the shop's tools and things for the cave: js/trade.js)
  if (!Array.isArray(s.scrollNew)) s.scrollNew = [];   // (words caught but not seen in your Word Scroll yet: js/scrolls.js)
  const clothes = w => [...(w || [])].filter(i => CLOTHES.some(c => c.item === i));   // only what the wardrobe has now
  s.wardrobe = {owned:clothes((s.wardrobe || {}).owned), wearing:clothes((s.wardrobe || {}).wearing)};
  return s;
}
// Keeps a copy of an old or unreadable save in the browser, in case anything goes wrong. Never overwritten.
function keepBackup(label, raw){
  try { const k = KEY + '-backup-' + label; if (localStorage.getItem(k) === null) localStorage.setItem(k, raw); } catch(e) {}
}
// Three games (save slots), so two people can share a phone. Each is kept in the browser under its own name:
// Game 1 under KEY, where the one game always was, and Games 2 and 3 beside it. KEY-slots remembers which game
// you're playing and when each was last played.
const SLOTS = [1, 2, 3];
const slotKey = n => n === 1 ? KEY : `${KEY}-game${n}`;
function slotsInfo(){ try { const d = JSON.parse(localStorage.getItem(KEY + '-slots')); if (d && typeof d === 'object') return {active:1, played:{}, ...d}; } catch(e) {} return {active:1, played:{}}; }
function setSlotsInfo(change){ try { localStorage.setItem(KEY + '-slots', JSON.stringify(change(slotsInfo()))); } catch(e) {} }
// A game from the browser, brought up to date (keeping a copy of an old or unreadable one first).
function loadSave(n = 1){
  let raw = null;
  try { raw = localStorage.getItem(slotKey(n)); } catch(e) {}
  if (!raw) return fresh();
  const tag = n === 1 ? '' : `game${n}-`;
  let data = null;
  try { data = JSON.parse(raw); } catch(e) {}
  if (!data || typeof data !== 'object' || Array.isArray(data)){ keepBackup(tag + 'unreadable', raw); return fresh(); }
  if (data.version === SAVE_VERSION) return upgradeSave(data);
  keepBackup(tag + 'v' + (data.version || 2), raw);   // the old save, exactly as it was, before converting it
  const s = upgradeSave(data);
  try { localStorage.setItem(slotKey(n), JSON.stringify(s)); } catch(e) {}
  return s;
}
// What the title screen shows about game n: null if it's empty (never started).
function slotSummary(n){
  if (n === SLOT) return S.started ? summaryOf(S, n) : null;
  let data = null;
  try { data = JSON.parse(localStorage.getItem(slotKey(n))); } catch(e) {}
  if (!data || typeof data !== 'object' || Array.isArray(data) || !data.started || (data.version || 2) > SAVE_VERSION) return null;
  return summaryOf(upgradeSave(data), n);
}
function summaryOf(s, n){
  const A = AREAS.find(a => a.number === (s.area || 1)) || AREA;   // (the game's own area, which may not be the one this page plays)
  const area = (s.areas || {})[A.number] || {}, chapter = A.chapters[area.chapter || 0] || A.chapters[0];
  // how full your scroll is: each area's words and phrases you've found, of all of them, so far (a gold seal for one that's full)
  const scroll = AREAS.filter(a => a.number <= A.number).map(a => { const ws = Object.keys(WORD_BANK).filter(w => WORD_BANK[w].area === a.number && (!WORD_BANK[w].later || (s.w[w] && s.w[w].lv > 0)));
    return {area:a.name, found:ws.filter(w => s.w[w] && s.w[w].lv > 0).length, of:ws.length}; }).filter(a => a.of);   // (an area with no words yet, as Area 3 at first, isn't shown: 0/0 isn't a full scroll)
  return {n, shells:s.shells || 0, coins:s.coins || 0, friends:s.friends.length, area:A.name, scroll,
    words:Object.keys(WORD_BANK).filter(w => WORD_BANK[w].area && WORD_BANK[w].area <= A.number && !WORD_BANK[w].phrase && s.w[w] && s.w[w].lv > 0).length,   // (as the menu counts them: phrases aren't words caught)
    chapter, played:slotsInfo().played[n] || 0,
    ...(() => { const keep = S; S = s; try { return {practise:practiceWords().length, where:A === AREA ? practiseWhere() : '', canPractise:trainable().length >= TRAINING_MIN}; } finally { S = keep; } })()};   // (they read S)
}
// Plays game n from now on: it's remembered as the game you're playing.
// The area game n is in (1 if it's empty or can't be read), without loading it.
function slotArea(n){ try { const d = JSON.parse(localStorage.getItem(slotKey(n))); return (d && d.area) || 1; } catch(e) { return 1; } }
function useSlot(n){ SLOT = n; S = loadSave(n); setSlotsInfo(d => ({...d, active:n})); }
// A new game in slot n, keeping your sound and reading settings.
function newGameIn(n){
  const keep = {sound:S.sound, music:S.music, pinyin:S.pinyin, replyEn:S.replyEn, fps:S.fps, voiceSpeed:S.voiceSpeed, typed:S.typed};
  SLOT = n; S = Object.assign(fresh(), keep); setSlotsInfo(d => ({...d, active:n}));
  forgetPictures(n);   // (the map's pictures of the game that was there: js/map.js)
}
// Deletes game n, keeping a copy in the browser just in case. Deleting the game you're playing leaves a new one.
function deleteSlot(n){
  try { const raw = localStorage.getItem(slotKey(n)); if (raw) keepBackup(`deleted-game${n}-${Date.now()}`, raw); localStorage.removeItem(slotKey(n)); } catch(e) {}
  setSlotsInfo(d => { const played = {...d.played}; delete played[n]; return {...d, played}; });
  forgetPictures(n);
  if (n === SLOT){ const keep = {sound:S.sound, music:S.music, pinyin:S.pinyin, replyEn:S.replyEn, fps:S.fps, voiceSpeed:S.voiceSpeed, typed:S.typed}; S = Object.assign(fresh(), keep); }
}
// Game n as a file to download (Copy to a file), to keep it safe or carry it to another device.
function saveFile(n = SLOT){
  const d = new Date(), two = x => String(x).padStart(2, '0');
  let text = n === SLOT ? JSON.stringify(S) : null;
  if (text === null) try { text = localStorage.getItem(slotKey(n)); } catch(e) {}
  return {name:`little-monkey-game${n}-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}.json`, text};
}
// A downloaded save, brought up to date: {save}, or {error} saying what's wrong with the file.
function readSaveFile(text){
  let data = null;
  try { data = JSON.parse(text); } catch(e) {}
  if (!data || typeof data !== 'object' || Array.isArray(data) || !data.w || typeof data.w !== 'object') return {error:"That file isn't a Little Monkey save."};
  if ((data.version || 2) > SAVE_VERSION) return {error:'That save is from a newer version of the game. Reload the page to get the newest version, then try again.'};
  return {save:upgradeSave(data)};
}
// Plays on from a loaded save in game n (an empty slot), keeping a copy of anything that was there.
function useSave(s, n = SLOT){
  try { const raw = localStorage.getItem(slotKey(n)); if (raw) keepBackup(`before-load-${n === 1 ? '' : 'game' + n + '-'}${Date.now()}`, raw); } catch(e) {}
  SLOT = n; S = s; setSlotsInfo(d => ({...d, active:n})); forgetPictures(n); save();
}
let SLOT = SLOTS.includes(slotsInfo().active) ? slotsInfo().active : 1;   // the game you're playing
let S = loadSave(SLOT);
const here = () => S.areas[AREA.number];   // your progress in the area you're in
function save(){
  try { localStorage.setItem(slotKey(SLOT), JSON.stringify(S)); } catch(e) {}
  if (S.started) setSlotsInfo(d => ({...d, active:SLOT, played:{...d.played, [SLOT]:Date.now()}}));
  updateHUD();
}
// Your money (decided 4 November 2026): shells, as the troop has on Flower Fruit Mountain; in an area with money of its own,
// once you know its word (its money's when: Area 2's coins, 钱), coins. Earning and spending use whichever is your money now
// (the money changer changes the shells you have for coins: the exchange step, js/world.js).
const coinsNow = () => !!AREA.money && matches(AREA.money.when);
const money = () => coinsNow() ? (S.coins || 0) : S.shells;
const MONEY = () => coinsNow() ? '🪙' : '🐚';
function earn(n){ if (coinsNow()) S.coins = (S.coins || 0) + n; else S.shells += n; }
function spend(n){ if (coinsNow()) S.coins = (S.coins || 0) - n; else S.shells -= n; }
// What you have, as the menu, your tasks and the end of an area show it: your money now, and the other if you have any.
// Your shells have a name once you know it, 贝壳 (decided 8 November 2026: the shells you've collected all game turn out to be
// 贝壳, under the sea in Area 3), green as a word you know, tap it to hear it.
const shellWord = () => typeof WORDS !== 'undefined' && WORDS['贝壳'] && lvl('贝壳') >= 1 ? ' <b class="hl-zh" data-say="贝壳">贝壳</b>' : '';
const moneyHTML = () => [coinsNow() || S.coins ? `<span>🪙 ${S.coins || 0}</span>` : '', !coinsNow() || S.shells ? `<span>🐚 ${S.shells}${shellWord()}</span>` : ''].join('');
const lvl = w => (S.w[w] && S.w[w].lv) || 0;
function rec(w){ if (!S.w[w]) S.w[w] = {lv:0, ok:0}; return S.w[w]; }
// A line you hear (sayLine, js/cards.js; a boss's, js/battle.js): it's noted as heard (S.lines: how many times; S.lineDay:
// the day you last heard it), and its English shows the first EN_TIMES times you hear it, and again whenever you last
// heard it on an earlier day (decided 5 November 2026, after playing it: hide and seek's lines had no English, though
// it had been ages; it showed only the very first time). Returns whether its English shows.
const EN_TIMES = 3;
function heardLine(t){
  const key = t.join(''), n = S.lines[key] || 0, day = todayKey();
  S.lineDay = S.lineDay || {};
  const last = S.lineDay[key], shows = n < EN_TIMES || last !== day;   // (a line heard before days were kept: an earlier day)
  S.lines[key] = n + 1; S.lineDay[key] = day; hear(t); save();
  return shows;
}
function todayKey(){ const d = new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function addToday(w){ const k = todayKey(); if (S.today.d !== k) S.today = {d:k, ids:[]}; if (!S.today.ids.includes(w)) S.today.ids.push(w); }
// A sentence was shown: each word in it (not punctuation) counts as heard once more.
function hear(words, heard = S.heard){ for (const t of words) if (WORDS[t] || GLOSS[t]) heard[t] = (heard[t] || 0) + 1; }
function setSeen(w){ const r = rec(w); if (r.lv < 1){ r.lv = 1; r.ok = 0; slotIn(w, NEW_PLACE); if (S.areas[AREA.number]) here().wordTurn = S.turn || 0; noteCaught(w); markNew(w); } addToday(w); save(); }   // a new word goes near the front of the review list (wordTurn: when you caught it, for the area's wordGap), and is new in your Word Scroll till you've seen it there
function markNew(w){ if (!Array.isArray(S.scrollNew)) S.scrollNew = []; if (!S.scrollNew.includes(w)) S.scrollNew.push(w); }   // (the newest last: js/scrolls.js)
// You used w in a sentence (a request or a shop order). It's Used once you can read it as well.
function useWord(w){ const r = rec(w); r.used = 1; if (r.lv === 3) r.lv = 4; addToday(w); save(); }
// Questions get harder slowly. A word moves up from Caught to Recognised after STEP_UP right answers in a
// row picking it by sound (listen), then to Read after STEP_UP more picking it from its characters (read).
// A word without a picture (我 要) moves up the same way when you fill the gap in a sentence with it (fill).
// A wrong answer moves it back down a level. In each word's record: lv its level, n right answers in a
// row at that level, ok right answers in a row (for the review list, below), used once you've used it.
const STEP_UP = 2;
function answer(w, ok, type){
  const r = rec(w);
  if (ok){
    r.n = (r.n || 0) + 1;
    const up = type === 'fill' ? !WORDS[w].pic && r.lv < 3 : (type === 'listen' && r.lv === 1) || (type === 'read' && r.lv === 2);
    if (r.n >= STEP_UP && up){ r.lv++; r.n = 0; }
    if (r.lv === 3 && r.used) r.lv = 4;
  } else { r.lv = Math.max(1, r.lv - 1); r.n = 0; }
  reviewed(w, ok);
  addToday(w); save();
}

// The review list (decided 20 October 2026: no days). Every word you've caught is in one list, worked through in
// turns: S.turn counts every question you answer, and each word's place is its turn number (next), lowest first.
// A new word goes in behind the first NEW_PLACE words you got right last time, and a word you get wrong behind the
// first WRONG_PLACE, so they come back within a few questions, however many words are waiting. (Only behind words
// you got right: words you keep missing never fill the front between them, keeping every other word waiting.)
// A word needs practice until you've got it right twice in a row (new, or missed since): the practice post's !, its
// shells and the title screen count those. Right once, it stays near the front, behind the first AGAIN_PLACE (decided
// 12 December 2026, the practice plan's second step: it came back 4 questions later, which with hundreds of words
// meant behind every word that was overdue, so a new word was often asked once and never again). Right twice in a row
// or more, it comes back RIGHT_GAPS questions later, more the more times in a row you've got it right, up to 64, or
// once you know more words than that, as many as you know, up to 256 (64 till then, set when the game had about 60
// words: with hundreds, words you know very well filled the front; with a few, they'd wait far too long).
// Because the count only goes up, every word's turn comes round: nothing gets stuck at the back. Questions pick at random from the first few that
// suit them (nextWords), so you can't tell what's coming.
const NEW_PLACE = 3, WRONG_PLACE = 2, AGAIN_PLACE = 4, RIGHT_GAPS = [8, 16, 32, 64, 128, 256], PICK_FROM = 3;
const reviewKey = w => { const n = (S.w[w] || {}).next; return typeof n === 'number' ? n : -1e9; };
const reviewOrder = words => [...words].sort((a, b) => (reviewKey(a) - reviewKey(b)) || (lvl(a) - lvl(b)));   // (the least known first, if level)
const nextWords = (words, n = 1) => shuffle(reviewOrder(words).slice(0, n + PICK_FROM - 1)).slice(0, n);   // n of them, from near the front
const needsPractice = w => (rec(w).ok || 0) < 2;
function slotIn(w, place){   // w goes into the review list behind the first place words you got right last time (or at the end)
  const others = ORDER.filter(x => x !== w && lvl(x) >= 1), right = others.filter(x => rec(x).ok > 0).map(reviewKey).sort((a, b) => a - b);
  rec(w).next = right.length > place ? (right[place - 1] + right[place]) / 2 : others.length ? Math.max(...others.map(reviewKey)) + 1 : S.turn || 0;
}
function reviewed(w, ok){   // you answered a question about w: a turn goes by, and it moves in the review list
  if (lvl(w) < 1) return;
  const r = rec(w);
  S.turn = (S.turn || 0) + 1;
  if (ok){
    r.ok = (r.ok || 0) + 1;
    if (r.ok < 2) slotIn(w, AGAIN_PLACE);
    else r.next = S.turn + Math.min(RIGHT_GAPS[Math.min(r.ok - 1, RIGHT_GAPS.length) - 1], Math.max(64, ORDER.filter(x => lvl(x) >= 1).length));
  }
  else { r.ok = 0; slotIn(w, WRONG_PLACE); }
}
