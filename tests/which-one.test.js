// Which one? (the call step, js/world.js; decided 12 December 2026, the practice plan): a job you already do at each of
// several things becomes "do the one they call out". The farmer calls which bird to shoo off his rice by its colour, only
// in Chinese; you shoo that one, and another only hops, and he calls again; each counts as a question. The senior pupil
// calls which side of the courtyard to sweep, only the sides you know; the sea turtle each starfish by its colour.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {loadGame} = require('./fake-browser');

const get = (g, expr) => JSON.parse(g.run(`JSON.stringify(${expr})`));
const KNOWN = ['看', '鸟', '红色', '黄色', '白色', '黑色', '棕色', '我', '你', '北边', '南边', '扫', '叶子'];
function game(area, place, pos, progress, more = {}){
  const w = Object.fromEntries([...KNOWN, ...(more.known || [])].map(x => [x, {lv: 2, ok: 3, next: 0}]));
  const g = loadGame({dom: true, save: {version: 34, started: true, area, areas: {[area]: progress}, pos: {place, ...pos}, w, ...(more.save || {})}});
  g.run("mode = 'play'; save = () => {}; globalThis.__notes = []; globalThis.__said = []");
  g.run("toast = t => { __notes.push(t); }; showNarration = async t => { __notes.push(t); }; lookAt = async t => { __notes.push('look: ' + (t.colour || '') + t.word); }");
  g.run("showDialog = async (who, line, o = {}) => { __said.push((who.match(/data-id=\"([^\"]*)\"/) || [])[1] + ': ' + line.t.join('') + (o.noEn ? ' (no English)' : '')); }");
  g.run("showNotice = async (w, o = {}) => { __notes.push('card: ' + w); setSeen(w); }; pictureQ = async () => true; confirmBox = async () => true; closeCard = () => {}; infoBox = async () => {}; partsCheck = async () => {}; AREA.events.length = 0");   // (just the calling: not the story around it)
  g.run('placePlayer()');
  return g;
}
const tick = () => new Promise(r => setImmediate(r));
async function play(g, code){ let done = false; const p = Promise.resolve(g.run(code)).then(() => { done = true; }); for (let i = 0; i < 400 && !done; i++){ await tick(); g.flush(); } await p; }
const press = (g, x, y, dir) => { g.run(`S.pos = {place: PLACE, x: ${x}, y: ${y}, dir: '${dir}'}; placePlayer(); lastTalk = null`); return play(g, 'interact(...facing()).then(runEvents)'); };
const beside = (g, x, y) => get(g, `[[0, 1, 'up'], [-1, 0, 'right'], [1, 0, 'left'], [0, -1, 'down']].map(([dx, dy, d]) => [${x} + dx, ${y} + dy, d]).find(([x, y]) => walkable(x, y) && !npcAt(x, y))`);
const said = g => { const s = get(g, '__said'); g.run('__said = []'); return s; };

test('the farmer calls out which bird to shoo, only in Chinese: you shoo that one; another only hops, and counts as missed', async () => {
  const g = game(2, 'fields', {x: 11, y: 7, dir: 'up'}, {farmer: 0});
  await press(g, 11, 7, 'up');   // the farmer: 看, then which bird
  const first = said(g);
  assert.equal(first[0], 'farmer: 你看！鸟！');
  assert.match(first[first.length - 1], /^farmer: (红|黄|白|黑|棕)色的鸟！ \(no English\)$/, 'a bird by its colour, only in Chinese');
  const called = () => get(g, 'callingHere().now'), birdOf = c => get(g, `(n => [n.id, n.x, n.y])(NPCS.find(n => n.look === 'bird' && n.colour === '${c}'))`);
  // the wrong one: it only hops, he calls again, and the colour he called counts as missed
  const want = called(), other = get(g, `NPCS.find(n => n.look === 'bird' && n.colour !== '${want}').colour`), [, ox, oy] = birdOf(other);
  const turn = get(g, 'S.turn || 0');
  await press(g, ...beside(g, ox, oy));
  assert.equal(get(g, 'here().shooed.length'), 0, 'not shooed');
  assert.ok(get(g, `NPCS.find(n => n.colour === '${other}').hopAt > 0`), 'it hops');
  assert.equal(get(g, `rec('${want}').ok`), 0, `missed: ${want}`);
  assert.equal(get(g, 'S.turn'), turn + 1, 'a question answered');
  assert.deepEqual(said(g), [`farmer: ${want}的鸟！ (no English)`], 'and he calls it again');
  // the right one each time: shooed, a question answered right, and the next called
  for (let i = 0; i < 5; i++){
    const c = called(), [id, x, y] = birdOf(c);
    await press(g, ...beside(g, x, y));
    assert.ok(get(g, 'here().shooed').includes(id), `the ${c} bird is shooed`);
  }
  assert.equal(get(g, '!!here().calling'), false, 'all five: the calling is over');
  assert.equal(get(g, "counter('birdsShooed')"), 5);
  assert.equal(get(g, 'here().birdCall'), 1);
  assert.ok(get(g, "rec('红色').ok") >= 1);
});

test('talking to the farmer again while he’s calling says the same bird again', async () => {
  const g = game(2, 'fields', {x: 11, y: 7, dir: 'up'}, {farmer: 0});
  await press(g, 11, 7, 'up');
  const c = get(g, 'callingHere().now'); said(g);
  await press(g, 11, 7, 'up');
  assert.equal(said(g).slice(-1)[0], `farmer: ${c}的鸟！ (no English)`);
});

test('the senior pupil calls out only the sides of the courtyard you know; the rest you sweep once the calling’s over', async () => {
  const g = game(2, 'cave', {x: 17, y: 9, dir: 'right'}, {chapter: 1, season: 2, sweep: 0, evening: 0, teacher: 1, named: 1});
  await play(g, 'runSteps(SWEEP_LEAVES_FOR_TEST, "senior")'.replace('SWEEP_LEAVES_FOR_TEST', JSON.stringify([{call: 'leafCall', by: 'senior', things: [
    {at: [10, 5], word: '北边', say: 'sweepNorth'}, {at: [17, 5], word: '北边', say: 'sweepNorth'}, {at: [10, 14], word: '南边', say: 'sweepSouth'},
    {at: [17, 14], word: '南边', say: 'sweepSouth'}, {at: [19, 9], word: '东边', say: 'sweepEast'}]}])));
  assert.deepEqual(get(g, 'callingHere().things.map(t => t.word).sort()'), ['北边', '北边', '南边', '南边'], 'not 东边, which you don’t know yet');
  assert.ok(['北边', '南边'].includes(get(g, 'callingHere().now')));
});

test('the sea turtle calls each starfish by its colour; with none whose colour you know, it’s over at once', async () => {
  const g = game(3, 'seabed', {x: 6, y: 12, dir: 'left'}, {landed: 1, turtle: 2, starFriends: 5, starCall: 0}, {known: ['海星', '海龟'], save: {friends: ['starfish']}});
  await play(g, 'runSteps([STAR_CALL], "turtle")');
  assert.equal(get(g, '!!here().calling'), false, 'no colours known: nothing to call');
  assert.equal(get(g, 'here().turtle'), 3, 'and on to the forest, as ever');
});
