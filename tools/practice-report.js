// The practice report (npm run practice; decided 12 December 2026, the first step of the practice plan,
// https://claude.ai/artifact/2zrqDEvJobyNA3by2ng8uD): how much each part of the story practises the words it teaches.
// It plays the story as the playthrough tests do (each area's, answering every question right, as a player who knows
// the words would), counting the questions asked and the words caught in each part (tests/practice.js), then prints,
// for each part, chapter and area: the new words, the questions, and the questions for each new word; and for each
// area, how many of its new words were asked twice or more, and how many were right twice in a row by its end (the
// review list's needsPractice, js/state.js: what the plan aims to raise). Nothing in the game changes.
//   npm run practice              the report
//   npm run practice -- --words   and, for each area, the new words not yet right twice in a row by its end
'use strict';
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');

// The numbers, from what the playthroughs kept (tests/practice.js): one area's
function summarise(d){
  const parts = d.parts.length ? d.parts : [{name: 'All', title: '', chapter: 0}];
  const at = i => Math.min(Math.max(0, i), parts.length - 1);
  const rows = parts.map((p, i) => ({...p, i, caught: [], questions: 0}));
  for (const [i, w] of d.catches) rows[at(i)].caught.push(w);
  for (const [i] of d.answers) rows[at(i)].questions++;
  const words = Object.keys(d.end), asked = {};
  for (const [, w] of d.answers) if (w in d.end) asked[w] = (asked[w] || 0) + 1;
  const chapters = [...new Set(parts.map(p => p.chapter))].map(c => {
    const rs = rows.filter(r => r.chapter === c), ch = d.chapters[c] || {};
    return {chapter: c, name: ch.name || `Chapter ${c}`, title: ch.title || '', rows: rs,
      caught: rs.reduce((n, r) => n + r.caught.length, 0), questions: rs.reduce((n, r) => n + r.questions, 0)};
  });
  return {
    area: d.area, name: d.name, chapters, words: words.length, questions: d.answers.length,
    askedTwice: words.filter(w => (asked[w] || 0) >= 2).length,
    rightTwice: words.filter(w => d.end[w].ok >= 2).length,
    notYet: words.filter(w => d.end[w].ok < 2)
  };
}
const per = (q, n) => n ? (q / n).toFixed(1) : '-';
const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
const pad = (s, n) => { s = String(s); return s + ' '.repeat(Math.max(0, n - [...s].length)); };
const lpad = (s, n) => { s = String(s); return ' '.repeat(Math.max(0, n - s.length)) + s; };
function report(sums, {words = false} = {}){
  const out = [], line = (label, w, q) => out.push(`  ${pad(label, 50)}${lpad(w, 6)}${lpad(q, 11)}${lpad(per(q, w), 10)}`);
  out.push('Practice report: questions asked on the story’s path, answering every one right', '');
  for (const s of sums){
    out.push(`Area ${s.area}: ${s.name.en}`);
    out.push(`  ${pad("", 50)}${lpad('Words', 6)}${lpad('Questions', 11)}${lpad('Per word', 10)}`);
    for (const c of s.chapters){
      for (const r of c.rows) line(`${c.name}, ${r.name}: ${r.title}`, r.caught.length, r.questions);
      if (s.chapters.length > 1 || c.rows.length > 1) line(`${c.name} in all`, c.caught, c.questions);
    }
    line(`Area ${s.area} in all`, s.words, s.questions);
    out.push(`  New words asked twice or more: ${s.askedTwice} of ${s.words} (${pct(s.askedTwice, s.words)})`);
    out.push(`  New words right twice in a row by the end: ${s.rightTwice} of ${s.words} (${pct(s.rightTwice, s.words)})`);
    if (words && s.notYet.length) out.push(`  Not yet: ${s.notYet.join(' ')}`);
    out.push('');
  }
  return out.join('\n');
}

if (require.main === module){
  const root = path.join(__dirname, '..');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'practice-'));
  const tests = fs.readdirSync(path.join(root, 'tests')).filter(f => /^playthrough.*\.test\.js$/.test(f)).sort().map(f => path.join('tests', f));
  console.log(`Playing the story (${tests.length} playthroughs)...`);
  try { execFileSync(process.execPath, ['--test', ...tests], {cwd: root, stdio: 'pipe', env: {...process.env, PRACTICE: dir}}); }
  catch (e){ process.stdout.write(String(e.stdout || '')); console.error('A playthrough failed, so there is no report: fix it first (npm test).'); process.exit(1); }
  const sums = fs.readdirSync(dir).filter(f => /^a\d+\.json$/.test(f)).sort()
    .map(f => summarise(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))));
  fs.rmSync(dir, {recursive: true, force: true});
  console.log('\n' + report(sums, {words: process.argv.includes('--words')}));
}
module.exports = {summarise, report};
