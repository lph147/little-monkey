// The practice plan's step 7 (12 December 2026): the village child tests you back on the map (这是井吗？ at the real
// things), minding the bun seller's stall (three customers, 我要两个包子。), and the storyteller's tale (in
// tests/human-world.test.js, as it follows asking him where the immortals are).
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {loadGame} = require('./fake-browser');

const get = (g, expr) => JSON.parse(g.run(`JSON.stringify(${expr})`));
const KNOWN = ['石头', '你好', '山', '花', '草', '树', '水果', '桃子', '苹果', '水', '吃', '喝', '要', '我', '猴子', '河', '鱼', '鸟', '小', '大', '谢谢', '不客气',
  '一', '两', '三', '四', '五', '人', '不', '是', '什么', '井', '房子', '门', '米饭', '钱', '买', '包子', '多少钱', '哪里', '知道'];
function game(pos, area = {}){
  const w = Object.fromEntries(KNOWN.map(x => [x, {lv: 2, ok: 2}]));
  const g = loadGame({dom: true, save: {version: 42, started: true, area: 2, shells: 0, coins: 0,
    areas: {1: {chapter: 1, raft: 3, done: true}, 2: {landed: 1, dressed: 2, child: 3, askChild: 1, ...area}}, pos, w}});
  g.run("mode = 'play'; save = () => {}; globalThis.__notes = []; globalThis.__said = []");
  g.run("showNarration = async t => { __notes.push(t); }; toast = t => { __notes.push(t); }");
  g.run("showDialog = async (who, line) => { __said.push((who.match(/data-id=\"([^\"]*)\"/) || [])[1] + ': ' + line.t.join('')); }");
  g.run('placePlayer(); placeCharacters()');
  return g;
}
const tick = () => new Promise(r => setImmediate(r));
async function play(g, code, each){
  let done = false; const p = Promise.resolve(g.run(code)).then(() => { done = true; });
  for (let i = 0; i < 4000 && !done; i++){ await tick(); g.flush(); if (each) each(); }
  assert.ok(done, 'it ends');
  await p;
}
const press = (g, x, y, dir, each) => { g.run(`S.pos = {place: PLACE, x: ${x}, y: ${y}, dir: '${dir}'}; placePlayer(); lastTalk = null`); return play(g, 'interact(...facing())', each); };

test('the village child runs to the real things and asks 这是井吗？: a close-up of each in the card, and a question on its word', async () => {
  const g = game({place: 'village', x: 16, y: 13, dir: 'up'});
  g.run("globalThis.__isIt = []; isItQ = async o => { __isIt.push([o.pic, o.said, !!o.crop, PLACE, pl.x, pl.y, pl.dir, !!pointing]); answer(o.pic, true, 'listen'); return true; }");
  const turn = get(g, 'S.turn || 0');
  await press(g, 16, 13, 'up');
  const asked = get(g, '__isIt');
  assert.equal(asked.length, 3, 'three things');
  assert.ok(asked.every(a => a[2] && a[5] !== undefined && a[7]), 'each a close-up of the real thing, the child pointing at it');
  const things = get(g, 'VILLAGE_THINGS');
  for (const a of asked){
    const t = things.find(t => t.word === a[0]);
    assert.deepEqual([a[4], a[5], a[6]], t.you, `you stand where you can see ${a[0]}`);
  }
  assert.equal(get(g, 'here().childMap'), 1);
  assert.equal(get(g, 'pointing'), null, 'and they stop pointing');
  assert.equal(get(g, 'S.turn'), turn + 3, 'each a question answered');
});

test('minding the stall: the bun seller steps out, three customers ask only in Chinese; the wrong thing or number and they say so; each pays you', async () => {
  const g = game({place: 'town', x: 4, y: 11, dir: 'up'}, {grannyBuns: 'done'});
  const seller = get(g, '(n => [n.x, n.y])(NPCS.find(n => n.id === "bunSeller"))');
  assert.ok(get(g, 'getTasks().some(t => t.id === "a2stall")'), 'a task says so');
  let wrongOnce = false;
  const answer = () => {
    if (!get(g, '!modal.hidden') || !get(g, '!!stallNow')) return;
    const o = get(g, 'stallNow'), opts = g.el('#sheet').querySelectorAll('.opt');
    if (!opts.length) return;
    if (g.el('#sheet').querySelector('.five')){ opts[(!wrongOnce ? o.n % 5 : o.n - 1)].click(); wrongOnce = true; return; }
    opts.find(b => b.querySelector('.cap').textContent === o.word).click();
  };
  await press(g, 4, 11, 'up', answer);
  const said = get(g, '__said');
  assert.equal(said[0], 'bunSeller: 你来卖包子！');
  const asks = said.filter(s => /我要/.test(s));
  assert.ok(asks.length >= 4, 'three customers, one asked twice: ' + said.join(' '));
  assert.ok(said.includes(asks[0].split(':')[0] + ': 不对。'), 'the wrong number: 不对。');
  assert.equal(said.filter(s => /谢谢/.test(s)).length, 4, 'each customer thanks you, then the bun seller');
  assert.equal(get(g, 'S.coins'), 3 + 2, 'a coin from each, and two from him');
  assert.equal(get(g, 'here().stall'), 1);
  assert.deepEqual(get(g, '(n => [n.x, n.y])(NPCS.find(n => n.id === "bunSeller"))'), seller, 'he’s back behind his stall');
  assert.deepEqual(get(g, '[pl.x, pl.y]'), [4, 11], 'and you in front of it');
  assert.equal(get(g, 'inClass.size'), 0);
});
