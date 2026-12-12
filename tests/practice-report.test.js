// The practice report (npm run practice, tools/practice-report.js): its sums, from what a playthrough keeps
// (tests/practice.js), each part's questions and new words, and the area's new words asked twice and right twice in a row.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {summarise, report} = require('../tools/practice-report');

const data = {
  area: 9, name: {en: 'Somewhere'},
  chapters: [{name: 'Chapter 1', title: 'One'}, {name: 'Chapter 2', title: 'Two'}],
  parts: [{name: 'Part 1', title: 'A', chapter: 0}, {name: 'Part 2', title: 'B', chapter: 0}, {name: 'Part 1', title: 'C', chapter: 1}],
  catches: [[0, '山'], [0, '水'], [2, '花']],
  answers: [[0, '山', 1], [0, '水', 1], [1, '山', 1], [1, '树', 1], [2, '水', 0], [2, '花', 1]],   // (树: a word from before)
  end: {山: {ok: 2, lv: 1}, 水: {ok: 0, lv: 1}, 花: {ok: 1, lv: 1}}
};

test('the practice report counts each part’s questions and new words', () => {
  const s = summarise(data);
  assert.deepEqual(s.chapters.map(c => c.rows.map(r => [r.title, r.caught.length, r.questions])), [[['A', 2, 2], ['B', 0, 2]], [['C', 1, 2]]]);
  assert.deepEqual(s.chapters.map(c => [c.caught, c.questions]), [[2, 4], [1, 2]]);
  assert.equal(s.words, 3); assert.equal(s.questions, 6);
  assert.equal(s.askedTwice, 2, '山 and 水 were asked twice; 花 once; 树 isn’t new');
  assert.equal(s.rightTwice, 1, 'only 山 is right twice in a row by the end');
  assert.deepEqual(s.notYet, ['水', '花']);
});

test('the practice report prints each area, chapter and part', () => {
  const text = report([summarise(data)], {words: true});
  for (const t of ['Area 9: Somewhere', 'Chapter 1, Part 2: B', 'Chapter 2 in all', 'Area 9 in all',
    'asked twice or more: 2 of 3 (67%)', 'right twice in a row by the end: 1 of 3 (33%)', 'Not yet: 水 花']) assert.ok(text.includes(t), t);
});
