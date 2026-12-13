// The sea friends' games (the practice plan's step 5, decided 12 December 2026): hide and seek with the octopus in the
// seaweed forest (the area's hideSeek, js/hide.js), behind the rocks, in the seaweed, under a big shell, or, once you know
// 珊瑚, behind the coral, an arm poking out after two wrong looks; and the giant clams across the trench's currents,
// crossed as stepping stones are, a wrong one snapping shut and the current carrying you back.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {loadGame} = require('./fake-browser');

const get = (g, expr) => JSON.parse(g.run(`JSON.stringify(${expr})`));
const KNOWN = ['石头', '你好', '山', '水', '草', '鱼', '海', '海龟', '马', '虾', '王', '门', '猴子', '钱', '地图', '妖怪', '刀', '动物', '朋友', '我', '是', '跑',
  '一', '二', '三', '四', '五', '十', '泡泡', '沙子', '贝壳', '水草', '游', '海星', '小心', '鲨鱼', '水母', '章鱼', '脚', '几'];
const FOREST_DONE = {chapter: 0, landed: 1, part: 2, weapon: '刀', turtle: 3, starFriends: 5, forest: 1, octopus: 1};
function game(area = {}, {pos = {place: 'forest', x: 13, y: 3, dir: 'up'}, known = KNOWN, play = true} = {}){
  const g = loadGame({dom: true, save: {version: 42, started: true, area: 3, shells: 7, met: ['starfish', 'octopus'], friends: ['starfish', 'octopus'],
    w: Object.fromEntries(known.map(x => [x, {lv: 2, ok: 2}])), areas: {1: {chapter: 1, raft: 3, done: true}, 2: {ch2: 1}, 3: {...FOREST_DONE, ...area}}, pos}});
  g.run(`mode = 'play'; save = () => {}; globalThis.__said = []; globalThis.__notes = []; confirmBox = async () => ${play}`);
  g.run("showDialog = async (who, line, opts = {}) => { __said.push(line.t.join('') + (opts.clue ? ' [clue ' + opts.clue + ']' : '')); }; showNarration = async t => { __notes.push(t); }; toast = t => { __notes.push(t); }");
  g.run('placePlayer(); placeCharacters()');
  return g;
}
async function play(g, code){
  let done = false; const p = Promise.resolve(g.run(code)).then(() => { done = true; });
  for (let i = 0; i < 400 && !done; i++){ await new Promise(r => setImmediate(r)); g.flush(); }
  await p;
}
const press = (g, x, y, dir) => { g.run(`S.pos = {place: PLACE, x: ${x}, y: ${y}, dir: '${dir}'}; placePlayer(); lastTalk = null`); return play(g, 'interact(...facing()).then(runEvents)'); };
const hide = g => get(g, 'here().hide');
const LOOK = {rocks: [12, 3, 'left'], weed: [12, 4, 'down'], shell: [18, 5, 'right'], coral: [12, 11, 'left']};   // where you stand to look at each place

test('the octopus asks for hide and seek once it’s your friend (a ?), and hides only where you know the word: never the coral before 珊瑚', async () => {
  const g = game();
  assert.equal(get(g, '(AREA.bubbles.octopus.find(b => matches(b.if)) || {}).show || null'), '?');
  for (let i = 0; i < 12; i++){
    g.run("here().hide = {spot: null, wrong: 0, won: 0, last: null}; placeCharacters(); __said.length = 0");
    await press(g, 13, 3, 'up');
    assert.ok(['rocks', 'weed', 'shell'].includes(hide(g).spot), `hides somewhere you know (${hide(g).spot})`);
  }
  const said = get(g, '__said');
  assert.deepEqual(said.slice(0, 3), ['我们来捉迷藏吧！', '一，二，三，四，五，六，七，八，九，十！', '我来了！']);
  assert.match(said[3], /^我在(石头后面|水草里|贝壳下面)！ \[clue (石头|水草|贝壳)\]$/, 'its clue, the place’s word left in Chinese');
  assert.equal(get(g, 'getTasks().find(t => t.id === "hideSeek").clue.id'), hide(g).spot);
  const reef = game({}, {known: [...KNOWN, '珊瑚']});
  assert.deepEqual(get(reef, 'hideSpots().map(p => p.id)'), ['rocks', 'weed', 'shell', 'coral'], 'and the coral once you know 珊瑚');
});

