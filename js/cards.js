// Sentences with pinyin and tappable words, the speech box characters talk in, and pop-up cards:
// new-word cards and yes/no questions.

/* ================= TOKENS (English on first sight, tap after) ================= */
let markGloss = [];
function info(t){ if (WORDS[t]) return [WORDS[t].py, WORDS[t].en]; if (GLOSS[t]) return GLOSS[t]; return ['','']; }
let teachWord = null;
const GAP = '＿';   // the missing word in a story question
function tokHTML(t){
  if (PUNCT.has(t)) return `<span class="punct">${t}</span>`;
  if (t === GAP) return '<span class="gap" aria-label="missing word">？</span>';
  const [py] = info(t);
  const cls = t === teachWord ? 'learn teach' : (WORDS[t] && lvl(t) >= 1 ? 'learn' : 'listen');
  // (its characters in a box of their own, so a wider pinyin over them never spreads them apart: 动 物)
  return `<button class="tok ${cls}" data-t="${esc(t)}"><ruby><span class="rb">${esc(t)}</span><rt class="${S.pinyin ? '' : 'hid'}">${esc(py)}</rt></ruby></button>`;
}
// A sentence's words in a row that wraps, with each punctuation mark kept on the same line as the word before it.
function lineOf(toks, html){
  const out = [];
  for (const t of toks){ const h = html(t); if (PUNCT.has(t) && out.length) out.push(`<span class="nb">${out.pop()}${h}</span>`); else out.push(h); }
  return `<div class="line">${out.join('')}</div>`;
}
const lineHTML = (toks, teach) => { teachWord = teach || null; const h = lineOf(toks, tokHTML); teachWord = null; return h; };
function bindTokens(root){
  const g = root.querySelector('.gloss');
  root.querySelectorAll('.tok').forEach(b => b.onclick = () => {
    const t = b.dataset.t, [py, en] = info(t);
    root.querySelectorAll('.tok.on').forEach(x => x.classList.remove('on'));
    b.classList.add('on'); const rt = b.querySelector('rt'); if (rt) rt.classList.remove('hid');
    if (tip && tip.id === 'tap') tipDone('tap');   // (you've found out)
    if (g){ g.classList.remove('tip'); g.innerHTML = `<b>${esc(t)}</b> ${esc(py)} · ${esc(en)}${b.classList.contains('listen') ? ' <span class="small">(just listen)</span>' : ''}`; }   // (no longer a tip: shown on every phone)
    say(t);
  });
}
const pips = w => `<span class="pips" aria-label="Level ${lvl(w)} of 4">${[1,2,3,4].map(i => `<i class="${lvl(w) >= i ? 'on' : ''}"></i>`).join('')}</span>`;

