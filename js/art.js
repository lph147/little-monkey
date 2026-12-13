// Pixel art: sprites drawn from letter grids, character portraits, and painting the map's tiles.

/* ================= PIXEL ART ================= */
const cv = $('#screen'), sc = cv.getContext('2d');
const buf = document.createElement('canvas'); buf.width = VW*T; buf.height = VH*T;
const b = buf.getContext('2d'); b.imageSmoothingEnabled = false;
// How much of the map the screen shows, in squares across and down (VW and VH, js/data.js): 15 by 10 on the console, more
// full screen (fit() in js/main.js). VW*T and VH*T are always whole pixels. The screen's picture (buf) is made that size;
// anything else drawn the screen's size checks it as it draws (the night sky in the water, the mist). Whether it changed.
function setView(vw, vh){
  if (vw === VW && vh === VH) return false;
  VW = vw; VH = vh; buf.width = Math.round(VW*T); buf.height = Math.round(VH*T); b.imageSmoothingEnabled = false;
  return true;
}
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
// The grain of the cards' aged paper (css/game.css, the scroll): a tile of specks, darker and paler, and a few short
// fibres, two pixels a speck so it stays crisp, the same every time. Made once as the game starts and handed to the css
// as --grain (decided 11 November 2026).
function paperGrain(){
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++){
    const r = rnd(x, y, 5001);
    if (r < .07) R(g, x*2, y*2, 2, 2, `rgba(120,82,34,${(.06 + rnd(x, y, 5002) * .1).toFixed(3)})`);
    else if (r < .11) R(g, x*2, y*2, 2, 2, `rgba(255,248,220,${(.1 + rnd(x, y, 5003) * .14).toFixed(3)})`);
  }
  for (let i = 0; i < 14; i++){ const x = Math.floor(rnd(i, 1, 5004) * 60), y = Math.floor(rnd(i, 2, 5004) * 60), n = 2 + Math.floor(rnd(i, 3, 5004) * 4); R(g, x*2, y*2, rnd(i, 4, 5004) < .5 ? n*2 : 2, rnd(i, 4, 5004) < .5 ? 2 : n*2, 'rgba(110,74,30,.09)'); }
  return c.toDataURL();
}
try { const grain = paperGrain(); if (typeof grain === 'string' && grain.startsWith('data:')) document.documentElement.style.setProperty('--grain', `url(${grain})`); } catch (e) {}   // (without it, the paper is just smooth)
// Canvases kept in the phone's memory rather than on its graphics chip (willReadFrequently): those whose pixels are read
// back, such as the season pictures' (js/seasons.js), and whatever's drawn onto one of them, which would otherwise have to
// be fetched back from the graphics chip, a wait each time (decided 7 November 2026, after playing it: walking into a place
// at home in autumn, the game froze). memCanvas makes one; inMemory(g): is g's canvas one?
const IN_MEMORY = new WeakSet();
function memCanvas(w, h){ const c = document.createElement('canvas'); c.width = w; c.height = h; IN_MEMORY.add(c); return c; }
const memContext = c => c.getContext('2d', {willReadFrequently: true});
const inMemory = g => !!g && !!g.canvas && IN_MEMORY.has(g.canvas);
function sprite(rows, pal){
  const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) R(g, x, y, 1, 1, pal[ch]); }));
  return c;
}
const TREE_PAL = {o:'#1F4D2A',d:'#2F7A3E',l:'#3F9A4C',h:'#6CC066'};   // the trees' leaves, darkest to lightest (big objects, below)
const ROCK = ["................","................",".....ooooo......","...oolllmmoo....","..ollllmmmmdo...",".olllmmmmmmddo..",".ollmmmmmmmddo..","olmmmmmmmmmdddo.","ommmmmmmmmddddo.","ommmmmmmmdddddo.",".ommmmmmdddddo..","..ooddddddddo...","....oooooooo....","................","................","................"];
const ROCK_PAL = {o:'#4A463F',l:'#D6D2C5',m:'#A9A598',d:'#7C786D',k:'#3A352E',g:'#FFE27A'};
const CRACK = [[8,3],[8,4],[7,5],[8,6],[9,7],[8,8],[7,9],[8,10],[9,5],[10,4],[6,7],[5,8],[10,8],[11,9]];   // the stone cracking in the opening
const SIGN = ["................","................","................","..oooooooooooo..","..owwwwwwwwwwo..","..owWWWwwWWWwo..","..owwwwwwwwwwo..","..owWWwwWWWwwo..","..oooooooooooo..","......oWWo......","......oWWo......","......oWWo......","......oWWo......",".....oooooo.....","................","................"];
const POST = ["......oooo......",".....owwwwo.....",".....owWWwo.....","..ooooowwooooo..","..owwwwwwwwwwo..","..ooooowwooooo..",".....owWWwo.....",".....owwwwo.....","...ooowWWwooo...","...owwwwwwwwo...","...ooowwwwooo...",".....owWWwo.....",".....owwwwo.....",".....owWWwo.....","....oooooooo....","................"];   // a wooden practice post
const MONKEY = ["................",".....oooooo.....","....offffffo....","...offffffffo...",".ooofssssssfooo.","osssfssssssfssso","osssfssssssfssso",".ooofssmmssfooo.","...offssssffo...","...offffffffo...","..offfssssfffo..",".offffssssffffo.",".of.ffssssff.fo.","...offffffffo...","...offo..offo...","...ooo....ooo..."];
const BIRD = ["...ooo..","..obbbo.","yobebbbo",".obbwwbo","..obwwwo","...oooo.","....o.o."];
const PALS = {
  player:{o:'#4A2C17',f:'#D49A3A',s:'#F6D2A8',m:'#C98E6A',e:'#24160C',w:'#F4F1EA',b:'#C0392B'}
};
AREA.characters.forEach(c => { if (c.palette) PALS[c.id] = c.palette; });   // the other monkeys' colours come from the area
const spriteCache = {};
const BACK = ["................",".....oooooo.....","....offffffo....","...offffffffo...",".oooffffffffooo.","offoffffffffoffo","offoffffffffoffo",".oooffffffffooo.","...offffffffo...","...offffffffo...","..offffffffffo..",".offffffffffffo.",".of.ffffffff.fo.","...offffffffo...","...offo..offo...","...ooo....ooo..."];
const SIDE = ["................",".....ooooo......","....offfffo.....","...offfffffo....","..osfffssssso...","..osffssesssso..","..ooffssssssmo..","...offsssssoo...","....offfffo.....","...offfffffo....",".o.offsssffo....","ofooffsssfffo...","offfffssffffo...",".oo.offffffo....","....offo.ofo....","....ooo..oo....."];
const LEGS = {
  front:[["...offo..offo...","...ooo....ooo..."],["...ooo...offo...",".........ooo...."],["...offo...ooo...","...ooo.........."]],
  side:[["....offo.ofo....","....ooo..oo....."],["...ofo....ofo...","..oo.......oo..."],["...ofo....ofo...","..oo.......oo..."]]
};
const BEARDED = new Set(AREA.characters.filter(c => c.beard).map(c => c.id));   // characters drawn with a white beard
const wearing = item => S.wardrobe.wearing.includes(item);   // is your monkey wearing this?
// The headband your monkey has on (a 头带, in any colour: CLOTHES, js/data.js), as its colour on your monkey, or null: each
// colour a little brighter than its paint, to show against your fur.
const BAND = {'红色':'#C0392B', '黄色':'#F8E04A', '白色':'#F7F5EE', '黑色':'#26201C', '蓝色':'#3A6DD0', '绿色':'#2FA350', '棕色':'#6A3A1C', '橙色':'#F06A1A', '粉色':'#F59AC6'};
const headband = () => { const c = CLOTHES.find(c => c.word === '头带' && wearing(c.item)); return c ? BAND[c.colour] || BAND['红色'] : null; };
const bandPal = pal => { const b = headband(); return b ? {...pal, b} : pal; };
function redress(){ for (const k in spriteCache) delete spriteCache[k]; for (const k in portraitCache) delete portraitCache[k]; for (const k in bustCache) delete bustCache[k]; }   // draw your monkey again in what it wears
// What your monkey holds in its hand once it can fight (the area's battles: their weapon, once their when matches): a
// small stick (棍子), short, so that the staff (金箍棒, Area 3) can be longer without the stick ever having looked too big.
// Each: how many pixels long it is, and its colours (l the wood, k its dark edge and ends), reddish so it stands out
// against your fur.
// The Demon of Havoc's broadsword (刀, Area 2's chapter 2), once it's yours: longer, a steel blade, with a gold guard (u)
// across it.
const HELD = {'棍子': {len:7, pal:{l:'#B5653A', k:'#3E2010'}}, '刀': {len:9, guard:true, pal:{l:'#DCE0E6', k:'#4A4E58', u:'#D8A838'}},
  '铲子': {len:8, blade:true, pal:{l:'#B98A55', k:'#5A3A1E', u:'#C9CED6'}},
  '金箍棒': {len:13, bands:true, art:'staff', pal:{l:'#6A707A', k:'#2A2E36', u:'#E8B83A'}}};   // (your staff, Area 3: iron, longer than the rest, a gold band, u, at each end; art: its picture in a battle, MAP_ART's)   // (the spade from the shop, for digging: a steel blade, u, at its end: js/trade.js)
const inHand = () => weaponNow() && HELD[weaponNow()] && canBattle() && !(typeof staffInEar === 'function' && staffInEar()) ? weaponNow() : null;   // (not your staff while it's out at a spot at home, or in your ear: js/sea.js)
// What a monkey holds (kind: 'player', or a character's id): your stick once you can fight, or a character's own (holds, in the
// area's characters), such as the sticks of the little monkeys in training. empty: nothing, whatever it has.
const HOLDS = Object.fromEntries(AREA.characters.filter(c => c.holds).map(c => [c.id, c.holds]));
const heldBy = (kind, empty = false) => empty ? null : kind === 'player' ? inHand() : HOLDS[kind] || null;
// Where it's held, upright, facing down, up or to the side (the right; the left is the same, the other way round): its
// wood in column x with its dark edge in column edge, its foot at row y, and the hand over it (grip).
const HAND = {
  down:{x:14, edge:15, y:13, grip:[[13, 11], [14, 11], [13, 12]]},
  up:{x:1, edge:0, y:13, grip:[[2, 11], [1, 11], [2, 12]]},
  side:{x:13, edge:14, y:13, grip:[[12, 11], [13, 11], [12, 12]]}
};
// empty: with nothing in its hands (in a battle the scene holds the stick itself; meeting an animal, you hold nothing).
function monkeySprite(kind, dir, blink, step = 0, empty = false){
  if (PEOPLE.has(kind)) return personSprite(kind, dir, blink, step);
  const stick = heldBy(kind, empty);
  const band = kind === 'player' ? headband() : null, worn = kind === 'player' ? CLOTHES_ON.filter(c => wearing(c)).join('') : '';
  const k = kind + dir + (blink ? 'b' : '') + step + (stick || '') + (band || '') + worn; if (spriteCache[k]) return spriteCache[k];
  const pal = {...(band ? {...PALS[kind], b:band} : PALS[kind]), ...(worn ? {...CLOTHES_PAL, ...GIFT_PAL} : {})};
  return spriteCache[k] = sprite(monkeyRows(kind, dir, blink, step, empty), stick ? {...pal, ...HELD[stick].pal} : pal);
}
// People (Area 2, the human world: decided 4 November 2026), drawn like the monkeys, a character with person in the area's
// characters, in its palette's colours: o outline, h hair, s skin, e eyes, m mouth, c clothes, b sash, p trousers, and a, d a
// straw hat, if it has those; n, a shade of its clothes, and l, its collar, are worked out (personSprite). small: a child, a
// little shorter. Their legs step as they walk, as a monkey's do. And each its own look (decided 4 November 2026, after
// playing it: everyone was the same shape in another colour): hair, a bun (bun), a knot on top (topknot), a scarf over it
// (scarf, in its palette's k), two little buns, as children wore them (pigtails) or a scholar's black cap (cap, k too); a
// beard (beard, in its hair's colour); and clothes, a long robe (robe), an apron (apron, w) or a sleeveless jacket, its
// arms bare (vest).
// Redrawn from the art proposal (decided 6 November 2026, after playing it: from the side, people showed their front face
// with one eye left in it, so they seemed to have an eye missing; the hair sat on the head like a helmet, and the body was
// a box with arms sticking out): a face that looks at you, and from the side a real profile, one eye and a nose; hair
// framing the face; a robe with a crossed collar (交领) and a sash, its sleeves wide; and a conical straw hat (斗笠).
const PEOPLE = new Set(AREA.characters.filter(c => c.person).map(c => c.id));
const SMALL_PEOPLE = new Set(AREA.characters.filter(c => c.person && c.small).map(c => c.id));
const PERSON_LOOK = Object.fromEntries(AREA.characters.filter(c => c.person).map(c => [c.id, {hair:c.hair, beard:!!c.beard, wear:c.wear}]));
const PERSON_PAL = {k:'#33406A', w:'#EDE6D6', l:'#F2ECDD'};
const HUMAN = {   // facing you, away and to the side (the right: the left is the same, the other way round)
  down: ["................",".....oooooo.....","....ohhhhhho....","...ohhhhhhhho...","...ohhsssshho...","...ohsessesho...","...osssssssso...","....ossmmsso....",
    "...occlsslcco...","..ocnccllccnco..","..ocnclccccnco..","..osobbbbbboso..","...occcccccco...","...onccccccno...","...oppo..oppo...","...oooo..oooo..."],
  up: ["................",".....oooooo.....","....ohhhhhho....","...ohhhhhhhho...","...ohhhhhhhho...","...ohhhhhhhho...","...ohhhhhhhho...","....ohhhhhho....",
    "...occllllcco...","..ocnccccccnco..","..ocnccccccnco..","..osobbbbbboso..","...occcccccco...","...onccccccno...","...oppo..oppo...","...oooo..oooo..."],
  side: ["................",".....oooooo.....","....ohhhhhho....","...ohhhhhhhho...","...ohhhhhssso...","...ohhhhsseso...","...ohhhsssssso..","....ohhsssmo....",
    "....occccllo....","....ocnnccco....","....ocnsccco....","....oobbbbbo....","....occcccco....","....onccccno....","....oppoppo.....","....oooooooo...."]
};
const HUMAN_LEGS = {   // standing, then a step with each foot
  front: [["...oppo..oppo...","...oooo..oooo..."], ["...oppo..oooo...","...oooo........."], ["...oooo..oppo...",".........oooo..."]],
  side: [["....oppoppo.....","....oooooooo...."], ["...oppo..oppo...","..oooo....oooo.."], ["...oppo..oppo...","..oooo....oooo.."]]
};
const HAT = [".......dd.......",".....daaaad.....","...daaaaaaaad...",".ddaaaaaaaaaadd."];   // a conical straw hat (斗笠), over the top of the head (your monkey's too)
function personRows(kind, dir, blink, step = 0){
  const side = dir === 'left' || dir === 'right', look = PERSON_LOOK[kind] || {};
  let rows = HUMAN[dir === 'up' ? 'up' : side ? 'side' : 'down'].map(r => [...r]);
  [rows[14], rows[15]] = HUMAN_LEGS[side ? 'side' : 'front'][step].map(r => [...r]);
  const put = (y, x, c) => { rows[y][x] = c; };
  if (dir === 'down' && blink){ put(5, 6, 's'); put(5, 9, 's'); }
  if (look.wear === 'vest') for (const y of [9, 10]) for (const x of [3, 12]) if (rows[y][x] !== 'o' && rows[y][x] !== '.') put(y, x, 's');   // bare arms
  if (look.wear === 'robe') for (const y of [14, 15]) rows[y] = rows[y].map(c => c === 'p' ? 'c' : c);   // down to its feet
  if (look.wear === 'apron' && dir === 'down'){ rows[12] = [...'...owwwwwwwwo...']; rows[13] = [...'...onwwwwwwno...']; }   // (from the front)
  if (look.beard){
    if (dir === 'down'){ rows[7] = [...'....ohhhhhho....']; for (const [y, x] of [[8, 7], [8, 8], [9, 7], [9, 8]]) put(y, x, 'h'); }
    else if (side){ rows[7] = [...'....ohhhhhho....']; for (const [y, x] of [[8, 9], [8, 10], [9, 10]]) put(y, x, 'h'); }
  }
  if (look.hair === 'bun'){ rows[0] = [...'......oooo......']; rows[1] = [...'.....ohhhho.....']; }
  if (look.hair === 'topknot'){ rows[0] = [...'.......oo.......']; rows[1] = [...'.....oohhoo.....']; }
  if (look.hair === 'pigtails'){ rows[0] = [...'..oo........oo..']; rows[1] = [...'.ohho.oooo.ohho.']; rows[2] = [...'.ohhohhhhhhohho.']; rows[3] = [...'..oohhhhhhhhoo..']; }
  if (look.hair === 'cap'){ rows[0] = [...'.....oooooo.....']; rows[1] = [...'....okkkkkko....']; rows[2] = [...'...okkkkkkkko...']; rows[3] = [...'..okkkkkkkkkko..']; }
  if (look.hair === 'scarf'){
    for (let y = 1; y <= 7; y++) rows[y] = rows[y].map(c => c === 'h' ? 'k' : c);
    if (dir === 'down'){ put(4, 4, 'k'); put(4, 11, 'k'); }
  }
  if ((PALS[kind] || {}).a) HAT.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') rows[y][x] = c; }));
  if (SMALL_PEOPLE.has(kind)){ rows = [[...'................'], rows[0], ...rows.slice(1, 8), ...rows.slice(8, 11), ...rows.slice(12)]; rows = rows.slice(0, 16); while (rows.length < 16) rows.unshift([...'................']); }
  let out = rows.map(r => r.join(''));
  if (dir === 'left') out = out.map(r => [...r].reverse().join(''));
  return out;
}
function personSprite(kind, dir, blink, step = 0){
  const k = 'P' + kind + dir + (blink ? 'b' : '') + step; if (spriteCache[k]) return spriteCache[k];
  const pal = {...PERSON_PAL, ...PALS[kind]};
  return spriteCache[k] = sprite(personRows(kind, dir, blink, step), {...pal, n: shade(pal.c, -.25)});
}
// Clothes on your monkey (the wardrobe's on: body, head, feet): a coat over its body and arms, belted (C, D), a straw hat
// (a, d, as people's), shoes on its feet (S). One thing at a time in each place (putOn, js/world.js).
const CLOTHES_PAL = {C:'#7A6A55', D:'#3A2A1E', a:'#D9B866', d:'#A88A3E', S:'#2A2A2A'};
const CLOTHES_ON = CLOTHES.filter(c => c.on).map(c => c.item);
const wornOn = where => CLOTHES.some(c => c.on === where && c.item === c.word && wearing(c.item) && c.word !== '头带');   // (a headband is drawn as one: headband())
// Something to wear with a look of its own (the wardrobe's look), such as the dragon kings' gifts (Area 3, Chapter 5): a
// golden hat, purple on top, a red jewel at its front and two long red feathers curving up and out of it (goldCap); golden
// armour of little scales, a red belt (goldArmour); and white cloud shoes, pale blue curls on them (cloudShoes). lookOn:
// the look of what you wear there (head, body, feet), if it has one. Drawn on your monkey from every side, walking and
// doing things (js/poses.js), as the coat, hat and shoes are, the feathers over the top of your square (drawPlumes).
const GIFT_PAL = {A:'#E2B23A', Y:'#FFE38A', Z:'#9A6A14', Q:'#7A3FA8', q:'#A874D8', R:'#D8343A', W:'#F2F7FC', X:'#A8C0E0'};
const lookOn = where => { const c = CLOTHES.find(c => c.on === where && c.look && wearing(c.item)); return c ? c.look : null; };
const armourAt = (x, y, belt) => y === belt ? 'R' : y === belt - 3 ? 'Y' : (x + y) % 3 === 0 ? 'Z' : 'A';   // (its collar light, its belt red, little scales)
const cloudAt = x => x % 3 ? 'W' : 'X';
// the golden hat over the top of your head (rows 0 to 3, its top a row above your head's), from the front, behind and the
// side (facing right; facing left is the same the other way round)
const CAP = {
  front:[".....oqqqqo.....", "....oQQQQQQo....", "...oYYYYYYYYo...", "...oAAARRAAAo..."],
  back:[".....oqqqqo.....", "....oQQQQQQo....", "...oYYYYYYYYo...", "...oAAAAAAAAo..."],
  side:[".....oqqqo......", "....oQQQQQo.....", "...oYYYYYYYo....", "...oAAAAAARo...."]
};
const capView = dir => dir === 'left' || dir === 'right' ? 'side' : dir === 'up' ? 'back' : 'front';
// its two feathers, from the top of the hat (y 0) up over your square: through these points, each 2 pixels wide, dark on
// one side, red and dark red by turns (on the map; js/poses.js puts the same pixels in its poses)
const PLUMES = {
  front:[[[6, 0], [5, -3], [4, -6], [3, -9], [3, -12], [4, -14]], [[9, 0], [10, -3], [11, -6], [12, -9], [12, -12], [11, -14]]],
  side:[[[7, 0], [8, -3], [9, -6], [10, -9], [10, -12], [9, -14]], [[5, 0], [5, -2], [6, -5], [7, -8], [7, -11], [6, -13]]]
};
const PLUME_INK = '#3A1608', PLUME_RED = '#C8502E', PLUME_DARK = '#8A3A1E';
// each pixel of the feathers, as [x, y, colour] (x for facing right or the front; mirrored for facing left)
function plumePixels(dir){
  const side = dir === 'left' || dir === 'right', mx = x => dir === 'left' ? 15 - x : x, out = [];
  const seg = (a, z, c, wide) => { const n = Math.max(Math.abs(z[0] - a[0]), Math.abs(z[1] - a[1])) || 1;
    for (let i = 0; i <= n; i++){ const x = Math.round(a[0] + (z[0] - a[0]) * i / n), y = Math.round(a[1] + (z[1] - a[1]) * i / n);
      out.push([mx(x), y, c]); if (wide) out.push([mx(x + 1), y, c]); } };
  for (const p of PLUMES[side ? 'side' : 'front']) for (let i = 1; i < p.length; i++) seg(p[i - 1], p[i], 'T', true);
  for (const p of PLUMES[side ? 'side' : 'front']) for (let i = 1; i < p.length; i++) seg(p[i - 1], p[i], i % 2 ? 'H' : 'L', false);
  return out;
}
const PLUME_PAL = {T:PLUME_INK, H:PLUME_RED, L:PLUME_DARK};
// the feathers on the map, over your monkey drawn at (X, Y), facing dir: if you're wearing the golden hat
function drawPlumes(g, X, Y, dir){
  if (lookOn('head') !== 'goldCap') return;
  for (const [x, y, c] of plumePixels(dir)) R(g, X + x, Y + y, 1, 1, PLUME_PAL[c]);
}
// A monkey's pixel rows, as letters (PALS says each letter's colour). The app's icons use them too (tools/make-icons.js).
// A monkey you spar with (an enemy with monkey: their id), as they look on the map, from the front: the battle's picture
// (foePic, js/battle.js), such as the big monkey's practice fight as he gives you your stick.
const monkeyPic = kind => ({rows:monkeyRows(kind, 'down', false).map(r => r.join ? r.join('') : r), palette:PALS[kind]});
function monkeyRows(kind, dir, blink, step = 0, empty = false){
  const side = dir === 'left' || dir === 'right';
  const rows = (dir === 'up' ? BACK : side ? SIDE : MONKEY).map(r => [...r]);
  const legs = (side ? LEGS.side : LEGS.front)[step];
  rows[14] = [...legs[0]]; rows[15] = [...legs[1]];
  if (dir === 'down'){
    if (!blink){ rows[5][6] = 'e'; rows[5][9] = 'e'; }
    if (BEARDED.has(kind)){ [6,7,8,9].forEach(x => rows[8][x] = 'w'); rows[9][7] = 'w'; rows[9][8] = 'w'; }
  }
  if (side){
    if (blink) rows[5][8] = 's';
    if (BEARDED.has(kind)){ [9,10,11].forEach(x => rows[7][x] = 'w'); rows[8][8] = 'w'; rows[8][9] = 'w'; }
  }
  if (kind === 'player' && headband()){ for (let x = 3; x <= 12; x++) if (rows[3][x] === 'f') rows[3][x] = 'b'; }   // the headband (b: its colour)
  if (kind === 'player' && wornOn('body')) for (let y = 8; y <= 13; y++) for (let x = 0; x < 16; x++) if ('fsb'.includes(rows[y][x])) rows[y][x] = y === 11 ? 'D' : 'C';   // a coat
  if (kind === 'player' && wornOn('feet')) for (let y = 14; y <= 15; y++) for (let x = 0; x < 16; x++) if (rows[y][x] === 'f') rows[y][x] = 'S';   // shoes
  if (kind === 'player' && wornOn('head')) HAT.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') rows[y][x] = c; }));   // a hat
  if (kind === 'player' && lookOn('body') === 'goldArmour') for (let y = 8; y <= 13; y++) for (let x = 0; x < 16; x++) if ('fsb'.includes(rows[y][x])) rows[y][x] = armourAt(x, y, 11);   // the dragon kings' gifts: golden armour,
  if (kind === 'player' && lookOn('feet') === 'cloudShoes') for (let y = 14; y <= 15; y++) for (let x = 0; x < 16; x++) if (rows[y][x] === 'f') rows[y][x] = cloudAt(x);   // white cloud shoes,
  if (kind === 'player' && lookOn('head') === 'goldCap') CAP[capView(dir)].forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') rows[y][x] = c; }));   // and the golden hat (its feathers: drawPlumes)
  const stick = heldBy(kind, empty);
  if (stick){   // the stick in its hand
    const h = HAND[side ? 'side' : dir], top = h.y - HELD[stick].len + 1;
    for (let y = top; y <= h.y; y++){ rows[y][h.x] = y === top || y === h.y ? 'k' : 'l'; rows[y][h.edge] = 'k'; }
    if (HELD[stick].bands) for (const y of [top, top + 1, h.y - 1, h.y]) rows[y][h.x] = 'u';   // (the staff's gold bands, at each end)
    if (HELD[stick].guard) for (const x of [h.x - 1, h.x + 1]) if (rows[h.y - 3] && x >= 0 && x < 16) rows[h.y - 3][x] = 'u';   // (a sword's guard, above your hand)
    for (const [x, y] of h.grip) rows[y][x] = 'f';
  }
  let out = rows.map(r => r.join(''));
  if (dir === 'left') out = out.map(r => [...r].reverse().join(''));
  return out;
}
// A monkey sitting, side-on, facing right (the left is the same, the other way round), as the little monkeys sit to
// groom each other (drawGroomer in js/draw.js): its tail curled behind, a foot in front. shut: its eyes shut, enjoying it;
// lean: its head leant in a pixel, to look closely.
const SITTING = ["................","................","................",".....ooooo......","....offfffo.....","...offfffffo....","..osfffssssso...",
  "..osffssesssso..","..ooffssssssmo..","...offsssssoo...","....offfffo.....","...offffffffo...",".o.offfssfffo...","ofooffssssffo...","offfffsssffffoo.",".oooooooooooooo."];
function sittingSprite(kind, dir, shut = false, lean = false){
  const k = 'sit' + kind + dir + (shut ? 's' : '') + (lean ? 'l' : ''); if (spriteCache[k]) return spriteCache[k];
  const rows = SITTING.map(r => [...r]);
  if (shut){ rows[7][7] = 'o'; rows[7][8] = 'o'; }   // its eyes shut: a line
  if (lean){ for (let y = 9; y >= 3; y--) rows[y] = [...rows[y - 1]]; rows[2] = [...'................']; }   // its head down a pixel
  let out = rows.map(r => r.join(''));
  if (dir === 'left') out = out.map(r => [...r].reverse().join(''));
  return spriteCache[k] = sprite(out, PALS[kind] || PALS.player);
}
// Your monkey asleep in a bed: its head on the pillow, eyes shut (the rest is under the blanket: drawAsleep in js/draw.js).
const ASLEEP = ["...oooooo...", "..offffffo..", ".offffffffo.", "oofssssssfoo", "osfmmssmmfso", "osfssssssfso", "oofssmmssfoo", ".offssssffo."];
function asleepSprite(){
  const band = headband(), k = 'asleep' + (band || ''); if (spriteCache[k]) return spriteCache[k];
  const rows = ASLEEP.map(r => [...r]);
  if (band) for (let x = 1; x <= 10; x++) if (rows[2][x] === 'f') rows[2][x] = 'b';   // the headband
  return spriteCache[k] = sprite(rows.map(r => r.join('')), bandPal(PALS.player));
}
// The area's animals: at their own spot (at), or hiding in the tall grass, anywhere or in one place's only (hides, such as the
// fox on the hillside), each in a chapter of the story (0 if not given); and once it's your friend, hiding in the tall grass
// of other places too (roams, such as the deer on the south slope). place: where it's counted (its spot's, the one it
// hides in, or else the first place's). spr: how they look on the map (content/sprites.js, each at its size); pic: their
// picture everywhere else, in encounters and the Friends list (content/pictures.js).
const ANIMALS = [...AREA.animals, ...PAST_ANIMALS].map(a => ({id:a.id, past:!!a.past, name:WORD_BANK[a.word].en, hz:a.word, at:a.at || null, place:a.hides || placeOf(a.at), hides:a.hides || null, home:a.home || HIDING_WORD, meetNote:a.meetNote, chapter:a.chapter || 0, flutters:!!a.flutters, many:a.many || 0, counts:a.counts, counted:a.counted || [], stays:a.stays || null,
  spr:sprite(MAP_SPRITES[a.word].rows, MAP_SPRITES[a.word].palette), faces:MAP_SPRITES[a.word].faces, pic:sprite(PICTURES[a.word].rows, PICTURES[a.word].palette),
  waits:!!a.waits, perch:a.perch || 0, glints:a.glints || null, roams:a.roams || [], clue:a.clue || '', swims:!!a.swims, lies:!!a.lies, inks:!!a.inks, glides:!!a.glides, pairs:!!a.pairs, colours:a.colours || null, leaves:!!a.leaves, time:a.time || null, awake:a.awake || null, sleepsAt:a.sleepsAt || null, hangs:!!a.hangs, glows:a.glows || null, group:a.group || null}));   // (time: when it's about, by day or after dark, unless the story needs it, awake: awakeNow)   // (perched up on something, so many pixels up, such as the owl on its dead pine; its eyes, glinting in the gloom)
// Whether an animal is out yet: once the story has reached its chapter (decided 30 October 2026, so a chapter's new
// friends, such as the duck on the home ground's stream, aren't there in the prologue).
const inChapter = a => a.chapter <= ((here() || {}).chapter || 0);
// An animal (or a wild creature: spr, its map sprite, and faces, which way it looks) turned to face you, from where it is
// (x): drawn the other way round when it would look away from you, such as a wolf jumping out on your left. Or away from
// you (away), as it runs off.
const mirrors = new Map();
function mirrored(spr){
  if (!mirrors.has(spr)){ const c = document.createElement('canvas'); c.width = spr.width; c.height = spr.height; const g = c.getContext('2d'); g.translate(spr.width, 0); g.scale(-1, 1); g.drawImage(spr, 0, 0); mirrors.set(spr, c); }
  return mirrors.get(spr);
}
const towardsYou = (a, x, away = false, colour = null) => { const want = pl.x < x ? 'left' : pl.x > x ? 'right' : null, s = colour ? tinted(a, colour) : a.spr; return want && a.faces && (a.faces !== want) !== away ? mirrored(s) : s; };
// One of several of a kind that comes in colours (colours), such as the five starfish on the seabed, each its own: its map
// sprite in that colour, each shade of its body's colour (its sprite's tint) as much lighter or darker as it is there
// (decided 15 November 2026, the Eastern Sea's plan). Made once for each colour.
const tints = new Map();
function tinted(a, colour){
  const def = MAP_SPRITES[a.hz], to = PAINT[colour];
  if (!def.tint || !to) return a.spr;
  if (!tints.has(a.hz + colour)){
    const lum = c => { const n = parseInt(c.slice(1), 16); return .299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255); };
    const base = lum(def.tint), palette = {};
    for (const [k, c] of Object.entries(def.palette)){ const r = lum(c) / base; palette[k] = r >= 1 ? mix(to, '#FFFFFF', Math.min(.85, (r - 1) * .7)) : mix(to, '#000000', Math.min(.9, 1 - r)); }
    tints.set(a.hz + colour, sprite(def.rows, palette));
  }
  return tints.get(a.hz + colour);
}
// The colour of each one out (in the order you met them: out), such as the third starfish's, yellow.
const colourOf = (a, i) => a.colours ? a.colours[i % a.colours.length] : null;
const GRASS_ANIMALS = ANIMALS.filter(a => !a.at);
// One of several of a kind (many) that stays out once you've met it (stays), such as each bee in their valley, hovering where
// it came out: the area's progress keeps where (out: by the animal's id, each [x, y, 1 once it's your friend, else 0]).
// Those out in the place you're in, once animals appear: {a, x, y, friend}.
const outOf = a => (here().out || {})[a.id] || [];
const outHere = () => canWild() ? ANIMALS.filter(a => a.stays && a.place === PLACE && awakeNow(a)).flatMap(a => outOf(a).map(([x, y, f], i) => ({a, x, y, friend:!!f, colour:colourOf(a, i)}))) : [];
const outAt = (x, y) => outHere().find(o => o.x === x && o.y === y);
// An animal living at this spot, or out there, once animals appear (you can't walk through it).
// An animal at its own spot (at) in the place you're in, out now: one that leaves its spot once it's your friend (leaves)
// isn't there any more, such as the goat on the river valley's rocks, which hops down to the clearing to play.
const atSpot = a => !!a.at && a.place === PLACE && inChapter(a) && !(a.leaves && S.friends.includes(a.id));
const animalAt = (x, y) => canWild() ? ANIMALS.find(a => atSpot(a) && a.at[0] === x && a.at[1] === y) || (outAt(x, y) || {}).a || null : null;
// Day and night animals (decided 8 November 2026, the polish plan): an animal's time says when it's about, 'day' or
// 'night' (none: day and night). A day animal sleeps at night where it lives, curled up with little Zs (A says it's fast
// asleep), and a night animal by day, such as the owl on its pine, or stays hidden, such as the mouse in the melon field's
// long grass; unless the story needs it now (awake, a condition, such as the dog guarding the road, till you've made
// friends), so the story never waits for night. Before the day goes round (the prologue), it's always day.
const awakeNow = a => !a.time || !!(a.awake && matches(a.awake)) || (a.time === 'night') === (typeof isNight === 'function' && isNight());
const asleepNow = a => !awakeNow(a);
// One with somewhere else to sleep (sleepsAt: [x, y, place]), such as the bat, out over the home ground's stream at night and
// hanging asleep in the Water Curtain Cave by day (hangs): its at and its place are wherever it is now.
for (const a of ANIMALS.filter(a => a.sleepsAt)){
  const out = {at:a.at, place:a.place}, rest = {at:a.sleepsAt, place:placeOf(a.sleepsAt)}; a.outPlace = out.place;   // (where it's out and about: outPlace)
  Object.defineProperty(a, 'at', {get:() => (asleepNow(a) ? rest : out).at});
  Object.defineProperty(a, 'place', {get:() => (asleepNow(a) ? rest : out).place});
}
const FRIEND_NAMES = {};   // what each friend is called in the Friends list
ANIMALS.forEach(a => { FRIEND_NAMES[a.id] = a.hz; });
AREA.characters.forEach(c => { if (c.name) FRIEND_NAMES[c.id] = c.name.zh; else if (WORD_BANK[c.look]) FRIEND_NAMES[c.id] = c.look; });   // (one that looks like a creature with a word: by its word, such as 蜂王)
// Friends from the areas before this one, who come with you (decided 4 November 2026): by their word, with their picture.
const PAST_FRIENDS = Object.fromEntries(AREAS.filter(a => a.number < AREA.number).flatMap(a => [...a.animals.map(x => [x.id, x.word]),
  ...a.characters.filter(c => WORD_BANK[c.look]).map(c => [c.id, c.look])]));