test('the wrong place: not here, and it calls out again; after two, an arm pokes out; found, it jumps out, with shells the first time', async () => {
  const g = game({hide: {spot: 'shell', wrong: 0, won: 0, last: 'shell'}});
  g.run('placeCharacters()');
  await press(g, ...LOOK.rocks);
  assert.equal(hide(g).wrong, 1);
  assert.match(get(g, '__notes').at(-1), /Not here/);
  await press(g, ...LOOK.weed);
  assert.match(get(g, '__notes').at(-1), /look out for an arm/);
  assert.deepEqual(get(g, 'AREA.hideSeek.tailColours'), ['#6A2A4A', '#D2708E'], 'an octopus’s arm, not a monkey’s tail');
  g.run('drawWorld(1000)');
  await press(g, ...LOOK.shell);
  assert.equal(hide(g).spot, null);
  assert.equal(hide(g).won, 1);
  assert.equal(get(g, 'S.shells'), 10, 'three shells');
  assert.ok(get(g, '__said').includes('找到你了！'));
  assert.equal(get(g, '(AREA.bubbles.octopus.find(b => matches(b.if)) || {}).show || null'), null, 'no ? once you’ve found it');
});

test('the giant clams across the trench’s currents: hop onto the one with the word’s picture; a wrong one snaps shut and the current carries you back', async () => {
  const g = game({part: 3, dolphin: 2, trench: 1}, {pos: {place: 'trench', x: 3, y: 4, dir: 'down'}});
  assert.deepEqual([2, 3, 4].map(x => get(g, `tileAt(${x}, 5).look`)), ['giantClam', 'giantClam', 'giantClam']);
  assert.equal(get(g, 'walkable(3, 5)'), false, 'you hop onto them, never walk');
  g.run("globalThis.__right = false; pictureQ = async q => { __notes.push('clam: ' + q.word); const i = __right ? q.answerIdx : (q.answerIdx + 1) % 3; q.onAnswer(__right, i); return __right; }");
  await press(g, 3, 4, 'down');
  assert.deepEqual(get(g, '[pl.x, pl.y]'), [3, 4], 'back on the bank');
  assert.equal(get(g, 'clamSnaps.length'), 1, 'the clam snapped shut');
  assert.match(get(g, '__notes').at(-1), /^Snap!/);
  g.run('drawWorld(1000)');
  g.run('__right = true');
  for (const y of [5, 6, 7]){
    await press(g, get(g, 'pl.x'), y - 1, 'down');
    assert.equal(get(g, 'pl.y'), y, `onto a clam in row ${y}`);
  }
  assert.ok(get(g, 'walkable(pl.x, 8)'), 'and off onto the sand on the far side');
});

test('Pairs with the seahorse, once it’s your friend: six of the sea’s words, a picture and its word; two that don’t match turn back over; each pair found is a question answered', async () => {
  const sea = ['珊瑚', '海马', '海豚', '鲸鱼', '龙', '柱子'];
  const g = game({part: 3, dolphin: 2}, {pos: {place: 'reef', x: 13, y: 3, dir: 'up'}, known: [...KNOWN, ...sea]});
  g.run("S.friends.push('seahorse'); S.met.push('seahorse')");
  const turn = get(g, 'S.turn || 0');
  g.run(`S.pos = {place: PLACE, x: 13, y: 3, dir: 'up'}; placePlayer(); lastTalk = null`);
  let done = false; const pr = Promise.resolve(g.run('interact(...facing())')).then(() => { done = true; });
  const tick = () => new Promise(r => setImmediate(r));
  for (let i = 0; i < 50 && !get(g, '!!pairsNow'); i++){ await tick(); g.flush(); }
  const cards = get(g, 'pairsNow.cards');
  assert.equal(cards.length, 12, 'twelve cards');
  assert.ok(cards.every(c => get(g, `WORD_BANK["${c.w}"].area`) === 3), 'the sea’s words');
  assert.equal(g.el('#sheet').querySelectorAll('.pcard .back').length, 12, 'all face down');
  // two that don't match
  const a = 0, b = cards.findIndex(c => c.w !== cards[0].w);
  g.el('#sheet').querySelector(`.pcard[data-i="${a}"]`).click(); await tick();
  g.el('#sheet').querySelector(`.pcard[data-i="${b}"]`).click();
  for (let i = 0; i < 100 && get(g, 'pairsNow.up.length'); i++){ await tick(); g.flush(); }
  assert.deepEqual(get(g, 'pairsNow.found'), [], 'no pair');
  assert.equal(get(g, 'S.turn || 0'), turn, 'and nothing counted');
  // then every pair
  for (const w of [...new Set(cards.map(c => c.w))]){
    for (const i of cards.map((c, k) => c.w === w ? k : -1).filter(k => k >= 0)){ g.el('#sheet').querySelector(`.pcard[data-i="${i}"]`).click(); await tick(); g.flush(); }
  }
  for (let i = 0; i < 400 && !done; i++){ await tick(); g.flush(); }
  await pr;
  assert.equal(get(g, 'S.turn'), turn + 6, 'six questions answered');
  assert.equal(get(g, 'S.shells'), 10, 'three shells the first time');
  assert.equal(get(g, 'here().pairs'), 1);
  assert.match(get(g, '__notes').at(-1), /all 6 pairs/);
});
