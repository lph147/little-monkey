// The practice plan's step 8 (12 December 2026): the pupils' plum-blossom poles in the cave's east yard, hopped as stepping
// stones are, by their numbers, eleven to twenty: a wrong one wobbles and you hop back; five right, and the pupils cheer.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {loadGame} = require('./fake-browser');

const get = (g, expr) => JSON.parse(g.run(`JSON.stringify(${expr})`));
const TEENS = ['十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十'];
function game(known = TEENS){
  const w = Object.fromEntries(['石头', '山', '水', '一', '二', '三', '十', ...known].map(x => [x, {lv: 2, ok: 2}]));
  const g = loadGame({dom: true, save: {version: 42, started: true, area: 2, shells: 0, areas: {1: {done: true}, 2: {chapter: 1, season: 0, class1: 1, door: 2, teacher: 1, named: 1}},
    pos: {place: 'cave', x: 22, y: 12, dir: 'up'}, w}});
  g.run("mode = 'play'; save = () => {}; globalThis.__notes = []; showNarration = async t => { __notes.push(t); }; toast = t => { __notes.push(t); }");
  g.run('placePlayer(); placeCharacters()');
  return g;
}
const tick = () => new Promise(r => setImmediate(r));
async function hopUp(g, right){
  g.run('globalThis.__q = null; pictureQ = async o => { __q = o; const i = ' + (right ? 'o.answerIdx' : '(o.answerIdx + 1) % o.options.length') + '; o.onAnswer(i === o.answerIdx, i); return i === o.answerIdx; }');
  let done = false; const p = Promise.resolve(g.run('interact(...facing())')).then(() => { done = true; });
  for (let i = 0; i < 600 && !done; i++){ await tick(); g.flush(); }
  await p;
  return get(g, '__q && {word: __q.word, opts: __q.options.map(o => o.match(/class="cap">([^<]*)/)[1])}');
}

test('the poles: a number you hear, a pole for each of three, only eleven to twenty; a wrong one wobbles and you hop back', async () => {
  const g = game();
  assert.equal(get(g, 'tileAt(22, 11).look'), 'plumPole');
  assert.ok(get(g, 'getTasks().some(t => t.id === "c1poles")'), 'a task says so in spring');
  const q = await hopUp(g, false);
  assert.ok(TEENS.includes(q.word) && q.opts.length === 3 && q.opts.every(o => TEENS.includes(o)), 'numbers only: ' + JSON.stringify(q));
  assert.deepEqual(get(g, '[pl.x, pl.y]'), [22, 12], 'back down where you were');
  assert.ok(get(g, '__notes').some(n => /wobbles/.test(n)));
  assert.equal(get(g, 'here().poles || 0'), 0);
});

test('five right, across and back, and the pupils cheer, with shells', async () => {
  const g = game();
  for (let i = 0; i < 3; i++){ g.run("S.pos = {...S.pos, dir: 'up'}; pl.dir = 'up'; finishedAt = null"); await hopUp(g, true); }
  assert.equal(get(g, 'pl.y'), 9, 'up on the top row of poles');
  for (let i = 0; i < 2; i++){ g.run("S.pos = {...S.pos, dir: 'down'}; pl.dir = 'down'; finishedAt = null"); await hopUp(g, true); }
  assert.equal(get(g, 'here().poles'), 5);
  assert.ok(get(g, '__notes').some(n => /Five hops/.test(n)));
  assert.ok(get(g, 'S.shells + (S.coins || 0)') >= 2, 'shells for it');
  assert.ok(!get(g, 'getTasks().some(t => t.id === "c1poles")'), 'done');
});

test('knowing fewer than three of the numbers, you just hop onto the pole in front of you', async () => {
  const g = game(['十一', '十二']);
  const q = await hopUp(g, true);
  assert.equal(q, null);
  assert.deepEqual(get(g, '[pl.x, pl.y]'), [22, 11]);
});