for (const [id, w] of Object.entries(PAST_FRIENDS)) if (!(id in FRIEND_NAMES)) FRIEND_NAMES[id] = w;

// Pixel icons in text (pixelIcons), instead of emoji: the money symbol, a shell (the troop trades in shells from the
// shore), small, wherever the text says 🐚.
const SHELL = ["................","......oooo......","....oowrrwoo....","...owrwrrwrwo...","..owrwwrrwwrwo..",".owrwwwrrwwwrwo.",".orwwwwrrwwwwro.",".owrwwwrrwwwrwo.","..owrwwrrwwrwo..","...owrwrrwrwo...","....owrrrrwo....",".....owrrwo.....","....ooowwooo....","....owwoowwo....","....oooooooo....","................"];   // a scallop shell
let shellImg = null;
// The speaker on buttons that say a word again: a little loudspeaker, wherever the text says 🔊.
const SPEAKER = ["................","................","......oo........",".....owo........","....owwo.....b..","oooowwwo..b...b.","owwwwwwo...b..b.","owlwwwwo...b..b.",
  "owlwwwwo...b..b.","owwwwwwo...b..b.","oooowwwo..b...b.","....owwo.....b..",".....owo........","......oo........","................","................"];
let speakerImg = null;
// A turtle, on the button beside each 🔊 that says it again more slowly (turtleSpeed, js/sound.js).
const TURTLE = ["................","................","................","................",".....oooooo.....","...oogdggdgoo...","..ogdgggdgggdooo",".ogggdgggdgggose",
  ".ogdgggdgggdgoso",".oooooooooooooo.","..oso.....oso...","..ooo.....ooo...","................","................","................","................"];
let turtleImg = null;
const turtleIcon = () => turtleImg || (turtleImg = `<img class="speakericon turtleicon" alt="" src="${sprite(TURTLE, {o:'#2A2622', g:'#79B35E', d:'#3F7A3A', s:'#D8C48A', e:'#2A2622'}).toDataURL()}">`);
// Every button that says something again (its text has 🔊, and nothing else in it, so not the syllable drum) gets a 🐢
// beside it, while your voice speed has a slower one (turtleSpeed, js/sound.js): the same kind of button, smaller,
// pressing the one beside it, slowly (bindTurtles). Each pair shares a number: data-hear on the 🔊, data-turtle on the 🐢.
let hearN = 0;
const HEAR_BTN = /<button\b([^>]*)>([^<]*🔊[^<]*)<\/button>/g;
const withTurtles = html => typeof turtleSpeed !== 'function' || !turtleSpeed() ? html : html.replace(HEAR_BTN, (m, attrs, inner) => {
  const n = ++hearN, cls = ((/class="([^"]*)"/.exec(attrs) || [])[1] || '').split(/\s+/).filter(c => c && c !== 'primary' && c !== 'grow').concat('turtle').join(' ');
  return `<button${attrs} data-hear="${n}">${inner}</button><button class="${cls}" data-turtle="${n}" aria-label="Hear it slowly">${turtleIcon()}</button>`;
});
function bindTurtles(root){
  root.querySelectorAll('[data-turtle]').forEach(t => t.onclick = () => {
    const b = root.querySelector(`[data-hear="${t.dataset.turtle}"]`);
    if (b){ slowUntil = performance.now() + SLOW_GAP; b.click(); }
  });
}
// A coin (Area 2, the human world's money, 钱), round with a square hole, wherever the text says 🪙.
const COIN = ["................","................",".....oooooo.....","....oyyyyyyo....","...oyllyyyyyo...","..oyly....yyyo..","..oyyy.oo.yyyo..","..oyyy.oo.yyyo..",
  "..oyyy....yyyo..","..oyyyyyyyyyyo..","...oyyyyyyyyo...","....oyyyyyyo....",".....oooooo.....","................","................","................"];
let coinImg = null;
const pixelIcons = html => withTurtles(String(html))
  .replace(/🐚/g, () => shellImg || (shellImg = `<img class="money" alt="shells" src="${sprite(SHELL, {o:'#8A5A3A', w:'#F7E7CF', r:'#D9A77C'}).toDataURL()}">`))
  .replace(/🪙/g, () => coinImg || (coinImg = `<img class="money" alt="coins" src="${sprite(COIN, {o:'#7A5A1A', y:'#E0B040', l:'#FFF0A0'}).toDataURL()}">`))
  .replace(/🔊/g, () => speakerImg || (speakerImg = `<img class="speakericon" alt="" src="${sprite(SPEAKER, {o:'#2A2622', w:'#E2DDD2', l:'#FFFFFF', b:'#4F9FDB'}).toDataURL()}">`))
  .replace(ICON_RE, m => { const k = m.replace(/\uFE0F/g, ''); return k === '♥' ? heartHTML(true) : iconHTML(k); });
// The game's other icons (content/pictures.js), wherever the text has their emoji (⭐, 📜 and so on), and ♥ as the pixel heart.
const ICON_KEYS = Object.fromEntries(Object.keys(ICONS).map(k => [k.replace(/\uFE0F/g, ''), k]));
const ICON_RE = new RegExp(`(?:${[...Object.keys(ICON_KEYS), '♥'].join('|')})\uFE0F?`, 'gu');
const iconImg = {};
const iconHTML = k => iconImg[k] || (iconImg[k] = `<img class="icon" alt="" src="${sprite(ICONS[ICON_KEYS[k]].rows, ICONS[ICON_KEYS[k]].palette).toDataURL()}">`);
// A pixel heart for an animal's friendship in an encounter: red once won, grey until then.
const HEART = [".oo...oo.", "ohho.orro", "ohrrrrrro", "orrrrrrro", ".orrrrro.", "..orrro..", "...oro...", "....o...."];
const heartImg = {};
const heartHTML = on => heartImg[on] || (heartImg[on] = `<img class="heart${on ? ' on' : ''}" alt="" src="${sprite(HEART, on
  ? {o:'#6A1C1C', r:'#E0443C', h:'#FFB3AB'} : {o:'#7C7470', r:'#CFC8C2', h:'#ECE7E2'}).toDataURL()}">`);
// A word's picture: its pixel art from content/pictures.js, or its emoji until it has one.
const picCache = {};
function picHTML(w){
  const s = PICTURES[w];
  if (!s) return (WORDS[w] || {}).pic || '';   // (none: nothing)
  return picCache[w] || (picCache[w] = `<img class="pix" alt="" src="${sprite(s.rows, s.palette).toDataURL()}">`);
}
const portraitCache = {};
const NAMES = {};   // the names shown above what characters say
AREA.characters.forEach(c => { if (c.name) NAMES[c.id] = c.name; });
NAMES.sign = AREA.sign.name;
// you, when you reply: the English says what the name means, as every name's does, and that it's you (decided 22 October 2026:
// it said just You)
NAMES.player = {zh:'小猴子', py:'xiǎo hóuzi', en:'Little monkey (you)'};
// Your name: 小猴子 (Little monkey), or the first of the area's names for you (yourNames) whose if matches, such as 美猴王 once you're king.
const yourName = () => (AREA.yourNames || []).find(n => matches(n.if)) || NAMES.player;
// An animal friend met on the way (a character that looks like an animal: the animal itself, such as the goat in the
// valley, or another of its kind, such as the goat below the waterfall) is called by its word, in Chinese and pinyin; and
// so is a character that looks like another creature with a word, such as the queen bee (蜂王), with its picture.
const lookOf = id => (AREA.characters.find(c => c.id === id) || {}).look;
const animalOf = id => ANIMALS.find(x => x.id === id) || ANIMALS.find(x => x.hz === lookOf(id));
const creatureWord = id => { const a = animalOf(id); return a ? a.hz : WORD_BANK[lookOf(id)] && PICTURES[lookOf(id)] ? lookOf(id) : PICTURES[PAST_FRIENDS[id]] ? PAST_FRIENDS[id] : null; };
const animalName = id => { const w = creatureWord(id); return w && {zh:w, py:WORD_BANK[w].py}; };
function speaker(id){
  const n = id === 'player' ? yourName() : NAMES[id] || animalName(id);
  return `<div class="speaker" data-id="${esc(id)}">${portrait(id)}${n ? `<div class="spk"><div class="spk-zh">${n.zh} <span class="spk-py">${n.py}</span></div>${n.en ? `<div class="spk-en">${n.en}</div>` : ''}</div>` : ''}</div>`;
}
function portraitCanvas(id){
  if (PALS[id]) return monkeySprite(id, 'down', false, 0);
  if (id === 'sign') return SPR.sign;
  const a = animalOf(id), w = creatureWord(id);
  const lk = lookOf(id);   // (one who looks like nothing with a word, such as the palace's sea guard: its map picture)
  return a ? a.pic : w ? sprite(PICTURES[w].rows, PICTURES[w].palette) : lk && MAP_SPRITES[lk] ? sprite(MAP_SPRITES[lk].rows, MAP_SPRITES[lk].palette) : SPR.rock;
}
// The face on the speech box's name plate (decided 6 November 2026, after mock-ups: who was speaking wasn't clear
// enough): their picture's head and shoulders, its top two thirds, three quarters of its width, in a circle (css: .face).
const bustCache = {};
function bustHTML(id){
  const key = id + (id === 'player' ? inHand() || '' : '');
  if (bustCache[key]) return bustCache[key];
  const c = portraitCanvas(id), W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 10){ x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (x1 < x0){ x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1; }   // (nothing drawn: the whole of it)
  const h = Math.max(1, Math.round((y1 - y0 + 1) * .66)), w = Math.min(x1 - x0 + 1, Math.round(W * .75)), sx = Math.round((x0 + x1 + 1) / 2 - w / 2);
  const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(c, sx, y0, w, h, 0, 0, w, h);
  return bustCache[key] = `<img class="bust" alt="" src="${o.toDataURL()}">`;
}
function portrait(id){
  const key = id + (id === 'player' ? inHand() || '' : '');   // (your monkey holds the stick once it has one)
  if (portraitCache[key]) return portraitCache[key];
  return portraitCache[key] = `<img class="portrait" alt="" src="${portraitCanvas(id).toDataURL()}">`;
}
const SPR = {
  rock: sprite(ROCK, ROCK_PAL),
  sign: sprite(SIGN, {o:'#4A2C17',w:'#D2A46A',W:'#9E6F3C'}),
  post: sprite(POST, {o:'#4A2C17',w:'#B98A55',W:'#8A5A32'}),
  bird: sprite(BIRD, {o:'#2B3F66',b:'#5AA0E6',w:'#9CCBF5',e:'#111111',y:'#F2A33A'})
};
// The little birds that land near you, each one colour (the area's birds' colours), as their pictures are (蓝色 的 鸟 and so
// on, in tools/draw-pictures.js): their outline, body, breast and beak, by the colour's word. A blue one is the bird above.
const BIRD_PALS = {
  '红色': {o:'#6E1A1E', b:'#D9363E', w:'#F58A7E', y:'#F2A33A'}, '黄色': {o:'#7A5A10', b:'#F2C230', w:'#FFF0A8', y:'#E07A2A'},
  '白色': {o:'#7C8078', b:'#F4F4EE', w:'#FFFFFF', y:'#F2A33A'}, '黑色': {o:'#0E0E10', b:'#3A3A40', w:'#6A6A72', y:'#F2C230', e:'#E8E0C8'},
  '绿色': {o:'#24521C', b:'#5BAE48', w:'#D8F0A8', y:'#F2A33A'}, '棕色': {o:'#3E2614', b:'#9A6A3E', w:'#E8D0A8', y:'#F2A33A'},
  '橙色': {o:'#6E3008', b:'#F28C28', w:'#FFD7A8', y:'#8A4B1E'}, '粉色': {o:'#7A3050', b:'#F08BB0', w:'#FFD6E4', y:'#F2A33A'}};
const birdSprites = {};
const birdSprite = colour => !BIRD_PALS[colour] ? SPR.bird : birdSprites[colour] || (birdSprites[colour] = sprite(BIRD, {e:'#111111', ...BIRD_PALS[colour]}));

/* ---- terrain tiles, pre-rendered once into a map canvas ---- */
const mapCanvas = document.createElement('canvas'); mapCanvas.width = COLS*T; mapCanvas.height = ROWS*T;
const mg = mapCanvas.getContext('2d');
// The big objects that never move (all but the fruit trees, which rustle), drawn once for the place into two layers:
// their bottoms, under the characters, and their tops, over them (buildMap). So a place full of trees, such as the pine
// wood, is as quick to draw as any other (decided 21 October 2026: it was slow on a phone).
const baseCanvas = document.createElement('canvas'), topCanvas = document.createElement('canvas');
const GRASSY = ['grass','tallGrass','woodGrass','melonVines','melon','fern','bananaPlant','redFlowers','yellowFlowers','whiteFlowers','pinkFlowers','blueFlowers','orangeFlowers','flowerBed','tree','peachTree','appleTree','durianTree','stone','sign','post','stall','stallEmpty','shop','fishTable','fishTableShrimp','crabTable','bush','boulder','log',
  'needles','pine','deadPine','crackedRock','stump','pebble','rubble','mushrooms','archPost'];   // looks with grass underneath (or the pine wood's floor)
