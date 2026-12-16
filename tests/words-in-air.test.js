// Words in the air (15 December 2026, the practice plan's last step): everyday lines, said in turn by someone with
// nothing new for you, after what they'd say anyway, each once you know every word in it you can catch there; so every
// word of each area comes in two lines or more, and the earlier areas' words come round again in the later ones.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const {loadGame} = require('./fake-browser');

const get = (g, expr) => JSON.parse(g.run(`JSON.stringify(${expr})`));
const START = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tools', 'starts', f), 'utf8'));
function game(save){
  const g = loadGame({save});
  g.run("globalThis.__said = []; showDialog = async (who, line) => { __said.push(line.t.join('')); }; replyWith = async () => {}; showNarration = async () => {}; toast = () => {}; infoBox = async () => {}");
  return g;
}
const tick = () => new Promise(r => setImmediate(r));
async function talk(g, id){
  g.run('__said.length = 0'); let done = false;
  g.run(`runSteps(talkPart({id:'${id}'}).do, '${id}', true).then(() => { globalThis.__done = true; })`);
  for (let i = 0; i < 200 && !done; i++){ await tick(); done = g.run('!!globalThis.__done'); }
  g.run('globalThis.__done = false');
  return get(g, '__said');
}

test('every everyday line is said by someone, in an area where they are', () => {
  const g = loadGame();
  const all = get(g, 'Object.keys(CHATTER)'), used = new Set();
  for (const n of get(g, 'AREAS.map(a => a.number)')){
    const {chatter, ids, lines, rain} = get(g, `(A => ({chatter: A.chatter, ids: A.characters.map(c => c.id), lines: A.lines, rain: (A.smallTalk || []).flatMap(t => t.also || [])}))(AREAS[${n - 1}])`);
    for (const k of rain){ assert.ok(lines[k], `Area ${n}'s lines need ${k}`); used.add(k); }   // (said while it rains: the areas' smallTalk)
    for (const c of chatter){
      for (const id of c.who) assert.ok(ids.includes(id), `Area ${n}'s chatter: there's no ${id} there`);
      for (const k of c.say){ assert.ok(lines[k], `Area ${n}'s lines need ${k}`); used.add(k); }
    }
  }
  assert.deepEqual(all.filter(k => !used.has(k)), [], 'every line in content/chatter.js is said somewhere');
});

test('every word of each area comes in two lines or more, and the earlier areas’ words come round again', () => {
  const g = loadGame();
  const bank = get(g, 'WORD_BANK'), lines = get(g, 'AREAS.map(a => Object.values(a.lines).map(l => l.zh.split(" ")))');
  const inLines = (n, w) => lines[n - 1].filter(t => t.includes(w)).length;
  for (const n of [1, 2, 3]){
    const few = Object.keys(bank).filter(w => bank[w].area === n && !bank[w].phrase && inLines(n, w) < 2);
    assert.deepEqual(few, [], `Area ${n}: words in fewer than two lines`);
  }
  // (137 words of Areas 1 and 2 never came back in a later area's lines before; these few are the human world's, which
  // the troop at home has no reason to talk about)
  const never = Object.keys(bank).filter(w => bank[w].area && bank[w].area < 3 && !bank[w].phrase && lines.slice(bank[w].area).every((ls, i) => !inLines(bank[w].area + 1 + i, w)));
  assert.deepEqual(never, ['鹅', '井', '鸡', '网', '茶', '米', '桶', '斧头', '雪人', '钥匙', '臭豆腐']);
});

test('someone with nothing new says what they would anyway first, then their everyday lines in turn', async () => {
  const g = game(START('a1p8.json'));
  const first = await talk(g, 'troop3');
  assert.equal(first[0], '你好！', 'what the little monkey says anyway comes first');
  const heard = [];
  for (let i = 0; i < 6; i++) heard.push(...await talk(g, 'troop3'));
  const air = get(g, "talkPart({id:'troop3'}).do[0].chat.slice(1).map(k => L[k].t.join(''))");
  assert.deepEqual(heard, air.slice(0, 6), 'then a line of its chatter each time, in turn');
  assert.ok(heard.includes('草是绿色的。'));
});

test('a line comes only once you know every word in it you can catch here', () => {
  const g = game(START('a1p8.json'));
  const say = () => get(g, "talkPart({id:'troop1'}).do[0].chat.slice(1)");
  assert.ok(say().includes('airDurian'));
  g.run("delete S.w['榴莲']");
  assert.ok(!say().includes('airDurian'), 'not 榴莲太臭了！ before you know 榴莲');
  assert.ok(say().includes('airBanana'));
  // (and a word of a later area is just for listening: 是 isn't Area 1's)
  assert.ok(say().includes('airMouse'), '老鼠是棕色的，很小。');
});

test('nobody with a ! or ? for you, nor someone teaching a word, says their everyday lines instead', () => {
  const g = game(START('a1p8.json'));
  assert.ok(get(g, "!!talkPart({id:'troop3'}).do[0].chat"));
  g.run("AREA.bubbles.troop3 = [{if:{}, show:'!'}]");
  assert.ok(!get(g, "!!talkPart({id:'troop3'}).do[0].chat"), 'with a ! over them, just what the story has for you');
  assert.equal(get(g, "talkPart({id:'doorway'}).do[0].say"), 'tired', 'teaching 睡觉, the doorway monkey says only that');
});

test('the troop at home in a later area says the earlier areas’ everyday lines too', () => {
  const g = loadGame({save: START('a3p11.json')});
  const lines = get(g, "(talkPart({id:'troopA'}).do[0].chat || []).filter(k => typeof k === 'string')");
  assert.ok(lines.includes('airBanana'), 'Flower Fruit Mountain’s');
  assert.ok(lines.includes('airSweepLeaves'), 'and the human world’s 扫');
});

test('while it rains, the weather is one of their lines in turn, not all they say, and people don’t all say the same', async () => {
  const g = game(START('a1p8.json'));
  g.run("enterPlace('homeGround'); S.clock.n = 0; S.clock.t = RAIN_AT(0) * DAY_MS + RAIN_MS / 2; for (const w of ['雨', '回家', '冷', '花', '草', '喝', '水', '树']) if (WORDS[w]) S.w[w] = {lv: 2, ok: 2}");
  assert.equal(g.run('rainingHere()'), true);
  const rain = get(g, "['raining', ...RAIN_TALK.light].map(k => L[k].t.join(''))");
  const first = await talk(g, 'troop3'), second = await talk(g, 'troop3');
  assert.ok(rain.includes(first[0]), `the rain first: ${first[0]}`);
  assert.ok(!rain.includes(second[0]), `then their everyday lines: ${second[0]}`);
  const said = get(g, "ALL_NPCS.filter(n => isMonkey(CHARACTER.get(n.id) || {})).map(n => smallTalkFor(n) && smallTalkLine(n, smallTalkFor(n))).filter(Boolean)");
  assert.ok(new Set(said).size > 1, `different monkeys, different rain lines: ${[...new Set(said)]}`);
});
