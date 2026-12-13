// Jobs around the home (the practice plan, 12 December 2026, the owner's idea): one a day, a thought bubble over whoever
// has it, each a different kind: setting the table (so many bowls, only in Chinese), birds on the melons (which to shoo)
// and the lost little one (hide and seek). Never at night, nor while they've something for the story.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {loadGame} = require('./fake-browser');

const get = (g, expr) => JSON.parse(g.run(`JSON.stringify(${expr})`));
const LEFT = (() => { const g = loadGame({}); return get(g, 'FLOWER_FRUIT_MOUNTAIN.left'); })();
const ALL = (() => { const g = loadGame({}); return get(g, 'ORDER'); })();
function game(day, pos = {place: 'homeGround', x: 10, y: 10, dir: 'up'}){
  const w = Object.fromEntries(ALL.map(x => [x, {lv: 2, ok: 2}]));
  const g = loadGame({dom: true, save: {version: 42, started: true, area: 1, shells: 0, areas: {1: {...LEFT, raft: 0, hide: {won: 1, wrong: 0, spot: null}, shooed: ['melonBird1', 'melonBird2', 'melonBird3', 'melonBird4', 'melonBird5']}}, pos, w,
    clock: {t: 1000, n: day, turn0: 0, friends0: [], caught: []}}});
  g.run("mode = 'play'; save = () => {}; globalThis.__notes = []; globalThis.__said = []");
  g.run("showNarration = async t => { __notes.push(t); }; toast = t => { __notes.push(t); }");
  g.run("showDialog = async (who, line) => { __said.push((who.match(/data-id=\"([^\"]*)\"/) || [])[1] + ': ' + line.t.join('')); }");
  g.run('placePlayer(); placeCharacters()');
  return g;
}
const tick = () => new Promise(r => setImmediate(r));
async function play(g, code, each){
  let done = false; const p = Promise.resolve(g.run(code)).then(() => { done = true; });
  for (let i = 0; i < 3000 && !done; i++){ await tick(); g.flush(); if (each) each(); }
  assert.ok(done, 'it ends');
  await p;
}
const besideNpc = (g, id) => get(g, `(n => { for (const [dx, dy, d] of [[0, 1, 'up'], [0, -1, 'down'], [1, 0, 'left'], [-1, 0, 'right']]) if (walkable(n.x + dx, n.y + dy) && !npcAt(n.x + dx, n.y + dy)) return [n.x + dx, n.y + dy, d]; })(NPCS.find(n => n.id === '${id}'))`);
async function talkTo(g, id, each){
  const [x, y, d] = besideNpc(g, id);
  g.run(`S.pos = {place: PLACE, x: ${x}, y: ${y}, dir: '${d}'}; placePlayer(); lastTalk = null`);
  await play(g, 'interact(...facing()).then(runEvents)', each);
}
const goTo = (g, place, x, y, dir) => g.run(`enterPlace('${place}'); S.pos = {place: '${place}', x: ${x}, y: ${y}, dir: '${dir}'}; placePlayer(); placeCharacters()`);
const list = g => get(g, 'AREA.jobs.list.filter(j => !j.if || matches(j.if)).map(j => j.id)');
const dayFor = (g, id) => { const l = list(g); return l.indexOf(id) + l.length * 3; };

test('one job a day, in turn, each a different kind; a thought bubble over whoever has it, never at night', () => {
  const g = game(0);
  const l = list(g);
  assert.deepEqual(l, ['table', 'melons', 'lost']);
  for (let d = 0; d < 6; d++){ g.run(`S.clock.n = ${d}`); assert.equal(get(g, 'jobToday().id'), l[d % 3]); }
  g.run(`S.clock.n = ${dayFor(g, 'table')}`);
  assert.ok(get(g, '!!jobFor(NPCS.find(n => n.id === "hungry"))'), 'the hungry monkey has it');
  g.run('S.clock.t = DAY_MS - 1000');
  assert.ok(get(g, 'isNight()') && !get(g, '!!jobFor(NPCS.find(n => n.id === "hungry"))'), 'not at night');
});