const WATERY = ['water','shallows','sea','raft','waterfall','bridge','bridgeAcross','ironBridge','steppingStones','hopStone','logBridge'];
function grass(g, X, Y, x, y){
  R(g, X, Y, T, T, '#7CC46B');
  for (let i = 0; i < 7; i++){ const px = Math.floor(rnd(x,y,i)*16), py = Math.floor(rnd(x,y,i+20)*16); R(g, X+px, Y+py, 1, 1, i % 3 ? '#6CB35C' : '#93D67F'); }
  if (rnd(x,y,99) < .45){ const px = 2 + Math.floor(rnd(x,y,98)*11), py = 3 + Math.floor(rnd(x,y,97)*10); R(g, X+px, Y+py, 1, 2, '#559E4B'); R(g, X+px+2, Y+py+1, 1, 1, '#559E4B'); }
}
function path(g, X, Y, x, y){
  R(g, X, Y, T, T, '#D9BB8A');
  for (let i = 0; i < 9; i++){ const px = Math.floor(rnd(x,y,i+40)*16), py = Math.floor(rnd(x,y,i+60)*16); R(g, X+px, Y+py, 1, 1, i % 2 ? '#C6A473' : '#E8D2A6'); }
  const sides = [[0,-1],[0,1],[-1,0],[1,0]];
  sides.forEach(([dx,dy], s) => {
    if (!GRASSY.includes(tileAt(x+dx, y+dy).look)) return;
    for (let i = 0; i < 16; i++){
      if (rnd(x*3+s, y*5, i) < .55){
        const px = dx === 0 ? i : (dx < 0 ? 0 : 15), py = dy === 0 ? i : (dy < 0 ? 0 : 15);
        R(g, X+px, Y+py, 1, 1, '#7CC46B');
      }
    }
  });
}
const TALL = ['#5BA552', '#2F6E38', '#94D883'], LONG = ['#479147', '#1D4F27', '#7CC46B'], WOOD_TALL = ['#68A759', '#2F6E38', '#94D883'];   // the ground, the blades and their tips (WOOD_TALL: tall grass on the pine wood's floor)
// Tall grass: little tufts on its darker square, five to a square, each seven blades along a dark base with three pale
// tips (back as it was, decided 6 November 2026: players didn't like the art proposal's clumps with foxtails, there for a
// day). Walked through, its tufts bend (bend: how far a tuft at px leans at its tip; a pixel leans more the higher it is
// above its tuft's base) and their tips catch the light (lit): stirGrass in js/draw.js. Standing still, it's the same
// pixels as it always was.
const STIR_LIT = .35;   // (how much paler a tip is as it's pushed aside)
function tall(g, X, Y, x, y, [ground, blade, tip] = TALL, bend = null, lit = false){   // tall grass (the meadow's), or long grass (LONG: where wild animals live)
  R(g, X, Y, T, T, ground);
  const top = lit ? mix(tip, '#FFFFFF', STIR_LIT) : tip;
  const at = (px, py, c, h, w = 1) => {   // (h: how high above its tuft's base; never beside its square, where the next square is drawn)
    const k = bend ? Math.round(bend(px) * Math.pow(h / 4, 1.6)) : 0, a = Math.max(X, X + px + k), z = Math.min(X + T, X + px + k + w);
    if (z > a) R(g, a, Y + py, z - a, 1, c);
  };
  const tuft = (ox, oy) => {
    [[0,3],[1,2],[2,3],[3,1],[4,3],[5,2],[6,3]].forEach(([a, c]) => at(ox + a, oy + c, blade, 4 - c));
    [[1,1],[3,0],[5,1]].forEach(([a, c]) => at(ox + a, oy + c, top, 4 - c));
    at(ox, oy + 4, blade, 0, 7);
  };
  tuft(0,1); tuft(8,0); tuft(4,6); tuft(9,9); tuft(0,10);
}
// The shore (chapter 1): sand, pale and speckled, a little pink shell here and there; and the sea, deep blue, its waves
// rolling in (animTile, js/draw.js), foam along the sand.
function sand(g, X, Y, x, y){
  R(g, X, Y, T, T, '#EAD49C');
  for (let i = 0; i < 8; i++){ const px = Math.floor(rnd(x,y,i+160)*15), py = Math.floor(rnd(x,y,i+170)*15); R(g, X+px, Y+py, 1, 1, i % 3 ? '#D8BE84' : '#F6E6BC'); }
  if (rnd(x,y,180) < .18){ const px = 3 + Math.floor(rnd(x,y,181)*9), py = 3 + Math.floor(rnd(x,y,182)*9); R(g, X+px, Y+py, 2, 1, '#F2B6A8'); R(g, X+px, Y+py+1, 1, 1, '#D9917F'); }
}
function seaBase(g, X, Y, x, y){
  R(g, X, Y, T, T, '#2C6EAA');
  for (let i = 0; i < 4; i++){ const px = Math.floor(rnd(x,y,i+190)*13), py = Math.floor(rnd(x,y,i+200)*15); R(g, X+px, Y+py, 3, 1, '#3A80BE'); }
  if (y > 0 && tileAt(x, y-1).look === 'sand'){ R(g, X, Y, T, 2, '#5E9FD2'); R(g, X, Y, T, 1, '#CFE9F7'); }   // where it laps the sand
}
// A pond's or a stream's banks curving round where they turn, not a square corner (the art review, decided 6 November 2026):
// at each corner of a square of water with dry ground on both sides of it, the ground comes into the corner, round a
// quarter circle, with the bank along the curve. The ground there is the square beside it's (grass under a bush, flowers
// or long grass, so a corner never shows a scrap of them).
const BANK_ROUND = 5, WET_TOO = ['moonWater'], OVER_WATER = ['plankH', 'plankV'];   // (the radius of the curve; water that isn't WATERY, such as the moon in the cave's pool; and walkways across a stream, as on the cliff road, which it runs on under)
function roundBanks(g, X, Y, x, y){
  const dry = (a, b) => { const l = tileAt(a, b).look; return !(a < 0 || b < 0 || a >= COLS || b >= ROWS) && !WATERY.includes(l) && !WET_TOO.includes(l) && !OVER_WATER.includes(l); };
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]){
    if (!dry(x + sx, y) || !dry(x, y + sy)) continue;
    const land = tileAt(x + sx, y).look, bank = bankOf(land), ground = GRASSY.includes(land) && !['needles', 'pine', 'deadPine'].includes(land) ? LOOKS.grass : LOOKS[land] || LOOKS.grass;
    const cx = sx < 0 ? X + BANK_ROUND : X + T - BANK_ROUND, cy = sy < 0 ? Y + BANK_ROUND : Y + T - BANK_ROUND;
    g.save(); g.beginPath();
    for (let py = 0; py < BANK_ROUND; py++) for (let px = 0; px < BANK_ROUND; px++){
      const gx = sx < 0 ? X + px : X + T - 1 - px, gy = sy < 0 ? Y + py : Y + T - 1 - py;
      if (Math.hypot(gx + .5 - cx, gy + .5 - cy) > BANK_ROUND - .5) g.rect(gx, gy, 1, 1);
    }
    g.clip(); ground(g, X, Y, x, y); g.restore();
    const curve = [];   // the bank, following the curve
    for (let a = 0; a <= 90; a += 6){
      const t = a * Math.PI / 180;
      curve.push([Math.round(cx + sx * Math.cos(t) * (BANK_ROUND - 1) - (sx > 0 ? 1 : 0)), Math.round(cy + sy * Math.sin(t) * (BANK_ROUND - 1) - (sy > 0 ? 1 : 0))]);
    }
    const inside = sy < 0 || sx < 0;   // (where the light comes from: the top and the left)
    if (bank){   // earth: its pale lip outside the curve, its dark edge along it, and its shadow on the water inside
      for (const [px, py] of curve) R(g, px + sx, py + sy, 1, 1, bank[0]);
      for (const [px, py] of curve) R(g, px, py, 1, 1, bank[1]);
      if (inside) for (const [px, py] of curve) if (!curve.some(([qx, qy]) => qx === px - sx && qy === py - sy)) R(g, px - sx, py - sy, 1, 1, DEEP);
    } else for (const [px, py] of curve){   // against rock: dark water, and lit where the light catches it
      R(g, px, py, 1, 1, DEEP);
      if (inside) R(g, px - sx, py - sy, 1, 1, GLINT);
    }
  }
}
// The water's edge (decided 10 November 2026, after playing it: a slight improvement to the original look, whose edges
// were ruler-straight, a dark frame with one flat pale line). Where water meets ground that isn't rock, a bank of earth
// all the way round (BANK_EARTH; sand's is damp sand): a pale lip where the ground stops, a dark edge under it, and along
// the top and the left, where the light comes from, the bank's shadow on the water. Against anything growing the bank
// wanders: the ground comes a pixel in here and there, in runs of three pixels that carry on from square to square, and
// the bank with it; grass, or the ground's own where it isn't plain grass (INLET: long grass, tall grass, the pine wood's
// floor), and along the shallows and under stepping stones as anywhere (decided 11 November 2026, from a mock-up: there
// it went ruler-straight again). Straight against a path or sand. Against rock, stone or a canal (NO_EARTH), no earth:
// the water darker at its edge, with a pale glint along the top and the left, as it always was.
const DEEP = '#2C6B9E', GLINT = '#8ACFF0';   // the water at its edge, and where the light catches it
const BANK_EARTH = ['#B98A55', '#7A5230'], BANK_SAND = ['#D8BE84', '#B2945C'];   // a bank's lip and its edge
const NO_EARTH = ['cliffFace', 'heights', 'caveFloor', 'caveWall', 'mossStone', 'karstFace', 'karstTop', 'paving', 'hotPool', 'cloudSea', 'canal', 'plankH', 'plankV'];
const INLET = {tallGrass:'tallGrass', woodGrass:'woodGrass', longGrass:'longGrass', needles:'needles', pine:'needles', deadPine:'needles'};   // (whose own ground comes in with the bank, not grass)
const noBank = (a, b) => a < 0 || b < 0 || a >= COLS || b >= ROWS || WATERY.includes(tileAt(a, b).look) || WET_TOO.includes(tileAt(a, b).look);   // (no bank against more water, nor the moon in the cave's pool, which is water too; nor at the map's edge, where a stream runs on)
const bankOf = land => NO_EARTH.includes(land) ? null : land === 'sand' ? BANK_SAND : BANK_EARTH;   // (a bank's colours, by the ground beside the water; none against rock)
function waterBase(g, X, Y, x, y, over){   // (over: something drawn on the water but under its banks of earth, such as the shallows' pebbles)
  R(g, X, Y, T, T, '#3F8FCB');
  for (let i = 0; i < 4; i++){ const px = Math.floor(rnd(x,y,i+120)*14), py = Math.floor(rnd(x,y,i+130)*16); R(g, X+px, Y+py, 2, 1, '#367FB8'); }
  const sides = [[0,-1],[0,1],[-1,0],[1,0]].filter(([dx, dy]) => !noBank(x+dx, y+dy)).map(([dx, dy]) => ({dx, dy, land:tileAt(x+dx, y+dy).look, lit:dx < 0 || dy < 0}));
  // strip(side, n, deep, i, len, c): along a side from its i-th pixel, len pixels, n in from the square's edge and deep thick, in colour c
  const strip = ({dx, dy}, n, deep, i, len, c) => dx ? R(g, X + (dx < 0 ? n : T - n - deep), Y + i, deep, len, c) : R(g, X + i, Y + (dy < 0 ? n : T - n - deep), len, deep, c);
  for (const s of sides) if (!bankOf(s.land)){ strip(s, 0, 2, 0, T, DEEP); if (s.lit) strip(s, 2, 1, 0, T, GLINT); }   // against rock
  if (over) over();   // (the water's own edge is under what's drawn on it, a bank of earth over it: earth is never under water)
  const grassIn = [];
  for (const s of sides){
    const {dx, dy, land, lit} = s, bank = bankOf(land);
    if (!bank) continue;
    const wanders = GRASSY.includes(land) || land === 'longGrass', ground = INLET[land] || 'grass';
    const inletAt = i => wanders && rnd(Math.floor(((dx ? y : x) * T + i) / 3), (dx ? x : y) * 4 + dx + dy * 2, 300) < .34 ? 1 : 0;   // (how far in the grass comes at its i-th pixel: by where it is on the map, so a run carries on into the next square)
    for (let i = 0, len; i < T; i += len){   // a run at a time, as far as the grass comes in the same
      const inlet = inletAt(i);
      for (len = 1; i + len < T && inletAt(i + len) === inlet; len++);
      if (inlet) grassIn.push([...(dx ? [dx < 0 ? 0 : T - 1, i, 1, len] : [i, dy < 0 ? 0 : T - 1, len, 1]), ground]);
      strip(s, inlet, 1, i, len, bank[0]); strip(s, inlet + 1, 1, i, len, bank[1]);
      if (lit) strip(s, inlet + 2, 1, i, len, DEEP);
    }
  }
  for (const kind of new Set(grassIn.map(r => r[4]))){   // the ground that comes in: this square's own, as roundBanks' corners, each kind in its own look (and its season's colours)
    g.save(); g.beginPath(); for (const [px, py, w, h, k] of grassIn) if (k === kind) g.rect(X+px, Y+py, w, h); g.clip(); LOOKS[kind](g, X, Y, x, y); g.restore();
  }
}
// Where a bank turns inwards, a corner of land sticking out into the water, it's rounded too, as where it turns outwards
// (roundBanks), so a brook's bends flow (decided 11 November 2026, from a mock-up: they were square notches, and a bend
// looked like a step). Round the corner point, a quarter circle BANK_IN pixels across: the land's corner cut back, the
// bank's lip, then its dark edge, and where the light comes from its shadow on the water; water beyond. Each of the four
// squares round the point draws the part of it that's its own (drawSquare, after its look), so a square drawn again by
// itself, or a square of tall grass you walk through (drawStirred, js/draw.js), has its corner as the map has. Only
// where the one square of land has earth for a bank (not rock) and the other three are plain water.
const BANK_IN = 6;
function innerCorners(x, y){   // the corners of this square where a bank turns inwards: each [cornerX, cornerY, sx, sy, bank], the corner point in squares, the way the water lies from the land, and the bank's colours
  const out = [], plain = (a, b) => a >= 0 && b >= 0 && a < COLS && b < ROWS && tileAt(a, b).look === 'water';
  for (const [px, py] of [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]){
    const land = [[px - 1, py - 1], [px, py - 1], [px - 1, py], [px, py]].filter(([a, b]) => !plain(a, b));
    if (land.length !== 1) continue;
    const [lx, ly] = land[0];
    if (lx < 0 || ly < 0 || lx >= COLS || ly >= ROWS) continue;
    const look = tileAt(lx, ly).look;
    if (WATERY.includes(look) || WET_TOO.includes(look) || OVER_WATER.includes(look) || !bankOf(look)) continue;
    out.push([px, py, lx === px - 1 ? 1 : -1, ly === py - 1 ? 1 : -1, bankOf(look)]);
  }
  return out;
}
function innerBankDraw(g, X, Y, x, y, corners){
  for (const [px, py, sx, sy, bank] of corners){
    const PX = X + (px - x) * T, PY = Y + (py - y) * T;   // the corner point, on what's being drawn
    for (let v = -BANK_IN; v <= 3; v++) for (let u = -BANK_IN; u <= 3; u++){   // (u, v: pixels from the point towards the water, each way; under 0, in the land's square)
      const gx = sx > 0 ? PX + u : PX - 1 - u, gy = sy > 0 ? PY + v : PY - 1 - v;
      if (gx < X || gy < Y || gx >= X + T || gy >= Y + T) continue;   // (only this square's own pixels)
      const d = Math.hypot(u + .5 + BANK_IN, v + .5 + BANK_IN);
      if (d <= BANK_IN) continue;   // the land, as it is
      const lit = u >= v ? sx > 0 : sy > 0;   // (the light comes from the top and the left)
      R(g, gx, gy, 1, 1, d <= BANK_IN + 1 ? bank[0] : d <= BANK_IN + 2 ? bank[1] : d <= BANK_IN + 3 && lit ? DEEP : '#3F8FCB');
    }
  }
}
function innerBank(g, X, Y, x, y){ const corners = innerCorners(x, y); if (corners.length) innerBankDraw(g, X, Y, x, y, corners); }   // (innerBankDraw is drawn for the season, as water is: js/seasons.js)
// A square of the map, drawn whole: its look, its corners where a bank turns inwards, and a cliff's shadow over it.
function drawSquare(g, X, Y, x, y){ LOOKS[tileAt(x, y).look](g, X, Y, x, y); innerBank(g, X, Y, x, y); castShadow(g, X, Y, x, y); }
// The edge between two levels (the hillside's terraces, and the rock all round the mountain), so you can see one is
// higher than the other: the ground above comes to the edge, with a lit, rounded lip and grass hanging over it, as on a
// ledge; then a drop two squares high, the same all along, in rock (a cliff) or in grass (a bank you can hop down), lit
// at the top and darker down to its foot; and its shadow on the ground below (castShadow). At the top of the map, a
// shorter one carries on above it, out of sight.
const DROPS = ['cliffFace', 'bank'];
const isDrop = (x, y) => DROPS.includes(tileAt(x, y).look);
const isMass = (x, y) => { const l = tileAt(x, y).look; return l === 'heights' || DROPS.includes(l); };   // higher than the ground round it: the top of the rock, or a drop
const FACE = {lit:'#C9C4B6', top:'#ABA698', foot:'#77726A', crack:'#57534A', base:'#45413A', side:'#3A352E'};
const BANKS = {top:'#86CB70', foot:'#3F8238', blade:'#3A7A35', tip:'#9BD884', base:'#2C5E2A'};
function dropOf(x, y){   // the drop this square is part of: how far down it this square starts, its height, and where it ends
  let up = 0, dn = 0;
  while (y - up - 1 >= 0 && isDrop(x, y - up - 1)) up++;
  while (isDrop(x, y + dn + 1)) dn++;
  const open = a => a >= 0 && a < COLS && !isDrop(a, y) && tileAt(a, y).look !== 'steps';   // (beside steps, a wall of rock: stoneSteps; at the side of the map, it runs on beyond it)
  const n = up + dn + 1, past = y - up === 0 && n < 2 ? 2 - n : 0;   // (at the top of the map, the rows of it above, out of sight)
  return {up:up + past, dn, top:(up + past)*T, H:(n + past)*T, endL:open(x-1), endR:open(x+1)};
}
function dropLip(g, X, Y, x, y, {endL, endR}){   // the ground above coming to the edge, its lip, and the grass hanging over: gives each column's first row below it
  const above = tileAt(x, y-1), rock = above.look === 'heights';   // (the top of the rock: a lip of rock, a tuft hanging over it now and then)
  g.save(); g.beginPath(); g.rect(X, Y, T, 10); g.clip();
  (LOOKS[above.look] || grass)(g, X, Y - T + 10, x, y - 1);
  g.restore();
  const below = [];
  for (let c = 0; c < T; c++){
    const e = Math.min(endL ? c : 9, endR ? 15 - c : 9), d = 2 + (rnd(x*T + c, y, 503) < .3 ? 1 : 0) + ([6, 3, 1][e] || 0);   // (further down at a corner)
    R(g, X+c, Y+d, 1, 1, rock ? TOP.edge : '#A9E08F'); R(g, X+c, Y+d+1, 1, 1, rock ? TOP.lip : BANKS.top);
    const hang = rock ? (rnd(x*T + c, y, 512) < .18 ? 2 : 0) : c % 2 ? (c % 4 === 1 ? 2 : 1) : 0;
    R(g, X+c, Y+d+2, 1, hang, rock ? TOP.tuft : BANKS.blade);
    below.push(d + 2 + hang);
  }
  return below;
}
// The top of a mass of rock you can't climb, seen from above (round the meadow, up the mountain path, deep in the
// mountains): flat rock, lighter than the cliff at its front, with specks, a crack now and then and a tuft of grass;
// where the ground beside it is lower, its edge, lit, with a dark line outside it (and its shadow on the ground to its
// right: castShadow); and at the back, where it falls away out of sight, a dark line. Its front is a cliff, two squares
// high (decided 23 October 2026, from a mock-up: on top, grass looked like somewhere you could walk, and loose stones
// or chunks of rock like paving).
const TOP = {rock:'#A39E90', light:'#B7B2A4', dark:'#928D80', crack:'#7A7569', edge:'#DDD8CB', lip:'#D3CEC1', grass:'#6FAE57', grassDark:'#4F8F45', tuft:'#4E8A42'};
function heights(g, X, Y, x, y){
  R(g, X, Y, T, T, TOP.rock);
  for (let i = 0; i < 9; i++){ const px = Math.floor(rnd(x,y,i+80)*15), py = Math.floor(rnd(x,y,i+90)*16); R(g, X+px, Y+py, 2, 1, i % 2 ? TOP.dark : TOP.light); }
  if (rnd(x,y,7) < .45){   // a crack
    const px = 3 + Math.floor(rnd(x,y,8)*10), py = 2 + Math.floor(rnd(x,y,9)*6);
    R(g, X+px, Y+py, 1, 5, TOP.crack); R(g, X+px+1, Y+py+4, 1, 3, TOP.crack); R(g, X+px+1, Y+py, 1, 4, TOP.light);
  }
  if (rnd(x,y,670) < .4){   // a tuft of grass
    const px = 2 + Math.floor(rnd(x,y,671)*10), py = 3 + Math.floor(rnd(x,y,672)*10);
    [[0,2],[1,1],[2,0],[3,1],[4,2]].forEach(([a, b]) => R(g, X+px+a, Y+py+b, 1, 1, TOP.grass)); R(g, X+px, Y+py+3, 5, 1, TOP.grassDark);
  }
  if (!isMass(x, y-1)){ R(g, X, Y, T, 1, FACE.crack); R(g, X, Y+1, T, 1, TOP.edge); }   // (off the map, it carries on)
  if (!isMass(x-1, y)){ R(g, X, Y, 1, T, FACE.side); R(g, X+1, Y, 1, T, TOP.edge); }
  if (!isMass(x+1, y)){ R(g, X+13, Y, 1, T, TOP.edge); R(g, X+14, Y, 1, T, FACE.foot); R(g, X+15, Y, 1, T, FACE.side); }
}
// Natural rock, as chunks round points scattered over it (each pixel belongs to the nearest), cw by ch pixels apart:
// how near this pixel is to its chunk's crack (d2 - d1: under 1 is on it), and which way from its chunk's middle it is.
function rockAt(px, py, cw, ch, k){
  const i0 = Math.floor(px / cw), j0 = Math.floor(py / ch);
  let d1 = 1e9, d2 = 1e9, sx = 0, sy = 0;
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++){
    const cx = (i + .15 + rnd(i, j, k) * .7) * cw, cy = (j + .15 + rnd(i, j, k + 1) * .7) * ch, d = Math.hypot((px - cx) / cw, (py - cy) / ch) * cw;
    if (d < d1){ d2 = d1; d1 = d; sx = px - cx; sy = py - cy; } else if (d < d2) d2 = d;
  }
  return {edge:d2 - d1, sx:sx / cw, sy:sy / ch};
}
// A square drawn a pixel at a time, but a row at a time: colours(row) gives that row's colour for each pixel along it
// (null: leave it as it is), and a run of the same colour along a row is drawn as one, the same pixels as one at a time
// but much quicker (the cliffs and banks, a pixel at a time, were the slowest thing to draw as you walked into a place
// on a phone: decided 6 November 2026, after the game stuttered cast to a TV).
function rowsOf(g, X, Y, colours){
  for (let row = 0; row < T; row++){
    const at = colours(row);
    let start = 0, last = null;   // (the run along this row so far: where it starts, and its colour)
    for (let c = 0; c <= T; c++){
      const col = c < T ? at(c) : null;
      if (col !== last){ if (last) R(g, X + start, Y + row, c - start, 1, last); start = c; last = col; }
    }
  }
}
function cliffFace(g, X, Y, x, y){
  const drop = dropOf(x, y), {up, dn, top, H, endL, endR} = drop, from = up ? null : dropLip(g, X, Y, x, y, drop);
  rowsOf(g, X, Y, row => {
    const fy = top + row, k = fy / (H - 1), col = mix(FACE.top, FACE.foot, k);   // lighter at the top, darker down to its foot
    const litEdge = mix(FACE.lit, col, k * .6), shaded = mix(col, FACE.crack, .35), lit = mix(col, FACE.lit, .3);
    return c => {
      if (!up && row < from[c]) return null;   // (the lip, above it)
      const fx = x*T + c, rock = rockAt(fx, y*T + row, 9, 7, 600), light = -(rock.sx * .6 + rock.sy);   // lit on its top and left, in shade on its bottom and right
      let here = rock.edge < 1.1 ? FACE.crack            // a crack between two chunks
        : rock.edge < 2.2 && light > 0 ? litEdge         // the lit edge of a chunk
        : light < -.35 ? shaded : light > .3 ? lit : col;
      if (rnd(fx, fy, 504) < .04) here = mix(here, FACE.crack, .45);   // pits in the rock
      if (endR && c >= 13) here = mix(here, FACE.side, [.25, .45, .7][c - 13]);   // turning the corner
      if (endL && c === 0) here = mix(here, FACE.side, .55);
      return here;
    };
  });
  for (let c = 0; c < T; c++){
    const fx = x*T + c;
    if (!up) R(g, X+c, Y+from[c], 1, 1, FACE.side);   // the shadow under the lip
    if (!dn){   // its foot, with grass growing at it
      R(g, X+c, Y+14, 1, 1, FACE.crack); R(g, X+c, Y+15, 1, 1, FACE.base);
      if (rnd(fx, y, 505) < .4) R(g, X+c, Y+13 + (rnd(fx, y, 506) < .5 ? 1 : 0), 1, 3, c % 3 ? '#4F9445' : '#5FA14F');
    }
  }
}
// A grassy bank between two terraces, as high as the cliffs beside it, that you can hop down (a ledge, however many
// squares high): blades of grass down it, darker towards its foot.
function bank(g, X, Y, x, y){
  const drop = dropOf(x, y), {up, dn, top, H} = drop, from = up ? null : dropLip(g, X, Y, x, y, drop);
  rowsOf(g, X, Y, row => {
    const fy = top + row, k = fy / (H - 1), col = mix(BANKS.top, BANKS.foot, k), blade = mix(col, BANKS.blade, .45 + k * .4);
    return c => {
      if (!up && row < from[c]) return null;   // (the lip, above it)
      const fx = x*T + c;
      return (fy + Math.floor(rnd(fx, 9, 510) * 6)) % 6 === 0 ? blade   // blades of grass, down the bank
        : rnd(fx, fy, 511) < .05 ? BANKS.tip : col;
    };
  });
  if (!dn){ R(g, X, Y+14, T, 1, BANKS.blade); R(g, X, Y+15, T, 1, BANKS.base); }   // its foot
}
// The shadow a drop casts on the ground at its foot, and rock on the ground to its right (drawn over that ground,
// whatever it is: drawTiles).
// In a season (js/seasons.js), a shadow the colour of the season's ground in shade, never a green one on golden grass or
// on the snow (decided 7 November 2026, after playing it).
const SHADOW = ['#1C3A1C55', '#1C3A1C38', '#1C3A1C1C'], SEASON_SHADOW = {autumn:['#3A2A1455', '#3A2A1438', '#3A2A141C'], winter:['#2A3A5A44', '#2A3A5A2C', '#2A3A5A16']};
function castShadow(g, X, Y, x, y){
  const shade = SEASON_SHADOW[drawSeason] || SHADOW;
  if (x > 0 && isMass(x-1, y) && !isMass(x, y) && tileAt(x, y).look !== 'steps') for (let r = 0; r < T; r++){
    const deep = 2 + (rnd(x, y*T + r, 508) < .5 ? 1 : 0);
    for (let c = 0; c <= deep; c++) R(g, X+c, Y+r, 1, 1, shade[Math.max(0, c - deep + 2)]);
  }
  if (!isDrop(x, y-1) || isDrop(x, y) || tileAt(x, y).look === 'steps') return;
  for (let c = 0; c < T; c++){
    const deep = 2 + (rnd(x*T + c, y, 507) < .5 ? 1 : 0);
    for (let r = 0; r <= deep; r++) R(g, X+c, Y+r, 1, 1, shade[Math.max(0, r - deep + 2)]);
  }
}
// Stone steps cut up a cliff or a bank, so you can see them climb from one level to the other: a few steps to a
// square, each a lit tread with its edge catching the light and a riser in shade under it, paler higher up; set into
// it between walls of rock, the ground above coming round the top of them, and the path going on below.
const STAIR = {tread:'#E4DDC9', treadLow:'#B8AF97', nose:'#F4EFE2', riser:'#9C9482', riserLow:'#736B5C', crease:'#5A5347'};
function stoneSteps(g, X, Y, x, y){
  const isSteps = (a, c) => tileAt(a, c).look === 'steps';
  let up = 0, dn = 0;
  while (isSteps(x, y - up - 1)) up++;
  while (isSteps(x, y + dn + 1)) dn++;
  const H = (up + dn + 1) * T, top = up * T, n = Math.round(H / 6), stepTop = i => Math.round(i * H / n);
  const wallL = isMass(x-1, y), wallR = isMass(x+1, y);
  for (let r = 0; r < T; r++){
    const fy = top + r, k = fy / (H - 1), i = Math.floor(fy * n / H), o = fy - stepTop(i), h = stepTop(i + 1) - stepTop(i);
    const col = o < h - 2 ? (o === h - 3 ? STAIR.nose : mix(STAIR.tread, STAIR.treadLow, k)) : o === h - 1 ? STAIR.crease : mix(STAIR.riser, STAIR.riserLow, k);
    R(g, X, Y+r, T, 1, col);
  }
  for (let i = 0; i < 4; i++) R(g, X + 3 + Math.floor(rnd(x,y,i+300)*10), Y + Math.floor(rnd(x,y,i+310)*16), 1, 1, '#A39B88');   // worn spots
  for (const [wall, c0, dir] of [[wallL, 0, 1], [wallR, 15, -1]]){   // the walls of rock either side, as the cliff's
    if (!wall) continue;
    for (let r = 0; r < T; r++){
      const k = (top + r) / (H - 1);
      R(g, X + c0, Y+r, 1, 1, FACE.side); R(g, X + c0 + dir, Y+r, 1, 1, mix(dir > 0 ? FACE.lit : FACE.top, FACE.foot, k));
      R(g, X + c0 + 2*dir, Y+r, 1, 1, mix(FACE.top, FACE.foot, k)); R(g, X + c0 + 3*dir, Y+r, 1, 1, STAIR.crease);   // (its shadow on the steps)
    }
    if (!up){   // the ground above coming round the top of the wall, with its lip
      const c1 = Math.min(c0, c0 + 3*dir);
      R(g, X + c1, Y, 4, 3, '#7CC46B'); R(g, X + c1, Y + 3, 4, 1, '#A9E08F'); R(g, X + c1, Y + 4, 4, 1, BANKS.top); R(g, X + c1, Y + 5, 4, 1, FACE.side);
    }
  }
}
// Flat stones across a brook, two to a square, a little out of line, each with its shadow in the water.
function steppingStones(g, X, Y, x, y){
  waterBase(g, X, Y, x, y);
  const k = rnd(x, y, 400) < .5 ? 2 : -2;
  for (const [cx, cy] of [[8 + k, 4], [8 - k, 12]]){
    oval(g, X+cx, Y+cy+1, 5, 3, '#2C6B9E');
    oval(g, X+cx, Y+cy, 5, 3, '#6F6B61'); oval(g, X+cx, Y+cy-1, 4, 2, '#B4AE9F'); R(g, X+cx-2, Y+cy-2, 2, 1, '#D2CCBE');
  }
}
// A stepping stone to hop onto (a legend's hop, js/world.js), one to a square: big, flat and round, a little low in its
// square, so the picture floating over it is clear of it, with its shadow in the water and a ripple round it.
function hopStone(g, X, Y, x, y){
  waterBase(g, X, Y, x, y);
  oval(g, X+8, Y+11, 7, 4, '#2C6B9E');
  oval(g, X+8, Y+10, 6, 4, '#6F6B61'); oval(g, X+8, Y+9, 5, 3, '#B4AE9F'); oval(g, X+7, Y+8, 3, 1, '#D2CCBE');
  R(g, X+1, Y+13, 3, 1, '#BFE8FA'); R(g, X+12, Y+13, 3, 1, '#BFE8FA');
}
// A few little mushrooms on the floor under the pines: one red with white spots, and two small brown ones.
function mushrooms(g, X, Y, x, y){
  const one = (cx, by, r, cap, spots) => {
    R(g, X+cx-1, Y+by-3, 2, 3, '#EFE3C8'); R(g, X+cx-1, Y+by-1, 2, 1, '#C9B88F');
    oval(g, X+cx, Y+by-4, r, Math.max(1, r-1), cap); R(g, X+cx-r+1, Y+by-5, 1, 1, '#FFFFFF80');
    if (spots){ R(g, X+cx-1, Y+by-5, 1, 1, '#FFFFFF'); R(g, X+cx+1, Y+by-4, 1, 1, '#FFFFFF'); }
  };
  const k = Math.floor(rnd(x, y, 410) * 4);
  one(5 + k, 9, 3, '#D9433A', true); one(11, 13, 2, '#9C6B3A', false); one(3, 15, 2, '#B98A55', false);
}
// A flat rock, worn smooth, at the top of a cliff (the lookout's), one rock across all its squares (its railing stands
// along its front edge): rounded at the corners, lit along the top and left and darker along the bottom and right, with
// a crack or two, in the grass.
const FLAT = ['slabs', 'railing'];
function slabs(g, X, Y, x, y){
  grass(g, X, Y, x, y);
  const flat = (a, c) => FLAT.includes(tileAt(a, c).look);
  let x0 = x, x1 = x, y0 = y, y1 = y;
  while (flat(x0 - 1, y)) x0--;
  while (flat(x1 + 1, y)) x1++;
  while (flat(x, y0 - 1)) y0--;
  while (flat(x, y1 + 1)) y1++;
  const w = (x1 - x0 + 1) * T - 2, h = (y1 - y0 + 1) * T - 1, rad = 5;   // the rock, from 1 in at the left, to the bottom of its squares
  for (let r = 0; r < T; r++) for (let c = 0; c < T; c++){
    const u = (x - x0) * T + c - 1, v = (y - y0) * T + r - 1;   // where this pixel is on the rock
    const cx = Math.max(rad - u, 0, u - (w - 1 - rad)), cy = Math.max(rad - v, 0, v - (h - 1 - rad)), d = Math.hypot(cx, cy);   // (outside its rounded corners?)
    if (u < 0 || v < 0 || u >= w || v >= h || d > rad + .5) continue;
    const edge = d > rad - .7 || u === 0 || v === 0 || u === w - 1 || v === h - 1;
    const px = x*T + c, py = y*T + r, plate = rockAt(px, py, 22, 18, 610), mottle = rnd(px >> 2, py >> 2, 562);
    let col = mix('#BDB7A9', '#A9A395', mottle * .8);
    if (edge) col = '#6F6B61';
    else if (u <= 1 || v <= 1) col = '#D6D1C4';                                      // lit edges
    else if (u >= w - 3 || v >= h - 3) col = '#958F81';                               // shaded edges
    else if (plate.edge < .9) col = '#8E887B';                                        // a crack between two plates
    else if (plate.edge < 1.9 && plate.sy < 0) col = '#CFCABD';
    else if (rnd(px, py, 560) < .05) col = '#A39D8F';
    else if (rnd(px >> 1, py >> 1, 564) < .025) col = '#9DB07A';                       // lichen
    R(g, X+c, Y+r, 1, 1, col);
  }
}
// Writing in the world is real Chinese, never made-up squiggles, so there's more for you to read (decided 21 October
// 2026): the school's sign (学校), the cave's stone tablet (水帘洞), the numbers on the blackboard, the archway into the
// pine wood (松林) and the gate of heaven in the lookout's view (南天门). Each character is drawn by hand in pixels ('#' is
// ink); writing something new needs its characters drawn here (a test checks).
const HANZI = {
  // the staff's writing, 如意金箍棒 一万三千五百斤 (Area 3, step 8: its numbers as small as the others, 一 三 五)
  '如': ["..#........", "..#........", "#####..####", ".#..#..#..#", ".#..#..#..#", "..#.#..#..#", "...#...#..#", "..#.#..####", ".#...#.....", "#.........."],
  '意': [".....#.....", "..#######..", "...#...#...", "###########", "..#######..", "..#.....#..", "..#######..", "..#.....#..", "..#######..", ".#..#...#..", "#...#..#.#.", "....#####.#"],
  '金': [".....#.....", "....#.#....", "..##...##..", "##.#####.##", ".....#.....", "..#######..", ".....#.....", "..#..#..#..", "...#.#.#...", ".....#.....", "###########"],
  '箍': [".#.....#...", "####..####.", "..#.....#..", ".#..#######", "####.#.....", ".#..#..#...", ".#..#.#####", "##..#.#.#.#", ".#..#.#.#.#", ".#..#...#..", "##..#######"],
  '棒': [".#.....#...", ".#..######.", "####...#...", ".#...#####.", "###.#######", ".#....#.#..", "##...#...#.", ".#..#.#.#.#", ".#...#####.", ".#.....#...", ".#..#######"],
  '万': ["#######", "..#....", "..#####", "..#...#", ".#....#", ".#....#", "#...##."],
  '千': ["....##.", ".###...", "...#...", "#######", "...#...", "...#...", "...#..."],
  '百': ["#######", "...#...", ".#####.", ".#...#.", ".#####.", ".#...#.", ".#####."],
  '斤': ["....##.", ".###...", ".#.....", ".######", ".#..#..", "#...#..", "#...#.."],
  // the palace gate's plaque, 龙宫 (Area 3, step 6)
  '龙': [".....#..#..", ".....#...#.", "###########", "....#.#....", "....#.#..#.", "...#..#.#..", "...#..##...", "..#...#....", ".#....#....", "#.....#...#", "......#####"],
  '宫': [".....#.....", "###########", "#.........#", "...#####...", "...#...#...", "...#####...", "....#......", "..#######..", "..#.....#..", "..#.....#..", "..#######.."],
  '学': [".#..#...#.", "..#..#.#..", "##########", "#........#", "..######..", "......#...", ".....#....", "##########", ".....#....", ".....#....", "...###...."],
  '校': ["..#....#...", "..#.....#..", "####.######", "..#...#..#.", ".###.#....#", ".##.#.#..#.", "#.#....##..", "..#....##..", "..#...#..#.", "..#..#....#", "..#.#......"],
  '水': ["....#....", "....#....", "....#..#.", "###.#.#..", "..#.##...", "..#.##...", ".#..#.#..", "#...#..#.", "...##...#"],
  '帘': ["....#....", "#########", "#..#.#..#", "..#...#..", ".#..#..#.", ".#######.", ".#..#..#.", ".#..#.##.", "....#...."],
  '洞': ["#..#######", ".#.#.....#", "...#.###.#", "#..#.....#", ".#.#.###.#", "...#.#.#.#", ".#.#.###.#", "#..#.....#", "#..#....##"],
  '一': [".......", ".......", ".......", "#######", ".......", ".......", "......."],
  '二': [".......", ".#####.", ".......", ".......", ".......", "#######", "......."],
  '三': [".#####.", ".......", ".......", "..###..", ".......", ".......", "#######"],
  '四': ["#######", "#.#.#.#", "#.#.#.#", "#.#.#.#", "##...##", "#.....#", "#######"],
  '五': ["#######", "..#....", "..#....", ".#####.", ".#...#.", ".#...#.", "#######"],
  '六': ["...#...", "....#..", "#######", ".......", "..#.#..", ".#...#.", "#.....#"],
  '七': ["..#....", "..#..##", "..###..", "###....", "..#....", "..#...#", "..#####"],
  '八': ["..#.#..", "..#.#..", "..#..#.", ".#...#.", ".#....#", "#.....#", "......."],
  '九': ["..#....", "..#....", "#####..", "..#.#..", "..#.#..", ".#..#.#", "#...###"],
  '十': ["...#...", "...#...", "...#...", "#######", "...#...", "...#...", "...#..."],
  '松': ["..#...#..#.", "..#...#...#", "####.#....#", "..#........", ".###...#...", ".##...#....", "#.#...#..#.", "..#..#....#", "..#..#####.", "..#........", "..#........"],
  '林': ["..#.....#..", "..#.....#..", "#####.#####", "..#.....#..", ".###...###.", ".##.#.##.#.", "#.#...#.#.#", "..#.....#..", "..#.....#..", "..#.....#..", "..#.....#.."],
  '南': ["...#...", "#######", "...#...", "#######", "#.#.#.#", "#.###.#", "#..#..#", "#.###.#", "#..#.##"],
  '天': [".#####.", "...#...", "...#...", "#######", "...#...", "...#...", "..#.#..", ".#...#.", "#.....#"],
  '门': [".#.....", "..#####", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#....##"],
};
// Writes text in HANZI's characters from X, Y, in ink: across, gap pixels apart, or down (each centred in the column).
function write(g, text, X, Y, ink, {gap = 1, down = false} = {}){
  const col = Math.max(...[...text].map(c => HANZI[c][0].length));
  for (const c of text){
    const rows = HANZI[c], x0 = down ? X + Math.round((col - rows[0].length) / 2) : X;
    rows.forEach((row, r) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') R(g, x0 + i, Y + r, 1, 1, ink); });
    if (down) Y += rows.length + gap; else X += rows[0].length + gap;
  }
}
function writtenSize(text, gap = 1, down = false){   // how wide and tall write() makes it: [w, h]
  const gs = [...text].map(c => HANZI[c]), across = gs.reduce((n, r) => n + r[0].length, 0) + gap * (gs.length - 1);
  const along = gs.reduce((n, r) => n + r.length, 0) + gap * (gs.length - 1);
  return down ? [Math.max(...gs.map(r => r[0].length)), along] : [across, Math.max(...gs.map(r => r.length))];
}
// The Water Curtain Cave: rock walls, a stone floor, and the troop's stone things.
function caveFloor(g, X, Y, x, y){
  R(g, X, Y, T, T, '#7D7262');
  for (let i = 0; i < 7; i++){ const px = Math.floor(rnd(x,y,i+300)*16), py = Math.floor(rnd(x,y,i+310)*16); R(g, X+px, Y+py, 1, 1, i % 2 ? '#8E836F' : '#6C6253'); }
}
function caveWall(g, X, Y, x, y){
  R(g, X, Y, T, T, '#4B4640'); R(g, X, Y+7, T, 1, '#3A3631'); R(g, X, Y+15, T, 1, '#3A3631');
  R(g, X+(y%2 ? 4 : 11), Y, 1, 7, '#3A3631'); R(g, X+(y%2 ? 11 : 4), Y+8, 1, 7, '#3A3631');
  R(g, X+1, Y+1, 5, 1, '#5E5850'); R(g, X+8, Y+9, 5, 1, '#5E5850');
  if (y + 1 < ROWS && tileAt(x, y+1).look !== 'caveWall') R(g, X, Y+13, T, 3, '#2E2B27');   // a shadow where it meets the floor
}
// The troop's stone things, outlined and lit from the top left, with a shadow on the floor.
const CAVE_OUT = '#2E2A26', STONE = '#BDB6A6', STONE_FRONT = '#857E71', STONE_LIGHT = '#DDD6C8', CAVE_SHADOW = '#5E5040';
function stoneBed(g, X, Y, x, y){   // a stone bed against the wall: straw, a leaf blanket and a stone pillow
  caveFloor(g, X, Y, x, y);
  R(g, X+1, Y+14, 14, 2, CAVE_SHADOW);
  R(g, X+2, Y-5, 12, 8, CAVE_OUT); R(g, X+3, Y-4, 10, 6, STONE); R(g, X+3, Y-4, 10, 1, STONE_LIGHT);   // the headboard, up against the wall
  R(g, X+1, Y+1, 14, 14, CAVE_OUT); R(g, X+2, Y+2, 12, 9, '#D6B35A'); R(g, X+2, Y+11, 12, 3, STONE_FRONT); R(g, X+2, Y+11, 12, 1, STONE);   // the frame and the straw
  for (let i = 0; i < 9; i++){ const px = 2 + Math.floor(rnd(x, y, i + 700) * 11), py = 2 + Math.floor(rnd(x, y, i + 710) * 8); R(g, X+px, Y+py, 2, 1, i % 2 ? '#B58F3E' : '#F0D68E'); }
  R(g, X+4, Y+2, 8, 4, CAVE_OUT); R(g, X+5, Y+2, 6, 3, '#EEE7D6'); R(g, X+5, Y+4, 6, 1, '#C9C2B2');            // the pillow
  R(g, X+2, Y+7, 12, 4, '#5E9A3E'); R(g, X+2, Y+7, 12, 1, '#8CC45A'); R(g, X+2, Y+10, 12, 1, '#3F6E2A');  // the leaf blanket
  [3, 7, 11].forEach(i => R(g, X+i, Y+8, 1, 1, '#A8D877'));
}
function stoneTable(g, X, Y, x, y){   // a big stone table, two squares by two, on two legs, with peaches and an apple on it
  caveFloor(g, X, Y, x, y);
  const is = (dx, dy) => tileAt(x+dx, y+dy).look === 'stoneTable';
  const tx = is(-1, 0) ? 16 : 0, ty = is(0, -1) ? 16 : 0;   // where this square is in the 32 x 32 table
  const px = (u, v, c) => { if (u >= tx && u < tx + 16 && v >= ty && v < ty + 16) R(g, X + u - tx, Y + v - ty, 1, 1, c); };
  for (let v = 0; v < 32; v++) for (let u = 0; u < 32; u++){
    const corner = (u < 3 || u > 28) && (v < 4 || (v > 17 && v < 25));
    let c = null;
    if (v >= 29 && v <= 31 && u >= 3 && u <= 28) c = CAVE_SHADOW;
    if (v >= 24 && v <= 29 && ((u >= 5 && u <= 9) || (u >= 22 && u <= 26))) c = u === 5 || u === 26 || v === 29 ? CAVE_OUT : u === 6 || u === 23 ? '#8E877A' : '#6F695E';   // the legs
    if (u >= 1 && u <= 30 && v >= 2 && v <= 24 && !corner) c = (v === 2 || v === 24 || u === 1 || u === 30) ? CAVE_OUT : v >= 20 ? (v === 20 ? STONE : STONE_FRONT) : v <= 4 ? STONE_LIGHT : (u * 7 + v * 3) % 23 === 0 ? '#A9A291' : STONE;
    if (c) px(u, v, c);
  }
  [[9, 9, '#F29B8F'], [13, 8, '#F7B3A5'], [21, 12, '#E8343C']].forEach(([cx, cy, c]) => {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5) px(cx + dx, cy + dy, dx * dx + dy * dy >= 4 ? CAVE_OUT : dx < 0 && dy < 0 ? '#FFFFFF' : c);
    px(cx, cy - 3, '#3E8A3E');
  });
}
// A stack of the troop's bowls in the cave, three high: white, with a blue band round each, as 碗's picture and the bowls on
// the feast's tables, which you fetch from here (decided 27 October 2026: they were big grey stone bowls, unlike either).
function bowlStack(g, X, Y, x, y){
  caveFloor(g, X, Y, x, y);
  oval(g, X+8, Y+14, 6, 1, CAVE_SHADOW);
  for (const by of [Y+14, Y+11, Y+8]) tableBowl(g, X+8, by);
}
function stoneTablet(g, X, Y, says){   // a stone tablet on a plinth, with what it says carved down it (the cave's name, 水帘洞): two squares tall, from its bottom square (X, Y)
  const [tw, th] = writtenSize(says, 1, true), w = tw + 6, L = X + 8 - Math.floor(w / 2), top = Y + 11 - (th + 3), h = Y + 11 - top;
  R(g, X-1, Y+15, 18, 1, CAVE_SHADOW);
  R(g, L + 1, top, w - 2, h, CAVE_OUT); R(g, L, top + 1, w, h - 1, CAVE_OUT);   // its outline, its top corners rounded
  R(g, L + 1, top + 1, w - 2, h - 1, STONE); R(g, L + 1, top + 1, 1, h - 1, STONE_LIGHT); R(g, L + w - 2, top + 1, 1, h - 1, STONE_FRONT);
  write(g, says, L + 3, top + 2, '#5E574C', {down: true});
  R(g, X-1, Y+11, 18, 4, CAVE_OUT); R(g, X, Y+12, 16, 2, STONE_FRONT); R(g, X, Y+12, 16, 1, STONE);   // the plinth, a little wider
}
// The mountain path's ground: long grass (the meadow's tall grass, a shade darker: wild animals live in it), banks
// (you hop down them), bushes and boulders along its edges, and a fallen tree.
function bush(g, X, Y, x, y){   // a low bush, its leaves in layers like the trees'
  grass(g, X, Y, x, y);
  groundShadow(g, X+8, Y+14, 7, 2);
  cloudLeaves(g, [[8, 11, 7, 3], [8, 7, 5, 3]], X, Y, x*7 + y*13);
}
function fallenTree(g, X, Y, x, y){
  grass(g, X, Y, x, y);
  R(g, X, Y + 6, T, 7, '#4A2C17'); R(g, X, Y + 7, T, 5, '#8A5A32'); R(g, X, Y + 7, T, 1, '#B98A55');
  for (let i = 2; i < 16; i += 5) R(g, X + i, Y + 9, 3, 1, '#6B4A2A');
  R(g, X + 11, Y + 6, 5, 7, '#4A2C17'); R(g, X + 12, Y + 7, 3, 5, '#D9B07A'); R(g, X + 13, Y + 9, 1, 1, '#8A5A32');   // its broken end
  R(g, X + 4, Y + 3, 1, 3, '#3E8A3E'); R(g, X + 3, Y + 2, 3, 1, '#5FA85A');   // a green shoot
}
// Ground marked out for building (a plot): bare earth, with string along its edges and a wooden stake at each corner.
// (What's built on it stands on the same earth: its edges are where the look changes.)
function plot(g, X, Y, x, y){
  R(g, X, Y, T, T, '#A8794A');
  for (let i = 0; i < 6; i++){ const px = Math.floor(rnd(x,y,i+900)*15), py = Math.floor(rnd(x,y,i+910)*15); R(g, X+px, Y+py, 2, 1, i % 2 ? '#93683F' : '#BD8E5C'); }
  plotString(g, X, Y, x, y);
}
function grassPlot(g, X, Y, x, y){ grass(g, X, Y, x, y); plotString(g, X, Y, x, y); }   // marked out on the grass, for a pen to graze in (the cow's)
// The string round a plot, along its edges, and a stake at each corner (inside: the looks inside the string; just its own,
// if not given).
function plotString(g, X, Y, x, y, inside = [tileAt(x, y).look]){
  const edge = (dx, dy) => !inside.includes(tileAt(x+dx, y+dy).look), up = edge(0, -1), down = edge(0, 1), left = edge(-1, 0), right = edge(1, 0);
  if (up) R(g, X, Y+1, T, 1, '#EFE6CF'); if (down) R(g, X, Y+14, T, 1, '#EFE6CF');
  if (left) R(g, X+1, Y, 1, T, '#EFE6CF'); if (right) R(g, X+14, Y, 1, T, '#EFE6CF');
  const stake = (sx, sy) => { R(g, X+sx, Y+sy-2, 2, 5, WOOD[1]); R(g, X+sx, Y+sy-2, 1, 5, WOOD[3]); R(g, X+sx, Y+sy-2, 2, 1, WOOD[0]); };
  if (up && left) stake(0, 1); if (up && right) stake(14, 1); if (down && left) stake(0, 12); if (down && right) stake(14, 12);
}
const PLOTS = ['plot', 'grassPlot', 'gardenBed'];   // ground marked out with stakes and string, as you watch (the markOut step)
// The troop's garden by the stream (chapter 1, planned 27 October 2026): its beds, dug and raked into rows, the string it was
// marked out with still round its edge, a stake at each corner; and what grows in it (GARDEN), such as melon vines.
const GARDEN = ['gardenBed', 'gardenVines', 'gardenMelon', 'trellis', 'trellisRipe', 'bananaHome', 'bananaHomeRipe'];
function gardenBed(g, X, Y, x, y){
  R(g, X, Y, T, T, '#6E4A2C');   // the earth, dug
  for (let r = 1; r < 16; r += 5) for (let i = 0; i < T; i++){   // its rows, earthed up into ridges (a little uneven)
    const j = rnd(x * T + i, y * 4 + r, 931) < .25 ? 1 : 0;
    R(g, X + i, Y + r + j, 1, 3 - j, '#94673F'); R(g, X + i, Y + r + j, 1, 1, '#B07E52'); R(g, X + i, Y + r + 3, 1, 1, '#523420');
  }
  for (let i = 0; i < 5; i++) R(g, X + Math.floor(rnd(x,y,i+930)*15), Y + Math.floor(rnd(x,y,i+940)*15), 1, 1, i % 2 ? '#C49268' : '#4A2E1A');   // clods
  plotString(g, X, Y, x, y, GARDEN);
}
// Watermelons: their vines sprawling over the ground, leaves and tendrils and little yellow flowers; and the melons
// themselves, big and striped. Wild in the melon field (on grass), and grown in the garden (on its beds).
function melonVines(g, X, Y, x, y){
  for (let i = 0; i < 5; i++){
    const cx = 1 + Math.floor(rnd(x, y, 500 + i) * 14), cy = 1 + Math.floor(rnd(x, y, 520 + i) * 14);
    oval(g, X + cx, Y + cy, 3, 2, '#2F6E2C'); oval(g, X + cx, Y + cy - 1, 2, 1, '#4E9A3F'); R(g, X + cx - 1, Y + cy - 2, 1, 1, '#7CC46B');
  }
  for (let i = 0; i < 10; i++){ const t = i / 9; R(g, X + Math.round(t * 15), Y + 8 + Math.round(Math.sin(t * 6 + x) * 3), 1, 1, '#3E7E34'); }   // a tendril
  if (rnd(x, y, 540) < .5) R(g, X + 3 + Math.floor(rnd(x, y, 541) * 9), Y + 3 + Math.floor(rnd(x, y, 542) * 9), 2, 2, '#F2D24A');   // a yellow flower
}
function melon(g, X, Y){
  oval(g, X + 8, Y + 14, 7, 2, 'rgba(0,0,0,.18)');
  oval(g, X + 8, Y + 9, 8, 6, '#123516'); oval(g, X + 8, Y + 9, 7, 5, '#5DB24E');
  for (const sx of [-5, -2, 1, 4]) for (let dy = -4; dy <= 4; dy++) R(g, X + 8 + sx + (Math.abs(dy) > 2 ? Math.sign(sx + .5) : 0), Y + 9 + dy, 2, 1, '#1F6A26');   // dark stripes
  R(g, X + 3, Y + 6, 3, 1, '#B8EBA0'); R(g, X + 3, Y + 7, 1, 1, '#B8EBA0');   // the light on it
  R(g, X + 8, Y + 2, 1, 2, '#6B4A2A');   // its stalk
}
// Grapes: a bunch of purple ones (cx, cy, its top left), and a vine hanging down a cliff's face, its leaves and bunches
// of grapes (the cliffs, where wild grapes grow).
function grapes(g, cx, cy){
  [[0,0],[2,0],[4,0],[1,2],[3,2],[2,4]].forEach(([a, b]) => { R(g, cx + a, cy + b, 2, 2, '#4A1F66'); R(g, cx + a, cy + b, 1, 1, '#8E55C2'); });
  R(g, cx + 2, cy - 2, 1, 2, '#5E7E2A');
}
function grapeCliff(g, X, Y, x, y){
  cliffFace(g, X, Y, x, y);
  leaves(g, [[4, 2, 4], [12, 4, 4], [7, 9, 4], [14, 12, 3], [3, 13, 3]], X, Y, x * 7 + y);
  for (let i = 0; i < 16; i += 3) R(g, X + 8 + Math.round(Math.sin(i / 3 + x) * 2), Y + i, 1, 2, '#4E6E25');   // the vine
  grapes(g, X + 2, Y + 6 + (x % 2) * 3); if ((x + y) % 2) grapes(g, X + 10, Y + 9);
}
// The hot spring valley: hot pools in the rock, blue-green, edged with rounded stones where they meet the grass, with wisps
// of steam over the water (the art review, decided 6 November 2026: a cream border all round made them swimming pools; the
// steam over them, and puffing out of the vents, is drawn as you play: drawSteam, js/draw.js); steam vents, crusted holes
// in the path; ferns.
function hotPool(g, X, Y, x, y){
  const pool = (a, b) => tileAt(a, b).look === 'hotPool', [up, down, left, right] = [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([a, b]) => !pool(x + a, y + b));
  R(g, X, Y, T, T, '#4FB3A9');
  for (let i = 0; i < 4; i++) R(g, X + Math.floor(rnd(x, y, i + 620) * 13), Y + Math.floor(rnd(x, y, i + 630) * 15), 3, 1, '#86D9CE');   // light on the water
  const stone = (cx, cy, rx, ry) => { blob(g, cx, cy + 1, rx, ry, '#4E4A42'); blob(g, cx, cy, rx, ry, '#8C867A'); blob(g, cx - 1, cy - 1, Math.max(1, rx - 2), Math.max(1, ry - 1), '#B3AC9E'); };
  if (up){ R(g, X, Y, T, 3, '#7CC46B'); R(g, X, Y + 3, T, 1, '#3E9E94'); }   // grass where it meets the ground, and the water's shaded edge
  if (down) R(g, X, Y + 13, T, 3, '#7CC46B');
  if (left){ R(g, X, Y, 3, T, '#7CC46B'); R(g, X + 3, Y, 1, T, '#3E9E94'); }
  if (right) R(g, X + 13, Y, 3, T, '#7CC46B');
  const n = (a, b, k) => Math.floor(rnd(x * 5 + a, y * 7 + b, 640 + k) * 3);   // (each stone a little out of line)
  if (up) for (let i = 0; i < 3; i++) stone(X + 3 + i * 5 + n(1, 0, i), Y + 3, 3, 2);   // and rounded stones along it
  if (down) for (let i = 0; i < 3; i++) stone(X + 3 + i * 5 + n(2, 0, i), Y + 13, 3, 2);
  if (left) for (let i = 0; i < 3; i++) stone(X + 3, Y + 3 + i * 5 + n(3, 0, i), 2, 3);
  if (right) for (let i = 0; i < 3; i++) stone(X + 13, Y + 3 + i * 5 + n(4, 0, i), 2, 3);
  if (rnd(x, y, 649) < .35) for (let k = 0; k < 2; k++){   // wisps of steam
    const sx = X + 4 + Math.floor(rnd(x, y, 650 + k) * 8), sy = Y + 5 + Math.floor(rnd(x, y, 660 + k) * 6);
    R(g, sx, sy, 1, 2, 'rgba(255,255,255,.55)'); R(g, sx + 1, sy - 2, 1, 2, 'rgba(255,255,255,.4)'); R(g, sx, sy - 4, 1, 2, 'rgba(255,255,255,.25)');
  }
}
function vent(g, X, Y, x, y){
  path(g, X, Y, x, y);
  oval(g, X + 8, Y + 9, 6, 3, '#E9DDB8'); oval(g, X + 8, Y + 9, 4, 2, '#C79A5A'); oval(g, X + 8, Y + 9, 2, 1, '#2E2620');
}
function fern(g, X, Y, x, y){
  grass(g, X, Y, x, y);
  for (const [dx, dy] of [[-6, -5], [6, -6], [-7, 1], [7, 0], [0, -8]]) for (let i = 1; i <= 6; i++){
    const px = X + 8 + Math.round(dx * i / 6), py = Y + 12 + Math.round(dy * i / 6 + (i * i) / 12);
    R(g, px, py, 1, 1, '#2E6E2E'); if (i % 2) R(g, px + (dx > 0 ? 0 : -1), py - 1, 2, 1, '#5DAE4E');
  }
}
// A long leaf, such as a banana plant's: a polygon filled pixel by pixel (polyFill), along a spine from (sx, sy) to (ex, ey),
// w wide at its widest, drooping at its tip; outlined, lit along one side, with its midrib.
// Each pixel whose middle is inside the polygon (an odd number of its edges crossing the row to the right of the middle)
// is filled; a row at a time, each run of them in one go: between the 1st and 2nd crossings, the 3rd and 4th… (the same
// pixels as testing every pixel on its own, which made a banana plant take a quarter of a second to draw on a phone).
function polyFill(g, pts, col){
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs));
  g.fillStyle = col;
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++){
    const py = y + .5, cross = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++){ const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > py) !== (yj > py)) cross.push((xj - xi) * (py - yi) / (yj - yi) + xi); }
    cross.sort((a, b) => a - b);
    for (let k = 0; k + 1 < cross.length; k += 2){   // the pixels x whose middle is at or past one crossing and before the next
      let a = Math.ceil(cross[k] - .5), b = Math.ceil(cross[k + 1] - .5) - 1;
      while (a + .5 < cross[k]) a++; while (a - .5 >= cross[k]) a--;            // (exactly as a pixel's own test would have it)
      while (b + 1.5 < cross[k + 1]) b++; while (b + .5 >= cross[k + 1]) b--;
      a = Math.max(a, x0); b = Math.min(b, x1);
      if (b >= a) g.fillRect(a, y, b - a + 1, 1);
    }
  }
}
function leafPts(sx, sy, ex, ey, w, droop = 0){
  const n = 12, dx = ex - sx, dy = ey - sy, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, a = [], b = [];
  for (let i = 0; i <= n; i++){
    const t = i / n, cx = sx + dx * t, cy = sy + dy * t + droop * t * t, hw = w * Math.sin(Math.PI * Math.min(1, .08 + t * .95));
    a.push([cx + nx * hw, cy + ny * hw]); b.unshift([cx - nx * hw, cy - ny * hw]);
  }
  return a.concat(b);
}
function bigLeaf(g, sx, sy, ex, ey, w, droop, dark = false){
  polyFill(g, leafPts(sx, sy, ex, ey, w + 1, droop), '#1F4A1C');
  polyFill(g, leafPts(sx, sy, ex, ey, w, droop), dark ? '#3E8A34' : '#4FA03F');
  polyFill(g, leafPts(sx, sy, ex, ey, w * .45, droop).slice(0, 13).concat([[ex, ey + droop]]), dark ? '#4FA03F' : '#74C25A');
  for (let i = 1; i < 12; i++){ const t = i / 12; R(g, Math.round(sx + (ex - sx) * t), Math.round(sy + (ey - sy) * t + droop * t * t), 1, 1, '#A6D877'); }
}
// A banana plant, two squares by two (its top left at X, Y), reaching up: a thick stem, huge paddle leaves arching out and
// drooping; and, with fruit, a bunch of bananas hanging under them, a dark red bud at its end. Planted in the garden, it
// comes up as you watch (stage 1, a shoot; 2, its stem and lower leaves; 3, the rest).
function bananaPlant(g, X, Y, stage, fruit){
  const cx = X + 16;
  if (stage === 1){ R(g, cx - 1, Y + 20, 3, 10, '#4E6E25'); bigLeaf(g, cx, Y + 22, cx - 9, Y + 15, 3, 2); bigLeaf(g, cx, Y + 21, cx + 9, Y + 14, 3, 2); return; }
  groundShadow(g, cx, Y + 29, 13, 3);
  bigLeaf(g, cx - 2, Y + 6, X - 14, Y + 2, 8, 11, true); bigLeaf(g, cx + 2, Y + 6, X + 46, Y + 4, 8, 11, true);
  R(g, cx - 3, Y + 4, 7, 26, '#4E6E25'); R(g, cx - 3, Y + 4, 2, 26, '#8FB04A'); R(g, cx + 2, Y + 4, 2, 26, '#3A5A1C');   // the stem
  if (stage >= 3){ bigLeaf(g, cx, Y + 4, X - 10, Y - 20, 9, 13); bigLeaf(g, cx, Y + 4, X + 42, Y - 18, 9, 13); bigLeaf(g, cx, Y + 3, cx + 4, Y - 30, 5, 4); }
  if (!fruit) return;
  R(g, cx + 5, Y + 6, 1, 12, '#5E7E2A');   // the bunch, hanging from under the leaves
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r >> 1); i++){ const bx = cx + 2 + i * 2, by = Y + 8 + r * 3; R(g, bx, by, 2, 3, '#E8C93A'); R(g, bx, by, 1, 2, '#FBE98A'); R(g, bx + 1, by + 2, 1, 1, '#8A6A1A'); }
  oval(g, cx + 5, Y + 22, 2, 3, '#5A1A2E'); R(g, cx + 4, Y + 20, 1, 2, '#8A2E4A');   // its bud
}
// The grapes' trellis in the garden, w wide and h rows deep: a row of posts with two wires along them in each of its rows
// (stage 1, the posts; 2, the wires), then the vines along the wires, leafy (3); ripe, bunches of grapes hanging from them.
// It stands within its own squares, so it never covers anyone on the row above.
function trellis(g, X, Y, w, h, stage, ripe){
  for (let r = 0; r < h; r++){
    const base = Y + r * T + 15, posts = [X + 2, X + Math.round(w / 2) - 1, X + w - 5];
    if (stage >= 3) R(g, X + 2, base - 1, w - 4, 2, 'rgba(0,0,0,.15)');   // the shade under the vines
    if (stage >= 1) for (const px of posts){ R(g, px, base - 14, 3, 14, WOOD[1]); R(g, px, base - 14, 1, 14, WOOD[3]); R(g, px + 2, base - 14, 1, 14, WOOD[0]); R(g, px - 1, base - 1, 5, 1, WOOD[0]); }
    if (stage >= 2) for (const wy of [base - 12, base - 6]) R(g, X + 2, wy, w - 4, 1, '#D8D2C0');   // the wires
    if (stage >= 3){
      for (let vx = X + 3; vx < X + w - 3; vx += 2) R(g, vx, base - 12 + Math.round(Math.sin(vx / 3 + r) * 1.5), 2, 1, '#4E6E25');   // the vine along the top wire
      leaves(g, [...Array(Math.floor((w - 8) / 8)).keys()].map(i => [7 + i * 8, r * T + 3 + (i % 2) * 2, 3]), X, Y, X + r);   // its leaves, in clumps along it
      for (const px of posts) for (let k = 2; k < 14; k += 3) R(g, px + 1 + Math.round(Math.sin(k + px) * 1.5), base - k, 1, 2, '#4E6E25');   // and up the posts
      if (ripe) for (let i = 0; i < Math.floor((w - 10) / 9); i++) grapes(g, X + 6 + i * 9 + (i % 2), Y + r * T + 8);
    }
  }
}
// The pine wood: its floor (grass a shade darker, strewn with fallen pine needles); what's left of a dry tree you've knocked
// down (a stump, its cut top showing the rings, chips round it); a small stone to pick up, by the stream; and what's left
// of a rock you've broken (small stones scattered about, walkable).
// The pine wood's floor under something small, or where something was (a stone picked up, a stump): grass where it's
// grassy round about (in the sunny glade), pine needles otherwise.
const GRASS_FLOOR = ['grass','tallGrass','redFlowers','yellowFlowers','whiteFlowers','pinkFlowers','blueFlowers','orangeFlowers'];
// The ground under a thing on the map (a boulder, a chopping block, a pebble, a rock): the ground it usually stands on,
// its kind (grass, the pine wood's floor, sand or a path), unless none of the squares beside it are that; then whatever
// ground most of them are, such as the mossy stone round the chopping blocks and the boulder in the immortal's cave, or
// the pine wood's floor round a boulder (decided 6 November 2026, after playing it: they stood on squares of grass).
// Looking past others of the same thing, as the human world's groundUnder (js/human.js) does; each area's looks add the
// grounds they have to GROUNDS.
const GROUNDS = {grass, path, sand, needles: woodFloor};
const PINE_FLOOR = ['needles', 'pine', 'deadPine', 'crackedRock', 'stump', 'pebble', 'rubble', 'mushrooms', 'archPost'];   // (things on the pine wood's floor)
const groundKind = l => GROUNDS[l] ? l : PINE_FLOOR.includes(l) ? 'needles' : GRASSY.includes(l) || GRASS_FLOOR.includes(l) || l === 'longGrass' ? 'grass' : null;
function onGround(g, X, Y, x, y, usual){
  const own = tileAt(x, y).look, votes = {};
  for (const [dx, dy, w] of [[0, 1, 3], [-1, 0, 2], [1, 0, 2], [0, -1, 1]]){   // (the square below it counting most)
    let k = 1; while (k < 8 && tileAt(x + dx * k, y + dy * k).look === own) k++;
    const kind = groundKind(tileAt(x + dx * k, y + dy * k).look);
    if (kind === usual || (usual === 'needles' && kind === 'grass')) return GROUNDS[usual](g, X, Y, x, y);   // its usual ground is beside it
    if (kind) votes[kind] = (votes[kind] || 0) + w;
  }
  (GROUNDS[Object.keys(votes).sort((a, c) => votes[c] - votes[a])[0]] || GROUNDS[usual])(g, X, Y, x, y);
}
function woodFloor(g, X, Y, x, y){
  const grassy = Object.values(DV).filter(([dx, dy]) => GRASS_FLOOR.includes(tileAt(x + dx, y + dy).look)).length;
  (grassy >= 2 ? grass : needles)(g, X, Y, x, y);
}
function needles(g, X, Y, x, y){
  R(g, X, Y, T, T, '#72B262');
  for (let i = 0; i < 9; i++){
    const px = Math.floor(rnd(x,y,i+940)*14), py = Math.floor(rnd(x,y,i+950)*15), c = ['#5E9A4E', '#A57A48', '#C29560'][i % 3];
    if (i % 3 === 0) R(g, X+px, Y+py, 1, 1, c);
    else if (rnd(x,y,i+960) < .5) R(g, X+px, Y+py, 2, 1, c);                    // a needle lying across
    else { R(g, X+px, Y+py, 1, 1, c); R(g, X+px+1, Y+py+1, 1, 1, c); }          // or aslant
  }
}
function stump(g, X, Y, x, y){
  onGround(g, X, Y, x, y, 'needles');
  oval(g, X+8, Y+13, 7, 1, ROCK_SHADOW);                                                              // its shadow
  R(g, X+2, Y+11, 13, 3, WOOD[0]); R(g, X+3, Y+11, 11, 2, WOOD[1]);                                   // roots, spreading out
  R(g, X+4, Y+7, 9, 6, WOOD[0]); R(g, X+5, Y+7, 7, 5, WOOD[1]); R(g, X+5, Y+7, 2, 5, WOOD[2]);       // the bark, lit on the left
  R(g, X+8, Y+9, 1, 3, WOOD[0]); R(g, X+10, Y+8, 1, 3, WOOD[0]);                                      // its furrows
  R(g, X+5, Y+4, 7, 1, WOOD[0]); R(g, X+4, Y+5, 9, 3, WOOD[0]); R(g, X+3, Y+6, 11, 1, WOOD[0]); R(g, X+5, Y+8, 7, 1, WOOD[0]);   // the cut top: its rim,
  R(g, X+5, Y+5, 7, 3, '#E2C08E'); R(g, X+4, Y+6, 9, 1, '#E2C08E');                                   // pale wood,
  R(g, X+7, Y+5, 3, 1, '#C49461'); R(g, X+7, Y+7, 3, 1, '#C49461'); dot(g, X+6, Y+6, '#C49461'); dot(g, X+10, Y+6, '#C49461'); dot(g, X+8, Y+6, WOOD[1]);   // and its rings
  R(g, X+1, Y+9, 2, 1, WOOD[4]); R(g, X+13, Y+14, 2, 1, WOOD[3]); dot(g, X+14, Y+3, WOOD[4]);         // chips
}
function pebble(g, X, Y, x, y){
  onGround(g, X, Y, x, y, 'needles');
  oval(g, X+8, Y+12, 5, 1, ROCK_SHADOW);
  oval(g, X+8, Y+9, 5, 3, GREY[0]); oval(g, X+8, Y+9, 4, 2, GREY[2]); R(g, X+5, Y+8, 4, 1, GREY[3]); dot(g, X+6, Y+7, GREY[4]); R(g, X+7, Y+11, 4, 1, GREY[1]);
  R(g, X+1, Y+13, 2, 2, GREY[1]); dot(g, X+1, Y+13, GREY[3]); R(g, X+13, Y+4, 2, 1, GREY[2]);
}
function rubble(g, X, Y, x, y){
  onGround(g, X, Y, x, y, 'needles');
  [[3, 9, 3, 2], [9, 11, 3, 2], [10, 5, 3, 2], [5, 4, 2, 1], [13, 9, 2, 1], [2, 13, 2, 1]].forEach(([px, py, w, h], i) => {
    R(g, X+px, Y+py+h, w, 1, ROCK_SHADOW); R(g, X+px, Y+py, w, h, i % 2 ? GREY[1] : GREY[2]); dot(g, X+px, Y+py, GREY[3]);
  });
}
// Inside the school (the classroom): wooden floorboards; its walls (dark wood round the edge, and the back wall's face:
// plaster, with a beam along the top and a wooden rail at the bottom); paper windows in it, and the blackboard, each one
// picture as big as its block (big objects), with chalk writing and a tray; the teacher's table and the pupils' desks
// (each as long as its row: a double desk is two squares), with books on them; and a red mat at the door.
const CLASS = {floor:'#C99A62', board:'#AF7F49', grain:'#D8AE78', wall:'#5C3D24', plaster:'#EDE3CC', chalk:'#2F4A3B'};
function classFloor(g, X, Y, x, y){
  R(g, X, Y, T, T, CLASS.floor);
  for (let r = 0; r < 4; r++){
    R(g, X, Y + r*4 + 3, T, 1, CLASS.board);
    const j = (x*7 + y*11 + r*5) % 16; R(g, X + j, Y + r*4, 1, 3, CLASS.board);   // where one board ends and the next begins
    R(g, X + (j + 9) % 15, Y + r*4 + 1, 2, 1, CLASS.grain);
  }
}
function classWall(g, X, Y, x, y){ R(g, X, Y, T, T, CLASS.wall); R(g, X, Y, T, 1, '#7A5232'); R(g, X, Y+15, T, 1, '#462E1B'); R(g, X+3+(x*5+y*3)%9, Y+4+(x+y)%7, 3, 1, '#4E3320'); }
const BACK_WALL = ['wallFace', 'blackboard', 'classWindow', 'timetable'];   // the back wall's looks: the blackboard and windows are on it
function wallFace(g, X, Y, x, y){   // (a beam along its top, and a rail along its bottom, where the wall ends)
  R(g, X, Y, T, T, CLASS.plaster);
  for (let i = 0; i < 3; i++) R(g, X + Math.floor(rnd(x,y,i+970)*15), Y + 2 + Math.floor(rnd(x,y,i+980)*11), 1, 1, '#E0D3B6');
  if (!BACK_WALL.includes(tileAt(x, y-1).look)){ R(g, X, Y, T, 3, '#6B4A2A'); R(g, X, Y+3, T, 1, '#4A2C17'); }
  if (!BACK_WALL.includes(tileAt(x, y+1).look)){ R(g, X, Y+12, T, 4, '#8A5A32'); R(g, X, Y+12, T, 1, '#A87A45'); }
}
function classWindow(g, o){   // a paper window in the back wall, as tall as its block: the sky through it, and a lattice
  const X = o.x*T + 2, Y = o.y*T + 5, w = o.w*T - 4, h = o.h*T - 12;
  R(g, X, Y, w, h, '#6B4A2A'); R(g, X+1, Y+1, w-2, h-2, '#BFE3F5'); R(g, X+1, Y+1, w-2, Math.round(h / 3), '#DDF1FA');
  for (let i = 4; i < w - 1; i += 4) R(g, X+i, Y+1, 1, h-2, '#8A5A32');
  for (let j = 5; j < h - 1; j += 5) R(g, X+1, Y+j, w-2, 1, '#8A5A32');
  dot(g, X+2, Y+2, '#FFFFFF');
}
function blackboard(g, o){   // the blackboard, as big as its block: a wooden frame, the numbers in chalk, and a tray with chalk
  const X = o.x*T, Y = o.y*T + 4, w = o.w*T, h = o.h*T - 10;
  R(g, X, Y, w, h, '#7A5230'); R(g, X+2, Y+2, w-4, h-4, CLASS.chalk);
  const [nw, nh] = writtenSize('一二三四五六七八九十', 3);
  write(g, '一二三四五六七八九十', X + Math.round((w - nw) / 2), Y + Math.round((h - nh) / 2), '#E8F0E8', {gap: 3});   // the numbers, in the middle
  R(g, X+1, Y+h, w-2, 2, '#5A3A20'); R(g, X + Math.round(w * .7), Y+h-1, 3, 1, '#FFFFFF'); R(g, X + Math.round(w * .3), Y+h-1, 2, 1, '#F4D0D0');   // the tray, with chalk
}
// The timetable on the classroom wall (the lesson series, js/timetable.js), like a sticker chart, with no writing: a row
// for each subject, its little picture (its icon: dots for counting, paint, a runner), then a gold star for each lesson
// done, a green square round the one that's ready, and grey for the rest. The card says it all in words.
const STAR = ["..#..", ".###.", "#####", ".###.", ".#.#."];
const CHART_ICONS = {
  dots: (g, x, y) => [[0,4],[2,2],[2,4],[4,0],[4,2],[4,4]].forEach(([a, b]) => R(g, x + a, y + b, 1, 1, '#1E2B26')),   // dots, 1 2 3
  paint: (g, x, y) => [['#E04A3A', 0, 3], ['#F2C230', 2, 1], ['#3E7FD0', 4, 3]].forEach(([c, a, b]) => R(g, x + a, y + b, 2, 2, c)),   // blobs of paint
  runner: (g, x, y) => { const c = '#8A5A32'; R(g, x + 2, y, 2, 2, c); R(g, x + 2, y + 2, 1, 2, c); R(g, x + 1, y + 4, 1, 1, c); R(g, x + 3, y + 4, 1, 1, c); R(g, x, y + 2, 2, 1, c); R(g, x + 3, y + 2, 2, 1, c); }   // a little runner
};
function timetableChart(g, o){
  const X = o.x*T, Y = o.y*T, x0 = X + Math.round((o.w*T - 46) / 2), y0 = Y + 2, w = 46, h = 29;
  R(g, x0 + 1, y0 + h, w - 2, 2, 'rgba(0,0,0,.18)');                          // its shadow on the wall
  R(g, x0, y0, w, h, '#5A3A22'); R(g, x0 + 1, y0 + 1, w - 2, h - 2, '#8A5A32');   // its wooden frame
  R(g, x0 + 2, y0 + 2, w - 4, h - 4, '#F4EEDC');                                  // the paper
  R(g, x0 + 2, y0 + 2, w - 4, 3, '#C0392B');                                      // a red band along its top
  R(g, x0 + 22, Y, 2, 3, '#3A2A1E');                                              // the peg it hangs on
  chartRows().slice(0, 3).forEach((r, i) => {
    const ry = y0 + 6 + i * 7, ix = x0 + 3;
    if (i) R(g, x0 + 2, ry - 1, w - 4, 1, '#DCCFAE');                             // a line between the rows
    if (CHART_ICONS[r.icon]) CHART_ICONS[r.icon](g, ix, ry);
    for (let k = 0; k < r.n && k < 7; k++){
      const cx = x0 + 10 + k * 5, cy = ry;
      if (k < r.done) STAR.forEach((row, b) => [...row].forEach((ch, a) => { if (ch === '#') R(g, cx + a, cy + b, 1, 1, '#E3A51C'); }));
      else if (k === r.done && r.ready){ R(g, cx, cy, 5, 5, '#2E7A57'); R(g, cx + 1, cy + 1, 3, 3, '#F4EEDC'); }
      else R(g, cx + 1, cy + 1, 3, 3, '#CFC6AE');
    }
  });
}
function classTable(g, X, Y, x, y, top, front, book){   // a table as long as its row (the teacher's, or a pupils' desk)
  classFloor(g, X, Y, x, y);
  const me = tileAt(x, y).look, left = tileAt(x-1, y).look !== me, right = tileAt(x+1, y).look !== me;
  const L = X + (left ? 1 : 0), w = T - (left ? 1 : 0) - (right ? 1 : 0);
  R(g, X, Y+14, T, 2, '#9C7246');                                                                        // its shadow
  if (left) R(g, X+2, Y+11, 2, 4, '#5A3A20'); if (right) R(g, X+12, Y+11, 2, 4, '#5A3A20');              // legs
  R(g, L, Y+4, w, 7, '#4A2C17'); R(g, L, Y+5, w, 4, top); R(g, L, Y+5, w, 1, mix(top, '#FFFFFF', .3)); R(g, L, Y+9, w, 2, front);   // its top and front
  if (book) book(g, X, Y, x, y);
}
const teacherTable = (g, X, Y, x, y) => classTable(g, X, Y, x, y, '#A87444', '#7A5230', (g, X, Y, x, y) => {
  if (x % 2){ R(g, X+4, Y+4, 7, 2, '#3F8FCB'); R(g, X+5, Y+3, 6, 1, '#C0392B'); R(g, X+4, Y+2, 6, 1, '#E8E0C8'); }   // a pile of books
  else { R(g, X+6, Y+3, 4, 4, '#E8E0C8'); R(g, X+6, Y+3, 4, 1, '#FFFFFF'); }                                    // a cup
});
const desk = (g, X, Y, x, y) => classTable(g, X, Y, x, y, '#D2A46A', '#9C6E3E', (g, X, Y) => {
  R(g, X+4, Y+5, 8, 3, '#F4F0E4'); R(g, X+8, Y+5, 1, 3, '#B8AE98'); R(g, X+5, Y+6, 2, 1, '#9C9484'); R(g, X+10, Y+6, 1, 1, '#9C9484');   // an open book
});
function doorMat(g, X, Y, x, y){ classFloor(g, X, Y, x, y); R(g, X+1, Y+3, 14, 12, '#7A1F1A'); R(g, X+2, Y+4, 12, 10, '#B0352C'); R(g, X+4, Y+6, 8, 6, '#C9483C'); }
// Tall flowers (the bees' valley's, where its bees and wasps hide): big blossoms on tall stems, over leaves like long grass's,
// so they look nothing like a bed of low flowers.
const TALL_BLOOMS = [['#F48FB1', '#FFD3E2'], ['#FFFFFF', '#FFF6C8'], ['#F7D23E', '#FFF0A0'], ['#F28C28', '#FFC48A'], ['#B98AE8', '#E2CCFF']];
function tallFlowers(g, X, Y, x, y){
  tall(g, X, Y, x, y, ['#4C9A48', '#22602C', '#7FC86E']);
  [[3, 2], [10, 1], [6, 8], [12, 9]].forEach(([a, c], i) => {
    if (rnd(x, y, i + 90) < .12) return;
    const [col, lit] = TALL_BLOOMS[Math.floor(rnd(x, y, i + 95) * TALL_BLOOMS.length)];
    R(g, X+a+1, Y+c+2, 1, 5, '#2B6A33');                                                   // its stem
    R(g, X+a-1, Y+c, 5, 3, '#1E4A24'); R(g, X+a, Y+c-1, 3, 5, '#1E4A24');                 // (its outline)
    R(g, X+a, Y+c, 3, 3, col); R(g, X+a-1, Y+c+1, 5, 1, col); R(g, X+a+1, Y+c-1, 1, 5, col);   // its petals
    R(g, X+a, Y+c, 1, 1, lit); R(g, X+a+1, Y+c+1, 1, 1, '#D9962B');                      // lit, and its middle
  });
}
// A bed of low flowers all of one colour (cols: two shades of it), thicker than the meadow's flowers.
function colourBed(g, X, Y, x, y, cols){
  grass(g, X, Y, x, y);
  [[3,3],[10,2],[6,8],[13,9],[2,12],[9,13]].forEach(([a, c], i) => flower(g, X + a + Math.floor(rnd(x, y, i + 300) * 3) - 1, Y + c + (i % 2), cols[i % cols.length]));
}
function flower(g, X, Y, col){ R(g, X, Y+3, 1, 2, '#3E8A3E'); R(g, X-1, Y, 3, 1, col); R(g, X, Y-1, 1, 3, col); R(g, X, Y, 1, 1, '#FFE07A'); }
function flowers(g, X, Y, x, y, col){ grass(g, X, Y, x, y); flower(g, X+4, Y+4, col); flower(g, X+11, Y+7, col); flower(g, X+6, Y+11, col); }   // three of one colour on the grass
function flowerBed(g, X, Y, x, y){   // flowers planted in a bed of earth, red, yellow and white, in two rows (beds side by side join up)
  grass(g, X, Y, x, y);
  R(g, X, Y+8, 16, 7, '#7A5230'); R(g, X, Y+8, 16, 1, '#946640'); R(g, X, Y+14, 16, 1, '#5E3E22');   // the earth
  R(g, X+1, Y+12, 2, 1, '#674426'); R(g, X+11, Y+13, 2, 1, '#674426');                               // (lumps of it)
  [[2, 5, '#E8343C'], [7, 4, '#F7D23E'], [12, 5, '#FFFFFF']].forEach(([fx, fy, c]) => flower(g, X+fx, Y+fy, c));   // the back row
  [[4, 9, '#FFFFFF'], [9, 10, '#E8343C'], [14, 9, '#F7D23E']].forEach(([fx, fy, c]) => flower(g, X+fx, Y+fy, c));   // and the front
}
// How each look is painted. Each area's legend picks a look for each map letter.
const LOOKS = {
  grass:     (g,X,Y,x,y) => grass(g,X,Y,x,y),
  sandTrack: (g,X,Y,x,y) => grass(g,X,Y,x,y), bigDrum: (g,X,Y,x,y) => grass(g,X,Y,x,y), banner: (g,X,Y,x,y) => grass(g,X,Y,x,y),   // the sports ground's things, on grass (each drawn as an object)
  plumPoles: (g,X,Y,x,y) => grass(g,X,Y,x,y), stoneLock: (g,X,Y,x,y) => grass(g,X,Y,x,y), weaponRack: (g,X,Y,x,y) => grass(g,X,Y,x,y),
  path:      (g,X,Y,x,y) => path(g,X,Y,x,y),
  tallGrass: (g,X,Y,x,y) => tall(g,X,Y,x,y),
  woodGrass: (g,X,Y,x,y) => tall(g,X,Y,x,y,WOOD_TALL),   // tall grass on the pine wood's floor (not grass under it: GRASS_FLOOR)
  // flowers, each square all one colour (decided 26 October 2026: A at one shows its colour, such as 红色的花, a red flower,
  // so a square of mixed colours couldn't say which), the same colours as the bees' valley's beds
  redFlowers:    (g,X,Y,x,y) => flowers(g,X,Y,x,y,'#E8343C'),
  yellowFlowers: (g,X,Y,x,y) => flowers(g,X,Y,x,y,'#F7D23E'),
  whiteFlowers:  (g,X,Y,x,y) => flowers(g,X,Y,x,y,'#FFFFFF'),
  pinkFlowers:   (g,X,Y,x,y) => flowers(g,X,Y,x,y,'#F48FB1'),
  blueFlowers:   (g,X,Y,x,y) => flowers(g,X,Y,x,y,'#4F8FE8'),
  orangeFlowers: (g,X,Y,x,y) => flowers(g,X,Y,x,y,'#F28C28'),
  flowerBed:     (g,X,Y,x,y) => flowerBed(g,X,Y,x,y),   // flowers planted in a bed (the ones you brought the big monkey)
  // trees, the fruit trees, your stone, the rocks and the stall: just the ground here; they're big objects (OBJECT_ART, below)
  tree:      (g,X,Y,x,y) => grass(g,X,Y,x,y),
  peachTree: (g,X,Y,x,y) => grass(g,X,Y,x,y),
  appleTree: (g,X,Y,x,y) => grass(g,X,Y,x,y),
  durianTree: (g,X,Y,x,y) => grass(g,X,Y,x,y),
  rocks:     (g,X,Y,x,y) => path(g,X,Y,x,y),
  stone:     (g,X,Y,x,y) => grass(g,X,Y,x,y),
  sign:      (g,X,Y,x,y) => { grass(g,X,Y,x,y); g.drawImage(SPR.sign,X,Y); },
  stall:     (g,X,Y,x,y) => grass(g,X,Y,x,y),
  stallEmpty:(g,X,Y,x,y) => grass(g,X,Y,x,y),        // the meadow's stall, once the 老板 has moved to the home ground
  shop:      (g,X,Y,x,y) => grass(g,X,Y,x,y),        // his new shop there: a big object (OBJECT_ART), on grass
  fishTable: (g,X,Y,x,y) => grass(g,X,Y,x,y),        // the feast's fish, on a stone table of its own
  fishTableShrimp: (g,X,Y,x,y) => grass(g,X,Y,x,y),  // and a bowl of shrimp in front of it
  crabTable: (g,X,Y,x,y) => grass(g,X,Y,x,y),        // the feast's crab, on a stone table of its own
  post:      (g,X,Y,x,y) => { grass(g,X,Y,x,y); R(g,X+4,Y+14,8,2,'#5DA651'); g.drawImage(SPR.post,X,Y); },   // the practice post, one square
  longGrass: (g,X,Y,x,y) => tall(g,X,Y,x,y,LONG),
  bush:      (g,X,Y,x,y) => bush(g,X,Y,x,y),
  plot:      (g,X,Y,x,y) => plot(g,X,Y,x,y),   // ground marked out for building
  grassPlot: (g,X,Y,x,y) => grassPlot(g,X,Y,x,y),   // or grass, marked out for a pen (where the grass stays)
  gardenBed: (g,X,Y,x,y) => gardenBed(g,X,Y,x,y),   // or the troop's garden, its beds dug
  gardenVines: (g,X,Y,x,y) => { gardenBed(g,X,Y,x,y); melonVines(g,X,Y,x,y); },   // melons growing in it
  melonVines: (g,X,Y,x,y) => { grass(g,X,Y,x,y); melonVines(g,X,Y,x,y); },        // wild watermelons' vines, in the melon field
  melon:     (g,X,Y,x,y) => { grass(g,X,Y,x,y); melonVines(g,X,Y,x,y); melon(g,X,Y); },   // and a melon on them
  grapeCliff: (g,X,Y,x,y) => grapeCliff(g,X,Y,x,y),                                 // wild grapes hanging down a cliff
  trellis:   (g,X,Y,x,y) => gardenBed(g,X,Y,x,y),                                   // the garden's beds under the grapes' trellis (a big object)
  hotPool:   (g,X,Y,x,y) => hotPool(g,X,Y,x,y),                                     // the hot spring valley's pools,
  vent:      (g,X,Y,x,y) => vent(g,X,Y,x,y),                                        // its steam vents,
  fern:      (g,X,Y,x,y) => fern(g,X,Y,x,y),                                        // its ferns,
  bananaPlant: (g,X,Y,x,y) => grass(g,X,Y,x,y),                                     // and the grass under its banana plants (big objects)
  bananaHome: (g,X,Y,x,y) => gardenBed(g,X,Y,x,y),                                  // and the garden's beds under the troop's
  // ripe in the garden (8 questions after they're planted): a melon on its vines; the trellis and the banana plants are
  // big objects, their grapes and bananas hanging from them
  gardenMelon: (g,X,Y,x,y) => { gardenBed(g,X,Y,x,y); melonVines(g,X,Y,x,y); melon(g,X,Y); },
  trellisRipe: (g,X,Y,x,y) => gardenBed(g,X,Y,x,y),
  bananaHomeRipe: (g,X,Y,x,y) => gardenBed(g,X,Y,x,y),
  // the feast's table for the garden's fruit, a square at a time (OBJECT_ART), on the grass
  fruitTableL: (g,X,Y,x,y) => grass(g,X,Y,x,y), fruitTableM: (g,X,Y,x,y) => grass(g,X,Y,x,y), fruitTableR: (g,X,Y,x,y) => grass(g,X,Y,x,y),
  fruitTableMelon: (g,X,Y,x,y) => grass(g,X,Y,x,y), fruitTableGrapes: (g,X,Y,x,y) => grass(g,X,Y,x,y), fruitTableBananas: (g,X,Y,x,y) => grass(g,X,Y,x,y),
  frame:     (g,X,Y,x,y) => plot(g,X,Y,x,y),   // the school's frame going up on its plot: a big object (OBJECT_ART), on the plot's earth
  needles:   (g,X,Y,x,y) => woodFloor(g,X,Y,x,y),   // the pine wood's floor (grass in a sunny glade)
  pine:      (g,X,Y,x,y) => woodFloor(g,X,Y,x,y),   // a pine, a dead one and a cracked rock: big objects, on the pine wood's floor
  deadPine:  (g,X,Y,x,y) => woodFloor(g,X,Y,x,y),
  crackedRock:(g,X,Y,x,y) => woodFloor(g,X,Y,x,y),
  stump:     (g,X,Y,x,y) => stump(g,X,Y,x,y),
  pebble:    (g,X,Y,x,y) => pebble(g,X,Y,x,y),
  rubble:    (g,X,Y,x,y) => rubble(g,X,Y,x,y),
  school:    (g,X,Y,x,y) => grass(g,X,Y,x,y),   // the school, built on its plot: a big object (OBJECT_ART), on grass (no string or stakes round it any more)
  feastTable:(g,X,Y,x,y) => grass(g,X,Y,x,y),   // the big table for the feast: a big object (OBJECT_ART), on grass
  hollowLog: (g,X,Y,x,y) => woodFloor(g,X,Y,x,y),  // a hollow pine fallen along the dark pines' gully: a big object (OBJECT_ART), on the needles
  feastTableBare:(g,X,Y,x,y) => grass(g,X,Y,x,y),    // as it's first set out, peaches and apples piled on it (OBJECT_ART),
  feastTableBowls:(g,X,Y,x,y) => grass(g,X,Y,x,y),   // with the bowls from the cave on it, and then (feastTable) its chopsticks
  milkTableBare:(g,X,Y,x,y) => grass(g,X,Y,x,y),     // the feast's second table, as it's first set out, bare
  stoneStool:(g,X,Y,x,y) => grass(g,X,Y,x,y),   // a stone stool beside it (OBJECT_ART), on grass
  classFloor:(g,X,Y,x,y) => classFloor(g,X,Y,x,y),   // inside the school
  classWall: (g,X,Y,x,y) => classWall(g,X,Y,x,y),
  wallFace:  (g,X,Y,x,y) => wallFace(g,X,Y,x,y),
  certificate: (g,X,Y,x,y) => { wallFace(g,X,Y,x,y);   // your certificate on the classroom wall, once you've passed the exam: paper in a red frame, a gold star, a red seal (no writing)
    R(g, X+2, Y+1, 12, 11, '#8A2A20'); R(g, X+3, Y+2, 10, 9, '#FBF5E2'); R(g, X+3, Y+2, 10, 1, '#FFFFFF');
    [[7, 3], [6, 4], [7, 4], [8, 4], [5, 5], [6, 5], [7, 5], [8, 5], [9, 5], [6, 6], [7, 6], [8, 6], [6, 7], [8, 7]].forEach(([dx, dy]) => R(g, X+dx, Y+dy, 1, 1, '#E3A51C'));
    R(g, X+10, Y+8, 2, 2, '#C0303A'); R(g, X+4, Y+9, 3, 1, '#C9BFA4'); },
  classWindow:(g,X,Y,x,y) => wallFace(g,X,Y,x,y),   // a window and the blackboard: big objects on the back wall
  blackboard:(g,X,Y,x,y) => wallFace(g,X,Y,x,y),
  timetable:(g,X,Y,x,y) => wallFace(g,X,Y,x,y),   // the timetable, a chart on the back wall
  teacherTable:(g,X,Y,x,y) => teacherTable(g,X,Y,x,y),
  desk:      (g,X,Y,x,y) => desk(g,X,Y,x,y),
  doorMat:   (g,X,Y,x,y) => doorMat(g,X,Y,x,y),
  boulder:   (g,X,Y,x,y) => { onGround(g,X,Y,x,y,'grass'); boulder(g, X+8, Y+15, 6, 6, (x + y) % 2 === 0); },   // a boulder by the path
  log:       (g,X,Y,x,y) => fallenTree(g,X,Y,x,y),
  caveFloor: (g,X,Y,x,y) => caveFloor(g,X,Y,x,y),
  caveWall:  (g,X,Y,x,y) => caveWall(g,X,Y,x,y),
  stoneBed:  (g,X,Y,x,y) => stoneBed(g,X,Y,x,y),
  stoneTable:(g,X,Y,x,y) => stoneTable(g,X,Y,x,y),
  bowlStack: (g,X,Y,x,y) => bowlStack(g,X,Y,x,y),
  tablet:    (g,X,Y,x,y) => caveFloor(g,X,Y,x,y),   // (the stone tablet is a big object, taller than its square: OBJECT_ART)
  curtain:   (g,X,Y,x,y) => { R(g,X,Y,T,T,'#8FD0EE'); },   // the falling water is animated in js/draw.js

  steps:     (g,X,Y,x,y) => stoneSteps(g,X,Y,x,y),   // stone steps up a cliff or a bank
  cliffFace: (g,X,Y,x,y) => cliffFace(g,X,Y,x,y),    // a cliff, two squares high: between two terraces, or the front of the rock
  bank:      (g,X,Y,x,y) => bank(g,X,Y,x,y),         // a grassy bank, as high, that you hop down
  heights:   (g,X,Y,x,y) => heights(g,X,Y,x,y),      // the top of the rock, seen from above
  slabs:     (g,X,Y,x,y) => slabs(g,X,Y,x,y),        // a stone platform (the lookout's)
  railing:   (g,X,Y,x,y) => slabs(g,X,Y,x,y),        // its railing stands on it (a big object: OBJECT_ART)
  steppingStones:(g,X,Y,x,y) => steppingStones(g,X,Y,x,y),   // flat stones across a brook, to step on
  hopStone:(g,X,Y,x,y) => hopStone(g,X,Y,x,y),   // a stepping stone to hop onto, one to a square
  mushrooms: (g,X,Y,x,y) => { woodFloor(g,X,Y,x,y); mushrooms(g,X,Y,x,y); },   // little mushrooms under the pines
  archway:   (g,X,Y,x,y) => path(g,X,Y,x,y),        // the way through an archway (the archway itself is a big object: OBJECT_ART)
  archPost:  (g,X,Y,x,y) => woodFloor(g,X,Y,x,y),   // an archway's pillar, beside the way through (a big object)
  stoneTower:(g,X,Y,x,y) => path(g,X,Y,x,y),        // the little monkeys' tower of stones, on sandy ground (animated in js/draw.js)
  tallFlowers:(g,X,Y,x,y) => tallFlowers(g,X,Y,x,y), // tall flowers, where the bees' valley's bees and wasps hide
  redBed:    (g,X,Y,x,y) => colourBed(g,X,Y,x,y,['#E8343C', '#F05A5F']),   // the valley's beds of flowers, each its own colour (just to look at)
  yellowBed: (g,X,Y,x,y) => colourBed(g,X,Y,x,y,['#F7D23E', '#FBE27A']),
  whiteBed:  (g,X,Y,x,y) => colourBed(g,X,Y,x,y,['#FFFFFF', '#EDEDED']),
  pinkBed:   (g,X,Y,x,y) => colourBed(g,X,Y,x,y,['#F48FB1', '#F7A9C4']),
  blueBed:   (g,X,Y,x,y) => colourBed(g,X,Y,x,y,['#4F8FE8', '#7FB0F2']),
  orangeBed: (g,X,Y,x,y) => colourBed(g,X,Y,x,y,['#F28C28', '#F7A54E']),
  hollowTree:(g,X,Y,x,y) => grass(g,X,Y,x,y),        // the queen bee's old hollow tree: a big object (OBJECT_ART), on grass
  hive:      (g,X,Y,x,y) => grass(g,X,Y,x,y),        // the bees' hive at the home ground: a big object (OBJECT_ART), on grass
  feastTableHoney:(g,X,Y,x,y) => grass(g,X,Y,x,y),   // the feast's table once its third bowl has honey in it (OBJECT_ART)
  milkTableEmpty:(g,X,Y,x,y) => grass(g,X,Y,x,y),    // the feast's second table, its bowls empty (OBJECT_ART), and then
  milkTable: (g,X,Y,x,y) => grass(g,X,Y,x,y),        // with the cow's milk on it,
  milkTableYog:(g,X,Y,x,y) => grass(g,X,Y,x,y),      // with yoghurt too,
  milkTableCheese:(g,X,Y,x,y) => grass(g,X,Y,x,y),   // and cheese
  pen:       (g,X,Y,x,y) => grass(g,X,Y,x,y),        // the cow's pen at the home ground: a big object (OBJECT_ART), on grass,
  penGround: (g,X,Y,x,y) => grass(g,X,Y,x,y),        // with the squares inside it you can walk on, its gate's too (part of it: partOf)
  dairy:     (g,X,Y,x,y) => grass(g,X,Y,x,y),        // the little dairy by the pen (OBJECT_ART), and then
  dairyYog:  (g,X,Y,x,y) => grass(g,X,Y,x,y),        // with jars of yoghurt on its shelf,
  dairyCheese:(g,X,Y,x,y) => grass(g,X,Y,x,y),       // and cheese
  swarm:     (g,X,Y,x,y) => path(g,X,Y,x,y),         // a swarm of bees in the way, on sandy ground (the bees: js/draw.js)

  water:     (g,X,Y,x,y) => { waterBase(g,X,Y,x,y); roundBanks(g,X,Y,x,y); },
  // clear, shallow water, pebbles showing on its bottom, where shrimp live (drawn in it: animTile, js/draw.js)
  sand:      (g,X,Y,x,y) => sand(g,X,Y,x,y),
  sea:       (g,X,Y,x,y) => seaBase(g,X,Y,x,y),   // its waves are animated in js/draw.js
  rockPool:  (g,X,Y,x,y) => { sand(g,X,Y,x,y);    // a rock pool on the sand: rocks round clear water, a little red starfish in it
    for (const [px, py, r] of [[3, 4, 3], [12, 3, 3], [2, 11, 3], [13, 12, 3], [8, 2, 2], [8, 14, 2]]) disc(g, X+px, Y+py, r, (px + py) % 2 ? '#8E8778' : '#A7A08F');
    disc(g, X+8, Y+8, 5, '#3F8FCB'); disc(g, X+7, Y+7, 3, '#5FB3D6'); R(g, X+6, Y+6, 2, 1, '#CFEFFA');
    R(g, X+9, Y+9, 1, 3, '#E0603C'); R(g, X+8, Y+10, 3, 1, '#E0603C'); },
  shoreRock: (g,X,Y,x,y) => { onGround(g,X,Y,x,y,'sand'); boulder(g, X+8, Y+15, 6, 6, (x + y) % 2 === 0); },   // a rock on the sand
  raft:      (g,X,Y,x,y) => seaBase(g,X,Y,x,y),    // the raft's square of sea, till it's built on it (OBJECT_ART)
  shallows:  (g,X,Y,x,y) => { waterBase(g,X,Y,x,y, () => { R(g, X, Y, T, T, 'rgba(150,225,235,.42)');
    for (let i = 0; i < 4; i++){ const px = 1 + Math.floor(rnd(x,y,i+140)*12), py = 1 + Math.floor(rnd(x,y,i+150)*13), c = ['#A89F8C','#C2B9A6','#8E8574'][i%3];
      R(g, X+px, Y+py, 3, 2, c); R(g, X+px, Y+py, 2, 1, 'rgba(255,255,255,.35)'); }
    R(g, X, Y, T, T, 'rgba(90,175,215,.28)'); }); roundBanks(g,X,Y,x,y); },   // ripples are animated in js/draw.js
  waterfall: (g,X,Y,x,y) => waterBase(g,X,Y,x,y),   // the falling water is animated in js/draw.js
  ironBridge:(g,X,Y,x,y) => {   // an iron bridge across a stream
    waterBase(g,X,Y,x,y);
    R(g,X+2,Y,12,T,'#5A616B'); for (let i = 0; i < 16; i += 3) R(g,X+2,Y+i,12,1,'#454B54');
    R(g,X+1,Y,1,T,'#2F3338'); R(g,X+14,Y,1,T,'#2F3338');
  },
  hoofprints:(g,X,Y,x,y) => {   // the pine wood's floor, with a cow's hoofprints in it, two cloven marks to a print, going down the way
    woodFloor(g,X,Y,x,y);
    for (const [hx, hy] of [[3, 2], [9, 9]]){ R(g,X+hx,Y+hy,1,3,'#5A4630'); R(g,X+hx+2,Y+hy,1,3,'#5A4630'); R(g,X+hx,Y+hy+3,3,1,'#8C7350'); }
  },
  logBridge:(g,X,Y,x,y) => {   // a dead pine fallen across a stream that runs from side to side: its trunk, lying across from bank to bank
    waterBase(g,X,Y,x,y);
    const top = noBank(x, y-1) ? 0 : 2, foot = noBank(x, y+1) ? 0 : 2;
    R(g,X+11,Y+top,2,T-top-foot,'#2C6B9E');                                                     // its shadow on the water, between the banks
    R(g,X+3,Y,9,T,'#3A2214'); R(g,X+4,Y,7,T,WOOD[1]); R(g,X+4,Y,2,T,WOOD[3]); R(g,X+9,Y,1,T,WOOD[0]);   // the trunk, lit on the left, its bark furrowed
    for (const ky of [3, 11]) R(g,X+6,Y+ky,2,2,'#3A2214');                                      // knots where its branches were
  },
  bridgeAcross:(g,X,Y,x,y) => {   // a bridge over a river that runs from side to side: its planks go across
    waterBase(g,X,Y,x,y);
    for (let i = 0; i < 16; i += 4){ R(g,X+1,Y+i,14,3,(i/4) % 2 ? '#A0743F' : '#B98A55'); R(g,X+1,Y+i+3,14,1,'#6B4A2A'); }
    R(g,X,Y,2,T,'#6B4A2A'); R(g,X+14,Y,2,T,'#6B4A2A');
  },
  bridge:    (g,X,Y,x,y) => {
    waterBase(g,X,Y,x,y);
    for (let i = 0; i < 16; i += 4){ R(g,X+i,Y+1,3,14,(i/4) % 2 ? '#A0743F' : '#B98A55'); R(g,X+i+3,Y+1,1,14,'#6B4A2A'); }
    R(g,X,Y,T,2,'#6B4A2A'); R(g,X,Y+14,T,2,'#6B4A2A');
  }
};