/* ================= MODAL ================= */
const modal = $('#modal'), sheet = $('#sheet');
// When the card, or the line in the speech box, showing now appeared (shown()). For a moment after (READ_MS), A and B
// don't press it, nor do presses made before it appeared, while the game was busy: so A pressed again and again while
// waiting can't skip it unread (decided 22 October 2026). B waits longer (B_READ_MS), as you might be holding or
// tapping it to run just as something comes up (decided 29 October 2026, after playing it: a line that came up as you ran
// was gone before you could read it).
const READ_MS = 300, B_READ_MS = 1000;
let shownAt = -1e9;
const shown = () => { shownAt = performance.now(); };
function tooSoon(at, since = shownAt, ms = READ_MS){   // at: when the press was made, if known (not in the tests or the screens gallery); since: when what it would press appeared; ms: how long it waits (B_READ_MS for B)
  if (at === undefined) return false;
  const now = performance.now();
  if (!(at > now - 5000 && at <= now + 50)) at = now;   // (a time that can't be right, from an odd browser: as if pressed now, so A never stops working)
  return at < since + ms;
}
function openCard(html){
  if (lessonBar) html = `<p class="lessonbar">${lessonBar}</p>` + html;   // (in a lesson: its name, js/timetable.js)
  sheet.innerHTML = pixelIcons(html); bindTurtles(sheet); modal.hidden = false; sheet.scrollTop = 0; shown(); cardsOpened++;
  if (markGloss.length){ markGloss.forEach(t => S.gloss[t] = 1); markGloss = []; save(); }
  held = null; queued = null; document.querySelectorAll('.held').forEach(b => b.classList.remove('held'));
  // A always starts on the card's main button. If a card has none (a quiz waiting for an answer), A does nothing until you tap.
  const f = [...sheet.querySelectorAll('.primary')].find(x => !x.hidden && !x.disabled);
  if (f) f.focus({preventScroll:true}); else if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
// A word's characters for its card, each in a square of the practice grid (css/game.css: .ge), anything else as it is.
const inGrid = w => [...String(w)].map(c => /[㐀-鿿]/.test(c) ? `<span class="ge">${c}</span>` : esc(c)).join('');
// The buttons the D-pad (or the arrow keys) moves between on a card, and A presses: a card's buttons along the bottom,
// a menu's, and those in a choice (data-nav), such as a question's answers and a matching game's words and pictures,
// with a question's 🔊 (a word you've matched already is skipped); and a shop's Buy and Sell tabs, above its tiles: up from
// the tiles reaches them, and A presses the one chosen (decided 11 November 2026, after playing it: left and right switched
// the shop's tabs, as they do the Word Scroll's, so you couldn't move across its tiles, three in a row, and the shop
// seemed to close).
const NAV_SEL = '.actions button, .menu button, [data-nav] button, .askrow button, .shoptabs button', NAVIGABLE = '.menu, [data-nav], .shoptabs';
function navItems(){ return [...sheet.querySelectorAll(NAV_SEL)].filter(b => !b.disabled && !b.hidden && !b.classList.contains('done') && b.offsetParent !== null); }
const ANSWERS = '.opts .opt, .match .mw';   // where the D-pad starts on a question: its first answer (or word to match)
const markNav = b => { sheet.querySelectorAll('.navsel').forEach(x => x.classList.remove('navsel')); if (b && b.matches(NAV_SEL)) b.classList.add('navsel'); };
sheet.addEventListener('focusin', e => markNav(e.target));
// The button chosen on a card (with the gold outline): the one A presses. Usually it has the keyboard's focus, but an
// iPhone drops the focus when you touch the D-pad or A, so the outline (navsel) remembers it too.
function chosenBtn(){
  const items = navItems(), f = document.activeElement;
  return items.includes(f) ? f : items.find(b => b.classList.contains('navsel')) || null;
}
function navFocus(d){
  const tabs = sheet.querySelector('.shoptabs') ? [] : [...sheet.querySelectorAll('.scrolltabs .tab')];   // (not a shop's: its tiles are in rows, so there the D-pad moves between them, and its tabs)
  if (tabs.length && (d === 'left' || d === 'right')){   // left and right switch the Word Scroll's tabs
    const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
    tabs[(i + (d === 'left' ? -1 : 1) + tabs.length) % tabs.length].click();
    return;
  }
  if (tabs.length){   // up and down step through the Word Scroll's words one by one (A opens the chosen one's page), then Back
    const items = navItems(); if (!items.length) return;
    const last = items.length - 1, list = sheet.querySelector('[data-nav]');   // Back, after the words: where it starts
    let cur = items.indexOf(chosenBtn()); if (cur < 0) cur = last;
    // From Back, down goes to the first word, until you've been through the words (then Back is the end: no going round)
    const i = cur === last && d === 'down' ? (list && list.dataset.went ? cur : 0) : cur + (d === 'down' ? 1 : -1);
    if (i >= 0 && i <= last && i !== cur){ markNav(items[i]); items[i].focus({preventScroll:false}); SFX.turn(); if (list) list.dataset.went = '1'; }
    return;
  }
  if (!sheet.querySelector(NAVIGABLE)){ if (d === 'up' || d === 'down') scrollSheet(d); return; }   // otherwise the D-pad only moves through menus (and cards whose buttons are a choice, data-nav); on other cards A is always the main button, and up and down scroll one with more than it shows
  const items = navItems(); if (!items.length) return;
  const cur = items.indexOf(chosenBtn());
  const go = i => { markNav(items[i]); items[i].focus({preventScroll:false}); SFX.turn(); };
  if (cur < 0){ const a = items.findIndex(b => b.matches(ANSWERS)); return go(a >= 0 ? a : Math.max(0, items.findIndex(b => b.classList.contains('primary')))); }
  const inOrder = () => { const i = cur + ((d === 'left' || d === 'up') ? -1 : 1); if (i >= 0 && i < items.length) go(i); };   // (stopping at the first and last: no wrapping round, so Run away never slips back to Hit)
  if (!items.some(b => b.getBoundingClientRect().width)) return inOrder();   // no layout to go by: step through in order
  const next = nearestIn(d, items[cur], items);
  if (next) return go(items.indexOf(next));
  // Nothing that way: left and right step through in reading order (to the next row, in a grid); up and down scroll the
  // card if it has more that way (Story so far, its buttons among its words: decided 9 November 2026), else stay put at
  // the top and bottom, and nothing wraps round from the last button to the first.
  if (d === 'left' || d === 'right') inOrder(); else scrollSheet(d);
}
// The button you'd reach by moving from b in direction d (up, down, left or right) on screen: the nearest
// one that way, preferring one in line with b (overlapping its column for up and down, its row for left
// and right, so a wide button such as Settings is in line with every tile above it). Null if there's none.
function nearestIn(d, b, items){
  const gap = (a0, a1, b0, b1) => Math.max(0, b0 - a1, a0 - b1);   // how far apart two spans are (0 if they overlap)
  const r0 = b.getBoundingClientRect(), vertical = d === 'up' || d === 'down';
  let best = null, bestScore = Infinity;
  for (const o of items){
    if (o === b) continue;
    const r = o.getBoundingClientRect();
    // how far beyond b's edge it starts, that way (only buttons wholly that way count)
    const along = {up: r0.top - (r.top + r.height), down: r.top - (r0.top + r0.height), left: r0.left - (r.left + r.width), right: r.left - (r0.left + r0.width)}[d];
    const across = vertical ? gap(r0.left, r0.left + r0.width, r.left, r.left + r.width) : gap(r0.top, r0.top + r0.height, r.top, r.top + r.height);
    if (along < -2) continue;   // not that way
    const score = along + across * 2;
    if (score < bestScore){ bestScore = score; best = o; }
  }
  return best;
}
// What the label under A (or B) says a button does: its own (data-label), or its words, with their apostrophes. One
// longer than LABEL_MAX letters gives just its first word, such as Copy for Copy to a file, so a label always fits on
// one line and is never cut off in the middle of a word.
const LABEL_MAX = 13;
function btnLabel(f){
  if (!f) return '';
  if (f.dataset.label) return f.dataset.label;
  if (f.classList.contains('opt') || f.classList.contains('mw') || f.classList.contains('mp')) return 'Choose';
  if (f.classList.contains('sayBig')) return 'Hear it';
  if (f.classList.contains('card') || f.classList.contains('chip')) return 'Hear';
  const t = f.textContent.replace(/[^\p{L}\p{N}'’ ]/gu, '').replace(/\s+/g, ' ').trim();
  return t.length <= LABEL_MAX ? t : t.split(' ')[0].slice(0, LABEL_MAX);
}
function closeCard(){ modal.hidden = true; sheet.innerHTML = ''; more.hidden = true; }
const on = (sel, fn) => { const el = sheet.querySelector(sel); if (el) el.onclick = fn; };
// A card with more than it shows (the Tasks page or How to play on a short screen, the Story Scroll) has ▼ More by
// its buttons while there's more below (decided 22 October 2026: cut off at the bottom, a card gave no sign of it).
// Tapping it, or the D-pad's down (or the down arrow), scrolls down, and up scrolls back, on any card whose D-pad
// doesn't move between buttons (on one that does, the button you choose comes into sight). Checked every frame.
const more = $('#more');
let cardsOpened = 0, moreAt = '';   // (moreAt: the card, and its size, that ▼ More was last placed for)
function moreCue(){
  const over = modal.hidden ? 0 : (sheet.scrollHeight || 0) - (sheet.clientHeight || 0), left = over - (sheet.scrollTop || 0);
  if (sheet.classList && sheet.classList.contains('scrolls') !== over > 4) sheet.classList.toggle('scrolls', over > 4);   // (its row of buttons a strip of paper only if it scrolls: css/game.css)
  if (left <= 4){ if (!more.hidden) more.hidden = true; return; }
  if (more.hidden) more.hidden = false;
  const bar = [...sheet.children].find(c => c.classList && c.classList.contains('actions'));
  const key = [cardsOpened, sheet.scrollHeight, sheet.clientHeight, bar ? bar.offsetHeight + '/' + bar.textContent.length : 0].join();
  if (key === moreAt) return;
  moreAt = key;
  // Where it goes: in the row of buttons at the card's bottom, in the first gap with room for it (left of the buttons,
  // or between them), so it covers nothing; else just over the row, at its left (or over the card's bottom edge, on a
  // card whose buttons don't stay there). What's in the row takes the room of its words (an empty message, none), and
  // a button its own, even while hidden (a question's Next, which comes when you answer).
  const m = modal.getBoundingClientRect(), w = more.offsetWidth || 0, h = more.offsetHeight || 0;
  const sticky = bar && (!window.getComputedStyle || getComputedStyle(bar).position === 'sticky');
  let x = null, y;
  if (sticky){
    const r = bar.getBoundingClientRect(), taken = [...bar.children].filter(c => c.getBoundingClientRect).map(c => {
      if (c.matches('button, .btn') || !document.createRange) return c.getBoundingClientRect();
      const words = document.createRange(); words.selectNodeContents(c); return words.getBoundingClientRect();
    }).filter(k => k.width).sort((a, b) => a.left - b.left);
    let from = r.left + 8, first = true;
    for (const k of [...taken, {left: r.right - 8, right: r.right}]){
      if (k.left - from >= w + 12){ x = (first ? from + 6 : (from + k.left - w) / 2) - m.left; break; }
      from = Math.max(from, k.right); first = false;
    }
    if (x !== null) y = (taken.length ? (Math.min(...taken.map(k => k.top)) + Math.max(...taken.map(k => k.bottom))) / 2 : r.top + r.height / 2) - m.top - h / 2;
    else { x = r.left + 14 - m.left; y = r.top - m.top - h - 2; }
  } else y = sheet.getBoundingClientRect().bottom - m.top - h - 10;
  more.classList.toggle('inrow', x !== null);
  more.style.left = x === null ? '' : Math.round(x) + 'px';
  more.style.top = Math.round(y) + 'px';
}
function scrollSheet(d){   // the card, by most of what it shows
  const top = sheet.scrollTop || 0, max = Math.max(0, (sheet.scrollHeight || 0) - (sheet.clientHeight || 0));
  const to = clamp(top + (d === 'down' ? 1 : -1) * Math.round((sheet.clientHeight || 0) * .6), 0, max);
  if (Math.abs(to - top) < 1) return;
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (sheet.scrollTo) sheet.scrollTo({top: to, behavior: still ? 'auto' : 'smooth'}); else sheet.scrollTop = to;
  SFX.turn();
}
more.onclick = () => scrollSheet('down');

/* ================= TYPED LINES ================= */
// A line in the speech box comes up a word at a time, each word with its pinyin as the voice says it, like karaoke, so you
// link the sound to the characters (decided 9 November 2026, the four ideas plan; Settings' Typed lines, on unless you
// switch it off: S.typed). Each line is one recording: the speech in it (its span, js/sound.js) is shared out between the
// words by their syllables (a character each), with a pause at each comma or full stop (TYPE_PAUSE), so each word shows
// as it starts to be said; the first shows at once. With no voice to keep time with (none started after TYPE_WAIT, or the
// device's own voice, whose length isn't known), a steady pace (TYPE_SYLLABLE a syllable, slower at a slower voice speed).
// Each word keeps its room while it waits (css .unsaid), so nothing moves; the English and ▼ wait (css .typing) till the
// voice has said it all. A (or B) while it types shows it all at once, the voice carrying on, and A again moves on
// (finishTyping, from pressA and pressB in js/input.js), so a quick A never skips a line unread; 🔊 and English show it
// all too. Only the speech box's Chinese lines: messages, cards, questions and scenes come up whole, as ever.
const TYPE_SYLLABLE = 250, TYPE_WAIT = 700;   // (ms)
const TYPE_PAUSE = {'，':.6, '、':.6, '：':.6, '；':.6, '。':1, '！':1, '？':1, '…':1, '……':1};   // (in syllables)
const typedLines = () => S.typed !== false;
let typing = null;   // the line typing on now: {finish, stop, voiced}
function finishTyping(){ if (!typing) return false; typing.finish(); shown(); return true; }   // (shown: an A pressed again straight away doesn't skip it unread)
const stopTyping = () => { if (typing) typing.stop(); };
// Types the line in the speech box (root) on; done runs once it's all there. Gives the typing, whose voiced(secs) times
// the rest of it to the voice, just started, its speech secs long (or null, not known); or null for a line of one word.
function typeLine(root, done = () => {}){
  const bits = [...root.querySelectorAll('.talkline .line .tok, .talkline .line .punct')];
  if (bits.filter(b => !b.classList.contains('punct')).length < 2) return null;
  const isMark = b => b.classList.contains('punct'), pause = b => TYPE_PAUSE[b.textContent.trim()] ?? .5;
  const syllables = b => Math.max(1, [...(b.dataset.t || '')].filter(c => /\p{Script=Han}/u.test(c)).length);
  let acc = 0, last = 0;
  const at = bits.map(b => { if (isMark(b)){ acc += pause(b); return last; } last = acc; acc += syllables(b); return last; });   // (a mark shows with the word before it)
  let total = acc;
  for (let i = bits.length - 1; i >= 0 && isMark(bits[i]); i--) total -= pause(bits[i]);   // (the voice stops at the last word: no pause after it)
  let shownTo = 0, timers = [], over = false;
  const show = n => { for (; shownTo < Math.min(n, bits.length); shownTo++) bits[shownTo].classList.remove('unsaid'); };
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const end = () => { if (over) return; over = true; clear(); show(bits.length); if (typing === me){ typing = null; root.classList.remove('typing'); } done(); };   // (never the box's next line's: only while it's this one)
  const plan = (from, unit) => {   // the words not shown yet, timed from from (performance.now()), unit ms a syllable
    if (over) return;
    clear();
    const now = performance.now();
    for (let i = shownTo; i < bits.length; i++){ const n = i + 1; timers.push(setTimeout(() => show(n), Math.max(0, from + at[i] * unit - now))); }
    timers.push(setTimeout(end, Math.max(0, from + total * unit - now)));   // all said: the English and ▼
  };
  const steady = () => TYPE_SYLLABLE / voiceSpeed();
  const me = {
    finish: end,
    stop: () => { over = true; clear(); if (typing === me) typing = null; },   // (the box moving on: nothing more to do)
    voiced: secs => plan(performance.now(), secs ? secs * 1000 / Math.max(.5, total) : steady())
  };
  bits.forEach(b => b.classList.add('unsaid'));
  root.classList.add('typing');
  show(1); while (shownTo < bits.length && isMark(bits[shownTo])) show(shownTo + 1);   // (the first word at once, and a mark after it)
  plan(performance.now() + TYPE_WAIT, steady());   // (till the voice starts: if it doesn't, a steady pace)
  return typing = me;
}

/* ================= SPEECH BOX (what characters say, over the bottom of the map) ================= */
const talkBox = $('#talk');
let talkNext = null;          // moves on to what comes after the line, while the speech box is showing one
let talkMove = null;          // moves between reply choices with the D-pad, while the box shows them
let lastLine = null;          // the line someone else said last ({id, line}), until the story moves on: what a reply answers
const TAP_TIP_LINES = 5;      // "Tap any word": a tip on your very first line (TIPS.tap), only for a new player
// A line someone says (opts: teach, the word being taught, in bold green; hint, what to do, such as where to go next; ok,
// what A does, such as Give it; last, the conversation's last line: its button says Done, not ▼ Next, so you can tell it's
// ending; clue, a word its English leaves in Chinese, {word} in it, and shows every time, such as hide and seek's). The hint is a message of its own, after the line (decided 24 October 2026: under the line, it crowded it), and
// takes the line's ok and Done with it.
async function showDialog(who, line, opts = {}){
  const {hint, ...said} = opts;
  if (!hint) return sayLine(who, line, said);
  await sayLine(who, line, {teach:said.teach});
  await showNarration(hint, said.last, {ok:said.ok, note:true});
}
function sayLine(who, line, opts){
  return new Promise(res => {
    const enNow = heardLine(line.t);   // (its English the first three times, and after a day away: heardLine, js/state.js)
    const again = !talkBox.hidden;   // again: the box is still up from the last line
    const enShows = (enNow && !opts.noEn) || !!opts.clue;   // (a clue: its English every time, the place's word in Chinese, js/hide.js; noEn: never shown at first, such as something to fetch by its word)
    const id = (who.match(/data-id="([^"]*)"/) || [])[1];   // who's speaking (from speaker()), for their own voice, and so the box doesn't cover them
    const plate = id ? who.replace(/<img class="portrait"[^>]*>/, `<span class="face">${bustHTML(id)}</span>`) : who;   // (their name plate: their face in a circle, css .talkhead .face)
    talkBox.innerHTML = pixelIcons(`<div class="talkhead">${plate}<span class="spacer"></span><button class="tbtn" data-a="say" aria-label="Hear it again">🔊</button>${enShows ? '' : '<button class="tbtn" data-a="en">English</button>'}</div>
      <div class="talkline">${lineHTML(line.t, opts.teach)}<div class="gloss"></div></div><div class="sentence-en${opts.clue ? ' clue' : ''}" ${enShows ? '' : 'hidden'}>${opts.clue ? cluedEn(line.en, opts.clue) : esc(line.en)}</div>
      ${opts.turn ? `<p class="turnhint"><img class="turnme" alt="" src="${youFacing()}">${esc(opts.turn)}</p>` : ''}<button class="btn primary next" data-a="ok" data-label="${esc(opts.ok || (opts.last ? 'Done' : 'Next'))}">${opts.ok ? esc(opts.ok) + ' ▼' : opts.last ? 'Done' : '▼'}</button>`);
    bindTurtles(talkBox);
    talkBox.classList.toggle('again', again);
    talkWho = id;
    talkBox.hidden = false; talkBox.scrollTop = 0; placeTalk(); shown();   // at the top of the screen, if at the bottom it would cover you
    $('#saybox').hidden = true;   // the box covers the message spot
    held = null; queued = null; document.querySelectorAll('.held').forEach(b => b.classList.remove('held'));
    bindTokens(talkBox);
    const text = line.t.join(''), q = sel => talkBox.querySelector(sel);
    lastLine = id && id !== 'player' ? {id, line} : null;
    stopTyping();
    const typed = typedLines() ? typeLine(talkBox) : null;   // (a word at a time, as the voice says it: above)
    say(text, null, id, secs => { if (typed) typed.voiced(secs); });
    q('[data-a=say]').onclick = () => { finishTyping(); say(text, null, id); };
    const en = q('[data-a=en]');
    if (en) en.onclick = () => { finishTyping(); q('.sentence-en').hidden = false; en.remove(); };
    let turned = false;   // (asked to turn: A does nothing till you have, the hint giving a little shake, so pressing A through the conversation never answers it for you; decided 16 December 2026, after playing it)
    const next = () => {
      if (opts.turn && !turned){ const h = q('.turnhint'); if (h){ h.classList.remove('nudge'); void h.offsetWidth; h.classList.add('nudge'); } SFX.bump(); return; }
      if (tipStep()) return; stopTyping(); talkNext = null; talkMove = null; SFX.blip(); closeTalk(); res();
    };   // (A, B or ▼ with a tip showing that has a next tip: that tip first)
    q('[data-a=ok]').onclick = next;
    talkNext = next;
    // turn: what to do, as you turn to face the way they say with the D-pad (its arrows: you turn on the spot, as with
    // a tap), and press A once you're facing it, such as the master's classes on 北边 and 南边 (the face step, js/year.js)
    // a little picture of you in the box turns with you, as the box may be over you on the map
    if (opts.turn) talkMove = d => { if (!DV[d] || pl.dir === d) return; turned = true; pl.dir = d; S.pos.dir = d; pl.turnT = performance.now(); SFX.turn(); const me = q('.turnme'); if (me) me.src = youFacing(); };
  });
}
// You, facing the way you face now, as a picture for the speech box (the face step's question: js/year.js).
const youFacing = () => monkeySprite('player', pl.dir, false).toDataURL();
// A line of the story in the speech box during a conversation, in English, said by no one: such as what
// the old monkey does for baby monkeys. A moves on, so the next line can't cover it. The conversation's last (last): Done;
// ok, what A does, such as Play. Beside it, so the box stays short. Or (note) what to do, after someone's line: its first
// sentence in bold, the rest under it, and an icon it starts with, such as ✨, big beside it; the line before it is still
// what a reply answers.
function noteHTML(text){
  const icon = (text.match(new RegExp(`^(?:${ICON_RE.source})\\s*`, 'u')) || [''])[0], rest = text.slice(icon.length);   // (ICON_RE: js/art.js)
  const [, head, more] = rest.match(/^(.+?[\p{L}\p{N})][.!?])\s+(.+)$/su) || [, rest, ''];   // (a sentence ends after a word, not "a !")
  return `<div class="talknote">${icon ? `<span class="noteicon">${pixelIcons(icon.trim())}</span>` : ''}<p><b>${pixelIcons(hlText(head))}</b>${more ? ` <span>${pixelIcons(hlText(more))}</span>` : ''}</p></div>`;   // (its names standing out: hlText, js/helpers.js)
}
function showNarration(text, last, {ok, note} = {}){
  if (!note) lastLine = null;   // (the story has moved on)
  return new Promise(res => {
    talkBox.innerHTML = `${note ? noteHTML(text) : `<p class="narration">${pixelIcons(hlText(text))}</p>`}
      <button class="btn primary next" data-a="ok" data-label="${esc(ok || (last ? 'Done' : 'Next'))}">${ok ? esc(ok) + ' ▼' : last ? 'Done' : '▼'}</button>`;
    talkBox.classList.toggle('again', !talkBox.hidden);
    talkBox.hidden = false; talkBox.scrollTop = 0; placeTalk(); shown();
    $('#saybox').hidden = true;
    held = null; queued = null;
    const next = () => { talkNext = null; talkMove = null; SFX.blip(); closeTalk(); res(); };
    talkBox.querySelector('[data-a=ok]').onclick = next;
    talkNext = next;
  });
}
// Your reply: the phrases you could say, each with pinyin, and English unless it's switched off in Settings, under what
// you're answering: the face of who you're answering (id), and the line they've just said (line) or a picture of what
// they've given you (pic), with what's happening in plain English and what to do (ask). Tapping one chooses it; on a
// keyboard or the D-pad, move between them and press A. One that doesn't fit (best is the one that does) shows why, and
// the one that fits, until you press A (decided 22 October 2026: it was said anyway, as if it fitted). Gives the phrase
// you chose. The box stays up for your line, which comes next. With only one phrase to say (your very first reply), it
// isn't a choice: you're asked to say it.
function chooseReply(choices, {id, line, pic, ask, best} = {}){
  return new Promise(res => {
    let sel = 0;
    talkBox.innerHTML = `<div class="replyto">${id ? portrait(id) : ''}${line ? lineHTML(line.t) : ''}${pic ? `<span class="gift">${picHTML(pic)}</span>` : ''}</div>
      <p class="ask">${esc(ask || '')}</p>
      <div class="replies">${choices.map((p, i) => `<button class="reply" data-i="${i}"><span class="rzh">${p}</span><span class="rpy">${WORDS[p].py}</span>${S.replyEn ? `<span class="ren">${esc(WORDS[p].en)}</span>` : ''}</button>`).join('')}</div>
      <div class="whyfoot"></div>`;
    talkBox.classList.toggle('again', !talkBox.hidden);
    talkBox.hidden = false; talkBox.scrollTop = 0; placeTalk(); shown();
    $('#saybox').hidden = true;
    held = null; queued = null;
    bindTokens(talkBox);   // (the words they said can be tapped for their meaning, as always)
    const btns = [...talkBox.querySelectorAll('.reply')];
    const mark = () => btns.forEach((b, i) => b.classList.toggle('sel', i === sel));
    const pick = i => {
      talkNext = null; talkMove = null; SFX.blip();
      if (!best || choices[i] === best){ res(choices[i]); return; }
      btns.forEach((b, j) => { b.disabled = true; b.classList.remove('sel'); b.classList.toggle('no', j === i); b.classList.toggle('yes', choices[j] === best); });
      const not = choices[i];
      talkBox.querySelector('.ask').hidden = true;   // (what to do: done; why takes its place, so the box is no taller)
      talkBox.querySelector('.whyfoot').innerHTML = `<p class="why">${esc(`${wz(not)} is for ${WORDS[not].use}. ${cap(WORDS[best].use)}, you say ${wz(best)}.`)}</p>
        <button class="btn primary next" data-a="ok" data-label="Next">▼</button>`;   // (beside why, to keep the box short)
      const next = () => { talkNext = null; SFX.blip(); res(not); };
      talkBox.querySelector('[data-a=ok]').onclick = next;
      talkNext = next; placeTalk(); shown();
    };
    btns.forEach((b, i) => b.onclick = () => pick(i));
    mark();
    talkNext = () => pick(sel);
    talkMove = d => { sel = (sel + (d === 'left' || d === 'up' ? -1 : 1) + choices.length) % choices.length; mark(); SFX.turn(); };
  });
}
// The box stays up for a moment, so lines one after another change in place instead of closing and opening again.
function closeTalk(){ setTimeout(() => { if (!talkNext){ talkBox.hidden = true; talkBox.innerHTML = ''; talkWho = null; } }, 0); }   // (and nobody's speaking: no gold arrow on the map)
talkBox.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('button')) e.preventDefault(); });   // tapping its buttons doesn't take the keyboard's focus
// How a word is made (MADE, in content/words.js): its parts, each with its pinyin over it and its English (green if it's a
// word you know), and what they add up to; or the clue inside a character; or the picture it was drawn from. Then where
// you've met a part before, in another word you know (just one, so the card stays small). (Decided 23 October 2026:
// Chinese is logical.) Or a character it shares with a word you know (same), such as the 果 of 苹果 and 水果. A name can
// have its own, such as your home's on the sign (nameCard).
const madeParts = m => !m ? [] : m.parts || (m.clue ? [m.clue] : m.same ? [[...m.same, m.as]] : []);
const hasMade = w => !!MADE[w] && (!MADE[w].as || lvl(MADE[w].as) >= 1);   // (one it shares with another word: once you know that word)
const PART_IN = {};   // each part, such as 果, to the words made with it (水果, 苹果), and others a part names (学: 学校)
for (const [w, m] of Object.entries(MADE)) for (const [zh, , , also] of madeParts(m))
  for (const o of [w, ...[].concat(also || [])]) if (!(PART_IN[zh] = PART_IN[zh] || []).includes(o)) PART_IN[zh].push(o);