test('setting the table: so many bowls, only in Chinese; the wrong number and again; the right one, thanks and shells', async () => {
  const day = (() => { const g = game(0); return dayFor(g, 'table'); })();
  const g = game(day);
  const want = get(g, 'jobWant(jobToday())');
  await talkTo(g, 'hungry');
  assert.equal(get(g, '__said').at(-1), `hungry: 我要${['', '一', '两', '三', '四', '五'][want]}个碗！`);
  assert.ok(get(g, 'getTasks().some(t => t.id === "jobTable")'), 'a task, its arrow to the stack');
  // the stack, in the Water Curtain Cave: the How many card
  const take = async n => {
    goTo(g, 'cave', 9, 4, 'up');
    assert.equal(get(g, 'promptFor(9, 3)'), 'Take');
    await play(g, 'interact(9, 3)', () => { const o = g.el('#sheet').querySelectorAll('.five .opt'); if (o.length) o[n - 1].click(); });
    assert.equal(get(g, 'here().jobHave'), n);
    goTo(g, 'homeGround', 10, 10, 'up');
  };
  await take(want === 1 ? 2 : want - 1);
  await talkTo(g, 'hungry');
  assert.ok(get(g, '__said').includes('hungry: 不对！'), 'the wrong number: 不对！');
  assert.equal(get(g, 'here().jobDay || null'), null);
  await take(want);
  const shells = get(g, 'S.shells');
  await talkTo(g, 'hungry');
  assert.equal(get(g, '__said').at(-1), 'hungry: 谢谢你！');
  assert.equal(get(g, 'here().jobDay'), day);
  assert.equal(get(g, 'S.shells'), shells + 2, 'two shells');
  assert.equal(get(g, 'jobToday()'), null, 'one a day');
});

test('birds on the melons: the hungry monkey comes with you and calls which to shoo, by colour; done, and home again', async () => {
  const day = (() => { const g = game(0); return dayFor(g, 'melons'); })();
  const g = game(day);
  assert.equal(get(g, 'here().shooed.filter(id => id.startsWith("melonBird")).length'), 5, 'shooed long ago');
  await talkTo(g, 'hungry');
  assert.deepEqual(get(g, 'S.following'), ['hungry']);
  assert.equal(get(g, 'here().shooed.filter(id => id.startsWith("melonBird")).length'), 0, 'they’re back on the melons');
  goTo(g, 'melonField', 13, 8, 'up');
  await play(g, 'runEvents()');
  assert.ok(get(g, '!!callingHere()'), 'she calls');
  for (let i = 0; i < 8 && get(g, '!!callingHere()'); i++){
    const at = get(g, '(c => (n => [n.x, n.y])(NPCS.find(n => n.id === c.things.find(t => t.word === c.now).who)))(callingHere())');
    const [x, y, d] = get(g, `(() => { for (const [dx, dy, d] of [[0, 1, 'up'], [0, -1, 'down'], [1, 0, 'left'], [-1, 0, 'right']]) if (walkable(${at[0]} + dx, ${at[1]} + dy) && !npcAt(${at[0]} + dx, ${at[1]} + dy)) return [${at[0]} + dx, ${at[1]} + dy, d]; })()`);
    g.run(`S.pos = {place: PLACE, x: ${x}, y: ${y}, dir: '${d}'}; placePlayer(); lastTalk = null`);
    await play(g, 'interact(...facing()).then(runEvents)', () => { if (!get(g, 'modal.hidden')){ const b = g.el('#sheet').querySelector('.primary'); if (b) b.click(); } });   // (the bird you shoo: what it is, on a card)
  }
  assert.ok(!get(g, '!!callingHere()'));
  assert.equal(get(g, 'here().jobDay'), day, 'the job done');
  assert.ok(get(g, '__said').some(s => /^hungry: (红色|黄色|蓝色|白色|黑色)的鸟！$/.test(s)), 'called by colour');
  goTo(g, 'homeGround', 10, 10, 'up');
  await play(g, 'runEvents()');
  assert.deepEqual(get(g, 'S.following'), [], 'home again, she stays');
});

test('the lost little one: hide and seek, done once you find it', async () => {
  const day = (() => { const g = game(0); return dayFor(g, 'lost'); })();
  const g = game(day);
  g.run('globalThis.__hid = 0; STEPS.hideSeek = async () => { __hid++; }');
  await talkTo(g, 'hider');
  assert.equal(get(g, '__hid'), 1);
  g.run("jobFound('hide')");
  for (let i = 0; i < 20; i++){ await tick(); g.flush(); }
  assert.equal(get(g, 'here().jobDay'), day);
});

test('nobody with a ! for the story has a job', () => {
  const day = (() => { const g = game(0); return dayFor(g, 'table'); })();
  const g = game(day);
  g.run("AREA.bubbles.hungry = [{if: {}, show: '!'}]");
  assert.ok(!get(g, '!!jobFor(NPCS.find(n => n.id === "hungry"))'));
});