/* ---- big objects: trees, the fruit trees, your stone, the rocks, the stall and the cave's stone tablet ----
   They're bigger than the squares they stand on: a tree's leaves reach up into the square above, and a block of
   forest two squares by two is one big tree. Each is drawn in two parts (OBJECT_PIECES, below), from the top of the
   map down so nearer ones overlap: its base (its squares and below) under the characters, and its top (what reaches
   up above its squares) over them. Walk behind a tree and its leaves cover you; walk through them and it rustles. */
const LEAF = [TREE_PAL.o, TREE_PAL.d, TREE_PAL.l, TREE_PAL.h, '#9BE08A'];   // darkest to lightest
const GREY = [ROCK_PAL.o, ROCK_PAL.d, ROCK_PAL.m, ROCK_PAL.l, '#E6E2D6'];
const WOOD = ['#4A2C17', '#6B4A2A', '#8A5A32', '#B98A55', '#D2A46A'];
const PEACHES = ['#F7A08F', '#FFE0CF'], APPLES = ['#E8343C', '#FF8A80'];
const dot = (g, x, y, c) => R(g, x, y, 1, 1, c);
function disc(g, cx, cy, r, col){ for (let dy = -r; dy <= r; dy++){ const w = Math.floor(Math.sqrt(r*r - dy*dy)); R(g, cx - w, cy + dy, w*2 + 1, 1, col); } }
function oval(g, cx, cy, rx, ry, col){ for (let dy = -ry; dy <= ry; dy++){ const w = Math.round(rx * Math.sqrt(1 - dy*dy / (ry*ry))); R(g, cx - w, cy + dy, w*2 + 1, 1, col); } }
let shadows = true;   // (off while drawing what goes over the characters: shadows stay on the ground)
const groundShadow = (g, cx, cy, rx, ry) => { if (shadows) oval(g, cx, cy, rx, ry, ROCK_SHADOW); };   // (see-through, as a rock's: a darker grass green was a green patch on stone, such as under the peach trees in the immortal's cave, 6 November 2026)
function leaves(g, blobs, X, Y, seed){   // a tree's leaves, as round clumps [x, y, radius]: an outline, then dark, mid and light, lit from the top left
  blobs.forEach(([cx, cy, r]) => disc(g, X+cx, Y+cy, r+1, LEAF[0]));
  blobs.forEach(([cx, cy, r]) => disc(g, X+cx, Y+cy, r, LEAF[1]));
  blobs.forEach(([cx, cy, r]) => disc(g, X+cx-1, Y+cy-1, r-2, LEAF[2]));
  blobs.forEach(([cx, cy, r]) => disc(g, X+cx-2, Y+cy-3, Math.max(1, r-4), LEAF[3]));
  blobs.forEach(([cx, cy, r], i) => {
    dot(g, X+cx-3, Y+cy-4, LEAF[4]); dot(g, X+cx-2, Y+cy-5, LEAF[4]);
    for (let k = 0; k < r; k++) dot(g, X+cx-r+2+Math.floor(rnd(seed,i,k)*(2*r-3)), Y+cy+Math.floor(rnd(seed,i,k+50)*r*.7), LEAF[0]);
  });
}
function trunk(g, X, Y, w, h){ R(g, X, Y, w, h, WOOD[1]); R(g, X, Y, 1, h, WOOD[3]); R(g, X+w-1, Y, 1, h, WOOD[0]); R(g, X-1, Y+h-1, w+2, 1, WOOD[0]); }
// A tree's leaves as in a Chinese painting (the art review, decided 6 November 2026: round balls of leaves looked like
// another game's): broad flat layers, one over another like clouds, each [x, y, half its width, half its height], dark
// underneath and lit along its top, with little bunches of leaves along each top edge, so it's never a smooth ball.
function cloudLeaves(g, clumps, X, Y, seed){
  for (const [cx, cy, rx, ry] of clumps) oval(g, X + cx, Y + cy + 1, rx + 1, ry + 1, LEAF[0]);   // their outline
  for (const [cx, cy, rx, ry] of clumps) oval(g, X + cx, Y + cy, rx, ry, LEAF[1]);               // dark underneath
  for (const [cx, cy, rx, ry] of clumps) oval(g, X + cx - 1, Y + cy - 1, rx - 1, Math.max(1, ry - 1), LEAF[2]);
  for (const [cx, cy, rx, ry] of clumps) oval(g, X + cx - 2, Y + cy - Math.ceil(ry / 2), Math.max(1, rx - 4), Math.max(1, Math.floor(ry / 2)), LEAF[3]);   // lit on top
  clumps.forEach(([cx, cy, rx, ry], i) => {
    for (let k = -rx + 3; k <= rx - 3; k += 4){   // the bunches along its top edge
      const ty = Y + cy - Math.round(ry * Math.sqrt(Math.max(0, 1 - (k * k) / (rx * rx))));
      R(g, X + cx + k - 1, ty - 1, 3, 1, LEAF[0]); R(g, X + cx + k - 1, ty, 3, 1, LEAF[3]); dot(g, X + cx + k - 1, ty, LEAF[4]);
    }
    for (let k = 0; k < rx; k++) dot(g, X + cx - rx + 2 + Math.floor(rnd(seed, i, k) * (2 * rx - 3)), Y + cy - ry + 2 + Math.floor(rnd(seed, i, k + 50) * Math.max(1, 2 * ry - 2)), k % 3 ? LEAF[1] : LEAF[4]);   // leaves, dark and light
  });
}
function limbs(g, list){   // branches, each [x0, y0, x1, y1, how thick], from a trunk up into its leaves
  for (const [x0, y0, x1, y1, w] of list){
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++){ const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); R(g, x, y, w, w, WOOD[1]); dot(g, x, y, WOOD[2]); }
  }
}
// A tree's layers of leaves, in three shapes, each lopsided its own way, so a row of trees isn't all the same: a big tree's
// (two squares by two), and a tall one's (one square).
const TREE_LAYERS = [[[10, 15, 10, 4], [23, 9, 9, 4], [11, 3, 9, 4], [21, -3, 6, 3]],
                     [[22, 15, 10, 4], [9, 9, 9, 4], [20, 2, 10, 4], [10, -4, 6, 3]],
                     [[16, 16, 13, 4], [7, 7, 7, 4], [25, 6, 7, 4], [15, -1, 9, 4]]];
