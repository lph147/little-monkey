// The screens gallery (tools/screens.html): every screen of the game, each in its own frame.
//
// Each screen is the real game (index.html) with a pretend save, a pretend browser storage (so your
// own saved game is never touched) and no sound. Once the game has loaded, the screen's run() is
// played inside it, using the game's own functions, to get to that screen. A few helpers are there
// for run(): wait(ms), click(selector), next() (A in the speech box), npc(id) (a character) and
// play() (Continue from the title screen).
//
// Add a screen whenever the game gets a new one. tests/screens.test.js checks that every game
// function a screen uses still exists.

// Pretend saves. Words are {lv, due, ok}: lv 1 Caught, 2 Recognised, 3 Read, 4 Used.
const knows = (lv, words) => Object.fromEntries(words.map(w => [w, {lv, due: 0, ok: 0}]));
const MIDDLE_WORDS = ['石头', '你好', '山', '花', '草', '树', '水果', '桃子', '苹果', '动物', '兔子', '水', '吃', '喝', '要', '我', '猴子', '老板', '河', '鱼', '头带'];
const QUIET = {sound: false, music: false};
const ALL_TIPS = {walk: 1, talk: 1, look: 1, tap: 1, grey: 1, english: 1, menu: 1, syllables: 1, eat: 1, hop: 1, run: 1};   // tips already had (js/tips.js; and the goat's about Chinese, the area's tips)
const SAVES = {
  // just born, with the old monkey waiting: no tips had yet
  born: {version: 19, started: true, tips: {}, ...QUIET, w: knows(1, ['石头']), pos: {x: 9, y: 2, dir: 'up'}},
  // halfway through Flower Fruit Mountain, holding a peach for the hungry monkey
  middle: {version: 19, started: true, tips: ALL_TIPS, ...QUIET, shells: 6, w: knows(1, MIDDLE_WORDS),
    met: ['rabbit'], friends: ['rabbit'], pos: {x: 13, y: 6, dir: 'up'},
    wardrobe: {owned: ['头带'], wearing: []},
    areas: {1: {elder: 2, meadowCheck: 1, hungry: 'asked', thirsty: 'asked', flowers: 'not asked', holding: {hungry: '桃子'}, gate: true, story: false, homeName: 2}}},
};
// learning your first words, the troop not met yet: they send you back to what the old monkey asked (31 October 2026)
SAVES.troopWaits = {...SAVES.born, tips: ALL_TIPS, w: knows(1, ['石头', '你好', '山']), areas: {1: {elder: 1}}, pos: {x: 13, y: 6, dir: 'up'}};
SAVES.knowsWell = {...SAVES.middle, w: knows(2, MIDDLE_WORDS)};
SAVES.meadowTasks = {...SAVES.middle, areas: {1: {...SAVES.middle.areas[1], gate: false}}};   // (the rocks still there: every task in the meadow at once)
// the little monkey once it's taught you 朋友, and the hungry monkey once you've told him 没关系, each wanting to play a word
// game (decided 26 October 2026), with a present the first time you win: in the meadow, never played yet (each has a !)
SAVES.littleGame = {...SAVES.meadowTasks, w: {...SAVES.meadowTasks.w, ...knows(1, ['朋友'])}, pos: {place: 'meadow', x: 15, y: 19, dir: 'down'}};
SAVES.littleAgain = {...SAVES.littleGame, areas: {1: {...SAVES.meadowTasks.areas[1], littleGame: 1}}};   // (you've played its game once)
SAVES.hungryGame = {...SAVES.littleGame, w: {...SAVES.littleGame.w, ...knows(1, ['没关系'])}, areas: {1: {...SAVES.meadowTasks.areas[1], hungry: 'done', holding: {}}},
  pos: {place: 'meadow', x: 13, y: 6, dir: 'up'}};
SAVES.phrases = {...SAVES.middle, w: {...SAVES.middle.w, ...knows(1, ['谢谢', '不客气', '再见', '对不起', '没关系', '松鼠'])}};   // the phrases you reply with, all caught
// two words of the four the old monkey wants: he says to go and learn some more, in a conversation of one line (Done)
SAVES.notYet = {...SAVES.born, tips: ALL_TIPS, w: knows(1, ['石头', '你好', '山']), areas: {1: {elder: 1}}, pos: {x: 7, y: 2, dir: 'up'}};
// just sent off by the old monkey to learn your first 4 words, below him by your stone (the task seen)
SAVES.firstWords = {...SAVES.born, tips: ALL_TIPS, w: knows(1, ['石头', '你好']), areas: {1: {elder: 1}}, tasksSeen: {learn4: 1}, pos: {x: 9, y: 3, dir: 'down'}};
// facing the hungry monkey, who hasn't asked for anything yet
SAVES.hungryAsks = {...SAVES.middle, areas: {1: {elder: 2, hungry: 'not asked', thirsty: 'not asked', flowers: 'not asked', holding: {}, gate: false}}, pos: {place: 'meadow', x: 13, y: 6, dir: 'up'}};
SAVES.bigHello = {...SAVES.hungryAsks, pos: {place: 'meadow', x: 4, y: 10, dir: 'right'}};   // facing the big monkey, in the middle meadow
SAVES.bigIam = {...SAVES.bigHello, w: knows(1, MIDDLE_WORDS.filter(w => w !== '我'))};   // the same, before he has told you who he is
// facing the hungry monkey, who hasn't asked for anything yet, and you don't know 水果 (fruit) or 吃 (eat)
SAVES.hungryNew = {...SAVES.hungryAsks, w: knows(1, MIDDLE_WORDS.filter(w => !['水果', '吃', '桃子', '苹果'].includes(w)))};
// the old monkey has told you about animals, and wants the meadow's words too: you know 山 and 树, not 河, 鱼 or 鸟; the
// thirsty monkey has asked for water, and you're facing the river
SAVES.meadowWords = {...SAVES.middle, w: knows(1, ['石头', '你好', '山', '花', '草', '树', '动物', '吃', '喝', '羊', '松鼠', '兔子']), met: ['sheep', 'squirrel', 'rabbit'], friends: ['sheep', 'squirrel', 'rabbit'],
  areas: {1: {elder: 2, hungry: 'asked', thirsty: 'asked', flowers: 'not asked', holding: {}, gate: false}}, pos: {place: 'meadow', x: 17, y: 10, dir: 'right'}};
// all five words for the meadow learned, facing the old monkey: he wants to hear them (30 October 2026)
SAVES.meadowCheck = {...SAVES.meadowWords, w: knows(1, ['石头', '你好', '山', '花', '草', '树', '动物', '吃', '喝', '河', '鱼', '鸟', '水', '要']),
  areas: {1: {...SAVES.meadowWords.areas[1], hungry: 'done', thirsty: 'done'}}, pos: {place: 'meadow', x: 7, y: 2, dir: 'up'}};
SAVES.thirstyGame = {...SAVES.meadowCheck, pos: {place: 'meadow', x: 2, y: 11, dir: 'down'}};   // facing the thirsty monkey, water given
SAVES.lowTalk = {...SAVES.middle, areas: {1: {...SAVES.middle.areas[1], gate: false}}, pos: {place: 'meadow', x: 15, y: 19, dir: 'down'}};   // on the path at the bottom of the meadow, facing the little monkey (before the gate, it's there)   // every word Recognised: animals ask you to read
// chapter 1 has begun: the prologue is done (your home's name read on the sign too), and the troop is at the waterfall;
// you're beside the old monkey
const PROLOGUE = {chapter: 1, elder: 2, hungry: 'done', thirsty: 'done', flowers: 'done', gate: true, climb: 3, story: true, bought: ['头带'], cave: 0, homeName: 2};
SAVES.chapter1 = {...SAVES.middle, w: knows(1, [...MIDDLE_WORDS, '瀑布', '羊', '松鼠', '山羊', '朋友']), met: ['rabbit', 'sheep', 'squirrel', 'goat'],
  wardrobe: {owned: ['头带'], wearing: ['头带']}, areas: {1: PROLOGUE}, pos: {place: 'falls', x: 8, y: 1, dir: 'right'}};
SAVES.dared = {...SAVES.chapter1, w: {...SAVES.chapter1.w, ...knows(1, ['跳'])}, areas: {1: {...PROLOGUE, cave: 1}}, pos: {place: 'falls', x: 5, y: 1, dir: 'left'}};
SAVES.inCave = {...SAVES.dared, w: {...SAVES.dared.w, ...knows(1, ['洞'])}, areas: {1: {...PROLOGUE, cave: 2}}, pos: {place: 'cave', x: 7, y: 9, dir: 'up'}};
SAVES.explored = {...SAVES.inCave, pos: {place: 'falls', x: 8, y: 1, dir: 'right'}};   // back out, to tell the troop (the cave's things wait to show the old monkey round: the gentler prologue)
// part B: the troop has followed you in (cave 4), you're king (cave 6), and the troop is counted in
const CAVE_WORDS = knows(1, ['洞', '跳', '床', '碗', '桌子']);
SAVES.ledIn = {...SAVES.explored, w: {...SAVES.chapter1.w, ...CAVE_WORDS}, areas: {1: {...PROLOGUE, cave: 4}}, pos: {place: 'cave', x: 6, y: 10, dir: 'up'}};
SAVES.tour = {...SAVES.ledIn, w: {...SAVES.chapter1.w, ...knows(1, ['洞', '跳'])}};   // the troop in, the old monkey to show round: the beds, the table and the bowls
SAVES.caveWaits = {...SAVES.inCave, pos: {place: 'cave', x: 1, y: 2, dir: 'up'}};   // just in through the waterfall, facing the stone beds
SAVES.toBeKing = {...SAVES.ledIn, w: {...SAVES.ledIn.w, ...knows(1, ['家'])}, areas: {1: {...PROLOGUE, cave: 5}}, pos: {place: 'cave', x: 9, y: 9, dir: 'up'}};
SAVES.king = {...SAVES.toBeKing, w: {...SAVES.toBeKing.w, ...knows(1, ['王', '一'])}, areas: {1: {...PROLOGUE, cave: 6, count: 1}}, pos: {place: 'cave', x: 6, y: 10, dir: 'up'}};
SAVES.home = {...SAVES.king, w: {...SAVES.king.w, ...knows(1, ['二', '三'])}, areas: {1: {...PROLOGUE, cave: 6, count: 3}}, pos: {place: 'cave', x: 7, y: 12, dir: 'up'}};
// chapter 1: the troop's home ground beside the waterfall (version 29: climb 4 is the troop up at the waterfall)
SAVES.chapterOne = {...SAVES.home, version: 29, areas: {1: {...PROLOGUE, climb: 4, boar: 1, cave: 6, count: 3, chapter: 1, home: 0}}, pos: {place: 'cave', x: 6, y: 10, dir: 'up'}};
SAVES.toHomeGround = {...SAVES.chapterOne, areas: {1: {...SAVES.chapterOne.areas[1], home: 1}}, following: ['elder'], pos: {place: 'falls', x: 12, y: 2, dir: 'right'}};
SAVES.homeGround = {...SAVES.chapterOne, areas: {1: {...SAVES.chapterOne.areas[1], home: 2}}, pos: {place: 'homeGround', x: 3, y: 9, dir: 'right'}};
// building the school: the big monkey wants wood and small stones, from the pine wood (part-way through: two dead pines down,
// a stone picked up, and the cracked rock broken); then the school's frame goes up
SAVES.bigAsks = {...SAVES.homeGround, pos: {place: 'homeGround', x: 15, y: 5, dir: 'up'}};
const BUILDING = {...SAVES.homeGround.areas[1], build: 1, wood: 'asked', stones: 'asked', woodIn: 1};   // (been into the pine wood before)
SAVES.pineWood = {...SAVES.homeGround, areas: {1: BUILDING}, pos: {place: 'pineWood', x: 16, y: 26, dir: 'up'}};   // (in at the bottom)
SAVES.pineMeadow = {...SAVES.pineWood, pos: {place: 'pineWood', x: 15, y: 17, dir: 'up'}};   // in the long grass below the bridge
SAVES.pineKnowsWell = {...SAVES.pineWood, w: Object.fromEntries(Object.entries(SAVES.pineWood.w).map(([w, r]) => [w, {...r, lv: 2}]))};   // words recognised: reading questions
SAVES.pineFirst = {...SAVES.homeGround, areas: {1: {...BUILDING, woodIn: 0}}, pos: {place: 'hillside', x: 12, y: 1, dir: 'up'}};   // about to go in for the first time, at the top of the hillside
// the hillside, between the home ground and the pine wood: at the foot, by the brook's stepping stones; in the middle, at the
// lookout; and at the top, under the first pines, by the archway into the wood
SAVES.hillside = {...SAVES.pineWood, pos: {place: 'hillside', x: 19, y: 37, dir: 'up'}};
SAVES.hillsideLookout = {...SAVES.pineWood, areas: {1: {...BUILDING, lookTip: 1}}, pos: {place: 'hillside', x: 21, y: 21, dir: 'down'}};   // (the goat has told you)
SAVES.hillsideGoat = {...SAVES.pineWood, pos: {place: 'hillside', x: 19, y: 22, dir: 'up'}};   // coming up the steps by the lookout, the first time
SAVES.hillsideTop = {...SAVES.pineWood, pos: {place: 'hillside', x: 12, y: 5, dir: 'up'}};
SAVES.byMushrooms = {...SAVES.pineWood, pos: {place: 'hillside', x: 12, y: 4, dir: 'left'}};   // beside the little monkey looking for mushrooms (28 October 2026)
SAVES.byTrainee = {...SAVES.pineWood, pos: {place: 'hillside', x: 17, y: 38, dir: 'right'}};   // coming up to the stepping stones, a little monkey in training beyond them
SAVES.traineeDone = {...SAVES.pineWood, areas: {1: {...BUILDING, trainee1: 2, trainee2: 2}}, pos: {place: 'hillside', x: 19, y: 37, dir: 'right'}};   // beside the first, its present won
SAVES.bagFull = {...SAVES.pineWood, bag: {'桃子': 3}, areas: {1: {...BUILDING, trainee1: 1, trainee2: 1}}, pos: {place: 'hillside', x: 10, y: 20, dir: 'left'}};   // a full bag of peaches, by the other one, on the middle terrace
SAVES.byHidden = {...SAVES.pineWood, areas: {1: {...BUILDING, trainee1: 1, trainee2: 1}}, pos: {place: 'hillside', x: 22, y: 38, dir: 'down'}};   // above the tree with shells tucked behind it
// below the little monkeys building a tower of stones, at the home ground just past the way up to the hillside: the first
// time, knowing just 一, 二 and 三; and later, knowing the numbers to six from school (to count with them)
SAVES.byTower = {...SAVES.pineWood, areas: {1: {...BUILDING, trainee1: 1, trainee2: 1}}, pos: {place: 'homeGround', x: 27, y: 9, dir: 'up'}};
SAVES.hillsideFoot = {...SAVES.byTower, pos: {place: 'hillside', x: 6, y: 33, dir: 'up'}};   // at the foot of the hillside's cliff, by its stone steps
// by the brook at the foot of the hillside: on the path above the little monkey chasing a dragonfly, and on the bank above
// the two splashing in the water
SAVES.byBrook = {...SAVES.byTower, pos: {place: 'hillside', x: 10, y: 34, dir: 'down'}};
SAVES.bySplashers = {...SAVES.byTower, pos: {place: 'hillside', x: 4, y: 36, dir: 'down'}};
// at the home ground, east of the way down to the bridge, beside the little monkeys grooming each other under a tree
SAVES.byGroomers = {...SAVES.byTower, pos: {place: 'homeGround', x: 18, y: 17, dir: 'right'}};
SAVES.towerCounts = {...SAVES.byTower, w: {...SAVES.byTower.w, ...knows(2, ['一', '三', '四', '五', '六'])}, areas: {1: {...BUILDING, trainee1: 1, trainee2: 1, tower: 1}}};
SAVES.pineDeer = {...SAVES.pineWood, areas: {1: {...BUILDING, changed: {'pineWood:23,5': 'y'}}}, pos: {place: 'pineWood', x: 29, y: 3, dir: 'right'}};   // in the glade, by the deer
SAVES.pineWoodLater = {...SAVES.homeGround, w: {...SAVES.homeGround.w, ...knows(1, ['木头'])},
  areas: {1: {...BUILDING, picked: {wood: ['pineWood:2,18', 'pineWood:2,2'], stones: ['pineWood:3,12']},
    changed: {'pineWood:2,18': 'j', 'pineWood:2,2': 'j', 'pineWood:3,12': 'i', 'pineWood:23,5': 'y'}}}, pos: {place: 'pineWood', x: 22, y: 5, dir: 'right'}};
SAVES.schoolFrame = {...SAVES.pineWoodLater, areas: {1: {...SAVES.pineWoodLater.areas[1], build: 2, wood: 'done', stones: 'done', picked: {}}},
  pos: {place: 'homeGround', x: 12, y: 6, dir: 'up'}};
// the school: built, then inside it (the class has met its teacher)
SAVES.schoolBuilt = {...SAVES.schoolFrame, w: {...SAVES.schoolFrame.w, ...knows(1, ['学校'])}, areas: {1: {...SAVES.schoolFrame.areas[1], school: 1}},
  pos: {place: 'homeGround', x: 11, y: 6, dir: 'up'}};
SAVES.classroom = {...SAVES.schoolBuilt, w: {...SAVES.schoolBuilt.w, ...knows(1, ['老师'])}, areas: {1: {...SAVES.schoolBuilt.areas[1], school: 2}},
  pos: {place: 'school', x: 7, y: 8, dir: 'up'}};
// number lessons: by the teacher, the first lesson (四 五 六, one after another); and later, knowing the numbers to six
SAVES.numbersNew = {...SAVES.classroom, w: {...SAVES.classroom.w, ...knows(1, ['一', '二', '三', '同学', '碗', '兔子'])}, pos: {place: 'school', x: 7, y: 3, dir: 'up'}};
SAVES.numbersLater = {...SAVES.numbersNew, w: {...SAVES.numbersNew.w, ...knows(2, ['四', '五', '六'])}};
SAVES.numbersTen = {...SAVES.numbersLater, w: {...SAVES.numbersLater.w, ...knows(2, ['两', '七', '八', '九', '鸟']), ...knows(1, ['十'])}};
// colour lessons: by the teacher, knowing the numbers to ten and no colours yet, so the first lesson is 红色 黄色 白色 (red
// paints the lanterns); knowing red, then red, yellow and white, just learning 黑色; then knowing it; and the school on the
// home ground with its lanterns red (and nothing else painted: decided 24 October 2026), then knowing every colour
SAVES.coloursNew = {...SAVES.numbersNew, w: {...SAVES.numbersNew.w, ...knows(2, ['四', '五', '六', '两', '七', '八', '九', '十'])}};
SAVES.coloursRed = {...SAVES.coloursNew, w: {...SAVES.coloursNew.w, ...knows(2, ['红色'])}};
SAVES.coloursThree = {...SAVES.coloursNew, w: {...SAVES.coloursNew.w, ...knows(2, ['红色', '黄色', '白色'])}};
SAVES.coloursLater = {...SAVES.coloursThree, w: {...SAVES.coloursThree.w, ...knows(2, ['黑色'])}};
// after a lesson that taught a new word (黑色, right twice), the next waits till you've answered 8 more questions
// (lessonGap): you've answered 3 (with the feast's news heard, so he goes straight to the lesson; the save's question count is 0 once it's brought
// up to date, so the lesson ended at -3)
SAVES.lessonWait = {...SAVES.coloursLater, w: {...SAVES.coloursLater.w, ...knows(1, ['有', '没有']), '黑色': {lv: 2, due: 0, ok: 2}}, areas: {1: {...SAVES.coloursLater.areas[1], feast: 3, lastLesson: 'colours', lessonTurn: -3, lessonWait: 1}}};
// PE (体育, 28 October 2026): the first two lessons done (numbers to ten, and red, yellow and white), so PE is on the
// timetable, ready, and the gap in the trees to the sports ground is open; then knowing 跑, so you can run
SAVES.peNew = {...SAVES.coloursThree, areas: {1: {...SAVES.coloursThree.areas[1], feast: 3, lastLesson: 'colours'}}};
SAVES.peRun = {...SAVES.peNew, w: {...SAVES.peNew.w, '跑': {lv: 2, due: 0, ok: 2}}, areas: {1: {...SAVES.peNew.areas[1], lastLesson: 'pe', lessonTurn: -8}}, pos: {place: 'homeGround', x: 2, y: 2, dir: 'left'}};
SAVES.schoolHalf = {...SAVES.coloursThree, w: {...SAVES.coloursThree.w, ...knows(2, ['黑色', '蓝色', '绿色'])}, pos: {place: 'homeGround', x: 11, y: 6, dir: 'up'}};
SAVES.schoolPainted = {...SAVES.schoolHalf, w: {...SAVES.schoolHalf.w, ...knows(2, ['棕色', '橙色', '粉色'])}};
// flowers for the school (version 30: they're chapter 1's): the big monkey asks for them once you know red, yellow and white,
// from the first colour lesson (a side quest, decided 24 October 2026); picking them at the top of the home ground; bringing
// them to him; and planted in front of the school
SAVES.flowersAsk = {...SAVES.coloursThree, pos: {place: 'homeGround', x: 15, y: 5, dir: 'up'}};
SAVES.byLanterns = {...SAVES.schoolHalf, pos: {place: 'homeGround', x: 8, y: 5, dir: 'up'}};   // below the school's left corner, where a lantern hangs
SAVES.flowersPicking = {...SAVES.schoolPainted, version: 30, areas: {1: {...SAVES.schoolPainted.areas[1], flowers: 'asked'}}, pos: {place: 'homeGround', x: 26, y: 3, dir: 'up'}};
SAVES.flowersBack = {...SAVES.flowersPicking, areas: {1: {...SAVES.flowersPicking.areas[1], holding: {flowers: '花'}, picked: {flowers: ['红色', '黄色', '白色']}}},
  pos: {place: 'homeGround', x: 15, y: 5, dir: 'up'}};
SAVES.flowersPlanted = {...SAVES.flowersPicking, areas: {1: {...SAVES.flowersPicking.areas[1], flowers: 'done', schoolFlowers: true, shop: 3}}, pos: {place: 'homeGround', x: 11, y: 7, dir: 'up'}};   // (the 老板's shop built: below)
// looking at flowers, each square all one colour (26 October 2026): a red one, its colour known; at the hillside's slope of
// flowers; and a blue one on the riverside, before you know blue
SAVES.flowerLook = {...SAVES.flowersPlanted, pos: {place: 'homeGround', x: 26, y: 3, dir: 'up'}};
SAVES.hillsideFlowers = {...SAVES.flowersPlanted, pos: {place: 'hillside', x: 12, y: 34, dir: 'up'}};
// the feast: the old monkey's news at school, once the first two lessons are done (四 五 六, 红色 黄色 白色); and the big table
// at the home ground, under the big tree, being set up as you watch, then set up, with the hungry monkey beside it
SAVES.feastNews = {...SAVES.coloursThree};
SAVES.feastTable = {...SAVES.coloursThree, w: {...SAVES.coloursThree.w, ...knows(1, ['有']), ...knows(2, ['没关系'])}, areas: {1: {...SAVES.coloursThree.areas[1], feast: 2}},
  pos: {place: 'homeGround', x: 17, y: 9, dir: 'up'}};
// the hungry monkey by the table (his ! for what the feast still needs); and the feast's list, once he's told you: no honey
SAVES.feastHungry = {...SAVES.feastTable, pos: {place: 'homeGround', x: 19, y: 8, dir: 'up'}};
SAVES.feastList = {...SAVES.feastTable, w: {...SAVES.feastTable.w, ...knows(1, ['没有', '筷子'])}, areas: {1: {...SAVES.feastTable.areas[1], feast: 3}},
  pos: {place: 'homeGround', x: 17, y: 8, dir: 'up'}};
// the feast's tables set out bare (27 October 2026): the hungry monkey wants bowls, from the cave; taking them there; and
// bringing them back, and the big monkey's chopsticks
SAVES.journey = {...SAVES.feastList, areas: {1: {...SAVES.feastList.areas[1], bees: 1, flowers: 'done', schoolFlowers: true, hide: {spot: 'table', wrong: 0, won: 0, last: 'table'}}}, pos: {place: 'homeGround', x: 13, y: 12, dir: 'up'}};   // (the bees to find, and a little monkey hiding)
SAVES.tipsHad = {...SAVES.journey, tips: ALL_TIPS, w: {...SAVES.journey.w, ...knows(1, ['山羊', '羊', '二', '两', '河', '喝'])}};   // (every tip had, with 二 and 两, and 河 and 喝, which sound alike: the Tips page)
SAVES.tablesBare = {...SAVES.feastTable, areas: {1: {...SAVES.feastTable.areas[1], tableware: 0, bowls: 'not asked'}}, pos: {place: 'homeGround', x: 19, y: 8, dir: 'up'}};
SAVES.bowlsCave = {...SAVES.tablesBare, areas: {1: {...SAVES.tablesBare.areas[1], bowls: 'asked'}}, tasksSeen: {bowls: 1}, pos: {place: 'cave', x: 9, y: 4, dir: 'up'}};
SAVES.bowlsBack = {...SAVES.tablesBare, areas: {1: {...SAVES.tablesBare.areas[1], bowls: 'asked', holding: {bowls: '碗'}}}, tasksSeen: {bowls: 1, bowlsBack: 1}};
SAVES.bowlsOn = {...SAVES.tablesBare, areas: {1: {...SAVES.tablesBare.areas[1], bowls: 'done', tableware: 1, flowers: 'done', schoolFlowers: true, shop: 3}}, tasksSeen: {bowls: 1, bowlsBack: 1, chopsticks: 1},
  pos: {place: 'homeGround', x: 15, y: 5, dir: 'up'}};   // facing the big monkey, with the bowls on the tables
// hide and seek with a little monkey at the home ground: facing it; while it hides under the table (after two wrong
// guesses, its tail pokes out)
SAVES.hideSeek = {...SAVES.feastList, w: {...SAVES.feastList.w, ...knows(1, ['树', '水', '花', '桥', '桌子'])}, pos: {place: 'homeGround', x: 13, y: 9, dir: 'up'}};
const hidingIn = (spot, wrong) => ({...SAVES.hideSeek.areas[1], hide: {spot, wrong, won: 0, last: spot}});
SAVES.hiding = {...SAVES.hideSeek, areas: {1: hidingIn('table', 0)}, pos: {place: 'homeGround', x: 13, y: 9, dir: 'right'}};
SAVES.hideTail = {...SAVES.hideSeek, areas: {1: hidingIn('table', 2)}, pos: {place: 'homeGround', x: 14, y: 9, dir: 'up'}};
SAVES.hideNotHere = {...SAVES.hideSeek, areas: {1: hidingIn('table', 0)}, pos: {place: 'homeGround', x: 17, y: 15, dir: 'right'}};   // looking in the pool
SAVES.hideFind = {...SAVES.hideSeek, areas: {1: hidingIn('table', 1)}, pos: {place: 'homeGround', x: 17, y: 8, dir: 'up'}};
// the bees (25 October 2026): the hungry monkey sends you east (a game that heard what the feast needs before the bees
// came, with his !); the way east, cleared; the riverside, along the stream; beside the butterfly over its wildflowers; and
// at its end, where thick bushes block the way into the bees' valley for now
SAVES.feastHungryBees = {...SAVES.feastList, pos: {place: 'homeGround', x: 19, y: 8, dir: 'up'}};
SAVES.wayEast = {...SAVES.feastList, areas: {1: {...SAVES.feastList.areas[1], bees: 1}}, tasksSeen: {...SAVES.feastList.tasksSeen, bees1: 1}, pos: {place: 'homeGround', x: 28, y: 9, dir: 'right'}};   // (its task seen: no message)
SAVES.riverside = {...SAVES.wayEast, pos: {place: 'riverside', x: 15, y: 5, dir: 'right'}};
SAVES.butterfly = {...SAVES.wayEast, pos: {place: 'riverside', x: 18, y: 5, dir: 'up'}};
SAVES.riverEnd = {...SAVES.wayEast, pos: {place: 'riverside', x: 46, y: 7, dir: 'right'}};
SAVES.riverFlower = {...SAVES.wayEast, pos: {place: 'riverside', x: 24, y: 6, dir: 'up'}};   // facing a blue flower (blue not known yet)
// the bees' valley (25 October 2026): coming in from the riverside, the first time and after; a wasp jumping out of the tall
// flowers (its first meeting, then a battle among the flowers); and the swarm in front of the queen's old hollow tree
SAVES.beeValley = {...SAVES.wayEast, w: {...SAVES.wayEast.w, ...knows(1, ['蝴蝶'])}, areas: {1: {...SAVES.wayEast.areas[1], bees: 2}}, pos: {place: 'flowerValley', x: 2, y: 10, dir: 'right'}};
SAVES.beeValleyFirst = {...SAVES.beeValley, areas: {1: {...SAVES.beeValley.areas[1], bees: 1}}, pos: {place: 'riverside', x: 46, y: 7, dir: 'right'}};
SAVES.beeValleyWasp = {...SAVES.beeValley, pos: {place: 'flowerValley', x: 6, y: 10, dir: 'right'}};
SAVES.beeValleyWaspKnown = {...SAVES.beeValleyWasp, w: {...SAVES.beeValley.w, ...knows(1, ['黄蜂'])}};
SAVES.beeValleySwarm = {...SAVES.beeValley, pos: {place: 'flowerValley', x: 25, y: 8, dir: 'up'}};
// the bees hiding in the tall flowers (25 October 2026): the flowers shaking where one hides; two bee friends made, and the
// third one counted; all six, the sixth sending you to find the queen; and the swarm flown aside
SAVES.beeHiding = {...SAVES.beeValley, pos: {place: 'flowerValley', x: 11, y: 13, dir: 'right'}};
SAVES.beeFriends = {...SAVES.beeValley, w: {...SAVES.beeValley.w, ...knows(1, ['蜜蜂'])}, friends: [...(SAVES.beeValley.friends || []), 'bee'], met: [...(SAVES.beeValley.met || []), 'bee'],
  areas: {1: {...SAVES.beeValley.areas[1], beeFriends: 2}}, pos: {place: 'flowerValley', x: 14, y: 11, dir: 'right'}};
// each bee you meet stays out, hovering where it came out (26 October 2026): two friends, and one you didn't win over,
// waiting with a !; and all six, about to fly off to join the swarm
SAVES.beesOut = {...SAVES.beeFriends, areas: {1: {...SAVES.beeFriends.areas[1], out: {bee: [[16, 11, 1], [12, 13, 1], [18, 12, 0]]}}}};
SAVES.beeSix = {...SAVES.beeFriends, areas: {1: {...SAVES.beeFriends.areas[1], beeFriends: 6, out: {bee: [[16, 11, 1], [12, 13, 1], [18, 12, 1], [15, 9, 1], [11, 10, 1], [19, 10, 1]]}}}};
SAVES.beeOpen = {...SAVES.beeFriends, areas: {1: {...SAVES.beeFriends.areas[1], beeFriends: 6, bees: 3}}, pos: {place: 'flowerValley', x: 25, y: 9, dir: 'up'}};
// the queen bee (25 October 2026): in front of her old tree, where A brings her out; out, waiting for you to play her word
// game; won over, she and her swarm following you along the riverside; coming home with you; and home, by the wildflowers
// at the home ground, south of the road, knowing 鸟 (bird) and the colours: the birds that land are coloured
SAVES.birdWatch = {...SAVES.wayEast, w: {...SAVES.wayEast.w, ...knows(1, ['鸟', '红色', '黄色', '白色', '黑色', '棕色', '绿色'])}, pos: {place: 'homeGround', x: 11, y: 13, dir: 'right'}};
SAVES.queenTree = {...SAVES.beeOpen, tasksSeen: {...SAVES.beeOpen.tasksSeen, bees2: 1, bees3: 1}, pos: {place: 'flowerValley', x: 26, y: 6, dir: 'up'}};
SAVES.queenOut = {...SAVES.queenTree, w: {...SAVES.queenTree.w, ...knows(1, ['蜂王'])}, areas: {1: {...SAVES.queenTree.areas[1], bees: 4, queenOut: true}},
  tasksSeen: {...SAVES.queenTree.tasksSeen, bees4: 1}, pos: {place: 'flowerValley', x: 25, y: 6, dir: 'up'}};
SAVES.beesFollow = {...SAVES.queenOut, friends: [...SAVES.queenOut.friends, 'queen'], areas: {1: {...SAVES.queenOut.areas[1], bees: 5}}, following: ['queen', 'beeSwarm'],
  tasksSeen: {...SAVES.queenOut.tasksSeen, bees5: 1}, pos: {place: 'riverside', x: 36, y: 7, dir: 'left'}};
SAVES.beesComing = {...SAVES.beesFollow, pos: {place: 'riverside', x: 1, y: 7, dir: 'left'}};
SAVES.beesHome = {...SAVES.beesFollow, areas: {1: {...SAVES.beesFollow.areas[1], bees: 6}}, following: [], tasksSeen: {...SAVES.beesFollow.tasksSeen, bees6: 1},
  pos: {place: 'homeGround', x: 20, y: 7, dir: 'left'}};
// the bees' hive (25 October 2026): coming up to the bees by the wildflowers, as the troop builds it; the hive, its honey
// for the hungry monkey; the honey in the feast's bowl; and honey in your bag
SAVES.hiveSoon = {...SAVES.beesHome, areas: {1: {...SAVES.beesHome.areas[1], bees: 7}}, tasksSeen: {...SAVES.beesHome.tasksSeen, bees7: 1}, pos: {place: 'homeGround', x: 27, y: 7, dir: 'up'}};
SAVES.hive = {...SAVES.hiveSoon, areas: {1: {...SAVES.hiveSoon.areas[1], bees: 10, honey: 'asked'}}, tasksSeen: {...SAVES.hiveSoon.tasksSeen, honey1: 1}, pos: {place: 'homeGround', x: 28, y: 5, dir: 'up'}};
SAVES.honeyHeld = {...SAVES.hive, w: {...SAVES.hive.w, ...knows(1, ['蜂蜜'])}, areas: {1: {...SAVES.hive.areas[1], holding: {honey: '蜂蜜'}}}, tasksSeen: {...SAVES.hive.tasksSeen, honey2: 1},
  pos: {place: 'homeGround', x: 20, y: 7, dir: 'left'}};
SAVES.honeyIn = {...SAVES.honeyHeld, areas: {1: {...SAVES.hive.areas[1], bees: 11, honey: 'done'}}, bag: {'蜂蜜': 2}, pos: {place: 'homeGround', x: 17, y: 8, dir: 'up'}};
// the cow (26 October 2026, its first part): the thirsty monkey's news, by the road at the home ground; the way south,
// cleared; into the pasture for the first time (a cow moos, beyond the pines); the pasture, out between the rocks; and the
// cow, found by its spring
SAVES.cowNews = {...SAVES.honeyIn, pos: {place: 'homeGround', x: 21, y: 10, dir: 'down'}};   // facing the thirsty monkey, by the road
SAVES.waySouth = {...SAVES.honeyIn, areas: {1: {...SAVES.honeyIn.areas[1], cow: 1}}, tasksSeen: {...SAVES.honeyIn.tasksSeen, cow1: 1}, pos: {place: 'homeGround', x: 16, y: 19, dir: 'down'}};   // (its task seen: no message)
SAVES.pastureIn = {...SAVES.waySouth, pos: {place: 'homeGround', x: 16, y: 20, dir: 'down'}};   // just before the way in
// the south slope (27 October 2026): at the top; on its lookout, facing the railing; and by its goat
SAVES.slopeTop = {...SAVES.waySouth, tasksSeen: {...SAVES.waySouth.tasksSeen, cowLook: 1}, pos: {place: 'southSlope', x: 12, y: 3, dir: 'down'}};
SAVES.slopeLookout = {...SAVES.slopeTop, pos: {place: 'southSlope', x: 6, y: 16, dir: 'down'}};
SAVES.slopeSteps = {...SAVES.slopeTop, areas: {1: {...SAVES.slopeTop.areas[1], cowSeen: 1}}, tasksSeen: {...SAVES.slopeTop.tasksSeen, cow1: 2}, pos: {place: 'southSlope', x: 21, y: 21, dir: 'left'}};
// at the brook's stepping stones (28 October 2026), facing the first row, and with the hop tip not yet seen
SAVES.slopeBrook = {...SAVES.slopeSteps, pos: {place: 'southSlope', x: 13, y: 22, dir: 'down'}};
SAVES.slopeBrookTip = {...SAVES.slopeBrook, tips: {...ALL_TIPS, hop: 0}};
// friends in the grass (30 October 2026): a friend you've made hides in the tall grass of the places it roams too
const befriend = (save, ids, words) => ({...save, met: [...new Set([...(save.met || []), ...ids])], friends: [...new Set([...(save.friends || []), ...ids])], w: {...save.w, ...knows(2, words)}});
SAVES.pathFriends = {...befriend(SAVES.homeGround, ['sheep', 'squirrel', 'goat'], ['动物', '羊', '松鼠', '山羊']), pos: {place: 'path', x: 4, y: 3, dir: 'up'}};   // by the peach tree's clearing
SAVES.slopeFriends = {...befriend(SAVES.slopeBrook, ['deer', 'fox'], ['鹿', '狐狸']), pos: {place: 'southSlope', x: 10, y: 21, dir: 'left'}};   // in the tall grass by the peach tree, above the brook
SAVES.friendsChapter1 = {...befriend(SAVES.beeFriends, ['rabbit', 'sheep', 'squirrel', 'goat', 'deer'], ['兔子', '羊', '松鼠', '山羊', '鹿', '狐狸']), met: [...new Set([...(SAVES.beeFriends.met || []), 'rabbit', 'sheep', 'squirrel', 'goat', 'deer', 'fox'])]};
SAVES.pineFriends = {...befriend(SAVES.pineWood, ['squirrel'], ['松鼠']), pos: {place: 'pineWood', x: 5, y: 4, dir: 'up'}};   // in the clearing by the old stump
SAVES.pasture = {...SAVES.waySouth, areas: {1: {...SAVES.waySouth.areas[1], cow: 2, cowSeen: 1}}, pos: {place: 'pasture', x: 24, y: 16, dir: 'right'}};   // on the cow's trail
// the dark pines (27 October 2026), between the south slope and the pasture: where the way forks, the cow's hoofprints;
// the top of the gully, where a great hollow pine lies along it; the stream, and the dead pine on its bank; over it, the
// rabbit by the way
SAVES.pastureFork = {...SAVES.pasture, pos: {place: 'darkPines', x: 20, y: 4, dir: 'right'}};   // just before the first hoofprints
SAVES.pinesOwl = {...SAVES.pasture, pos: {place: 'darkPines', x: 13, y: 3, dir: 'left'}};   // just inside the dark pines, the owl on its dead pine nearby (28 October 2026)
SAVES.homeDuck = {...SAVES.pasture, pos: {place: 'homeGround', x: 27, y: 17, dir: 'down'}};   // on the bank of the home ground's stream, the duck swimming below you (30 October 2026)
SAVES.pastureHorse = {...SAVES.pasture, pos: {place: 'pasture', x: 11, y: 18, dir: 'left'}};   // on the pasture's grass, the horse grazing just west of you (30 October 2026)
SAVES.slopeFrog = {...SAVES.slopeBrook, pos: {place: 'southSlope', x: 11, y: 22, dir: 'left'}};   // on the brook's bank, the frog on its lily pad beside you, the stepping stones on your right (30 October 2026)
SAVES.pinesLog = {...SAVES.pasture, areas: {1: {...SAVES.pasture.areas[1], pastureTracks: 1}}, pos: {place: 'darkPines', x: 28, y: 4, dir: 'down'}};   // at the top of the gully
SAVES.pinesInLog = {...SAVES.pinesLog, areas: {1: {...SAVES.pinesLog.areas[1], logSeen: 1}}, pos: {place: 'darkPines', x: 28, y: 9, dir: 'down'}};   // crawling through the hollow pine
SAVES.pastureStream = {...SAVES.pasture, areas: {1: {...SAVES.pasture.areas[1], pastureTracks: 1, logSeen: 1, streamSeen: 1}}, tasksSeen: {...SAVES.pasture.tasksSeen, cowStream: 9},
  pos: {place: 'darkPines', x: 23, y: 17, dir: 'right'}};   // facing the dead pine
SAVES.pastureRabbit = {...SAVES.pastureStream, areas: {1: {...SAVES.pastureStream.areas[1], pastureLog: 1}}, pos: {place: 'darkPines', x: 20, y: 22, dir: 'down'}};   // facing the rabbit, over the stream
SAVES.cowMeet = {...SAVES.pasture, pos: {place: 'pasture', x: 31, y: 17, dir: 'down'}};   // facing the cow, by its spring
SAVES.cowFound = {...SAVES.cowMeet, w: {...SAVES.cowMeet.w, ...knows(1, ['牛'])}, areas: {1: {...SAVES.cowMeet.areas[1], cow: 3}}};
// version 2: won over, the cow follows you home; the wolf at the rocks; the cow running back after a lost battle; and home
SAVES.cowFollow = {...SAVES.cowFound, friends: [...SAVES.cowFound.friends, 'cow'], following: ['cow'], areas: {1: {...SAVES.cowFound.areas[1], cow: 4}},
  tasksSeen: {...SAVES.cowFound.tasksSeen, cow3: 1, cow4: 1}, pos: {place: 'pasture', x: 26, y: 17, dir: 'left'}};   // on the cow's trail, by its spring
SAVES.cowGap = {...SAVES.cowFollow, w: {...SAVES.cowFollow.w, ...knows(1, ['狼'])}, pos: {place: 'pasture', x: 21, y: 15, dir: 'up'}};   // just below the gap between the rocks (knowing 狼, from the pine wood)
SAVES.cowRan = {...SAVES.cowFollow, pos: {place: 'homeGround', x: 17, y: 8, dir: 'up'}};   // resting under the big tree, after a lost battle
SAVES.cowHome = {...SAVES.cowFollow, areas: {1: {...SAVES.cowFollow.areas[1], cowWolf: 1}}, pos: {place: 'homeGround', x: 18, y: 10, dir: 'right'}};   // on the road, nearly at the thirsty monkey
// the way home (27 October 2026): leading the cow up to the long grass in the dark pines, where it stops, scared; and up
// the south slope's steps from the pines, where it stops, hungry; the fresh grass by the brook, sparkling; and the grass
// picked, for it
SAVES.cowPines = {...SAVES.cowFollow, areas: {1: {...SAVES.cowFollow.areas[1], cowWolf: 1, pastureTracks: 1, logSeen: 1, streamSeen: 1, pastureLog: 1}}, pos: {place: 'darkPines', x: 16, y: 28, dir: 'up'}};
SAVES.cowSlope = {...SAVES.cowPines, areas: {1: {...SAVES.cowPines.areas[1], pinesWolf: 1}}, w: {...SAVES.cowPines.w, ...knows(1, ['一', '二', '三'])}, pos: {place: 'southSlope', x: 3, y: 28, dir: 'up'}};
SAVES.cowGrass = {...SAVES.cowSlope, following: [], areas: {1: {...SAVES.cowSlope.areas[1], cowWaits: 'slope', cowFood: 'asked'}}, tasksSeen: {...SAVES.cowSlope.tasksSeen, cowFood: 9},
  pos: {place: 'southSlope', x: 12, y: 25, dir: 'left'}};   // facing the fresh grass by the brook
SAVES.cowFed = {...SAVES.cowGrass, areas: {1: {...SAVES.cowGrass.areas[1], picked: {cowFood: ['11,25', '11,25', '11,25']}, holding: {cowFood: '草'}}}, tasksSeen: {...SAVES.cowGrass.tasksSeen, cowFed: 9},
  pos: {place: 'southSlope', x: 3, y: 27, dir: 'left'}};   // back with the grass, facing the cow
// version 3: its safe home, built by the road as you watch (the thirsty monkey's ! starts it); leading it in through its
// gate (这是你的家！); its thank-you, milk (牛奶), for the thirsty monkey; the feast's new table, with the milk on it; and
// the cow at home (我有家了！)
SAVES.cowBuild = {...SAVES.cowHome, following: [], areas: {1: {...SAVES.cowHome.areas[1], cow: 5}}, tasksSeen: {...SAVES.cowHome.tasksSeen, cow5: 1}, pos: {place: 'homeGround', x: 21, y: 10, dir: 'down'}};   // facing the thirsty monkey, from the road
SAVES.penBuilt = {...SAVES.cowBuild, following: ['cow'], areas: {1: {...SAVES.cowBuild.areas[1], cow: 7}}, tasksSeen: {...SAVES.cowBuild.tasksSeen, cow7: 1}, pos: {place: 'homeGround', x: 24, y: 10, dir: 'down'}};   // on the road at its gate, the cow behind you
SAVES.cowInPen = {...SAVES.penBuilt, following: [], w: {...SAVES.penBuilt.w, ...knows(1, ['牛奶'])}, areas: {1: {...SAVES.penBuilt.areas[1], cow: 8, milk: 'asked', holding: {milk: '牛奶'}}},
  tasksSeen: {...SAVES.penBuilt.tasksSeen, milk: 1}, pos: {place: 'homeGround', x: 21, y: 10, dir: 'down'}};   // with its milk, facing the thirsty monkey
SAVES.milkTable = {...SAVES.cowInPen, areas: {1: {...SAVES.cowInPen.areas[1], cow: 9, milk: 'done', holding: {}}}, tasksSeen: {...SAVES.cowInPen.tasksSeen, milkTable: 1}, pos: {place: 'homeGround', x: 22, y: 11, dir: 'up'}};   // coming up to where the feast's new table goes
SAVES.cowAtHome = {...SAVES.milkTable, areas: {1: {...SAVES.milkTable.areas[1], milkTable: 1}}, pos: {place: 'homeGround', x: 27, y: 13, dir: 'right'}};   // in its pen, facing the cow
// version 4: the little dairy by the pen: what the thirsty monkey makes from the milk, ready once you've answered 8 more
// questions (yoghurt, then cheese), and the feast's new table with all three on it
SAVES.dairyStart = {...SAVES.cowAtHome, tasksSeen: {...SAVES.cowAtHome.tasksSeen, dairy: 1}, pos: {place: 'homeGround', x: 21, y: 10, dir: 'down'}};   // facing the thirsty monkey, the milk on the feast's table
SAVES.dairyWait = {...SAVES.dairyStart, turn: 43, areas: {1: {...SAVES.dairyStart.areas[1], dairy: 1, dairyTurn: 40}}, tasksSeen: {...SAVES.dairyStart.tasksSeen, dairyWait: 1}};   // 3 questions since he started
SAVES.dairyReady = {...SAVES.dairyWait, turn: 48, areas: {1: {...SAVES.dairyWait.areas[1], dairy: 2}}, tasksSeen: {...SAVES.dairyWait.tasksSeen, dairyReady: 1}};
SAVES.dairyDone = {...SAVES.dairyReady, w: {...SAVES.dairyReady.w, ...knows(1, ['酸奶', '奶酪'])}, areas: {1: {...SAVES.dairyReady.areas[1], dairy: 5, milkTable: 3}},
  tasksSeen: {...SAVES.dairyReady.tasksSeen, dairyWait2: 1, dairyReady2: 1}, pos: {place: 'homeGround', x: 21, y: 9, dir: 'up'}};   // on the road, below the feast's tables
// the big monkey's garden (version 1, 27 October 2026): his ! for seeds, once the feast's tables are set; the garden marked
// out by the stream; the melon field east off the south slope, birds pecking at its melons; and the seeds planted (version
// 30: the flowers are done, which an older save's upgrade would undo)
SAVES.gardenAsk = {...SAVES.dairyDone, version: 30, w: {...SAVES.dairyDone.w, ...knows(1, ['勺子', '鸟', '红色', '黄色', '白色', '蓝色', '黑色'])}, areas: {1: {...SAVES.dairyDone.areas[1], spoons: 2, flowers: 'done', schoolFlowers: true, shop: 3}}, pos: {place: 'homeGround', x: 15, y: 5, dir: 'up'}};   // facing the big monkey
SAVES.gardenMarked = {...SAVES.gardenAsk, w: {...SAVES.gardenAsk.w, ...knows(1, ['种子'])}, areas: {1: {...SAVES.gardenAsk.areas[1], garden: 1, melonSeeds: 'asked', grapeSeeds: 'asked', bananaSeeds: 'asked'}},
  tasksSeen: {...SAVES.gardenAsk.tasksSeen, melonSeeds: 1, grapeSeeds: 1, bananaSeeds: 1}, pos: {place: 'homeGround', x: 10, y: 13, dir: 'left'}};   // by the garden, facing the big monkey
SAVES.melonField = {...SAVES.gardenMarked, pos: {place: 'melonField', x: 13, y: 4, dir: 'right'}};   // facing the red bird
SAVES.melonMouse = {...SAVES.melonField, pos: {place: 'melonField', x: 5, y: 14, dir: 'left'}};   // beside the melon field's tall grass, in its south-west corner (30 October 2026)
SAVES.melonsSafe = {...SAVES.gardenMarked, areas: {1: {...SAVES.gardenMarked.areas[1], shooed: [1, 2, 3, 4, 5].map(n => 'melonBird' + n)}},
  tasksSeen: {...SAVES.gardenMarked.tasksSeen, melonSeeds2: 1}, pos: {place: 'melonField', x: 12, y: 11, dir: 'right'}};   // facing a melon
SAVES.seedsBack = {...SAVES.melonsSafe, w: {...SAVES.melonsSafe.w, ...knows(1, ['西瓜'])}, areas: {1: {...SAVES.melonsSafe.areas[1], holding: {melonSeeds: '种子'}}},
  tasksSeen: {...SAVES.melonsSafe.tasksSeen, melonSeedsBack: 1}, pos: {place: 'homeGround', x: 10, y: 13, dir: 'left'}};
SAVES.melonsPlanted = {...SAVES.seedsBack, areas: {1: {...SAVES.seedsBack.areas[1], holding: {}, melonSeeds: 'done', melonPlanted: 1}}, pos: {place: 'homeGround', x: 10, y: 13, dir: 'down'}};
// version 2: the cliffs (山崖) west off the hillside, the grapes hanging down them, and the grapes' trellis at home
SAVES.hillsideWest = {...SAVES.gardenMarked, pos: {place: 'hillside', x: 3, y: 26, dir: 'left'}};   // on the hillside's second terrace, the way west open
SAVES.cliffsTop = {...SAVES.gardenMarked, areas: {1: {...SAVES.gardenMarked.areas[1], cliffsSeen: 1}}, pos: {place: 'cliffs', x: 15, y: 8, dir: 'down'}};   // at the top, above the grapes
SAVES.cliffsGoat = {...SAVES.cliffsTop, pos: {place: 'cliffs', x: 17, y: 6, dir: 'left'}};
SAVES.cliffsLedge = {...SAVES.cliffsTop, pos: {place: 'cliffs', x: 15, y: 11, dir: 'up'}};   // on the ledge under the grapes
SAVES.grapesBack = {...SAVES.cliffsTop, w: {...SAVES.cliffsTop.w, ...knows(1, ['葡萄'])}, areas: {1: {...SAVES.cliffsTop.areas[1], holding: {grapeSeeds: '种子'}}},
  tasksSeen: {...SAVES.cliffsTop.tasksSeen, grapeSeedsBack: 1}, pos: {place: 'homeGround', x: 10, y: 13, dir: 'left'}};
SAVES.trellisUp = {...SAVES.grapesBack, areas: {1: {...SAVES.grapesBack.areas[1], holding: {}, grapeSeeds: 'done', grapePlanted: 1}}, pos: {place: 'homeGround', x: 10, y: 13, dir: 'down'}};
// version 3: the hot spring valley (温泉谷) up the brook from the riverside, its steam vents, the monkeys bathing, the
// bananas; and the garden with all three planted
SAVES.riversideNorth = {...SAVES.gardenMarked, pos: {place: 'riverside', x: 25, y: 3, dir: 'up'}};   // by the brook, the way up it open
SAVES.springs = {...SAVES.gardenMarked, areas: {1: {...SAVES.gardenMarked.areas[1], springsSeen: 1}}, pos: {place: 'hotSprings', x: 13, y: 16, dir: 'up'}};
SAVES.springsVent = {...SAVES.springs, pos: {place: 'hotSprings', x: 13, y: 10, dir: 'up'}};   // between the vents, facing the next
SAVES.springsBath = {...SAVES.springs, pos: {place: 'hotSprings', x: 5, y: 18, dir: 'up'}};   // facing a monkey in the warm pool
SAVES.springsBananas = {...SAVES.springs, pos: {place: 'hotSprings', x: 9, y: 5, dir: 'up'}};   // facing a banana plant
SAVES.springsTurtle = {...SAVES.springs, pos: {place: 'hotSprings', x: 6, y: 12, dir: 'down'}};   // facing the turtle on its warm boulder (30 October 2026)
SAVES.springsDurian = {...SAVES.springs, pos: {place: 'hotSprings', x: 13, y: 4, dir: 'up'}};   // facing the durian tree in the warm corner (the polish plan, 8 November 2026)
SAVES.bananasBack = {...SAVES.springs, w: {...SAVES.springs.w, ...knows(1, ['香蕉'])}, areas: {1: {...SAVES.springs.areas[1], holding: {bananaSeeds: '种子'}}},
  tasksSeen: {...SAVES.springs.tasksSeen, bananaSeedsBack: 1}, pos: {place: 'homeGround', x: 10, y: 13, dir: 'left'}};
SAVES.gardenPlanted = {...SAVES.bananasBack, w: {...SAVES.bananasBack.w, ...knows(1, ['西瓜', '葡萄'])}, areas: {1: {...SAVES.bananasBack.areas[1], holding: {},
  melonSeeds: 'done', melonPlanted: 1, grapeSeeds: 'done', grapePlanted: 1, bananaSeeds: 'done', bananaPlanted: 1}}, pos: {place: 'homeGround', x: 10, y: 12, dir: 'down'}};
// version 4: the fruit growing (your task counts the questions), ripe in the garden, the big monkey picking it (好了！), and
// the feast's new table for it, each fruit in its own bowl
SAVES.fruitGrowing = {...SAVES.gardenPlanted, turn: 50, areas: {1: {...SAVES.gardenPlanted.areas[1], melonTurn: 45, grapeTurn: 47, bananaTurn: 49}}, tasksSeen: {...SAVES.gardenPlanted.tasksSeen, melonGrow: 1, grapeGrow: 1, bananaGrow: 1}};
SAVES.fruitRipe = {...SAVES.fruitGrowing, turn: 60, areas: {1: {...SAVES.fruitGrowing.areas[1], melonPlanted: 2, grapePlanted: 2, bananaPlanted: 2}},
  tasksSeen: {...SAVES.fruitGrowing.tasksSeen, melonRipe: 1, grapeRipe: 1, bananaRipe: 1}, pos: {place: 'homeGround', x: 10, y: 13, dir: 'left'}};   // facing the big monkey
SAVES.fruitPicked = {...SAVES.fruitRipe, areas: {1: {...SAVES.fruitRipe.areas[1], melonPlanted: 3, grapePlanted: 2, bananaPlanted: 2}}, tasksSeen: {...SAVES.fruitRipe.tasksSeen, melonTable: 1},
  pos: {place: 'homeGround', x: 13, y: 11, dir: 'up'}};   // on the road, just short of the big tree
SAVES.fruitTable = {...SAVES.fruitRipe, areas: {1: {...SAVES.fruitRipe.areas[1], melonPlanted: 4, grapePlanted: 4, bananaPlanted: 4, fruitTable: 1, bees: 11, honey: 'done'}},
  pos: {place: 'homeGround', x: 13, y: 9, dir: 'up'}};
SAVES.caveTop = {...SAVES.home, pos: {place: 'cave', x: 7, y: 5, dir: 'up'}};   // by the beds, the table and the bowls
SAVES.atDoor = {...SAVES.ledIn, pos: {place: 'cave', x: 8, y: 12, dir: 'right'}};   // beside the monkey just inside the entrance
SAVES.byBed = {...SAVES.home, w: {...SAVES.home.w, ...knows(1, ['睡觉'])}, health: 20, pos: {place: 'cave', x: 12, y: 2, dir: 'up'}};   // hurt, facing a bed
SAVES.rocksGone = {...SAVES.middle, areas: {1: {...SAVES.middle.areas[1], hungry: 'done', thirsty: 'done', holding: {}, gate: true}}, pos: {place: 'meadow', x: 15, y: 2, dir: 'left'}};   // the troop gathers where the rocks were
SAVES.settingOff = {...SAVES.rocksGone, version: 29, w: {...SAVES.rocksGone.w, ...knows(1, ['再见'])}, areas: {1: {...SAVES.rocksGone.areas[1], flowers: 'done', climb: 1}},
  pos: {place: 'meadow', x: 15, y: 2, dir: 'up'}};   // said goodbye to the old monkey, about to walk up past the big monkey (no stick yet)
SAVES.climbing = {...SAVES.rocksGone, version: 25, w: {...SAVES.rocksGone.w, ...knows(1, ['路'])}, areas: {1: {...SAVES.rocksGone.areas[1], climb: 1}}, pos: {place: 'path', x: 15, y: 14, dir: 'left'}};   // (version 25: older saves on the path are moved off it)
SAVES.fighting = {...SAVES.climbing, w: {...SAVES.climbing.w, ...knows(1, ['棍子', '蛇'])}, health: 40, bag: {'桃子': 2, '苹果': 1}};   // on the path, with the stick, a snake met before, and fruit
SAVES.pathRabbit = {...SAVES.fighting, w: knows(1, [...MIDDLE_WORDS, '棍子', '蛇', '再见'])};   // a snake met, 路 not yet: the rabbit warns you
SAVES.bowlsWait = {...SAVES.bowlsOn, turn: 0, areas: {1: {...SAVES.bowlsOn.areas[1], wordTurn: 0}}};   // (a new word just caught: the chopsticks wait 4 questions)
SAVES.packed = {...SAVES.fighting, health: 30, areas: {1: {...SAVES.fighting.areas[1], thirsty: 'asked', holding: {thirsty: '水'}}}};   // hurt, with fruit, and water for the thirsty monkey
SAVES.byPeaches = {...SAVES.fighting, pos: {place: 'meadow', x: 2, y: 6, dir: 'left'}};   // by a peach tree, the hungry monkey fed
SAVES.hurt = {...SAVES.fighting, health: 20, pos: {place: 'meadow', x: 15, y: 2, dir: 'left'}};
SAVES.valley = {...SAVES.fighting, pos: {place: 'valley', x: 18, y: 9, dir: 'up'}};   // at the fork in the river valley, by the sheep
SAVES.valleyGoat = {...befriend(SAVES.fighting, ['sheep', 'squirrel'], ['羊', '松鼠']), pos: {place: 'valley', x: 19, y: 11, dir: 'up'}};   // just in from the mountain path, the goat on its rocks beside you
SAVES.valleyGoatFriend = (s => ({...s, areas: {1: {...s.areas[1], goatHop: 1, climb: 2}}}))(befriend(SAVES.valley, ['goat'], ['山羊']));   // your friend, beside the path where you met it, and you've been up to the waterfall
SAVES.deepIn = {...SAVES.fighting, pos: {place: 'falls', x: 7, y: 5, dir: 'up'}};   // below the wild boar, deep in the mountains
SAVES.atTheTop = {...SAVES.climbing, pos: {place: 'falls', x: 5, y: 1, dir: 'left'}};
SAVES.foundFall = {...SAVES.fighting, w: {...SAVES.fighting.w, ...knows(1, ['瀑布', '野猪', '山羊', '朋友'])}, areas: {1: {...SAVES.fighting.areas[1], flowers: 'done', climb: 2, boar: 1}},
  pos: {place: 'falls', x: 7, y: 3, dir: 'down'}};   // found the waterfall, setting off back down the narrow way
SAVES.leading = {...SAVES.foundFall, version: 28, areas: {1: {...SAVES.foundFall.areas[1], climb: 3, ledgeTip: 1}}, following: ['playful', 'big', 'elder'],
  pos: {place: 'path', x: 16, y: 18, dir: 'up'}};   // leading the troop up, at the bottom of the mountain path (version 28: climb 3 is leading them up)
SAVES.appleTree = {...SAVES.middle, pos: {place: 'meadow', x: 20, y: 17, dir: 'right'}};
// how a word is made: you know 山 and 羊, but not 山羊 (goat); or 水果 (fruit), but not 苹果 (apple)
SAVES.knowsSheep = {...SAVES.middle, w: {...SAVES.middle.w, ...knows(1, ['羊'])}};
SAVES.knowsFruit = {...SAVES.middle, w: knows(1, MIDDLE_WORDS.filter(w => w !== '苹果'))};
SAVES.knowsApple = {...SAVES.middle, w: knows(1, MIDDLE_WORDS.filter(w => w !== '水果'))};
SAVES.bySheep = {...SAVES.middle, pos: {place: 'meadow', x: 5, y: 19, dir: 'up'}};   // below the sheep, at the foot of the cliffs in the south of the meadow
// by a peach tree, the hungry monkey asking for fruit, and you don't know 桃子 (peach) yet
SAVES.fruitTree = {...SAVES.middle, w: knows(1, MIDDLE_WORDS.filter(w => w !== '桃子')), areas: {1: {...SAVES.middle.areas[1], holding: {}}},
  pos: {place: 'meadow', x: 2, y: 6, dir: 'left'}};
// your home's name: you know every part of it (花, 山 and the 果 of 水果), below the sign by your stone; the message not
// had yet (homeName 0), or had, the sign sparkling (1)
SAVES.homeParts = {...SAVES.middle, areas: {1: {...SAVES.middle.areas[1], homeName: 0}}, pos: {place: 'meadow', x: 11, y: 3, dir: 'up'}};
SAVES.homeSign = {...SAVES.homeParts, areas: {1: {...SAVES.middle.areas[1], homeName: 1}}};
SAVES.goatTip = {...SAVES.middle, tips: {...ALL_TIPS, syllables: 0}};   // the goat's tip still to come
SAVES.withApple = {...SAVES.middle, bag: {'苹果': 1}};   // an apple from the shop, to eat in an encounter
SAVES.allFriends = {...SAVES.chapter1, friends: ['rabbit', 'sheep', 'squirrel', 'goat']};   // every animal in the prologue won over
// the hungry monkey fed (a peach) and the thirsty monkey helped: he wants the other fruit now, teaching 要 (the gentler prologue)
SAVES.wantsApple = {...SAVES.middle, w: knows(1, MIDDLE_WORDS.filter(w => w !== '要')), areas: {1: {...SAVES.middle.areas[1], gate: false, hungry: 'done', hungryGame: 2, thirsty: 'done', thirstyGame: 2, hungry2: 'not asked', holding: {}, wanted: {hungry: '桃子'}}},
  pos: {place: 'meadow', x: 13, y: 6, dir: 'up'}};
SAVES.facing = {...SAVES.born, tips: {walk: 1}, pos: {x: 7, y: 2, dir: 'up'}};   // facing the old monkey, having walked
SAVES.noMenuTip = {...SAVES.middle, tips: {...ALL_TIPS, menu: 0}};
SAVES.englishTip = {...SAVES.middle, tips: {...ALL_TIPS, english: 0}, lines: {'去看看！': 1}};   // a line heard before, the English tip still to come

// The 老板's new shop at the home ground (29 October 2026): with the flowers planted, he comes up from the meadow; the troop
// builds his shop by the way in as you watch; headbands in every colour you know, and food
SAVES.shopComes = {...SAVES.flowersPlanted, areas: {1: {...SAVES.flowersPlanted.areas[1], shop: 0}}, tasksSeen: {...SAVES.flowersPlanted.tasksSeen, news: 1}, pos: {place: 'homeGround', x: 11, y: 7, dir: 'down'}};
SAVES.shopMoved = {...SAVES.flowersPlanted, areas: {1: {...SAVES.flowersPlanted.areas[1], shop: 1}}, tasksSeen: {...SAVES.flowersPlanted.tasksSeen, shopMoved: 1, news: 1}, pos: {place: 'homeGround', x: 7, y: 9, dir: 'up'}};   // facing him, on the road by the way in
SAVES.shopOpen = {...SAVES.shopMoved, shells: 24, w: {...SAVES.shopMoved.w, ...knows(1, ['头带', '蓝色', '绿色'])}, areas: {1: {...SAVES.shopMoved.areas[1], shop: 3, bought: ['头带']}},
  wardrobe: {owned: ['头带', '蓝色 的 头带'], wearing: ['蓝色 的 头带']}};
// Treasures and trading (9 November 2026, js/trade.js): the old monkey's tip, pine cones in the pine wood, the 老板 buying
// them once you've sold him your first (卖), his shop in tiers and groups, and the Water Curtain Cave with all you can buy for it
SAVES.treasureTip = {...SAVES.shopOpen, w: {...SAVES.shopOpen.w, ...knows(1, ['买'])}, areas: {1: {...SAVES.shopOpen.areas[1], trade: 1}}, pos: {place: 'pineWood', x: 17, y: 22, dir: 'right'},
  clock: {t: 0, n: 2, turn0: 0, friends0: [], caught: []}};
SAVES.trading = {...SAVES.shopOpen, shells: 40, w: {...SAVES.shopOpen.w, ...knows(1, ['买', '卖', '松子', '羽毛', '珍珠'])}, areas: {1: {...SAVES.shopOpen.areas[1], trade: 2}}, bag: {'松子': 3, '羽毛': 2, '珍珠': 1}};
SAVES.caveDecor = {...SAVES.trading, decor: ['花瓶', '风铃', '画', '鼓', '鱼缸'], jarFish: true, w: {...SAVES.trading.w, ...knows(1, ['花瓶', '风铃', '画', '鼓', '鱼缸'])}, pos: {place: 'cave', x: 9, y: 4, dir: 'right'}};
// A big fish for the feast (29 October 2026): with honey on the table, the hungry monkey wants one; the fishing monkey by
// the stream gives you a rod; your first catch is tiny (小), then a big one (大), for the feast
SAVES.fishAsk = {...SAVES.fruitTable, areas: {1: {...SAVES.fruitTable.areas[1], shop: 3, fish: 'not asked'}}, pos: {place: 'homeGround', x: 20, y: 7, dir: 'left'}};   // facing the hungry monkey
SAVES.fishRod = {...SAVES.fishAsk, areas: {1: {...SAVES.fishAsk.areas[1], fish: 'asked'}}, tasksSeen: {...SAVES.fishAsk.tasksSeen, fishRod: 1}, pos: {place: 'homeGround', x: 23, y: 17, dir: 'right'}};   // facing the fishing monkey
SAVES.fishing = {...SAVES.fishRod, w: {...SAVES.fishRod.w, ...knows(1, ['鱼竿'])}, areas: {1: {...SAVES.fishRod.areas[1], fishing: 1}}, tasksSeen: {...SAVES.fishRod.tasksSeen, fishCatch: 1}, pos: {place: 'homeGround', x: 23, y: 17, dir: 'down'}};
SAVES.fishBoth = {...SAVES.fishing, w: {...SAVES.fishing.w, ...knows(1, ['小', '大', '鱼饵'])}, bag: {'鱼饵': 2}, areas: {1: {...SAVES.fishing.areas[1], fish: 'done', fishTable: 1}}};
SAVES.fishTable = {...SAVES.fishBoth, pos: {place: 'homeGround', x: 24, y: 8, dir: 'up'}};
SAVES.shrimpAsk = {...SAVES.fishBoth, areas: {1: {...SAVES.fishBoth.areas[1], shrimp: 'not asked'}}, pos: {place: 'homeGround', x: 20, y: 7, dir: 'left'}};   // facing the hungry monkey
SAVES.shrimping = {...SAVES.shrimpAsk, areas: {1: {...SAVES.shrimpAsk.areas[1], shrimp: 'asked'}}, tasksSeen: {...SAVES.shrimpAsk.tasksSeen, shrimpCatch: 1}, pos: {place: 'riverside', x: 26, y: 4, dir: 'right'}};   // by the brook's clear shallows
SAVES.shrimpTwo = {...SAVES.shrimping, w: {...SAVES.shrimping.w, ...knows(1, ['虾'])}, areas: {1: {...SAVES.shrimping.areas[1], picked: {shrimp: ['riverside:27,4', 'riverside:27,4']}}}};
SAVES.shrimpTable = {...SAVES.shrimpTwo, areas: {1: {...SAVES.shrimpTwo.areas[1], shrimp: 'done', shrimpTable: 1, picked: {shrimp: ['riverside:27,4', 'riverside:27,4', 'riverside:27,4']}}}, pos: {place: 'homeGround', x: 24, y: 8, dir: 'down'}};
// the end of chapter 1: a crab from the shore below the meadow, the school's exam, the feast, and your raft
SAVES.crabAsk = {...SAVES.shrimpTable, areas: {1: {...SAVES.shrimpTable.areas[1], crab: 'not asked'}}, pos: {place: 'homeGround', x: 20, y: 7, dir: 'left'}};   // facing the hungry monkey
SAVES.shore = {...SAVES.crabAsk, w: {...SAVES.crabAsk.w, ...knows(1, ['海'])}, areas: {1: {...SAVES.crabAsk.areas[1], crab: 'asked', seaSeen: 1}}, tasksSeen: {...SAVES.crabAsk.tasksSeen, crabCatch: 1}, pos: {place: 'shore', x: 9, y: 9, dir: 'down'}};
SAVES.shoreTurtle = {...SAVES.shore, pos: {place: 'shore', x: 4, y: 11, dir: 'down'}};   // facing the sea turtle at the water's edge (30 October 2026)
SAVES.crabTable = {...SAVES.shore, w: {...SAVES.shore.w, ...knows(1, ['螃蟹'])}, areas: {1: {...SAVES.shore.areas[1], crab: 'done', crabTable: 1}}, tasksSeen: {...SAVES.shore.tasksSeen, crabBack: 1, exam: 1}, pos: {place: 'homeGround', x: 15, y: 9, dir: 'up'}};
SAVES.examReady = {...SAVES.crabTable, pos: {place: 'school', x: 7, y: 3, dir: 'up'}};   // facing the teacher
// quick practice (练习): a game near the end of chapter 1, its words at every level
SAVES.practise = {...SAVES.examReady, w: Object.fromEntries(Object.entries(SAVES.examReady.w).map(([w, r], i) => [w, {...r, lv: 1 + i % 4, ok: i % 3 ? 2 : 0}]))};
SAVES.practiseFew = {...SAVES.middle, w: knows(1, ['石头', '你好', '山', '花'])};   // only three words with pictures
SAVES.examPassed = {...SAVES.examReady, areas: {1: {...SAVES.examReady.areas[1], exam: 1}}, tasksSeen: {...SAVES.examReady.tasksSeen, feastGo: 1}, pos: {place: 'school', x: 3, y: 2, dir: 'up'}};   // facing the certificate
SAVES.feastSeats = {...SAVES.examPassed, pos: {place: 'homeGround', x: 17, y: 11, dir: 'up'}};   // (a step from the feast starting)
SAVES.raftWalk = {...SAVES.examPassed, w: {...SAVES.examPassed.w, ...knows(1, ['快乐'])}, areas: {1: {...SAVES.examPassed.areas[1], feastHeld: 1, raft: 1}}, following: ['elder', 'big', 'playful'],
  tasksSeen: {...SAVES.examPassed.tasksSeen, raftWalk: 1}, pos: {place: 'shore', x: 11, y: 8, dir: 'down'}};
SAVES.raftReady = {...SAVES.raftWalk, w: {...SAVES.raftWalk.w, ...knows(1, ['木筏'])}, areas: {1: {...SAVES.raftWalk.areas[1], raft: 2}}, following: [], tasksSeen: {...SAVES.raftWalk.tasksSeen, raftBoard: 1}, pos: {place: 'shore', x: 11, y: 11, dir: 'down'}};
SAVES.chapterDone = {...SAVES.raftReady, areas: {1: {...SAVES.raftReady.areas[1], raft: 3, done: true}}, pos: {place: 'shore', x: 11, y: 12, dir: 'down'}};
// Area 2, across the sea: the human world (built 4 November 2026). A game that has sailed on (area 2), with what it learned on
// Flower Fruit Mountain, at each part of the prologue
const A2 = (area, more = {}) => ({...SAVES.chapterDone, area: 2, coins: 0, shells: 12, wardrobe: {owned: ['头带', '衣服', '帽子'], wearing: ['衣服', '帽子']}, tasksSeen: {}, tasksRead: {},
  areas: {...SAVES.chapterDone.areas, 2: area}, ...more, w: {...SAVES.chapterDone.w, ...(more.w || {})}});
SAVES.a2landed = A2({landed: 1}, {wardrobe: {owned: ['头带'], wearing: ['头带']}, w: knows(1, ['人']), pos: {place: 'shore', x: 22, y: 10, dir: 'right'}});
SAVES.a2dressed = A2({landed: 1, dressed: 2, back: 1}, {w: knows(1, ['人', '鹅', '衣服', '帽子']), friends: ['goose'], pos: {place: 'shore', x: 17, y: 2, dir: 'up'}});
SAVES.a2child = A2({landed: 1, dressed: 2, back: 1}, {w: knows(1, ['人', '鹅', '衣服', '帽子']), friends: ['goose'], pos: {place: 'village', x: 17, y: 12, dir: 'left'}});
SAVES.a2asking = A2({landed: 1, dressed: 2, back: 1, child: 3}, {w: knows(1, ['人', '鹅', '衣服', '帽子', '不', '是', '什么']), friends: ['goose'], turn: 40, pos: {place: 'village', x: 22, y: 12, dir: 'up'}});
SAVES.a2knock = A2({landed: 1, dressed: 2, back: 1, child: 3}, {w: knows(1, ['人', '鹅', '衣服', '帽子', '不', '是', '什么', '井', '房子', '门']), friends: ['goose'], turn: 80, pos: {place: 'village', x: 31, y: 5, dir: 'up'}});
const A2_VILLAGE = ['人', '鹅', '衣服', '帽子', '不', '是', '什么', '井', '房子', '门', '谁', '鸡', '米饭', '钱', '网', '船'];
SAVES.a2fields = A2({landed: 1, dressed: 2, back: 1, child: 3, knock: 1, fish: 'done', farmer: 1}, {w: knows(1, [...A2_VILLAGE, '看']), coins: 3, friends: ['goose', 'chicken'], turn: 200, pos: {place: 'fields', x: 11, y: 7, dir: 'up'}});
SAVES.a2town = A2({landed: 1, dressed: 2, back: 1, child: 3, knock: 1, fish: 'done', farmer: 2, lunch: 'done', exchanged: 1}, {w: knows(1, [...A2_VILLAGE, '看', '狗']), coins: 18, shells: 0,
  friends: ['goose', 'chicken', 'dog'], turn: 300, pos: {place: 'town', x: 5, y: 14, dir: 'left'}});
SAVES.a2harbour = A2({landed: 1, dressed: 2, back: 1, child: 3, knock: 1, fish: 'done', farmer: 2, lunch: 'done', exchanged: 1, years: 1}, {w: knows(1, [...A2_VILLAGE, '看', '狗', '买', '包子', '鞋', '茶', '说', '哪里', '听', '孩子', '学', '书', '猫']),
  coins: 10, shells: 0, friends: ['goose', 'chicken', 'dog', 'cat'], turn: 500, wardrobe: {owned: ['头带', '衣服', '帽子', '鞋'], wearing: ['衣服', '帽子', '鞋']}, pos: {place: 'harbour', x: 16, y: 16, dir: 'right'}});
SAVES.a2far = {...SAVES.a2harbour, areas: {...SAVES.a2harbour.areas, 2: {...SAVES.a2harbour.areas[2], boat: 2}}, w: {...SAVES.a2harbour.w, ...knows(1, ['风'])}, pos: {place: 'farShore', x: 10, y: 10, dir: 'left'}};
// (5 November 2026: chapter 1, up the teacher's mountain)
SAVES.c1foot = {...SAVES.a2far, areas: {...SAVES.a2far.areas, 2: {...SAVES.a2far.areas[2], song: 1, chapter: 1, woodFetch: 1, hen1: 1, hen2: 1, hen3: 1, hen4: 1, hensDone: 1}}, w: {...SAVES.a2far.w, ...knows(1, ['歌'])}, pos: {place: 'mountainFoot', x: 9, y: 5, dir: 'right'}};
SAVES.c1cliff = {...SAVES.c1foot, areas: {...SAVES.c1foot.areas, 2: {...SAVES.c1foot.areas[2], woodFetch: 4}}, turn: 600, pos: {place: 'cliffRoad', x: 11, y: 26, dir: 'up'}};
SAVES.c1chain = {...SAVES.c1cliff, w: {...SAVES.c1cliff.w, ...knows(1, ['云'])}, pos: {place: 'cliffRoad', x: 12, y: 11, dir: 'up'}};
SAVES.c1pillars = {...SAVES.c1chain, areas: {...SAVES.c1chain.areas, 2: {...SAVES.c1chain.areas[2], sky: 1}}, w: {...SAVES.c1chain.w, ...knows(1, ['鹤', '天'])}, friends: [...SAVES.c1chain.friends, 'crane'], met: [...(SAVES.c1chain.met || []), 'crane'], pos: {place: 'pillars', x: 14, y: 10, dir: 'up'}};
SAVES.c1door = {...SAVES.c1pillars, areas: {...SAVES.c1pillars.areas, 2: {...SAVES.c1pillars.areas[2], door: 1}}, pos: {place: 'pillars', x: 15, y: 7, dir: 'up'}};
SAVES.c1cave = {...SAVES.c1door, areas: {...SAVES.c1door.areas, 2: {...SAVES.c1door.areas[2], door: 2, caveSeen: 1}}, pos: {place: 'cave', x: 14, y: 8, dir: 'up'}};
SAVES.c1named = {...SAVES.c1cave, areas: {...SAVES.c1cave.areas, 2: {...SAVES.c1cave.areas[2], teacher: 1, named: 1}}, w: {...SAVES.c1cave.w, ...knows(1, ['师父', '名字'])}, turn: 700, pos: {place: 'cave', x: 10, y: 9, dir: 'left'}};
const C1_CAVE = ['师父', '名字', '叶子', '扫', '桶', '斧头'];
SAVES.c1sweep = {...SAVES.c1named, areas: {...SAVES.c1named.areas, 2: {...SAVES.c1named.areas[2], spyGame: 1, chores: 2}}, w: {...SAVES.c1named.w, ...knows(1, ['叶子', '扫'])}, pos: {place: 'cave', x: 12, y: 9, dir: 'down'}};   // the leaves to sweep, facing a heap
// the senior pupil's other chores (6 November 2026): water from the pool, in a bucket, facing it; and wood to chop, facing
// the chopping block; and the master's peach tree, facing it
SAVES.c1fill = {...SAVES.c1sweep, areas: {...SAVES.c1sweep.areas, 2: {...SAVES.c1sweep.areas[2], chores: 3, waterFetch: 1}}, w: {...SAVES.c1sweep.w, ...knows(1, ['桶'])}, pos: {place: 'cave', x: 23, y: 8, dir: 'up'}};
SAVES.c1chop = {...SAVES.c1fill, areas: {...SAVES.c1fill.areas, 2: {...SAVES.c1fill.areas[2], chores: 5, waterFetch: 2, axeFetch: 1}}, w: {...SAVES.c1fill.w, ...knows(1, ['斧头'])}, pos: {place: 'cave', x: 24, y: 12, dir: 'left'}};
SAVES.c1peach = {...SAVES.c1named, pos: {place: 'cave', x: 3, y: 8, dir: 'up'}};
SAVES.c1grown = {...SAVES.c1named, areas: {...SAVES.c1named.areas, 2: {...SAVES.c1named.areas[2], spyGame: 1, chores: 6, grown: 1}}, w: {...SAVES.c1named.w, ...knows(1, C1_CAVE)}, turn: 800, pos: {place: 'cave', x: 8, y: 10, dir: 'up'}};
SAVES.c1night = {...SAVES.c1grown, areas: {...SAVES.c1grown.areas, 2: {...SAVES.c1grown.areas[2], riddle: 2}}, w: {...SAVES.c1grown.w, ...knows(1, ['头', '晚上'])}, pos: {place: 'caveNight', x: 20, y: 6, dir: 'up'}};
SAVES.c1room = {...SAVES.c1night, w: {...SAVES.c1night.w, ...knows(1, ['月亮', '星星'])}, pos: {place: 'masterRoom', x: 4, y: 4, dir: 'up'}};
SAVES.c1fly = {...SAVES.c1room, areas: {...SAVES.c1room.areas, 2: {...SAVES.c1room.areas[2], riddle: 3, tests: 1, fly: 1}}, w: {...SAVES.c1room.w, ...knows(1, ['变', '飞'])}, pos: {place: 'cave', x: 12, y: 12, dir: 'down'}};
SAVES.c1home = {...SAVES.c1fly, areas: {...SAVES.c1fly.areas, 2: {...SAVES.c1fly.areas[2], pine: 1, sentHome: 1}}, w: {...SAVES.c1fly.w, ...knows(1, ['松树', '回家'])}, pos: {place: 'cave', x: 14, y: 6, dir: 'up'}};
// (7 November 2026: the master's year, a season at a time, each with its jobs and the master's class; then winter's trip
// down to the fishing village for rice and fish, with snowball fights on the way)
const C1_YEAR_WORDS = ['十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十', '春天', '功夫', '夏天', '热', '北边', '南边', '叶子', '药', '秋天', '写', '东边', '西边', '扫', '斧头', '雪', '冬天', '桶'];
const yearSave = (from, prog, words, pos) => ({...from, areas: {...from.areas, 2: {...from.areas[2], ...prog}}, w: {...from.w, ...knows(1, words)}, turn: 760, pos});
SAVES.c1spring = yearSave(SAVES.c1named, {season: 0, spyGame: 1, class1: 1}, C1_YEAR_WORDS.slice(0, 12), {place: 'cave', x: 6, y: 11, dir: 'left'});   // facing your little peach tree
SAVES.c1summer = yearSave(SAVES.c1spring, {season: 1, drill: 1, myTree: 2, trainGame: 2, waterFetch: 2}, C1_YEAR_WORDS.slice(12, 15), {place: 'cave', x: 14, y: 13, dir: 'up'});
SAVES.c1spar = yearSave(SAVES.c1summer, {class2: 1}, ['北边', '南边'], {place: 'cave', x: 11, y: 13, dir: 'right'});   // facing the pupil who wants a match
SAVES.c1autumn = yearSave(SAVES.c1spar, {season: 2, spar1: 1, herbs: 2}, ['叶子', '药', '秋天'], {place: 'cave', x: 4, y: 10, dir: 'up'});   // among the peach trees, their leaves falling
SAVES.c1winter = yearSave(SAVES.c1autumn, {season: 3, sweep: 2, axeFetch: 2, wrote: 1, class3: 1}, C1_YEAR_WORDS, {place: 'cave', x: 25, y: 9, dir: 'down'});   // on the snow east of the courtyard
SAVES.c1fire = yearSave(SAVES.c1winter, {fire: 2, wrapped: 1}, ['冷', '火'], {place: 'cave', x: 14, y: 13, dir: 'up'});   // round the fire, facing it
SAVES.c1snowman = yearSave(SAVES.c1fire, {class4: 1, snowman: 1}, ['年', '雪人'], {place: 'cave', x: 21, y: 14, dir: 'right'});   // beside the snowman
SAVES.c1trip = yearSave(SAVES.c1snowman, {trip: 1, holding: {}}, ['米', '米饭', '鱼', '钱'], {place: 'town', x: 28, y: 6, dir: 'right'});   // down in the snowy town, facing a child
SAVES.c1tripShore = yearSave(SAVES.c1trip, {trip: 2}, [], {place: 'shore', x: 18, y: 12, dir: 'down'});   // the boatman, waiting by the pier
SAVES.c1basket = yearSave(SAVES.c1trip, {trip: 3}, [], {place: 'mountainFoot', x: 18, y: 3, dir: 'up'});   // under the basket, at the foot of the mountain
SAVES.c1newYear = yearSave(SAVES.c1snowman, {trip: 5, bigMatch: 1, nyTable: 1}, [], {place: 'cave', x: 14, y: 8, dir: 'up'});   // New Year's Eve, the master waiting
// (4 November 2026: the human world bigger, with paths between its places, and more to do in each)
SAVES.a2pier = {...SAVES.a2dressed, areas: {...SAVES.a2dressed.areas, 2: {...SAVES.a2dressed.areas[2], oldFisher: 1, pierFish: 'asked'}}, pos: {place: 'shore', x: 18, y: 20, dir: 'down'}};
SAVES.a2shorePath = {...SAVES.a2dressed, pos: {place: 'shorePath', x: 12, y: 16, dir: 'up'}};
SAVES.a2hens = {...SAVES.a2knock, w: {...SAVES.a2knock.w, ...knows(1, ['谁', '鸡'])}, friends: ['goose', 'chicken'], pos: {place: 'village', x: 13, y: 8, dir: 'left'}};
SAVES.a2hensShore = {...SAVES.a2hens, areas: {...SAVES.a2hens.areas, 2: {...SAVES.a2hens.areas[2], fish: 'asked'}}, pos: {place: 'shore', x: 13, y: 11, dir: 'up'}};
SAVES.a2whoKnows = {...SAVES.a2town, areas: {...SAVES.a2town.areas, 2: {...SAVES.a2town.areas[2], hensDone: 1, askChild: 1, askFisher: 1, askVillager: 1, askFarmer: 1}},
  friends: [...(SAVES.a2town.friends || []), 'child', 'fisherman', 'villager', 'farmer'], w: {...SAVES.a2town.w, ...knows(1, ['哪里', '知道'])}};
SAVES.a2lane = {...SAVES.a2fields, pos: {place: 'villageLane', x: 8, y: 8, dir: 'down'}};
SAVES.a2highRoad = {...SAVES.a2town, pos: {place: 'highRoad', x: 16, y: 9, dir: 'up'}};
SAVES.a2canal = {...SAVES.a2harbour, pos: {place: 'canalPath', x: 9, y: 12, dir: 'left'}};
SAVES.a2townLater = {...SAVES.a2harbour, pos: {place: 'town', x: 13, y: 8, dir: 'up'}};   // (after the years: the children grown up, a new stall)
SAVES.a2docker = {...SAVES.a2harbour, areas: {...SAVES.a2harbour.areas, 2: {...SAVES.a2harbour.areas[2], boat: 1, cargo: 1}}, pos: {place: 'harbour', x: 9, y: 5, dir: 'up'}};
// (5 November 2026: chapter 2, home to the Demon of Havoc)
const c2 = (from, progress, words, pos, more = {}) => ({...from, areas: {...from.areas, 2: {...from.areas[2], ...progress}}, w: {...from.w, ...knows(1, words)}, pos, ...more});
SAVES.c2home = c2(SAVES.c1home, {chapter: 2, home2: 1, part: 10}, [], {place: 'ffmMeadow', x: 11, y: 5, dir: 'right'});
SAVES.c2news = c2(SAVES.c2home, {foundBig: 1, foundHungry: 1, news: 1, part: 11}, ['哭', '回来', '好久不见', '老'], {place: 'ffmHomeGround', x: 7, y: 9, dir: 'left'});
SAVES.c2lair = c2(SAVES.c2news, {d1: 1, d2: 1, d3: 1, north: 1, lairSeen: 1, part: 12}, ['妖怪'], {place: 'lair', x: 14, y: 12, dir: 'up'});
SAVES.c2cages = c2(SAVES.c2lair, {key: 1, freed1: 1, freed2: 1}, ['火', '救命', '笼子', '钥匙'], {place: 'lair', x: 8, y: 6, dir: 'up'});
SAVES.c2cart = c2(SAVES.c2cages, {freed3: 1, freed4: 1, freed5: 1}, [], {place: 'lair', x: 21, y: 7, dir: 'right'});   // (7 November 2026: the troop's things on a cart, guarded)
SAVES.c2pull = c2(SAVES.c2cart, {cartWon: 1}, ['车'], {place: 'lair', x: 18, y: 6, dir: 'left'}, {following: ['cart']});
SAVES.c2kingOut = c2(SAVES.c2pull, {loot: 1, king: 1, part: 13, parked: {cart: {place: 'lair', x: 11, y: 6, facing: 'left'}}}, [], {place: 'lair', x: 10, y: 6, dir: 'left'}, {following: []});
SAVES.c2king = c2(SAVES.c2cart, {cartWon: 1, loot: 1, king: 1, part: 13}, ['车'], {place: 'lair', x: 14, y: 8, dir: 'up'});
SAVES.c2unload = c2(SAVES.c2king, {king: 2, homeAgain: 1, unload: 3, part: 14, weapon: '刀'}, ['毛', '刀'], {place: 'ffmHomeGround', x: 19, y: 9, dir: 'up'});
SAVES.c2end = c2(SAVES.c2king, {king: 2, homeAgain: 1, unload: 6, party: 1, part: 14, weapon: '刀'}, ['毛', '刀'], {place: 'ffmHomeGround', x: 13, y: 9, dir: 'down'});
SAVES.c2hill = {...SAVES.c2end, pos: {place: 'ffmHillside', x: 22, y: 21, dir: 'up'}};
// Area 3, the Eastern Sea (15 November 2026): the end of Chapter 4, by the iron bridge in the Water Curtain Cave; and on the seabed
SAVES.c2dive = c2(SAVES.c2end, {ch2: 1, stickGiven: 1}, [], {place: 'ffmCave', x: 7, y: 5, dir: 'down'});
SAVES.a3turtle = {...SAVES.c2dive, area: 3, w: {...SAVES.c2dive.w, ...knows(1, ['泡泡'])}, areas: {...SAVES.c2dive.areas, 3: {chapter: 0, landed: 1, part: 0, weapon: '刀', turtle: 0}}, pos: {place: 'seabed', x: 12, y: 6, dir: 'right'}};   // (the sea turtle from your shore, saying hello)
SAVES.a3stars = {...SAVES.c2dive, area: 3, w: {...SAVES.c2dive.w, ...knows(1, ['泡泡', '沙子', '贝壳', '水草', '游', '海星'])}, areas: {...SAVES.c2dive.areas, 3: {chapter: 0, landed: 1, part: 0, weapon: '刀', turtle: 2, starFriends: 3,
  out: {starfish: [[7, 12, 1], [9, 13, 1], [5, 10, 1], [4, 13, 0]]}}}, pos: {place: 'seabed', x: 7, y: 11, dir: 'down'}};   // (four starfish out on the sand, three of them friends, by the seaweed)
const A3_FOREST_WORDS = ['泡泡', '沙子', '贝壳', '水草', '游', '海星', '小心', '鲨鱼'];
SAVES.a3forestIn = {...SAVES.c2dive, area: 3, w: {...SAVES.c2dive.w, ...knows(1, A3_FOREST_WORDS.slice(0, 6))}, friends: [...(SAVES.c2dive.friends || []), 'starfish'],
  areas: {...SAVES.c2dive.areas, 3: {chapter: 0, landed: 1, part: 1, weapon: '刀', turtle: 3, starFriends: 5, forest: 0}}, pos: {place: 'forest', x: 2, y: 7, dir: 'right'}};   // (coming into the seaweed forest, the turtle by you)
SAVES.a3forest = {...SAVES.a3forestIn, w: {...SAVES.a3forestIn.w, ...knows(1, A3_FOREST_WORDS)}, areas: {...SAVES.a3forestIn.areas, 3: {...SAVES.a3forestIn.areas[3], forest: 1}}, pos: {place: 'forest', x: 9, y: 4, dir: 'down'}};   // (in it, the octopus up among the rocks)
SAVES.a3octopus = {...SAVES.a3forest, w: {...SAVES.a3forest.w, ...knows(1, ['章鱼', '脚', '几'])}, friends: [...SAVES.a3forest.friends, 'octopus'], pos: {place: 'forest', x: 13, y: 3, dir: 'up'}};   // (the octopus your friend)
SAVES.a3reef = {...SAVES.a3octopus, areas: {...SAVES.a3octopus.areas, 3: {...SAVES.a3octopus.areas[3], part: 2, octopus: 1}}, pos: {place: 'reef', x: 6, y: 7, dir: 'down'}};   // (on the coral reef, the dolphin by its race track)
SAVES.a3raced = {...SAVES.a3reef, w: {...SAVES.a3reef.w, ...knows(1, ['海豚'])}, areas: {...SAVES.a3reef.areas, 3: {...SAVES.a3reef.areas[3], dolphin: 1}}, pos: {place: 'reef', x: 14, y: 10, dir: 'left'}};   // (the first race over)
SAVES.a3trench = {...SAVES.a3raced, w: {...SAVES.a3raced.w, ...knows(1, ['快', '慢'])}, areas: {...SAVES.a3raced.areas, 3: {...SAVES.a3raced.areas[3], part: 3, dolphin: 2}}, pos: {place: 'trench', x: 8, y: 4, dir: 'down'}};   // (at the trench's currents, the turtle across them)
SAVES.a3deep = {...SAVES.a3trench, w: {...SAVES.a3trench.w, ...knows(1, ['深'])}, areas: {...SAVES.a3trench.areas, 3: {...SAVES.a3trench.areas[3], trench: 1}}, pos: {place: 'trench', x: 18, y: 12, dir: 'down'}};   // (down the slope, near the bottom)
SAVES.a3palaceIn = {...SAVES.a3deep, w: {...SAVES.a3deep.w, ...knows(1, ['鲸鱼', '光'])}, areas: {...SAVES.a3deep.areas, 3: {...SAVES.a3deep.areas[3], part: 3, trench: 2}}, pos: {place: 'palace', x: 12, y: 14, dir: 'up'}};   // (just down at the palace, the sea guard in your way)
SAVES.a3palace = {...SAVES.a3palaceIn, areas: {...SAVES.a3palaceIn.areas, 3: {...SAVES.a3palaceIn.areas[3], part: 4, palace: 1}}, pos: {place: 'palace', x: 11, y: 6, dir: 'up'}};   // (past him: the gate, the soldiers, the crab general)
SAVES.a3hall = {...SAVES.a3palace, w: {...SAVES.a3palace.w, ...knows(1, ['龙', '兵', '百', '龙虾'])}, friends: [...(SAVES.a3palace.friends || []), 'lobster'],
  areas: {...SAVES.a3palace.areas, 3: {...SAVES.a3palace.areas[3], part: 5, palace: 3, hall: 1}}, pos: {place: 'hall', x: 8, y: 6, dir: 'up'}};   // (in the throne hall, the Dragon King by his throne)
SAVES.a3queen = {...SAVES.a3hall, w: {...SAVES.a3hall.w, ...knows(1, ['柱子', '欢迎', '重', '斤', '轻', '千', '多少'])}, friends: [...new Set([...(SAVES.a3hall.friends || []), 'seahorse', 'whale'])], met: [...new Set([...(SAVES.a3hall.met || []), 'seahorse', 'whale'])], areas: {...SAVES.a3hall.areas, 3: {...SAVES.a3hall.areas[3], hall: 2}}, pos: {place: 'hall', x: 11, y: 4, dir: 'up'}};   // (every weapon too light: the Dragon Queen has an idea)
SAVES.a3treasury = {...SAVES.a3queen, areas: {...SAVES.a3queen.areas, 3: {...SAVES.a3queen.areas[3], part: 6, hall: 3, staff: 0}}, pos: {place: 'treasury', x: 7, y: 9, dir: 'up'}};   // (in the treasury, the iron pillar glowing)
SAVES.a3short = {...SAVES.a3treasury, w: {...SAVES.a3treasury.w, ...knows(1, ['长', '短'])}, areas: {...SAVES.a3treasury.areas, 3: {...SAVES.a3treasury.areas[3], staff: 1}}, pos: {place: 'treasury', x: 7, y: 6, dir: 'up'}};   // (told 变短: short, but still too thick)
SAVES.a3staff = {...SAVES.a3short, w: {...SAVES.a3short.w, ...knows(1, ['金色', '万', '给'])}, areas: {...SAVES.a3short.areas, 3: {...SAVES.a3short.areas[3], staff: 4, weapon: '金箍棒'}}, pos: {place: 'treasury', x: 7, y: 7, dir: 'down'}};   // (the staff in your paws)
SAVES.a3drum = {...SAVES.a3staff, areas: {...SAVES.a3staff.areas, 3: {...SAVES.a3staff.areas[3], part: 7, gifts: 1}}, pos: {place: 'hall', x: 5, y: 3, dir: 'up'}};   // (step 9: the Dragon King's drum and bell, either side of his throne)
SAVES.a3brothers = {...SAVES.a3drum, w: {...SAVES.a3drum.w, ...knows(1, ['钟'])}, areas: {...SAVES.a3drum.areas, 3: {...SAVES.a3drum.areas[3], gifts: 3}}, pos: {place: 'hall', x: 8, y: 7, dir: 'up'}};   // (his three brothers, come with their gifts)
SAVES.a3dressed = {...SAVES.a3brothers, wardrobe: {owned: ['金色 的 帽子', '金色 的 衣服', '白色 的 鞋'], wearing: ['金色 的 帽子', '金色 的 衣服', '白色 的 鞋']},
  areas: {...SAVES.a3brothers.areas, 3: {...SAVES.a3brothers.areas[3], gifts: 4, south: 1, west: 1, north: 1}}, pos: {place: 'hall', x: 8, y: 7, dir: 'down'}};   // (in the dragon kings' gifts)
SAVES.a3dressedSea = {...SAVES.a3dressed, pos: {place: 'forest', x: 19, y: 7, dir: 'left'}};   // (and out in the water, on the way home)
// Chapter 6: home with the staff (the troop at the home ground); the staff around the mountain (at the tallest peach tree; the
// pond's little island, your staff a bridge to it); the dream (the officers' rope; the ten kings); the Great White Planet
SAVES.a3home = {...SAVES.a3dressed, areas: {...SAVES.a3dressed.areas, 3: {...SAVES.a3dressed.areas[3], part: 8, chapter: 1, home: 3}}, pos: {place: 'ffmHomeGround', x: 6, y: 10, dir: 'right'}};
SAVES.a3spots = {...SAVES.a3home, w: {...SAVES.a3home.w, ...knows(1, ['针', '耳朵', '在'])}, areas: {...SAVES.a3home.areas, 3: {...SAVES.a3home.areas[3], part: 9, ear: 1}}, pos: {place: 'ffmMeadow', x: 2, y: 8, dir: 'left'}};
SAVES.a3pond = {...SAVES.a3spots, areas: {...SAVES.a3spots.areas, 3: {...SAVES.a3spots.areas[3], bridge: 1}}, pos: {place: 'ffmMeadow', x: 13, y: 10, dir: 'left'}};
SAVES.a3planks = {...SAVES.a3pond, areas: {...SAVES.a3pond.areas, 3: {...SAVES.a3pond.areas[3], planks: 2, spotIslet: 1, spotBoulder: 1}}, pos: {place: 'ffmMeadow', x: 14, y: 10, dir: 'left'}};   // (the troop's planks to the little island)
SAVES.a3boulder = {...SAVES.a3spots, pos: {place: 'ffmMeadow', x: 14, y: 5, dir: 'up'}};
SAVES.a3trainee = {...SAVES.a3spots, pos: {place: 'ffmHomeGround', x: 3, y: 12, dir: 'left'}};
SAVES.a3waking = {...SAVES.a3spots, areas: {...SAVES.a3spots.areas, 3: {...SAVES.a3spots.areas[3], part: 10, spotTree: 1, spotBoulder: 1, bridge: 1, planks: 2, spotIslet: 1, spotCrack: 1, spotTrainee: 1, feast: 1, dream: 4, kings: 1, hallSpy: 1}}, pos: {place: 'ffmCave', x: 1, y: 2, dir: 'up'}};
SAVES.a3dream = {...SAVES.a3spots, w: {...SAVES.a3spots.w, ...knows(1, ['高'])}, areas: {...SAVES.a3spots.areas, 3: {...SAVES.a3spots.areas[3], part: 10, spotTree: 1, spotBoulder: 1, bridge: 1, spotIslet: 1, spotCrack: 1, spotTrainee: 1, feast: 1, dream: 2}}, pos: {place: 'underworld', x: 7, y: 10, dir: 'up'}};
SAVES.a3kings = {...SAVES.a3dream, w: {...SAVES.a3dream.w, ...knows(1, ['绳子', '灯'])}, areas: {...SAVES.a3dream.areas, 3: {...SAVES.a3dream.areas[3], dream: 3}}, pos: {place: 'underworld', x: 7, y: 4, dir: 'up'}};
SAVES.a3planet = {...SAVES.a3kings, w: {...SAVES.a3kings.w, ...knows(1, ['怕', '找', '毛笔', '醒', '梦'])}, areas: {...SAVES.a3kings.areas, 3: {...SAVES.a3kings.areas[3], part: 11, dream: 5, invite: 2}}, pos: {place: 'ffmHomeGround', x: 12, y: 10, dir: 'right'}};
SAVES.a3seabed = {...SAVES.c2dive, area: 3, areas: {...SAVES.c2dive.areas, 3: {chapter: 0, landed: 1, part: 0, weapon: '刀'}}, pos: {place: 'seabed', x: 11, y: 6, dir: 'down'}};   // (home in autumn: on the hillside's lookout)
SAVES.c2south = {...SAVES.c2end, pos: {place: 'ffmSouthSlope', x: 9, y: 15, dir: 'up'}};   // (and the south slope's)

// The screens, in the order you meet them. save: one of SAVES (none: a brand-new game). voices: 'zh'
// (a Chinese voice, the usual), or 'missing' (only English voices). why: what to look out for.
// The day going round (js/daynight.js, 7 November 2026): chapter 1 with the garden marked out, knowing the first night's
// and the first rain's words, and the beds' (each screen sets the time of day as it opens: atTime, below)
SAVES.dayNight = {...SAVES.springs, w: {...SAVES.springs.w, ...knows(1, ['晚上', '雨', '床', '睡觉'])}, pos: {place: 'homeGround', x: 11, y: 9, dir: 'down'}};
SAVES.nightCave = {...SAVES.dayNight, pos: {place: 'cave', x: 1, y: 2, dir: 'up'}};
const SCREENS = [
  {id: 'turn', title: 'Held upright', size: '375x812', why: 'The game is played sideways, so it asks you to turn the phone.'},
  {id: 'startup', title: 'Starting up', why: 'Until the game has set itself up: the app’s monkey and three dots (on a slow connection, the console showed half-built for a few seconds).', run: async () => {
    document.documentElement.classList.add('loading'); document.querySelector('.boot .slow').style.visibility = 'hidden'; await wait(200); }},
  {id: 'startup-slow', title: 'Starting up, slowly', why: 'After 8 seconds on the start-up screen, it says why.', run: async () => {
    document.documentElement.classList.add('loading'); await wait(200); }},
  {id: 'title', title: 'Title screen', why: 'A new game.'},
  {id: 'title-novoice', title: 'Title, no Chinese voice', voices: 'missing', why: 'With the game’s own voice clips there’s no warning: the device’s voice isn’t needed.'},
  {id: 'title-phone', title: 'Title, in a phone’s browser', why: 'Play full screen: on Android it goes full screen, on an iPhone it shows how to add it to the home screen. Never once it’s the app.', run: async () => {
    window.matchMedia = q => ({matches: q === '(pointer: coarse)'}); titleText(); await wait(200); }},
  {id: 'title-iphone', title: 'Title, in Safari on an iPhone', save: 'middle', why: 'Safari can delete a game after a week away: a warning, with Play full screen to add it to the home screen, where it’s safe.', run: async () => {
    Object.defineProperty(navigator, 'userAgent', {get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'});
    window.matchMedia = q => ({matches: q === '(pointer: coarse)'}); titleText(); await wait(200); }},
  {id: 'fullscreen-iphone', title: 'Play full screen, on an iPhone', why: 'How to add it to the home screen, and how to carry a game across to the app.', run: async () => {
    window.matchMedia = q => ({matches: q === '(pointer: coarse)'}); showAddSteps(); await wait(300); }},
  {id: 'title-back', title: 'Title, coming back', save: 'middle'},
  {id: 'title-games', title: 'Title, two games', save: 'middle', why: 'Continue goes to the game played last (Game 1); Save files has both.', run: async () => {
    localStorage.setItem(KEY + '-game2', JSON.stringify({...S, started: true, w: {'石头': {lv: 1, due: 0, ok: 0}, '你好': {lv: 1, due: 0, ok: 0}}, friends: []}));
    setSlotsInfo(d => ({...d, played: {1: Date.now(), 2: Date.now() - 3 * 86400000}})); toTitle(); await wait(300); }},
  {id: 'title-practise', title: 'Title, with Practise', save: 'practise', why: 'Beside Continue, once the game knows 4 words with pictures: questions on your words without walking anywhere, and how many need practice.'},
  {id: 'practise', title: 'Quick practice', save: 'practise', why: 'Your words, how many need practice and how many at each level. Choose how many questions with − and +, in fives, up to 50 or as many as there are; no shells, it’s just practice.', run: async () => { click('#pracBtn'); await wait(300); }},
  {id: 'practise-most', title: 'Quick practice, as many as it goes', save: 'practise', why: '+ goes no further at 50 (or at as many as you can be asked about).', run: async () => { click('#pracBtn'); for (let i = 0; i < 12; i++) click('[data-a=more]'); await wait(300); }},
  {id: 'practise-few', title: 'Quick practice, too few words', save: 'practiseFew', why: 'From the menu, before you know 4 words with pictures: learn some first.', run: async () => { play(); await wait(100); openMenu(); await wait(200); click('[data-m=practice]'); await wait(300); }},
  {id: 'practise-question', title: 'Quick practice, a question', save: 'practise', why: 'The lesson bar says how far you are; Stop (or B) ends it where you are.', run: async () => { click('#pracBtn'); await wait(200); click('[data-a=go]'); await wait(600); }},
  {id: 'practise-end', title: 'Quick practice, the end', save: 'practise', why: 'How you did, the words that moved up a level, the ones to practise, and Done or 10 more.', run: async () => {
    for (const w of trainable().slice(0, 30)) Object.assign(rec(w), {n: 1, ok: 0});   // (a right answer moves these up a level)
    let i = 0; pictureQ = async o => { const ok = i++ % 4 !== 1; answer(o.word, ok, o.type); return ok; }; gapQ = async o => { answer(o.gap, true, 'fill'); return true; };
    click('#pracBtn'); await wait(200); click('[data-a=go]'); await wait(600); }},
  {id: 'game-card', title: 'A game’s card', save: 'middle', why: 'Continue, copy it to a file, or delete it.', run: async () => { slotCard(1); await wait(300); }},
  {id: 'game-empty', title: 'An empty game’s card', why: 'A new game, or one from a file.', run: async () => { slotCard(1); await wait(300); }},
  {id: 'game-empty-testing', title: 'An empty game’s card, testing on', why: 'Five taps on the version number: Start at…, any part of the story.', run: async () => { localStorage.setItem(TESTING_KEY, '1'); slotCard(1); await wait(300); }},
  {id: 'start-at', title: 'Start at…', why: 'For testing: the chapters, in order.', run: async () => { localStorage.setItem(TESTING_KEY, '1'); startCard(1); await wait(300); }},
  {id: 'start-at-parts', title: 'Start at…: a chapter’s parts', why: 'A game just before the part you choose begins.', run: async () => { localStorage.setItem(TESTING_KEY, '1'); partsCard(1, '2:1'); await wait(300); }},
  {id: 'game-delete', title: 'Deleting a game', save: 'middle', why: 'Asked once more; Keep it is the main button.', run: async () => { slotCard(1); click('[data-a=del]'); await wait(300); }},
  {id: 'save-files', title: 'Save files', save: 'middle', why: 'Your three games: choose one for its card.', run: async () => { click('#filesBtn'); await wait(300); }},
  {id: 'intro-sea', title: 'Opening: the mountain', why: 'The story in Chinese, with pinyin and English, read aloud.', run: async () => { click('#newBtn'); introClock = 2.85; advancedTo = 1; await wait(400); }},
  {id: 'intro-monkey', title: 'Opening: the monkey is born', run: async () => { click('#newBtn'); introClock = 9.05; advancedTo = 4; await wait(400); }},
  {id: 'intro-eyes', title: 'Opening: light in its eyes', run: async () => { click('#newBtn'); introClock = 10.65; advancedTo = 5; const real = drawScene; drawScene = (t, now, mid) => real(10.95, now, mid); await wait(400); }},   // (held there)
  {id: 'intro-rising', title: 'Opening: up to heaven', why: 'The light from its eyes shoots up into the sky, and the view follows it up, to the gate of heaven in the clouds (here, on its way up).', run: async () => { click('#newBtn'); introClock = 10.65; advancedTo = 5; const real = drawScene; drawScene = (t, now, mid) => real(11.7, now, mid); await wait(400); }},   // (held there)
  {id: 'intro-heaven', title: 'Opening: who’s that, up in the clouds?', why: 'As in the book: the light reaches heaven, and the two gods sent to see and hear what it is step out of the Southern Gate of Heaven, 南天门: on the left, red-faced Thousand-Mile Eye, a hand over his eyes; on the right, green-faced Wind-Following Ear, cupping a huge ear. Then the view goes back down to the little monkey as the light fades, and 你好，小猴子！ Nothing is said about them.', run: async () => { click('#newBtn'); introClock = 10.65; advancedTo = 5; const real = drawScene; drawScene = (t, now, mid) => real(13.4, now, mid); await wait(400); }},   // (held there)
  {id: 'stone', title: 'Born from the stone', why: 'Straight after Start: a word you discover yourself.', run: async () => { startGame(); await wait(1500); }},
  {id: 'first-steps', title: 'First steps', why: 'The message, the task box, the arrow and the first tip.', run: async () => {
    startGame(); await wait(1500); click('[data-a=ok]'); await wait(500); }},
  {id: 'elder-calls', title: 'The old monkey calls you over', save: 'born', why: 'Your first step: a ! over the old monkey, and you turn to face him, then he says hello (decided 31 October 2026: a new player walked off and talked to everyone else first).', run: async () => {
    play(); await wait(100); S.pos = {place: PLACE, x: 9, y: 3, dir: 'down'}; placePlayer(); arrive(9, 3).then(runEvents); await wait(500); }},
  {id: 'tip-talk', title: 'Tip: press A to talk', save: 'facing', run: async () => { play(); await wait(500); }},
  {id: 'tip-menu', title: 'Tip: the Menu', save: 'noMenuTip', why: 'Once you know 3 words, for 8 seconds.', run: async () => { play(); await wait(500); }},
  {id: 'hello', title: 'The old monkey says hello', save: 'born', why: 'The speech box, teaching a word.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(600); }},
  {id: 'troop-waits', title: 'The troop waits its turn', save: 'troopWaits', why: 'Before the old monkey sends you to meet the troop, no ! over them; talk to one and it says hello and sends you back to what he asked (decided 31 October 2026: the meadow in order).', run: async () => {
    play(); await wait(100); talk(npc('hungry')); for (let i = 0; i < 3; i++){ await wait(1200); pressA(); } await wait(600); }},
  {id: 'elder-checks-in', title: 'The old monkey checks in', save: 'middle', why: 'He reminds you what the troop asked for, in words you know.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(600); }},
  {id: 'meadow-ask', title: 'Then the words for the meadow', save: 'meadowWords', why: 'One task at a time (the gentler prologue, 8 November 2026): once you’ve found the animals, the meadow’s words are your task, and the river and the fish in the pond sparkle.', run: async () => {
    play(); await wait(800); }},
  {id: 'tasks-meadow', title: 'Tasks: the words for the meadow', save: 'meadowWords', why: 'Which are still to find. The rocks wait for them.', run: async () => {
    play(); await wait(100); tasksPage(() => closeCard()); await wait(300); }},
  {id: 'river-look', title: 'At the river: looking first', save: 'meadowWords', why: 'Asked for water, but you don’t know 河 (river) yet: A says Look, and teaches it. Then A says Collect.', run: async () => {
    S.tasksSeen = Object.fromEntries(getTasks().map(t => [t.id, 1])); play(); await wait(500); }},
  {id: 'troop-line', title: 'A monkey of the troop', save: 'middle', why: 'Each of the troop has something to say, after 你好.', run: async () => {
    play(); await wait(100); talk(npc('troop1')); await wait(300); next(); await wait(300); click('#talk .reply'); await wait(400); next(); await wait(600); }},
  {id: 'talk-top', title: 'Talking low on the screen', save: 'lowTalk', why: 'At the bottom of a map the speech box would cover you, so it’s at the top of the screen instead, for the whole conversation. The map never moves for it.', run: async () => {
    play(); await wait(100); talk(npc('playful')); await wait(600); }},
  {id: 'first-words', title: 'Your first words: what to look for', save: 'firstWords', why: 'Sent off to find your first two words: just the mountain and a tree sparkle (the gentler prologue, 8 November 2026). The arrow bobs over the nearest (the cliff), and till you know both, the sparkles twinkle a little bigger (each comes and goes, so some are out at any moment).', run: async () => {
    play(); await wait(800); }},
  {id: 'tasks-first-words', title: 'Tasks: your first words', save: 'firstWords', why: 'Find the two things that sparkle, with the sparkle as on the map: walk up to them and press A (0/2).', run: async () => {
    play(); await wait(100); tasksPage(() => closeCard()); await wait(300); }},
  {id: 'talk-done', title: 'The last message: Done', save: 'notYet', why: 'A conversation’s last line, or here what to do after it, says Done, not ▼ Next, so you can tell it’s ending.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(400); }},
  {id: 'message-ok', title: 'A message after talking', save: 'hungryAsks', why: 'Where the speech box was: A says OK, and closes it, never starting the conversation again. Then what you’ve just finished with rests for 2 seconds.', run: async () => {
    S.tasksSeen = Object.fromEntries(getTasks().map(t => [t.id, 1])); play(); await wait(100); toast('New task: Find some fruit for the hungry monkey'); clearTimeout(msgT); await wait(400); }},
  {id: 'hello-card', title: 'A new word in a conversation', save: 'born', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(200); next(); await wait(400); }},
  {id: 'menu-new', title: 'New in your scroll: the menu', save: 'middle', why: 'No message or glow after a new word’s card: open the menu, and the 词 tile says how many words are new since you last looked in your Word Scroll (9 November 2026, after playing it: the MENU button glowed after every word, and the menu showed nothing new).', run: async () => {
    play(); await wait(100); S.scrollNew = ['苹果', '兔子']; openMenu(); await wait(300); }},
  {id: 'scroll-new', title: 'New in your scroll: the words', save: 'middle', why: 'The Word Scroll opens on the page with your newest word, each new one tagged, and a gold dot on the other tabs with new words, till you’ve seen their page.', run: async () => {
    play(); await wait(100); S.scrollNew = ['苹果', '兔子']; openScroll(() => openMenu()); await wait(300); }},
  {id: 'first-reply', title: 'Your first reply', save: 'born', why: 'His line stays in sight: The old monkey says hello. Now you say it!', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(200); next(); await wait(200); await gotIt(); await wait(400); }},
  {id: 'reply-thanks', title: 'Replying to thanks', save: 'phrases', why: 'What you’re answering stays in sight (his line, 谢谢你！), with what’s happening in plain English: The hungry monkey thanks you. What do you say back?', run: async () => {
    play(); await wait(100); (async () => { await showDialog(speaker('hungry'), L.thanks); await replyWith('不客气'); })(); await wait(200); next(); await wait(400); }},
  {id: 'reply-not-fit', title: 'A reply that doesn’t fit', save: 'phrases', why: 'Why not, and the one that does (green), which your monkey says next.', run: async () => {
    play(); await wait(100); (async () => { await showDialog(speaker('hungry'), L.thanks); await replyWith('不客气'); })(); await wait(200); next(); await wait(300);
    [...document.querySelectorAll('#talk .reply')].find(b => !b.textContent.includes('不客气')).click(); await wait(400); }},
  {id: 'reply-gift', title: 'Thanking for a gift', save: 'phrases', why: 'Not a line, so what’s happening, with a picture of it: The 松鼠 (squirrel) gives you a 桃子 (peach). What do you say?', run: async () => {
    play(); await wait(100); STEPS.reply({reply: '谢谢', about: 'The {松鼠} gives you a {桃子}.', pic: '桃子'}, 'squirrel'); await wait(400); }},
  {id: 'king-says', title: 'Your name, once you’re king', save: 'home', why: 'Over what you say, your name and what it means: 美猴王 Měi Hóuwáng, Handsome Monkey King (you). Before that, 小猴子 xiǎo hóuzi, Little monkey (you).', run: async () => {
    play(); await wait(100); iSay('你好'); await wait(400); }},
  {id: 'shop-handed', title: 'Handed what you bought', save: 'phrases', why: 'The 老板 gives it to you: you say 谢谢 (and he says 不客气).', run: async () => {
    play(); await wait(100); gapQ = async () => true; buy(AREA.shop.items.find(i => i.item === '苹果'), speaker('boss')); await wait(400); }},
  {id: 'welcome', title: 'The old monkey’s welcome', save: 'born', why: 'A line of story, waiting in the speech box.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(200); next(); await wait(200); await gotIt(); await wait(200); next(); await wait(200);
    next(); await wait(200); next(); await wait(500); }},
  {id: 'grey-tip', title: 'Tip: grey words', save: 'born', why: 'His first line with grey words: every grey word glows, and a tip says they’re just for listening.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(200); await untilTip('grey'); }},
  {id: 'tap-tip', title: 'Tip: tap a word', save: 'born', why: 'A on the tip about grey words: one grey word lit, and a tip to tap a word to see what it means. Then A moves on.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(200); await untilTip('grey'); next(); await wait(500); }},
  {id: 'go-look', title: 'Off you go', save: 'born', why: 'His line: go and take a look.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(200); next(); await wait(200); await gotIt(); await wait(200); next(); await wait(200);
    next(); await wait(200); next(); await wait(200); next(); await wait(200); next(); await wait(500); }},
  {id: 'go-look-note', title: 'Off you go: what to do', save: 'born', why: 'After his line, no notes to read (the gentler prologue, 8 November 2026): your new task says what to do, the sparkle beside it.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(200); next(); await wait(200); await gotIt(); await wait(200); next(); await wait(200);
    next(); await wait(200); next(); await wait(200); next(); await wait(200); next(); await wait(200); next(); await wait(500); }},
  {id: 'tip-english', title: 'Tip: the English button', save: 'englishTip', why: 'The first line you hear again, its English behind the English button: a tip points at it, once.', run: async () => {
    play(); await wait(100); showDialog(speaker('elder'), L.go); await wait(500); }},
  {id: 'playing', title: 'Playing', save: 'middle', why: 'The map, the task box, the header.', run: async () => { play(); await wait(600); }},
  {id: 'chapter-card', title: 'A new chapter', save: 'home', why: 'Its title card, when a chapter begins: chapter 1, once the whole troop is home and the prologue is over.', run: async () => { play(); await wait(100); STEPS.chapter({chapter: 1}); await wait(300); }},
  {id: 'place-name', title: 'Arriving in a place', save: 'middle', why: 'Its name for a moment, when you go from one place to another.', run: async () => { play(); await wait(100); showPlaceName(); clearTimeout(placeNameT); await wait(300); }},
  {id: 'gap-picture', title: 'Fill the gap (pictures)', save: 'middle', why: 'Giving the peach: the word is new, so the choices are pictures.', run: async () => {
    play(); await wait(100); gapQ({who: speaker('hungry'), t: toks('我 要 吃 桃子'), en: 'I want to eat a peach.', gap: '桃子'}); await wait(400); }},
  {id: 'gap-answered', title: 'Fill the gap, answered', save: 'middle', why: 'The sentence filled in, each answer’s pinyin, and Next, without anything moving.', run: async () => {
    play(); await wait(100); const q = pictureQ; pictureQ = o => { window.__q = o; return q(o); };
    gapQ({who: speaker('hungry'), t: toks('我 要 吃 桃子'), en: 'I want to eat a peach.', gap: '桃子'}); await wait(300);
    click('.opt[data-i="' + __q.answerIdx + '"]'); await wait(400); }},
  {id: 'gap-words', title: 'Fill the gap (words)', save: 'knowsWell', why: 'Once a word is recognised, the choices are Chinese and pinyin.', run: async () => {
    play(); await wait(100); gapQ({who: speaker('thirsty'), t: toks('我 要 喝 水'), en: 'I want to drink some water.', gap: '喝'}); await wait(400); }},
  {id: 'shop', title: 'The shop', save: 'middle', run: async () => { play(); await wait(100); shop(speaker('boss')); await wait(200); next(); await wait(400); }},
  {id: 'big-iam', title: 'The big monkey says who he is', save: 'bigIam', why: 'In the meadow, with a ! till he has: 你好！我是大猴子。, teaching 我 (I).', run: async () => {
    play(); await wait(100); talk(npc('big')); await wait(500); }},
  {id: 'big-hello', title: 'The big monkey says hello', save: 'bigHello', why: 'In the meadow, the big monkey has nothing to ask yet: his flowers wait for chapter 1.', run: async () => {
    play(); await wait(100); talk(npc('big')); await wait(500); }},
  {id: 'hungry-asks', title: 'The hungry monkey asks for fruit', save: 'hungryNew', why: '我饿了。我要吃水果！, teaching 水果 (fruit): 吃 (eat) waits till you give him the fruit.', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(500); }},
  {id: 'hungry-fruit', title: 'He teaches 水果 (fruit)', save: 'hungryNew', why: 'Its card: just Got it (no How it’s made).', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(300); next(); await wait(400); }},
  {id: 'behind-tree', title: 'Behind a tree', save: 'middle', why: 'Its leaves cover you as you walk behind it.', run: async () => { play(); await wait(100); S.pos = {place: 'meadow', x: 12, y: 7, dir: 'left'}; placePlayer(); await wait(500); }},
  {id: 'apple-tree', title: 'The apple tree', save: 'appleTree', why: 'In the south-east, across the river, with yellow flowers nearby.', run: async () => { play(); await wait(500); }},
  {id: 'meadow-sheep', title: 'A sheep at the foot of the cliffs', save: 'bySheep', why: 'In the south of the meadow, eating grass: 羊 (sheep). Later, up in the river valley, the goat grazing beside the path: 山羊 (goat: a mountain sheep).', run: async () => { play(); await wait(500); }},
  {id: 'fruit-tree', title: 'A fruit tree teaches its fruit', save: 'fruitTree', why: 'It sparkles till you know its fruit. A at a peach tree, for the hungry monkey, picks one, teaching 桃子 (peach).', run: async () => {
    play(); await wait(100); interact(1, 6); await wait(400); }},
  {id: 'home-parts', title: 'You can read your home’s name', save: 'homeParts', why: 'Once you know 花 (flower), 山 (mountain) and 水果 (fruit), a message says so, and the sign by your stone sparkles until you read it.', run: async () => {
    play(); await wait(100); runEvents(); await wait(500); }},
  {id: 'home-name', title: 'Your home’s name', save: 'homeSign', why: 'A at the sign: 花果山, its characters as tiles with a ? on each. The next to find pulses, its box saying Tap 花 ▲; A is Next part.', run: async () => {
    play(); await wait(100); interact(11, 2); await wait(400); }},
  {id: 'home-name-two', title: 'Your home’s name: two found', save: 'homeSign', why: 'Tap a character (or press A, left to right): its box shows its picture and English, and the tile turns green with a tick. 果 isn’t a word: fruit, as in 水果, with its picture.', run: async () => {
    play(); await wait(100); interact(11, 2); await wait(300); click('.ntile[data-i="1"]'); click('.ntile[data-i="0"]'); await wait(400); }},
  {id: 'home-name-all', title: 'Your home’s name: all found', save: 'homeSign', why: 'All three: = a mountain of flowers and fruit, and A is OK.', run: async () => {
    play(); await wait(100); interact(11, 2); await wait(300); click('[data-a=ok]'); click('[data-a=ok]'); click('[data-a=ok]'); await wait(400); }},
  {id: 'wants-other', title: 'He wants the other fruit now', save: 'wantsApple', why: 'He took the peach (any fruit will do, munching it: 桃子！太好了！); once you’ve helped the thirsty monkey too, he wants the other one: 我要吃苹果！, teaching 要 (want).', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(600); }},
  {id: 'animal-card', title: 'Meeting an animal', save: 'middle', why: 'The first time: its name on a new-word card.', run: async () => {
    play(); await wait(100); showNotice('羊', {note: 'A sheep is eating grass at the foot of the 山 (mountain). Answer its questions to make friends.'}); await wait(400); }},
  {id: 'animal-wants-to-play', title: 'It wants to play!', save: 'middle', why: 'An animal you’ve met jumps out of the grass and says 我们玩吧！ (Let’s play!), over its name, then what’s happening, as a message of its own (next screen); Play starts its questions (the first time, its card says what’s happening). So its questions never just start.', run: async () => {
    play(); await wait(100); rec('狐狸').lv = Math.max(rec('狐狸').lv || 0, 1); wildAppears(ANIMALS.find(a => a.id === 'fox')); await wait(2600); }},
  {id: 'animal-play-note', title: 'It wants to play: what to do', save: 'middle', why: 'After 我们玩吧！, what’s happening, as a message of its own; Play starts its questions.', run: async () => {
    play(); await wait(100); rec('狐狸').lv = Math.max(rec('狐狸').lv || 0, 1); wildAppears(ANIMALS.find(a => a.id === 'fox')); await wait(2400); next(); await wait(500); }},
  {id: 'encounter-listen', title: 'Animal: listen', save: 'middle', why: 'The question must never be about the animal itself.', run: async () => {
    play(); await wait(100); encounter({id: 'rabbit', hz: '兔子', img: portrait('rabbit'), wild: true}); await wait(500); }},
  {id: 'encounter-apple', title: 'Animal: with an apple to eat', save: 'withApple', why: 'Eating it takes away a wrong answer.', run: async () => {
    play(); await wait(100); encounter({id: 'rabbit', hz: '兔子', img: portrait('rabbit'), wild: true}); await wait(500); }},
  {id: 'encounter-read', title: 'Animal: read', save: 'knowsWell', run: async () => {
    play(); await wait(100); encounter({id: 'rabbit', hz: '兔子', img: portrait('rabbit'), wild: true}); await wait(500); }},
  {id: 'encounter-answered', title: 'Animal: a right answer', save: 'middle', why: 'The animal hops and a heart fills.', run: async () => {
    play(); await wait(100); const q = pictureQ; pictureQ = o => { window.__q = o; return q(o); };
    encounter({id: 'rabbit', hz: '兔子', img: portrait('rabbit'), wild: true}); await wait(300);
    click('.opt[data-i="' + __q.answerIdx + '"]'); await wait(400); }},
  {id: 'syllable-tip', title: 'A tip: one character, one syllable', save: 'goatTip', why: 'The first time a goat plays with you, just before its questions (once): 山 and 羊 wait in grey beside a drum. Each tap of the drum (or A) says the next one and lights it.', run: async () => {
    play(); await wait(100); encounter({id: 'goat', hz: '山羊', img: portrait('goat'), wild: true, home: '山'}); await wait(500); }},
  {id: 'syllable-tip-heard', title: 'The tip, tried', save: 'goatTip', why: 'Both beats heard: 2 beats you hear = 2 characters you see, and the tip. Now A is OK, and the drum plays them again.', run: async () => {
    play(); await wait(100); encounter({id: 'goat', hz: '山羊', img: portrait('goat'), wild: true, home: '山'}); await wait(400); click('.drum'); await wait(100); click('.drum'); await wait(500); }},
  {id: 'goat-read', title: 'The goat: read', save: 'knowsWell', why: 'Grazing beside the path. Characters with pinyin, and just pictures to choose from.', run: async () => {
    play(); await wait(100); encounter({id: 'goat', hz: '山羊', img: portrait('goat'), wild: true, home: '山'}); await wait(500); }},
  {id: 'little-game', title: 'I spy with the little monkey', save: 'littleGame', why: 'Straight after it teaches 朋友 (we’re friends!), 我们玩吧！ and its game, out in the meadow (the gentler prologue, 8 November 2026): it says what it can see, only in Chinese, such as 我看见花！, and you run to it and press A. Four things you know, with 2 🐚 the first time; a ! till you’ve played.', run: async () => {
    play(); await wait(100); talk(npc('playful')); await wait(300); next(); await wait(300); click('[data-a=yes]'); await wait(500); }},
  {id: 'little-spy-listen', title: 'I spy: what to do', save: 'littleGame', why: 'Its line closed, a message says what to do: find it, and press A at it. Something else with a word, and it says again what it sees.', run: async () => {
    play(); await wait(100); talk(npc('playful')); await wait(300); next(); await wait(300); click('[data-a=yes]'); await wait(300); next(); await wait(500); }},
  {id: 'little-spy-again', title: 'I spy again?', save: 'littleAgain', why: 'Once you’ve played its game, talking to the little monkey asks first: Play, or Not now (9 November 2026, after playing it: talking to it started a game every time).', run: async () => {
    play(); await wait(100); talk(npc('playful')); await wait(300); next(); await wait(500); }},
  {id: 'little-spy-stop', title: 'I spy: keep playing?', save: 'littleAgain', why: 'Talk to it in the middle of a game, and it asks whether to keep playing: Stop ends the game, so A at things in the meadow is as ever (9 November 2026).', run: async () => {
    play(); await wait(100); talk(npc('playful')); await wait(300); next(); await wait(300); click('[data-a=yes]'); await wait(300); next(); await wait(300);
    talk(npc('playful')); await wait(300); next(); await wait(500); }},
  {id: 'hungry-game', title: 'The hungry monkey wants to play', save: 'hungryGame', why: 'Once he’s eaten, 我们玩吧！ and his word game, with a 桃子 for your bag the first time you win (26 October 2026).', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(300); next(); await wait(500); }},
  {id: 'thirsty-game', title: 'The thirsty monkey’s word game', save: 'thirstyGame', why: 'Once you’ve brought him water, he wants to play a word game too, with 2 🐚 the first time you win (30 October 2026).', run: async () => {
    play(); await wait(100); runSteps([THIRSTY_GAME], 'thirsty'); await wait(500); }},
  {id: 'meadow-check', title: 'Show me the meadow’s words', save: 'meadowCheck', why: 'With all five words for the meadow learned, the old monkey checks them, as he did your first words: the rocks wait for it (30 October 2026).', run: async () => {
    play(); await wait(100); STEPS.match({match: 'Show the old monkey the meadow’s words', words: ['山', '河', '树', '鱼', '鸟'], stop: 'Not now'}); await wait(500); }},
  {id: 'word-game', title: 'The little monkey’s word game', save: 'middle', why: 'A monkey’s name plate: Chinese, pinyin and English.', run: async () => {
    play(); await wait(100); encounter({id: 'playful', hz: '猴子', img: portrait('playful'), wild: false, name: NAMES.playful}); await wait(500); }},
  {id: 'new-friend', title: 'A new friend', save: 'middle', run: async () => {
    play(); await wait(100); pictureQ = () => Promise.resolve(true); encounter({id: 'fox', hz: '狐狸', img: portrait('fox'), wild: true}); await wait(600); }},
  {id: 'animal-away', title: 'Not this time', save: 'middle', why: 'Fewer than 2 right: the animal goes back to the grass.', run: async () => {
    play(); await wait(100); let n = 0; pictureQ = () => Promise.resolve(n++ === 0); encounter({id: 'fox', hz: '狐狸', img: portrait('fox'), wild: true}); await wait(600); }},
  {id: 'troop-gathers', title: 'Chapter 1: the troop gathers', save: 'chapter1', why: 'At the waterfall, with a ! over the old monkey.', run: async () => { play(); await wait(500); }},
  {id: 'dare', title: 'The dare', save: 'chapter1', why: 'The big monkey speaks while you talk to the old monkey.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(200); next(); await wait(400); }},
  {id: 'jump', title: 'Ready to jump', save: 'dared', why: 'Facing the waterfall, A says Jump. The cave is just visible behind the falling water.', run: async () => { play(); await wait(500); }},
  {id: 'jump-water', title: 'Through the waterfall', save: 'dared', why: 'A rush of falling water instead of a black fade (held still here).', run: async () => { play(); await wait(200); setInterval(() => { waterT = performance.now() - 560; }, 30); await wait(300); }},
  {id: 'jump-landed', title: 'Landed in the cave', save: 'inCave', why: 'Dripping: drops fall from your fur and a little puddle fades (held still here).', run: async () => { play(); await wait(200); setInterval(() => { dripUntil = performance.now() + 900; }, 30); await wait(300); }},
  {id: 'cave', title: 'The Water Curtain Cave', save: 'inCave', why: 'Nothing sparkles yet: the beds, the table and the bowls wait till you show the old monkey round (the gentler prologue, 8 November 2026). The bridge’s word waits for chapter 1.', run: async () => { play(); await wait(500); }},
  {id: 'cave-waits', title: 'Everything’s made of stone!', save: 'caveWaits', why: 'A at the beds, the table or the bowls before the troop comes in: what to do, and no new word yet (four in a row in the cave were too many).', run: async () => { play(); await wait(100); interact(1, 1); await wait(600); }},
  {id: 'cave-things', title: 'The troop’s things', save: 'caveTop', why: 'Beds of straw against the wall, the table, the bowls.', run: async () => { S.tips.select = S.tips.start = 1; play(); await wait(500); }},
  {id: 'rocks-quake', title: 'The ground quakes', save: 'meadowTasks', why: 'Once the prologue’s jobs in the meadow are done, everything stops, the music hushes and the ground shakes hard, everyone turning to look with a !; the view glides over to the rocks, and they tumble off into the river one after the other, with a splash (here, the first one in). Then the troop runs up to the way up (16 November 2026: the rocks just vanished).', run: async () => {
    play(); await wait(100); closeMessage(); S.pos = {place: 'meadow', x: 14, y: 5, dir: 'left'}; placePlayer();
    const e = AREA.events.find(x => x.if.gate === false && x.do.some(s => s.rumble)); runSteps(e.do); await wait(2000); }},
  {id: 'set-off', title: 'Where does the water come from?', save: 'rocksGone', why: 'The troop gathers where the rocks were; the little monkey wonders where the water comes from, the big monkey won’t go, the old monkey asks who will, and you will, on your own (16 November 2026: a long message in English told it).', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(600); }},
  {id: 'mountain-path', title: 'The mountain path', save: 'climbing', why: 'Bushes and ledges send you through the long grass, where wild animals live.', run: async () => { play(); await wait(500); }},
  {id: 'rabbit-advice', title: 'The rabbit’s warning', save: 'pathRabbit', why: 'Animal friends from the meadow, met on the way up: the rabbit, by the long grass, with a ! once you’ve met a snake. 路上有蛇！ (there are snakes on the path!), teaching 路 (the gentler prologue: the path taught it as you arrived). Before that, it says 草里有蛇！ (there are snakes in the grass!).', run: async () => {
    play(); await wait(200); S.pos = {place: 'path', x: 15, y: 15, dir: 'left'}; placePlayer(); await wait(200); talk(npc('rabbit')); await wait(500); }},
  {id: 'river-fork', title: 'The fork in the river valley', save: 'valley', why: 'Over the bridge, away from the river, or along it? The sheep gives a hint.', run: async () => {
    play(); await wait(200); talk(npc('sheep')); await wait(500); }},
  {id: 'goat-rocks', title: 'The goat calls you over', save: 'valleyGoat', why: 'Coming up into the river valley from the mountain path: a goat grazes beside the path, a few steps up (moved from the meadow on 31 October 2026). Your first step up, it bleats and calls you over (3 November 2026: easy to walk past): you turn to it, and meet it.', run: async () => {
    play(); await wait(500); closeMessage(); await wait(100); pl.dir = 'up'; tryStep('up', performance.now()); await wait(1300); }},
  {id: 'goat-play', title: 'The goat wants to play', save: 'valleyGoatFriend', why: 'Once it’s your friend, it stays grazing where you met it (it hopped to the clearing over the bridge till 3 November 2026), and once you’ve been up to the waterfall it has a !: a word game.', run: async () => {
    play(); await wait(200); S.pos = {place: 'valley', x: 19, y: 9, dir: 'right'}; placePlayer(); await wait(200); talk(npc('goat')); await wait(300); pressA(); await wait(500); }},
  {id: 'deep-mountains', title: 'Deep in the mountains', save: 'deepIn', why: 'The wild boar blocks the narrow way to the waterfall.', run: async () => { play(); await wait(500); }},
  {id: 'long-grass', title: 'In the long grass', save: 'climbing', why: 'Standing in the long grass hides your feet; a ledge above, to hop down.', run: async () => {
    play(); await wait(200); S.pos = {place: 'path', x: 8, y: 11, dir: 'up'}; placePlayer(); await wait(400); }},
  {id: 'grass-walk', title: 'Walking through the grass', save: 'chapter1', why: 'The old little tufts, back (6 November 2026), and walking through them: the square you step into parts round you, its tufts bending away from your middle with a little shake, a few bits flying up; the squares either side lean away from you; the tufts you push aside catch the light, so your path shows; and once you’ve gone, each stays flattened a moment, then springs back. Here, walking up and down through the meadow’s tall grass.', run: async () => {
    play(); await wait(200); S.pos = {place: 'meadow', x: 4, y: 6, dir: 'down'}; placePlayer(); await wait(200);
    (async () => { for (let i = 0; ; i++){ const d = i % 6 < 3 ? 1 : -1; pl.dir = d > 0 ? 'down' : 'up'; pl.mv = {fx: pl.x, fy: pl.y, tx: pl.x, ty: pl.y + d, t0: performance.now(), dur: STEP, led: true}; await wait(STEP + 60); } })();
    await wait(900); }},
  {id: 'big-stops', title: 'The big monkey stops you', save: 'settingOff', why: 'Setting off, past the big monkey in the way up: a ! pops up, you turn to face him, and he says 这是棍子。', run: async () => {
    play(); await wait(100); S.pos = {place: 'meadow', x: 15, y: 1, dir: 'up'}; placePlayer(); runEvents(); await wait(400); }},
  {id: 'stick-lesson', title: 'The big monkey gives you a stick', save: 'settingOff', why: 'Its own new-word card (the old monkey’s goodbye, 再见, came before, in another conversation), then 来！ and a practice fight with him.', run: async () => {
    play(); await wait(100); S.pos = {place: 'meadow', x: 15, y: 1, dir: 'up'}; placePlayer(); runEvents(); await wait(1500); next(); await wait(600); }},
  {id: 'big-spar', title: 'A practice fight', save: 'settingOff', why: 'Instead of two notes on how to fight (the gentler prologue, 8 November 2026): the big monkey spars with you, a fight you can’t lose (he never hurts you), so your first snake is your first real fight and you already know how.', run: async () => {
    play(); await wait(100); S.w['棍子'] = {lv: 1, due: 0, ok: 0}; battle('bigSpar', {boss: true}); await wait(700); }},
  {id: 'stick-held', title: 'Holding the stick', save: 'fighting', why: 'From then on your monkey holds the stick (棍子) on the map, and in its picture: small, so a longer staff can replace it later.', run: async () => {
    play(); await wait(200); S.pos = {place: 'path', x: 16, y: 16, dir: 'down'}; placePlayer(); await wait(400); }},
  {id: 'spider-meet', title: 'A spider jumps out', save: 'fighting', why: 'In the long grass on the way up, in the bee’s place (the bee moves to chapter 1): its first meeting teaches 蜘蛛.', run: async () => { play(); await wait(100); battle('spider'); await wait(600); }},
  {id: 'battle-snake', title: 'A battle: your turn', save: 'fighting', why: 'Hit, eat (a peach brings back 10 health) or run. A health bar on both sides: the snake’s full, yours 40 of 50, its number beside You.', run: async () => {
    play(); await wait(100); battle('snake'); await wait(1200); }},
  {id: 'battle-big', title: 'A big snake', save: 'fighting', why: 'Once you know 大 and 小, a wild creature can be big (one and a half times its health and hits, twice the shells; twice as likely at night): bigger on its mound, a longer health bar, and its name says it, 大蛇, aloud too.', run: async () => {
    play(); await wait(100); S.w['大'] = S.w['小'] = {lv: 1, due: 0, ok: 0}; battle('snake', {size: 'big'}); await wait(1200); }},
  {id: 'battle-little', title: 'A little spider', save: 'fighting', why: 'Or a little one: half its health and hits, the usual shells. Smaller on its mound, a shorter health bar, and its name says it, 小蜘蛛.', run: async () => {
    play(); await wait(100); S.w['大'] = S.w['小'] = {lv: 1, due: 0, ok: 0}; S.w['蜘蛛'] = {lv: 1, due: 0, ok: 0}; battle('spider', {size: 'small'}); await wait(1200); }},
  {id: 'snake-strikes', title: 'A battle: dodging', save: 'fighting', why: 'The snake strikes: hear where from, and pick it to jump aside.', run: async () => {
    play(); await wait(100); const q = pictureQ; pictureQ = o => { window.__q = o; return q(o); };
    battle('snake'); await wait(1200); click('.act[data-act=hit]'); await wait(300);
    click('.opt[data-i="' + __q.answerIdx + '"]'); await wait(200); click('[data-a=next]'); await wait(600); }},
  {id: 'battle-apple', title: 'A battle: an apple helps', save: 'fighting', why: 'Under any question, an apple takes away a wrong answer, without using your turn.', run: async () => {
    play(); await wait(100); battle('snake'); await wait(1200); click('.act[data-act=hit]'); await wait(500); }},
  {id: 'snake-struck-from', title: 'A battle: where it struck from', save: 'fighting', why: 'It hid, then struck from where you heard: that picture is beside you, and you jumped aside.', run: async () => {
    play(); await wait(100); const q = pictureQ; pictureQ = o => { window.__q = o; return q(o); };
    battle('snake'); await wait(1200); click('.act[data-act=hit]'); await wait(300); click('.opt[data-i="' + __q.answerIdx + '"]'); await wait(200); click('[data-a=next]'); await wait(900);
    click('.opt[data-i="' + __q.answerIdx + '"]'); await wait(1500); }},
  {id: 'battle-boar', title: 'The wild boar', save: 'fighting', why: 'A smaller boss fight: no running away, its health right across the top, dark and gold, and (if it beats you) try again on the spot.', run: async () => {
    play(); await wait(100); S.w['野猪'] = {lv: 1, due: 0, ok: 0}; battle('boar'); await wait(1200); }},
  {id: 'battle-glows', title: 'Three right in a row: your stick glows', save: 'fighting', why: 'In every battle, a dot under your health for each right answer in a row (hitting or jumping aside); all three lit, your stick glows, and your next hit counts ×3. A wrong answer puts them out.', run: async () => {
    play(); await wait(100); const q = pictureQ; pictureQ = o => { window.__q = o; return q(o); }; const right = async () => { click('.opt[data-i="' + __q.answerIdx + '"]'); await wait(250); click('[data-a=next]'); await wait(1500); };
    S.w['野猪'] = {lv: 1, due: 0, ok: 0}; battle('boar'); await wait(1200);
    click('.act[data-act=hit]'); await wait(400); await right(); await right(); click('.act[data-act=hit]'); await wait(400); await right(); await right(); }},
  {id: 'battle-power', title: 'A power hit', save: 'fighting', why: 'With your stick glowing, a right answer is a power hit: three times as hard, a bigger burst, and the card shakes. Then the dots start again.', run: async () => {
    play(); await wait(100); const q = pictureQ; pictureQ = o => { window.__q = o; return q(o); }; const right = async () => { click('.opt[data-i="' + __q.answerIdx + '"]'); await wait(250); click('[data-a=next]'); await wait(1500); };
    S.w['野猪'] = {lv: 1, due: 0, ok: 0}; battle('boar'); await wait(1200);
    click('.act[data-act=hit]'); await wait(400); await right(); await right(); click('.act[data-act=hit]'); await wait(400); await right(); await right();
    click('.act[data-act=hit]'); await wait(400); click('.opt[data-i="' + __q.answerIdx + '"]'); await wait(600); }},
  {id: 'hurt-map', title: 'Hurt: your health on the map', save: 'hurt', why: 'Your health shows at the top left only when it matters: a small heart and a short bar, no number. Here it’s low (15 of 50, a third or less), so it stays, its heart beating. Hurt but not low, it shows for a few seconds after it changes, then fades.', run: async () => { play(); await wait(300); S.health = 15; updateHUD(); await wait(200); }},
  {id: 'hurt', title: 'Hurt: your health, and resting', save: 'hurt', why: 'Your health shows while you’re hurt (a bar, with its number); the old monkey lets you rest.', run: async () => {
    play(); await wait(300); talk(npc('elder')); await wait(600); }},
  {id: 'path-top', title: 'The top of the path', save: 'atTheTop', why: 'Facing the waterfall: where the river comes from.', run: async () => { play(); await wait(500); }},
  {id: 'waterfall-found', title: 'Found it!', save: 'atTheTop', why: 'The waterfall teaches 瀑布, then: go back and tell the troop.', run: async () => { play(); await wait(100); pressA(); await wait(600); }},
  {id: 'goat-stops', title: 'A goat stops you', save: 'foundFall', why: 'Walking down from the waterfall, past the goat beside the narrow way: a ! pops up, you turn to face it, and it says hello.', run: async () => {
    play(); await wait(100); S.pos = {place: 'falls', x: 7, y: 4, dir: 'down'}; placePlayer(); runEvents(); await wait(400); }},
  {id: 'goat-tip', title: 'Hop down the ledges', save: 'foundFall', why: 'The goat’s tip for the way down (once; talk to it again for a reminder).', run: async () => {
    play(); await wait(100); S.pos = {place: 'falls', x: 7, y: 4, dir: 'down'}; placePlayer(); runEvents(); await wait(1300); next(); await wait(200); next(); await wait(300); next(); await wait(500); }},
  {id: 'troop-follows', title: 'The troop follows you', save: 'leading', why: 'Like Pikachu in Pokémon Yellow: the little monkey, the big monkey and the old monkey, in line, each stepping into the square the one ahead has left.', run: async () => {
    play(); await wait(200);
    for (const d of ['up', 'up', 'up', 'up', 'left', 'left']){ pl.dir = d; tryStep(d, performance.now()); await wait(450); }
    await wait(300); }},
  {id: 'troop-arrives', title: 'The troop is up at the waterfall', save: 'leading', why: 'Out of the narrow way: they leap past you to their places by the waterfall.', run: async () => {
    play(); await wait(200); S.pos = {place: 'falls', x: 7, y: 3, dir: 'up'}; placePlayer(); pl.dir = 'up'; tryStep('up', performance.now()); await wait(1500); }},
  {id: 'tablet', title: 'The stone tablet', save: 'inCave', run: async () => { play(); await wait(100); ACTIONS.sign(LEGEND.L); await wait(400); }},
  {id: 'tell', title: 'Telling the troop', save: 'explored', why: 'Back out by the waterfall: 里面有什么？, and your answer, a gap to fill: 瀑布后面有洞 (there’s a cave behind the waterfall), which you then say.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(200); next(); await wait(400); }},
  {id: 'led-in', title: 'The troop follows you in', save: 'tour', why: 'In the cave, with a ! over the old monkey: show him round.', run: async () => { play(); await wait(500); }},
  {id: 'cave-tour', title: 'Showing the old monkey round', save: 'tour', why: 'At each thing he asks 这是什么？ (what’s this?), then its card, and a question on it before the next: the beds, the table, the bowls (the gentler prologue: the cave keeps them, truer to the story, one at a time).', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(600); }},
  {id: 'cave-tour-question', title: 'What is it?', save: 'tour', why: 'After the bed’s card, a question on it, before he asks about the table.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(300); await gotIt(); await wait(800); }},
  {id: 'home', title: 'Our home', save: 'ledIn', why: 'Once you’ve shown him round, the old monkey teaches 家.', run: async () => { play(); await wait(100); talk(npc('elder')); await wait(400); }},
  {id: 'sounds-drink', title: 'Same sound, different tone', save: 'middle', why: 'Catching 喝 hē after 河 hé: after How it’s made, Sounds like ▸ shows the two side by side, each with how its tone moves; Hear both says one, then the other.', run: async () => {
    play(); await wait(100); S.w['喝'] = {lv: 0, due: 0, ok: 0}; showNotice('喝', {quiet: true}); await wait(200); click('[data-a=made]'); await wait(200); click('#sheet .primary'); await wait(400); }},
  {id: 'sounds-deer', title: 'Sounds the same', save: 'middle', why: 'Catching 鹿 lù after 路 lù: straight to Sounds like ▸, and they sound exactly the same.', run: async () => {
    play(); await wait(100); S.w['路'] = {lv: 1, due: 0, ok: 0}; showNotice('鹿', {quiet: true}); await wait(200); click('#sheet .primary'); await wait(400); }},
  {id: 'made-king', title: 'You are our king', save: 'toBeKing', why: 'The big monkey teaches 王.', run: async () => { play(); await wait(100); talk(npc('big')); await wait(400); }},
  // becoming king, the scene that ends the prologue: each screen is held where it waits for Next (introClock: just after
  // its caption's time, in scenes.becomingKing; advancedTo: which caption)
  {id: 'becoming-king-home', title: 'The troop is home', save: 'home', why: 'The scene that ends the prologue, told like the opening: the troop gathers round you by the high stone seat in the cave.', run: async () => {
    play(); await wait(100); storyScene('becomingKing'); introClock = .05; advancedTo = 0; await wait(400); }},
  {id: 'becoming-king-bow', title: 'You are our king!', save: 'home', why: 'The troop bows, one after another, and calls you their king (王 in bold green). As in the book, no crown.', run: async () => {
    play(); await wait(100); storyScene('becomingKing'); introClock = 5.55; advancedTo = 2; await wait(400); }},
  {id: 'becoming-king-seat', title: 'Handsome Monkey King!', save: 'home', why: 'You climb up onto the high stone seat (in the book, 高登王位), with sparkles, and take the name 美猴王.', run: async () => {
    play(); await wait(100); storyScene('becomingKing'); introClock = 8.05; advancedTo = 3; await wait(400); }},
  {id: 'becoming-king-dusk', title: 'Happy ever after', save: 'home', why: 'Outside, the sun sets on Flower Fruit Mountain, with the troop at home on top; then night, and fireflies.', run: async () => {
    play(); await wait(100); storyScene('becomingKing'); introClock = 11.05; advancedTo = 4; await wait(400); }},
  {id: 'chapter1-start', title: 'Chapter 1 begins', save: 'chapterOne', why: 'The old monkey: 我们有家了！ (We have a home now!), then he follows you to the troop’s new home ground.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(600); }},
  {id: 'way-to-home', title: 'The way to the home ground', save: 'toHomeGround', why: 'Beside the waterfall, the bushes are cleared: a path to the home ground, with the old monkey following you.', run: async () => {
    play(); await wait(500); }},
  {id: 'home-ground', title: 'The home ground (家园)', save: 'homeGround', why: 'Chapter 1’s settlement when you first come: wide, open ground, before anyone has marked anything out; the ways out shut by bushes.', run: async () => {
    play(); await wait(500); }},
  {id: 'big-asks', title: 'Wood and small stones', save: 'bigAsks', why: 'The big monkey, building the school: 我们要木头和小石头！ (木头 wood is just for listening until you find some).', run: async () => {
    play(); await wait(100); talk(npc('big')); await wait(600); }},
  {id: 'mark-out', title: 'Marking out the school’s plot', save: 'bigAsks', why: 'Then, as you watch, he marks out the school’s plot beside him: a stake hammered in at each corner (tock), the string pulled tight round them, then the ground cleared, with its sign and the path up to it.', run: async () => {
    play(); await wait(100); const was = mapLooks(); Object.assign(here(), {build: 1}); marking = {...markingOf(was), hold: 1400}; await wait(300); }},
  {id: 'plot-sign', title: 'The school’s sign', save: 'pineFirst', why: 'Put up when its plot is marked out: what the troop will build there.', run: async () => {
    play(); await wait(100); S.pos = {place: 'homeGround', x: 6, y: 4, dir: 'up'}; placePlayer(); await wait(200); pressA(); await wait(400); }},
  {id: 'pine-wood', title: 'The pine wood (松林)', save: 'pineWood', why: 'Up from the home ground, in at the bottom: the way leads up to the squirrel’s clearing, where the ways part. Three dry, dead pines that sparkle (knock them down with your stick) and three small stones are hidden around the wood, with long grass on every way to them.', run: async () => {
    play(); await wait(500); }},
  {id: 'hillside', title: 'The hillside (山坡): the foot', save: 'hillside', why: 'Up from the home ground, on the way to the pine wood, a walk of about 90 steps winding up in three parts. At the foot, a slope of flowers, a brook you cross on stepping stones, and a hedge whose gap long grass has grown over: you can’t go round it (snakes and spiders, and now and then a wolf), practising words you know.', run: async () => {
    play(); await wait(500); }},
  {id: 'trainee', title: 'A little monkey in training', save: 'byTrainee', why: 'By the stepping stones: practising with a stick like yours, facing its own way and swinging it now and then (here, mid-swing), with a swish as you come near. A ! until it has stopped you.', run: async () => {
    play(); await wait(100); swingStart = (n, now) => now - SWING_MS * .4; await wait(400); }},
  {id: 'trainee-stops', title: 'It stops you for a word game', save: 'byTrainee', why: 'The first time you pass, like a trainer in Pokémon: a ! pops up, you turn to face it, and it says 你好！ Then, after your reply, that it wants to be like you, its king, and 我们玩吧！ (Let’s play!).', run: async () => {
    play(); await wait(100); S.pos = {place: 'hillside', x: 19, y: 37, dir: 'up'}; placePlayer(); arrive(19, 37).then(runEvents); await wait(1600); }},
  {id: 'gift-kept', title: 'Your bag is full', save: 'bagFull', why: 'Win its word game with 3 peaches in your bag: it offers you its 桃子, keeps it for you, and your thanks waits (Done), till you come back with room, when it has a ! for you.', run: async () => {
    play(); await wait(100); talkingTo = 'trainee2'; STEPS.bag(AREA.talk.trainee2[1].do[1].wordGame.win.find(s => s.bag), 'trainee2', false, true); await wait(500); }},
  {id: 'trainee-game', title: 'Its word game', save: 'byTrainee', why: 'Its name plate: 猴子 hóuzi, Monkey, as the troop are called. Win, and it gives you 3 🐚 (the one on the middle terrace, a 桃子 for your bag), the first time.', run: async () => {
    play(); await wait(100); encounter({id: 'trainee1', hz: '猴子', img: portrait('trainee1'), wild: false, name: NAMES.trainee1}); await wait(500); }},
  {id: 'trainee-practice', title: 'Just for practice', save: 'traineeDone', why: 'Once you’ve won its present: no ! over it, and its games are just for practice, earning nothing, not even a 🐚 for each right answer.', run: async () => {
    play(); await wait(100); talk(npc('trainee1')); await wait(300); next(); await wait(500); }},
  {id: 'hidden-glint', title: 'Something hidden', save: 'byHidden', why: 'Three piles of shells and two apples are hidden on the hillside, at trees, a boulder and a pine. A tiny glint gives each away now and then, easy to miss (here, at the tree below you, held still).', run: async () => {
    play(); await wait(100); glintsNow = () => [[22, 39, 1]]; await wait(400); }},
  {id: 'hidden-found', title: 'Found it!', save: 'byHidden', why: 'A at it: 2 🐚 (or an apple for your bag), once.', run: async () => {
    play(); await wait(100); interact(22, 39); clearTimeout(msgT); await wait(400); }},   // (the message held)
  {id: 'hillside-steps', title: 'The way up the hillside', save: 'hillsideFoot', why: 'At the foot of the cliff, the stone steps, with the way to them clear: the little monkeys’ tower is at the home ground now.', run: async () => {
    S.tasksSeen = Object.fromEntries(getTasks().map(t => [t.id, 1])); play(); await wait(500); }},
  {id: 'tower', title: 'Building a tower of stones', save: 'byTower', why: 'At the home ground, just past the way up to the hillside (by the hillside’s stone steps till 24 October 2026, where they crowded the way up), two little monkeys pile stones into a tower, taking turns, as high as it will go (here, a stone on its way up), with a little clack as each goes on (in the book, chapter 1: 砌宝塔, they build pagodas).', run: async () => {
    S.tasksSeen = Object.fromEntries(getTasks().map(t => [t.id, 1])); play(); await wait(100); towerAt = () => ({h: 5, phase: 'build', k: .3, stones: 3, carried: 3, by: 1, lift: .55}); await wait(400); }},
  {id: 'tower-falls', title: 'Crash!', save: 'byTower', why: 'Then it sways, and falls, the stones tumbling down round it with a clatter (here, falling); the monkeys jump back, then jump about laughing, gather the stones up and start again.', run: async () => {
    S.tasksSeen = Object.fromEntries(getTasks().map(t => [t.id, 1])); play(); await wait(100); towerAt = () => ({h: 6, phase: 'fall', k: .45, stones: 6, carried: null}); await wait(400); }},
  {id: 'tower-hello', title: 'One, two, three!', save: 'byTower', why: 'Talk to them: 你好！ and your reply, then a message, and while you only know 一, 二 and 三, they count the stones as they put them on: 一，二，三！, and you can come back once you know more numbers.', run: async () => {
    play(); await wait(100); here().tower = 1; talk(NPCS.find(n => n.id === 'towerR')); await wait(900); }},
  {id: 'tower-count', title: 'How many stones?', save: 'towerCounts', why: 'Once you know more numbers (from 四, at school): 我们玩吧！, then three counting questions, as in a number lesson, about the stones in their tower: 这里有几个石头？ (How many stones are there?). Each right answer earns a 🐚 if that number needs practice.', run: async () => {
    play(); await wait(100); countQ({who: 'towerL', thing: AREA.countGames.tower.thing, n: 5}); await wait(500); }},
  {id: 'tower-count-new', title: 'Which tower has 六?', save: 'towerCounts', why: 'While a number is new, you hear it and choose the tower with that many stones: six, five and four, four to a row at most, still fitting a small phone.', run: async () => {
    play(); await wait(100); rec('六').lv = 1; countQ({who: 'towerL', thing: AREA.countGames.tower.thing, n: 6}); await wait(500); }},
  {id: 'brook', title: 'By the brook', save: 'byBrook', why: 'Dragonflies dart about over the brook, hovering, then darting off; on the bank, a little monkey leaps at one, turning to follow it, but it darts away just out of reach; and at the brook’s end, two little monkeys in the water splash each other, taking turns, the other ducking (in the book, chapter 1: 赶蜻蜓, they chase dragonflies, and 绿水涧边随洗濯, they wash by the green stream).', run: async () => {
    S.tasksSeen = Object.fromEntries(getTasks().map(t => [t.id, 1])); play(); await wait(100); splashAt = () => ({n: 1, by: 0, k: .45}); await wait(300); }},
  {id: 'brook-chase', title: 'Too quick!', save: 'byBrook', why: 'The little monkey mid-leap, the dragonfly just out of reach. Talk to it: 你好！, your reply, and a message: the dragonfly is far too quick for it!', run: async () => {
    S.tasksSeen = Object.fromEntries(getTasks().map(t => [t.id, 1])); play(); await wait(100); chaseLeap = () => 1; chasedAt = n => ({x: n.x*T + 15, y: n.y*T - 9, left: false}); await wait(300); }},
  {id: 'brook-splash', title: 'We’re playing in the water!', save: 'bySplashers', why: 'Say hello to the little monkeys splashing in the brook: 你好！, your reply, then 我们在玩水！ (We’re playing in the water!).', run: async () => {
    play(); await wait(100); talk(NPCS.find(n => n.id === 'splash1')); await wait(200); document.querySelector('[data-a=next]')?.click(); await wait(900); }},
  {id: 'groom', title: 'Grooming', save: 'byGroomers', why: 'At the home ground, east of the way down to the bridge, under the tree below the pool, away from the garden (under the hillside’s first pines till 24 October 2026, then by the garden till 30 October 2026), two little monkeys groom each other, taking turns: both sit side-on, facing the same way, one behind the other; the one behind has its hands in the fur of its friend’s back, picking through it, its head dipping in, now and then a hand to its mouth (a flea!), while the one in front sits with its eyes shut (in the book, chapter 1: 捉虱子…理毛衣, they pick out fleas and tidy their fur).', run: async () => {
    S.tasksSeen = Object.fromEntries(getTasks().map(t => [t.id, 1])); play(); await wait(400); }},
  {id: 'groom-hello', title: 'We are friends!', save: 'byGroomers', why: 'Say hello: 你好！, your reply, then 我们是朋友！ (We are friends!) and a message: they take turns to groom each other, as monkeys do with their friends.', run: async () => {
    play(); await wait(100); talk(NPCS.find(n => n.id === 'groomA')); await wait(200); document.querySelector('[data-a=next]')?.click(); await wait(900); }},
  {id: 'hillside-lookout', title: 'The hillside: the steep middle', save: 'hillsideLookout', why: 'Three terraces, each a level higher than the last: cliffs between them, as high all along, with the ground above coming to their edge and their shadow below, stone steps zig-zagging up them, and grassy banks to hop down (the quicker way back). Long grass right across the lowest terrace, tall grass where your friends hide, and a lookout on the middle one: a flat rock at the top of the cliff, with a railing.', run: async () => {
    play(); await wait(500); }},
  {id: 'lookout-goat', title: 'Come and take a look!', save: 'hillsideGoat', why: 'Coming up the steps beside the lookout the first time, a goat on it stops you (a ! over it, then it talks): 你好！, then 来看看！ Wherever there’s something you might miss, a goat is there to tell you, as below the waterfall.', run: async () => {
    play(); await wait(100); S.pos = {place: 'hillside', x: 19, y: 21, dir: 'up'}; placePlayer(); arrive(19, 21).then(runEvents); await wait(2200); }},
  {id: 'lookout-lead', title: 'The goat walks you to the railing', save: 'hillsideGoat', why: 'Then it walks along the railing, and you after it, a step at a time, to look out: the view plays, and a message says what a lookout is (the first time only: a player told about it walked on without seeing it).', run: async () => {
    S.tasksSeen = Object.fromEntries(getTasks().map(t => [t.id, 1])); play(); await wait(100); S.pos = {place: 'hillside', x: 19, y: 21, dir: 'right'}; placePlayer();
    STEPS.leadTo({leadTo: [22, 21], you: [21, 21, 'down']}, 'lookoutGoat'); await wait(STEP * 1.5); }},
  {id: 'lookout-view', title: 'The view from the lookout', save: 'hillsideLookout', why: 'A at the lookout’s railing: what you can see, told like the opening (a far view is a picture, never part of the map): the hillside going down, the river winding out to the sea, islands far off, and you at the railing. 这里很好看！ (It’s lovely up here!)', run: async () => {
    play(); await wait(100); storyScene('lookout'); introClock = .8; advancedTo = 0; await wait(400); }},
  {id: 'lookout-sea', title: 'The sea is so big!', save: 'hillsideLookout', why: 'Then 海很大！: nothing new, just words you’ve heard (海, sea, in the opening).', run: async () => {
    play(); await wait(100); storyScene('lookout'); introClock = 3.6; advancedTo = 1; await wait(400); }},
  {id: 'hillside-top', title: 'The hillside: under the first pines', save: 'hillsideTop', why: 'Mushrooms, long grass grown over the way under the pines, and a stone archway with the pine wood’s name, 松林, on its board: the way into the wood.', run: async () => {
    play(); await wait(500); }},
  {id: 'mushroom-monkey', title: 'Looking for mushrooms', save: 'byMushrooms', why: 'At the top of the hillside, on the way up to the pine wood: a little monkey looking for mushrooms under the pines, facing them, crouching now and then to look closely, with a ! the first time.', run: async () => {
    play(); await wait(600); }},
  {id: 'mushroom-hello', title: '我在找蘑菇。', save: 'byMushrooms', why: 'Talking to it: 你好！ and your reply, then 我在找蘑菇。 (I’m looking for mushrooms.), teaching 蘑菇 if you haven’t looked at the mushrooms yet; then its word game, with 蘑菇 among the questions.', run: async () => {
    play(); await wait(100); talk(npc('mushroomer')); await wait(400);
    for (let i = 0; i < 8 && !/蘑菇/.test(document.querySelector('#talk').textContent); i++){ const p = !modal.hidden && [...sheet.querySelectorAll('.primary')].find(x => !x.hidden && !x.disabled); if (p) p.click(); else next(); await wait(500); } await wait(300); }},
  {id: 'pine-wood-first', title: 'Into the pine wood', save: 'pineFirst', why: 'The first time you go in: gloomy under the thick pines (but in the daytime: sunbeams, never night), with mist, and a wolf howling far off.', run: async () => {
    play(); await wait(100); arrive(12, 0).then(runEvents); await wait(1500); }},
  {id: 'pine-wood-meadow', title: 'Long grass, below the bridge', save: 'pineMeadow', why: 'A meadow of long grass right across the way to the only bridge over the stream: wolves, snakes and spiders jump out of it.', run: async () => {
    play(); await wait(500); }},
  {id: 'pine-wood-deer', title: 'The sunny glade', save: 'pineDeer', why: 'Behind the cracked rock: a sunny glade with white flowers, the last dead pine and stone, and a deer, chapter 1’s animal to find. It’s in the way: face it and press A to meet it.', run: async () => {
    play(); await wait(500); }},
  {id: 'deer-meet', title: 'A deer', save: 'pineDeer', why: 'Its first meeting teaches 鹿 (lù, deer), said straight away; then its questions, to make friends.', run: async () => {
    play(); await wait(100); pressA(); await wait(1600); }},
  {id: 'deer-question', title: 'The deer asks', save: 'pineDeer', why: 'Its questions, as the other animals ask them, on the grass of its clearing.', run: async () => {
    play(); await wait(100); S.w['鹿'] = {lv: 1, due: 0, ok: 0}; encounter({id: 'deer', hz: '鹿', img: portrait('deer'), wild: true, home: '草'}); await wait(500); }},
  {id: 'wolf-meet', title: 'A wolf jumps out', save: 'pineWood', why: 'Out of the long grass in the pine wood: its first meeting teaches 狼 (láng, wolf).', run: async () => {
    play(); await wait(100); battle('wolf'); await wait(600); }},
  {id: 'battle-wolf-read', title: 'A battle in the pine wood: read it', save: 'pineKnowsWell', why: 'Among the pines, with the pine wood’s own battle song. A word you know well to read, beside the question and above the answers.', run: async () => {
    play(); await wait(100); S.w['狼'] = {lv: 1, due: 0, ok: 0}; battle('wolf'); await wait(700); click('[data-act=hit]'); await wait(700); }},
  {id: 'battle-wolf', title: 'A battle with a wolf', save: 'pineWood', why: '30 health (three hits): tougher than a snake or a spider, not as tough as the wild boar, and you can run away.', run: async () => {
    play(); await wait(100); S.w['狼'] = {lv: 1, due: 0, ok: 0}; battle('wolf'); await wait(1200); }},
  {id: 'pine-wood-later', title: 'The cracked rock, broken', save: 'pineWoodLater', why: 'Part-way through: two dead pines are stumps now, a stone picked up, and the rock broken, opening the way into the sunny glade, with the last dead pine and stone.', run: async () => {
    play(); await wait(500); }},
  {id: 'first-wood', title: 'Down comes the dry pine', save: 'pineWood', why: 'Hit a dead pine with your stick: it comes down, and you find 木头 (wood), said aloud.', run: async () => {
    play(); await wait(100); S.pos = {place: 'pineWood', x: 2, y: 19, dir: 'up'}; placePlayer(); await wait(200); pressA(); await wait(1200); }},
  {id: 'school-frame', title: 'The school’s frame (an older game)', save: 'schoolFrame', why: 'A game saved with just the frame up, before version 191, keeps it until you talk to the big monkey: now the frame goes up in the scene of building the school.', run: async () => {
    play(); await wait(500); }},
  {id: 'build-school', title: 'Let’s build the school!', save: 'schoolFrame', why: 'The big monkey, as soon as you bring him the wood and stones: 我们来盖学校吧！', run: async () => {
    play(); await wait(100); S.pos = {place: 'homeGround', x: 15, y: 5, dir: 'up'}; placePlayer(); talk(npc('big')); await wait(600); }},
  {id: 'building-frame', title: 'The frame goes up', save: 'schoolFrame', why: 'The troop building the school starts on the bare plot: two monkeys carry in the wood, and the frame goes up, the footing first, then post by post, with hammering.', run: async () => {
    play(); await wait(100); storyScene('buildingSchool'); introClock = 1.9; advancedTo = 0; await wait(150); }},
  {id: 'building-walls', title: 'One, two, three!', save: 'schoolFrame', why: 'The troop building the school, told like the opening: the walls go up, plank by plank, with the troop hammering.', run: async () => {
    play(); await wait(100); storyScene('buildingSchool'); introClock = 4.6; advancedTo = 1; await wait(400); }},
  {id: 'building-roof', title: 'The roof goes on', save: 'schoolFrame', why: 'Then the grey tiled roof, row by row.', run: async () => {
    play(); await wait(100); storyScene('buildingSchool'); introClock = 7.6; advancedTo = 2; await wait(400); }},
  {id: 'building-done', title: 'This is our school!', save: 'schoolFrame', why: 'The sign and the lanterns go up, and the troop jumps for joy: 这是我们的学校！ teaches 学校.', run: async () => {
    play(); await wait(100); storyScene('buildingSchool'); introClock = 9.6; advancedTo = 3; await wait(400); }},
  {id: 'school-built', title: 'The school (学校)', save: 'schoolBuilt', why: 'The school stands on its plot, bare wood, with paper lanterns and a grey step: walk in through its door.', run: async () => {
    play(); await wait(500); }},
  {id: 'class-greets', title: 'Hello, teacher!', save: 'schoolBuilt', why: 'The first time you talk to the old monkey at school, the class greets him: 老师好！ teaches 老师.', run: async () => {
    play(); await wait(100); S.pos = {place: 'school', x: 7, y: 3, dir: 'up'}; placePlayer(); talk(npc('elder')); await wait(300); next(); await wait(300); next(); await wait(500); }},
  {id: 'classroom', title: 'The classroom', save: 'classroom', why: 'Inside the school: the blackboard, the teacher’s table, double desks, and the troop at them.', run: async () => {
    play(); await wait(500); }},
  {id: 'number-lesson', title: 'The timetable: the first lessons', save: 'numbersNew', why: 'Talk to the teacher: 上课！, then the timetable (课程表, 28 October 2026), on Maths, its first lesson ready (⭐), the rest locked. The first teaches three, 四 五 六, one after another (the school’s first lessons are the one exception to one new word at a time). A ⭐ on Art: its first lesson is ready too.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(500); }},
  {id: 'teacher-counts', title: 'One, two, three, four!', save: 'numbersNew', why: 'Start lesson 1: the teacher counts peaches onto his table, teaching 四 (bold).', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(300); click('[data-a=ok]'); await wait(500); }},
  {id: 'lesson-bar', title: 'Maths · Lesson 1', save: 'numbersNew', why: 'Every card in a lesson says which: 数学 shùxué Maths · Lesson 1, over 四’s card, and over its questions.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(300); click('[data-a=ok]'); await wait(400); next(); await wait(600); }},
  {id: 'teacher-five', title: 'One, two, three, four, five!', save: 'numbersNew', why: 'In the first lesson, after three questions on 四, he counts on to 五 (bold), then its card and three questions, then the same for 六, then two mixed.', run: async () => {
    play(); await wait(100); rec('四').lv = 1; showDialog(speaker('elder'), L[AREA.lessons[0].teach['五']], {teach: '五'}); await wait(500); }},
  {id: 'count-bar', title: 'Which has 四? (in a lesson)', save: 'numbersNew', why: 'A counting question in Maths lesson 1, its name over it, still fitting a small phone.', run: async () => {
    play(); await wait(100); lessonBar = `${subjectName(AREA.lessons[0])} · Lesson 1`; countQ({who: 'elder', thing: AREA.lessons[0].things[0], n: 4}); lessonBar = null; await wait(500); }},
  {id: 'count-new', title: 'Which has 四?', save: 'numbersNew', why: 'A counting question while 四 is new: you hear it, and choose the one with that many peaches, each with its characters. Never a picture of a number, such as a die: you could count its dots.', run: async () => {
    play(); await wait(100); countQ({who: 'elder', thing: AREA.lessons[0].things[0], n: 4}); await wait(500); }},
  {id: 'count-six', title: 'Which has 六?', save: 'numbersLater', why: 'While 六 is new: six apples beside five and four, the tables all the same size, so the things are too.', run: async () => {
    play(); await wait(100); rec('六').lv = 1; countQ({who: 'elder', thing: AREA.lessons[0].things[1], n: 6}); await wait(500); }},
  {id: 'count-apples', title: 'How many apples?', save: 'numbersLater', why: 'Later: the numbers you know, in characters with pinyin, the nearest to the right one, so you have to count.', run: async () => {
    play(); await wait(100); countQ({who: 'elder', thing: AREA.lessons[0].things[1], n: 6}); await wait(500); }},
  {id: 'count-monkeys', title: 'How many monkeys?', save: 'numbersLater', why: 'Things that are alive are counted on the grass, with 只: 这里有几只猴子？', run: async () => {
    play(); await wait(100); countQ({who: 'elder', thing: AREA.lessons[0].things[3], n: 5}); await wait(500); }},
  // 两, two of something, the second maths lesson (9 November 2026): the teacher counts two peaches with 二 and says how
  // many with 两, then its card, then 二 or 两?, the two side by side (sideCard, js/cards.js), then its questions
  {id: 'two-lesson', title: 'One, two. Two peaches!', save: 'numbersLater', why: 'Maths lesson 2, 两 (liǎng), two of something: the teacher counts two peaches onto his table with 二, counting, then says how many there are with 两 (bold).', run: async () => {
    play(); await wait(100); showDialog(speaker('elder'), L[AREA.lessons[0].teach['两']], {teach: '两'}); await wait(500); }},
  {id: 'two-card', title: '两: two of something', save: 'numbersLater', why: '两’s card, its picture two peaches, with what it’s for; it goes on to 二 or 两? ▸, not Got it.', run: async () => {
    play(); await wait(100); showNotice('两', {quiet: true, note: fill(AREA.lessons[0].notes['两'])}); await wait(500); }},
  {id: 'two-side', title: '二 or 两?', save: 'numbersLater', why: 'The two side by side, after 两’s card the first time and from either word’s page in the Word Scroll: 二 for counting (一，二，三！), 两 for two of something (两个桃子, 两只猴子), each example to tap and hear, a line to remember, and Hear both.', run: async () => {
    play(); await wait(100); showNotice('两', {quiet: true, note: fill(AREA.lessons[0].notes['两'])}); await wait(200); click('#sheet .primary'); await wait(500); }},
  {id: 'count-liang', title: 'Which has 两?', save: 'numbersLater', why: 'Two things to count at last, once you know 两: two peaches beside one and three, while 两 is new. 二 is never an answer.', run: async () => {
    play(); await wait(100); rec('两').lv = 1; countQ({who: 'elder', thing: AREA.lessons[0].things[0], n: 2}); await wait(500); }},
  {id: 'count-ten', title: 'Which has 十?', save: 'numbersTen', why: 'Ten, the most there are, while 十 is new: ten, nine and eight birds, two rows of five each, answered (the right one, and each answer’s pinyin), still fitting a small phone.', run: async () => {
    play(); await wait(100); countQ({who: 'elder', thing: AREA.lessons[0].things[5], n: 10}); await wait(400); [...document.querySelectorAll('.opt')].find(b => b.textContent.includes('十')).click(); await wait(500); }},
  {id: 'colour-lesson', title: 'The timetable: Art', save: 'coloursNew', why: 'With every Maths lesson done (✓ on its tab), the timetable opens on Art, its first lesson ready: three new colours, 红色 黄色 白色, one after another.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(500); }},
  {id: 'teacher-paint', title: 'This is red.', save: 'coloursNew', why: 'The teacher opens a pot of paint, teaching 红色 (bold): red, yellow and white come first.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(300); click('[data-a=ok]'); await wait(500); }},
  {id: 'paint-first', title: 'The first colour', save: 'coloursNew', why: 'While 红色 is the only colour you know, the other answers are things you know: Which is it?', run: async () => {
    play(); await wait(100); rec('红色').lv = 1; colourQ({who: 'elder', w: '红色'}); await wait(600); }},
  {id: 'paint-yellow', title: 'The second colour', save: 'coloursNew', why: 'In the first lesson, after three questions on 红色, the teacher opens a pot of 黄色: with one other colour known, the answers are 黄色, 红色 and a thing you know.', run: async () => {
    play(); await wait(100); rec('红色').lv = 1; rec('黄色').lv = 1; colourQ({who: 'elder', w: '黄色'}); await wait(600); }},
  {id: 'painting-lanterns', title: 'Painting the lanterns', save: 'coloursNew', why: 'The first colour lesson ends with the class painting the paper lanterns 红色 (red).', run: async () => {
    play(); await wait(100); rec('红色').lv = 1; storyScene('paintLanterns'); await wait(2300); }},
  {id: 'painted-lanterns', title: 'The lanterns are red!', save: 'coloursRed', why: 'Then (Next) the troop jumps for joy, and the newly painted lanterns sparkle. The other colours paint nothing: the rest of the school stays as it was built.', run: async () => {
    play(); await wait(100); storyScene('paintLanterns'); await wait(4600); click('#nextBtn'); await wait(900); }},
  {id: 'paint-new', title: 'Which paint?', save: 'coloursThree', why: 'A colour question while 黑色 is new: hear it, and choose from paints with their characters (colours you know).', run: async () => {
    play(); await wait(100); rec('黑色').lv = 1; colourQ({who: 'elder', w: '黑色'}); await wait(600); }},
  {id: 'paint-read', title: 'Which paint? (reading)', save: 'coloursLater', why: 'Once 黑色 is recognised: read it, and choose from the paints alone.', run: async () => {
    play(); await wait(100); colourQ({who: 'elder', w: '黑色'}); await wait(500); }},
  {id: 'school-colours', title: 'The school, its lanterns red', save: 'schoolHalf', why: 'Red paints its lanterns; the rest of it stays as it was built, wood and grey tiles, however many colours you know.', run: async () => { play(); await wait(500); }},
  {id: 'lanterns-look', title: 'The lanterns are red', save: 'byLanterns', why: 'A at a lantern, at the school’s front corners: the 红色 (red) card again, with what they are.', run: async () => {
    play(); await wait(100); interact(8, 4); await wait(500); }},
  {id: 'school-painted', title: 'Every colour learned', save: 'schoolPainted', why: 'All nine colours, and the school still as it was built, with its red lanterns.', run: async () => { play(); await wait(500); }},
  {id: 'flowers-ask', title: 'The school looks lovely!', save: 'flowersAsk', why: 'Once the first colour lesson has taught you red, yellow and white, the big monkey has a ! (a side quest): 学校很好看！ (好看 just for listening), then 我们来种花吧！ (Let’s plant some flowers!).', run: async () => {
    play(); await wait(100); talk(npc('big')); await wait(500); }},
  {id: 'flowers-want', title: 'Red, yellow and white flowers', save: 'flowersAsk', why: 'Then he asks for one of each of the first colours you learned, to plant in front of the school.', run: async () => {
    play(); await wait(100); talk(npc('big')); await wait(300); next(); await wait(300); next(); await wait(500); }},
  {id: 'picked-red', title: 'A red flower', save: 'flowersPicking', why: 'Each flower you pick shows what it is, with its own picture: 红色的花 (a red flower), said aloud, and how many you have.', run: async () => {
    play(); await wait(200); interact(...facing()); await wait(600); }},
  {id: 'planting', title: 'Planting the flowers', save: 'flowersBack', why: 'Bring them to the big monkey, and he plants them in front of the school as you watch: each square of the beds comes up out of the ground in turn, with a little pop.', run: async () => {
    play(); await wait(100); const was = mapLooks(); Object.assign(here(), {flowers: 'done', schoolFlowers: true}); marking = {...markingOf(was), grow: true, hold: 900}; await wait(300); }},
  {id: 'school-flowers', title: 'Flowers in front of the school', save: 'flowersPlanted', why: 'Red, yellow and white, either side of the path up to the door: the flowers you picked.', run: async () => { play(); await wait(500); }},
  {id: 'flower-look', title: 'A red flower, again', save: 'flowerLook', why: 'Each square of flowers is all one colour: A at one whose colour you know shows it, 红色的花 (a red flower), said aloud, any time (they went back to being 花 after the big monkey’s).', run: async () => {
    play(); await wait(200); interact(...facing()); await wait(600); }},
  {id: 'hillside-flowers', title: 'The hillside’s flowers', save: 'hillsideFlowers', why: 'The slope of flowers at the foot of the hillside, each square one colour: red, yellow, white, pink, blue and orange.', run: async () => {
    play(); await wait(500); }},
  {id: 'flower-look-new', title: 'A blue 花', save: 'riverFlower', why: 'A blue flower on the riverside, before you know blue (蓝色): its card says 花, with a blue flower, so it’s the colour you looked at.', run: async () => {
    play(); await wait(200); interact(...facing()); await wait(600); }},
  {id: 'birds', title: 'Coloured birds', save: 'birdWatch', why: 'Once you know 鸟 (bird), each little bird that lands near you is one colour: red, yellow, blue, white, black, green, brown, orange or pink (till then they’re all blue, as 鸟’s own picture).', run: async () => {
    play(); await wait(100); nextBird = 1e15; birds.length = 0;
    [[8, 11, '红色'], [9, 15, '黄色'], [6, 14, '棕色'], [14, 16, '绿色'], [4, 12, '黑色'], [10, 17, '白色']].forEach(([x, y, colour]) => birds.push({tx:x, ty:y, x:x*T + 4, y:y*T + 6, t0:-1e9, until:1e15, from:1, colour}));
    await wait(400); }},
  {id: 'bird-look', title: 'A yellow bird', save: 'birdWatch', why: 'A at a bird whose colour you know shows it, 黄色的鸟 (a yellow bird), with its own picture, said aloud; before you know its colour, 鸟’s card, with a yellow bird.', run: async () => {
    play(); await wait(100); nextBird = 1e15; birds.length = 0; birds.push({tx:12, ty:14, x:12*T + 4, y:14*T + 6, t0:-1e9, until:1e15, from:1, colour:'黄色'});
    S.pos = {place:'homeGround', x:12, y:13, dir:'down'}; placePlayer(); await wait(100); interact(12, 14); await wait(600); }},
  {id: 'feast-news', title: 'We have a home, and a school too!', save: 'feastNews', why: 'After the first two lessons, the old monkey has news before any lesson: 我们有家，也有学校！, teaching 有 (bold). It’s time for a great feast!', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(500); }},
  {id: 'you-card', title: '有, to have', save: 'feastNews', why: 'Its card, with no picture, like 要: Use 有 to say what you have.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(500); }},
  {id: 'table-setting-up', title: 'Setting out the tables', save: 'tablesBare', why: 'As you come up to the big tree, the troop sets out the feast’s two tables under it, a piece at a time, each with a knock: the big one’s stone legs, its stone slab (here), then peaches and apples piled on it, then the second one’s legs and slab, then their stone stools. No bowls yet.', run: async () => {
    play(); await wait(100); here().feast = 1; buildMap(); settingUp = {objects: [{look: 'feastTableBare', x: 16, y: 7, w: 3, h: 1, stage: 2}, {look: 'milkTableBare', x: 21, y: 7, w: 3, h: 1, stage: 0}], stage: 2}; await wait(400); }},
  {id: 'tables-bare', title: 'No bowls!', save: 'tablesBare', why: 'The tables set out bare, peaches and apples piled on the big one: the hungry monkey has a !, and wants bowls (我们要碗！碗在水帘洞里。).', run: async () => {
    play(); await wait(500); }},
  {id: 'want-bowls', title: 'We need bowls!', save: 'tablesBare', why: 'The hungry monkey: 我们要碗！碗在水帘洞里。 (We need bowls! The bowls are in the Water Curtain Cave.), every word green.', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(300); next(); await wait(500); }},
  {id: 'bowls-cave', title: 'The troop’s bowls', save: 'bowlsCave', why: 'In the cave, the stacks of bowls (white, a blue band round each, as 碗’s picture and the tables’ bowls) sparkle; A says Take, and takes one, counting.', run: async () => {
    play(); await wait(500); }},
  {id: 'bowls-going-on', title: 'The bowls go on', save: 'bowlsBack', why: 'Back at the tables with the bowls: they go on one at a time, each with a knock, the peaches and apples into the first two (here, the second’s going on).', run: async () => {
    play(); await wait(100); settingUp = {objects: [{look: 'feastTableBowls', x: 16, y: 7, w: 3, h: 1, stage: 2}, {look: 'milkTableEmpty', x: 21, y: 7, w: 3, h: 1, stage: 0}], stage: 2}; await wait(400); }},
  {id: 'chopsticks-made', title: 'I made chopsticks!', save: 'bowlsOn', why: 'Then the big monkey, who makes things for the troop, has a !: 我做了筷子！ (I made chopsticks!), teaching 筷子 (bold); then a cup of them goes on the table.', run: async () => {
    play(); await wait(100); talk(npc('big')); await wait(600); }},
  {id: 'feast-table', title: 'The feast’s tables', save: 'feastTable', why: 'Under the big tree, once the bowls from the cave and the big monkey’s chopsticks are on them: on the big one, peaches, apples, an empty bowl, waiting for something, and a bamboo cup of chopsticks; on the second, three empty bowls, waiting for more food. The hungry monkey, with a !, to say what the feast still needs.', run: async () => {
    play(); await wait(500); }},
  {id: 'practise-first', title: 'Practise first', save: 'bowlsWait', why: 'A new word from a character waits till you’ve answered 4 questions since your last one (30 October 2026): talk to them sooner, and they offer a quick word game first, then carry on.', run: async () => {
    play(); await wait(100); talk(npc('big')); await wait(500); }},
  {id: 'chopsticks-card', title: 'Chopsticks (筷子)', save: 'bowlsOn', why: '筷子’s card (kuàizi, chopsticks): The big monkey has made chopsticks out of 木头 (wood), a pair for every monkey.', run: async () => {
    play(); await wait(100); talk(npc('big')); await wait(300); next(); await wait(600); }},
  {id: 'hungry-table', title: 'This is our big table!', save: 'feastHungry', why: 'The hungry monkey by the table: 这是我们的大桌子！ (桌子 green: you learned it in the cave), then 我们有桃子，也有苹果！', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(500); }},
  {id: 'no-honey', title: 'We don’t have any honey!', save: 'feastHungry', why: 'Then 我们没有蜂蜜！, teaching 没有 (bold); 蜂蜜 is grey, just for listening, till the bees.', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(300); next(); await wait(300); next(); await wait(500); }},
  {id: 'meiyou-card', title: '没有, don’t have', save: 'feastHungry', why: 'Its card, with no picture, like 有: Use 没有 to say what you don’t have.', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(300); next(); await wait(300); next(); await wait(300); next(); await wait(500); }},
  {id: 'meiyou-made', title: 'How 没有 is made', save: 'feastList', why: '没 (not, as in 没关系, a word you know) + 有 (to have, green) = 没有, don’t have.', run: async () => {
    play(); await wait(100); madeCard('没有', () => {}, () => {}, 'Got it'); await wait(400); }},
  {id: 'feast-list', title: 'The feast’s list', save: 'feastList', why: 'A at the table: what the troop has, ticked, and what the feast still needs, the honey as a shadow; each sentence’s English the first time.', run: async () => {
    play(); await wait(100); interact(...facing()); await wait(500); }},
  {id: 'hide-ask', title: 'Hide and seek', save: 'hideSeek', why: 'A little monkey at the home ground, with a ! till you’ve found it once: 我们来捉迷藏吧！ (捉迷藏, just for listening).', run: async () => {
    play(); await wait(100); talk(npc('hider')); await wait(500); }},
  {id: 'hide-play', title: 'Hide and seek: Play?', save: 'hideSeek', why: 'Play or Not now.', run: async () => {
    play(); await wait(100); talk(npc('hider')); await wait(200); next(); await wait(500); }},
  {id: 'hide-count', title: 'Counting to ten', save: 'hideSeek', why: 'Your eyes covered, the screen dark: 一 to 十, the numbers you know green. It runs off to hide.', run: async () => {
    play(); await wait(100); talk(npc('hider')); await wait(200); next(); await wait(300); click('[data-a=yes]'); await wait(700); }},
  {id: 'hide-clue', title: 'Where it’s hiding', save: 'hiding', why: 'It calls out where it is: its English every time, with the place’s word in Chinese (I’m under the 桌子!), so finding it tests the word, never 下面.', run: async () => {
    play(); await wait(100); hideClue(hideSpot('table')); await wait(500); }},
  {id: 'hide-not-here', title: 'Not here', save: 'hideNotHere', why: 'A at the wrong place (the pool): not here, then it calls out again.', run: async () => {
    play(); await wait(100); interact(...facing()); await wait(500); }},
  {id: 'hide-tail', title: 'Its tail', save: 'hideTail', why: 'After two wrong guesses, its tail pokes out from where it’s hiding, wagging now and then: here, under the end of the table.', run: async () => {
    play(); await wait(600); }},
  {id: 'hide-found', title: 'Found you!', save: 'hideFind', why: 'A at the right place: it jumps out, and you say 找到你了！', run: async () => {
    play(); await wait(100); interact(...facing()); await wait(700); }},
  {id: 'hide-result', title: 'You found it', save: 'hideFind', why: 'Shells the first time; then just for fun, and it hides somewhere new each time.', run: async () => {
    play(); await wait(100); interact(...facing()); await wait(500); next(); await wait(500); }},
  {id: 'hide-tasks', title: 'Tasks while it hides', save: 'hiding', why: 'Your task, with its clue under it to read and hear again (no arrow: that’s the game).', run: async () => {
    play(); await wait(100); tasksPage(() => {}); await wait(400); }},
  {id: 'hungry-bees', title: 'Honey comes from bees', save: 'feastHungryBees', why: 'The hungry monkey still wants honey (我要吃蜂蜜！), and the troop has cleared a way east, along the stream, to find the bees. (A new game hears this straight after 没有.)', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(300); next(); await wait(500); }},
  {id: 'way-east', title: 'The way east', save: 'wayEast', why: 'At the east end of the road, the bushes are gone: the way to the riverside, with the task’s arrow.', run: async () => {
    play(); await wait(500); }},
  {id: 'riverside', title: 'The riverside (河边)', save: 'riverside', why: 'The way east along the stream to the bees: up through a slope of wildflowers, where a butterfly flutters, and down to a bridge over a brook.', run: async () => {
    play(); await wait(500); }},
  {id: 'butterfly-meet', title: 'A butterfly', save: 'butterfly', why: 'Over the wildflowers, beside the way: A teaches 蝴蝶 (húdié, butterfly), said straight away; then its questions, to make friends.', run: async () => {
    play(); await wait(100); pressA(); await wait(1600); }},
  {id: 'riverside-end', title: 'The way into the bees’ valley', save: 'riverEnd', why: 'At the riverside’s end, under the rocks: thick bushes block the way into the valley for now (it comes next).', run: async () => {
    play(); await wait(100); pressA(); await wait(500); }},
  {id: 'valley-first', title: 'Into the bees’ valley', save: 'beeValleyFirst', why: 'From the end of the riverside, the first time: the butterfly from the wildflowers flutters in after you, 花里有蜜蜂，也有黄蜂！ (There are bees in the flowers, and wasps too!), then what to do, and it flutters back.', run: async () => {
    play(); await wait(100); arrive(47, 7).then(runEvents); await wait(1500); }},
  {id: 'bee-valley', title: 'The bees’ valley (百花谷)', save: 'beeValley', why: 'Rock all round, flowers everywhere: tall flowers grown across the way in (no way round), where wasps hide, and beds of flowers to look at.', run: async () => {
    play(); await wait(100); showPlaceName(); clearTimeout(placeNameT); await wait(400); }},
  {id: 'wasp-meet', title: 'A wasp jumps out', save: 'beeValleyWasp', why: 'Out of the tall flowers: its first meeting teaches 黄蜂 (huángfēng, wasp), said straight away.', run: async () => {
    play(); await wait(100); battle('wasp'); await wait(600); }},
  {id: 'battle-wasp', title: 'A battle with a wasp', save: 'beeValleyWaspKnown', why: 'Among the flowers, the valley’s cliffs behind (its own backdrop): 20 health (two hits), like a snake.', run: async () => {
    play(); await wait(100); battle('wasp'); await wait(1200); }},
  {id: 'valley-swarm', title: 'The swarm', save: 'beeValleySwarm', why: 'In front of the queen’s old hollow tree, right across the nook: it won’t let you by. A at it says why.', run: async () => {
    play(); await wait(100); pressA(); await wait(500); }},
  {id: 'bee-hiding', title: 'Where the flowers shake', save: 'beeHiding', why: 'A bee hides in the tall flowers (up and right of you): they shake where it is, with little lines either side. Walk in, and it buzzes out.', run: async () => {
    play(); await wait(100); rustle = {x: 15, y: 11, a: ANIMALS.find(a => a.id === 'bee')}; await wait(400); }},
  {id: 'bee-meet', title: 'A bee buzzes out', save: 'beeHiding', why: 'Out of the tall flowers: the first teaches 蜜蜂 (mìfēng, bee), said straight away; then 我们玩吧！ and its questions.', run: async () => {
    play(); await wait(100); wildAppears(ANIMALS.find(a => a.id === 'bee')); await wait(1600); }},
  {id: 'friend-path', title: 'A friend in the path’s grass', save: 'pathFriends', why: 'The mountain path’s new tall grass, round the peach tree’s clearing: once the meadow’s goat is your friend, it can jump out here too, to play again (never where it lives).', run: async () => {
    play(); await wait(100); wildAppears(ANIMALS.find(a => a.id === 'goat'), {x: 4, y: 2, d: 'up'}); await wait(2600); }},
  {id: 'friend-slope', title: 'The deer on the south slope', save: 'slopeFriends', why: 'The south slope’s new tall grass by the peach tree, above the brook: the deer you made friends with in the pine wood jumps out to play.', run: async () => {
    play(); await wait(100); wildAppears(ANIMALS.find(a => a.id === 'deer'), {x: 9, y: 21, d: 'left'}); await wait(700); }},
  {id: 'friend-pines', title: 'Tall grass in the pine wood', save: 'pineFriends', why: 'In the clearing by the old stump, tall grass on the wood’s own floor; the squirrel from the meadow jumps out (the deer never does here, where it lives).', run: async () => {
    play(); await wait(100); wildAppears(ANIMALS.find(a => a.id === 'squirrel'), {x: 5, y: 3, d: 'up'}); await wait(700); }},
  {id: 'bees-out', title: 'The bees you’ve met', save: 'beesOut', why: 'Each bee you meet stays out, hovering where it came out, so you can see they’re different bees: two friends, and one you didn’t win over, with a ! over it (A at it plays again).', run: async () => {
    play(); await wait(500); }},
  {id: 'bee-another', title: 'Another bee', save: 'beesOut', why: 'A new bee out of the flowers: “Another 蜜蜂 (bee), a new one!”, with how many of the six are your friends so far (never “your friend wants to play again”).', run: async () => {
    play(); await wait(100); rustle = null; S.pos = {place: PLACE, x: 13, y: 11, dir: 'right'}; placePlayer(); wildAppears(ANIMALS.find(a => a.id === 'bee')); await wait(2400); }},
  {id: 'bee-count', title: 'Counting your bee friends', save: 'beeFriends', why: 'Each new bee friend, you count them all aloud: here the third, 一，二，三！ (then how many are still hiding).', run: async () => {
    play(); await wait(100); here().beeFriends = 3; runSteps(ANIMALS.find(a => a.id === 'bee').counted[2]); await wait(500); }},
  {id: 'bee-six', title: 'Go and find the queen!', save: 'beeSix', why: 'The sixth bee: 去找蜂王吧！ (蜂王, the queen bee, grey: just for listening till you meet her); then your six bee friends fly off to join the swarm by the old tree, and it flies aside.', run: async () => {
    play(); await wait(100); runEvents(); await wait(500); }},
  {id: 'bees-fly', title: 'Off to join the swarm', save: 'beeSix', why: 'Your six bee friends fly off together, one a little after another, to join the swarm by the old tree.', run: async () => {
    play(); await wait(100); const from = here().out.bee.map(([x, y]) => [x, y]); here().out = {};
    flyers = Object.defineProperty({a: ANIMALS.find(a => a.id === 'bee'), from, to: [26, 7]}, 't0', {get: () => performance.now() - 520}); await wait(300); }},   // (held halfway)
  {id: 'bees-open', title: 'The way to the old tree', save: 'beeOpen', why: 'All six bees are your friends: the swarm has flown aside, and the way to the queen’s old hollow tree is open.', run: async () => {
    play(); await wait(500); }},
  {id: 'queen-meet', title: 'The queen bee comes out', save: 'queenTree', why: 'A at her old hollow tree: she buzzes out, her card teaching 蜂王 (fēngwáng, queen bee), said straight away as you meet her.', run: async () => {
    play(); await wait(100); pressA(); await wait(1500); }},
  {id: 'queen-ask', title: 'What do you want?', save: 'queenOut', why: 'The queen bee, hovering in front of her tree: 你要什么？ Then you say 我们要蜂蜜！ (蜂蜜 just for listening).', run: async () => {
    play(); await wait(100); talk(npc('queen')); await wait(500); }},
  {id: 'queen-game', title: 'The queen bee’s word game', save: 'queenOut', why: 'To win her over: six questions, a heart for each right answer, and three ✕ beside them; three wrong, and she flies back into her tree.', run: async () => {
    play(); await wait(100); encounter({id: 'queen', hz: '蜂王', img: portrait('queen'), wild: false, questions: 6, misses: 3, gaps: 2}); await wait(800); }},
  {id: 'queen-lost', title: 'Three wrong', save: 'queenOut', why: 'She buzzes back into her old tree: press A at it to try again.', run: async () => {
    play(); await wait(100); pictureQ = async () => false; gapRound = async () => ({right: false, shells: 0});
    encounter({id: 'queen', hz: '蜂王', img: portrait('queen'), wild: false, questions: 6, misses: 3, gaps: 2, lose: AREA.talk.queen[0].do.find(s => s.wordGame).wordGame.lose}); await wait(800); }},
  {id: 'bees-follow', title: 'The bees follow you home', save: 'beesFollow', why: 'Won over, the queen bee and her swarm follow you home along the riverside, flying behind you (tall flowers and long grass never hide them).', run: async () => {
    play(); await wait(200);
    for (let i = 0; i < 4; i++){ pl.dir = 'left'; tryStep('left', performance.now()); await wait(450); }
    await wait(300); }},
  {id: 'bees-home', title: 'The bees are home', save: 'beesComing', why: 'Into the home ground with them: they fly over to the wildflowers below the cliff (where their hive will be), with a fanfare.', run: async () => {
    play(); await wait(100); arrive(0, 7).then(runEvents); await wait(1600); }},
  {id: 'hive-build', title: 'The troop builds a hive', save: 'hiveSoon', why: 'Talk to the queen bee by the wildflowers, and the troop builds the bees a hive as you watch: its plot and sign marked out, then a stone base and three log hives with straw caps, a piece at a time.', run: async () => {
    play(); await wait(100); talk(npc('queen')); await wait(300); next(); await wait(300); next(); await wait(3300); }},
  {id: 'hive', title: 'The bees’ hive', save: 'hive', why: 'The queen bee and her swarm live in it, bees buzzing over it, by its sign; A takes honey for the hungry monkey (Take).', run: async () => {
    play(); await wait(500); }},
  {id: 'honey-card', title: 'Honey (蜂蜜)', save: 'hive', why: 'Your first honey from the hive teaches 蜂蜜 (fēngmì, honey), said straight away: 蜜蜂 (bee) the other way round.', run: async () => {
    play(); await wait(100); pressA(); await wait(600); }},
  {id: 'honey-give', title: 'Honey for the hungry monkey', save: 'honeyHeld', why: 'Honey! Wonderful!, then you complete 我要吃蜂蜜 to give it to him.', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(300); next(); await wait(500); }},
  {id: 'honey-bowl', title: 'Honey for the feast', save: 'honeyIn', why: 'He has poured it into the empty bowl on the big table: 我们有蜂蜜了！ (We have honey now!)', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(500); }},
  {id: 'feast-list-honey', title: 'The feast’s list, with honey', save: 'honeyIn', why: 'A at the big table: honey ticked off too, 我们有蜂蜜。', run: async () => {
    play(); await wait(100); pressA(); await wait(500); }},
  {id: 'bag-honey', title: 'Honey in your bag', save: 'honeyIn', why: 'From the hive, two at most: tap it to eat it, and you walk faster for a minute.', run: async () => {
    play(); await wait(100); bagPage(() => closeCard()); await wait(400); }},
  {id: 'cow-news', title: 'News of a cow', save: 'cowNews', why: 'The thirsty monkey, by the road at the home ground since the feast’s quests began, with a !: 山上有牛！ (There’s a cow on the mountain! 牛 just for listening). Then what he heard, and the way south.', run: async () => {
    play(); await wait(100); talk(npc('thirsty')); await wait(500); }},
  {id: 'way-south', title: 'The way south', save: 'waySouth', why: 'Past the bridge at the bottom of the home ground, the bushes are gone: the way south to the pasture, with the task’s arrow.', run: async () => {
    play(); await wait(500); }},
  {id: 'south-slope', title: 'The south slope (南坡)', save: 'pastureIn', why: 'South over the bridge, the way goes down the south slope: its name at the top, said aloud; four terraces with a cliff between each, stone steps at one end (the long way) and a grassy bank to hop down in the middle (the quick way).', run: async () => {
    play(); await wait(100); arrive(16, 21).then(runEvents); await wait(1500); }},
  {id: 'slope-top', title: 'Down the slope', save: 'slopeTop', why: 'The top terrace: the way winds west to the steps, or hop down the bank in the middle; a wild apple tree, long grass. Your task: look for the cow from the lookout on the way.', run: async () => {
    play(); await wait(500); }},
  {id: 'slope-lookout', title: 'The lookout', save: 'slopeLookout', why: 'On the second terrace, a lookout at the top of the cliff: its railing sparkles (A: Look), and a goat stands by it.', run: async () => {
    play(); await wait(500); }},
  {id: 'cow-view', title: 'There’s a cow over there!', save: 'slopeLookout', why: 'From the railing: hills far off, a sunny pasture far below with a spring, the cow by it (an arrow over it), and the dark pines between: 那里有一只牛！ (There’s a cow over there!), then 我要去找牛！ (I’m going to find the cow!).', run: async () => {
    play(); await wait(100); storyScene('cowView'); introClock = .8; advancedTo = 0; await wait(400); }},
  {id: 'slope-goat', title: 'The cow is down below!', save: 'slopeLookout', why: 'The goat by the lookout: 你好！, your reply, then 牛在下面！ (The cow is down below!).', run: async () => {
    play(); await wait(100); S.pos = {place: 'southSlope', x: 10, y: 16, dir: 'right'}; placePlayer(); talk(npc('slopeGoat')); await wait(300); next(); await wait(300); next(); await wait(500); }},
  {id: 'slope-steps', title: 'Stepping stones', save: 'slopeSteps', why: 'The third terrace: a brook across it, and stepping stones over it; a peach tree in the corner; then more steps down, into the pines.', run: async () => {
    play(); await wait(500); }},
  {id: 'hop-stones', title: 'Hop!', save: 'slopeBrookTip', why: 'Facing the stepping stones over the brook (28 October 2026): a picture floats over each stone in the row in front of you, and the first time, a tip: press A to hop onto a stepping stone.', run: async () => {
    play(); await wait(900); }},
  {id: 'hop-question', title: 'Which stone?', save: 'slopeBrook', why: 'A at the stepping stones: you hear a word, and choose its picture, in the same order as on the stones, left to right.', run: async () => {
    play(); await wait(300); pressA(); await wait(800); }},
  {id: 'hop-splash', title: 'Splash!', save: 'slopeBrook', why: 'A wrong stone tips: in you go, up to your shoulders, with a splash, and you climb back out onto the bank, dripping, the stones with new pictures.', run: async () => {
    play(); await wait(300); const pq = pictureQ; pictureQ = async o => { o.onAnswer(false, (o.answerIdx + 1) % 3); return false; };
    pressA(); await wait(1300); pictureQ = pq; }},
  {id: 'pasture-first', title: 'Into the dark pines (黑松林)', save: 'pastureIn', why: 'Down the south slope, into the dark pines: their name, said aloud; gloomy, misty, eyes in the dark; the first time, long grass where wolves hide, and somewhere beyond, a cow moos.', run: async () => {
    play(); await wait(100); S.pos = {place: 'southSlope', x: 12, y: 38, dir: 'down'}; placePlayer(); arrive(12, 39).then(runEvents); await wait(1500); }},
  {id: 'pasture-fork', title: 'Hoofprints', save: 'pastureFork', why: 'The way through the dark pines forks: west, it goes nowhere (but there are shells under the boulder at its end); east, the cow’s hoofprints, and the first time you come to them, which way it went. Its moo, now and then, is louder the right way.', run: async () => {
    play(); await wait(100); pl.dir = 'right'; tryStep('right', performance.now()); await wait(700); }},
  {id: 'pines-owl', title: 'An owl', save: 'pinesOwl', why: 'Just inside the dark pines, west of the way in: an owl perched up on an old dead pine, its eyes glinting in the gloom (A: Meet).', run: async () => {
    play(); await wait(600); }},
  {id: 'duck', title: 'A duck', save: 'homeDuck', why: 'Chapter 1: a duck swimming on the home ground’s stream, east of the fishing monkey, small, bobbing, with ripples either side. From the bank, A: Meet.', run: async () => {
    play(); await wait(700); }},
  {id: 'duck-meet', title: '鸭子', save: 'homeDuck', why: 'Meeting the duck: its word, 鸭子 (yāzi, duck), on a new-word card, said straight away; then How it’s made: the 鸟 (bird) on the right of 鸭.', run: async () => {
    play(); await wait(100); pressA(); await wait(1500); }},
  {id: 'horse', title: 'A horse', save: 'pastureHorse', why: 'Chapter 1: a horse grazing out on the pasture’s grass, big, standing up out of its square as the cow does. A beside it: Meet.', run: async () => {
    play(); await wait(700); }},
  {id: 'horse-meet', title: '马', save: 'pastureHorse', why: 'Meeting the horse: its word, 马 (mǎ, horse), on a new-word card, said straight away; then How it’s made: drawn from a horse, seen from the side.', run: async () => {
    play(); await wait(100); S.pos = {place: 'pasture', x: 10, y: 18, dir: 'left'}; placePlayer(); pressA(); await wait(1500); }},
  {id: 'frog', title: 'A frog', save: 'slopeFrog', why: 'Chapter 1: a tiny frog on a lily pad on the south slope’s brook, just west of the stepping stones, floating and bobbing. From the bank, A: Meet.', run: async () => {
    play(); await wait(700); }},
  {id: 'frog-meet', title: '青蛙', save: 'slopeFrog', why: 'Meeting the frog: its word, 青蛙 (qīngwā, frog), on a new-word card, said straight away; then its questions.', run: async () => {
    play(); await wait(100); pressA(); await wait(1500); }},
  {id: 'mouse', title: 'Rustling in the melon field', save: 'melonMouse', why: 'Chapter 1: a tiny mouse hides in the melon field’s tall grass, only there; the grass rustles where it is, and it jumps out as you face it, as the fox does on the hillside.', run: async () => {
    play(); await wait(100); rustle = {x: 2, y: 14, a: ANIMALS.find(a => a.id === 'mouse')}; await wait(700); }},
  {id: 'mouse-meet', title: '老鼠', save: 'melonMouse', why: 'Meeting the mouse: its word, 老鼠 (lǎoshǔ, mouse), on a new-word card, said straight away; then its questions.', run: async () => {
    play(); await wait(100); wildAppears(ANIMALS.find(a => a.id === 'mouse'), {x: 4, y: 14, d: 'left'}); await wait(1800); }},
  {id: 'turtle', title: 'A turtle', save: 'springsTurtle', why: 'Chapter 1: a small turtle warming itself up on the boulder by the hot spring pools. Beside it, A: Meet.', run: async () => {
    play(); await wait(700); }},
  {id: 'sea-turtle', title: 'A sea turtle', save: 'shoreTurtle', why: 'Chapter 1: a sea turtle on the shore’s sand at the water’s edge, west of the crabs. Beside it, A: Meet.', run: async () => {
    play(); await wait(700); }},
  {id: 'sea-turtle-made', title: '海龟: how it’s made', save: 'shoreTurtle', why: 'Its new-word card, then How it’s made: 海 sea + 龟 (turtle, as in 乌龟) = 海龟 sea turtle, the 龟 lifting out of 乌龟 once you know it.', run: async () => {
    play(); await wait(100); S.w['乌龟'] = {lv: 1, due: 0, ok: 1}; pressA(); await wait(1500); click('[data-a=made]'); await wait(2500); }},
  {id: 'owl-meet', title: '猫头鹰', save: 'pinesOwl', why: 'Meeting the owl: its word, 猫头鹰 (māotóuyīng, owl), on a new-word card, said straight away; then How it’s made: 猫 cat + 头 head + 鹰 eagle.', run: async () => {
    play(); await wait(100); S.pos = {place: 'darkPines', x: 11, y: 3, dir: 'up'}; placePlayer(); pressA(); await wait(1500); }},
  {id: 'pines-log', title: 'A hollow pine', save: 'pinesLog', why: 'Following the hoofprints east, down a narrow gully: a great pine has fallen along it, hollow inside. The cow stepped over it, but a little monkey can crawl right through.', run: async () => {
    play(); await wait(100); pl.dir = 'down'; tryStep('down', performance.now()); await wait(700); }},
  {id: 'pines-in-log', title: 'Inside the hollow pine', save: 'pinesInLog', why: 'Crawling through: the log opens along its top while you’re in it, so you see yourself in there, in its shade, and you come out of the hole in its near end (8 November 2026: drawn over you, it looked as if you walked under it).', run: async () => {
    play(); await wait(500); }},
  {id: 'pasture-stream', title: 'Too deep to wade', save: 'pastureStream', why: 'The hoofprints go into a stream, too deep for a little monkey; a dead pine leans over it from the bank, sparkling, and your task’s arrow is on it. A: Hit.', run: async () => {
    play(); await wait(500); }},
  {id: 'pasture-log', title: 'A bridge', save: 'pastureStream', why: 'Knock the dead pine down with your stick, and it falls right across the stream: a bridge.', run: async () => {
    play(); await wait(100); pressA(); await wait(1600); }},
  {id: 'pasture-rabbit', title: 'Are you looking for the cow?', save: 'pastureRabbit', why: 'Over the stream, where the way forks three ways, a rabbit saw the cow go by: 你找牛吗？ (Are you looking for the cow?), then its word game; win, and 牛在那里！ (The cow is over there! 那里 just for listening), its ears pointing the way.', run: async () => {
    play(); await wait(100); talk(npc('pastureRabbit')); await wait(500); }},
  {id: 'pasture', title: 'The pasture', save: 'pasture', why: 'Out between two big rocks: open, sunny grass with flowers, big trees and boulders, and the spring where the cow drinks.', run: async () => {
    play(); await wait(500); }},
  {id: 'cow-meet', title: 'The lost cow', save: 'cowMeet', why: 'By its spring: A teaches 牛 (niú, cow), said straight away as you find it.', run: async () => {
    play(); await wait(100); pressA(); await wait(1600); }},
  {id: 'cow-scared', title: 'I’m scared of wolves!', save: 'cowFound', why: 'Then the cow says 我怕狼！ (I’m scared of wolves!): it’s too scared of the wolves in the pines to go anywhere.', run: async () => {
    play(); await wait(100); talk(npc('cow')); await wait(500); }},
  {id: 'cow-game', title: 'The cow’s word game', save: 'cowFound', why: 'Then its word game, to win its trust: win, and it follows you home (Not now, or lose, and it waits by its spring with a !).', run: async () => {
    play(); await wait(100); talk(npc('cow')); await wait(300); next(); await wait(600); }},
  {id: 'cow-follows', title: 'The cow follows you home', save: 'cowFollow', why: 'Won over (好！我们去你家吧！ OK! Let’s go to your home!), the cow follows you, a step behind, back through the pines; the task’s arrow points the way home.', run: async () => {
    play(); await wait(200);
    for (let i = 0; i < 3; i++){ pl.dir = 'left'; tryStep('left', performance.now()); await wait(450); }
    await wait(300); }},
  {id: 'cow-wolf', title: 'The bear at the rocks', save: 'cowGap', why: 'Leading the cow home, as you come into the gap between the big rocks, a bear (熊, taught on its card the first time) rears up out of the long grass at you (just the once): it wants the cow! A boss: no running away. (A wolf till 27 October 2026.)', run: async () => {
    play(); await wait(200); pl.dir = 'up'; tryStep('up', performance.now()); await wait(2600); }},
  {id: 'bear-name', title: 'The bear: its name across the screen', save: 'cowGap', why: 'A big boss: its name in Chinese and pinyin (never its English, as at any animal’s meeting) across the screen as the fight begins, with two drum beats and its own song.', run: async () => {
    play(); await wait(100); S.w['熊'] = {lv: 1, due: 0, ok: 0}; battle('bear'); await wait(1100); }},
  {id: 'bear-fight', title: 'The bear: a boss fight', save: 'cowGap', why: 'It rears up, ROAR!, and the card shakes as it lands; it says 我饿了！我要牛！ (said aloud, its English the first time). Its health right across the top, dark and gold, 80, with a mark at half; no running away, and it asks the words you know least well.', run: async () => {
    play(); await wait(100); S.w['熊'] = {lv: 1, due: 0, ok: 0}; battle('bear'); await wait(3600); }},
  {id: 'bear-angry', title: 'The bear gets angry', save: 'cowGap', why: 'At half its health it rears up again, bigger and glowing red: 我不怕你！ From then on it attacks twice a turn.', run: async () => {
    play(); await wait(100); const q = pictureQ; pictureQ = o => { window.__q = o; return q(o); }; const right = async () => { click('.opt[data-i="' + __q.answerIdx + '"]'); await wait(250); click('[data-a=next]'); await wait(1500); };
    S.w['熊'] = {lv: 1, due: 0, ok: 0}; battle('bear'); await wait(3600);
    for (let i = 0; i < 2; i++){ click('.act[data-act=hit]'); await wait(400); await right(); await right(); }
    click('.act[data-act=hit]'); await wait(400); await right(); await wait(600); }},
  {id: 'bear-twice', title: 'Angry, it attacks twice', save: 'cowGap', why: 'Two listening questions in a row, Attack 1 of 2 and 2 of 2; Angry! on its plate.', run: async () => {
    play(); await wait(100); const q = pictureQ; pictureQ = o => { window.__q = o; return q(o); }; const right = async () => { click('.opt[data-i="' + __q.answerIdx + '"]'); await wait(250); click('[data-a=next]'); await wait(1500); };
    S.w['熊'] = {lv: 1, due: 0, ok: 0}; battle('bear'); await wait(3600);
    for (let i = 0; i < 2; i++){ click('.act[data-act=hit]'); await wait(400); await right(); await right(); }
    click('.act[data-act=hit]'); await wait(400); await right(); await wait(600); click('[data-a=ok]'); await wait(1200); }},
  {id: 'bear-beaten', title: 'The bear beaten', save: 'cowGap', why: '我怕你！ It lumbers off into the pines: +10 shells.', run: async () => {
    play(); await wait(100); const q = pictureQ; pictureQ = o => { window.__q = o; return q(o); }; const right = async () => { click('.opt[data-i="' + __q.answerIdx + '"]'); await wait(250); click('[data-a=next]'); await wait(1500); };
    S.w['熊'] = {lv: 1, due: 0, ok: 0}; battle('bear'); await wait(3600);
    for (let i = 0; i < 2; i++){ click('.act[data-act=hit]'); await wait(400); await right(); await right(); }
    click('.act[data-act=hit]'); await wait(400); await right(); await wait(600); click('[data-a=ok]'); await wait(1200);
    await right(); await right(); click('.act[data-act=hit]'); await wait(400); await right(); await right(); await right();
    click('.act[data-act=hit]'); await wait(400); await right(); await wait(800); }},
  {id: 'bear-try-again', title: 'Beaten by the bear: try again', save: 'cowGap', why: 'No long walk back: your health is full again and the cow is still with you. Try again starts it over on the spot; Not now steps you back down the trail, to come back when you’re ready.', run: async () => {
    play(); await wait(100); const q = pictureQ; pictureQ = o => { window.__q = o; return q(o); }; const wrong = async () => { click('.opt[data-i="' + ((__q.answerIdx + 1) % 3) + '"]'); await wait(250); click('[data-a=next]'); await wait(1500); };
    S.w['熊'] = {lv: 1, due: 0, ok: 0}; S.health = 10; battle('bear', {lost: 'The {熊} is too strong for you this time. The {牛} is still with you, hiding behind you.', back: {at: [21, 16, 'pasture'], facing: 'up'}});
    await wait(1200); click('.act[data-act=hit]'); await wait(400); await wrong(); await wrong(); }},
  {id: 'bear-rears', title: 'The bear rears up', save: 'cowGap', why: 'Into the gap between the rocks with the cow: the bear rears up out of the long grass twice your size (its picture, not its little map sprite), roaring, the screen shaking as it stands; the cow behind you takes fright, a ! over it, trembling.', run: async () => {
    play(); await wait(200); S.w['熊'] = {lv: 1, due: 0, ok: 0}; battle = () => new Promise(() => {}); pl.dir = 'up'; tryStep('up', performance.now()); await wait(1500); }},
  {id: 'cow-thanks', title: 'The cow thanks you', save: 'cowGap', why: 'The bear beaten, it lumbers off into the pines, slowly; the cow, safe, moos and thanks you: 谢谢你！', run: async () => {
    play(); await wait(200); S.w['熊'] = {lv: 1, due: 0, ok: 0}; battle = async () => 'won'; pl.dir = 'up'; tryStep('up', performance.now()); await wait(4500); }},
  {id: 'cow-ran', title: 'The cow ran back', save: 'cowRan', why: 'Lose a battle on the way home (a wolf in the long grass: the bear lets you try again), and the cow takes fright and runs back to its spring: talk to it there, and it follows you again.', run: async () => {
    play(); await wait(100); runSteps(BATTLES.afterLoss[0].do); await wait(600); }},
  {id: 'cow-long-grass', title: 'Not into the long grass!', save: 'cowPines', why: 'Leading the cow home through the dark pines, it stops at the long grass: 我怕狼！ (I’m scared of wolves!). Go first, and chase them off: a wolf leaps out of the grass at you.', run: async () => {
    play(); await wait(200); pl.dir = 'up'; tryStep('up', performance.now()); await wait(1600); }},
  {id: 'cow-hungry', title: 'I’m hungry.', save: 'cowSlope', why: 'Up the south slope, at the top of the steps from the pines, the cow stops again: 我饿了。 (I’m hungry.). Pick it some fresh grass by the brook.', run: async () => {
    play(); await wait(200); pl.dir = 'up'; tryStep('up', performance.now()); await wait(1600); }},
  {id: 'cow-grass', title: 'Fresh grass', save: 'cowGrass', why: 'Tall, fresh grass by the brook, sparkling: A picks a handful, three times, counted 一 二 三, with the task’s arrow on it. The cow waits at the top of the steps.', run: async () => {
    play(); await wait(500); }},
  {id: 'cow-fed', title: 'Grass for the cow', save: 'cowFed', why: 'Give the cow the grass: 草！太好了！ (Grass! Wonderful!), then you finish 我要吃草 (I want to eat grass), and it follows you on, up the steps.', run: async () => {
    play(); await wait(100); pressA(); await wait(800); }},
  {id: 'cow-home', title: 'The cow is home', save: 'cowHome', why: 'As you come up to the thirsty monkey by the road, the cow stops following you, and stands by him: 太好了！ (Great!)', run: async () => {
    play(); await wait(200); pl.dir = 'right'; tryStep('right', performance.now()); await wait(1600); }},
  {id: 'cow-home-task', title: 'A message where the speech box was', save: 'cowHome', why: 'Straight after a conversation whose speech box was at the top (here, so as not to hide the thirsty monkey), the next messages, such as a new task, show at the top too, till you move or turn, so they never jump from top to bottom.', run: async () => {
    play(); await wait(200); pl.dir = 'right'; tryStep('right', performance.now()); await wait(1600);
    for (let i = 0; i < 8 && $('#saybox').hidden; i++){ if (!talkBox.hidden) next(); await wait(600); }
    await wait(300); }},
  {id: 'pen-build', title: 'Building the cow a home', save: 'cowBuild', why: 'The thirsty monkey’s ! (the troop is ready): the troop marks out a plot by the road, then builds the cow a pen as you watch, a piece at a time: its fences, with a gate facing the road, a shelter with hay, and a trough of fresh water fed by a bamboo pipe.', run: async () => {
    play(); await wait(100); pressA(); await wait(400); next(); await wait(5200); }},   // (pressing A, as you would: no new task till it's over)
  {id: 'pen-built', title: 'The cow’s new home', save: 'penBuilt', why: 'Built: the cow follows you, and your task’s arrow points at its gate. You can walk in, but not through its fences, its shelter or its trough.', run: async () => {
    play(); await wait(500); }},
  {id: 'cow-your-home', title: 'This is your home!', save: 'penBuilt', why: 'Lead it in through the gate: it goes to its shelter, and you tell it 这是你的家！ (This is your home!). It says 谢谢你！, and you reply 不客气.', run: async () => {
    play(); await wait(200);
    for (let i = 0; i < 2; i++){ pl.dir = 'down'; tryStep('down', performance.now()); await wait(450); }
    await wait(1400); }},
  {id: 'milk-card', title: 'Its thank-you: milk (牛奶)', save: 'penBuilt', why: 'Then it gives you some of its milk: 牛奶 (niúnǎi, milk), said straight away. How it’s made: 牛 cow + 奶 milk.', run: async () => {
    play(); await wait(100); here().cow = 8; runSteps([AREA.events.flatMap(e => e.do).find(s => s.newWord === '牛奶')]); await wait(600); }},
  {id: 'milk-give', title: 'Milk for the thirsty monkey', save: 'cowInPen', why: 'He wants to drink some (我要喝牛奶！ I want to drink milk!): give it to him, and fill the gap in 我要喝牛奶.', run: async () => {
    play(); await wait(100); talk(npc('thirsty')); await wait(600); }},
  {id: 'milk-table', title: 'Milk for the feast', save: 'milkTable', why: 'The rest is for the feast: as you come up to it, it goes on the feast’s second table, a bowl of it and a white jug of milk at its end: 我们有牛奶了！ (We have milk now!)', run: async () => {
    play(); await wait(200); pl.dir = 'up'; tryStep('up', performance.now()); await wait(4400); }},
  {id: 'cow-have-home', title: 'I have a home now!', save: 'cowAtHome', why: 'The cow in its pen, in front of its shelter: A, and it says 我有家了！ (I have a home now!).', run: async () => {
    play(); await wait(100); talk(npc('cow')); await wait(500); }},
  {id: 'dairy-start', title: 'The little dairy', save: 'dairyStart', why: 'The thirsty monkey takes some milk to a little table by the pen, set up as you watch (a pail of milk, a pot with a cloth tied over it): 我要做吃的！ (I’m going to make something to eat! 做 just for listening).', run: async () => {
    play(); await wait(100); pressA(); await wait(400); next(); await wait(3400); }},
  {id: 'tasks-dairy', title: 'Tasks: what is he making?', save: 'dairyWait', why: 'While it’s being made, your tasks count your questions since he started (of 8): any you answer, anywhere.', run: async () => {
    play(); await wait(100); tasksPage(() => {}); await wait(400); }},
  {id: 'dairy-ready', title: 'It’s ready!', save: 'dairyWait', why: 'Once you’ve answered 8 more questions: a chime, a message, and a ! over the thirsty monkey, as when the teacher has a new word for you.', run: async () => {
    play(); await wait(100); S.turn = 48; runEvents(); await wait(600); }},
  {id: 'dairy-yog', title: '好了！ Yoghurt', save: 'dairyReady', why: '好了！ (It’s ready!): jars of yoghurt go up on the dairy’s shelf, then its card, 酸奶 (suānnǎi, yoghurt), said straight away. How it’s made: 酸 sour + 奶 milk.', run: async () => {
    play(); await wait(100); pressA(); await wait(400); next(); await wait(1800); }},
  {id: 'cheese-card', title: 'Cheese (奶酪)', save: 'dairyReady', why: 'The same again, 8 questions later: 奶酪 (nǎilào, cheese), which shares 奶 with 牛奶.', run: async () => {
    play(); await wait(100); here().dairy = 4; runSteps(AREA.talk.thirsty.find(p => p.if && p.if.dairy === 4).do.filter(s => s.newWord)); await wait(600); }},
  {id: 'feast-milk-table', title: 'The feast’s second table, full', save: 'dairyDone', why: 'Milk (and its jug), yoghurt with a wooden spoon in it, and a round cheese in the bowls of the feast’s second table; and the little dairy by the pen, jars of yoghurt and a cheese on its shelf.', run: async () => {
    play(); await wait(500); }},
  {id: 'spoon-card', title: 'A spoon (勺子)', save: 'dairyDone', why: 'Once the yoghurt’s on the table, the spoon in it sparkles till you know it: A at the second table, and 勺子 (sháozi, spoon), said straight away.', run: async () => {
    play(); await wait(100); S.pos = {place: 'homeGround', x: 22, y: 8, dir: 'up'}; placePlayer(); interact(...facing()); await wait(500); }},
  {id: 'feast-list-dairy', title: 'The feast’s list, with milk, yoghurt and cheese', save: 'dairyDone', why: 'A at either table: 我们有牛奶。我们有酸奶。我们有奶酪。, after the peaches, the apples and the honey.', run: async () => {
    play(); await wait(100); feastCard(); await wait(500); }},
  {id: 'garden-ask', title: 'We want seeds!', save: 'gardenAsk', why: 'Once the feast’s tables are set (the spoons too), the big monkey has a !: 我们要种子！ (We want seeds!), teaching 种子 (zhǒngzi, seeds). He walks you down to the stream, where the troop marks out a garden.', run: async () => {
    play(); await wait(100); talk(npc('big')); await wait(500); }},
  {id: 'garden-marked', title: 'The garden, marked out', save: 'gardenMarked', why: 'Dug beds by the stream, string round them on stakes, and its sign; the big monkey stays by it. The rest of the garden waits for seeds.', run: async () => {
    play(); await wait(500); }},
  {id: 'melon-field', title: 'The melon field (瓜田)', save: 'melonField', why: 'East off the south slope, where the troop has cleared the bushes: wild melons in the sun, and five birds pecking at them, each one colour.', run: async () => {
    play(); await wait(500); }},
  {id: 'tasks-melons', title: 'Tasks: shoo the birds', save: 'melonField', why: 'Your task counts the birds you’ve shooed away (of 5).', run: async () => {
    play(); await wait(100); tasksPage(() => {}); await wait(400); }},
  {id: 'bird-shoo', title: 'Shoo!', save: 'melonField', why: 'A at a bird (its button says Shoo) shows what it is, 红色的鸟 (a red bird), said aloud; then it flies off for good.', run: async () => {
    play(); await wait(100); interact(...facing()); await wait(600); }},
  {id: 'melon-card', title: 'A watermelon (西瓜)', save: 'melonsSafe', why: 'With the birds gone, the melons sparkle: A at one, and 西瓜 (xīguā, watermelon), said straight away. You eat some and keep its seeds.', run: async () => {
    play(); await wait(100); interact(...facing()); await wait(600); }},
  {id: 'seeds-give', title: 'Seeds! Wonderful!', save: 'seedsBack', why: 'Give the big monkey the seeds: 种子！太好了！, then finish 这是西瓜的种子 (These are watermelon seeds), the fruit missing.', run: async () => {
    play(); await wait(100); talk(npc('big')); await wait(500); }},
  {id: 'melons-planted', title: 'Melons in the garden', save: 'melonsPlanted', why: 'The troop plants the seeds, each square coming up out of the ground in turn: little melon vines, in a corner of the garden.', run: async () => {
    play(); await wait(500); }},
  {id: 'hillside-west', title: 'The way west to the cliffs', save: 'hillsideWest', why: 'Once the garden begins, the troop clears the bushes at the west end of the hillside’s second terrace: the way to the cliffs.', run: async () => {
    play(); await wait(500); }},
  {id: 'cliffs', title: 'The cliffs (山崖)', save: 'cliffsTop', why: 'Ledge below ledge: wild grapes hang down the cliff below the top, out of reach. Two banks to hop down, and stone steps.', run: async () => {
    play(); await wait(500); }},
  {id: 'cliffs-above', title: 'Out of reach', save: 'cliffsTop', why: 'A at the grapes from the top: they hang down the cliff below you, out of reach. Find a way down to them.', run: async () => {
    play(); await wait(100); interact(...facing()); await wait(500); }},
  {id: 'cliffs-goat', title: 'The fruit is down below!', save: 'cliffsGoat', why: 'The goat at the top: 你好！, then 水果在下面！ (The fruit is down below!), and a hint to look before you hop.', run: async () => {
    play(); await wait(100); talk(npc('cliffGoat')); await wait(300); next(); await wait(400); }},
  {id: 'cliffs-ledge', title: 'Under the grapes', save: 'cliffsLedge', why: 'The right bank lands you on the ledge under the grapes: they sparkle, and A picks them.', run: async () => {
    play(); await wait(500); }},
  {id: 'grape-card', title: 'Grapes (葡萄)', save: 'cliffsLedge', why: 'A at the grapes from the ledge: 葡萄 (pútáo, grapes), said straight away. You eat some and keep the seeds.', run: async () => {
    play(); await wait(100); interact(...facing()); await wait(600); }},
  {id: 'grapes-give', title: 'Grape seeds', save: 'grapesBack', why: 'Give the big monkey the seeds: 种子！太好了！, then finish 这是葡萄的种子 (These are grape seeds).', run: async () => {
    play(); await wait(100); talk(npc('big')); await wait(500); }},
  {id: 'trellis', title: 'The grapes’ trellis', save: 'trellisUp', why: 'The troop sets up a trellis in the garden as you watch (its posts, its wires, then the vines climbing it), beside the melons.', run: async () => {
    play(); await wait(500); }},
  {id: 'riverside-north', title: 'The way up the brook', save: 'riversideNorth', why: 'Once the garden begins, the troop clears the bushes beside the riverside’s brook, at the top: the way up it to the hot spring valley.', run: async () => {
    play(); await wait(500); }},
  {id: 'springs', title: 'The hot spring valley (温泉谷)', save: 'springs', why: 'A warm, sheltered valley: steaming blue-green pools in the rock, edged with rounded stones, ferns, the warm brook, and two monkeys of the troop bathing.', run: async () => {
    play(); await wait(900); }},
  {id: 'springs-steam', title: 'Steam!', save: 'springsVent', why: 'On the narrow way between the big pools, steam puffs out of the ground, one row and then the other: step onto it and it’s too hot; wait, and go.', run: async () => {
    play(); while (!puffing(13, 9)) await wait(40); await wait(250); tryStep('up', performance.now()); await wait(150); }},
  {id: 'springs-bath', title: 'Bathing monkeys', save: 'springsBath', why: 'Two monkeys of the troop soak in a warm pool up to their shoulders, eyes shut, as monkeys do in hot springs. Talk to one: 你好！, and it’s bliss.', run: async () => {
    play(); await wait(600); }},
  {id: 'springs-bananas', title: 'Wild bananas', save: 'springsBananas', why: 'Past the steam, banana plants in the warm corner at the top, their bunches sparkling.', run: async () => {
    play(); await wait(500); }},
  {id: 'banana-card', title: 'Bananas (香蕉)', save: 'springsBananas', why: 'A at a banana plant: 香蕉 (xiāngjiāo, banana), said straight away. Wild ones are full of hard black seeds: you keep them.', run: async () => {
    play(); await wait(100); interact(...facing()); await wait(600); }},
  {id: 'durian-tree', title: 'The durian tree', save: 'springsDurian', why: 'In the warm corner, between the banana plants, a tall durian tree, its spiky fruit hanging under its leaves, sparkling till you know its word.', run: async () => {
    play(); await wait(500); }},
  {id: 'durian-card', title: 'Durian (榴莲)', save: 'springsDurian', why: 'A at the tree: 榴莲 (liúlián, durian), said straight away. After that, A picks one for your bag, one each time you come.', run: async () => {
    play(); await wait(100); interact(...facing()); await wait(600); }},
  {id: 'durian-smell', title: 'Smelling of durian', save: 'climbing', why: 'Eaten from your bag: a green cloud of smell round you, and the durian with the time left by your health. For two minutes out on the map, no wild creature jumps out.', run: async () => {
    play(); await wait(100); stinkUp('榴莲', 120); stinkLeft = 104000; drawHUD(); await wait(600); }},
  {id: 'durian-sniff', title: 'It sniffs, and runs off', save: 'climbing', why: 'The first wild creature that would have jumped out pops up, sniffs the air (?) and runs off: The 蛇 (snake) sniffs the air, and slithers off!', run: async () => {
    play(); await wait(100); stinkUp('榴莲', 120); sniffAndFlee('snake'); await wait(800); }},
  {id: 'bananas-give', title: 'Banana seeds', save: 'bananasBack', why: 'Give the big monkey the seeds: 种子！太好了！, then finish 这是香蕉的种子 (These are banana seeds).', run: async () => {
    play(); await wait(100); talk(npc('big')); await wait(500); }},
  {id: 'garden-planted', title: 'The garden, planted', save: 'gardenPlanted', why: 'Two banana plants, the grapes’ trellis and the melons, all growing in the troop’s garden by the stream.', run: async () => {
    play(); await wait(500); }},
  {id: 'tasks-fruit', title: 'Tasks: the fruit growing', save: 'fruitGrowing', why: 'Planted, each fruit grows: its task counts the questions you’ve answered since, anywhere (of 8), as the little dairy’s do.', run: async () => {
    play(); await wait(100); tasksPage(() => {}); await wait(400); }},
  {id: 'garden-ripe', title: 'Ripe!', save: 'fruitRipe', why: 'After 8 more questions each is ripe, a chime and a message each, and a ! over the big monkey: melons on the vines, grapes on the trellis, bananas on the plants.', run: async () => {
    play(); await wait(500); }},
  {id: 'fruit-ready', title: 'It’s ready!', save: 'fruitRipe', why: 'The big monkey picks each ripe fruit for the feast: 好了！ (It’s ready!), one at a time.', run: async () => {
    play(); await wait(100); talk(npc('big')); await wait(500); }},
  {id: 'fruit-table', title: 'The garden’s fruit, for the feast', save: 'fruitPicked', why: 'As you come up to the big tree, the troop sets out a new stone table for the garden’s fruit, a square at a time, and the melon goes in its bowl: 我们有西瓜了！ (We have watermelon now!).', run: async () => {
    play(); await wait(200); pl.dir = 'up'; tryStep('up', performance.now()); await wait(4000); }},
  {id: 'fruit-table-full', title: 'All three on the table', save: 'fruitTable', why: 'Slices of watermelon, a bunch of grapes and bananas, each in its own bowl, whatever order they ripened in.', run: async () => {
    play(); await wait(500); }},
  {id: 'feast-list-fruit', title: 'The feast’s list, with the fruit', save: 'fruitTable', why: 'A at any of the tables: 我们有西瓜。我们有葡萄。我们有香蕉。 at the end of the list (we don’t have it, while it grows: 我们没有西瓜。).', run: async () => {
    play(); await wait(100); feastCard(); await wait(500); }},
  {id: 'shop-comes', title: 'The 老板 comes up to the home ground', save: 'shopComes', why: 'With the flowers planted, he comes up from the meadow: a message, and a task with an arrow to him, by the way in.', run: async () => {
    play(); await wait(900); }},
  {id: 'shop-plot', title: 'His shop, going up', save: 'shopMoved', why: 'Talk to him (我来了！ 这里很好！): the troop marks out a plot by the way in, with its sign, then builds his shop a piece at a time: posts and a woven back, a counter, a cloth roof as his old stall had, then what he sells.', run: async () => {
    play(); await wait(100); here().shop = 2; refreshMap(); here().shop = 3; settingUp = {objects: mapObjects().filter(o => o.look === 'shop').map(o => ({...o, stage: 2})), stage: 2}; await wait(300); }},   // (held as its counter goes up, on its plot)
  {id: 'shop-home', title: 'The 老板’s new shop', save: 'shopOpen', why: 'By the way in from the waterfall, with his sign; A at the shop or at him opens it. You’re wearing the blue headband you bought there.', run: async () => {
    play(); await wait(500); }},
  {id: 'shop-colours', title: 'Headbands in every colour you know', save: 'shopOpen', why: 'One for each colour you know (you have the red and the blue), with its own picture, peaches as well as apples, and honey once the bees make it.', run: async () => {
    play(); await wait(100); shop(speaker('boss')); await wait(200); next(); await wait(400); }},
  {id: 'treasure-tip', title: 'Pine cones under the pines', save: 'treasureTip', why: 'Once the old monkey has told you about the treasures (山上有很多宝贝！) and that the 老板 buys them, pine cones lie under the big pines in the pine wood, glinting now and then: A says Pick up. A spot gives one a day.', run: async () => {
    play(); await wait(500); }},
  {id: 'shop-tabs', title: 'His shop, in tiers', save: 'trading', why: 'Once you’ve sold him your first pine nuts (卖), his shop has tabs, 买 Buy and 卖 Sell; you buy with 我要买…, snacks in tiers (health, then help with questions), then tools, then things for the Water Curtain Cave, words you catch only by buying them. Each a short row, three side by side: its picture with its price under it, its Chinese and pinyin, its English; a word you haven’t caught, ？ and New word, not its Chinese, till you buy it (10 November 2026).', run: async () => {
    play(); await wait(100); shop(speaker('boss')); await wait(200); next(); await wait(400); }},
  {id: 'shop-sell', title: 'Selling him treasures', save: 'trading', why: 'His Sell tab: the treasures you carry, how many (on its picture), and what he pays (under it); those you haven’t found yet are shadows, with ？, a clue and their price. Choose one and say 我要卖…, the treasure missing.', run: async () => {
    play(); await wait(100); sellCard(speaker('boss'), SHOPS.shop, true); await wait(400); }},
  {id: 'sell-count', title: 'Counted into your paw', save: 'trading', why: 'He counts the shells into your paw a piece at a time, aloud: 一，二，三…… (never the word for shells, the Eastern Sea’s surprise); each number in green once you know it.', run: async () => {
    play(); await wait(100); countMoney(speaker('boss'), 6, SHOPS.shop); await wait(2600); }},
  {id: 'bag-treasures', title: 'Your bag: treasures', save: 'trading', why: 'The bag’s 宝贝 (treasures) tab: each, how many, and what it sells for.', run: async () => {
    play(); await wait(100); bagPage(() => closeCard()); await wait(100); click('.bagtabs [data-tab=treasures]'); await wait(300); }},
  {id: 'cave-decor', title: 'A home in the Water Curtain Cave', save: 'caveDecor', why: 'Everything you can buy for it: the vase on the table, the wind chime and the painting on the wall, the drum (A beats it, and the little monkeys dance) and the fish jar, with your little fish in it.', run: async () => {
    play(); await wait(500); }},
  {id: 'ready-to-sail', title: 'Ready to sail?', save: 'raftReady', why: 'A at your raft: each page of your scroll, red till it’s full, then sealed; your friends and treasures; where things are still to find; Not yet keeps the raft waiting while the troop goes home.', run: async () => {
    play(); await wait(100); readyCard(); await wait(400); }},
  {id: 'shop-gap-colour', title: 'Asking for a green one', save: 'shopOpen', why: 'You ask for it: 我要绿色的头带, the colour missing, the other colours you know the wrong answers.', run: async () => {
    play(); await wait(100); buy(forSale().find(i => i.colour === '绿色'), speaker('boss')); await wait(500); }},
  {id: 'shop-puzzled', title: 'Asking for something you didn’t point at', save: 'shopOpen', why: 'Choose the wrong word, and he’s puzzled, a ? over him: you pointed at the apples but asked for something else. He asks again (你要什么？), and the same choices come again, the right one somewhere else, till you ask for what you pointed at. Only then do you pay.', run: async () => {
    play(); await wait(100); const real = gapQ; let first = true;
    gapQ = async o => { if (!first) return real(o); first = false; if (o.seen) o.seen.options = ['苹果', '山', '水']; return false; };
    buy(forSale().find(i => i.item === '苹果'), speaker('boss')); await wait(500); }},
  {id: 'shop-sorry', title: 'Sorry, and it doesn’t matter, at the shop', save: 'shopOpen', why: 'Once you know 对不起: ask for something you didn’t point at, and you say sorry (what’s happening, in plain English); he says 没关系 and asks again (decided 4 November 2026).', run: async () => {
    play(); await wait(100); rec('对不起').lv = Math.max(rec('对不起').lv || 0, 1); const real = gapQ; let first = true;
    gapQ = async o => { if (!first) return real(o); first = false; if (o.seen) o.seen.options = ['苹果', '山', '水']; return false; };
    buy(forSale().find(i => i.item === '苹果'), speaker('boss')); await wait(300); next(); await wait(400); }},
  {id: 'tower-knocked', title: 'Knocking over the little monkeys’ tower', save: 'shopOpen', why: 'Chapter 1, once, as you go by on the road: your tail knocks their tower of stones down, and you say 对不起 (taught here); they say 没关系 (decided 4 November 2026).', run: async () => {
    S.pos = {place: 'homeGround', x: 27, y: 9, dir: 'up'}; placePlayer(); play(); await wait(100); here().bumped = 1; here().knocked = 0; delete here().wordTurn; talk(npc('towerL')); await wait(300); next(); await wait(500); }},
  {id: 'say-what', title: 'What do you say?', save: 'shopOpen', why: 'A phrase question, in monkeys’ word games and quick practice: a moment in plain English, three phrases you know in Chinese and pinyin; their English once you’ve answered (decided 4 November 2026).', run: async () => {
    play(); await wait(100); for (const p of ['你好', '谢谢', '不客气']) rec(p).lv = Math.max(rec(p).lv || 0, 1); phraseQ({phrase: '不客气', who: speaker('hungry')}); await wait(400); }},
  {id: 'say-what-answered', title: 'What do you say?, answered', save: 'shopOpen', why: 'Each phrase’s English shows once you’ve answered, and the one that fits is said.', run: async () => {
    play(); await wait(100); for (const p of ['你好', '谢谢', '不客气']) rec(p).lv = Math.max(rec(p).lv || 0, 1);
    const q = pictureQ; pictureQ = o => { window.__q = o; return q(o); }; phraseQ({phrase: '不客气', who: speaker('hungry')}); await wait(300);
    click('.opt[data-i="' + __q.answerIdx + '"]'); await wait(400); }},
  {id: 'wardrobe-colours', title: 'Your headbands', save: 'shopOpen', why: 'Each colour you’ve bought, one on at a time: putting one on takes the other off (我戴蓝色的头带).', run: async () => {
    play(); await wait(100); wardrobePage(() => closeCard()); await wait(300); }},
  {id: 'fish-want', title: 'A big fish for the feast', save: 'fishAsk', why: 'With honey on the table, the hungry monkey wants a big fish: 我要吃大鱼！ (大 just for listening, till you catch one).', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(300); next(); await wait(500); }},
  {id: 'fisher', title: 'The fishing monkey', save: 'fishRod', why: 'By the stream at the home ground, his rod out over the water, its float bobbing, with a ! once the hungry monkey wants a fish.', run: async () => {
    play(); await wait(500); }},
  {id: 'fisher-rod', title: 'A fishing rod', save: 'fishRod', why: '河里有鱼！ 这是鱼竿。 (This is a fishing rod), and its card.', run: async () => {
    play(); await wait(100); talk(npc('fisher')); await wait(300); next(); await wait(300); next(); await wait(500); }},
  {id: 'fishing-wait', title: 'Fishing: waiting for a bite', save: 'fishing', why: 'A at the stream casts your line: the float bobs on the water. B stops.', run: async () => {
    play(); await wait(100); Math.random = () => .5; goFishing(23, 18); await wait(600); }},
  {id: 'fishing-bite', title: 'A bite!', save: 'fishing', why: 'The float goes under, rings spreading, a ! over you: press A (Hook it) before it gets away.', run: async () => {
    play(); await wait(100); Math.random = () => 0; goFishing(23, 18); await wait(1900); }},
  {id: 'fishing-reel', title: 'Reeling it in', save: 'fishing', why: 'Hooked: reel it in by answering questions on words you know (one for a little fish, three in a row for a big one).', run: async () => {
    play(); await wait(100); Math.random = () => 0; goFishing(23, 18); await wait(1800); fishPress('a'); await wait(600); }},
  {id: 'fish-caught', title: 'A tiny fish', save: 'fishing', why: 'Your first catch is always a little one.', run: async () => {
    play(); await wait(100); infoBox(`<span class="ico">${picHTML(FISH.small.pic)}</span>`, `<p>${esc(fill(FISH.small.caught))}</p>`); await wait(400); }},
  {id: 'fish-too-small', title: 'Too small!', save: 'fishing', why: 'You say so, 太小了！, teaching 小 (little), and let it go.', run: async () => {
    play(); await wait(100); runSteps(FISH.small.steps[0].do); await wait(600); }},
  {id: 'fish-gap', title: 'Which is it?', save: 'fishBoth', why: 'Once you know 小 and 大, each catch asks: 这是＿鱼, its picture over it.', run: async () => {
    play(); await wait(100); runSteps(FISH.big.steps[1].do); await wait(600); }},
  {id: 'fish-table', title: 'The feast’s fish', save: 'fishTable', why: 'At the end of the feast’s second table, on a stone of its own, on a big leaf.', run: async () => {
    play(); await wait(500); }},
  {id: 'shrimp-want', title: 'Shrimp for the feast', save: 'shrimpAsk', why: 'With the fish on its table, the hungry monkey wants shrimp: 我要吃虾！ (虾 just for listening, till you catch one).', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(500); }},
  {id: 'shrimp-brook', title: 'The clear brook', save: 'shrimping', why: 'Above the riverside’s bridge, the brook runs shallow and clear over pebbles: little see-through shrimp drift about in it, flicking backwards now and then.', run: async () => {
    play(); await wait(600); }},
  {id: 'shrimp-nibble', title: 'A nibble', save: 'shrimping', why: 'A shrimp nibbles first: the float twitches, tiny rings round it, once or twice. Wait! Pull now, and it lets go.', run: async () => {
    play(); await wait(100); fishing = {x: 27, y: 4, t0: performance.now(), bite: null, nibble: true, hooked: false, press: null}; toast(fill(FISH.shrimp.nibble)); await wait(400); }},   // (held as it twitches)
  {id: 'shrimp-word', title: 'Your first shrimp: 虾', save: 'shrimping', why: 'The first one you catch teaches 虾, said straight away; each is counted (一, 二, 三).', run: async () => {
    play(); await wait(100); showNotice('虾', {note:'A shrimp, from the clear shallows of the brook.'}); await wait(600); }},
  {id: 'shrimp-gap', title: 'This is a shrimp', save: 'shrimpTwo', why: 'Giving him the shrimp, and each one you catch after: 这是虾, 虾 or 鱼.', run: async () => {
    play(); await wait(100); runSteps(FISH.shrimp.steps[2].do); await wait(600); }},
  {id: 'shrimp-table', title: 'Shrimp on the feast’s table', save: 'shrimpTable', why: 'A white bowl of shrimp in front of the big fish, on its table at the end of the feast’s second.', run: async () => {
    play(); await wait(500); }},
  {id: 'crab-want', title: 'A crab for the feast', save: 'crabAsk', why: 'With the shrimp on the table, the hungry monkey wants a crab: 我要吃螃蟹！ (螃蟹 just for listening, till you catch one). The troop clears the bushes at the bottom of the meadow.', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(500); }},
  {id: 'shore', title: 'The shore', save: 'shore', why: 'Below the meadow, where the river from the waterfall runs into the sea (海): sand, rocks and rock pools, a little bridge, and crabs scuttling sideways.', run: async () => {
    play(); await wait(600); }},
  {id: 'shore-sea', title: 'The sea', save: 'shore', why: 'The first time you come down, you see the sea: 海, said straight away, and 海很大！', run: async () => {
    play(); await wait(100); showNotice('海', {note:'The sea! Water as far as you can see. The river from the waterfall runs into it here.'}); await wait(600); }},
  {id: 'crab-grab', title: 'Pick it up!', save: 'shore', why: 'A at a crab from in front or behind (beside it, it scuttles away): one question on a word you know, as in reeling in a fish. Wrong, and it pinches you and gets away.', run: async () => {
    play(); await wait(100); catchQ(nextWords(trainable(), 1)[0], 1, 1, '螃蟹', 'Pick it up!'); await wait(600); }},
  {id: 'crab-word', title: 'A crab: 螃蟹', save: 'shore', why: 'The first crab you catch teaches 螃蟹, said straight away.', run: async () => {
    play(); await wait(100); showNotice('螃蟹', {note:'A crab! It can only walk sideways.'}); await wait(600); }},
  {id: 'crab-table', title: 'The feast’s crab', save: 'crabTable', why: 'A big red crab on a plate, on a stone table of its own between the garden’s fruit and the big table.', run: async () => {
    play(); await wait(500); }},
  {id: 'exam-ask', title: 'The exam', save: 'examReady', why: 'With every food on the tables, the teacher: 我们考试吧！ (Let’s have an exam!)', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(500); }},
  {id: 'exam-start', title: 'Start the exam?', save: 'examReady', why: '30 words from all over Flower Fruit Mountain to match to their pictures, those you know least well first: 24 right first time to pass. Not now, and he asks again next time.', run: async () => {
    play(); await wait(100); STEPS.exam({exam: true}, 'elder'); await wait(400); }},
  {id: 'exam-match', title: 'Matching', save: 'examReady', why: 'The exam: a word, then its picture, round by round.', run: async () => {
    play(); await wait(100); confirmBox = async () => true; STEPS.exam({exam: true}, 'elder'); await wait(500); }},
  {id: 'exam-passed', title: 'You passed!', save: 'examReady', why: 'How many you matched right first time, and the words you missed, to tap and hear.', run: async () => {
    play(); await wait(100); confirmBox = async () => true; matchWords = async words => new Set(words.slice(0, 3)); STEPS.exam({exam: true}, 'elder'); await wait(500); }},
  {id: 'exam-not-yet', title: 'Not quite yet', save: 'examReady', why: 'Fewer than 24: practise the words you missed, and take the exam again whenever you’re ready.', run: async () => {
    play(); await wait(100); confirmBox = async () => true; matchWords = async words => new Set(words.slice(0, 8)); STEPS.exam({exam: true}, 'elder'); await wait(500); }},
  {id: 'certificate', title: 'Your certificate', save: 'examPassed', why: 'On the classroom wall, beside the window, once you’ve passed (no writing on it).', run: async () => {
    play(); await wait(500); }},
  {id: 'feast-seats', title: 'The troop at the feast', save: 'feastSeats', why: 'With the exam passed, the old, big and little monkeys sit down at the tables: come to the big tree, and the feast begins.', run: async () => {
    play(); await wait(500); }},
  // the feast, told like the opening: each screen is held where it waits for Next (introClock: just after its caption's
  // time, in scenes.feast; advancedTo: which caption)
  {id: 'feast-food', title: 'The great feast', save: 'feastSeats', why: 'The whole troop round the tables, with everything you brought: 我们有桃子，有蜂蜜，有鱼！', run: async () => {
    play(); await wait(100); storyScene('feast'); introClock = .05; advancedTo = 0; await wait(400); }},
  {id: 'feast-story', title: 'The old monkey’s story', save: 'feastSeats', why: 'The old monkey tells the story of your first days, from the book’s opening: 山上有一个大石头。…', run: async () => {
    play(); await wait(100); storyScene('feast'); introClock = 3.05; advancedTo = 1; await wait(400); }},
  {id: 'feast-happy', title: 'Happy', save: 'feastSeats', why: '小猴子很快乐！ (快乐 in bold green, taught after the scene): the troop hops for joy.', run: async () => {
    play(); await wait(100); storyScene('feast'); introClock = 21.5; advancedTo = 7; await wait(400); }},
  {id: 'feast-sad', title: 'But the king isn’t happy', save: 'feastSeats', why: 'Dusk, alone on a rock: 可是美猴王不快乐。 我们会老…… (We’ll all grow old), told gently.', run: async () => {
    play(); await wait(100); storyScene('feast'); introClock = 27.05; advancedTo = 9; await wait(400); }},
  {id: 'feast-immortals', title: 'Across the sea', save: 'feastSeats', why: 'The old monkey: 海那边有神仙。 神仙不会老！ (immortals, who never grow old), their mountain glowing far off.', run: async () => {
    play(); await wait(100); storyScene('feast'); introClock = 30.05; advancedTo = 10; await wait(400); }},
  {id: 'feast-find', title: 'I’m going to find them!', save: 'feastSeats', why: 'Sunrise: 我要去找神仙！', run: async () => {
    play(); await wait(100); storyScene('feast'); introClock = 36.05; advancedTo = 12; await wait(400); }},
  {id: 'a1-job', title: 'A job around the home', save: 'raftWalk', why: 'The practice plan: once the feast is held, one job a day, a thought bubble over whoever has it: here the hungry monkey, wanting so many bowls, only in Chinese (我要四个碗！).', run: async () => {
    play(); await wait(100); S.clock = {...S.clock, t: 1000, n: 0}; here().raft = 0; S.pos = {place: 'homeGround', x: 18, y: 8, dir: 'right'}; enterPlace('homeGround'); placePlayer(); placeCharacters(); await wait(600); }},
  {id: 'raft-walk', title: 'Down to the shore', save: 'raftWalk', why: 'The big monkey: 我们来做木筏吧！ The old, big and little monkeys follow you down to the shore, where the rest of the troop is waiting.', run: async () => {
    play(); await wait(600); }},
  {id: 'raft-ready', title: 'Your raft', save: 'raftReady', why: 'At the water’s edge, the troop builds your raft (木筏) as you watch, from logs, rope and a pole, and says goodbye: 再见！ 我们等你！', run: async () => {
    play(); await wait(600); }},
  {id: 'sail-away', title: 'Sailing away', save: 'raftReady', why: 'A at your raft: you sail away, the troop waving from the shore: 美猴王坐木筏走了。', run: async () => {
    play(); await wait(100); storyScene('sailAway'); introClock = 6.05; advancedTo = 2; await wait(400); }},
  {id: 'chapter-end', title: 'Chapter 1 complete!', save: 'chapterDone', why: 'The end of chapter 1: how many words you caught, your friends and shells, and what comes next. You’re back on the shore.', run: async () => {
    play(); await wait(100); STEPS.areaEnd(); await wait(500); }},
  {id: 'a2-drift', title: 'Area 2: the raft drifting', save: 'a2landed', why: 'Sailing on: your raft drifts across the sea for days, and washes up on a sandy shore, where there are people.', run: async () => {
    play(); await wait(100); storyScene('drift'); introClock = 7.55; advancedTo = 2; await wait(400); }},
  {id: 'a2-shore', title: 'Area 2: the shore, just landed', save: 'a2landed', why: 'The fishermen ran off into their hut (人): the old one dropped his coat, there on the sand. Just a monkey, the way up to the village is shut.', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-dressed', title: 'Area 2: dressed like a person', save: 'a2dressed', why: 'In the old fisherman’s coat (衣服) and straw hat (帽子): the fishermen come out again, and the way up to the village is open.', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-pier', title: 'Area 2: fishing with the fishermen', save: 'a2pier', why: 'Dressed, you can fish beside the fishermen on their pier: three fish for their basket, each reeled in with questions.', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-shore-path', title: 'Area 2: the path up from the shore', save: 'a2shorePath', why: 'A path of its own up to the village, winding through grass and seaside pines, with long grass beside it where your friends hide.', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-child', title: 'Area 2: the child in the village', save: 'a2child', why: '你是谁？ You fill 我是＿ with 人, and the child laughs: 你不是人！你是猴子！ (不).', run: async () => {
    play(); await wait(100); talk(npc('child')); await wait(500); }},
  {id: 'a2-isit', title: 'Area 2: the child’s game, 是不是？', save: 'a2asking', why: 'A picture of something you know and 这是…吗？, answered 是 (yes) or 不是 (no): understanding a word, never grammar.', run: async () => {
    play(); await wait(100); isItQ({who: speaker('child'), pic: '鱼', said: '鸟'}); await wait(500); }},
  {id: 'a2-isithere', title: 'Area 2: 这是井吗？ on the map', save: 'a2asking', why: 'The practice plan: the village child runs to the real things, points (the gold arrow) and asks 这是井吗？, with a close-up of the real thing in the card, not a picture.', run: async () => {
    play(); await wait(100); S.w['井'] = {lv: 1, due: 0, ok: 0}; S.pos = {place: 'village', x: 22, y: 12, dir: 'up'}; placePlayer(); pointing = {place: 'village', x: 22, y: 11, t0: performance.now()}; await wait(200);
    isItQ({who: speaker('child'), pic: '井', said: '井', crop: mapCrop(22, 11)}); await wait(500); }},
  {id: 'a2-mindstall', title: 'Area 2: minding the stall', save: 'a2town', why: 'The practice plan: the bun seller steps out; a customer asks only in Chinese, 我要两个包子。, and you choose what and how many.', run: async () => {
    play(); await wait(100); S.w['包子'] = {lv: 1, due: 0, ok: 0}; S.w['两'] = {lv: 1, due: 0, ok: 0}; S.pos = {place: 'town', x: 4, y: 10, dir: 'down'}; placePlayer(); takeCard(['包子', '米饭'], AREA.stalls.buns.ask); await wait(500); }},
  {id: 'a2-asking', title: 'Area 2: asking what something is', save: 'a2asking', why: 'Face something that sparkles with a person near, and A says Ask: your monkey asks 这是什么？, and they tell you.', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-knock', title: 'Area 2: knocking at the gate', save: 'a2knock', why: 'Once you know 门, A at the gate in the white wall knocks: 谁啊？ (Who is it?), and you say 我！', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-hens', title: 'Area 2: the hens are out!', save: 'a2hens', why: 'The yard’s gate was left open: four hens are loose about the village. Catch each (a question) and carry it back.', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-lane', title: 'Area 2: the country lane', save: 'a2lane', why: 'Between bamboo groves, from the village to the fields: a brook with stepping stones over to a quiet corner of long grass, a traveller who says hello.', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-fields', title: 'Area 2: the fields', save: 'a2fields', why: 'Birds eating the farmer’s rice: shoo them off (看, 你看！鸟！). The water buffalo, and the dog guarding the road.', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-high-road', title: 'Area 2: the high road', save: 'a2highRoad', why: 'Wide and busy, from the fields to the town: a peddler with his cart (A: buy), travellers, an old tree and a well to rest by.', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-town', title: 'Area 2: the market town', save: 'a2town', why: 'White walls and dark tiles along a flagstone street: the teahouse with its 茶 flag, the school with its 学校 board, the market’s stalls.', run: async () => {
    play(); await wait(600); }},
  {id: 'part', title: 'A part of the story begins', save: 'rocksGone', why: 'Flower Fruit Mountain’s story in parts, too: as each begins, its card says what it’s about. Here, the rocks have rolled away: Part 2, up the river.', run: async () => {
    play(); await wait(100); here().part = 0; partsCheck(); await wait(400); }},
  {id: 'tasks-journey', title: 'Tasks: your journey', save: 'journey', why: 'At the top, where the story is going and the part you’re in; then the story’s tasks first, ★, and the rest under Also. Chapter 1, getting ready for the feast.', run: async () => {
    play(); await wait(100); here().part = PARTS.findIndex(p => p.id === 'feast'); tasksPage(() => closeCard()); await wait(400); }},
  {id: 'tasks-where', title: 'Tasks: where each one is', save: 'a2hensShore', why: 'Down on the shore, with the hens still loose in the village: under each task done somewhere else, a red pin and the place.', run: async () => {
    play(); await wait(100); tasksPage(() => closeCard()); await wait(400); }},
  {id: 'a2-who-knows', title: 'Tasks: who knows?', save: 'a2whoKnows', why: 'The human world’s purpose: help people, and ask them where the immortals are. A face each, ticked once asked (4 of 8 here, in the town), and a ? for the one who knows. Tap a face to see who it is.', run: async () => {
    play(); await wait(100); tasksPage(() => closeCard()); await wait(200); sheet.querySelectorAll('.whoknows .face')[4].click(); await wait(300); }},
  {id: 'a2-friends-people', title: 'Friends: people', save: 'a2whoKnows', why: 'The people you’ve helped and asked are your friends too, under People.', run: async () => {
    play(); await wait(100); friendsPage(() => closeCard()); await wait(400); }},
  {id: 'a2-part', title: 'A part of the story begins', save: 'a2child', why: 'Each part of the story has a card as it begins, saying what it’s about: here, Part 2, learning to talk. The first, as you land, says why you’re here: to find an immortal.', run: async () => {
    play(); await wait(100); here().part = 0; partsCheck(); await wait(400); }},
  {id: 'a2-tasks', title: 'Tasks: your journey', save: 'a2asking', why: 'At the top, your journey’s goal and the part you’re in, with what you’re doing in it; then the story’s main task, ★, and the rest under Also.', run: async () => {
    play(); await wait(100); here().part = 1; tasksPage(() => closeCard()); await wait(400); }},
  {id: 'a2-eat', title: 'Eating a meal', save: 'a2asking', why: 'A meal, such as the granny’s bowl of rice, is eaten there and then, not carried: your monkey munches it, steam rising, hearts as you finish, and your health is full. Snacks (零食) are what goes in your bag.', run: async () => {
    play(); await wait(100); pl.eating = {w: '米饭', t0: performance.now() - 1050}; await wait(80); }},
  {id: 'a2-stall', title: 'Area 2: a stall, in coins', save: 'a2town', why: 'The fruit stall: 你要买什么？ (买). What you have, in coins (🪙), and each thing’s price.', run: async () => {
    play(); await wait(100); shop(speaker('fruitSeller'), SHOPS.fruit); await wait(100); next(); await wait(500); }},
  {id: 'a2-years', title: 'Area 2: years go by', save: 'a2harbour', why: 'You live among people for years, learning to talk like them, through the seasons. But nobody knows where the immortals are.', run: async () => {
    play(); await wait(100); storyScene('yearsPass'); introClock = 4.05; advancedTo = 1; await wait(400); }},
  {id: 'a2-canal', title: 'Area 2: the canal path', save: 'a2canal', why: 'From the town down to the harbour, along the canal under willows: an angler, a little bridge, long grass.', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-town-later', title: 'Area 2: the town, years later', save: 'a2townLater', why: 'After the years go by: the school’s children grown up (one sells kites at a new stall), two new little pupils, the teacher’s hair gone grey.', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-later-card', title: 'Area 2: “many years later”', save: 'a2townLater', why: 'A card for a jump in time, after the years in the town: 很多年以后…… over the sun and moon going round and round.', run: async () => {
    play(); await wait(100); storyScene('manyYearsLater'); introClock = 2.5; advancedTo = 0; await wait(400); }},
  {id: 'a2-docker', title: 'Area 2: loading the boat', save: 'a2docker', why: 'Waiting for the wind, you help the docker: face a sack and press A to lift it (a question), and carry it down to the boat. Four of them.', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-sack', title: 'Area 2: a sack over your head', save: 'a2docker', why: 'Each sack: your monkey heaves it up off the pile and over its head, in both paws, and carries it down the pier to the boat, the sack over its head as it walks. Here, carrying one.', run: async () => {
    play(); await wait(300); closeMessage(); here().lifted = 'sack'; pl.dir = 'right'; await wait(150); }},
  {id: 'a2-onboat', title: 'Area 2: sacks on the boat', save: 'a2docker', why: 'At the boat (from the end of the pier, facing it), A puts the sack down on its deck, where it stays: the sacks pile up there, two by its bow, one on top, and one behind the mast. Here, three on it, and putting down the fourth.', run: async () => {
    play(); await wait(300); closeMessage(); here().cargo = 1; here().picked.cargo = Array(3).fill('harbour:18,15'); refreshMap(); here().lifted = 'sack';
    S.pos = {place: PLACE, x: 17, y: 15, dir: 'right'}; placePlayer(); busy = true; (async () => { for (;;){ here().lifted = 'sack'; await STEPS.putDown({putDown: 'sack'}); } })(); await wait(300); }},
  {id: 'a2-harbour', title: 'Area 2: the harbour', save: 'a2harbour', why: 'The boatman, by his big boat: 今天没有风。 (风). Once you’ve practised, the wind comes, and he takes you across for your fare.', run: async () => {
    play(); await wait(600); }},
  {id: 'a2-crossing', title: 'Area 2: crossing the western sea', save: 'a2harbour', why: 'The wind in the sail, the town falling behind, then mountains ahead.', run: async () => {
    play(); await wait(100); storyScene('crossSea'); introClock = 8.05; advancedTo = 2; await wait(400); }},
  {id: 'c1-chapter', title: 'Chapter 3: the teacher’s mountain', save: 'a2far', why: 'The woodcutter’s song (歌) tells you the immortal lives up on the mountain: Chapter 2 ends, and Chapter 3 begins.', run: async () => {
    play(); await wait(100); STEPS.chapter({chapter: 1}); await wait(500); }},
  {id: 'c1-foot', title: 'Chapter 3: the foot of the mountain', save: 'c1foot', why: 'Pines, a rushing stream to cross by stepping stones, and the woodcutter’s hut, where he asks for things only in Chinese: wood, water, stones.', run: async () => {
    play(); await wait(600); }},
  {id: 'c1-fetch', title: 'Fetching by word', save: 'c1foot', why: 'The woodcutter asks only in Chinese, its English hidden (我要三块木头。): you go and pick up what he says, as many as he says, and bring it back.', run: async () => {
    play(); await wait(100); talk(npc('woodcutter')); await wait(600); }},
  {id: 'c1-howmany', title: 'How many to pick up?', save: 'c1foot', why: 'At the woodpile (or the pebbles), choose how many to pick up: 一 to 五, each with its pinyin. Then take them to the woodcutter.', run: async () => {
    play(); await wait(100); howManyCard('木头'); await wait(400); }},
  {id: 'c1-cliff', title: 'Chapter 3: the cliff road', save: 'c1cliff', why: 'Planks bolted up the cliff over a sea of clouds (云): gusts of wind blow across the walkway (wait for them to drop), and loose planks hang by chains to hop.', run: async () => {
    play(); await wait(1200); }},
  {id: 'c1-chain', title: 'The chain and the crane', save: 'c1chain', why: 'A chain hangs down the sheer face: A to climb it, a question a pull. A crane (鹤) stands by the pool where the stream runs over the ledge.', run: async () => {
    play(); await wait(600); }},
  {id: 'c1-pillars', title: 'Chapter 3: the stone pillars', save: 'c1pillars', why: 'Chain bridges between the pillars, mist rolling in now and then; peach trees; the mountain’s tablet (灵台方寸山) and the cave’s stone door (斜月三星洞).', run: async () => {
    play(); await wait(600); }},
  {id: 'c1-cave', title: 'Chapter 3: the cave', save: 'c1cave', why: 'Through the stone doors: a great hollow in the mountain, open to the sky. The hall, the pupils’ rooms in the rock, the master’s back door, a spring and its pool, peaches, leaves to sweep. The master: 我是你的师父。 (师父) 你叫什么名字？ (名字)', run: async () => {
    play(); await wait(600); }},
  {id: 'c1-spy', title: 'I spy', save: 'c1named', why: 'A pupil says what she sees, only in Chinese (我看见水！), and you walk to it and press A. Each one found counts as a question answered.', run: async () => {
    play(); await wait(100); talk(npc('spyPupil')); await wait(300); next(); await wait(500); }},
  {id: 'c1-sweep', title: 'Sweeping the leaves', save: 'c1sweep', why: 'The senior pupil’s first chore (扫): your monkey sweeps each heap of fallen leaves, the broom in both paws, its twigs on the ground in front, three strokes from side to side, the leaves flying off it, and the heap’s gone. Here, sweeping on and on.', run: async () => {
    play(); await wait(300); closeMessage(); busy = true; (async () => { for (;;) await STEPS.sweep({sweep: 'leaves'}); })(); await wait(560); }},
  {id: 'c1-buckets', title: 'How many buckets?', save: 'c1fill', why: 'The senior pupil wants 三桶水 (said only in Chinese). At the pool, A once asks how many 桶 (buckets) of 水 (water) you want to fill, 一 to 五 (6 November 2026, after playing it: one at a time, it wasn’t clear what to do); then your monkey fills them one after another, counted aloud. A chopping block asks the same for his logs.', run: async () => {
    play(); await wait(300); closeMessage(); interact(...facing()); await wait(500); }},
  {id: 'c1-fill', title: 'Filling the bucket', save: 'c1fill', why: 'Water from the pool (水, in a bucket, 桶): your monkey steps up to the water’s edge holding the bucket out, dips it in, a little splash and ripples round it, lifts it out full and dripping, and steps back carrying it at its side. Here, filling it again and again, the bucket in the water.', run: async () => {
    play(); await wait(300); closeMessage(); busy = true; (async () => { for (;;) await STEPS.dip({dip: '水'}); })(); await wait(460); }},
  {id: 'c1-chop', title: 'Chopping the wood', save: 'c1chop', why: 'Wood for the kitchen (木头): your monkey raises the axe (斧头) over its hat in both paws and brings it down on the chopping block, twice, chips flying, then picks the wood up. Here, chopping again and again, the axe raised.', run: async () => {
    play(); await wait(300); closeMessage(); busy = true; (async () => { for (;;){ await STEPS.hit({hit: 'wood', with: '斧头', times: 2}); await pickUpAct('木头'); } })(); await wait(130); }},
  {id: 'c1-peach', title: 'Picking a peach', save: 'c1peach', why: 'A at a fruit tree: your monkey goes up on tiptoe, an arm up into its branches, the tree shakes, and a peach drops into its paw; then it holds it up, and it’s in your bag. Here, picking again and again, the peach dropping.', run: async () => {
    play(); await wait(300); closeMessage(); busy = true; (async () => { for (;;){ pickedHere.clear(); await pickUpAct('桃子'); } })(); await wait(380); }},
  {id: 'c1-spring', title: 'The master’s year: spring', save: 'c1spring', why: 'A whole year in the cave, a season at a time, each with its own jobs and the master’s class (7 November 2026). Spring: blossom on the trees, petals drifting down, and your own little peach tree to look after.', run: async () => {
    play(); await wait(400); closeMessage(); await wait(400); }},
  {id: 'c1-summer', title: 'Summer in the cave', save: 'c1summer', why: 'Summer: everything green and lush, a shower now and then; the pupils bathing in the pool, herbs (药) to gather on the pillars, and sparring.', run: async () => {
    play(); await wait(400); closeMessage(); await wait(400); }},
  {id: 'c1-autumn', title: 'Autumn in the cave', save: 'c1autumn', why: 'Autumn: gold and red leaves falling, heaps of them to sweep (扫), firewood to chop, and writing practice: your name on your door.', run: async () => {
    play(); await wait(400); closeMessage(); await wait(400); }},
  {id: 'c1-poles', title: 'Plum-blossom poles', save: 'c1named', why: 'The practice plan: the pupils’ kung fu poles, 梅花桩, in the cave’s east yard. Hopped as stepping stones are: hear a number from eleven to twenty, and hop onto the pole with it; a wrong one wobbles, and you hop back down. Five hops, and the pupils cheer.', run: async () => {
    play(); await wait(100); S.pos = {place: 'cave', x: 23, y: 8, dir: 'down'}; enterPlace('cave'); placePlayer(); placeCharacters(); await wait(500); clearMessage(); await wait(100); }},
  {id: 'c1-winter', title: 'Winter in the cave', save: 'c1winter', why: 'Winter: snow on everything but the swept paving, snow falling, footprints behind you that fill in again as the seconds pass. It’s cold (冷): wood for the fire.', run: async () => {
    play(); await wait(400); closeMessage(); held = 'down'; await wait(1000); held = null; await wait(250); }},
  {id: 'c1-count-on', title: 'The master’s class: counting on', save: 'c1named', why: 'Spring’s class: ten sticks tied into a bundle, 十, then a stick more at a time, A for each, as the master counts on: 十一, 十二… to 二十, two bundles.', run: async () => {
    play(); await wait(100); countOn(); await wait(1200); }},
  {id: 'c1-face', title: 'The master’s class: which way?', save: 'c1spar', why: 'Summer’s and autumn’s classes: the master says which way (看北边！), and you turn with the D-pad to face it, your monkey turning in the speech box too, and press A.', run: async () => {
    play(); await wait(100); faceQ('master', 'lookNorth', '北边', {check: true}); await wait(500); }},
  {id: 'c1-spar', title: 'Sparring with a pupil', save: 'c1spar', why: 'A friendly match in the courtyard (比武): a battle with no running away, its backdrop the cave’s courtyard, and in winter the big match, under snow.', run: async () => {
    play(); await wait(100); battle('spar', {retry: true}); await wait(600); }},
  {id: 'c1-write', title: 'Writing practice', save: 'c1autumn', why: 'Autumn: the master has you write your name, 孙悟空, one character at a time, each stroke drawn in order with a brush; then it’s on the plaque over your door.', run: async () => {
    play(); await wait(100); writeCard('孙悟空', {py: 'sūn wù kōng', label: 'Writing practice'}); await wait(2600); }},
  {id: 'c1-fire', title: 'The fire, in winter', save: 'c1fire', why: 'You lay the wood and light the brazier (火): flames flickering, sparks, a warm glow, and the pupils come and stand round it to warm up.', run: async () => {
    play(); await wait(400); closeMessage(); await wait(400); }},
  {id: 'c1-snowball', title: 'A snowball fight', save: 'c1fire', why: 'A pupil wants a snowball fight (打雪仗), first to three hits. Your throw: a word question, and right, your snowball hits; their throw: hear a word and pick it to duck.', run: async () => {
    play(); await wait(100); snowballFight('pupil4'); await wait(500); }},
  {id: 'c1-snowball-hit', title: 'A snowball fight: a hit!', save: 'c1fire', why: 'Right: your snowball flies across and bursts on them, Splat!, and a snowball fills a circle on their plate.', run: async () => {
    play(); await wait(100); const pq = pictureQ; pictureQ = o => { pictureQ = pq; setTimeout(() => click(`.opt[data-i="${o.answerIdx}"]`), 300); return pq(o); }; snowballFight('pupil4'); await wait(1500); }},
  {id: 'c1-snowman', title: 'A snowman', save: 'c1snowman', why: 'A pupil builds a snowman (雪人) with you, a ball at a time as you watch, then its face, stick arms and a red scarf.', run: async () => {
    play(); await wait(400); closeMessage(); await wait(400); }},
  {id: 'c1-trip-town', title: 'Down to the town in the snow', save: 'c1trip', why: 'No fruit grows up the mountain in winter: the senior pupil sends you down for rice (米) and fish. The human world under snow, and children who want snowball fights on the way.', run: async () => {
    play(); await wait(400); closeMessage(); await wait(400); }},
  {id: 'c1-snowball-town', title: 'A snowball fight in the town', save: 'c1trip', why: 'Out in the human world: snowy fields and houses behind it.', run: async () => {
    play(); await wait(100); snowballFight('snowKid1'); await wait(500); }},
  {id: 'c1-trip-shore', title: 'The boatman, in the snow', save: 'c1tripShore', why: 'Rice and fish bought for the cave: the boatman waits by the snowy pier to take you back across the sea.', run: async () => {
    play(); await wait(400); closeMessage(); await wait(400); }},
  {id: 'c1-basket', title: 'Hauled up in the basket', save: 'c1basket', why: 'At the foot of the mountain, the pupils let a basket down on a rope for you and the sacks: up the cliffs you go, past the clouds.', run: async () => {
    play(); await wait(100); storyScene('basketUp'); introClock = 3.5; advancedTo = 0; await wait(400); }},
  {id: 'c1-new-year', title: 'New Year’s Eve', save: 'c1newYear', why: 'The last night of the year: red lanterns by the hall, the New Year’s Eve dinner set out, and the master waiting: 新年快乐！', run: async () => {
    play(); await wait(400); closeMessage(); await wait(400); }},
  {id: 'hit-pine', title: 'Swinging your stick', save: 'pineWood', why: 'A at a dead pine, or the cracked rock: your monkey raises its stick over its head in both paws and brings it down, a swoosh from the side, chips flying (the broadsword the same, once it’s yours; and the little monkeys in training, in their own colours). Here, swinging again and again, the stick raised.', run: async () => {
    play(); await wait(300); closeMessage(); busy = true; pl.dir = 'right'; (async () => { for (;;) await STEPS.hit({hit: 'wood'}); })(); await wait(120); }},
  {id: 'pick-grass', title: 'Crouching for grass', save: 'cowGrass', why: 'Picking something up off the ground (or out of the water): your monkey crouches low, both arms reaching forward to it on the ground in front, then stands and holds it up over its head. Here, picking the fresh grass again and again, crouching.', run: async () => {
    play(); await wait(300); closeMessage(); busy = true; (async () => { for (;;) await pickUpAct('草'); })(); await wait(250); }},
  {id: 'pick-honey', title: 'Leaning into the hive', save: 'hive', why: 'Taking something out of what it’s in, such as honey from the hive or wood from the woodpile: your monkey leans into it, both paws in, and it comes out in them; then it holds it up over its head. Here, taking honey again and again, leaning in.', run: async () => {
    play(); await wait(300); closeMessage(); busy = true; (async () => { for (;;) await pickUpAct('蜂蜜'); })(); await wait(320); }},
  {id: 'c1-years', title: 'Seven years in the cave', save: 'c1named', why: 'After the chores and the master’s lecture: the seasons going round, a peach tree growing up, you sweeping, and 七年以后…', run: async () => {
    play(); await wait(100); storyScene('caveYears'); introClock = 6.5; advancedTo = 1; await wait(400); }},
  {id: 'c1-grown', title: 'The cave, seven years later', save: 'c1grown', why: 'The saplings grown into peach trees, new little pupils who call you 师兄. The master’s riddle next: three taps on your head (头).', run: async () => {
    play(); await wait(600); }},
  {id: 'c1-night', title: 'The cave at night', save: 'c1night', why: 'The third watch of the night (晚上): a slanting moon shining in the pool (月亮), three stars over the master’s back door (星星), which stands open, lamplight inside, and in.', run: async () => {
    play(); await wait(600); }},
  {id: 'c1-room', title: 'The master’s room', save: 'c1room', why: 'Behind his back door, at night: 我教你变。 (变) Changing into things, the chapter’s big idea.', run: async () => {
    play(); await wait(600); }},
  {id: 'c1-change', title: 'Changing into something (变)', save: 'c1fly', why: 'You hear what to change into, choose its picture, and turn into it on the map, in a puff of smoke: here, a pine tree (松树).', run: async () => {
    play(); await wait(100); pl.form = '松树'; await wait(500); }},
  {id: 'c1-somersault', title: 'The cloud somersault (飞)', save: 'c1fly', why: 'The master teaches you to fly: one leap onto a cloud, a somersault, and you’re away. From then on you can fly by cloud from the map.', run: async () => {
    play(); await wait(100); storyScene('somersault'); introClock = 2; advancedTo = 0; await wait(400); }},
  {id: 'c1-fly-map', title: 'Flying by cloud, from the map', save: 'c1fly', why: 'A place you’ve been, on your map: Fly here takes you there by cloud.', run: async () => {
    play(); await wait(100); here().visited = [...new Set([...(here().visited || []), 'shore', 'cave'])]; closeUp('shore'); await wait(500); }},
  {id: 'c1-fly-home', title: 'Flying home', save: 'c1home', why: 'Sent home (回家): over the sea on your cloud, Flower Fruit Mountain coming up ahead.', run: async () => {
    play(); await wait(100); storyScene('flyHome'); introClock = 9; advancedTo = 2; await wait(400); }},
  {id: 'c2-home', title: 'Home, twenty years on', save: 'c2home', why: 'Chapter 4: by your stone in the meadow. Your old friend the little monkey, grown up, is crying; the troop is hiding (a bush sparkles).', run: async () => {
    play(); await wait(500); }},
  {id: 'c2-home-ground', title: 'The home ground, robbed', save: 'c2news', why: 'As you left it, twenty years on: the school, garden and pen, the troop greyer; the feast’s tables bare; three little demons (妖怪) on the path.', run: async () => {
    play(); await wait(500); }},
  {id: 'c2-demon', title: 'A little demon (妖怪)', save: 'c2news', why: 'Battles come back in Chapter 4: your stick, and a little demon from the long grass.', run: async () => {
    play(); await wait(100); battle('demon'); await wait(700); }},
  {id: 'c2-lair', title: 'The demon’s mountain', save: 'c2lair', why: 'Far to the north: ash, dry grass full of little demons, dead trees burnt black and gnarled; at the top, the cages, torches (火), the cave, 水脏洞, and the little demons’ cart.', run: async () => {
    play(); await wait(500); }},
  {id: 'c2-cages', title: 'The cages (笼子)', save: 'c2cages', why: 'Two little monkeys set free with the guard’s key (钥匙), three still locked in, sparkling.', run: async () => {
    play(); await wait(500); }},
  {id: 'c2-unlock', title: 'Unlocking a cage', save: 'c2cages', why: 'Your monkey steps up to the cage and reaches out, the guard’s key (钥匙) from its paw into the lock, turned (its bow edge on), click, the lock off, and it steps back as the door creaks open, the little monkey inside looking out; then it jumps out. Here, opening it again and again, the key in the lock.', run: async () => {
    play(); await wait(300); closeMessage(); busy = true; (async () => { for (;;) await STEPS.unlock({unlock: '钥匙'}); })(); await wait(300); }},
  {id: 'c2-cart', title: 'The troop’s things, on a cart', save: 'c2cart', why: 'Once the little monkeys are free: the little demons’ cart, piled with the troop’s things (车, sparkling till you know it), and the little demon guarding it, a ! over it, to fight you for it, with no running away.', run: async () => {
    play(); await wait(500); }},
  {id: 'c2-pull', title: 'Pulling the cart (车)', save: 'c2pull', why: 'Its guard beaten, you pull the cart back to the little monkeys: it rolls along behind you, its wheel turning, its shafts out to your paws, its leg tucked up.', run: async () => {
    play(); await wait(400); closeMessage(); held = 'left'; await wait(650); }},
  {id: 'c2-king-out', title: 'Out comes the Demon of Havoc', save: 'c2kingOut', why: 'The cart back by the little monkeys: the ground shakes, his little demons run in, and he comes down out of his cave towards you, a heavy step at a time, on the screen (it was off it).', run: async () => {
    play(); await wait(300); closeMessage(); STEPS.walk({walk: 'king', from: [14, 3], to: 'you', ms: 420, stomp: true}); await wait(1500); }},
  {id: 'c2-king', title: 'The Demon of Havoc', save: 'c2king', why: 'His name across the screen as the fight begins: a name, 混世魔王 Hùnshì Mówáng, not a word to catch.', run: async () => {
    play(); await wait(100); battle('king'); await wait(1100); }},
  {id: 'c2-king-fight', title: 'The Demon of Havoc: the fight', save: 'c2king', why: 'A boss fight as the bear’s: his health across the top, and what he says, aloud.', run: async () => {
    play(); await wait(100); battle('king'); await wait(3600); }},
  {id: 'c2-hair-trick', title: 'The hair trick (毛)', save: 'c2king', why: 'Halfway through the fight: your hairs, blown and 变！, turn into little monkeys, who swarm him till he drops his broadsword.', run: async () => {
    play(); await wait(100); storyScene('hairTrick'); introClock = 5; advancedTo = 1; await wait(400); }},
  {id: 'c2-wind-home', title: 'A wind carries everyone home', save: 'c2end', why: 'As in the book: a wind, swirling, carries you, the little monkeys and the cart of the troop’s things home over the sea, Flower Fruit Mountain coming up ahead.', run: async () => {
    play(); await wait(100); storyScene('windHome'); introClock = 9; advancedTo = 2; await wait(400); }},
  {id: 'c2-unload', title: 'Unloading the cart', save: 'c2unload', why: 'Home, the cart by the feast’s tables: the bowls and peaches back on the big table already. The hungry monkey wants each thing off the cart, only in Chinese: you take it off, carry it over your head and put it down on its table.', run: async () => {
    play(); await wait(500); closeMessage(); }},
  {id: 'c2-take', title: 'What does she want?', save: 'c2unload', why: 'A at the cart: what’s still on it, their pictures and characters, as in a listening question (she said it only in Chinese). The wrong one, and she says 不对。 and asks again.', run: async () => {
    play(); await wait(300); closeMessage(); takeCard(['苹果', '蜂蜜', '牛奶'], AREA.unloading.take); await wait(300); }},
  {id: 'c2-home-again', title: 'Home with the little ones', save: 'c2end', why: 'Each little one with its mother, everything back on the feast’s tables, the broadsword (刀) in your hand.', run: async () => {
    play(); await wait(500); }},
  {id: 'evening', title: 'Evening', save: 'dayNight', why: 'The day goes round (decided 7 November 2026): about 15 minutes of day on the map, the light warming to evening as the sun goes down.', run: async () => {
    play(); await wait(200); S.clock.t = DAY_MS * .71; await wait(400); }},
  {id: 'night', title: 'Night at the home ground', save: 'dayNight', why: 'About 5 minutes of night: dark blue you can still see through, fireflies, and a moon in the screen’s top right corner (a sun by day). The troop has gone to bed in the Water Curtain Cave; anyone with a ! or ? stays up.', run: async () => {
    play(); await wait(200); S.clock.t = DAY_MS * .8; placedIn = null; placeCharacters(); await wait(500); }},
  {id: 'night-water', title: 'The night sky, in the water', save: 'dayNight', why: 'The moon and stars aren’t painted over the map: you see them where you would from above, in the water. The moon lies in the pond, stars twinkle in it and in the stream. And your health, in the top left corner, only when it matters: a small bar for a few seconds after it changes, and all the while it’s low (here, 14 of 50), its heart beating.', run: async () => {
    play(); await wait(200); S.clock.t = DAY_MS * .8; placedIn = null; placeCharacters(); pl.x = 21; pl.y = 14; pl.px = pl.x * T; pl.py = pl.y * T; pl.dir = 'down'; S.health = 14; updateHUD(); await wait(500); }},
  {id: 'night-sheep', title: 'The sheep asleep', save: 'dayNight', why: 'Day animals sleep at night where they live (decided 8 November 2026, the polish plan): the sheep curled up at the foot of the cliffs, little Zs drifting up; A says it’s fast asleep. Night animals come out instead.', run: async () => {
    play(); await wait(200); S.w['动物'] = S.w['动物'] || {lv: 1, due: 0, ok: 0}; S.pos = {place: 'meadow', x: 5, y: 16, dir: 'down'}; placePlayer(); S.clock.t = DAY_MS * .8; placedIn = null; placeCharacters(); await wait(500); }},
  {id: 'night-bat', title: 'A bat over the stream', save: 'dayNight', why: 'New night animals (decided 8 November 2026, the polish plan): a bat flits over the home ground’s stream after dark; by day it hangs asleep in the Water Curtain Cave.', run: async () => {
    play(); await wait(200); S.w['动物'] = S.w['动物'] || {lv: 1, due: 0, ok: 0}; S.pos = {place: 'homeGround', x: 19, y: 17, dir: 'down'}; placePlayer(); S.clock.t = DAY_MS * .8; placedIn = null; placeCharacters(); await wait(500); }},
  {id: 'night-fireflies', title: 'Fireflies by the river', save: 'dayNight', why: 'Five fireflies to find in the riverside’s long grass after dark, counted as you find them, as the bees are; each one you’ve made friends with glows over the grass.', run: async () => {
    play(); await wait(200); S.w['动物'] = S.w['动物'] || {lv: 1, due: 0, ok: 0}; S.pos = {place: 'riverside', x: 10, y: 6, dir: 'down'}; placePlayer(); here().out = {firefly: [[9, 8, 1], [11, 9, 1]]}; here().fireflyFriends = 2; S.clock.t = DAY_MS * .8; placedIn = null; placeCharacters(); await wait(500); }},
  {id: 'night-market', title: 'The night market', save: 'a2town', why: 'At night in the town: a moth (飞蛾) round the bun stall’s lamp, bats flitting round the lanterns, and the stall frying stinky tofu (臭豆腐).', run: async () => {
    play(); await wait(200); S.w['晚上'] = {lv: 1, due: 0, ok: 0}; S.pos = {place: 'town', x: 6, y: 11, dir: 'up'}; placePlayer(); S.clock.t = DAY_MS * .8; clockSeen = 'n'; placedIn = null; placeCharacters(); await wait(500); }},
  {id: 'battle-weasel', title: 'A weasel at night', save: 'fighting', why: 'A night creature to fight (decided 8 November 2026, the polish plan): 黄鼠狼, the weasel, only out after dark, in the long grass. Its first meeting teaches its name: 黄 yellow + 鼠 mouse + 狼 wolf.', run: async () => {
    play(); await wait(100); S.w['黄鼠狼'] = {lv: 1, due: 0, ok: 0}; battle('weasel'); await wait(1200); }},
  // the old monkey's scroll (decided 8 November 2026, the polish plan): given as he checks your first words, faded pictures
  // that come back as you catch words, a red seal and a present for a full page, what's still to find on the map, your
  // friends at the feast and the party, and how full your scroll is on your game's card
  {id: 'scroll-given', title: 'The old monkey’s scroll', save: 'middle', why: 'As he checks your first words, the old monkey gives you a very old scroll: everything on the mountain drawn in it long ago, its pictures faded. Your words are the first to come back, one after another.', run: async () => {
    play(); await wait(100); S.scroll.has = false; scrollGiven('elder'); await wait(4200); }},
  {id: 'scroll-faded', title: 'Word Scroll: faded pictures', save: 'middle', why: 'In the old monkey’s scroll, a word you haven’t caught shows its picture faded, till you catch it.', run: async () => {
    play(); await wait(100); S.scroll.has = true; openScroll(() => closeCard(), 0, 'animals'); await wait(300); }},
  {id: 'scroll-seal', title: 'A full page sealed', save: 'feastTable', why: 'A full page of your scroll: the old monkey stamps it with his red seal, 好 (good), and gives you something for it (something to wear for a big page, a snack, or shells).', run: async () => {
    play(); await wait(100); S.scroll.has = true; sealCard(scrollPages().find(p => p.cat === 'numbers'), 'elder'); await wait(1300); }},
  {id: 'scroll-sealed', title: 'Word Scroll: a sealed page', save: 'feastTable', why: 'A page with its red seal. A full page not sealed yet says who to show it to.', run: async () => {
    play(); await wait(100); S.scroll.has = true; S.scroll.sealed = ['1:numbers']; openScroll(() => closeCard(), 0, 'numbers'); await wait(300); }},
  {id: 'map-close-tofind', title: 'The map: still to find here', save: 'feastTable', why: 'A close-up says how many words are still to find there, with a sun or a moon for those out only by day or at night.', run: async () => {
    play(); await wait(100); S.w['地图'] = {lv: 1, ok: 0}; here().visited = [...new Set([...(here().visited || []), 'meadow', 'homeGround'])]; closeUp('meadow'); await wait(500); }},
  {id: 'feast-friends', title: 'Your friends at the feast', save: 'feastSeats', why: 'Every animal you’ve made friends with comes to the feast, round the tables: the more friends, the bigger the feast.', run: async () => {
    play(); await wait(100); S.friends = [...new Set([...S.friends, 'rabbit', 'sheep', 'squirrel', 'goat', 'deer', 'fox', 'bee', 'butterfly', 'owl', 'mouse', 'turtle', 'duck', 'frog', 'cow'])]; storyScene('feast'); introClock = 3.05; advancedTo = 1; await wait(400); }},
  {id: 'party-friends', title: 'The party at home', save: 'c2end', why: 'Once everything’s back on the feast’s tables: the troop, the little ones you set free, and all your friends, here and from home long ago.', run: async () => {
    play(); await wait(100); S.friends = [...new Set([...S.friends, 'rabbit', 'sheep', 'squirrel', 'deer', 'dog', 'cat', 'goose', 'crane', 'moth'])]; storyScene('party'); introClock = .05; advancedTo = 0; await wait(500); }},
  {id: 'slot-scroll', title: 'Your game’s card', save: 'feastTable', why: 'How full your scroll is, each area’s, with a gold seal for an area whose words you’ve all found.', run: async () => {
    play(); await wait(100); slotCard(SLOT); await wait(300); }},
  {id: 'night-cave', title: 'The troop asleep', save: 'nightCave', why: 'At night the troop sleeps in the Water Curtain Cave, as in the book: in its stone beds, and curled up on its floor, little Zs floating up. The beds at each end are left for you.', run: async () => {
    play(); await wait(200); S.clock.t = DAY_MS * .8; placedIn = null; placeCharacters(); await wait(500); }},
  {id: 'bedtime', title: 'Time for bed', save: 'nightCave', why: 'A at a free bed: first the day’s recap, the words you caught today to tap and hear, the questions you answered and your new friends; a quick review of today’s words if you like; then you sleep till morning.', run: async () => {
    play(); await wait(200); Object.assign(S.clock, {t: DAY_MS * .8, turn0: (S.turn || 0) - 14, caught: ['晚上', '雨']}); placedIn = null; placeCharacters(); interact(1, 1); await wait(500); }},
  {id: 'rain', title: 'Rain', save: 'dayNight', why: 'Once a day, for a minute or two, it rains outdoors: the sky darker, streaks and splashes, and rings spreading on the water (light rain here: a few small ones). The first time teaches 雨 (下雨了！ It’s raining!).', run: async () => {
    play(); await wait(200); S.clock.t = RAIN_AT(S.clock.n) * DAY_MS + RAIN_MS / 2; await wait(500); }},
  {id: 'rain-heavy', title: 'Heavy rain, on the pond', save: 'dayNight', why: 'Some days it pours: many more rings on the water, bigger and brighter, each with a little splash as its drop lands. The ground’s splashes stay on the ground. Tap the sun in the corner: Daytime, and how long till night falls.', run: async () => {
    play(); await wait(200); let n = S.clock.n || 0; while (!heavyDay(n)) n++; S.clock.n = n; S.w['雨'] = S.w['雨'] || {lv: 1, due: 0, ok: 0}; S.clock.caught = []; S.clock.t = RAIN_AT(n) * DAY_MS + RAIN_MS / 2;
    pl.x = 21; pl.y = 14; pl.px = pl.x * T; pl.py = pl.y * T; pl.dir = 'down'; await wait(500); }},
  {id: 'night-village', title: 'The village at night', save: 'a2knock', why: 'The human world’s streets are quieter at night: people go home, their windows lit; the night market, the teahouse and the boatman stay up, and anyone with a ! or ?.', run: async () => {
    play(); await wait(200); S.pos = {place: 'village', x: 22, y: 6, dir: 'down'}; placePlayer(); S.clock.t = DAY_MS * .8; placedIn = null; placeCharacters(); await wait(500); }},
  {id: 'c2-autumn', title: 'Home in autumn', save: 'c2end', why: 'Back on Flower Fruit Mountain in Chapter 4, it’s autumn: red and gold leaves, golden grass, leaves drifting down, so it feels different from Area 1.', run: async () => {
    play(); await wait(500); }},
  {id: 'c2-autumn-edges', title: 'Home in autumn: the cliffs’ edges', save: 'c2hill', why: 'Everything green and growing turns, not only the ground between: the grass at the cliffs’ lips and feet, the tufts on the rock, the corners of the steps and the lichen on the lookout’s stone, gold; the cliffs’ shadows brown, never green on the golden grass.', run: async () => {
    play(); await wait(500); }},
  {id: 'c2-autumn-lookout', title: 'The view from the lookout, in autumn', save: 'c2hill', why: 'The view in the season the place is in: the hillside golden, its trees red, orange and gold, the far land dun, a hazy sky, leaves falling and blown onto the rock.', run: async () => {
    play(); await wait(100); storyScene('lookout'); introClock = .8; advancedTo = 0; await wait(500); }},
  {id: 'c2-autumn-south', title: 'The south slope’s view, in autumn', save: 'c2south', why: 'A golden pasture beyond the dark pines (evergreen, so still green), red and gold trees, dun hills far off, and leaves falling.', run: async () => {
    play(); await wait(100); storyScene('southView'); introClock = .8; advancedTo = 0; await wait(500); }},
  {id: 'a2-end', title: 'Area 2: the end', save: 'c2end', why: 'The end of Area 2: the little ones home, the Demon of Havoc gone for good. To be continued: the Dragon King’s palace.', run: async () => {
    play(); await wait(100); STEPS.areaEnd(); await wait(500); }},
  {id: 'scroll-describing', title: 'Word Scroll: describing words', save: 'fishBoth', why: '小 (little) and 大 (big), from fishing, on a tab of their own.', run: async () => {
    play(); await wait(100); openScroll(() => closeCard(), 0, 'describing'); await wait(400); }},
  {id: 'bag-fishing', title: 'The bag: For fishing', save: 'fishBoth', why: 'Your rod, and bait from the 老板: with some in your bag, a big fish bites next.', run: async () => {
    play(); await wait(100); bagPage(() => closeCard()); await wait(100); click('.bagtabs [data-tab=fishing]'); await wait(300); }},
  {id: 'honey-energy', title: 'Full of energy', save: 'honeyIn', why: 'After eating honey, you walk faster for a minute, golden sparks flying off behind you.', run: async () => {
    play(); await wait(100); energise('蜂蜜', 60); S.pos = {place: 'homeGround', x: 20, y: 9, dir: 'right'}; placePlayer();
    pl.mv = {fx: 20, fy: 9, tx: 21, ty: 9, t0: performance.now() - 5e8, dur: 1e9}; await wait(300); }},   // (held in the middle of a step, as you look)
  {id: 'tip-eat', title: 'Tip: eating honey', save: 'honeyIn', why: 'The first time honey is in your bag (from the hungry monkey), a tip by BAG says to eat it to walk faster, and how.', run: async () => {
    S.tips = {...S.tips}; delete S.tips.eat; play(); await wait(700); }},
  {id: 'hungry-has-bees', title: 'We have bees now!', save: 'beesHome', why: 'The hungry monkey, with a ! once the bees are home: 我们有蜜蜂了！ (the hive and the honey come next).', run: async () => {
    play(); await wait(100); talk(npc('hungry')); await wait(500); }},
  {id: 'lesson', title: 'Practice', save: 'lessonWait', why: 'The timetable’s 练习 Practice tab: the words that need practice, and a practice lesson (matching words to pictures, then a gap), the practice post’s job now, any time.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(300); click('.tab[data-tab=practice]'); await wait(400); }},
  {id: 'lesson-wait', title: 'A new lesson opens after 5 more questions', save: 'lessonWait', why: 'After a lesson that teaches new words, the next new lesson, in any subject, waits till you’ve answered 8 more questions, anywhere (decided 26 October 2026): the timetable says how many more, with a bar, and its main button is Practise.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(500); }},
  {id: 'lesson-again', title: 'Lesson 1 again', save: 'lessonWait', why: 'Choose a lesson you’ve done (✓, with the D-pad or a tap): the words it taught, and the button says Lesson 1 again, with nothing new, never waiting.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(300); click('.tab[data-tab=numbers]'); await wait(200); click('.tile[data-lesson="1"]'); await wait(400); }},
  {id: 'lesson-done', title: 'Lesson 3 done!', save: 'numbersTen', why: 'The end of a lesson: what it taught, how you did, and what’s next in the subject (here, the next new lesson waits for 8 more questions). Timetable goes back to choose another.', run: async () => {
    play(); await wait(100); here().lessonTurn = S.turn || 0; lessonEnd(AREA.lessons[0], 3, ['八'], false, {right: 5, asked: 5, shells: 2}); await wait(500); }},
  {id: 'timetable-wall', title: 'The timetable on the wall', save: 'lessonWait', why: 'Where the right-hand window was: a chart with no writing, a row a subject, a gold star for each lesson done, a green square round one that’s ready. A at it opens the timetable.', run: async () => {
    play(); await wait(100); S.pos = {place: 'school', x: 12, y: 2, dir: 'up'}; placePlayer(); await wait(500); }},
  {id: 'pe-timetable', title: 'PE on the timetable', save: 'peNew', why: 'Once the first two lessons are done (四 五 六, and 红色 黄色 白色), a third subject: 体育 tǐyù PE, two lessons, a race (跑) and a jog (跑步), out on the sports ground.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(500); }},
  {id: 'pe-out', title: 'The class goes out', save: 'peNew', why: 'Start PE’s lesson 1: the class goes out to the sports ground, and the teacher, by the big drum, starts a race: 一，二，三，跑！ (One, two, three, run!), teaching 跑. You in the middle lane, your classmates either side, the troop watching under the banners.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(400); click('[data-a=ok]'); await wait(300); next(); await wait(1500); }},
  {id: 'pe-run-card', title: '跑 pǎo · to run', save: 'peNew', why: '跑’s card, after the teacher’s line: a monkey running hard, speed lines and dust behind it (unlike 跳, leaping up).', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(400); click('[data-a=ok]'); await wait(300); next(); await wait(1500); next(); await wait(800); }},
  {id: 'pe-race', title: 'The race: 很好！', save: 'peNew', why: 'Hold B as you walk, to run: a third faster, dust behind you. Your classmates set off when you do, faster than you walk and slower than you run, to the red ribbon; you run, and win. At the finish the teacher says 很好！ (Very good!), however you did, and the first time you win, 3 🐚.', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(300); next(); await wait(400); click('[data-a=ok]'); await wait(300); next(); await wait(1500); next(); await wait(800);
    await gotIt(); await wait(400); bHeld = true; held = 'right'; await wait(550); }},
  {id: 'sports-ground', title: '操场 cāochǎng · Sports ground', save: 'peNew', why: 'Through a gap in the trees at the home ground’s back left: one screen, a sandy track of three lanes (一 二 三 at the start, a red ribbon at the finish), the big drum, red banners, a rack of staffs and a spear, stone padlocks, and plum-blossom poles with a little monkey on the tallest.', run: async () => {
    play(); await wait(100); S.pos = {place: 'sportsGround', x: 7, y: 8, dir: 'up'}; placePlayer(); await wait(500); }},
  {id: 'home-gap', title: 'The way to the sports ground', save: 'peNew', why: 'Once PE is on the timetable, a gap in the trees at the home ground’s back left, under the cliff, by the school.', run: async () => {
    play(); await wait(100); S.pos = {place: 'homeGround', x: 3, y: 3, dir: 'left'}; placePlayer(); await wait(500); }},
  {id: 'run-tip', title: 'Tip: hold B to run', save: 'peRun', why: 'Once PE has taught you 跑, a tip points at B: hold it as you walk, to run (and the label under B says Run).', run: async () => {
    play(); S.tips = {...S.tips, run: 0}; delete S.tips.run; await wait(1200); }},
  {id: 'pe-jog', title: 'Going running', save: 'peRun', why: 'PE’s lesson 2: 我们去跑步吧！ (Let’s go running!), teaching 跑步, and the teacher leads the class once round the track, you behind him and your classmates behind you.', run: async () => {
    play(); await wait(100); S.pos = {place: 'school', x: 7, y: 3, dir: 'up'}; placePlayer(); talk(npc('elder')); await wait(300); next(); await wait(400); click('.tab[data-tab=pe]'); await wait(200);
    click('[data-a=ok]'); await wait(300); next(); await wait(1500); next(); await wait(800); await gotIt(); await wait(1600); }},
  {id: 'tasks-practise', title: 'Tasks: your next new lesson', save: 'lessonWait', why: 'While the next new lesson waits, your tasks say which, and how many more questions it waits for: in a practice lesson, an animal’s game or a battle, they all count.', run: async () => {
    play(); await wait(100); tasksPage(() => closeCard()); await wait(300); }},
  {id: 'king-reply', title: 'Your name, as king', save: 'king', why: 'What you say shows 美猴王 now, such as your reply to a monkey’s 你好.', run: async () => {
    play(); await wait(100); (async () => { await showDialog(speaker('troop1'), L.hi); await replyWith('你好'); })(); await wait(200); next(); await wait(200); click('#talk .reply'); await wait(400); }},
  {id: 'count-two', title: 'Counting the troop in', save: 'king', why: 'The second monkey comes in: 一，二！, and 二’s card, counting (两, two of something, is a maths lesson at school: two-lesson).', run: async () => {
    play(); await wait(100); talk(npc('elder')); await wait(200); next(); await wait(200); next(); await wait(400); }},
  {id: 'troop-home', title: 'The whole troop is home', save: 'home', run: async () => { play(); await wait(500); }},
  {id: 'doorway', title: 'Tired? Sleep in a bed', save: 'atDoor', why: 'Just inside the entrance, a monkey teaches 睡觉 (sleep).', run: async () => { play(); await wait(100); talk(npc('doorway')); await wait(400); }},
  {id: 'bed', title: 'Ready to sleep', save: 'byBed', why: 'Facing a bed (once you know 床): A says Sleep.', run: async () => { play(); await wait(500); }},
  {id: 'sleeping', title: 'Sleeping', save: 'byBed', why: 'You hop into the bed and lie under the leaf blanket; the cave goes dim and Zs float up (held still here). Then you hop down with your health full.', run: async () => { play(); await wait(200); sleepAt = {x: 12, y: 1}; pl.px = 12 * T; pl.py = T; setInterval(() => { sleepT = performance.now() - SLEEP_MS * .45; }, 30); await wait(300); }},
  {id: 'menu', title: 'Menu', save: 'middle', run: async () => { play(); await wait(100); openMenu(); await wait(300); }},
  {id: 'saved', title: 'Saved', save: 'middle', why: 'The menu’s Save button: it saves by itself anyway, and this says so.', run: async () => { S.tips.select = S.tips.start = 1; play(); await wait(100); openMenu(); click('[data-m=save]'); clearTimeout(msgT); await wait(300); }},
  {id: 'tasks', title: 'Tasks', save: 'meadowTasks', why: 'The most there are at once: in the meadow, before the rocks roll away. Just what to do now, full width, with how much of the chapter you’ve done; Checklist ▸ opens the checklist.', run: async () => { play(); await wait(100); tasksPage(() => closeCard()); await wait(300); }},
  {id: 'tasks-list', title: 'The chapter’s checklist', save: 'meadowTasks', why: 'Checklist ▸ on the Tasks page: what’s still to do first, then what you’ve done, a line each, in two columns. ◂ Tasks goes back.', run: async () => { play(); await wait(100); tasksPage(() => closeCard(), 'list'); await wait(300); }},
  {id: 'tasks-list-ch1', title: 'Chapter 1’s checklist', save: 'feastTable', why: 'Chapter 1, at the feast’s table: more done than still to do.', run: async () => { play(); await wait(100); tasksPage(() => closeCard(), 'list'); await wait(300); }},
  {id: 'scroll', title: 'Word Scroll', save: 'middle', run: async () => { play(); await wait(100); openScroll(() => closeCard()); await wait(300); }},
  {id: 'word-page', title: 'A word’s page', save: 'middle', run: async () => { play(); await wait(100); wordPage('桃子', () => closeCard()); await wait(300); }},
  {id: 'made-goat-word', title: 'A new word with a story', save: 'knowsSheep', why: 'The first step: just the word, its picture, pinyin, English and the note. A is How it’s made ▸.', run: async () => {
    play(); await wait(100); showNotice('山羊', {note: 'A goat stands on the cliff, chewing. Answer its questions to make friends.'}); await wait(400); }},
  {id: 'made-goat', title: 'How a word is made', save: 'knowsSheep', why: 'The second step, a card of its own, which comes together as you watch: its parts, each with its picture (if it’s a word with one), pinyin and English, green when it’s a word you know, then each flies into the word: 山 (mountain) + 羊 (sheep) = 山羊, with its own English, goat. Back (B) goes back to the word; Watch again plays it again; Got it (A) adds it to your Word Scroll.', run: async () => {
    play(); await wait(100); showNotice('山羊', {note: 'A goat stands on the cliff, chewing. Answer its questions to make friends.'}); await wait(300); click('[data-a=made]'); await wait(400); }},
  {id: 'made-same', title: 'Two words, one character', save: 'knowsFruit', why: '苹果 (apple), once you know 水果 (fruit): the two side by side, the 果 they share lit in each. 苹 means nothing on its own, so there’s nothing simpler to say (before you know 水果, 苹果’s card is just Got it).', run: async () => {
    play(); await wait(100); showNotice('苹果', {note: 'You pick one from the tree.'}); await wait(300); click('[data-a=made]'); await wait(400); }},
  {id: 'made-three', title: 'How a word is made: three parts', save: 'phrases', why: 'The most parts there are: 我 (I) + 不 (not) + 要 (to want) = 我不要, with its own English, no thanks. 我 and 要 are words you know.', run: async () => {
    play(); await wait(100); madeCard('我不要', () => {}, () => {}, 'Got it'); await wait(400); }},
  {id: 'made-clue', title: 'How a word is made: a clue inside', save: 'middle', why: 'Only one you can see: the character big, with the clue beside it, and why: 口, a mouth, on the left of 吃 (to eat).', run: async () => {
    play(); await wait(100); madeCard('吃', () => {}, () => {}, 'Got it'); await wait(400); }},
  {id: 'made-drawn', title: 'How a word is made: drawn from a picture', save: 'middle', why: 'The picture beside the character it was drawn from: 山, drawn like three mountain peaks.', run: async () => {
    play(); await wait(100); madeCard('山', () => {}, () => {}, 'Got it'); await wait(400); }},
  {id: 'made-page', title: 'A word’s page: English, then How it’s made', save: 'middle', why: 'In the Word Scroll, the English button shows the English, then becomes How it’s made: here, after pressing it once.', run: async () => {
    play(); await wait(100); wordPage('动物', () => closeCard()); await wait(300); click('[data-a=en]'); await wait(300); }},
  {id: 'made-page-how', title: 'How it’s made, from a word’s page', save: 'middle', why: 'Its card, with Back (A and B) to the word’s page.', run: async () => {
    play(); await wait(100); wordPage('动物', () => closeCard()); await wait(300); click('[data-a=en]'); await wait(100); click('[data-a=made]'); await wait(400); }},
  {id: 'friends', title: 'Friends', save: 'allFriends', why: 'Every animal in the prologue your friend: 4 of 4.', run: async () => { play(); await wait(100); openMenu(); await wait(100); click('[data-m=friends]'); await wait(300); }},
  {id: 'friends-chapter1', title: 'Friends, in chapter 1', save: 'friendsChapter1', why: 'Chapter 1’s animals join: the deer a friend, the fox met but not won over, the bees 2 of 6, the owl and butterfly shadows with clues; then the troop and others.', run: async () => { play(); await wait(100); openMenu(); await wait(100); click('[data-m=friends]'); await wait(300); }},
  {id: 'friends-prologue', title: 'Friends, in the prologue', save: 'middle', why: 'The prologue’s four animals: the rabbit your friend, the others as shadows with clues (chapter 1’s never show till it begins). One you’ve met but not won over would be in colour, marked Not a friend yet.', run: async () => { play(); await wait(100); openMenu(); await wait(100); click('[data-m=friends]'); await wait(300); }},
  {id: 'friends-clue', title: 'A friend to find', save: 'middle', why: 'Tap a shadow: where it lives, and what to do. Back returns to the page, on that shadow.', run: async () => { play(); await wait(100); openMenu(); await wait(100); click('[data-m=friends]'); await wait(200); click('[data-clue]'); await wait(300); }},
  {id: 'friend-page', title: 'A friend’s page', save: 'allFriends', why: 'Tap a friend: its page, as in the Word Scroll, with its English behind English (here, pressed), which then becomes How it’s made.', run: async () => {
    play(); await wait(100); openMenu(); await wait(100); click('[data-m=friends]'); await wait(200); click('.friends [data-w="山羊"]'); await wait(300); click('[data-a=en]'); await wait(300); }},
  {id: 'bag', title: 'The bag', save: 'packed', why: 'In tabs: it opens on 零食 Snacks (how many of each, and what it does), with For someone and To fight with beside it. Your health and shells at the top.', run: async () => {
    play(); await wait(100); openMenu('bag'); await wait(100); click('[data-m=bag]'); await wait(300); }},
  {id: 'map', title: 'The map', save: 'feastTable', why: 'MAP: every place you’ve been, roughly where it lies, joined by paths; a ? where an open way leads somewhere new. It opens on where you are, with your pin.', run: async () => {
    play(); await wait(100); S.w['地图'] = {lv: 1, ok: 0}; here().visited = ['meadow', 'path', 'valley', 'falls', 'cave', 'homeGround', 'school', 'sportsGround', 'hillside', 'riverside', 'southSlope', 'shore']; pressMap(); await wait(300); }},
  {id: 'map-chosen', title: 'The map: another place chosen', save: 'feastTable', why: 'The D-pad, or a tap, chooses another place: the box says which (no “You are here”).', run: async () => {
    play(); await wait(100); S.w['地图'] = {lv: 1, ok: 0}; here().visited = ['meadow', 'path', 'valley', 'falls', 'cave', 'homeGround', 'school', 'sportsGround', 'hillside', 'riverside', 'southSlope', 'shore']; pressMap(); await wait(100); markNav(sheet.querySelector('.mapplace[data-place=riverside]')); await wait(300); }},
  {id: 'map-close', title: 'The map: a close-up of where you are', save: 'feastTable', why: 'A (or a tap) on a place: the place in the game’s own pictures, and the words you know from there, to tap and hear. B goes back to the map.', run: async () => {
    play(); await wait(100); S.w['地图'] = {lv: 1, ok: 0}; here().visited = ['meadow', 'path', 'valley', 'falls', 'cave', 'homeGround', 'school', 'sportsGround', 'hillside', 'riverside', 'southSlope', 'shore']; pressMap(); await wait(100); click('.mapplace[data-place=homeGround]'); await wait(300); }},
  {id: 'map-close-kept', title: 'The map: a close-up of somewhere else', save: 'feastTable', why: 'Somewhere you’ve been, as you last saw it: its picture is kept as you leave it.', run: async () => {
    play(); await wait(100); S.w['地图'] = {lv: 1, ok: 0}; here().visited = ['meadow', 'path', 'valley', 'falls', 'cave', 'homeGround', 'school', 'sportsGround', 'hillside', 'riverside', 'southSlope', 'shore']; enterPlace('riverside'); enterPlace('homeGround'); await wait(600); pressMap(); await wait(100); click('.mapplace[data-place=riverside]'); await wait(500); }},
  {id: 'map-close-unkept', title: 'The map: a close-up not kept yet', save: 'feastTable', why: 'A place you went to before pictures were kept: one dot a square, as on the map, till you next go there.', run: async () => {
    play(); await wait(100); S.w['地图'] = {lv: 1, ok: 0}; here().visited = ['meadow', 'path', 'valley', 'falls', 'cave', 'homeGround', 'school', 'sportsGround', 'hillside', 'riverside', 'southSlope', 'shore']; pressMap(); await wait(100); click('.mapplace[data-place=hillside]'); await wait(300); }},
  {id: 'map-word', title: 'The map: its word, the first time', save: 'feastTable', why: 'The first time you open the map, you catch its word, 地图 (map), said straight away as a word you find yourself; then the map opens.', run: async () => {
    play(); await wait(100); delete S.w['地图']; pressMap(); await wait(300); }},
  {id: 'map-new-place', title: 'Somewhere new: now on your map', save: 'feastTable', why: 'Arriving somewhere you’ve never been, once you have a map: its name, and that it’s now on your map.', run: async () => {
    play(); await wait(100); showPlaceName(true); clearTimeout(placeNameT); await wait(300); }},
  {id: 'map-not-yet', title: 'MAP before you have a map', save: 'middle', why: 'Till the old monkey gives you a map as you set off up the mountain path.', run: async () => {
    play(); await wait(1500); pressMap(); clearTimeout(msgT); await wait(300); }},
  {id: 'bag-someone', title: 'The bag: For someone', save: 'packed', why: 'What you’re carrying for someone, and who for (◀ ▶ on the D-pad, or a tap, switches tab). The tabs stay where they were.', run: async () => {
    play(); await wait(100); bagPage(() => closeCard()); await wait(100); click('.bagtabs [data-tab=someone]'); await wait(300); }},
  {id: 'bag-fight', title: 'The bag: To fight with', save: 'packed', why: 'Your stick, and how hard it hits.', run: async () => {
    play(); await wait(100); bagPage(() => closeCard()); await wait(100); click('.bagtabs [data-tab=fight]'); await wait(300); }},
  {id: 'bag-full', title: 'A fuller bag', save: 'packed', why: 'Three snacks (零食 Snacks, two rows) and wood and stones for the big monkey (For someone): each tab its own things, so it never gets long.', run: async () => {
    play(); await wait(100); S.bag = {'桃子': 3, '苹果': 2, '蜂蜜': 2}; here().holding = {wood: '木头', stones: '石头'}; bagPage(() => closeCard()); await wait(300); }},
  {id: 'bag-eat', title: 'Eating a peach from the bag', save: 'packed', why: 'Hurt: tap a peach, and 10 health comes back (the bar slides up).', run: async () => {
    play(); await wait(100); bagPage(() => closeCard()); await wait(100); click('.bagitem[data-w="桃子"]'); await wait(300); }},
  {id: 'pick-peach', title: 'Picking a peach for your bag', save: 'byPeaches', why: 'Once the hungry monkey has eaten, the fruit trees fill your bag.', run: async () => {
    play(); await wait(200); S.bag = {}; pressA(); await wait(900); }},
  {id: 'wardrobe', title: 'Wardrobe', save: 'middle', run: async () => { play(); await wait(100); wardrobePage(() => closeCard()); await wait(300); }},
  {id: 'settings', title: 'Settings', save: 'middle', why: 'Sound, pinyin, English on replies, Typed lines (on: each line types on as the voice says it), frames a second and your games. How to play is on the Tips page now, and the scenes to watch again in Story so far.', run: async () => { play(); await wait(100); openSettings(); await wait(300); }},
  {id: 'tips-menu', title: 'The menu’s Tips button', save: 'middle', why: 'Settings, 💡 Tips (every tip you’ve had, to read again) and Save, under the tiles; on the smallest phones the three get a little narrower, so they still fit on one row.', run: async () => { play(); await wait(100); openMenu('tips'); await wait(300); }},
  {id: 'tips', title: 'Tips', save: 'tipsHad', why: 'Every tip you’ve had, to read again: about Chinese first, each opening its card again (the goat’s drum, 二 or 两?, the words that sound alike), then How to play.', run: async () => { play(); await wait(100); tipsPage(() => closeCard()); await wait(300); }},
  {id: 'tips-more', title: 'Tips: the buttons', save: 'tipsHad', why: 'Further down, each button tip you’ve had, its button drawn; How to play ▸ opens the whole guide (it was in Settings).', run: async () => { play(); await wait(100); tipsPage(() => closeCard()); await wait(200); sheet.scrollTop = sheet.scrollHeight; await wait(200); }},
  {id: 'story-now', title: 'Story so far', save: 'journey', why: 'From Story so far ▸ on the Tasks page: every part you’ve reached, chapter by chapter, with its card; it opens at the part you’re in, marked Now, with what you’re doing.', run: async () => { play(); await wait(100); here().part = PARTS.findIndex(p => p.id === 'feast'); storyPage(() => closeCard()); await wait(400); }},
  {id: 'story-top', title: 'Story so far, from the start', save: 'journey', why: 'The prologue’s parts, the scenes you can watch again under them (the opening under The meadow, which begins with no card of its own, so has a line written for it).', run: async () => { play(); await wait(100); here().part = PARTS.findIndex(p => p.id === 'feast'); storyPage(() => closeCard()); await wait(200); sheet.scrollTop = 0; await wait(200); }},
  {id: 'story-a2', title: 'Story so far in the human world', save: 'c1foot', why: 'Flower Fruit Mountain’s story folded into one line at the top (tap it to read it all), then the human world’s, with its scenes, to the climb, marked Now.', run: async () => { play(); await wait(100); here().part = PARTS.findIndex(p => p.id === 'climb'); storyPage(() => closeCard()); await wait(200); sheet.scrollTop = 0; await wait(200); }},
  {id: 'story-a2-open', title: 'Story so far: Flower Fruit Mountain unfolded', save: 'c1foot', why: 'Tapped, the fold opens: every part of Flower Fruit Mountain’s story, with its scenes to watch again.', run: async () => { play(); await wait(100); here().part = PARTS.findIndex(p => p.id === 'climb'); storyPage(() => closeCard(), 'fold1', 1); await wait(400); }},
  {id: 'typing', title: 'A line typing on', save: 'numbersLater', why: 'Each word comes up with its pinyin as the voice says it, keeping its room, so nothing moves; the English and ▼ wait till it’s all said. A shows it all at once; A again moves on. (Settings: Typed lines.)', run: async () => {
    play(); await wait(100); showDialog(speaker('elder'), L[AREA.lessons[0].teach['两']], {teach: '两'}); stopTyping(); [...talkBox.querySelectorAll('.unsaid')].slice(0, 3).forEach(b => b.classList.remove('unsaid')); await wait(400); }},
  {id: 'map-soon', title: 'MAP: the map, coming soon', save: 'middle', why: 'MAP (or P) says so, until there is a map.', run: async () => { play(); await wait(1500); closeMessage(); pressMap(); await wait(300); }},
  {id: 'fps', title: 'Frames a second, under the power light', save: 'middle', why: 'Settings, Frames a second: how many frames the game draws each second (at most about 60).', run: async () => { S.fps = true; play(); await wait(1600); }},
  {id: 'howto-1', title: 'How to play, 1 of 3', save: 'middle', why: 'From the Tips page: How to play ▸.', run: async () => { play(); await wait(100); howToPlay(); await wait(300); }},
  {id: 'howto-2', title: 'How to play, 2 of 3', save: 'middle', run: async () => { play(); await wait(100); howToPlay(); await wait(100); click('[data-a=next]'); await wait(300); }},
  {id: 'howto-3', title: 'How to play, 3 of 3', save: 'middle', run: async () => { play(); await wait(100); howToPlay(); await wait(100); click('[data-a=next]'); await wait(100); click('[data-a=next]'); await wait(300); }},
  {id: 'story', title: 'The Story Scroll', save: 'middle', run: async () => { play(); await wait(100); storyScroll(); await wait(400); }},
  {id: 'word-test', title: 'The word test', save: 'middle', why: 'Matching words to pictures. It comes back as the troop’s send-off at the end of Area 1.', run: async () => { play(); await wait(100); wordTest(); await wait(400); }},
  // Your screen (Settings' Screen, decided 15 November 2026; each player chooses, the first time on a phone or tablet): the
  // console, or the map edge to edge with the same buttons over it
  {id: 'screen-choice', title: 'Choose your screen', why: 'The first time the game opens on a phone or tablet, over the title screen: the console, edge to edge or glass, each a small picture of a phone held sideways. Tapping one tries it behind the card; Play like this keeps it.', run: async () => {
    screenCard({first: true, back: titleText}); await wait(400); }},
  {id: 'screen-choice-edge', title: 'Choose your screen, trying edge to edge', why: 'Edge to edge tapped: the title screen between the real buttons behind the card, which sits between them too.', run: async () => {
    screenCard({first: true, back: titleText}); await wait(100); click('.scrtile[data-scr="overlay"]'); await wait(400); }},
  {id: 'full-screen', title: 'Edge to edge', save: 'bySplashers', why: 'Settings’ Screen, Edge to edge: the map filling the phone, as many squares across as fit, the same buttons over it in the game’s colours.', run: async () => {
    setControls('overlay'); play(); await wait(500); }},
  {id: 'full-glass', title: 'Edge to edge, glass', save: 'bySplashers', why: 'Settings’ Screen, Glass: edge to edge with see-through white buttons, as in the phone advert that gave the idea.', run: async () => {
    setControls('glass'); play(); await wait(500); }},
  {id: 'full-talk', title: 'Edge to edge, talking', save: 'bigHello', why: 'The speech box between the two sets of buttons. While someone talks, Tasks, Menu, Bag and Map go, the D-pad and B fade, and A glows.', run: async () => {
    setControls('overlay'); play(); await wait(100); talk(npc('big')); await wait(500); }},
  {id: 'full-talk-top', title: 'Edge to edge, talking at the top', save: 'lowTalk', why: 'Where the speech box would cover you, it goes to the top, the whole width of the screen.', run: async () => {
    setControls('overlay'); play(); await wait(100); talk(npc('playful')); await wait(200); finishTyping(); await wait(400); }},
  {id: 'full-card', title: 'Edge to edge, a card', save: 'middle', why: 'Cards sit between the buttons too, so nothing you read is under a thumb.', run: async () => {
    setControls('overlay'); play(); await wait(100); openMenu(); await wait(400); }},
  {id: 'full-night', title: 'Edge to edge at night', save: 'dayNight', why: 'At night the buttons must still be easy to find on the dark map; the moon in the pond and the stars in the river, right across the wider view.', run: async () => {
    setControls('overlay'); play(); await wait(200); S.pos = {place: 'meadow', x: 9, y: 8, dir: 'down'}; placePlayer(); S.clock.t = DAY_MS * .85; placedIn = null; placeCharacters(); await wait(500); }},
  {id: 'full-title', title: 'Edge to edge, the title screen', why: 'The title screen and the scenes, drawn for 15 by 10, are as big as fits between the buttons.', run: async () => {
    setControls('overlay'); await wait(300); }},
  {id: 'full-scene', title: 'Edge to edge, a scene', save: 'home', why: 'A scene between the buttons, its captions on it, as on the title screen.', run: async () => {
    setControls('overlay'); play(); await wait(100); storyScene('becomingKing'); introClock = 5.55; advancedTo = 2; await wait(400); }}
];

// What goes at the top of each frame, before the game's own scripts: pretend storage holding the
// save, a pretend Chinese voice that says nothing, no sound effects or music, the helpers, and a
// list of any errors.
function prepare(save, voices, phone){   // phone: as on a phone, with no keyboard help under the console
  const mem = {};
  if (save) mem['xiaohouzi-v2'] = JSON.stringify(save);
  const storage = {getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; },
    clear: () => { for (const k in mem) delete mem[k]; }, key: i => Object.keys(mem)[i] || null, get length(){ return Object.keys(mem).length; }};
  Object.defineProperty(window, 'localStorage', {value: storage, configurable: true});
  const list = voices === 'missing' ? [{lang: 'en-GB', name: 'English'}] : [{lang: 'zh-CN', name: 'Chinese'}];
  const speech = {speaking: false, pending: false, speak: u => setTimeout(() => u.onend && u.onend(), 200), cancel(){}, pause(){}, resume(){},
    getVoices: () => list, addEventListener(){}, removeEventListener(){}};
  Object.defineProperty(window, 'speechSynthesis', {value: speech, configurable: true});
  window.SpeechSynthesisUtterance = function(text){ this.text = text; };
  window.AudioContext = window.webkitAudioContext = undefined;
  const still = document.createElement('style');   // no animations, so every screen is seen as it settles
  still.textContent = '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}' + (phone ? '.keys{display:none!important}' : '');
  document.head.append(still);
  window.__errors = [];
  window.addEventListener('error', e => window.__errors.push(e.message));
  window.addEventListener('unhandledrejection', e => window.__errors.push(String(e.reason && e.reason.message || e.reason)));
  window.wait = ms => new Promise(r => setTimeout(r, ms));
  window.click = sel => { const el = document.querySelector(sel); if (el) el.click(); return !!el; };
  // Got it on a new word's card: through How it's made, if it has a story (once it has come together)
  window.gotIt = async () => { if (click('[data-a=made]')){ await new Promise(r => setTimeout(r, 100)); click('[data-a=ok]'); } click('[data-a=ok]'); };
  window.next = () => { if (talkNext) talkNext(); };
  window.untilTip = async id => {   // on through the conversation (a card's main button, or the speech box's next) till a tip shows
    for (let i = 0; i < 20 && !(tip && tip.id === id); i++){
      const p = !modal.hidden && [...sheet.querySelectorAll('.primary')].find(x => !x.hidden && !x.disabled);
      if (p) p.click(); else next();
      await wait(250);
    }
    await wait(300);
  };
  window.npc = id => NPCS.find(n => n.id === id);
  window.play = () => { click('#contBtn'); };   // Continue the game
}

/* ================= THE PAGE ================= */
let gamePage = null;
async function load(fig, s, [w, h], zoom){
  if (!gamePage) gamePage = await (await fetch('../index.html', {cache: 'no-store'})).text();
  const box = fig.querySelector('.frame'), note = fig.querySelector('.state');
  box.style.width = w * zoom + 'px'; box.style.height = h * zoom + 'px';
  const f = document.createElement('iframe');
  f.width = w; f.height = h; f.style.transform = `scale(${zoom})`; f.title = s.title;
  const top = `<base href="${new URL('../', location.href)}"><script>(${prepare})(${JSON.stringify(s.save ? SAVES[s.save] : null)}, ${JSON.stringify(s.voices || 'zh')}, ${h < 600})<\/script>`;
  f.srcdoc = gamePage.replace(/<head>/i, '<head>' + top);
  box.replaceChildren(f);
  note.textContent = 'Loading…';
  await new Promise(r => f.addEventListener('load', r, {once: true}));
  try {
    if (s.run) await f.contentWindow.eval(`(${s.run})()`);
    const errs = f.contentWindow.__errors;
    note.className = 'state' + (errs.length ? ' err' : '');
    note.textContent = errs.length ? 'Error: ' + errs.join('; ') : '';
  } catch(e){ note.className = 'state err'; note.textContent = 'Error: ' + e.message; }
}
function build(){
  const [w, h] = $('#size').value.split('x').map(Number), zoom = +$('#zoom').value;
  const only = new URLSearchParams(location.search).get('only');
  const shown = only ? SCREENS.filter(s => only.split(',').includes(s.id)) : SCREENS;
  const grid = $('#grid');
  grid.replaceChildren();
  for (const s of shown){
    const [fw, fh] = s.size ? s.size.split('x').map(Number) : [w, h];   // a screen can have its own size
    const fig = document.createElement('figure');
    fig.style.width = fw * zoom + 'px';
    fig.innerHTML = `<div class="frame"></div><figcaption><b>${s.title}</b>${s.why ? `<span class="why">${s.why}</span> ` : ''}<span class="state"></span> <a href="?only=${s.id}">alone</a></figcaption>`;
    grid.append(fig);
    load(fig, s, [fw, fh], zoom);
  }
}
const $ = sel => document.querySelector(sel);
// Area 3, the Eastern Sea (Chapters 5 and 6), a step at a time from 15 November 2026
SCREENS.push(
  {id: 'a3-ready-dive', title: 'Ready to dive?', save: 'c2dive', why: 'At the end of Chapter 4, A at the iron bridge in the Water Curtain Cave: the raft’s card, as Ready to dive?, and down to the Eastern Sea (Area 3).', run: async () => {
    play(); await wait(400); interact(...facing()); await wait(500); }},
  {id: 'a3-dive', title: 'The dive', save: 'a3seabed', why: 'Down from the iron bridge in a bubble of air, past fish, until the seabed comes up out of the blue (js/sea.js).', run: async () => {
    play(); await wait(300); storyScene('dive'); await wait(4200); }},
  {id: 'a3-seabed', title: 'The seabed', save: 'a3seabed', why: 'Under the sea: sand, shells, seaweed, rocks and coral, light rippling over the seabed, shafts of light, bubbles rising, and you in your bubble of air, the water’s tint kept off you inside it.', run: async () => {
    play(); await wait(500); }},
  {id: 'a3-turtle', title: 'The sea turtle', save: 'a3turtle', why: 'The sea turtle from your shore swims over the sand to meet you: 你在泡泡里！ (泡泡, bubble), in its own voice, its face on the name plate.', run: async () => {
    play(); await wait(100); showDialog(speaker('turtle'), L.inBubble); await wait(500); }},
  {id: 'a3-starfish', title: 'Starfish on the sand', save: 'a3stars', why: 'Five starfish hide in the seaweed; each you meet stays out on the sand in its own colour (red, orange, yellow…), and one that still wants to play has a ! over it. Fish swim by in little schools.', run: async () => {
    play(); await wait(500); }},
  {id: 'a3-forest', title: 'The seaweed forest', save: 'a3forest', why: 'Tall seaweed all round a sandy clearing (sharks and jellyfish hide in it, and it parts round you as you walk through), jellyfish drifting over it, and the octopus among the rocks to the north.', run: async () => {
    play(); await wait(500); }},
  {id: 'a3-forest-night', title: 'The seaweed forest at night', save: 'a3forest', why: 'At night the jellyfish drifting over the forest glow, and more of them come out of the tall seaweed.', run: async () => {
    S.clock.t = DAY_MS * .9; play(); await wait(500); }},
  {id: 'a3-careful', title: '小心！', save: 'a3forestIn', why: 'Coming into the seaweed forest, the sea turtle warns you: 小心！有鲨鱼！ (小心, careful!), and your first shark shoots out of the seaweed.', run: async () => {
    play(); await wait(100); showDialog(speaker('turtle'), L.careful); await wait(500); }},
  {id: 'a3-shark', title: 'A shark', save: 'a3forest', why: 'A fight under the sea: its own backdrop, blue water over the sand, your broadsword against a shark.', run: async () => {
    play(); await wait(100); battle('shark'); await wait(1200); }},
  {id: 'a3-octopus', title: 'The octopus’s feet', save: 'a3octopus', why: 'The octopus, your friend: 我有八只脚！ (脚), 我有几只脚？ (几), then a counting game on its feet, on the sand.', run: async () => {
    play(); await wait(100); countQ({who: 'octopus', thing: AREA.countGames.feet.thing, n: 3}); await wait(500); }},
  {id: 'a3-reef', title: 'The coral reef', save: 'a3reef', why: 'Coral in the colours you know all round (pink, orange, purple), little fish darting through it, the seahorse among the coral to the north, and the dolphin (with a !) by its race track: pebbles at the start, a line of shells at the finish.', run: async () => {
    play(); await wait(500); }},
  {id: 'a3-fast', title: '海豚很快！', save: 'a3raced', why: 'After the dolphin wins its first race by miles, the turtle, puffing in last: 海豚很快！ (快, fast), then 我很慢。 (慢, slow).', run: async () => {
    play(); await wait(100); for (const [id, x, y] of [['dolphin', 14, 9], ['turtle', 14, 11]]){ const n = ALL_NPCS.find(c => c.id === id); Object.assign(n, {place: 'reef', x, y, dir: 'left', mv: null}); inClass.add(id); }
    NPCS = ALL_NPCS.filter(n => n.place === PLACE); showDialog(speaker('turtle'), L.fast, {teach: '快'}); await wait(500); }},   // (the racers still at the finish beside you)
  {id: 'a3-race', title: 'The dolphin’s race', save: 'a3raced', why: 'A race outside a lesson, as PE’s: you in the middle lane, the dolphin above, the turtle below, from the pebbles to the line of shells. Hold B as you walk, to run.', run: async () => {
    S.pos = {place: 'reef', x: 2, y: 10, dir: 'right'}; placePlayer(); play(); await wait(100);
    for (const [id, x, y] of [['dolphin', 8, 9], ['turtle', 4, 11]]){ const n = ALL_NPCS.find(c => c.id === id); Object.assign(n, {place: 'reef', x, y, dir: 'right', mv: null}); inClass.add(id); }
    NPCS = ALL_NPCS.filter(n => n.place === PLACE); Object.assign(pl, {x: 6, px: 6 * T}); race = {to: 14}; await wait(500); }},
  {id: 'a3-currents', title: 'Currents across the trench', save: 'a3trench', why: 'Currents flowing across the way down, every row at once (pale streaks and sand sweeping along): wait till they drop, then cross quickly. The turtle waits across them, at the edge of the deep.', run: async () => {
    play(); await wait(500); }},
  {id: 'a3-deep', title: '这里很深！', save: 'a3trench', why: 'Across the currents, at the edge of the deep, the turtle: 这里很深！ (深, deep). The whale glides in the dark water below.', run: async () => {
    S.pos = {place: 'trench', x: 5, y: 9, dir: 'left'}; placePlayer(); play(); await wait(100); showDialog(speaker('turtle'), L.deep, {teach: '深'}); await wait(500); }},
  {id: 'a3-glow', title: 'The light far below', save: 'a3deep', why: 'At the very bottom of the trench, light shining up out of the dark from the Dragon King’s palace below: 下面有光！ (光, light).', run: async () => {
    play(); await wait(500); }},
  {id: 'a3-palace', title: 'The Dragon Palace’s gate', save: 'a3palace', why: 'The gate, 龙宫 on its plaque in pixel characters, red pillars either side with gold dragons coiled round them (a sparkle: 龙), the red wall, jade flagstones, the shrimp soldiers drilling in two rows of ten, their crab general beside them, and the lobster at the door.', run: async () => {
    play(); await wait(500); }},
  {id: 'a3-guard', title: '你是谁？', save: 'a3palaceIn', why: 'Down at the palace, the sea guard (a yaksha) stops you: 你是谁？ You answer 我是孙悟空！, and he steps aside.', run: async () => {
    play(); await wait(100); showDialog(speaker('yaksha'), L.whoAreYou); await wait(500); }},
  {id: 'a3-tens', title: 'Counting by tens', save: 'a3palace', why: 'Counting the shrimp soldiers with the crab general, as the master counted on from ten: a row of ten at a time, 十, 二十, 三十… till ten rows, 一百 (百, hundred).', run: async () => {
    play(); await wait(100); countTens('crab', ['ten', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety', 'hundred']);
    for (let i = 0; i < 5; i++){ await wait(60); $('#sheet [data-a=next]').click(); } await wait(400); }},
  {id: 'a3-clams', title: 'Giant clams', save: 'a3trench', why: 'The practice plan: giant clams lying open across the trench’s currents, crossed as stepping stones are: hear a word, and hop onto the clam with its picture. A wrong one snaps shut, and the current carries you back.', run: async () => {
    play(); await wait(100); S.pos = {place: 'trench', x: 3, y: 4, dir: 'down'}; placePlayer(); clamSnaps.push({x: 4, y: 6, t0: performance.now()}); await wait(300); clearMessage(); await wait(100); }},
  {id: 'a3-tensq', title: 'How many now?', save: 'a3palace', why: 'The practice plan: counting his soldiers again, the crab general stops at one row, two and ten for you to say how many now, 十, 二十 or 一百, the rows in front of you.', run: async () => {
    play(); await wait(100); S.w['百'] = {lv: 2, due: 0, ok: 2}; tensQ(2, 'crab'); await wait(500); }},
  {id: 'a3-pairs', title: 'Pairs with the seahorse', save: 'a3hall', why: 'The practice plan’s one new game: twelve cards face down on the sand, six of the sea’s words you know as a picture and as its word. Turn two; a picture and its word make a pair, and stay face up.', run: async () => {
    play(); await wait(100); S.friends.push('seahorse'); confirmBox = async () => true; pairsGame(ANIMALS.find(a => a.id === 'seahorse')); await wait(200);
    const st = pairsNow, w = st.cards[0].w; for (const [i, c] of st.cards.entries()) if (c.w === w) $(`#sheet .pcard[data-i="${i}"]`).click();
    await wait(100); $('#sheet .pcard[data-i="' + st.cards.findIndex(c => c.w !== w) + '"]').click(); await wait(300); }},
  {id: 'a3-beat', title: 'Beat it yourself', save: 'a3hall', why: 'The practice plan: the Dragon King says how many beats, 三！, and you beat his drum that many times, each counted aloud, then That’s it.', run: async () => {
    play(); await wait(100); S.pos = {place: 'hall', x: 5, y: 3, dir: 'up'}; placePlayer(); showDialog = async () => {}; STEPS.beat({beat: 'drum', by: 'dragonKing', from: {'三': 'beatThree'}}, 'dragonKing'); await wait(200);
    for (let i = 0; i < 2; i++){ $('#sheet [data-a=beat]').click(); await wait(60); } await wait(300); }},
  {id: 'a3-hall', title: 'The throne hall', save: 'a3hall', why: 'The Crystal Palace: red pillars with gold dragons (柱子), the Dragon King and Queen by the throne, the great scale, and the shrimp soldiers who carried in his great broadsword.', run: async () => {
    play(); await wait(500); }},
  {id: 'a3-welcome', title: '欢迎！欢迎！', save: 'a3hall', why: 'The Dragon King comes to meet you, in his own voice (Yunyang’s): 欢迎！欢迎！ (欢迎, welcome!).', run: async () => {
    play(); await wait(100); showDialog(speaker('dragonKing'), L.welcome, {teach: '欢迎'}); await wait(500); }},
  {id: 'a3-weigh', title: 'Weighing the fork', save: 'a3hall', why: 'The palace’s great scale: put the big weights (千) on first, then the small ones (百), each total said as it grows, till it balances: 三千六百斤. Then Lift it, and 太轻了！', run: async () => {
    play(); await wait(100); weighCard('fork', 'dragonKing');
    for (let i = 0; i < 5; i++){ await wait(60); $('#sheet .btn.primary').click(); } await wait(400); }},
  {id: 'a3-queen', title: 'The Dragon Queen’s idea', save: 'a3queen', why: 'Every weapon too light: the Dragon Queen whispers, in her own voice (Xiaohan’s), about the iron pillar in the treasury, glowing (宝库里有一根铁柱子，它有光！).', run: async () => {
    play(); await wait(100); showDialog(speaker('dragonQueen'), L.queenWhisper); await wait(500); }},
  {id: 'a3-treasury', title: 'The treasury', save: 'a3treasury', why: 'Behind the throne hall: dim, chests, gold and pearls, and the iron pillar, glowing gold, up through the roof and off the top of the screen. The Dragon King and Queen beside it.', run: async () => {
    play(); await wait(600); }},
  {id: 'a3-tell', title: 'What do you tell it?', save: 'a3treasury', why: 'A at the pillar: 太长了！ (长). Then a card: what you tell it, 变长 or 变短, each with its pinyin and English. Choose wrongly, and you see it do just that.', run: async () => {
    play(); await wait(100); S.pos = {place: 'treasury', x: 7, y: 6, dir: 'up'}; placePlayer(); S.w['长'] = {lv: 1, due: 0, ok: 0}; tellCard('shorter'); await wait(500); }},
  {id: 'a3-short', title: '变短！', save: 'a3short', why: 'Told 变短 (短), the pillar shrinks as you watch, short now, but still too thick to hold: 变大 or 变小?', run: async () => {
    play(); await wait(100); tellCard('smaller'); await wait(500); }},
  {id: 'a3-writing', title: 'The staff’s writing', save: 'a3short', why: 'Its writing, in pixel characters: 如意金箍棒, its name, and 一万三千五百斤, all of which you can read but 万, which the Dragon King reads out for you.', run: async () => {
    play(); await wait(100); writingCard('staff'); await wait(500); }},
  {id: 'a3-staff', title: 'Your staff', save: 'a3staff', why: 'The staff in your paws: iron, a gold band at each end, longer than the broadsword, and twice as strong.', run: async () => {
    play(); await wait(600); }},
  {id: 'a3-staff-fight', title: 'A shark meets the staff', save: 'a3staff', why: 'In a fight, the staff held up as your stick was, hitting for 30.', run: async () => {
    play(); await wait(100); battle('shark'); await wait(1200); }},
  {id: 'a3-drum', title: 'The drum and the bell', save: 'a3drum', why: 'Step 9: the Dragon King has no clothes for you, only three younger brothers. His drum and his bell stand either side of his throne: beat the drum with your staff.', run: async () => {
    play(); await wait(600); }},
  {id: 'a3-strike', title: 'BOOM!', save: 'a3drum', why: 'Your staff swung at the drum: BOOM, the drum shaking, and rings of sound spreading out through the water.', run: async () => {
    play(); await wait(100); STEPS.strike({strike: 'drum', times: 1}); await wait(330); }},
  {id: 'a3-brothers-scene', title: 'Three dragon kings', save: 'a3drum', why: 'The bell rung, a scene: rings of sound spreading out from the palace, and the dragons of the South, West and North Seas swimming in, red, white and black.', run: async () => {
    play(); await wait(300); storyScene('brothers'); await wait(200); introClock = 3.45; await wait(700); }},   // (the gallery's frames are few: on to the dragons coming in)
  {id: 'a3-brothers', title: 'The brothers', save: 'a3brothers', why: 'The Dragon Kings of the South, West and North Seas in the throne hall, each in his own colours, each with a gift for you (!).', run: async () => {
    play(); await wait(600); }},
  {id: 'a3-gift', title: 'A gift', save: 'a3brothers', why: 'Each brother says 给你！ and you put his gift on at once: its card, as for something you pick, then what you say wearing it.', run: async () => {
    play(); await wait(100); showPicked({zh: '金色 的 帽子', en: 'golden hat'}, 'A golden hat, with two long red feathers! You put it on.', {label: 'A gift from the Dragon King of the South Sea', pic: '金色 的 帽子'}); await wait(500); }},
  {id: 'a3-dressed', title: 'In the dragon kings’ gifts', save: 'a3dressed', why: 'Your monkey in the golden hat with its two long red feathers, golden armour and white cloud shoes, with the staff.', run: async () => {
    play(); await wait(600); }},
  {id: 'a3-dressed-sea', title: 'Home in gold', save: 'a3dressedSea', why: 'On the way home through the seaweed forest, in your bubble: the feathers poking up out of it.', run: async () => {
    play(); await wait(600); }},
  {id: 'a3-swim-home', title: 'The swim home', save: 'a3dressed', why: 'With the sea turtle, up through the water, lighter and lighter, to the iron bridge in the Water Curtain Cave: the end of Chapter 5.', run: async () => {
    play(); await wait(300); storyScene('swimHome'); await wait(200); advancedTo = 1; introClock = 5.9; await wait(700); }},   // (on to the end: out under the iron bridge)
  {id: 'a3-home', title: 'Home with the staff', save: 'a3home', why: 'Chapter 6: home to Flower Fruit Mountain, in autumn, as Chapter 4 left it, the troop at the home ground. The little monkeys can’t wait to see your staff (!).', run: async () => {
    play(); await wait(600); }},
  {id: 'a3-staff-sky', title: 'Up to the sky', save: 'a3home', why: 'The little monkeys can’t lift it, so you show them: 变长！, and your staff grows up through the clouds, the troop staring up at it.', run: async () => {
    play(); await wait(300); storyScene('staffSky'); await wait(200); introClock = 3.6; await wait(700); }},
  {id: 'a3-needle', title: 'Into your ear', save: 'a3home', why: 'Then down, smaller and smaller, to a needle (针), tucked into your ear (耳朵): 在我的耳朵里！', run: async () => {
    play(); await wait(300); storyScene('staffSky'); await wait(200); advancedTo = 1; introClock = 6.6; await wait(700); }},
  {id: 'a3-tell-tree', title: 'What do you tell your staff?', save: 'a3spots', why: 'The staff around the mountain: at each spot, out of your ear and into your paws, and you tell it what to do, as you told the iron pillar.', run: async () => {
    play(); await wait(100); staffOut = {from: STAFF_OUT.normal, to: STAFF_OUT.normal, t0: 0, ms: 1}; tellCard('tree'); await wait(400); }},
  {id: 'a3-staff-tree', title: 'Up into the peach tree', save: 'a3spots', why: '变长！ Your staff grows up into the tallest peach tree in the meadow, to knock down the peaches at the very top.', run: async () => {
    play(); await wait(100); staffTo({len: 44, w: 3}, 900, true); await wait(1200); }},
  {id: 'a3-bridge', title: 'A bridge to the island', save: 'a3pond', why: 'Your staff lies across the meadow’s pond, a bridge to the little island, its jade glinting there.', run: async () => {
    play(); await wait(600); }},
  {id: 'a3-try-lift', title: 'Too heavy!', save: 'a3home', why: 'You lay your staff down, and two little monkeys heave at it, straining and shaking, sweat flying: it hardly stirs. You pick it up with one paw.', run: async () => {
    play(); await wait(200); STEPS.tryLift({tryLift: ['baby1', 'baby3']}); await wait(2200); }},
  {id: 'a3-tell-four', title: 'All four', save: 'a3boulder', why: 'At each spot at home, all four things you could tell your staff, in a new order each time: 变长, 变短, 变大 or 变小.', run: async () => {
    play(); await wait(100); staffOut = {from: STAFF_OUT.normal, to: STAFF_OUT.normal, t0: 0, ms: 1}; tellCard('boulder'); await wait(400); }},
  {id: 'a3-roll', title: 'Rolling away', save: 'a3boulder', why: '变大！ Your staff, grown thick, levers the boulder aside, and it rolls away as you watch, bumping and tumbling, earth flying.', run: async () => {
    play(); await wait(100); STEPS.roll(); await wait(520); }},
  {id: 'a3-lend', title: 'Your staff, lent', save: 'a3trainee', why: 'Made short enough for him, your staff in the little monkey’s paws: he swings it round and round, just like you.', run: async () => {
    play(); await wait(100); STEPS.lend({lend: 'traineeStick', ms: 4000}); await wait(900); }},
  {id: 'a3-planks', title: 'The troop’s bridge', save: 'a3planks', why: 'Once you’ve got the jade, the big monkey lays planks across, and your staff comes back to your ear: a little bridge of the troop’s own to the island.', run: async () => {
    play(); await wait(600); }},
  {id: 'a3-waking', title: 'Wake up!', save: 'a3waking', why: 'Waking from the dream in your stone bed in the Water Curtain Cave, the old monkey shaking you: 醒醒！', run: async () => {
    play(); await wait(100); STEPS.asleep({}); STEPS.strain({strain: ['elder'], ms: 3000}); await wait(500); }},
  {id: 'a3-dream-in', title: 'The dream', save: 'a3home', why: 'After the feast for your staff you fall asleep in the Water Curtain Cave, and dream: mist swirls in, and you’re on a misty road, lamps glowing along it.', run: async () => {
    play(); await wait(300); storyScene('dreamIn'); await wait(200); advancedTo = 1; introClock = 4.4; await wait(700); }},
  {id: 'a3-dream-cave', title: 'Asleep after the feast', save: 'a3home', why: 'The dream begins: the Water Curtain Cave at night, the troop asleep in the stone beds and you in yours, Zs drifting up.', run: async () => {
    play(); await wait(300); storyScene('dreamIn'); await wait(200); introClock = 1.2; await wait(700); }},
  {id: 'a3-officers', title: 'The officers’ rope', save: 'a3dream', why: 'The underworld, in your dream: two officers have tied a rope round you (绳子) and lead you up the road, lamps (灯) along it.', run: async () => {
    play(); await wait(600); }},
  {id: 'a3-kings', title: 'The ten kings', save: 'a3kings', why: 'The ten kings behind their long table, the book of names on it, scared of you and your staff (我们怕你！).', run: async () => {
    play(); await wait(600); }},
  {id: 'a3-book', title: 'The book of names', save: 'a3kings', why: 'Find your name (找你的名字！) and cross it out with the brush (毛笔), then every name with 猴 in it, so no monkey of the troop will grow old.', run: async () => {
    play(); await wait(100); bookCard('names'); await wait(200); const bs = document.querySelectorAll('#sheet .bname'); bs[4].click(); await wait(100); bs[1].click(); await wait(600); }},
  {id: 'a3-heaven', title: 'Trouble in Heaven', save: 'a3planet', why: 'In Heaven, the Dragon King and one of the ten kings complain to the Jade Emperor, and the Great White Planet, with his long white beard, has an idea.', run: async () => {
    play(); await wait(300); storyScene('heaven'); await wait(200); advancedTo = 2; introClock = 7.4; await wait(700); }},
  {id: 'a3-planet-cloud', title: 'Down on his cloud', save: 'a3planet', why: 'The Great White Planet comes down on his cloud to the home ground, a golden light round him, the troop looking up at him.', run: async () => {
    play(); await wait(300); storyScene('planetCloud'); await wait(200); advancedTo = 1; introClock = 3.7; await wait(700); }},
  {id: 'a3-planet', title: 'The invitation', save: 'a3planet', why: 'The Great White Planet, down on his cloud at the home ground: 玉皇大帝请你去天宫。 The end of Area 3.', run: async () => {
    play(); await wait(600); }},
  {id: 'a3-shells', title: 'Your shells are 贝壳', save: 'a3stars', why: 'Once you know 贝壳, your money says so: 🐚 7 贝壳, in your bag, on the Tasks page and in the shop.', run: async () => {
    play(); await wait(100); pressBag(); await wait(400); }}
);
if (typeof module !== 'undefined') module.exports = {SCREENS, SAVES};   // for the tests
else {
  const q = new URLSearchParams(location.search);
  if (q.get('size')) $('#size').value = q.get('size');
  if (q.get('zoom')) $('#zoom').value = q.get('zoom');
  $('#size').onchange = $('#zoom').onchange = $('#reload').onclick = build;
  build();
}