const knownWord = (zh, w) => zh !== w && !!WORDS[zh] && lvl(zh) >= 1;   // a part that's a word you know (not the word itself)
function madeLinks(m, w){   // [a part of w (or w itself, one character), a word you know with it too], or none
  for (const zh of m.parts ? m.parts.map(p => p[0]) : [...([...w].length === 1 ? [w] : []), ...madeParts(m).map(p => p[0])]){
    if (knownWord(zh, w)) continue;   // (green in the box already)
    const other = (PART_IN[zh] || []).find(o => knownWord(o, w));
    if (other) return [[zh, other]];
  }
  return [];
}
// How a word is made, on a card of its own (decided 24 October 2026: under the word, its English and a note, the box crowded
// the card): the second step of a new word's card (How it's made ▸), and seen again, from the English button. A word made of
// parts shows each in turn, with its picture if it's a word with one, its pinyin and English (green if it's a word you know),
// then = the word itself, with its picture and its English, what it means (decided 25 October 2026 by the game's owner:
// 山 mountain + 羊 sheep = 山羊 goat, not a mountain sheep, which isn't what it means). A clue shows the character big,
// with the clue beside it and why; a picture shows what the character was drawn from, beside it. Under it, where you've
// met a part before, or that you know every part already. A character it shares with a word you know (same): the two
// words side by side, it lit in each, and why (decided 24 October 2026: 苹 + 果 said 苹 meant nothing on its own).
const partPic = zh => PICTURES[zh] && WORDS[zh] ? picHTML(zh) : '';
function madeStage(w){
  const m = MADE[w], d = WORDS[w];
  const col = (zh, py, en, cls = '', pic = '') => `<div class="mcol ${cls}"><div class="mcpic" aria-hidden="true">${pic}</div><span class="mcpy">${esc(py)}</span> <span class="mchz">${zh}</span> <span class="mcen">${esc(en)}</span></div>`;
  const op = c => `<div class="mcol mop" aria-hidden="true"><div class="mcpic"></div><span class="mcpy"></span><span class="mchz">${c}</span></div>`;   // + and =, in line with the characters
  if (m.same){   // the two words side by side, the character they share lit in each, the word you know green
    const [zh, py, en] = m.same;
    const word = (x, cls) => `<div class="mcol mword ${cls}"><div class="mcpic" aria-hidden="true">${PICTURES[x] ? picHTML(x) : ''}</div><span class="mcpy">${esc(WORDS[x].py)}</span> `
      + `<span class="mchz">${[...x].map(c => c === zh ? `<span class="msame">${c}</span>` : c).join('')}</span> <span class="mcen">${esc(WORDS[x].en.split(',')[0])}</span></div>`;
    return `<div class="madestage same">${word(w, '')}${word(m.as, 'known')}</div>`
      + `<p class="mwhy">Both have <span class="msame">${zh}</span> ${esc(py)} (${esc(en)}): ${esc(m.why)}.</p>`;
  }
  const links = madeLinks(m, w).map(([zh, o]) => `<p class="mnote">${zh} is also in <ruby class="known">${o}<rt>${WORDS[o].py}</rt></ruby> (${esc(WORDS[o].en.split(',')[0])}), a word you know.</p>`).join('');
  if (m.parts){
    // A part you've met inside another word you know shows that word, with its picture, until the part lifts out of it
    // (madeAnim): "as in 水果 (fruit)" says where it's from.
    const [link] = madeLinks(m, w);
    const parts = m.parts.map(([zh, py, en], i) => {
      const known = knownWord(zh, w), from = !known && link && link[0] === zh ? link[1] : null;
      if (!from) return col(zh, py, en, `mpart${known ? ' known' : ''}`, partPic(zh)).replace('<div class="mcol', `<div data-i="${i}" class="mcol`);
      const at = from.indexOf(zh), fade = t => t ? `<span class="mfade">${t}</span>` : '';
      return `<div data-i="${i}" class="mcol mpart from"><div class="mcpic" aria-hidden="true">${PICTURES[from] ? picHTML(from) : ''}</div>`
        + `<span class="mcpy"><span class="mpyword">${esc(WORDS[from].py)}</span><span class="mpypart">${esc(py)}</span></span> `
        + `<span class="mchz">${fade(from.slice(0, at))}<span class="mpartch">${zh}</span>${fade(from.slice(at + zh.length))}</span> `
        + `<span class="mcen">${esc(en)}</span> <span class="mfrom">as in ${esc(wz(from))}</span></div>`;
    });
    const word = `<div class="mcol mword"><div class="mcpic" aria-hidden="true">${PICTURES[w] ? picHTML(w) : ''}</div><span class="mcpy">${esc(d.py)}</span> `
      + `<span class="mchz">${m.parts.map(([zh], i) => `<span class="mch" data-i="${i}">${zh}</span>`).join('')}</span> <span class="mcen">${esc(d.en.split(',')[0])}</span></div>`;
    const all = m.parts.every(([zh]) => knownWord(zh, w)), pics = !!PICTURES[w] || m.parts.some(([zh]) => partPic(zh)) || !!(link && PICTURES[link[1]]);
    return `<div class="madestage parts${pics ? '' : ' nopic'}">${parts.join(op('+'))}${op('=')}${word}</div>`
      + (all ? `<p class="mnote known">You know ${m.parts.length === 2 ? 'both' : 'all ' + m.parts.length} parts already!</p>` : '');
  }
  if (m.clue){
    const [zh, py, en] = m.clue;
    return `<div class="madestage clue nopic">${col(w, d.py, d.en.split(',')[0], 'mword big')}${op('◂')}${col(zh, py, en, 'mpart')}</div>`
      + `<p class="mwhy">${zh} ${esc(m.why)}</p>${links}`;
  }
  return `<div class="madestage drawn"><div class="mcol mdrawn"><div class="mcpic" aria-hidden="true">${PICTURES[w] ? picHTML(w) : ''}</div></div><div class="mcol mop" aria-hidden="true"><span class="mchz">▸</span></div>${col(w, d.py, d.en.split(',')[0], 'mword big')}</div>`
    + `<p class="mwhy">${esc(m.why)}</p>${links}`;
}
// Watching a word made of parts come together (decided 24 October 2026): the parts come in one by one, with + between
// them; a part you know from another word lifts out of it; then each flies into the word, whose picture and meaning come
// last. Playing: the stage has anim, and each thing shows as it gets in. Stopping shows it all at once.
function madeAnim(stage){
  const parts = [...stage.querySelectorAll('.mpart')], ops = [...stage.querySelectorAll('.mop')], word = stage.querySelector('.mword');
  let timers = [], playing = false;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const stop = () => { timers.forEach(clearTimeout); timers = []; stage.querySelectorAll('.mfly').forEach(f => f.remove()); };
  const fly = (p, i) => {   // a copy of the part's character, from its column into the word
    const src = p.querySelector('.mpartch') || p.querySelector('.mchz'), dst = word.querySelector(`.mch[data-i="${i}"]`);
    const land = () => dst.classList.add('in');
    const sr = src.getBoundingClientRect(), dr = dst.getBoundingClientRect(), base = stage.getBoundingClientRect();
    if (!sr.width || !document.body.animate) return land();
    const f = document.createElement('span'), size = parseFloat(getComputedStyle(src).fontSize);
    f.className = 'mfly'; f.textContent = src.textContent; f.style.fontSize = size + 'px';
    f.style.left = (sr.left - base.left) + 'px'; f.style.top = (sr.top - base.top) + 'px';
    stage.append(f);
    const k = parseFloat(getComputedStyle(dst).fontSize) / size, dx = dr.left - sr.left, dy = dr.top - sr.top;
    f.animate([{transform:'none'}, {transform:`translate(${dx * .5}px, ${dy * .5 - 22}px) scale(${(1 + k) / 2})`}, {transform:`translate(${dx}px, ${dy}px) scale(${k})`}],
      {duration:650, easing:'ease-in-out', fill:'forwards'}).onfinish = () => { f.remove(); land(); };
  };
  return {
    playing: () => playing,
    play(){
      stop(); playing = true;
      stage.classList.add('anim');
      ['.in', '.lifted'].forEach(c => stage.querySelectorAll(c).forEach(x => x.classList.remove('in', 'lifted')));
      let t = 150;
      parts.forEach((p, i) => {
        at(t, () => { p.classList.add('in'); if (i) ops[i - 1].classList.add('in'); }); t += 350;
        if (p.classList.contains('from')){ at(t + 300, () => p.classList.add('lifted')); t += 900; }   // out of the word you know
      });
      at(t, () => ops[ops.length - 1].classList.add('in')); t += 300;   // =
      parts.forEach((p, i) => { at(t, () => fly(p, i)); t += 300; });
      at(t += 400, () => word.classList.add('in'));
      at(t + 500, () => this.finish());
    },
    finish(){ stop(); playing = false; stage.classList.remove('anim'); stage.querySelectorAll('.from').forEach(p => p.classList.add('lifted')); }
  };
}
// The card: Back (B) goes back to the word's card; done is A's (Got it, for a new word; OK, seen again), or none, when
// Back is A's too (from a word's page). A word made of parts comes together as you watch (Watch again plays it again);
// A while it's moving shows the end at once, and a moment later it's Got it.
function madeCard(w, back, done, doneLabel){
  const m = MADE[w], parts = !!m.parts;
  openCard(`<p class="label">${m.same ? `<span class="mhzlabel">${w}</span> and <span class="mhzlabel">${m.as}</span>` : `How <span class="mhzlabel">${w}</span> is made`}</p>${madeStage(w)}
    <div class="actions"><button class="btn${done ? '' : ' primary'}" data-a="back" data-b>◂ Back</button>${parts ? '<button class="btn" data-a="again">↻ Watch again</button>' : ''}${done ? `<button class="btn primary" data-a="ok">${doneLabel}</button>` : ''}</div>`);
  const anim = parts ? madeAnim(sheet.querySelector('.madestage')) : null;
  if (anim && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) anim.play();
  on('[data-a=back]', () => { if (anim) anim.finish(); back(); });
  on('[data-a=again]', () => anim.play());
  if (done) on('[data-a=ok]', () => { if (anim && anim.playing()){ anim.finish(); shown(); return; } done(); });
}
// Two words that sound alike (decided 30 October 2026: a word spelt the same in pinyin as one you know, such as 喝 hē after
// 河 hé, is confusing): the word you knew and this one side by side, each with its picture, characters, pinyin, a drawing of
// how its tone moves and its name, and its English; Hear both says one, then the other, the one being said lit up, and
// tapping a side says just it. It comes after the word's card, and How it's made if it has one (Sounds like ▸), the first
// time, and from the same place as How it's made after that. Back (B) goes back; done is A's, or none, when Back is A's too.
const TONE_MARKS = {'̄':1, '́':2, '̌':3, '̀':4};
const tonesOf = py => [...py.normalize('NFD')].filter(c => TONE_MARKS[c]).map(c => TONE_MARKS[c]);
const soundsLike = w => (WORDS[w] && Object.keys(WORDS).find(x => x !== w && lvl(x) > 0 && toneless(x) === toneless(w))) || null;   // (toneless, js/quiz.js: as listening questions keep them apart)
const TONES = [{n:'Neutral tone', how:'short and light', d:'M14 15 L26 15', hear:'is short and light'},
  {n:'1st tone', how:'high and flat', d:'M4 6 L36 6', hear:'stays high'}, {n:'2nd tone', how:'rising', d:'M4 22 L36 5', hear:'goes up'},
  {n:'3rd tone', how:'low, dipping', d:'M4 12 Q16 32 36 6', hear:'dips down'}, {n:'4th tone', how:'falling', d:'M4 4 L36 25', hear:'falls'}];