const TALL_LAYERS = [[[7, 6, 7, 3], [10, 1, 5, 3], [7, -4, 4, 2]], [[9, 6, 7, 3], [6, 1, 5, 3], [9, -4, 4, 2]], [[8, 6, 7, 3], [8, 1, 6, 3], [8, -4, 4, 2]]];
const fruit = (g, spots, X, Y, [col, shine]) => spots.forEach(([cx, cy]) => { R(g, X+cx, Y+cy, 2, 2, col); dot(g, X+cx, Y+cy, shine); });
// An oval with its rows measured at their middles, so its top and bottom are short rows, not a lone pixel sticking out.
function blob(g, cx, cy, rx, ry, col){ for (let dy = -ry; dy <= ry; dy++){ const w = Math.round(rx * Math.sqrt(1 - dy*dy / ((ry + .5) * (ry + .5)))); R(g, cx - w, cy + dy, w*2 + 1, 1, col); } }
const ROCK_SHADOW = 'rgba(30,45,25,.28)';   // see-through, so it's a shadow on the path too, not a strip of grass
// A rock sitting on the ground at by: its dark underside a curve along its bottom (decided 24 October 2026: a straight
// band across it, a lone pixel at its top and bottom, and a grass-green shadow that showed as a stripe across the path).
// noShadow: a pile has one shadow under all of it (rocks).
function boulder(g, cx, by, rx, ry, cracked, noShadow){
  if (shadows && !noShadow) blob(g, cx, by, rx+1, 2, ROCK_SHADOW);
  blob(g, cx, by-ry, rx+1, ry+1, GREY[0]); blob(g, cx, by-ry, rx, ry, GREY[1]); blob(g, cx, by-ry-1, rx, ry-1, GREY[2]);
  blob(g, cx-2, by-ry-2, rx-3, ry-3, GREY[3]); blob(g, cx-4, by-ry-4, Math.max(1, rx-8), Math.max(1, ry-7), GREY[4]);
  if (cracked) [[0,0],[0,2],[-1,4],[0,6],[1,8],[2,5],[3,4],[-2,7],[-3,8]].forEach(([a, c]) => dot(g, cx+a, by-6-ry+c, GREY[0]));
}
// How each big object is drawn, given where it stands {x, y, w, h} (in squares).
const OBJECT_ART = {
  tree: (g, o) => {
    const X = o.x*T, Y = o.y*T, seed = o.x*31 + o.y, v = (o.x*7 + o.y*3) % 3;
    if (o.w === 2){   // two squares by two: its trunk and roots, a branch up into each layer of leaves
      const layers = TREE_LAYERS[v];
      groundShadow(g, X+16, Y+29, 13, 3);
      trunk(g, X+14, Y+18, 5, 12); R(g, X+11, Y+28, 3, 2, WOOD[1]); R(g, X+19, Y+28, 3, 2, WOOD[1]);
      limbs(g, layers.slice(1).map(([cx, cy]) => [X+16, Y+19, X+cx, Y+cy+2, 2]));
      cloudLeaves(g, layers, X, Y, seed);
    } else { groundShadow(g, X+8, Y+14, 7, 2); trunk(g, X+7, Y+7, 3, 8); cloudLeaves(g, TALL_LAYERS[v], X, Y, seed); }   // tall
  },
  sandTrack: (g, o) => sandTrack(g, o.x*T, o.y*T, o.w*T, o.h*T), bigDrum: (g, o) => bigDrum(g, o.x*T, o.y*T), banner: (g, o) => banner(g, o.x*T, o.y*T),   // the sports ground's things
  plumPoles: (g, o) => plumPoles(g, o.x*T, o.y*T), stoneLock: (g, o) => stoneLock(g, o.x*T, o.y*T), weaponRack: (g, o) => weaponRack(g, o.x*T, o.y*T, o.w),
  peachTree: (g, o) => fruitTree(g, o, PEACHES),
  appleTree: (g, o) => fruitTree(g, o, APPLES),
  durianTree: (g, o) => durianTree(g, o),
  stone: (g, o) => boulder(g, o.x*T + 8, o.y*T + 15, 11, 9, true),
  rocks: (g, o) => {
    if (shadows) blob(g, o.x*T + 1 + o.w*7, o.y*T + 15, o.w*7 + 3, 2, ROCK_SHADOW);
    for (let i = 0; i < o.w; i++) boulder(g, o.x*T + 8 + i*14, o.y*T + 15, 10 - i % 2, 8 - i % 2, false, true);
  },
  stall: (g, o) => stall(g, o.x*T + 2, o.y*T, o.w*T - 4),
  stallEmpty: (g, o) => stall(g, o.x*T + 2, o.y*T, o.w*T - 4, true),
  shop: (g, o) => shopHut(g, o.x*T, o.y*T, o.w*T, o.h*T, o.stage ?? OBJECT_STAGES.shop),
  fishTable: (g, o) => fishTable(g, o.x*T, o.y*T, o.stage ?? OBJECT_STAGES.fishTable),
  fishTableShrimp: (g, o) => fishTable(g, o.x*T, o.y*T, 2 + (o.stage ?? 1)),   // (the shrimp: one more thing on it)
  crabTable: (g, o) => crabTable(g, o.x*T, o.y*T, o.stage ?? OBJECT_STAGES.crabTable),
  raft: (g, o) => raft(g, o.x*T, o.y*T, o.w*T, o.stage ?? OBJECT_STAGES.raft),
  feastTableBare: (g, o) => feastTable(g, o.x*T, o.y*T, o.w*T, o.stage ?? 3),   // (stage: how much of it is up, as it's set up)
  feastTableBowls: (g, o) => feastTable(g, o.x*T, o.y*T, o.w*T, 3 + (o.stage ?? 3)),   // (then the bowls go on it, one at a time,
  feastTable: (g, o) => feastTable(g, o.x*T, o.y*T, o.w*T, 6 + (o.stage ?? 1)),         // then the cup of chopsticks)
  feastTableHoney: (g, o) => feastTable(g, o.x*T, o.y*T, o.w*T, 8),   // (and honey in its third bowl)
  hive: (g, o) => hive(g, o.x*T, o.y*T, o.stage ?? OBJECT_STAGES.hive),
  milkTableBare: (g, o) => milkTable(g, o.x*T, o.y*T, o.w*T, o.stage ?? 2, 0),
  milkTableEmpty: (g, o) => milkTable(g, o.x*T, o.y*T, o.w*T, 2 + (o.stage ?? 3), 0),   // (its bowls going on, one at a time)
  milkTable: (g, o) => milkTable(g, o.x*T, o.y*T, o.w*T, 5, (o.stage ?? 1) >= 1 ? 1 : 0),   // (going on it: the milk)
  milkTableYog: (g, o) => milkTable(g, o.x*T, o.y*T, o.w*T, 5, (o.stage ?? 1) >= 1 ? 2 : 1),   // (the yoghurt)
  milkTableCheese: (g, o) => milkTable(g, o.x*T, o.y*T, o.w*T, 5, (o.stage ?? 1) >= 1 ? 3 : 2),
  pen: (g, o) => cowPen(g, o.x*T, o.y*T, o.w*T, o.h*T, o.stage ?? OBJECT_STAGES.pen),
  hollowLog: (g, o) => hollowLog(g, o.x*T, o.y*T, o.w*T, o.h*T),
  dairy: (g, o) => dairy(g, o.x*T, o.y*T, o.stage ?? OBJECT_STAGES.dairy, 1),
  dairyYog: (g, o) => dairy(g, o.x*T, o.y*T, OBJECT_STAGES.dairy, (o.stage ?? 1) >= 1 ? 2 : 1),   // (going up: just the jars)
  dairyCheese: (g, o) => dairy(g, o.x*T, o.y*T, OBJECT_STAGES.dairy, (o.stage ?? 1) >= 1 ? 3 : 2),
  trellis: (g, o) => trellis(g, o.x*T, o.y*T, o.w*T, o.h, o.stage ?? OBJECT_STAGES.trellis, false),
  bananaPlant: (g, o) => bananaPlant(g, o.x*T, o.y*T, 3, true),   // wild, with bananas
  bananaHome: (g, o) => bananaPlant(g, o.x*T, o.y*T, o.stage ?? OBJECT_STAGES.bananaHome, false),   // the troop's, in the garden
  trellisRipe: (g, o) => trellis(g, o.x*T, o.y*T, o.w*T, o.h, 3, true),   // ripe
  bananaHomeRipe: (g, o) => bananaPlant(g, o.x*T, o.y*T, 3, true),
  fruitTableL: (g, o) => fruitTableSquare(g, o.x*T, o.y*T, 0, o.stage ?? 1, null),   // (each square of it going up with a knock)
  fruitTableM: (g, o) => fruitTableSquare(g, o.x*T, o.y*T, 1, o.stage ?? 1, null),
  fruitTableR: (g, o) => fruitTableSquare(g, o.x*T, o.y*T, 2, o.stage ?? 1, null),
  fruitTableMelon: (g, o) => fruitTableSquare(g, o.x*T, o.y*T, 0, 1, (o.stage ?? 1) >= 1 ? 'melon' : null),   // (then its fruit going in its bowl)
  fruitTableGrapes: (g, o) => fruitTableSquare(g, o.x*T, o.y*T, 1, 1, (o.stage ?? 1) >= 1 ? 'grapes' : null),
  fruitTableBananas: (g, o) => fruitTableSquare(g, o.x*T, o.y*T, 2, 1, (o.stage ?? 1) >= 1 ? 'bananas' : null),
  stoneStool: (g, o) => { if ((o.stage ?? 1) >= 1) stoneStool(g, o.x*T, o.y*T); },
  pine: (g, o) => pineOnMap(g, o.x*T, o.y*T, o.x*31 + o.y),
  deadPine: (g, o) => deadPine(g, o.x*T, o.y*T),
  tablet: (g, o) => stoneTablet(g, o.x*T, (o.y + o.h - 1)*T, tileAt(o.x, o.y).sign.says.zh),   // (standing on its bottom square, with what it says carved down it)
  crackedRock: (g, o) => {   // a rock with a deep crack down it, and moss on top: one hit with your stick will break it
    const X = o.x*T, Y = o.y*T;
    boulder(g, X+8, Y+15, 7, 6, false);
    [[8,3],[8,4],[7,5],[7,6],[8,7],[9,8],[8,9],[8,10],[9,11],[9,5],[10,4],[6,7],[5,8]].forEach(([a, c]) => dot(g, X+a, Y+c, GREY[0]));
    [[4,4],[5,3],[6,3],[11,3],[12,4],[3,6]].forEach(([a, c]) => dot(g, X+a, Y+c, '#5E8F3E'));
  },
  frame: (g, o) => schoolFrame(g, o),
  // the queen bee's old hollow tree, two squares by two: a thick, gnarled trunk, lit from the left, with a dark hollow where
  // honeycomb glints, roots spreading at its foot, and a full, round crown over the top of its trunk, like the big trees'
  // (decided 26 October 2026: its trunk poked up flat through a few small clumps of leaves)
  hollowTree: (g, o) => {
    const X = o.x*T, Y = o.y*T, D = '#2E1D12', M = '#6B4A2E', L = '#8E6A44';
    if (shadows) groundShadow(g, X + 16, Y + 31, 15, 3);
    for (const [l, r, y0] of [[6, 33, 26], [7, 31, 22], [8, 30, 18], [9, 29, 12]]) R(g, X + l, Y + y0, r - l, 32 - y0, D);   // wider at its foot
    R(g, X + 3, Y + 26, 4, 6, D); R(g, X + 26, Y + 25, 5, 7, D); R(g, X + 4, Y + 27, 3, 4, M); R(g, X + 27, Y + 26, 3, 5, M);   // roots
    R(g, X + 8, Y + 12, 17, 19, M); R(g, X + 10, Y + 8, 13, 6, M); R(g, X + 9, Y + 13, 2, 17, L); R(g, X + 11, Y + 9, 2, 5, L);
    [[19, 10, 5], [11, 22, 6], [21, 23, 5]].forEach(([a, c, h]) => R(g, X + a, Y + c, 1, h, '#4E3420'));   // its bark
    leaves(g, [[16, -12, 13], [3, -4, 10], [29, -4, 10], [16, -2, 12], [8, 5, 7], [24, 5, 7]], X, Y, 977);   // its crown
    R(g, X + 13, Y + 15, 7, 11, D); R(g, X + 12, Y + 17, 9, 9, D);                                                       // the hollow
    R(g, X + 14, Y + 16, 5, 9, '#170E08'); R(g, X + 13, Y + 18, 7, 7, '#170E08');
    [[14, 18], [17, 18], [15, 21], [18, 21]].forEach(([a, c]) => { R(g, X + a, Y + c, 2, 2, '#D9962B'); R(g, X + a, Y + c, 1, 1, '#F7D57A'); });   // honeycomb
    R(g, X + 12, Y + 25, 9, 1, L);
  },
  archway: (g, o) => archway(g, o),
  railing: (g, o) => {   // a wooden railing along the top of a cliff (the lookout's): a post at each end and between, two rails
    const X = o.x*T, Y = o.y*T, W = o.w*T;
    const posts = []; for (let px = X + 1; px < X + W - 9; px += 15) posts.push(px); posts.push(X + W - 4);
    for (const px of posts) groundShadow(g, px + 2, Y + 18, 3, 1);
    for (const ry of [Y+3, Y+10]){ R(g, X, ry, W, 3, WOOD[0]); R(g, X, ry, W, 2, WOOD[2]); R(g, X, ry, W, 1, WOOD[3]); }
    for (const px of posts){ R(g, px, Y+1, 3, 18, WOOD[0]); R(g, px, Y+1, 2, 17, WOOD[2]); R(g, px, Y+1, 1, 17, WOOD[3]); R(g, px, Y+1, 3, 1, WOOD[4]); }
  },
  archPost: (g, o) => {   // a stone pillar of an archway, on its plinth (the beam over the way rests on it: archway, below)
    const X = o.x*T, Y = o.y*T;
    groundShadow(g, X+8, Y+15, 6, 2);
    R(g, X+3, Y+10, 10, 6, '#5E5A51'); R(g, X+4, Y+11, 8, 4, '#B4AE9F'); R(g, X+4, Y+11, 8, 1, '#D2CCBE');
    R(g, X+5, Y-19, 6, 30, '#5E5A51'); R(g, X+6, Y-19, 4, 29, '#A8A294'); R(g, X+6, Y-19, 1, 29, '#D2CCBE'); R(g, X+9, Y-19, 1, 29, '#857E71');
  },
  school: (g, o) => schoolHouse(g, o.x*T, o.y*T, o.w*T, o.h*T, {walls:1, roof:1, sign:true, paint:paintedParts()}),   // (painted as you learn colours)
  blackboard: (g, o) => blackboard(g, o),
  timetable: (g, o) => timetableChart(g, o),
  classWindow: (g, o) => classWindow(g, o)
};
// An archway over the way into a place (the hillside's, into the pine wood): a stone beam across its two pillars
// (archPost), with a little tiled roof, and a board on it saying where you're going (says, in the legend: 松林), in gold.
function archway(g, o){
  const X = o.x*T, Y = o.y*T, W = o.w*T, L = X - 14, Rt = X + W + 14, says = tileAt(o.x, o.y).says;
  R(g, L, Y-25, Rt-L, 6, '#5E5A51'); R(g, L+1, Y-24, Rt-L-2, 4, '#A8A294'); R(g, L+1, Y-24, Rt-L-2, 1, '#D2CCBE');   // the beam
  R(g, L-2, Y-30, Rt-L+4, 5, '#3E434A'); R(g, L-1, Y-29, Rt-L+2, 3, '#5B636D');                                       // its roof
  for (let i = L; i < Rt; i += 3) R(g, i, Y-27, 1, 2, '#3E434A');
  R(g, L-3, Y-32, 2, 2, '#3E434A'); R(g, Rt+1, Y-32, 2, 2, '#3E434A');                                                  // curling up at its ends
  if (says){
    const [tw, th] = writtenSize(says, 1), bw = tw + 6, bx = X + Math.round((W - bw) / 2), by = Y - 22;
    R(g, bx - 1, by - 1, bw + 2, th + 6, '#22190F'); R(g, bx, by, bw, th + 4, '#4A2F1E');
    write(g, says, bx + 3, by + 2, '#F2D16B');
  }
}
// A pine (the pine wood's trees): a straight trunk, and three tiers of dark needles narrowing to a point, reaching well
// up above its square.
const PINE = ['#163A28', '#24573A', '#33724A', '#4E9460', '#83C07A'];   // darkest to lightest
function pine(g, X, Y, seed){
  groundShadow(g, X+8, Y+14, 6, 2);
  trunk(g, X+7, Y+8, 3, 7);
  const tier = (top, bottom, half) => {   // a tier of needles: from its point at top, widening to half each side at bottom
    const w = y => Math.round(half * (y - top + 1) / (bottom - top + 1));
    for (let y = top; y <= bottom; y++) R(g, X+7-w(y), Y+y, 2*w(y)+3, 1, PINE[0]);   // its outline
    for (let y = top + 1; y < bottom; y++){
      const k = w(y), lit = Math.max(1, Math.round(k * .7));
      R(g, X+8-k, Y+y, 2*k+1, 1, PINE[2]); R(g, X+8-k, Y+y, lit, 1, PINE[3]); R(g, X+9+Math.round(k * .3), Y+y, Math.max(0, k - Math.round(k * .3)), 1, PINE[1]);
    }
    dot(g, X+6, Y+top+3, PINE[4]); if (rnd(seed, top, 3) < .6) dot(g, X+5, Y+bottom-2, PINE[4]);
  };
  tier(-1, 12, 7); tier(-9, 5, 6); tier(-17, -2, 4);
}
// A pine on the map: there are only eight ways a pine can look (which tiers have a second light dot), and the pine wood
// has hundreds, so each is drawn once and then copied, the same pixels much quicker (decided 6 November 2026, as the pine
// woods were slow to draw as you walked in, on a phone). Its shadow, which you see the ground through, is drawn on the
// ground first, as it always was. Each picture is kept in memory, as it's drawn onto a season's pictures (js/seasons.js).
const PINE_PICTURES = new Map();
const pineKind = seed => [-1, -9, -17].map(top => rnd(seed, top, 3) < .6 ? 1 : 0).join('');   // (which of the eight)
function pineOnMap(g, X, Y, seed){
  const kind = pineKind(seed);
  let pic = PINE_PICTURES.get(kind);
  if (!pic){
    pic = memCanvas(24, 40);
    const was = shadows; shadows = false; pine(memContext(pic), 4, 22, seed); shadows = was;   // (just the tree)
    PINE_PICTURES.set(kind, pic);
  }
  groundShadow(g, X+8, Y+14, 6, 2);
  g.drawImage(pic, X - 4, Y - 22);
}
// A dead pine, long dry: a bare grey trunk with a broken top, and a few bare branches, one with its last brown needles.
// One hit with your stick knocks it down (it becomes a stump).
const BARE = ['#3B3128', '#6E6152', '#948573', '#B9AA94'];   // darkest to lightest
function deadPine(g, X, Y){
  groundShadow(g, X+8, Y+14, 5, 2);
  R(g, X+5, Y+12, 7, 3, BARE[0]); R(g, X+6, Y-13, 5, 26, BARE[0]);                                  // its roots, and the trunk's edge
  R(g, X+7, Y-12, 3, 26, BARE[2]); R(g, X+7, Y-12, 1, 26, BARE[3]); R(g, X+9, Y-12, 1, 26, BARE[1]);  // the trunk
  R(g, X+7, Y-16, 3, 4, BARE[0]); R(g, X+8, Y-15, 1, 3, BARE[2]);                                    // its broken top
  [[8, 2], [8, 6], [9, -5], [7, -9]].forEach(([a, c]) => R(g, X+a, Y+c, 1, 2, BARE[1]));            // cracks in the bark
  const branch = pts => { pts.forEach(([a, c]) => R(g, X+a-1, Y+c, 2, 2, BARE[0])); pts.forEach(([a, c]) => dot(g, X+a, Y+c, BARE[2])); };
  branch([[5, -3], [4, -4], [3, -5], [2, -6], [1, -8]]);       // up to the left
  branch([[11, -8], [12, -9], [13, -10], [14, -12]]);          // up to the right
  branch([[5, 5], [4, 4], [3, 3]]);                            // a short one, broken
  branch([[11, 2], [12, 1], [13, 0], [14, 0]]);
  oval(g, X+14, Y-13, 2, 2, '#5A3E22'); oval(g, X+14, Y-13, 1, 1, '#9C6B3A'); dot(g, X+15, Y-12, '#B98A55');   // its last brown needles
}
// The school going up on its plot (once the troop has the wood and stones): a footing of small stones along the front,
// wooden posts and beams, the roof's frame rising to a point in the middle, a brace in each side, and a ladder.
function woodLine(g, x0, y0, x1, y1){   // a beam from (x0, y0) to (x1, y1): dark edges, light wood
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for (let i = 0; i <= n; i++){ const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); R(g, x - 1, y - 1, 3, 3, WOOD[0]); }
  for (let i = 0; i <= n; i++){ const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); dot(g, x, y, WOOD[3]); }
}
// The school, once the troop has built it, over its frame: a footing of the small stones, plank walls between wooden
// pillars, paper windows with a lattice, a double door in the middle (over the door square), a grey tiled roof whose eaves
// curl up at the ends, red lanterns, and a sign over the door saying 学校. built: how far it's got (in the scene of the troop building
// it): its walls and roof, from 0 to 1, each going up from the bottom, and whether the sign and lanterns are up. Its
// paint: the parts the troop has painted (the colour lessons), each with its colour word (walls, pillars, windows, door,
// roof, and blossom, peach blossom painted under the windows); and wipe: the part being painted (in the scene of it),
// and how far across the brushes have got, from 0 to 1.
const TILES = ['#3E4852', '#56616C', '#64707C', '#7C8996'];   // the roof's tiles, darkest to lightest
// The paints, by colour word: each part is shaded from its paint (shade: darker below 0, lighter above).
const SCHOOL_PARTS = ['walls', 'pillars', 'windows', 'blossom', 'door', 'roof', 'lanterns', 'sign', 'steps'];   // the parts of the school that can be painted
const PAINT = {'红色':'#C8322B', '黄色':'#E8B83A', '白色':'#F2EEE4', '黑色':'#2A2626', '蓝色':'#3A6DB5', '绿色':'#2F8F4E', '棕色':'#6E4325', '橙色':'#E0702A', '粉色':'#F4A6C6'};
const shade = (c, k) => k < 0 ? mix(c, '#000000', -k) : mix(c, '#FFFFFF', k);
function schoolHouse(g, X, Y, W, H, built = {walls:1, roof:1, sign:true}){
  const base = Y + H - 4, wallTop = base - 28, ridge = wallTop - 20, mid = X + Math.round(W / 2);
  const reveal = (from, to, k, draw) => { if (k <= 0) return; g.save(); g.beginPath(); g.rect(X - 24, Math.floor(to + (from - to) * (1 - k)), W + 48, Math.ceil((from - to) * k) + 2); g.clip(); draw(); g.restore(); };
  const paint = built.paint || {}, wipe = built.wipe;
  const part = (name, draw) => {   // a part, in its paint (c), if it has one; being painted, bare, then painted as far across as the brushes are
    const c = PAINT[paint[name]];
    if (!wipe || wipe.part !== name){ draw(c); return; }
    draw(null);
    if (c && wipe.k > 0){ g.save(); g.beginPath(); g.rect(X - 24, Y - 40, Math.round((W + 48) * wipe.k), H + 80); g.clip(); draw(c); g.restore(); }
  };
  const ww = mid - 16 - (X + 14) - 4;   // the windows' width
  reveal(base, wallTop, built.walls, () => {   // the walls, from the footing up
    part('walls', c => {
      for (let y = wallTop; y < base; y++) R(g, X + 4, y, W - 8, 1, (y - wallTop) % 4 === 0 ? (c ? shade(c, -.35) : WOOD[2]) : c || WOOD[3]);
      R(g, X + 4, wallTop, 1, base - wallTop, c ? shade(c, .25) : WOOD[4]);
    });
    part('pillars', c => { for (const px of [X + 4, mid - 12, mid + 9, X + W - 7]){ R(g, px, wallTop, 3, base - wallTop, c ? shade(c, -.3) : WOOD[0]); R(g, px + 1, wallTop, 1, base - wallTop, c || WOOD[1]); } });
    part('windows', c => {   // paper windows with a lattice
      for (const wx of [X + 14, mid + 16]){
        R(g, wx, wallTop + 7, ww, 12, c ? shade(c, -.25) : WOOD[0]); R(g, wx + 1, wallTop + 8, ww - 2, 10, '#F3E9D2');
        for (let i = 4; i < ww - 2; i += 4) R(g, wx + i, wallTop + 8, 1, 10, c || WOOD[2]);
        for (let j = 3; j < 10; j += 3) R(g, wx + 1, wallTop + 8 + j, ww - 2, 1, c || WOOD[2]);
      }
    });
    part('blossom', c => {   // a branch of peach blossom painted under each window (only once it's painted)
      if (!c) return;
      for (const wx of [X + 14, mid + 16]){
        const by = wallTop + 23;
        for (let i = 0; i < ww - 2; i++) dot(g, wx + 1 + i, by + Math.round(Math.sin(i / 3) * .8), '#3A2212');
        for (const [dx, dy] of [[3, -2], [8, 1], [12, -2], [17, 1], [21, -2], [25, 1]]){
          if (dx >= ww - 2) continue;
          const fx = wx + dx, fy = by + dy;
          dot(g, fx, fy - 1, c); dot(g, fx - 1, fy, c); dot(g, fx + 1, fy, shade(c, -.15)); dot(g, fx, fy + 1, shade(c, -.15)); dot(g, fx, fy, shade(c, .55));
        }
      }
    });
    part('door', c => {   // the double door, with gold studs once it's painted
      R(g, mid - 6, base - 19, 12, 19, c ? shade(c, -.45) : WOOD[0]); R(g, mid - 5, base - 18, 5, 18, c || WOOD[1]); R(g, mid + 1, base - 18, 4, 18, c || WOOD[1]);
      R(g, mid - 4, base - 16, 3, 6, c ? shade(c, .12) : WOOD[2]); R(g, mid + 2, base - 16, 2, 6, c ? shade(c, .12) : WOOD[2]); dot(g, mid - 2, base - 9, GOLD_DOT); dot(g, mid + 1, base - 9, GOLD_DOT);
      if (c) for (const [sx, sy] of [[-4, -15], [3, -15], [-4, -4], [3, -4]]) dot(g, mid + sx, base + sy, GOLD_DOT);
    });
  });
  for (let sx = X + 2; sx < X + W - 4; sx += 7){ oval(g, sx + 3, base + 1, 3, 2, GREY[0]); oval(g, sx + 3, base + 1, 2, 1, GREY[2]); dot(g, sx + 2, base, GREY[3]); }   // the footing
  part('steps', c => { R(g, mid - 9, base + 1, 18, 3, c ? shade(c, -.14) : GREY[1]); R(g, mid - 9, base + 1, 18, 1, c || GREY[3]); });   // a stone step at the door: grey, then painted white
  reveal(wallTop + 3, ridge - 3, built.roof, () => part('roof', c => {   // the roof, from the eaves up: its tiles, in their paint once it's painted
    const t = c ? [shade(c, -.45), shade(c, -.2), c, shade(c, .25)] : TILES;
    for (let y = ridge; y <= wallTop + 2; y++){
      const k = (y - ridge) / (wallTop + 2 - ridge), half = Math.round(W / 2 - 14 + k * 20), L = mid - half, w = 2 * half;
      R(g, L - 1, y, w + 2, 1, t[0]);
      R(g, L, y, w, 1, (y - ridge) % 5 < 2 ? t[2] : t[1]);
      for (let tx = L + 2 + (y % 2); tx < L + w - 1; tx += 4) dot(g, tx, y, t[0]);   // the rows of tiles
      if ((y - ridge) % 5 === 0) R(g, L, y, w, 1, t[3]);
    }
    R(g, mid - W / 2 - 6, wallTop + 2, W + 12, 2, t[0]);   // the eaves' edge, and their tips curling up
    for (const [ex, d] of [[mid - W / 2 - 6, -1], [mid + W / 2 + 5, 1]]){ R(g, ex, wallTop, 1, 3, t[0]); R(g, ex + d, wallTop - 2, 1, 3, t[0]); dot(g, ex + d, wallTop - 3, t[2]); }
    R(g, mid - W / 2 + 12, ridge - 2, W - 24, 3, t[0]); R(g, mid - W / 2 + 13, ridge - 2, W - 26, 1, t[2]);   // the ridge, curling up at both ends
    for (const [ex, d] of [[mid - W / 2 + 12, -1], [mid + W / 2 - 13, 1]]){ R(g, ex + d, ridge - 4, 1, 3, t[0]); R(g, ex + 2 * d, ridge - 5, 1, 2, t[0]); }
  }));
  if (built.sign){
    const [tw, th] = writtenSize('学校', 2), pw = tw + 6, ph = th + 5, px = mid - Math.floor(pw / 2), py = wallTop - 7;   // the sign, under the eaves, over the door
    part('sign', c => {   // bare wood, with its writing dark; then painted yellow, its writing dark red
      R(g, px, py, pw, ph, c ? shade(c, -.55) : WOOD[0]); R(g, px + 1, py + 1, pw - 2, ph - 2, c || WOOD[3]); R(g, px + 1, py + 1, pw - 2, 1, c ? shade(c, .45) : WOOD[4]);
      write(g, '学校', px + 3, py + 3, c ? '#7A1E18' : WOOD[0], {gap: 2});
    });
    part('lanterns', c => {   // paper lanterns, then painted red
      const body = c ? shade(c, -.12) : '#E2D4B0', band = c ? shade(c, .18) : '#F6EEDA', rim = c ? GOLD_DOT : WOOD[1];
      for (const lx of [X + 6, X + W - 9]){ R(g, lx + 1, wallTop + 3, 1, 2, '#4A2C17'); oval(g, lx + 1, wallTop + 7, 2, 3, body); R(g, lx, wallTop + 6, 3, 1, band); R(g, lx, wallTop + 4, 3, 1, rim); R(g, lx + 1, wallTop + 11, 1, 2, rim); }
    });
  }
}
const GOLD_DOT = '#E2B84A';
// The school's frame, k of the way up (from 0 to 1: up, on the map; as the troop builds it, in the scene of building the
// school): the footing of small stones laid first, then the posts going up one by one, the beams, the braces, the roof's
// frame and a cross beam, and last a ladder (decided 21 October 2026: it had just popped up on the map).
function schoolFrame(g, o, k = 1){
  const X = o.x*T, Y = o.y*T, W = o.w*T, base = Y + o.h*T - 4, top = base - 28, peak = top - 22, mid = X + Math.round(W / 2);
  const posts = [X + 6, X + Math.round(W / 3), X + Math.round(W * 2 / 3), X + W - 7];
  const up = (from, to) => clamp((k - from) / (to - from), 0, 1);   // how far one part is up, as k goes from its from to its to
  const beam = (x0, y0, x1, y1, f) => { if (f > 0) woodLine(g, x0, y0, Math.round(x0 + (x1 - x0) * f), Math.round(y0 + (y1 - y0) * f)); };   // from (x0, y0), f of the way
  beam(X + 6, top, mid, peak, up(.76, .86)); beam(X + W - 7, top, mid, peak, up(.8, .9)); beam(mid, top, mid, peak, up(.84, .92));   // the roof's frame
  beam(mid - 12, top - 10, mid + 12, top - 10, up(.9, .96));                                                         // a cross beam
  posts.forEach((px, i) => beam(px, base, px, top, up(.16 + i * .08, .3 + i * .08)));                                // the posts
  beam(X + 4, top, X + W - 5, top, up(.52, .62)); beam(X + 4, top + 13, X + W - 5, top + 13, up(.56, .66));          // the beams
  beam(posts[0], top + 13, posts[1], top, up(.66, .72)); beam(posts[3], top + 13, posts[2], top, up(.7, .76));       // braces
  const stones = []; for (let sx = X + 2; sx < X + W - 4; sx += 7) stones.push(sx);
  stones.slice(0, Math.ceil(stones.length * up(0, .16))).forEach(sx => { oval(g, sx + 3, base + 1, 3, 2, GREY[0]); oval(g, sx + 3, base + 1, 2, 1, GREY[2]); dot(g, sx + 2, base, GREY[3]); });   // the footing
  if (k < .97) return;
  const lx = posts[2] + 9;   // a ladder against a post
  woodLine(g, lx, base, lx + 4, top + 2); woodLine(g, lx + 6, base, lx + 10, top + 2);
  for (let r = 1; r <= 4; r++){ const y = base - r * 6, f = (base - y) / (base - top - 2); R(g, Math.round(lx + 4 * f), y, 7, 1, WOOD[3]); }   // its rungs
}
// The big table for the troop's feast, w wide from X (three squares), under the big tree at the home ground, as much of it as
// is up (stage, as the troop sets it up: 1 its legs, 2 its top, with a red cloth for the feast hanging over the front, then
// a stone bowl from the cave at a time: 3 peaches, 4 apples, 5 an empty one, waiting for honey; and 6, once you've brought
// it, honey in that bowl, with a wooden dipper).
// The feast's big table: stone, like the book's (摆开石凳石桌, they set out stone stools and stone tables: decided 25 October
// 2026, after the game's owner asked where the feast was held; it was wood with a red cloth), set up a piece at a time:
// its two stone legs, then its slab, then a bowl at a time, peaches, apples, and an empty one, waiting for honey.
const SLAB = ['#7E776B', '#8C8478', '#A39C8E', '#C9C2B4', '#DDD6C8'];   // the feast's stone, darkest to lightest (its outline: CAVE_OUT)
function slabTable(g, X, Y, w, stage){   // a stone table for the feast, w wide from X: its legs (stage 1), then its slab (2)
  if (stage >= 1){
    if (shadows) blob(g, X + w/2, Y + 15, w/2 - 1, 2, ROCK_SHADOW);
    for (const x of [X + 4, X + w - 10]){ R(g, x, Y + 9, 6, 7, CAVE_OUT); R(g, x + 1, Y + 9, 4, 6, SLAB[1]); R(g, x + 1, Y + 9, 1, 6, SLAB[2]); }   // its legs, blocks of stone
  }
  if (stage >= 2){
    R(g, X + 1, Y, w - 2, 10, CAVE_OUT);                                                            // its slab's outline
    R(g, X + 2, Y + 1, w - 4, 4, SLAB[3]); R(g, X + 2, Y + 1, w - 4, 1, SLAB[4]);                 // its top, lit along the back
    R(g, X + 2, Y + 5, w - 4, 4, SLAB[2]); R(g, X + 2, Y + 8, w - 4, 1, SLAB[1]);                 // its front edge
    for (let x = X + 6; x < X + w - 4; x += 9) R(g, x, Y + 2 + (x % 3), 1, 1, SLAB[2]);            // specks in the stone
  }
}
// The feast's tables (chapter 1), set out under the big tree from the feast's start: the big one with peaches and apples
// piled on it, and the second bare, till you fetch the troop's bowls from the cave and they go on, three on each (decided
// 27 October 2026: they were set out with their bowls). The big one's bowls hold the peaches and apples, and an empty one,
// waiting for honey, and a bamboo cup of chopsticks goes at its end once the big monkey has made them; the second's wait
// for the cow's milk, yoghurt and cheese (a new table appeared each time till 27 October 2026). Their bowls' middles, from
// the table's left.
const TABLE_BOWLS = [8, 21, 34], SECOND_BOWLS = [16, 28, 40];   // (the second's leave room for a jug at its left end)
// (stage, as it's set up: 1 its legs, 2 its slab, 3 peaches and apples piled on it, 4 to 6 its bowls, the fruit in the first two,
// 7 a cup of chopsticks, 8 honey in the third bowl)
function feastTable(g, X, Y, w, stage){
  slabTable(g, X, Y, w, stage);
  [PEACHES, APPLES, null].forEach((fruits, i) => {
    const cx = X + TABLE_BOWLS[i], inBowl = stage >= 4 + i;
    if (inBowl) tableBowl(g, cx, Y + 5);
    if (fruits && stage >= 3) (inBowl ? [[-3, -6], [1, -6], [-1, -9]] : [[-3, -1], [1, -1], [-1, -4]]).forEach(([dx, dy]) => bigFruit(g, cx + dx, Y + 5 + dy, fruits));   // three, piled up
  });
  if (stage >= 7) chopstickCup(g, X + w - 6, Y + 5);
  if (stage >= 8){   // honey, up to the third bowl's rim, with a wooden dipper in it
    const cx = X + TABLE_BOWLS[2], by = Y + 5;
    bowlFull(g, cx, by, '#E8A93A', '#F7C95A', '#FFE9A8');
    R(g, cx + 2, by - 12, 2, 8, '#2E2A26'); R(g, cx + 2, by - 12, 1, 7, WOOD[3]); R(g, cx + 1, by - 13, 4, 2, '#2E2A26'); R(g, cx + 2, by - 13, 2, 1, WOOD[2]);
  }
}
// A bowl filled to its rim (its bottom at by), the top domed a little: honey or milk.
function bowlFull(g, cx, by, col, top, shine){
  R(g, cx - 5, by - 5, 11, 2, '#2E2A26'); R(g, cx - 4, by - 6, 9, 2, '#2E2A26');
  R(g, cx - 4, by - 5, 9, 1, col); R(g, cx - 3, by - 6, 7, 1, top); R(g, cx - 1, by - 6, 2, 1, shine);
}
// A bamboo cup of chopsticks at the end of a table, its bottom at by: a short green cup, a bundle of chopsticks sticking up.
function chopstickCup(g, cx, by){
  const OUT = '#2E2A26';
  for (const [dx, h] of [[-1, 6], [0, 7], [1, 5], [2, 6]]){ R(g, cx + dx, by - 6 - h, 1, h, '#E2C08A'); R(g, cx + dx, by - 6 - h, 1, 1, '#9A6A3A'); }   // the chopsticks
  R(g, cx - 3, by - 7, 7, 8, OUT); R(g, cx - 2, by - 6, 5, 6, '#7FAF48'); R(g, cx - 2, by - 6, 1, 6, '#B4DB7A'); R(g, cx - 2, by - 3, 5, 1, '#5E8A30');   // the cup, a joint round it
}
// The bees' hive at the home ground, three squares by two, by the wildflowers, as much of it as is up (stage, as the troop
// sets it up: 1 its low stone base, then a log hive at a time, each hollowed out of a log, with two bands round it, a little
// door at its foot and a straw cap, the middle one the tallest).
function hive(g, X, Y, stage){
  if (stage >= 1){
    if (shadows) groundShadow(g, X + 24, Y + 30, 22, 3);
    R(g, X + 2, Y + 23, 44, 8, CAVE_OUT); R(g, X + 3, Y + 24, 42, 2, SLAB[3]); R(g, X + 3, Y + 26, 42, 4, SLAB[2]); R(g, X + 3, Y + 29, 42, 1, SLAB[1]);
  }
  [[10, 17], [24, 20], [38, 17]].forEach(([cx, h], i) => {
    if (stage < 2 + i) return;
    const top = Y + 24 - h;
    R(g, X + cx - 6, top, 13, h, WOOD[0]); R(g, X + cx - 5, top, 11, h, WOOD[1]); R(g, X + cx - 5, top, 2, h, WOOD[2]); R(g, X + cx + 4, top, 1, h, '#5A3A22');
    R(g, X + cx - 5, top + 5, 11, 1, '#5A3A22'); R(g, X + cx - 5, top + h - 7, 11, 1, '#5A3A22');   // bands round it
    R(g, X + cx - 1, top + h - 4, 3, 3, '#1A100A');                                                 // its door
    for (let k = 0; k < 8; k++){ const sw = 18 - 2*k; R(g, X + cx - sw/2 + .5, top - k, sw, 1, k === 0 ? '#8A6A2A' : k % 2 ? '#D9B45A' : '#C9A24A'); }   // its straw cap
    R(g, X + cx - 9, top, 19, 1, '#7A5A22');
  });
}
function stoneStool(g, X, Y){   // a round stone stool beside the feast's table, for one monkey
  if (shadows) blob(g, X + 8, Y + 15, 5, 1.5, ROCK_SHADOW);
  R(g, X + 4, Y + 7, 8, 9, CAVE_OUT); R(g, X + 3, Y + 8, 10, 7, CAVE_OUT);
  R(g, X + 4, Y + 8, 8, 2, SLAB[4]); R(g, X + 5, Y + 8, 6, 1, '#E8E2D6');   // its top
  R(g, X + 4, Y + 10, 8, 4, SLAB[2]); R(g, X + 4, Y + 13, 8, 1, SLAB[1]);   // its side
}
function tableBowl(g, cx, by){   // a white bowl with a blue band round it (as 碗's picture), its bottom at by, seen a little from above: you can see into it
  const OUT = '#2E2A26';
  R(g, cx - 5, by - 6, 11, 1, OUT);                                                                           // its rim's back
  R(g, cx - 6, by - 5, 13, 2, OUT); R(g, cx - 5, by - 5, 11, 2, '#FFFFFF'); R(g, cx - 4, by - 5, 9, 1, '#C9C3B4');   // its rim, and inside it
  [4, 3, 2].forEach((w, k) => { R(g, cx - w - 1, by - 3 + k, 2*w + 3, 1, OUT); R(g, cx - w, by - 3 + k, 2*w + 1, 1, k === 0 ? '#4F82B0' : '#F4F1EA'); });   // its sides, the band round the top
  R(g, cx - 2, by, 5, 1, OUT);
}
function bigFruit(g, cx, cy, [col, shine]){   // a fruit a little bigger than on the trees, so it shows on the table
  R(g, cx - 1, cy - 2, 3, 5, '#2E2A26'); R(g, cx - 2, cy - 1, 5, 3, '#2E2A26');
  R(g, cx - 1, cy - 1, 3, 3, col); R(g, cx - 1, cy - 1, 1, 1, shine);
}
// The feast's second table, beside the first (chapter 1), as much of it as is up (stage, as the troop sets it up: 1 its
// legs, 2 its slab, 3 to 5 its empty bowls), and what's in its bowls (has: 1 the cow's milk, its thank-you, with a white jug
// of it at the table's end; 2 yoghurt too, heaped up, a wooden spoon in it; 3 and a round cheese), from the little dairy by
// the cow's pen.
const MILK = '#FBFAF4';
function milkTable(g, X, Y, w, stage, has){
  slabTable(g, X, Y, w, stage);
  const [mx, yx, cx] = SECOND_BOWLS.map(b => X + b), by = Y + 5;
  if (has >= 1) milkJug(g, X + 6, by);   // (at its left end)
  SECOND_BOWLS.forEach((b, i) => { if (stage >= 3 + i) tableBowl(g, X + b, by); });
  if (has >= 1) bowlFull(g, mx, by, '#EDEBE2', MILK, '#FFFFFF');
  if (has >= 2){   // yoghurt, thick, heaped up in its bowl, a wooden spoon in it
    R(g, yx - 4, by - 8, 9, 3, '#2E2A26'); R(g, yx - 3, by - 9, 7, 2, '#2E2A26');
    R(g, yx - 3, by - 7, 7, 2, '#FFFFFF'); R(g, yx - 2, by - 8, 5, 1, '#FFFFFF'); R(g, yx - 3, by - 6, 7, 1, '#E4E0D4');
    R(g, yx + 2, by - 14, 2, 8, '#2E2A26'); R(g, yx + 2, by - 14, 1, 7, WOOD[3]); R(g, yx + 1, by - 15, 4, 3, '#2E2A26'); R(g, yx + 2, by - 14, 2, 1, WOOD[3]);   // the spoon
  }
  if (has >= 3) roundCheese(g, cx, by - 3);
}
// The feast's table for the garden's fruit (chapter 1), beside the big one: a stone table three squares wide, drawn a
// square at a time (part: 0 its left end, 1 its middle, 2 its right end, from the whole table's picture), each square with
// its own bowl, so each fills on its own, in whatever order the fruit ripens: slices of watermelon (left), a bunch of
// grapes (middle) and bananas (right).
function fruitTableSquare(g, X, Y, part, stage, fruit){
  if (stage < 1) return;
  g.save(); g.beginPath(); g.rect(X - (part === 0 ? 4 : 0), Y - 24, T + (part === 0 || part === 2 ? 4 : 0), 60); g.clip();
  slabTable(g, X - part * T, Y, 3 * T, 2);
  g.restore();
  const cx = X + 8, by = Y + 5, OUT = '#2E2A26';
  tableBowl(g, cx, by);
  if (fruit === 'melon') for (const [dx, h] of [[-4, 6], [0, 8], [4, 6]]){   // slices standing in the bowl, red, rind down
    R(g, cx + dx - 2, by - 4 - h, 5, h, OUT);
    for (let k = 0; k < h - 2; k++){ const w = Math.max(1, Math.round((k + 1) * 3 / (h - 2))); R(g, cx + dx - Math.floor(w / 2), by - 3 - h + k, w, 1, k < 1 ? '#FF7A72' : '#E84848'); }
    R(g, cx + dx - 1, by - 5, 3, 1, '#2E8A3A');
  }
  if (fruit === 'grapes'){ grapes(g, cx - 5, by - 11); grapes(g, cx, by - 10); }
  if (fruit === 'bananas') for (const [dy, c] of [[0, '#E9C53A'], [-2, '#F2D24A'], [-4, '#F7DC5C']]){   // a hand of bananas, curving up out of it
    for (let i = 0; i < 10; i++){ const px = cx - 5 + i, py = by - 6 + dy - Math.round(Math.sin(i / 9 * Math.PI) * -2) - (i > 6 ? i - 6 : 0); R(g, px, py - 1, 1, 3, OUT); R(g, px, py, 1, 1, c); }
    R(g, cx + 5, by - 12 + dy, 1, 1, '#5A3A1E');
  }
}
// A white clay jug of milk, its bottom at by and its middle at cx: its spout on the left, its handle on the right, a blue
// band round its belly, milk at its top.
const MILK_JUG = [
  "oo.ooooo...",
  "oMoMMMMMo..",
  ".oowwwwwooo",
  "..owwwwwo.o",
  ".olwwwwwwoo",
  ".olbbbbbbo.",
  ".olwwwwwwo.",
  ".olwwwwwwo.",
  "..owwwwwo..",
  "...ooooo..."];
