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
    const r = reviewed; reviewed = (w, ok) => { if (lvl(w) >= 1) __practice.answers.push([partHere(), w, ok ? 1 : 0]); return r(w, ok); };
    const s = setSeen; setSeen = w => { const was = lvl(w); s(w); if (was < 1 && lvl(w) >= 1) __practice.catches.push([partHere(), w]); };
  })()`);
  return {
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
module.exports = {practiceKeeper};