function soundsCard(w, back, done, doneLabel){
  const other = soundsLike(w), tones = x => { const t = tonesOf(WORDS[x].py); return t.length ? t : [0]; };
  const side = x => { const t = tones(x), one = t.length === 1 ? TONES[t[0]] : null;
    return `<button class="sa-side" data-w="${x}" aria-label="Hear ${x}"><div class="sa-top"><div class="pic" aria-hidden="true">${picHTML(x)}</div><div><div class="big">${x}</div><div class="py">${WORDS[x].py}</div><div class="en">${esc(WORDS[x].en)}</div></div></div>
      <div class="sa-tone">${t.map(n => `<svg class="contour" viewBox="0 0 40 30" aria-hidden="true"><path d="M2 2 H38 M2 15 H38 M2 28 H38" class="grid"/><path d="${TONES[n].d}" class="line"/></svg>`).join('')}
      <div class="tone">${one ? `${one.n}<br><span>${one.how}</span>` : t.map(n => TONES[n].n).join(' + ')}</div></div></button>`; };
  const same = tones(w).join() === tones(other).join(), one = tones(w).length === 1;
  const note = same ? 'Exactly the same sound: their characters, and what’s being said, tell them apart.'
    : one ? `Listen to the tone: ${WORDS[other].py} ${TONES[tones(other)[0]].hear}, ${WORDS[w].py} ${TONES[tones(w)[0]].hear}.` : 'Listen to the tones.';
  openCard(`<p class="label">${same ? 'Sounds the same' : 'Same sound, different tone'}</p><div class="sa">${side(other)}${side(w)}</div><p class="small sa-note">${note}</p>
    <div class="actions"><button class="btn${done ? '' : ' primary'}" data-a="back" data-b>◂ Back</button><button class="btn" data-a="both">🔊 Hear both</button>${done ? `<button class="btn primary" data-a="ok">${doneLabel}</button>` : ''}</div>`);
  const card = sheet.querySelector('.sa'), lit = x => card.querySelectorAll('.sa-side').forEach(b => b.classList.toggle('playing', b.dataset.w === x));
  const open = () => sheet.querySelector('.sa') === card;   // (still showing: not closed or moved on)
  const hear = (x, then) => { if (!open()) return; lit(x); say(x, () => { if (!open()) return; lit(null); if (then) setTimeout(then, 250); }); };
  card.querySelectorAll('.sa-side').forEach(b => b.onclick = () => hear(b.dataset.w));
  on('[data-a=both]', () => hear(other, () => hear(w)));
  on('[data-a=back]', back);
  if (done) on('[data-a=ok]', done);
}
// Two words easily mixed up, side by side (SIDE_BY_SIDE, content/words.js; decided 9 November 2026: 二 is for counting, 两
// for two of something): each with its picture, characters, pinyin and English (tap it to hear it), what it's for, and an
// example or two (tap one to hear it), under a line to remember, at the top so it's seen even on the smallest phones;
// Hear both says one, then the other, the one being said lit up. It comes after the newer word's card, the first time (its title ▸, after How it's made and Sounds like), and
// from either word's page in the Word Scroll, from its English, once you know both. Back (B) goes back; done is A's, or
// none, when Back is A's too.
const sideBySide = w => SIDE_BY_SIDE.find(p => p.words.includes(w) && p.words.every(x => WORDS[x] && (x === w || lvl(x) > 0))) || null;
function sideCard(w, back, done, doneLabel){
  const p = sideBySide(w);
  const ex = e => { const t = e.zh.split(' ');
    return `<button class="sbs-ex" data-zh="${t.join('')}" aria-label="Hear ${t.join('')}"><span class="sbs-zh">${t.map(x => PUNCT.has(x) ? x : `<ruby>${x}<rt${S.pinyin ? '' : ' class="hid"'}>${info(x)[0]}</rt></ruby>`).join('')}</span><span class="sbs-en">${esc(e.en)}</span></button>`; };
  const side = x => `<div class="sa-side sbs" data-w="${x}"><button class="sa-top sbs-word" data-w="${x}" aria-label="Hear ${x}"><div class="pic" aria-hidden="true">${picHTML(x)}</div><div><div class="big">${x}</div><div class="py">${WORDS[x].py}</div><div class="en">${esc(WORDS[x].en)}</div></div></button>
    <p class="sbs-for">${esc(p.use[x].for)}</p>${p.use[x].ex.map(ex).join('')}</div>`;
  openCard(`<p class="label">${esc(p.title)}</p><p class="sbs-remember">${esc(p.remember)}</p><div class="sa">${p.words.map(side).join('')}</div>
    <div class="actions"><button class="btn${done ? '' : ' primary'}" data-a="back" data-b>◂ Back</button><button class="btn" data-a="both">🔊 Hear both</button>${done ? `<button class="btn primary" data-a="ok">${doneLabel}</button>` : ''}</div>`);
  const card = sheet.querySelector('.sa'), open = () => sheet.querySelector('.sa') === card;   // (still showing: not closed or moved on)
  const lit = x => card.querySelectorAll('.sa-side').forEach(b => b.classList.toggle('playing', b.dataset.w === x));
  const hear = (x, then) => { if (!open()) return; lit(x); say(x, () => { if (!open()) return; lit(null); if (then) setTimeout(then, 250); }); };
  card.querySelectorAll('.sbs-word').forEach(b => b.onclick = () => hear(b.dataset.w));
  card.querySelectorAll('.sbs-ex').forEach(b => b.onclick = () => say(b.dataset.zh));
  on('[data-a=both]', () => hear(p.words[0], () => hear(p.words[1])));
  on('[data-a=back]', back);
  if (done) on('[data-a=ok]', done);
}
// What a word's card goes on to, in order, each {label, card(w, back, done, doneLabel)}: how it's made, the word that
// sounds like it, and the word it's shown side by side with (the first time, one after another; from its English after).
function moreCards(w){
  const pair = sideBySide(w);
  return [hasMade(w) && {label:'How it’s made', card:madeCard}, soundsLike(w) && {label:'Sounds like', card:soundsCard}, pair && {label:pair.title, card:sideCard}].filter(Boolean);
}
// A name you can read now, such as your home's on the sign (says: its Chinese and English; m: how it's made, with its
// title, parts and what they add up to). A name isn't a word to learn, so nothing is caught. Its characters are tiles to
// find out about (decided 24 October 2026: the box was crowded): each with a ? until you tap it, or press A (Next part,
// left to right), when the box under it shows its picture and English: a part that's no word, such as 果, has the picture
// of a word you know with it (fruit, as in 水果). The next to find pulses, its box saying Tap 花 ▲. Once you've found them
// all, what they add up to, and A is OK.
function nameCard(says, m){
  return new Promise(res => {
    const zh = says.zh, seen = new Set();
    const parts = m.parts.map(([c, py, en]) => {
      const from = PICTURES[c] && WORDS[c] ? null : (PART_IN[c] || []).find(o => knownWord(o, zh) && PICTURES[o]);
      return {c, py, en, from, pic:from ? picHTML(from) : partPic(c)};
    });
    SFX.word();
    openCard(`<div class="namehead"><p class="label">${esc(m.title)}</p><span class="namechip">${info(zh)[0]} · ${esc(says.en)}</span></div>
      <div class="namerow"><div class="pic" aria-hidden="true">${picHTML(zh)}</div><div class="ntiles">${parts.map((p, i) =>
        `<div class="ncol"><button class="ntile" data-i="${i}" aria-label="What does ${p.c} mean?"><span class="npy">${p.py}</span> <span class="nhz">${p.c}</span> <span class="nmark" aria-hidden="true"></span></button><div class="nbox"></div></div>`).join('')}</div></div>
      <p class="nsum"></p>
      <div class="actions"><button class="btn grow" data-a="say">🔊 Hear it</button><button class="btn primary" data-a="ok"></button></div>`);
    const tiles = [...sheet.querySelectorAll('.ntile')], boxes = [...sheet.querySelectorAll('.nbox')], ok = sheet.querySelector('[data-a=ok]');
    const show = () => {
      const next = parts.findIndex((p, i) => !seen.has(i));
      parts.forEach((p, i) => {
        const found = seen.has(i);
        tiles[i].classList.toggle('found', found); tiles[i].classList.toggle('next', i === next);
        tiles[i].querySelector('.nmark').textContent = found ? '✓' : '?';
        boxes[i].classList.toggle('found', found);
        boxes[i].innerHTML = found ? `<div class="npic" aria-hidden="true">${p.pic}</div><span class="nen">${esc(p.en)}${p.from ? `,</span> <span class="nfrom">as in ${p.from}</span>` : '</span>'}`
          : i === next ? `<span class="ntap">▲ Tap <span class="nhzs">${p.c}</span></span>` : '<span class="nq" aria-hidden="true">?</span>';
      });
      const all = next < 0, sum = sheet.querySelector('.nsum');
      sum.classList.toggle('all', all);
      sum.textContent = all ? `= ${m.why}` : 'Each character means something. Tap one, or press A.';
      ok.textContent = all ? 'OK' : 'Next part';
      return next;
    };
    const find = i => { if (seen.has(i)) return; seen.add(i); if (show() < 0) shown(); };   // (all found: A is OK, a moment later)
    show();
    say(zh);
    tiles.forEach((t, i) => t.onclick = () => find(i));
    on('[data-a=say]', () => say(zh));
    ok.onclick = () => { const next = parts.findIndex((p, i) => !seen.has(i)); if (next >= 0) return find(next); closeCard(); res(); };
  });
}
// A word's card. It says the word straight away when you discover it yourself; in a conversation
// (opts.quiet) it doesn't, so the conversation isn't broken up by the word again: 🔊 Hear it is there. How the word is made
// goes with its English (madeCard): the first time, its own card comes next (How it's made ▸, then Got it); seen again,
// the English button shows the English, then becomes How it's made.
function showNotice(w, opts = {}){
  return new Promise(res => {
    const d = WORDS[w], isNew = lvl(w) === 0;
    if (isNew) SFX.word(); else SFX.blip();
    const done = () => { closeCard(); if (isNew) setSeen(w); res(); };   // (no message or glow: it's new in your Word Scroll, which the menu's 词 tile says, js/scrolls.js; decided 9 November 2026)
    const extras = moreCards(w), label = isNew ? 'Got it' : 'OK', more = extras.length ? extras[0].label : '';   // (what the English button becomes, and a new word's card goes on to: how it's made, sounds like, side by side)
    let en = isNew;   // the English shows (seen again: once you've pressed English)
    const front = () => {   // the word's card: a new word with how it's made goes on to it (How it's made ▸), not Got it
      const howFirst = isNew && more, howBtn = `<button class="btn" data-a="made">${more}</button>`;
      openCard(`${isNew ? '<p class="label">⭐ New word to learn</p>' : `<p class="label">Word ${pips(w)}</p>`}

        <div class="word side"><div class="pic" aria-hidden="true">${picHTML(opts.pic || w)}</div><div class="big">${inGrid(w)}</div><div class="py">${d.py}</div>
        <div class="en" ${en ? '' : 'hidden'}>${esc(d.en)}</div>${opts.note ? `<p class="note">${esc(opts.note)}</p>` : ''}</div>
        <div class="actions"><button class="btn grow" data-a="say">🔊 Hear it</button>${howFirst ? `<button class="btn primary" data-a="made">${more} ▸</button>`
          : `${isNew ? '' : en ? (more ? howBtn : '') : '<button class="btn" data-a="en">English</button>'}<button class="btn primary" data-a="ok">${label}</button>`}</div>`);
      on('[data-a=say]', () => say(w));
      on('[data-a=en]', e => {   // the English, and then how it's made from the same place
        en = true; sheet.querySelector('.word .en').hidden = false;
        const b = e.currentTarget; if (more){ b.setAttribute('data-a', 'made'); b.textContent = more; b.onclick = next; } else b.remove();
        const p = sheet.querySelector('.primary'); if (p) p.focus({preventScroll:true});
      });
      on('[data-a=made]', next);
      on('[data-a=ok]', done);
    };
    const open = i => extras[i].card(w, i ? () => open(i - 1) : front, i + 1 < extras.length ? () => open(i + 1) : done, i + 1 < extras.length ? `${extras[i + 1].label} ▸` : label);
    const next = () => open(0);
    front();
    if (!opts.quiet) say(w);
  });
}
// What you've picked (f: a few words you know together, such as 红色 的 花, with their English, en), with its own picture,
// on a card like a word's (decided 22 October 2026: picking a red flower showed 花, flower): said straight away, as you
// found it yourself, with a note under it (such as how many you have). (Picking it has its own sound.) Or what you see
// (label), such as a red flower you look at, with a picture of another name (pic), such as 花's own for a pink one.
function showPicked(f, note, {label = 'You picked', pic = f.zh} = {}){
  return new Promise(res => {
    const t = toks(f.zh), text = t.join('');
    openCard(`<p class="label">${esc(label)}</p>
      <div class="word side"><div class="pic" aria-hidden="true">${picHTML(pic)}</div><div class="big">${inGrid(text)}</div><div class="py">${t.map(w => info(w)[0]).join(' ')}</div>
      <div class="en">${esc(f.en)}</div>${note ? `<p class="note">${esc(note)}</p>` : ''}</div>
      <div class="actions"><button class="btn grow" data-a="say">🔊 Hear it</button><button class="btn primary" data-a="ok">OK</button></div>`);
    say(text);
    on('[data-a=say]', () => say(text));
    on('[data-a=ok]', () => { closeCard(); res(); });
  });
}
// The feast's list (A at its big table: the area's feastList): what the troop has for the feast, each food with its picture
// and a sentence, 我们有桃子。, ticked, and what it still needs as a shadow, 我们没有蜂蜜。; a food joins the list once its
// part of the story begins (show), so it never gives away what's coming. Each sentence's English shows the first time
// you see it, then behind English; Hear it reads them to you, one after another.
function feastCard(){
  return new Promise(res => {
    const list = AREA.feastList;
    const rows = list.foods.filter(f => !f.show || matches(f.show)).map(f => {
      const have = !!f.have && matches(f.have), s = have ? f.yes : f.no, t = toks(s.zh);
      return {w:f.word, have, t, en:s.en, seen:!!S.lines[t.join('')]};
    });
    rows.forEach(r => { const k = r.t.join(''); S.lines[k] = S.lines[k] || 1; hear(r.t); }); save();
    openCard(`<p class="label">${esc(fill(list.label))}</p><div class="flist">${rows.map((r, i) => `<div class="frow${r.have ? ' have' : ''}" data-i="${i}">
        <div class="fpic${r.have ? '' : ' sil'}" aria-hidden="true">${picHTML(r.w)}</div>
        <div class="fline">${lineHTML(r.t)}<div class="sentence-en"${r.seen ? ' hidden' : ''}>${esc(r.en)}</div></div>
        <span class="fmark" aria-label="${r.have ? 'We have it' : 'Not yet'}">${r.have ? '✓' : ''}</span></div>`).join('')}</div>
      ${list.note ? `<p class="small fnote">${esc(fill(list.note))}</p>` : ''}<div class="gloss"></div>
      <div class="actions"><button class="btn grow" data-a="read">🔊 Hear it</button>${rows.some(r => r.seen) ? '<button class="btn" data-a="en">English</button>' : ''}<button class="btn primary" data-a="ok" data-b>OK</button></div>`);
    bindTokens(sheet);
    on('[data-a=en]', e => { sheet.querySelectorAll('.frow .sentence-en').forEach(x => x.hidden = false); e.currentTarget.remove(); });
    on('[data-a=read]', () => {   // (as the Story Scroll reads its story)
      let i = 0;
      const next = () => {
        sheet.querySelectorAll('.frow').forEach(x => x.classList.remove('reading'));
        if (i >= rows.length || modal.hidden) return;
        const el = sheet.querySelector(`.frow[data-i="${i}"]`); if (el){ el.classList.add('reading'); el.scrollIntoView({block:'nearest'}); }
        const text = rows[i].t.join(''); i++;
        say(text, () => setTimeout(next, 250));
      };
      next();
    });
    on('[data-a=ok]', () => { stopSpeech(); closeCard(); res(); });
  });
}
function confirmBox(who, html, yes, no){
  return new Promise(res => {
    openCard(`<div class="who" aria-hidden="true">${who}</div><p>${html}</p><div class="actions"><button class="btn" data-a="no" data-b>${no}</button><button class="btn primary" data-a="yes">${yes}</button></div>`);
    on('[data-a=no]', () => { closeCard(); res(false); });
    on('[data-a=yes]', () => { closeCard(); res(true); });
  });
}
