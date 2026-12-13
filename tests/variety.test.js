// The variety check (the practice plan's last step, 12 December 2026): each playthrough checks its area with it
// (tests/practice.js, varietyProblems); here, that it finds what it should.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {varietyProblems} = require('./practice');

const parts = [{name: 'Part 1', title: 'One', chapter: 0}, {name: 'Part 2', title: 'Two', chapter: 0}];
const asks = (n, part, kind) => Array.from({length: n}, (_, i) => [part, 'w' + i, 1, kind]);

test('more than thirty questions in a row from one thing is too many; thirty, or two things one after another, is fine', () => {
  const catches = [[0, 'a']];
  assert.deepEqual(varietyProblems({parts, catches, answers: asks(30, 0, 'exam#1')}), []);
  assert.deepEqual(varietyProblems({parts, catches, answers: [...asks(20, 0, 'fight#1'), ...asks(20, 0, 'fight#2')]}), []);
  assert.deepEqual(varietyProblems({parts, catches, answers: asks(31, 0, 'stall#3')}), ['more than 30 questions in a row from stall, in One']);
});

test('a chapter asking fewer questions than it teaches words, or a part teaching five or more and asking under half as many', () => {
  const catches = [0, 0, 0, 0, 0, 0].map((p, i) => [p, 'c' + i]);
  assert.deepEqual(varietyProblems({parts, catches, answers: asks(6, 1, 'talk#1')}), ['Part 1, One, asks 0 questions for 6 new words']);
  assert.deepEqual(varietyProblems({parts, catches, answers: asks(2, 0, 'talk#1')}), ['chapter 0 asks 2 questions for 6 new words', 'Part 1, One, asks 2 questions for 6 new words']);
  assert.deepEqual(varietyProblems({parts, catches, answers: asks(3, 0, 'talk#1').concat(asks(3, 1, 'talk#2'))}), []);
});