function milkJug(g, cx, by){
  const pal = {o:'#2E2A26', w:'#F4F1EA', l:'#FFFFFF', b:'#4F7FBF', M:MILK}, X = cx - 5, Y = by - MILK_JUG.length + 1;
  MILK_JUG.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) R(g, X + x, Y + y, 1, 1, pal[ch]); }));
}
function roundCheese(g, cx, by){   // a round cheese, a slice cut from it
  const OUT = '#2E2A26';
  R(g, cx - 5, by - 7, 11, 8, OUT); R(g, cx - 4, by - 6, 9, 6, '#F4C542'); R(g, cx - 4, by - 6, 9, 1, '#FFE58A');
  R(g, cx + 1, by - 6, 3, 3, '#EDB534'); R(g, cx + 1, by - 6, 3, 1, OUT);                                // where the slice was cut
  R(g, cx - 2, by - 3, 1, 1, '#C99328'); R(g, cx + 2, by - 2, 1, 1, '#C99328');                          // holes
}
// A great pine fallen along the dark pines' gully (the cow, chapter 1), hollow inside, its round end towards you: you crawl
// in at its far end and out of this one, and it's drawn over you (OVER_OBJECTS), open along its top while you're in it, so
// you see yourself crawling through (logOpening).
// Its shape, drawn at X, Y, w by h: the trunk from x0 to x1 (cx its middle) and from top to bot, lying along the gully; the
// hollow at its far end round fy; its near end's round face round ny, rx by ry.
function logShape(X, Y, w, h){
  const x0 = X + 3, x1 = X + w - 3, top = Y + 5, bot = Y + h - 5;
  return {x0, x1, cw: x1 - x0, cx: X + w / 2, top, bot, fy: top + 4, ny: bot - 9, rx: (x1 - x0) / 2, ry: 9};
}
// The rows of a round disc on its near end's face, rx_ by ry_, each [x, y, w], top to bottom.
function logDisc(L, rx_, ry_){
  const rows = [];
  for (let y = -ry_; y <= ry_; y++){ const half = Math.round(Math.sqrt(Math.max(0, 1 - (y / (ry_ + .5)) ** 2)) * rx_); rows.push([L.cx - half, L.ny + y, half * 2]); }
  return rows;
}
function hollowLog(g, X, Y, w, h){
  const BK = ['#2B1B0F', '#45301B', '#634428', '#835D38', '#A07448'];   // its bark, dark to light (lit from the upper left)
  const WD = ['#6E4B2C', '#9C7346', '#C29A66', '#DDBB86'];   // the wood inside it, dark to pale
  const L = logShape(X, Y, w, h), {x0, x1, cw, cx, top, bot} = L;   // the trunk, lying along the gully
  if (shadows) groundShadow(g, cx, bot + 1, w / 2 + 2, 4);
  // the trunk, round: light along its top left, dark down its right
  for (let x = x0; x < x1; x++){
    const k = (x - x0 + .5) / cw, c = k < .1 ? BK[1] : k < .3 ? BK[3] : k < .42 ? BK[4] : k < .7 ? BK[2] : k < .9 ? BK[1] : BK[0];
    const jag = Math.floor(rnd(x, 7, 903) * 3) + (x % 5 === 2 ? 2 : 0);   // its far end, broken off: jagged
    R(g, x, top + jag, 1, bot - top - jag, c);
  }
  for (let i = 0; i < 12; i++){   // the bark's long furrows, with a lit edge, broken here and there
    const fx = x0 + 2 + Math.floor(rnd(i, 1, 900) * (cw - 4)), fy = top + 8 + Math.floor(rnd(i, 2, 901) * (bot - top - 34)), fl = 7 + Math.floor(rnd(i, 3, 902) * 12);
    R(g, fx, fy, 1, fl, BK[0]); if (fx > x0 + 3 && fx < cx) R(g, fx - 1, fy + 1, 1, fl - 2, BK[4]);
  }
  for (const [mx, my, mw] of [[x0 + 3, top + 14, 7], [x0 + 5, top + 31, 5], [x0 + 2, top + 44, 4]]){   // moss along its top
    R(g, mx, my, mw, 2, '#5E9E4E'); R(g, mx + 1, my - 1, mw - 2, 1, '#7CC46B'); R(g, mx + 1, my + 2, mw - 3, 1, '#4C8A42');
  }
  for (const [fy, fw] of [[top + 21, 5], [top + 26, 4], [top + 30, 3]]){   // shelf fungus on its shady side, in tiers
    R(g, x1 - 1, fy, fw, 2, '#D9B57A'); R(g, x1, fy - 1, fw - 2, 1, '#EBCF98'); R(g, x1 - 1, fy + 2, fw, 1, '#8E6A3C');
  }
  R(g, x0 - 5, top + 36, 6, 3, BK[2]); R(g, x0 - 5, top + 36, 6, 1, BK[3]); R(g, x0 - 6, top + 36, 2, 3, WD[2]); R(g, x0 - 6, top + 37, 1, 1, WD[0]);   // a broken branch
  // its far end: the dark hollow inside, splinters of pale wood round it
  const fy = L.fy;
  for (let y = -2; y <= 2; y++){ const half = Math.round(Math.sqrt(1 - (y / 2.6) ** 2) * (cw / 2 - 4)); R(g, cx - half, fy + y, half * 2, 1, '#140C06'); }
  for (let i = 0; i < 7; i++) R(g, cx - cw / 2 + 4 + Math.floor(rnd(i, 4, 904) * (cw - 8)), fy - 3 + (i % 2) * 6, 2, 1, WD[2 + (i % 2)]);
  // its near end, cut round, facing you: rings of pale wood round the hollow you crawl out of
  const {ny, rx, ry} = L;
  const disc = (rx_, ry_, c) => { for (const [dx, dy, dw] of logDisc(L, rx_, ry_)) R(g, dx, dy, dw, 1, c); };
  disc(rx, ry, BK[1]); disc(rx - 1, ry - 1, WD[3]); disc(rx - 3, ry - 2, WD[2]); disc(rx - 4, ry - 3, WD[3]); disc(rx - 5, ry - 4, WD[1]);
  disc(rx - 6, ry - 5, '#24160B'); disc(rx - 8, ry - 6, '#140C06');
  R(g, cx - rx + 3, ny - ry + 2, 4, 1, '#EED3A0'); R(g, cx - 3, ny + ry - 2, 6, 1, WD[0]);   // a glint on its rim; earth in its mouth
  R(g, cx - rx - 1, bot - 2, 3, 2, '#5E9E4E'); R(g, cx + rx - 1, bot - 3, 3, 3, '#4C8A42'); R(g, cx + rx, bot - 5, 1, 2, '#7CC46B');   // ferns at its foot
}
// While you crawl through it, its top opens above the hollow, so you see whoever's in it (decided 8 November 2026, after
// playing it: drawn over you, it looked as if you walked under it, not through it): the opening along its middle, from the
// hollow at its far end to the rim of its near end, each column [x, y0, y1]; and the hollow in its near end, where you
// crawl out, each row [x, y, w]. LOG_HALF: half the opening's width (you're 16 pixels wide).
const LOG_HALF = 11;
function logOpening(L){
  const rim = logDisc(L, L.rx, L.ry), cols = [];
  for (let x = L.cx - LOG_HALF; x < L.cx + LOG_HALF; x++){
    const r = rim.find(([rx0, , rw]) => x >= rx0 && x < rx0 + rw);   // (its near end's rim, the first row of it at this column)
    cols.push([x, L.fy - 1, r ? r[1] : L.ny]);
  }
  return {cols, hole: logDisc(L, L.rx - 6, L.ry - 5)};
}
// Inside it, under whoever's crawling through: the wall on the left in shadow, the floor, the wall on the right lit (from
// the upper left), long fibres of old wood along the floor, and darker at its far end.
function logInside(g, L){
  const {cols} = logOpening(L), n = cols.length;
  cols.forEach(([x, y0, y1], i) => {
    const k = (i + .5) / n;
    R(g, x, y0, 1, y1 - y0, k < .12 ? '#140C06' : k < .26 ? '#21140A' : k < .45 ? '#2C1B0D' : k < .62 ? '#362211' : k < .76 ? '#4A3019' : k < .9 ? '#6A472A' : '#86603A');
    if (k > .26 && k < .62 && i % 3 === 1) for (let y = y0 + 4 + (i * 5) % 7; y < y1 - 3; y += 10) R(g, x, y, 1, 4, '#3F2A15');
    R(g, x, y0, 1, 3, '#140C06');
  });
}
// The opening's edges, over whoever's in it: the bark, cut, down each side, pale wood lit on the left.
function logEdges(g, L){
  const {cols} = logOpening(L), [lx, ly0, ly1] = cols[0], [rx, ry0, ry1] = cols[cols.length - 1];
  R(g, lx - 2, ly0, 1, ly1 - ly0, '#2B1B0F'); R(g, lx - 1, ly0, 1, ly1 - ly0, '#DDBB86');
  R(g, rx + 1, ry0, 1, ry1 - ry0, '#9C7346'); R(g, rx + 2, ry0, 1, ry1 - ry0, '#2B1B0F');
}
// The cow's pen at the home ground, seven squares by four, south of the road (the cow, chapter 1), as much of it as is up
// (stage, as the troop builds it: 1 the fence along its back, with its gate facing the road, standing open; 2 the fences
// down its sides; 3 the fence along its front; 4 a shelter at the back on the right, with a thatched roof; 5 hay, heaped
// up in it; 6 fresh water, a stone trough at the front on the left, fed by a bamboo pipe that comes in over the fence: the
// thirsty monkey's idea). Its fences stand on the squares round its edge; you can walk in through its gate, and inside,
// but for the shelter and the trough (the legend's partOf).
function cowPen(g, X, Y, w, h, stage){
  const OUT = '#2E2A26', EARTH = '#B39468', EARTH_DARK = '#9C7E55';
  const post = (px, py, ph) => { R(g, px, py, 3, ph, WOOD[0]); R(g, px + 1, py, 1, ph, WOOD[2]); R(g, px, py, 3, 1, '#3A2214'); };   // a post, its top dark
  const rails = (x0, y0, len) => { for (const dy of [2, 7]){ R(g, x0, y0 + dy, len, 2, WOOD[1]); R(g, x0, y0 + dy, len, 1, WOOD[3]); } };   // two rails along, from x0
  const side = sx => { for (const dx of [0, 3]){ R(g, sx + dx, Y + 12, 2, h - 16, WOOD[1]); R(g, sx + dx, Y + 12, 1, h - 16, WOOD[3]); } for (const py of [Y + 24, Y + 38]) post(sx, py, 9); };   // a fence down one side
  if (stage >= 1){
    // trampled earth: in at the gate, along to the shelter, and in front of the trough
    R(g, X + 17, Y + 10, 13, 26, EARTH); R(g, X + 30, Y + 30, 60, 8, EARTH); R(g, X + 64, Y + 32, 30, 12, EARTH); R(g, X + 32, Y + 38, 14, 6, EARTH);
    for (const [ex, ey] of [[X + 20, Y + 18], [X + 26, Y + 27], [X + 44, Y + 33], [X + 70, Y + 37], [X + 84, Y + 40]]) R(g, ex, ey, 2, 1, EARTH_DARK);   // hoofprints
    // the fence along the back, with the gate facing the road: its gateposts either side of the gate's square, the gate
    // swung open, inside
    rails(X + 7, Y + 2, 8); rails(X + 32, Y + 2, w - 39);
    for (const px of [X + 6, X + 14, X + 30, X + 46, X + 62, X + 78, X + 94, X + w - 8]) post(px, Y + 1, 13);
    R(g, X + 15, Y - 1, 1, 2, '#3A2214'); R(g, X + 31, Y - 1, 1, 2, '#3A2214');                          // the gateposts, a little taller
    R(g, X + 26, Y + 6, 3, 16, OUT); R(g, X + 27, Y + 6, 1, 15, WOOD[3]); R(g, X + 24, Y + 8, 3, 2, WOOD[1]); R(g, X + 24, Y + 16, 3, 2, WOOD[1]);   // the gate, open
  }
  if (stage >= 2){ side(X + 6); side(X + w - 11); }
  if (stage >= 3){
    rails(X + 7, Y + 50, w - 14);
    for (let px = X + 6; px < X + w - 8; px += 16) post(px, Y + 49, 13);
    post(X + w - 8, Y + 49, 13);
  }
  if (stage >= 4){   // the shelter, two squares wide, against the back fence: an open front, a plank back wall in shade, an earth floor, its posts on stones, a thatched roof
    const SX = X + 64, SW = 32;
    R(g, SX + 1, Y + 10, SW - 2, 21, '#2E1E10');                                                          // its outline
    R(g, SX + 3, Y + 12, SW - 6, 13, '#5A3B22'); for (let k = SX + 6; k < SX + SW - 4; k += 5) R(g, k, Y + 12, 1, 13, '#46301B');   // its back wall, planks
    R(g, SX + 3, Y + 12, SW - 6, 3, '#3A2616');                                                          // in shade under the roof
    R(g, SX + 3, Y + 12, 2, 19, '#6E4A2A'); R(g, SX + SW - 5, Y + 12, 2, 19, '#6E4A2A');                  // its side walls, seen inside
    R(g, SX + 5, Y + 25, SW - 10, 6, '#A88A5E'); R(g, SX + 5, Y + 25, SW - 10, 1, '#7E6440');              // its earth floor, where the wall meets it dark
    for (const [fx, fy] of [[8, 28], [13, 29], [21, 27], [25, 29]]) R(g, SX + fx, Y + fy, 2, 1, '#D9B45A');   // a few straws on it
    for (const px of [SX, SX + SW - 3]){ post(px, Y + 8, 23); R(g, px - 1, Y + 30, 5, 2, '#8C8A84'); R(g, px - 1, Y + 30, 5, 1, '#B4B2AA'); }   // its front posts, on stones
    for (let k = 0; k < 13; k++){ const inset = Math.max(0, 5 - k); R(g, SX - 3 + inset, Y + k, SW + 6 - 2*inset, 1, k === 12 ? '#8A6A2A' : k % 2 ? '#D9B45A' : '#C9A24A'); }   // the thatch
    for (let k = 4; k < SW + 4; k += 5) R(g, SX - 2 + k, Y + 3, 1, 7, '#B08A3A');                        // straw lines
  }
  if (stage >= 5){   // hay, heaped up in a mound on the shelter's floor, against its back wall, stalks sticking out
    const SX = X + 64, cx = SX + 16, rows = [10, 12, 13, 13, 13, 12];   // (half its width, from its top down)
    rows.forEach((hw, k) => { const y = Y + 23 + k; R(g, cx - hw - 1, y, 2*hw + 2, 1, '#9C7A2C'); R(g, cx - hw, y, 2*hw, 1, k === 0 ? '#F2D27A' : k % 2 ? '#E8C35A' : '#D9AE44'); });
    R(g, cx - 9, Y + 22, 18, 1, '#9C7A2C');
    for (const [hx, h] of [[-7, 3], [-2, 4], [3, 3], [8, 2]]) R(g, cx + hx, Y + 22 - h, 1, h, '#E8C35A');   // stalks
    for (const hx of [-6, 0, 5]) R(g, cx + hx, Y + 26, 2, 1, '#C99A3A');
  }
  if (stage >= 6){   // fresh water: a stone trough, filled by a bamboo pipe that comes in over the fence, on a stand of crossed sticks
    R(g, X + 17, Y + 38, 14, 10, OUT); R(g, X + 18, Y + 39, 12, 8, SLAB[2]); R(g, X + 18, Y + 46, 12, 1, SLAB[1]);   // the trough
    R(g, X + 19, Y + 40, 10, 4, '#5DA6D9'); R(g, X + 19, Y + 40, 10, 1, '#9FD0EE'); R(g, X + 23, Y + 42, 4, 1, '#CFEAF8');   // its water
    bambooPole(g, X + 1, Y + 26, 19);                                                                    // an upright bamboo, bringing the water up, outside the fence
    bambooPipe(g, X + 4, Y + 29, X + 24, Y + 33);                                                        // and its spout, over the fence
    R(g, X + 24, Y + 36, 1, 5, '#9FD0EE'); R(g, X + 25, Y + 36, 1, 4, '#CFEAF8');                          // water pouring in
  }
}
// An upright bamboo pole, at x, from y down h pixels to the ground: four pixels wide, outlined, lit on its left, its joints
// every few pixels, its top cut open.
function bambooPole(g, x, y, h){
  R(g, x - 1, y - 1, 6, h + 1, '#2F4A1A');
  for (let k = 0; k < h; k++){ const joint = k % 6 === 5; R(g, x, y + k, 4, 1, joint ? '#5E8A30' : '#7FAF48'); R(g, x, y + k, 1, 1, joint ? '#8FBF58' : '#B4DB7A'); }
  R(g, x, y, 4, 1, '#E2D6A0');                                                                           // its open top
  groundShadow(g, x + 2, y + h, 4, 1);
}
// A bamboo pipe from (x0, y0) to (x1, y1), going a little downhill: a round green stem, outlined, with a light stripe along
// its top, a joint every few pixels, and its open end cut across.
function bambooPipe(g, x0, y0, x1, y1){
  const len = x1 - x0;
  for (let k = 0; k <= len; k++){
    const x = x0 + k, y = Math.round(y0 + (y1 - y0) * k / len), joint = k % 7 === 6;
    R(g, x, y - 1, 1, 5, '#2F4A1A');                                                                     // its outline
    R(g, x, y, 1, 3, joint ? '#5E8A30' : '#7FAF48'); R(g, x, y, 1, 1, joint ? '#8FBF58' : '#B4DB7A');       // the stem, lit along its top
  }
  R(g, x1, Math.round(y1), 1, 3, '#E2D6A0');                                                             // its open end
}
// The little dairy by the cow's pen (chapter 1): a table under a thatched roof, two squares by two, where the thirsty
// monkey makes things from the cow's milk, as much of it as is up (stage, as the troop sets it up: 1 its back posts, in
// shade, with a shelf; 2 its table; 3 its front posts and thatched roof; 4 on the table, a wooden pail of milk and a clay pot
// with a cloth tied over it: something being made), and what's been made (has: 2 jars of yoghurt on its shelf, 3 and a
// round cheese beside them, with a slice of it on the table where the pot was).
function dairy(g, X, Y, stage, has){
  const OUT = '#2E2A26';
  const post = (px, py, ph) => { R(g, px, py, 3, ph, WOOD[0]); R(g, px + 1, py, 1, ph, WOOD[2]); };
  if (stage >= 1){
    groundShadow(g, X + 16, Y + 30, 16, 3);
    post(X + 3, Y + 4, 23); post(X + 26, Y + 4, 23);
    R(g, X + 6, Y + 5, 20, 16, '#5A4030');                                                    // the shade under the roof
    R(g, X + 3, Y + 14, 26, 3, WOOD[0]); R(g, X + 3, Y + 14, 26, 1, WOOD[3]);                // the shelf
    if (has >= 2) for (const jx of [X + 6, X + 11, X + 16]){                                 // jars of yoghurt: green, white at the top
      R(g, jx - 1, Y + 8, 6, 6, OUT); R(g, jx, Y + 9, 4, 5, '#8FC4A6'); R(g, jx, Y + 9, 1, 5, '#B8E0C8'); R(g, jx, Y + 8, 4, 1, '#FFFFFF'); }
    if (has >= 3){                                                                            // a round cheese
      R(g, X + 20, Y + 8, 8, 6, OUT); R(g, X + 21, Y + 9, 6, 5, '#F4C542'); R(g, X + 21, Y + 9, 6, 1, '#FFE58A');
      R(g, X + 25, Y + 10, 1, 1, '#C99328'); R(g, X + 22, Y + 12, 1, 1, '#C99328'); }
  }
  if (stage >= 2){   // the table at the front: a plank top, its legs
    R(g, X + 1, Y + 21, 30, 5, OUT); R(g, X + 2, Y + 22, 28, 2, WOOD[3]); R(g, X + 2, Y + 22, 28, 1, WOOD[4]); R(g, X + 2, Y + 24, 28, 1, WOOD[1]);
    R(g, X + 3, Y + 26, 3, 5, OUT); R(g, X + 4, Y + 26, 1, 4, WOOD[1]); R(g, X + 26, Y + 26, 3, 5, OUT); R(g, X + 27, Y + 26, 1, 4, WOOD[1]);
  }
  if (stage >= 4){   // on it: a wooden pail of milk, and a clay pot with a white cloth tied over it, or a slice of cheese
    R(g, X + 4, Y + 14, 10, 8, OUT); R(g, X + 5, Y + 15, 8, 7, WOOD[2]); R(g, X + 5, Y + 15, 2, 7, WOOD[3]);
    R(g, X + 5, Y + 17, 8, 1, '#5A3A22'); R(g, X + 5, Y + 20, 8, 1, '#5A3A22');
    R(g, X + 5, Y + 14, 8, 2, MILK); R(g, X + 6, Y + 14, 3, 1, '#FFFFFF');
    if (has < 3){
      R(g, X + 17, Y + 13, 11, 9, OUT); R(g, X + 18, Y + 15, 9, 7, '#C8784A'); R(g, X + 18, Y + 15, 2, 7, '#E09A66');   // the pot
      R(g, X + 17, Y + 12, 11, 4, OUT); R(g, X + 18, Y + 12, 9, 3, '#F4F1EA'); R(g, X + 18, Y + 12, 9, 1, '#FFFFFF');   // its cloth
      R(g, X + 18, Y + 15, 9, 1, '#C0392B');                                                  // tied with a red string
    } else {
      R(g, X + 18, Y + 16, 10, 6, OUT); R(g, X + 19, Y + 17, 8, 4, '#EDB534'); R(g, X + 19, Y + 17, 8, 1, '#FFE58A'); R(g, X + 21, Y + 18, 1, 1, '#C99328'); R(g, X + 24, Y + 19, 2, 1, '#C99328');
    }
  }
  if (stage >= 3){   // the thatched roof, over the top, and its front posts
    for (let k = 0; k < 8; k++){ const inset = Math.max(0, 4 - k); R(g, X - 3 + inset, Y + k, 38 - 2*inset, 1, k === 7 ? '#8A6A2A' : k % 2 ? '#D9B45A' : '#C9A24A'); }
    for (let k = 4; k < 34; k += 5) R(g, X - 2 + k, Y + 2, 1, 4, '#B08A3A');
    post(X + 1, Y + 7, 22); post(X + 28, Y + 7, 22);
  }
}
// A plain cloth awning, as the stalls in the human world's town have (the art review, decided 6 November 2026: red and
// white stripes looked like a seaside kiosk, not ancient China): a reddish brown, lit along its top, sagging a little
// between its ends, darker along its hem.
const AWNING = ['#86301F', '#B8452E', '#D2674E'];   // its hem, the cloth, its top
function awning(g, L, Y, w, h){   // w wide from L, its top at Y, h deep at its ends (two more in its middle)
  for (let i = 0; i < w; i++){
    const sag = Math.round(Math.sin(Math.PI * i / w) * 2);
    R(g, L + i, Y, 1, h + sag, AWNING[1]); R(g, L + i, Y, 1, 1, AWNING[2]); R(g, L + i, Y + h - 1 + sag, 1, 1, AWNING[0]);
  }
}
function stall(g, L, Y, w, empty = false){   // the shop owner's stall, w wide from L, standing on its squares: posts, a cloth awning, and a counter with fruit (empty: none, once he's moved)
  const top = Y + 16 - Math.round(w * .66), cy = Y + 16 - Math.round(w * .26);
  groundShadow(g, L + w/2, Y+15, w/2, 2);
  R(g, L+1, top+5, 2, Y+10-top, WOOD[1]); R(g, L+w-3, top+5, 2, Y+10-top, WOOD[1]);   // posts
  awning(g, L, top, w, 5);
  R(g, L, top, w, 1, '#8E241D');
  R(g, L+1, cy, w-2, Y+14-cy, WOOD[0]); R(g, L+2, cy+1, w-4, Y+12-cy, WOOD[3]); R(g, L+2, cy+1, w-4, 1, WOOD[4]);   // the counter
  if (empty) return;
  const a = Math.round(w*.25), b2 = Math.round(w*.6);
  fruit(g, [[a,-3],[a+3,-3]], L, cy, PEACHES); fruit(g, [[b2,-3],[b2+3,-3]], L, cy, APPLES);
}
// The 老板's new shop at the home ground (chapter 1), three squares by two (W by H pixels), as much of it as is up (stage, as
// the troop sets it up: 1 its posts and its back of woven bamboo, 2 its counter, 3 its roof, a cloth awning as his old
// stall's, 4 what he sells: headbands of every colour hanging from a pole, a basket of peaches and one of apples, and a pot
// of honey).
// The feast's fish (chapter 1): a small square stone table at the end of the second one, as much of it as is up (stage, as
// the troop sets it up: 1 its stone, a slab on a block; 2 a white plate on it, and the big fish you caught lying across
// it, a grey-green carp, its tail over the edge).
function fishTable(g, X, Y, stage){
  const OUT = '#2E2A26';
  if (stage >= 1){
    if (shadows) blob(g, X + 8, Y + 15, 7, 1.5, ROCK_SHADOW);
    R(g, X + 4, Y + 8, 8, 8, CAVE_OUT); R(g, X + 5, Y + 8, 6, 7, SLAB[2]); R(g, X + 5, Y + 14, 6, 1, SLAB[1]);   // its block
    R(g, X, Y + 3, 16, 6, CAVE_OUT); R(g, X + 1, Y + 4, 14, 2, SLAB[4]); R(g, X + 1, Y + 6, 14, 2, SLAB[2]);       // its slab
  }
  if (stage >= 2){
    R(g, X + 1, Y + 1, 14, 5, OUT); R(g, X + 2, Y + 2, 12, 3, '#F4F1EA'); R(g, X + 3, Y + 4, 10, 1, '#C9C3B4');   // a white plate
    R(g, X + 1, Y - 3, 11, 6, OUT); R(g, X + 2, Y - 2, 9, 4, '#7E9A6E'); R(g, X + 2, Y - 2, 9, 1, '#A8C090');      // the fish's body
    R(g, X + 3, Y + 1, 7, 1, '#D8D0A0');                                                                              // its pale belly
    R(g, X + 11, Y - 4, 4, 8, OUT); R(g, X + 12, Y - 3, 2, 6, '#5E7A5A');                                             // its tail
    R(g, X + 6, Y - 4, 3, 2, OUT); R(g, X + 3, Y - 1, 2, 2, '#FFFFFF'); R(g, X + 3, Y - 1, 1, 1, '#1E1A16');          // a fin, and its eye
    [[6, -1], [8, 0]].forEach(([dx, dy]) => R(g, X + dx, Y + dy, 1, 1, '#5A7650'));                                   // scales
  }
  if (stage >= 3){   // then a white bowl of shrimp in front of its tail, like the other tables' bowls
    R(g, X + 7, Y + 2, 9, 6, OUT); R(g, X + 8, Y + 2, 7, 5, '#F4F1EA'); R(g, X + 8, Y + 4, 7, 1, '#3F6FB8'); R(g, X + 9, Y + 6, 5, 1, '#C9C3B4');
    for (const [dx, dy] of [[8, 0], [10, -1], [12, 0], [9, 1], [12, 1]]){ R(g, X + dx, Y + dy, 3, 2, '#F47C72'); R(g, X + dx, Y + dy, 2, 1, '#FFB8A8'); }   // shrimp heaped in it
    R(g, X + 14, Y, 1, 2, '#C8483E'); R(g, X + 7, Y + 1, 1, 1, '#C8483E');   // tails over its rim
  }
}
// The feast's crab (chapter 1), on a stone table of its own: its block and slab (1), then a white plate with a big red crab
// on it, claws up (2).
function crabTable(g, X, Y, stage){
  const OUT = '#2E2A26';
  if (stage >= 1){
    if (shadows) blob(g, X + 8, Y + 15, 7, 1.5, ROCK_SHADOW);
    R(g, X + 4, Y + 8, 8, 8, CAVE_OUT); R(g, X + 5, Y + 8, 6, 7, SLAB[2]); R(g, X + 5, Y + 14, 6, 1, SLAB[1]);
    R(g, X, Y + 3, 16, 6, CAVE_OUT); R(g, X + 1, Y + 4, 14, 2, SLAB[4]); R(g, X + 1, Y + 6, 14, 2, SLAB[2]);
  }
  if (stage >= 2){
    R(g, X + 1, Y + 1, 14, 5, OUT); R(g, X + 2, Y + 2, 12, 3, '#F4F1EA'); R(g, X + 3, Y + 4, 10, 1, '#C9C3B4');   // a white plate
    R(g, X + 3, Y - 2, 10, 6, OUT); R(g, X + 4, Y - 1, 8, 4, '#E04A3C'); R(g, X + 5, Y - 1, 4, 1, '#F48A72');      // the crab's shell
    for (const sx of [0, 1]){ const cx = sx ? X + 12 : X + 1; R(g, cx, Y - 5, 3, 3, OUT); R(g, cx + (sx ? 0 : 1), Y - 4, 2, 2, '#E04A3C'); }   // its claws
    R(g, X + 6, Y - 3, 1, 2, OUT); R(g, X + 9, Y - 3, 1, 2, OUT);                                                    // its eyes
    [[2, 2], [2, 3], [13, 2], [13, 3]].forEach(([dx, dy]) => R(g, X + dx, Y + dy, 1, 1, '#A8322A'));               // its legs
  }
}
// The raft (chapter 1), on the sea at the water's edge, w wide: logs from dead pines side by side (1), tied with rope (2),
// and a long pole lying on it (3).
function raft(g, X, Y, w, stage){
  if (stage >= 1){
    R(g, X + 1, Y + 13, w - 2, 2, 'rgba(10,40,80,.35)');   // its shadow in the water
    for (let ly = Y + 2; ly < Y + 13; ly += 3){ R(g, X + 1, ly, w - 2, 3, '#4A3420'); R(g, X + 2, ly, w - 4, 2, WOOD[2]); R(g, X + 2, ly, w - 4, 1, WOOD[3]); R(g, X + 1, ly, 2, 3, WOOD[1]); R(g, X + w - 3, ly, 2, 3, WOOD[1]); }
  }
  if (stage >= 2) for (const rx of [X + 6, X + w - 8]){ R(g, rx, Y + 1, 2, 13, '#C9B57A'); R(g, rx, Y + 1, 1, 13, '#E4D49C'); }   // rope round them
  if (stage >= 3){ R(g, X + 3, Y + 6, w - 5, 2, '#3A2A18'); R(g, X + 4, Y + 6, w - 7, 1, '#B89A5E'); }   // the long pole
}
const SHOP_BANDS = ['#C0392B', '#F8E04A', '#3A6DD0', '#2FA350', '#F59AC6', '#F7F5EE', '#F06A1A'];
function shopHut(g, X, Y, W, H, stage){
  const OUT = '#2E2A26', post = (px, py, ph) => { R(g, px, py, 3, ph, OUT); R(g, px + 1, py, 1, ph - 1, WOOD[2]); };
  if (stage >= 1){
    if (shadows) groundShadow(g, X + W/2, Y + H - 1, W/2 - 1, 3);
    R(g, X + 4, Y + 5, W - 8, 17, '#6A4A2E');                                               // its back, woven bamboo
    for (let px = X + 6; px < X + W - 5; px += 3) R(g, px, Y + 5, 1, 17, '#7E5A38');
    for (let py = Y + 8; py < Y + 22; py += 4) R(g, X + 4, py, W - 8, 1, '#56391F');
    post(X + 3, Y + 4, 20); post(X + W - 6, Y + 4, 20);                                     // its back posts
  }
  if (stage >= 2){   // its counter, a plank on two stone blocks
    R(g, X + 1, Y + 20, W - 2, 5, OUT); R(g, X + 2, Y + 21, W - 4, 2, WOOD[3]); R(g, X + 2, Y + 21, W - 4, 1, WOOD[4]); R(g, X + 2, Y + 23, W - 4, 1, WOOD[1]);
    for (const bx of [X + 4, X + W - 12]){ R(g, bx, Y + 25, 8, H - 26, CAVE_OUT); R(g, bx + 1, Y + 25, 6, H - 27, SLAB[2]); R(g, bx + 1, Y + 25, 6, 1, SLAB[3]); }
  }
  if (stage >= 4){   // what he sells
    R(g, X + 6, Y + 8, W - 12, 1, WOOD[0]);                                                 // a pole across, under the roof
    SHOP_BANDS.forEach((c, k) => { const bx = X + 8 + k * 5; R(g, bx - 1, Y + 9, 5, 6, OUT); R(g, bx, Y + 9, 3, 5, c); R(g, bx + 1, Y + 10, 1, 3, OUT); });   // headbands, a loop of cloth each
    const basket = (bx, col) => { R(g, bx - 1, Y + 16, 11, 5, OUT); R(g, bx, Y + 17, 9, 3, '#B07A3A'); R(g, bx, Y + 18, 9, 1, '#8A5A2A');
      [[1, 14], [4, 13], [6, 14]].forEach(([dx, dy]) => bigFruit(g, bx + dx + 1, Y + dy + 1, col)); };
    basket(X + 6, PEACHES); basket(X + 19, APPLES);
    R(g, X + 33, Y + 13, 9, 8, OUT); R(g, X + 34, Y + 14, 7, 6, '#C8784A'); R(g, X + 34, Y + 14, 2, 6, '#E09A66'); R(g, X + 34, Y + 13, 7, 2, '#F2B632'); R(g, X + 35, Y + 13, 3, 1, '#FFE07A');   // a clay pot of honey
  }
  if (stage >= 3){   // its roof: a cloth awning, wider than it, tied down here and there, and its front posts under it
    awning(g, X - 2, Y - 3, W + 4, 7);
    for (let i = 6; i < W; i += 10) R(g, X - 2 + i, Y + 3 + Math.round(Math.sin(Math.PI * i / (W + 4)) * 2), 1, 2, AWNING[0]);   // its ties
    post(X, Y + 4, H - 4); post(X + W - 3, Y + 4, H - 4);
  }
}
function fruitTree(g, o, colours){   // a square and a half wide, reaching up, full of fruit, its leaves in layers as the trees'
  const X = o.x*T, Y = o.y*T;
  groundShadow(g, X+8, Y+14, 10, 2); trunk(g, X+6, Y+6, 4, 9);
  limbs(g, [[X+7, Y+6, X+2, Y+1, 1], [X+9, Y+6, X+14, Y+1, 1]]);
  cloudLeaves(g, [[8, 4, 11, 4], [3, -2, 6, 3], [13, -2, 6, 3], [8, -7, 7, 3]], X, Y, o.x*31 + o.y);
  fruit(g, [[1, 1], [9, -10], [13, 0], [5, 4], [14, 5], [-2, 3], [6, -4]], X, Y, colours);
}
// A durian tree (the hot spring valley's warm corner, chapter 1): taller than a fruit tree, its leaves in layers as the trees',
// and big spiky durians hanging under them on short stalks, olive green, as the 榴莲's picture.
const DURIAN = ['#3E4812', '#7E8C2A', '#AAB646'];   // its outline, the fruit, and its spikes catching the light
function durianFruit(g, x, y){   // one hanging durian, its stalk above it, outlined so it stands out against the leaves
  R(g, x + 2, y - 2, 1, 2, WOOD[0]);
  R(g, x, y + 1, 5, 4, DURIAN[0]); R(g, x + 1, y, 3, 6, DURIAN[0]);
  R(g, x + 1, y + 1, 3, 4, DURIAN[1]);
  dot(g, x + 1, y + 1, DURIAN[2]); dot(g, x + 3, y + 3, DURIAN[2]);
  dot(g, x - 1, y + 2, DURIAN[0]); dot(g, x + 5, y + 3, DURIAN[0]); dot(g, x + 2, y + 6, DURIAN[0]);   // spikes poking out
}
function durianTree(g, o){   // a tall tree, two squares wide at the top though it stands on one, reaching well above it
  const X = o.x*T, Y = o.y*T;
  groundShadow(g, X+8, Y+14, 12, 2); trunk(g, X+6, Y-6, 5, 21);
  limbs(g, [[X+7, Y-2, X-1, Y-8, 2], [X+9, Y-3, X+17, Y-9, 2], [X+8, Y-6, X+8, Y-16, 1]]);
  cloudLeaves(g, [[8, -4, 15, 4], [0, -10, 8, 3], [16, -11, 8, 3], [8, -16, 11, 3], [8, -21, 6, 2]], X, Y, o.x*29 + o.y);
  for (const [fx, fy] of [[-4, -1], [15, -2], [3, 1], [10, 0]]) durianFruit(g, X + fx, Y + fy);
}
/* ---------- the sports ground (操场), for PE at school: a sandy track and things for an ancient school's PE ---------- */
const LACQ = '#B0352A', LACQ_D = '#7A1F18', BRASS = '#E3A51C', CHALK = '#F4EEDC', POLE = '#8A5A32', POLE_D = '#5A3A22', POLE_L = '#B98A4E';
// The track: raked sand, three lanes a square wide (their numbers, 一 二 三, painted at the start: real characters you
// know), a line of white pebbles between them, the start line, and the finish: a red silk ribbon between two red posts.
// (W, H: its size in pixels, as big as its block.) The book's troop "runs about in the sand hollows" (跑沙窝).
function sandTrack(g, X, Y, W, H){
  R(g, X, Y + H, W, 2, 'rgba(0,0,0,.12)');
  R(g, X, Y, W, H, '#DDBF86');
  for (let i = 0; i < W * H / 10; i++){ const px = X + Math.floor(rnd(i, 1, 830) * W), py = Y + Math.floor(rnd(i, 2, 831) * H); R(g, px, py, 1, 1, i % 3 ? '#C9A86F' : '#EBD3A2'); }
  for (let py = Y + 3; py < Y + H; py += 4) for (let px = X + 16; px < X + W - 8; px += 7) R(g, px + (py % 8 ? 3 : 0), py, 3, 1, 'rgba(160,120,70,.25)');   // raked
  R(g, X, Y, W, 1, '#A9844F'); R(g, X, Y + H - 1, W, 1, '#A9844F');
  for (let k = 1; k < H / T; k++) for (let px = X + 2; px < X + W - 2; px += 4) R(g, px, Y + T * k, 2, 1, CHALK);   // pebbles between the lanes
  ['一', '二', '三'].slice(0, Math.round(H / T)).forEach((c, k) => write(g, c, X + 3, Y + T * k + 4, '#8A2A20'));
  R(g, X + 12, Y + 1, 2, H - 2, CHALK);                                                                   // the start line
  const fx = X + W - 5;
  R(g, fx - 1, Y + 1, 2, H - 2, CHALK);                                                                   // the finish line
  const post = (bx, by, h) => { R(g, bx, by - h, 3, h, LACQ); R(g, bx + 2, by - h, 1, h, LACQ_D); R(g, bx - 1, by - h - 2, 5, 2, BRASS); R(g, bx - 1, by - 1, 5, 2, '#5A4636'); };
  post(fx + 1, Y + 1, 20); post(fx + 1, Y + H + 3, 16);
  for (let py = Y - 15; py < Y + H - 9; py++){ const sg = Math.round(Math.sin((py - Y + 15) / (H + 6) * Math.PI) * 2); R(g, fx + 2 + sg, py, 1, 1, '#D8302A'); R(g, fx + 3 + sg, py, 1, 1, '#9E1F1A'); }   // the ribbon, sagging a little
  const by = Y + Math.round(H / 2) - 12; R(g, fx + 2, by, 4, 3, '#D8302A'); R(g, fx + 5, by - 2, 3, 3, '#D8302A'); R(g, fx + 5, by + 2, 3, 3, '#D8302A'); R(g, fx + 3, by + 3, 1, 5, '#9E1F1A');   // its bow
}
// A big war drum on a wooden stand, its head on top, brass studs round it: the old monkey beats it to start a race.
function bigDrum(g, X, Y){
  R(g, X + 2, Y + 14, 12, 2, 'rgba(0,0,0,.2)');
  for (let i = 0; i < 12; i++){ R(g, X + 2 + Math.round(i * .6), Y + 4 + i, 2, 1, POLE_D); R(g, X + 12 - Math.round(i * .6), Y + 4 + i, 2, 1, POLE); }   // the stand
  R(g, X + 1, Y - 6, 14, 12, LACQ); R(g, X, Y - 4, 16, 8, LACQ); R(g, X + 11, Y - 5, 4, 10, LACQ_D);      // the barrel
  for (const sy of [Y - 6, Y + 5]) for (let sx = X + 2; sx < X + 15; sx += 3) R(g, sx, sy, 1, 1, BRASS);   // brass studs
  oval(g, X + 8, Y - 7, 7, 2, '#E8D4A8'); R(g, X + 3, Y - 7, 10, 1, '#D4BC8A');                           // the head
  R(g, X + 12, Y - 13, 1, 7, POLE_L); R(g, X + 11, Y - 14, 3, 2, LACQ);                                   // a drumstick resting on it
}
// A red army banner on a pole, with a flame-toothed edge (and no writing on it): in chapter 3 of the book, Sun Wukong drills
// the troop like an army, with banners and flags.
function banner(g, X, Y){
  R(g, X + 5, Y + 12, 7, 3, '#8D8D84'); R(g, X + 7, Y - 26, 2, 39, POLE_D); R(g, X + 6, Y - 29, 4, 3, BRASS);
  for (let r = 0; r < 13; r++){ const w = 10 - Math.round(r / 3) + (r % 4 === 1 ? 1 : 0); R(g, X + 9, Y - 24 + r, w, 1, LACQ); R(g, X + 9 + w, Y - 24 + r, 1, 1, r % 2 ? '#1E2B26' : BRASS); }
  R(g, X + 9, Y - 24, 10, 1, BRASS); R(g, X + 9, Y - 12, 6, 1, '#1E2B26');
}
// Plum-blossom poles (梅花桩), wooden posts of different heights, placed like a plum blossom's five petals, for kung fu
// footwork: a little monkey of the troop balancing on the tallest. (A block of them, two squares by two.)
function plumPoles(g, X, Y){
  const posts = [[7, 6, 11], [25, 6, 13], [16, 15, 15], [7, 24, 9], [25, 24, 17]];
  for (const [px, py, h] of posts.sort((a, c) => a[1] - c[1])){
    const bx = X + px, by = Y + py + 6;
    R(g, bx - 3, by, 7, 2, 'rgba(0,0,0,.2)'); R(g, bx - 3, by - h, 7, h, POLE); R(g, bx + 2, by - h, 2, h, POLE_D); R(g, bx - 3, by - h, 1, h, POLE_L);
    oval(g, bx, by - h, 3, 1, POLE_L); R(g, bx - 1, by - h, 2, 1, '#D9B47A');
  }
  g.drawImage(monkeySprite('chaser', 'left', false, 0), X + 17, Y + 30 - 17 - 14);   // on the tallest, at the front
}
// A stone padlock (石锁), lifted to make you strong, in old Chinese martial arts.
function stoneLock(g, X, Y){
  R(g, X + 3, Y + 14, 11, 2, 'rgba(0,0,0,.2)');
  R(g, X + 3, Y + 7, 10, 8, '#8E8E85'); R(g, X + 2, Y + 8, 12, 6, '#8E8E85'); R(g, X + 3, Y + 7, 10, 2, '#B4B4AA'); R(g, X + 3, Y + 13, 10, 2, '#6E6E66');
  R(g, X + 5, Y + 2, 6, 2, '#9E9E95'); R(g, X + 4, Y + 3, 2, 5, '#9E9E95'); R(g, X + 10, Y + 3, 2, 5, '#7E7E76');   // its handle
}
// A red rack of wooden staffs (w squares wide), one banded with gold (a nod to the golden-hooped staff he'll get from the
// Dragon King), and a spear with a red tassel: the book's troop made spears of bamboo and swords of wood.
function weaponRack(g, X, Y, w){
  const W = w * T;
  R(g, X + 1, Y + 13, W - 2, 2, 'rgba(0,0,0,.2)');
  R(g, X + 2, Y - 8, W - 4, 2, LACQ); R(g, X + 2, Y - 7, W - 4, 1, LACQ_D);                               // the back rail
  for (const [sx, col, gold] of [[6, POLE_L], [10, POLE], [14, POLE_D, true], [19, POLE_L], [24, null]]){
    if (!col){ R(g, X + sx, Y - 22, 1, 35, POLE_D); R(g, X + sx - 1, Y - 28, 3, 1, '#C9CFD4'); R(g, X + sx, Y - 31, 1, 4, '#E2E7EA'); R(g, X + sx - 1, Y - 27, 3, 2, '#C9CFD4');   // the spear's blade
      R(g, X + sx - 2, Y - 25, 5, 3, '#D8302A'); R(g, X + sx - 1, Y - 22, 3, 2, '#9E1F1A'); continue; }   // and its red tassel
    R(g, X + sx, Y - 26, 2, 39, col);
    if (gold){ R(g, X + sx, Y - 26, 2, 3, BRASS); R(g, X + sx, Y + 9, 2, 3, BRASS); }
  }
  for (const ux of [X + 2, X + W - 4]){ R(g, ux, Y - 10, 2, 24, LACQ); R(g, ux + 1, Y - 10, 1, 24, LACQ_D); R(g, ux - 1, Y - 11, 4, 2, BRASS); }   // its uprights
  R(g, X + 2, Y + 3, W - 4, 2, LACQ); R(g, X + 2, Y + 4, W - 4, 1, LACQ_D);                                // the front rail
  R(g, X + 1, Y + 11, W - 2, 3, POLE_D);
}
const ROW_OBJECTS = ['rocks', 'stall', 'stallEmpty', 'railing', 'weaponRack', 'feastTableBare', 'feastTableBowls', 'feastTable', 'feastTableHoney', 'milkTableBare', 'milkTableEmpty', 'milkTable', 'milkTableYog', 'milkTableCheese', 'raft'];   // side by side, these make one object as wide as the row
// Big objects set up as you watch (the setUp step, js/world.js): how many pieces each goes up in, one after another (its
// art draws stage of them, all of them if it's not given, none at 0); several go up one after another, such as the feast's
// table and then its stools. (One that's the same thing with something more, such as the milk's table with a jar of
// yoghurt on it, goes up in just that: the rest is there already.)
const OBJECT_STAGES = {shop:4, fishTable:2, fishTableShrimp:1, crabTable:2, raft:3, feastTableBare:3, feastTableBowls:3, feastTable:1, stoneStool:1, hive:4, pen:6, milkTableBare:2, milkTableEmpty:3, milkTable:1, milkTableYog:1, milkTableCheese:1, dairy:4, dairyYog:1, dairyCheese:1, trellis:3, bananaHome:3, fruitTableL:1, fruitTableM:1, fruitTableR:1, fruitTableMelon:1, fruitTableGrapes:1, fruitTableBananas:1};
const BLOCK_OBJECTS = ['shop', 'frame', 'school', 'blackboard', 'timetable', 'classWindow', 'tablet', 'archway', 'hollowTree', 'hive', 'pen', 'dairy', 'dairyYog', 'dairyCheese', 'hollowLog', 'trellis', 'trellisRipe', 'bananaPlant', 'bananaHome', 'bananaHomeRipe', 'sandTrack', 'plumPoles'];
const OVER_OBJECTS = ['hollowLog'];   // these go over the characters on their squares too, so you're inside (a hollow log you crawl through: it shakes as you do, and opens along its top, so you see yourself in it: logOpening)   // and these one object as big as the block of them (such as the school's frame on its plot)
// The big objects in the place you're in, from its map: {look, x, y, w, h}, (x, y) being the top-left square they
// stand on. A block of the same tree letter two squares by two is one big tree; a row of rocks is one pile, and a row of
// stall letters one stall; a block of frame letters is one frame, with any squares in it that are part of it but can be
// walked on (a legend's partOf, such as the inside of the cow's pen, and its gate); anything else stands on its own square.
// They come from the top of the map down, the order they're drawn in.
function mapObjects(){
  const out = [], taken = new Set(), key = (x, y) => x + ',' + y;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++){
    const t = tileAt(x, y);
    if (!OBJECT_ART[t.look] || taken.has(key(x, y))) continue;
    const same = (a, c) => tileAt(a, c) === t && !taken.has(key(a, c));
    const part = (a, c) => (same(a, c) || (tileAt(a, c).partOf === t.look && !taken.has(key(a, c))));   // (or a square that's part of it, though you can walk on it, such as the inside of the cow's pen: partOf)
    let w = 1, h = 1;
    if (t.look === 'tree' && same(x+1, y) && same(x, y+1) && same(x+1, y+1)){ w = 2; h = 2; }
    else if (ROW_OBJECTS.includes(t.look)) while (same(x+w, y)) w++;
    else if (BLOCK_OBJECTS.includes(t.look)){ while (part(x+w, y)) w++; while ([...Array(w).keys()].every(a => part(x+a, y+h))) h++; }
    for (let a = 0; a < w; a++) for (let c = 0; c < h; c++) taken.add(key(x+a, y+c));
    out.push({look:t.look, x, y, w, h, ...(t.deck ? {deck:t.deck} : {})});   // (deck: how many things are on it, such as sacks on the docker's boat)
  }
  return out.sort((p, q) => (p.y + p.h) - (q.y + q.h));
}
// The big objects in the place you're in, each {look, x, y, w, h} with: key (which it is), x0, y0, pw, ph (where its picture
// goes on the map, in pixels, and its size), and the parts of its picture it's drawn in, each [x, y, w, h] from its corner:
// under (its squares and below, under the characters) and over (what reaches up above its squares, over the characters,
// and for a tree with wide branches, its leaves beside them too, so you go through them as you pass, not over them). Those
// that never move are drawn straight into two layers for the whole place, baseCanvas and topCanvas (baked); the fruit
// trees, which rustle, have two pictures of their own, base and top, drawn every frame, with leafy (the squares where
// walking in makes it rustle) and rustle (when it last did).
let OBJECT_PIECES = [];
const PIECE_UP = 32, PIECE_SIDE = 16;   // room in its picture above and beside an object's squares, for what reaches out of them
const LEAFY = ['tree', 'peachTree', 'appleTree', 'durianTree'];   // what has leaves: they go over the characters beside it too, and rustle
const COLLECTABLE = [];   // the squares in the place you're in with something to collect (a part of their onLook has sparkle)
const objectKey = o => `${o.look}@${o.x},${o.y},${o.w},${o.h}${o.deck ? '+' + o.deck : ''}`;   // (with what's on its deck: drawn again as that changes)
function pieceOf(o){
  const x0 = o.x*T - PIECE_SIDE, y0 = o.y*T - PIECE_UP, pw = o.w*T + 2*PIECE_SIDE, ph = PIECE_UP + o.h*T + 4, right = PIECE_SIDE + o.w*T;
  const wide = LEAFY.includes(o.look), beside = wide ? [[0, PIECE_UP, PIECE_SIDE, ph - PIECE_UP], [right, PIECE_UP, pw - right, ph - PIECE_UP]] : [];
  const p = {...o, key:objectKey(o), x0, y0, pw, ph, under:[[0, PIECE_UP, pw, ph - PIECE_UP]], over:OVER_OBJECTS.includes(o.look) ? [[0, 0, pw, ph]] : [[0, 0, pw, PIECE_UP], ...beside], rustle:-1e9,
    leafy: wide && o.look !== 'tree' ? [[o.x-1, o.y], [o.x+1, o.y]] : null,   // (where walking in makes a wide fruit tree rustle: the squares right beside it)
    crawl: OVER_OBJECTS.includes(o.look)};   // (one you crawl through, which shakes as you do: crawlThrough, js/draw.js)
  if (p.leafy || p.crawl) for (const [k, parts, over] of [['base', p.under, false], ['top', p.over, true]]){   // its own pictures
    const c = p[k] = document.createElement('canvas'); c.width = pw; c.height = ph;
    drawObject(c.getContext('2d'), p, parts, over, null, x0, y0);
  }
  return p;
}
// Draws object p into g, which starts at ox, oy on the map (a layer for the whole map, or its own picture), just inside
// these parts of its picture, and inside clip ([x, y, w, h] on the map) if given. What goes over the characters (over)
// has no shadows: they stay on the ground.
function drawObject(g, p, parts, over, clip, ox = 0, oy = 0){
  g.save(); g.translate(-ox, -oy);
  g.beginPath(); for (const [x, y, w, h] of parts) g.rect(p.x0 + x, p.y0 + y, w, h); g.clip();
  if (clip){ g.beginPath(); g.rect(...clip); g.clip(); }
  let drawn = false;
  if (drawSeason) try {   // in a season (js/seasons.js): its picture for the season, on the canvas the pieces share, then here
    g.drawImage(seasonObject(p, !over), 0, 0, p.pw, p.ph, p.x0, p.y0, p.pw, p.ph); drawn = true;
  } catch (e){ seasonTrouble(e); }
  if (!drawn){ shadows = !over; OBJECT_ART[p.look](g, p); shadows = true; }
  g.restore();
}
// If a season's colours can't be drawn (a phone that won't make a canvas, say), what was being drawn is drawn as it is
// in summer, never left out, so the map is never blank (decided 7 November 2026, after playing it); said once.
let seasonTroubled = false;
function seasonTrouble(e){ if (!seasonTroubled){ seasonTroubled = true; console.warn('Drawn as in summer: the season’s colours failed', e); } }
// In a season (js/seasons.js), the map's layers are drawn in memory first, then handed to the graphics chip whole: the
// squares' and objects' pictures for the season are made in memory, and handed over one by one they were hundreds of
// little pictures for a phone's graphics chip to take in as you walked into a place (decided 7 November 2026, after
// playing it: the pine wood still froze as you walked in). Two canvases in memory, as two layers are drawn at once (the
// objects' bottoms and tops), each emptied once it's handed over. In summer, straight onto the layers, as ever.
const STAGES = [memCanvas(0, 0), memCanvas(0, 0)];
function staged(n, [x, y, w, h]){   // in a season, stage n as big as the box [x, y, w, h] on the map, to draw on at map pixels
  if (!drawSeason) return null;
  const c = STAGES[n]; c.width = w; c.height = h;   // (which empties it)
  const g = memContext(c); g.translate(-x, -y);
  return g;
}
function handOver(n, layer, [x, y, w, h]){   // stage n onto the layer's box, in place of what was there; then emptied
  const lg = layer.getContext('2d'), c = STAGES[n];
  lg.clearRect(x, y, w, h); lg.drawImage(c, x, y); c.width = c.height = 0;
}
// The objects that never move, into the two layers (only inside clip, [x, y, w, h] on the map, if given).
function bakeObjects(clip){
  const box = clip || [0, 0, COLS*T, ROWS*T], sb = staged(0, box), st = staged(1, box);
  const bg = sb || baseCanvas.getContext('2d'), tg = st || topCanvas.getContext('2d');
  if (clip && !sb){ bg.clearRect(...clip); tg.clearRect(...clip); }
  for (const p of OBJECT_PIECES){
    if (p.leafy || p.crawl || (clip && !overlaps([p.x0, p.y0, p.pw, p.ph], clip))) continue;
    drawObject(bg, p, p.under, false, clip); drawObject(tg, p, p.over, true, clip); p.baked = true;
  }
  if (sb){ handOver(0, baseCanvas, box); handOver(1, topCanvas, box); }
}
const overlaps = ([ax, ay, aw, ah], [bx, by, bw, bh]) => ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
// The ground of the squares from x0, y0 to x1, y1 (all of them if none are given), and only inside clip if given.
function drawTiles(clip, x0 = 0, y0 = 0, x1 = COLS - 1, y1 = ROWS - 1){
  const box = clip || [0, 0, COLS*T, ROWS*T], g = staged(0, box) || mg;   // (in a season, in memory first: just the box)
  if (clip && g === mg){ mg.save(); mg.beginPath(); mg.rect(...clip); mg.clip(); mg.clearRect(...clip); }
  for (let y = Math.max(0, y0); y <= Math.min(ROWS - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(COLS - 1, x1); x++){
    drawSquare(g, x*T, y*T, x, y);
  }
  if (g !== mg) handOver(0, mapCanvas, box); else if (clip) mg.restore();
}
// What the map was drawn for: the place, the school's paint, and each square's tile (patchMap compares them).
let drawnFor = null;
const tilesNow = () => MAP.map((r, y) => [...r].map((c, x) => tileAt(x, y)));
const paintNow = () => Object.entries(paintedParts()).join();
function afterDrawing(){
  mapStory = mapStoryNow();   // (what the map letters that change with the story are, as it's drawn)
  drawnFor = {place:PLACE, paint:paintNow(), tiles:tilesNow(), season:drawSeason};
  COLLECTABLE.length = 0;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if ((tileAt(x, y).onLook || []).some(p => p.sparkle)) COLLECTABLE.push([x, y]);
  buildGloom();
}
// A phone can wipe the canvases a page keeps, to save memory, such as while the game's in the background (a browser
// may say so, contextrestored, or not): the map's layers are drawn once for each place, so when they've been wiped,
// they're drawn again, as the browser says so or as you come back to the game (the square you're on is always drawn,
// so it's see-through only once wiped; decided 7 November 2026, after playing it: the map came up blank).
function mapWiped(){
  try { return !!drawnFor && drawnFor.place === PLACE && mg.getImageData(pl.x*T + 8, pl.y*T + 8, 1, 1).data[3] === 0; } catch (e){ return false; }
}
const redrawIfWiped = () => { if (mapWiped()) buildMap(); };
for (const c of [mapCanvas, baseCanvas, topCanvas]) c.addEventListener('contextrestored', () => { if (drawnFor) buildMap(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) redrawIfWiped(); });
addEventListener('pageshow', redrawIfWiped);
// An area's colours 'soft' (the human world's, decided 6 November 2026, from the art proposal): a little less bright and a
// little warmer, a filter over the whole screen (css: #screen.soft), so everything in it changes together, characters and
// scenes too; in each of its places but those borrowed from an area before it (Flower Fruit Mountain, bright as it was).
const softColours = () => AREA.colours === 'soft' && !(PLACES[PLACE] || {}).borrowed;
function buildMap(){   // the place you're in: the ground, then the big objects' pictures
  drawSeason = seasonLook();   // (in its season, if it has one: js/seasons.js)
  cv.classList.toggle('soft', softColours());
  if (mapCanvas.width !== COLS*T || mapCanvas.height !== ROWS*T){ mapCanvas.width = COLS*T; mapCanvas.height = ROWS*T; }   // a place of another size
  drawTiles();
  OBJECT_PIECES = mapObjects().map(pieceOf);
  for (const c of [baseCanvas, topCanvas]){ c.width = COLS*T; c.height = ROWS*T; }   // (which clears them)
  bakeObjects();
  afterDrawing();
}
// When the story changes a few of the map's squares, such as a dry pine you've knocked down (a stump now), only they are
// drawn again, with the squares beside them (whose edges may change), and the big objects that have gone or are new,
// with whatever they overlap. So the game doesn't stop while a whole place is drawn again: the pine wood, with its 671
// pines, took two seconds on a phone (decided 22 October 2026). Gives false if it must all be drawn again instead
// (another place, the school's paint, or most of the map changing).
function patchMap(){
  if (!drawnFor || drawnFor.place !== PLACE || drawnFor.paint !== paintNow() || drawnFor.season !== seasonLook()) return false;   // (or the season's changed)
  const tiles = tilesNow();
  let x0 = COLS, y0 = ROWS, x1 = -1, y1 = -1;
  tiles.forEach((row, y) => row.forEach((t, x) => { if (t !== drawnFor.tiles[y][x]){ x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }));
  if (x1 >= 0 && (x1 - x0 + 3) * (y1 - y0 + 3) > COLS * ROWS / 2) return false;
  const was = new Map(OBJECT_PIECES.map(p => [p.key, p]));
  const pieces = mapObjects().map(o => was.get(objectKey(o)) || pieceOf(o));   // (those still there kept as they are, rustling and all)
  const kept = new Set(pieces), moved = [...OBJECT_PIECES.filter(p => !kept.has(p)), ...pieces.filter(p => !was.has(p.key))];
  OBJECT_PIECES = pieces;
  if (x1 >= 0) drawTiles([(x0 - 1)*T, (y0 - 1)*T, (x1 - x0 + 3)*T, (y1 - y0 + 3)*T], x0 - 2, y0 - 2, x1 + 2, y1 + 2);   // (the squares beside them too, and what reaches into those)
  if (moved.length){
    const xs = moved.flatMap(p => [p.x0, p.x0 + p.pw]), ys = moved.flatMap(p => [p.y0, p.y0 + p.ph]);
    bakeObjects([Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]);
  }
  afterDrawing();
  return true;
}
// A gloomy place (a place's gloom, such as the pine wood's), made ready once for the place (drawGloom, js/draw.js, draws
// it): its shade, one pixel a square, darkest where the trees are thickest (deep) and lightest where it's open (open),
// worked out from how open each square's surroundings are, with sunshine on grass (a glade); and sunbeams slanting down
// into the open places. Gloomy, but always the daytime, never night, which would look as if night had fallen there
// while the home ground is in sunshine (decided 21 October 2026).
let GLOOM = null;   // the place's gloom; open: how open each square's surroundings are (0 deep in the trees, 1 wide open);
                    // shade: how dark each square is (0 to 1); beams: the squares where sunbeams land
const gloomCanvas = document.createElement('canvas'), beamCanvas = document.createElement('canvas');
function buildGloom(){
  const gl = PLACES[PLACE].gloom;
  GLOOM = null;
  if (!gl) return;
  const isClear = MAP.map((r, y) => [...r].map((c, x) => { const t = tileAt(x, y); return !!t.walk || WATERY.includes(t.look); }));   // (each square looked at once)
  const clear = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && isClear[y][x];   // (beyond the map: more trees)
  const open = [], shade = [], beams = [];
  gloomCanvas.width = COLS; gloomCanvas.height = ROWS;
  const g = gloomCanvas.getContext('2d');
  for (let y = 0; y < ROWS; y++){ open[y] = []; shade[y] = []; for (let x = 0; x < COLS; x++){
    let n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) n += clear(x + dx, y + dy);
    const o = open[y][x] = n / 25, sunny = GRASS_FLOOR.includes(tileAt(x, y).look);
    const a = shade[y][x] = sunny ? 0 : +(gl.deep - (gl.deep - gl.open) * Math.min(1, o / .7)).toFixed(3);
    g.fillStyle = `rgba(12,28,22,${a})`; g.fillRect(x, y, 1, 1);
  } }
  beamCanvas.width = COLS*T; beamCanvas.height = ROWS*T;
  const bg = beamCanvas.getContext('2d');
  for (let y = 1; y < ROWS - 1; y += 3) for (let x = 1 + y % 2; x < COLS - 1; x += 3){   // a sunbeam slanting down into each open place (but for a place with none, beams: false, such as the demon's mountain)
    if (gl.beams === false || open[y][x] < .62 || !clear(x, y)) continue;
    beams.push([x, y]);
    const bx = x*T + 8, by = y*T + 14, sh = bg.createLinearGradient(bx - 30, by - 60, bx, by);
    sh.addColorStop(0, 'rgba(255,246,200,0)'); sh.addColorStop(1, 'rgba(255,246,200,.3)');
    bg.fillStyle = sh; bg.beginPath(); bg.moveTo(bx - 40, by - 64); bg.lineTo(bx - 26, by - 64); bg.lineTo(bx + 9, by); bg.lineTo(bx - 7, by); bg.closePath(); bg.fill();
    const pool = bg.createRadialGradient(bx, by - 2, 1, bx, by - 2, 12);   // and where it lands
    pool.addColorStop(0, 'rgba(255,248,210,.3)'); pool.addColorStop(1, 'rgba(255,248,210,0)');
    bg.fillStyle = pool; bg.save(); bg.translate(bx, by - 2); bg.scale(1, .5); bg.beginPath(); bg.arc(0, 0, 12, 0, 7); bg.fill(); bg.restore();
  }
  GLOOM = {...gl, open, shade, beams};
}
// Backdrops for battles and animals' questions, where a place has one (its backdrop): pines, a gloomy pine wood (in the
// daytime: sunbeams, never night), drawn once with the map's own pines. Each is a scene's background (css/game.css:
// --backdrop-pines). Otherwise the scene is a meadow, or a cliff if that's where the animal lives (home 山).
const BACKDROPS = {
  pines(){
    const W = 72, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), sky = g.createLinearGradient(0, 0, 0, 62);
    sky.addColorStop(0, '#5E7C6A'); sky.addColorStop(1, '#9DB79F'); g.fillStyle = sky; g.fillRect(0, 0, W, 62);
    for (let i = 0; i < 9; i++) pine(g, i * 9 - 6, 44 + (i % 3) * 2, i + 7);   // the far pines, in a row
    g.fillStyle = 'rgba(157,183,159,.5)'; g.fillRect(0, 0, W, 64);              // (hazy, far off)
    R(g, 0, 60, W, H - 60, '#5B8C50');                                           // the floor, strewn with needles
    for (let i = 0; i < 90; i++) R(g, Math.floor(rnd(i, 3, 1) * W), 60 + Math.floor(rnd(i, 4, 2) * (H - 60)), 2, 1, ['#4C7A43', '#A57A48', '#6E9A5E'][i % 3]);
    pine(g, -9, 46, 3); pine(g, 64, 44, 5);                                       // near pines, at the sides
    for (const [x, w] of [[14, 7], [40, 5]]){                                     // sunbeams
      g.fillStyle = 'rgba(255,246,200,.16)'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w + 22, 78); g.lineTo(x + 22, 78); g.closePath(); g.fill();
    }
    g.fillStyle = 'rgba(225,232,222,.22)'; g.fillRect(0, 55, W, 9);              // mist, low over the floor
    return c;
  },
  flowers(){   // the bees' valley: a bright sky, its grey cliffs all round, and the ground thick with flowers
    const W = 72, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), sky = g.createLinearGradient(0, 0, 0, 40);
    sky.addColorStop(0, '#7EC4F0'); sky.addColorStop(1, '#CDEBFA'); g.fillStyle = sky; g.fillRect(0, 0, W, 40);
    R(g, 0, 30, W, 30, '#8E877E');                                               // the cliffs, far off
    for (let x = 0; x < W; x += 6){ const h = 2 + Math.floor(rnd(x, 1, 5) * 4); R(g, x, 30 - h, 6, h + 1, '#A39C91'); R(g, x, 30 - h, 6, 1, '#C4BDB1'); }
    for (let i = 0; i < 12; i++) R(g, Math.floor(rnd(i, 2, 6) * W), 34 + Math.floor(rnd(i, 3, 7) * 22), 1, 3, '#77706A');   // cracks
    R(g, 0, 56, W, H - 56, '#6DBB5C');                                            // the meadow
    const cols = ['#F48FB1', '#FFFFFF', '#F7D23E', '#E8343C', '#B98AE8', '#F28C28'];
    for (let i = 0; i < 150; i++){ const x = Math.floor(rnd(i, 8, 3) * W), y = 58 + Math.floor(rnd(i, 9, 4) * (H - 58)); R(g, x, y + 1, 1, 2, '#3E8A3E'); R(g, x, y, 2, 1, cols[i % cols.length]); }
    return c;
  }
};
if (document.documentElement) for (const [name, draw] of Object.entries(BACKDROPS)) document.documentElement.style.setProperty(`--backdrop-${name}`, `url(${draw().toDataURL()})`);
// A battle's or an animal's scene: the place's backdrop if it has one; otherwise a cliff where the animal lives on one.
// A place's backdrop can change with the story: a list of {if, is}, the first that matches, such as the immortal's courtyard
// under snow in winter.
const backdropNow = () => { const bd = (PLACES[PLACE] || {}).backdrop; return Array.isArray(bd) ? (bd.find(b => !b.if || matches(b.if)) || {}).is : bd; };
const sceneLook = home => { const bd = backdropNow(); return BACKDROPS[bd] ? ' ' + bd : home === '山' ? ' cliff' : ''; };
