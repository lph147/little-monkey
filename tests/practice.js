// The practice report's numbers (npm run practice, tools/practice-report.js; decided 12 December 2026, the practice
// plan's first step): as a playthrough plays the story, every question answered (reviewed, js/state.js: every kind of
// practice goes through it) and every word caught (setSeen), each with the part of the story it happened in; and at
// the end, where each word caught stands in the review list. Written to the folder PRACTICE names, when it's set, as
// a1.json, a2.json and a3.json, one for each area's playthrough. Nothing in the game changes.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
function practiceKeeper(game){
  const run = code => game.run(code), get = expr => JSON.parse(run(`JSON.stringify(${expr})`));
  run(`globalThis.__practice = {answers: [], catches: []}; (() => {
    const partHere = () => Math.max(0, here().part ?? 0);
    const r = reviewed; reviewed = (w, ok) => { if (lvl(w) >= 1) __practice.answers.push([partHere(), w, ok ? 1 : 0, __practice.doing.at(-1) || 'map']); return r(w, ok); };
    __practice.doing = []; __practice.n = 0;   // (the steps running, the innermost last: what kind of thing asked each question; none, on the map)
    for (const k of Object.keys(STEPS)){ const f = STEPS[k]; STEPS[k] = async function(...a){ __practice.doing.push(k + '#' + (++__practice.n)); try { return await f.apply(this, a); } finally { __practice.doing.pop(); } }; }
    // (and what asks questions without a step: a fight, fishing, an animal, a lesson, the shop, a request, stepping stones, hide and seek, I spy, Which one?, Pairs)
    for (const k of ['fight', 'goFishing', 'encounter', 'runLesson', 'shop', 'request', 'hopAcross', 'lookForHider', 'spyFind', 'callCheck', 'pairsGame', 'quickPractice']){
      const f = globalThis[k]; if (typeof f !== 'function') continue;
      globalThis[k] = async function(...a){ __practice.doing.push((k === 'runLesson' ? 'lesson' : k) + '#' + (++__practice.n)); try { return await f.apply(this, a); } finally { __practice.doing.pop(); } };
    }
    const s = setSeen; setSeen = w => { const was = lvl(w); s(w); if (was < 1 && lvl(w) >= 1) __practice.catches.push([partHere(), w]); };
  })()`);
  return {
    data(){ const p = get('{answers: __practice.answers, catches: __practice.catches}'); return {...p, parts: get('(AREA.parts || []).map(p => ({name: p.name, title: p.title, chapter: p.chapter || 0}))')}; },
    write(){
      if (!process.env.PRACTICE) return;
      const p = get('__practice'), area = get('AREA.number');
      const caught = [...new Set(p.catches.map(c => c[1]))];
      const data = {
        area, name: get('AREA.name'), chapters: get('AREA.chapters || []'),
        parts: get('(AREA.parts || []).map(p => ({name: p.name, title: p.title, chapter: p.chapter || 0}))'),
        answers: p.answers, catches: p.catches,
        end: Object.fromEntries(caught.map(w => [w, get(`(r => ({ok: r.ok || 0, lv: r.lv}))(rec(${JSON.stringify(w)}))`)]))
      };
      fs.mkdirSync(process.env.PRACTICE, {recursive: true});
      fs.writeFileSync(path.join(process.env.PRACTICE, `a${area}.json`), JSON.stringify(data));
    }
  };
}
// The variety check (the practice plan's last step, 12 December 2026): from what a playthrough kept, the longest run of
// questions asked the same way (the step asking them, or on the map), and the parts that teach words but barely ask
// about them, so a new area can't thin out as Areas 2 and 3 had.
function variety(d){
  let longest = {kind: null, n: 0}, run = 0;
  d.answers.forEach((a, i) => { run = i && d.answers[i - 1][3] === a[3] ? run + 1 : 1; if (run > longest.n) longest = {kind: a[3], n: run, at: a[0]}; });
  const parts = d.parts.map((p, i) => ({...p, caught: d.catches.filter(c => c[0] === i).length, questions: d.answers.filter(a => a[0] === i).length}));
  return {longest, parts};
}
// What it finds wrong: one thing (a step, a fight, a lesson: each time it runs) asking more than RUN_MAX questions in a
// row (an exam's thirty is the most); a chapter that asks
// fewer questions than it teaches new words; a part teaching PART_MANY new words or more that asks fewer than half as
// many questions.
const RUN_MAX = 30, PART_MANY = 5;
function varietyProblems(d){
  const problems = [];
  let run = 0;
  d.answers.forEach((a, i) => {
    run = i && d.answers[i - 1][3] === a[3] ? run + 1 : 1;
    if (run === RUN_MAX + 1) problems.push(`more than ${RUN_MAX} questions in a row from ${a[3].replace(/#.*/, '')}, in ${(d.parts[a[0]] || {}).title}`);
  });
  const {parts} = variety(d);
  for (const c of [...new Set(parts.map(p => p.chapter))]){
    const ps = parts.filter(p => p.chapter === c), caught = ps.reduce((n, p) => n + p.caught, 0), qs = ps.reduce((n, p) => n + p.questions, 0);
    if (qs < caught) problems.push(`chapter ${c} asks ${qs} questions for ${caught} new words`);
  }
  for (const p of parts) if (p.caught >= PART_MANY && p.questions * 2 < p.caught) problems.push(`${p.name}, ${p.title}, asks ${p.questions} questions for ${p.caught} new words`);
  return problems;
}
module.exports = {practiceKeeper, variety, varietyProblems};
