// Writes CHINESE.md: every piece of Chinese in the game, with pinyin and English, for a native
// speaker to check. Run it with:  npm run chinese   (or: node tools/chinese-sheet.js)
// It reads the content files, so run it again after changing any Chinese (a test reminds you).
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {loadGame, ROOT} = require('../tests/fake-browser');

// New sentences waiting to be checked, as {zh, en, where}: ones not in the game yet, and new ones already
// in it (py: its pinyin, for a name that isn't in the word bank). Once checked (and corrected), put any corrections
// into the content and delete them from here.
const DRAFTS = [
  ...[['红色 的 鸟 ！', 'The red bird!', 'the farmer, calling out which bird to shoo off his rice (and 黄色, 白色, 黑色 and 棕色 的鸟！ the same way)'],
    ['扫 北边 的 叶子 ！', 'Sweep the leaves on the north side!', 'the senior pupil, calling out which heap of leaves to sweep in the cave’s courtyard in autumn (and 南边, 东边 the same way)'],
    ['帽子 ！', 'The hat!', 'the Dragon King, calling out which of his brothers’ gifts to take next (and 衣服！ and 鞋！ the same way)'],
    ['看 北边 ！', 'Eyes north!', 'the crab general, barking orders at his shrimp soldiers and you as you fall in at the end of the line (and 南边, 东边, 西边 the same way): the master’s line, as a drill order. Would a drill sergeant say something else, such as 向北看！'],
    ['三 ！', 'Three!', 'the Dragon King, saying how many times to beat his drum (and 四！ and 五！)'],
    ['我 在 石头 后面 ！', 'I’m behind the rocks!', 'the octopus, playing hide and seek in the seaweed forest (and 我在水草里！, 我在贝壳下面！ under a big shell, and 我在珊瑚后面！)'],
    ['我 要 四 个 碗 ！', 'I want four bowls!', 'jobs around the home: the hungry monkey setting the table (and 两个, 三个, 五个 the same)'],
    ['鸟 ！ 鸟 ！', 'Birds! Birds!', 'jobs around the home: the hungry monkey, the birds back on the wild melons; then 红色的鸟！ and the other colours, which to shoo'],
    ['这 是 鹤 吗 ？', 'Is this a crane?', 'guess what I am: a pupil guessing what you’ve changed into (and the same for everything you can change into, in the child’s game’s table)'],
    ['你 来 卖 包子 ！', 'You sell the steamed buns!', 'the bun seller, leaving you minding his stall'],
    ['我 要 两 个 包子 。', 'I want two steamed buns.', 'a customer at the bun stall (and 一个, 三个, 四个 the same)'],
    ['我 要 一 碗 米饭 。', 'I want a bowl of rice.', 'a customer at the bun stall (and 两碗)'],
    ['山 上 有 一 块 石头 。', 'On the mountain there was a stone.', 'the storyteller’s tale, each with a word missing for the crowd to shout: 石头'],
    ['石头 里 有 一 只 猴子 ！', 'In the stone there was a monkey!', 'the storyteller’s tale: 猴子'],
    ['猴子 吃 桃子 。', 'The monkey ate peaches.', 'the storyteller’s tale: 桃子'],
    ['山 上 有 一 个 瀑布 。', 'On the mountain there was a waterfall.', 'the storyteller’s tale: 瀑布 (is 一条瀑布 better?)'],
    ['瀑布 后面 有 一 个 家 。', 'Behind the waterfall there was a home.', 'the storyteller’s tale: 家'],
    ['猴子 是 王 ！', 'The monkey was king!', 'the storyteller’s tale: 王 (猴子当了王？)'],
    ['我 知道 了 ！', 'Now I know!', 'a little monkey at home, once you’ve taught the little ones the sea’s words (and 这是海马吗？ and the like, as they point at a picture and get it wrong now and then: the child’s game’s sentences, for the sea’s words)'],
    ['红色 的 海星 ！', 'The red starfish!', 'the sea turtle, calling out each of your starfish friends by its colour, for you to swim to (and 橙色, 黄色, 粉色 and 蓝色 the same way)']]
    .map(([zh, en, where]) => ({zh, en, where:`New on 12 December 2026 (the practice plan: more practice that feels like play): ${where}. Is it natural?`})),
  ...[['草 里 有 蛇 ！', 'There are snakes in the grass!', 'the rabbit by the long grass on the mountain path, before you’ve met your first snake (after it, 路上有蛇！ teaches 路)'],
    ['我 不 去 ！', 'I’m not going!', 'the big monkey, as the troop wonders where the river comes from and the old monkey says there are snakes up the mountain'],
    ['谁 去 看看 ？', 'Who will go and take a look?', 'the old monkey, next'],
    ['我 去 ！', 'I’ll go!', 'your monkey, next (as the stone monkey says 我进去！ in the book)'],
    ['你 一个 人 去 ？', 'On your own?', 'the old monkey, next'],
    ['我 不 怕 ！', 'I’m not scared!', 'your monkey, next; then the old monkey’s 再见！, and you set off up the path']]
    .map(([zh, en, where]) => ({zh, en, where:`New on 16 November 2026 (the start of the game, after playing it): ${where}. Is it natural?`})),
  ...[['一 ， 二 。 两 个 桃子 ！', 'One, two. Two peaches!', 'the teacher, teaching 两 (liǎng, two of something) as the second maths lesson at school: counting with 二, then how many there are with 两'],
    ['两 个 桃子', 'two peaches', 'an example on the card showing 二 and 两 side by side (二 for counting, 一，二，三！; 两 for two of something), whose line to remember is “Counting? 二. How many? 两”'],
    ['两 只 猴子', 'two monkeys', 'the card’s other example for 两'],
    ['我 要 两 块 石头 。', 'I need two stones.', 'the woodcutter, asking for two stones only in Chinese (it was 我要四块石头, four stones), teaching 两 to a game that doesn’t know it yet']]
    .map(([zh, en, where]) => ({zh, en, where:`New on 9 November 2026 (二 and 两): ${where}. Is it natural?`})),
  ...[['你 要 买 什么 ？', 'What do you want to buy?', 'the 老板 on Flower Fruit Mountain, as you shop, teaching 买 (to buy; it was the town’s fruit seller’s word): every purchase is now 我要买… with the thing missing, such as 我要买桃子 and 我要买蓝色的头带'],
    ['你 要 卖 什么 ？', 'What do you want to sell?', 'the 老板, once he buys your treasures (and the money changer, and the 老板 at home, in the human world)'],
    ['山 上 有 很多 宝贝 ！', 'There are lots of treasures on the mountain!', 'the old monkey, telling you about the treasures (宝贝 just for listening) before you find the first. Is 宝贝 right for treasures here, or would 宝物 be better?'],
    ['我 要 买 松子 ！', 'I want to buy pine nuts!', 'the 老板, before you’ve found any'],
    ['松子 ！ 你 要 卖 吗 ？', 'Pine nuts! Do you want to sell them?', 'the 老板, seeing your first pine nuts, teaching 卖 (to sell); then you sell him one with 我要卖松子, 卖 the missing word'],
    ['我 要 卖 松子', 'I want to sell some pine nuts.', 'what you say to sell a treasure, the treasure missing (and 我要卖羽毛, 珍珠, 玉, 人参, 金子)'],
    ['好看 ！', 'Lovely!', 'you, as something you bought for the Water Curtain Cave is set up there (a vase, a wind chime, a drum, a painting, a fish jar)'],
    ['红色 的 羽毛', 'a red feather', 'a feather you find on the grass, once you know its colour (and 黄色的羽毛, 蓝色的羽毛)'],
    ['鸟 有 羽毛 。', 'Birds have feathers.', 'the example sentence for 羽毛 (feather)'], ['海 里 有 珍珠 。', 'There are pearls in the sea.', 'the example sentence for 珍珠 (pearl)'],
    ['玉 是 绿色 的 。', 'Jade is green.', 'the example sentence for 玉 (jade)'], ['人参 在 松树 下面 。', 'The ginseng is under the pine trees.', 'the example sentence for 人参 (ginseng)'],
    ['金子 是 黄色 的 。', 'Gold is yellow.', 'the example sentence for 金子 (gold)'],
    ['两 文 钱 。', 'Two coins.', 'the town’s fruit seller, when you ask how much her apples are with 多少钱？ (How much?), which she teaches now (文 just for listening; 两, two of something, taught here to a game that doesn’t know it yet, as by the 老板 at home in chapter 2: his peaches are two coins too)'],
    ['宝贝 ！ 你 要 卖 吗 ？', 'A treasure! Do you want to sell it?', 'the money changer in the town, and the 老板 at home in the human world, seeing a treasure from the mountain, teaching 卖 to a game that doesn’t know it']]
    .map(([zh, en, where]) => ({zh, en, where:`New on 9 November 2026 (treasures and trading): ${where}. Is it natural?`})),
  ...[['来 ！', 'Come on!', 'the big monkey, raising his stick to spar with you as he gives it to you (a practice fight you can’t lose, instead of two notes on how to fight)'],
    ['路 上 有 蛇 ！', 'There are snakes on the path!', 'the rabbit by the long grass on the mountain path, once you’ve met your first snake, teaching 路 (path); it was 草里有蛇。'],
    ['瀑布 后面 有 洞 ！', 'There’s a cave behind the waterfall!', 'you, back out of the cave, telling the troop what you found (after 里面有什么？, and filling the gap 瀑布后面有洞); you told them about its beds, table and bowls'],
    ['这 是 什么 ？', 'What’s this?', 'the old monkey, as you show him round the cave, at its beds, its table and its bowls, each word’s card after it'],
    ['我 要 吃 苹果 ！', 'I want to eat an apple!', 'the hungry monkey’s second wish, once he’s eaten a peach (any fruit will do the first time) and you’ve helped the thirsty monkey, teaching 要 (want); or 我要吃桃子！ once he’s eaten an apple'],
    ['我 看见 树 ！', 'I can see a tree!', 'the little monkey’s game in the meadow, I spy (and 我看见花！ 我看见河！ 我看见石头！ 我看见山！ 我看见草！): you run to it and press A']]
    .map(([zh, en, where]) => ({zh, en, where:`New on 8 November 2026 (the gentler prologue): ${where}. Is it natural?`})),
  ...[['下 大雨 了 ！', 'It’s raining hard!', 'your monkey, as it first rains heavily (some days’ rain is light, some heavy), teaching 大雨 (heavy rain, How it’s made: 大 big + 雨 rain)'],
    ['雨 太 大 了 ！', 'The rain’s too heavy!', 'anyone with nothing new to say while it rains heavily (in light rain they say 下雨了！)']]
    .map(([zh, en, where]) => ({zh, en, where:`New on 7 November 2026: ${where}. Is it natural?`})),
  ...[['晚上 了 ， 睡觉 吧 ！', 'It’s night: time to sleep!', 'your monkey, as night falls for the first time (the day now goes round: about 15 minutes of day, then 5 of night), teaching 晚上. Is 晚上了 natural for “it’s night now”, or would 天黑了 be better (天黑 would be new, just for listening)?'],
    ['下 雨 了 ！', 'It’s raining!', 'your monkey, as it first rains (now and then, in the daytime), teaching 雨 (rain); and anyone with nothing new to say while it rains'],
    ['晚上 好 ！', 'Good evening!', 'people in the human world still up at night (the night market’s stallholders, the teahouse, the boatman), with nothing new to say']]
    .map(([zh, en, where]) => ({zh, en, where:`New on 7 November 2026: ${where}. Is it natural?`})),
  ...[['这 是 我们 的 ！', 'This is ours!', 'the little demon guarding the cart of the troop’s things, as it stops you'],
    ['我 要 碗 。', 'I want the bowls.', 'the hungry monkey, wanting the troop’s bowls taken off the cart, to go back on the feast’s table (and 我要桃子。 我要苹果。, already in the game)'],
    ['我 要 蜂蜜 。', 'I want the honey.', 'the hungry monkey, the same, the honey'], ['我 要 牛奶 。', 'I want the milk.', 'the hungry monkey, the same, the jug of milk'],
    ['车 上 有 桃子 。', 'There are peaches on the cart.', 'the example sentence for the new word 车 (cart)']]
    .map(([zh, en, where]) => ({zh, en, where:`New on 7 November 2026: ${where}. Is it natural?`})),
  {zh:'我 没有 真正 的 名字 。 大家 都 叫 我 美猴王 。', en:'I don’t have a real name. Everyone calls me Handsome Monkey King.', where:'New on 6 November 2026: your answer when the master asks your name (你叫什么名字？), before he names you 孙悟空; it was 我没有名字。 (I don’t have a name.), which sounded wrong, as everyone calls you 美猴王. Is 真正的名字 natural here, or would 我没有名字，大家都叫我美猴王。 be better?'},
  ...[['我 饿 了 ！ 我 要 牛 ！', 'I’m hungry! I want the cow!'], ['我 不 怕 你 ！', 'I’m not scared of you!'], ['我 怕 你 ！', 'I’m scared of you!']]
    .map(([zh, en]) => ({zh, en, where:'New on 3 November 2026: the bear at the pasture’s rocks, as it rears up, as it gets angry at half its health, and as it lumbers off beaten'})),
  {zh:'草 上 有 鸟 。', en:'There are birds on the grass.', where:'New on 1 November 2026: a monkey in the meadow, telling you where to find birds (they land on the grass near you; it said 树上有鸟, in the trees, where you never find them). Is 草上有鸟 natural, or should it be 草地上有鸟 (草地 would be a new word, just for listening)?'},
  ...[['石头 里 有 猴子 。', 'There is a monkey inside the stone.'], ['我 是 猴子 。', 'I am a monkey.'], ['我 有 朋友 。', 'I have friends.'],
    ['我 吃 桃子 ， 喝 水 。', 'I eat peaches and drink water.'], ['草 里 有 动物 。', 'There are animals in the grass.'],
    ['树 上 有 鸟 。', 'There are birds in the trees.'], ['河 里 有 鱼 。', 'There are fish in the river.'],
    ['山 上 有 瀑布 ！', 'There is a waterfall on the mountain!']]
    .map(([zh, en]) => ({zh, en, where:'The new, shorter story at the waterfall (in the game)'})),
  ...[['瀑布 后面 有 什么 ？', 'What’s behind the waterfall?', 'The old monkey, as the troop gathers at the waterfall'],
    ['谁 跳 进去 ， 谁 就 是 王 ！', 'Whoever jumps in will be king!', 'The big monkey, daring the troop'],
    ['我 怕 ！', 'I’m scared!', 'The little monkey'],
    ['里面 有 什么 ？', 'What’s inside?', 'The old monkey, when you come back out of the cave'],
    ['太 好 了 ！ 我们 去 看看 ！', 'Wonderful! Let’s go and see!', 'The old monkey'],
    ['河 上 有 桥 。', 'There is a bridge over the river.', 'The example on 桥 (bridge)’s page in the Word Scroll'],
    ['水帘洞', 'Water Curtain Cave', 'What the stone tablet (石碑 shíbēi: please check this name too) in the cave says']]
    .map(([zh, en, where]) => ({zh, en, where:'Chapter 1, part A (in the game): ' + where})),
  ...[['这 是 我们 的 家 ！', 'This is our home!', 'The old monkey, when the troop moves into the cave'],
    ['你 是 我们 的 王 ！', 'You are our king!', 'The big monkey, for the troop (then you’re called 美猴王 Měi Hóuwáng: please check this name too)'],
    ['一 ！', 'One!', 'The old monkey, counting the troop into the cave as each monkey comes in (teaching 一; changed on 21 October 2026 from 一只猴子。: see the question below)'],
    ['一 ， 二 ！', 'One, two!', 'The old monkey, counting (teaching 二; it was 两只猴子。)'],
    ['一 ， 二 ， 三 ！', 'One, two, three!', 'The old monkey, counting (teaching 三; it was 三只猴子。)']]
    .map(([zh, en, where]) => ({zh, en, where:'Chapter 1, part B (in the game): ' + where})),
  ...[['我 饿 了 。 我 要 吃 水果 ！', 'I’m hungry. I want to eat some fruit!', 'The hungry monkey now asks for fruit (水果), not a peach'],
    ['这 是 桃子 。 我 要 吃 苹果 ！', 'This is a peach. I want to eat an apple!', 'The hungry monkey, if you bring the peach again when his second wish is the apple (since 8 November 2026 any fruit will do the first time)'],
    ['苹果 ！ 太 好 了 ！', 'An apple! Wonderful!', 'The hungry monkey, when you bring the apple he wants (changed on 24 October 2026 from 你有苹果吗？: 有 yǒu sounded too like the 要 yào you say next; the same for the peach, 桃子！太好了！, and the water, 水！太好了！)'],
    ['我 要 吃 苹果 。', 'I want to eat an apple.', 'The sentence you finish when you give him the apple']]
    .map(([zh, en, where]) => ({zh, en, where:'The prologue, changed on 17 October 2026: ' + where})),
  ...[['水 从 山 上 来 。', 'The water comes from up the mountain.', 'The sheep (the fox until 23 October 2026), at the fork in the river valley'],
    ['去 找 动物 吧 ！', 'Go and find the animals!', 'A monkey across the river, giving advice'],
    ['老板 有 苹果 。', 'The shop owner has apples.', 'A monkey across the river, giving advice'],
    ['累 了 吗 ？ 去 床 上 睡觉 吧 ！', 'Tired? Go and sleep in a bed!', 'A monkey just inside the cave’s entrance (teaching 睡觉 shuìjiào, to sleep; 累 lèi, tired, is just for listening)']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 18 and 19 October 2026: ' + where})),
  ...[['我 是 老 猴子 。 这 是 花果山 。', 'I’m the old monkey. This is Flower Fruit Mountain.', 'The old monkey, after your first 你好'],
    ['去 找 猴子 吧 ！', 'Go and find the monkeys!', 'The old monkey, sending you to help the troop'],
    ['饿 猴子 要 吃 水果 。', 'The hungry monkey wants to eat some fruit.', 'The old monkey, checking in'],
    ['渴 猴子 要 喝 水 。', 'The thirsty monkey wants to drink some water.', 'The old monkey, checking in'],
    ['水果 在 树 上 。', 'Fruit grows on the trees.', 'The hungry monkey, after asking for fruit'],
    ['河 里 有 水 。', 'There’s water in the river.', 'The thirsty monkey, after asking for water'],
    ['我 要 吃 桃子 ！', 'I want to eat a peach!', 'A monkey of the troop'],
    ['树 上 有 鸟 。', 'There are birds in the trees.', 'A monkey of the troop (also in the story at the waterfall)']]
    .map(([zh, en, where]) => ({zh, en, where:'The prologue, more dialogue on 18 October 2026 (in the game): ' + where})),
  ...[['水 从 哪里 来 ？', 'Where does the water come from?', 'The little monkey, when the rocks have rolled away'],
    ['山 上 有 蛇 。', 'There are snakes up the mountain.', 'The old monkey, before you set off up the mountain path (山路 shānlù: please check this name too)'],
    ['山 上 有 瀑布 ！', 'There’s a waterfall up the mountain!', 'You, back from the top of the path (also in the story at the waterfall)'],
    ['山 上 有 路 。', 'There is a path up the mountain.', 'The example on 路 (path)’s page in the Word Scroll'],
    ['这 是 棍子 。', 'This is a stick.', 'The big monkey, giving you a stick before you set off'],
    ['花 上 有 蜜蜂 。', 'There is a bee on the flower.', 'The example on 蜜蜂 (bee)’s page'],
    ['山 上 有 野猪 。', 'There is a wild boar on the mountain.', 'The example on 野猪 (wild boar)’s page']]
    .map(([zh, en, where]) => ({zh, en, where:'The prologue, up the stream, 18 October 2026 (in the game): ' + where})),
  ...[['水帘洞 是 我们 的 家 。', 'The Water Curtain Cave is our home.'], ['你 很 勇敢 ！', 'You are very brave! (很 hěn, very; 勇敢 yǒnggǎn, brave)'],
    ['美猴王 ！', 'Handsome Monkey King!'], ['从此 ， 花果山 的 猴子 很 快乐 。', 'From then on, the monkeys of Flower Fruit Mountain were very happy. (从此 cóngcǐ, from then on; 快乐 kuàilè, happy)']]
    .map(([zh, en]) => ({zh, en, where:'New on 21 October 2026 (in the game): the scene of becoming king, which ends the prologue (its third caption, 你是我们的王！, is the big monkey’s line from before)'})),
  ...[['我们 有 家 了 ！', 'We have a home now!', 'The old monkey, at the start of chapter 1, before showing you the troop’s new home ground'],
    ['这里 很 大 ！', 'It’s so big here!', 'The old monkey, arriving at the home ground beside the waterfall (这里 zhèlǐ, here; the place is called 家园 jiāyuán, home ground: please check this name too)']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 21 October 2026 (in the game): ' + where})),
  ...[['我们 要 木头 和 小 石头 ！', 'We want wood and small stones!', 'The big monkey, who wants to build the school (木头 mùtou, wood, is just for listening until you find some)'],
    ['我们 要 木头 。', 'We want wood.', 'The big monkey, if you come back without the wood'],
    ['我们 也 要 小 石头 。', 'We want small stones too.', 'The big monkey, if you come back without the stones'],
    ['木头 ！ 太 好 了 ！', 'Wood! Wonderful!', 'The big monkey, when you bring the wood (it was 你有木头吗？ till 24 October 2026)'],
    ['石头 ！ 太 好 了 ！', 'Stones! Wonderful!', 'The big monkey, when you bring the small stones (it was 你有石头吗？)'],
    ['我们 要 木头 。', 'We want wood.', 'The sentence you finish when you give him the wood (filling in 木头)'],
    ['我们 要 小 石头 。', 'We want small stones.', 'The sentence you finish when you give him the stones (filling in 石头)'],
    ['你 要 木头 吗 ？', 'Do you want wood?', 'A squirrel in the pine wood (the place is called 松林 sōnglín, pine wood: please check this name too), showing you the dry, dead pines']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 21 October 2026 (in the game), building the school: ' + where})),
  ...[['我们 来 盖 学校 吧 ！', 'Let’s build the school!', 'The big monkey, once the school’s frame is up (盖 gài, to build a house, is just for listening)'],
    ['我们 有 木头 ， 也 有 石头 。', 'We have wood, and stones too.', 'The scene of the troop building the school, caption 1'],
    ['一 ， 二 ， 三 ！', 'One, two, three!', 'Caption 2, as the troop lifts the walls'],
    ['太 好 了 ！', 'Wonderful!', 'Caption 3, as the roof goes on'],
    ['这 是 我们 的 学校 ！', 'This is our school!', 'Caption 4, teaching 学校 xuéxiào, school (also the name of the place inside: please check it as a name too)'],
    ['上课 ！', 'Class is starting!', 'The old monkey, the teacher now, starting a lesson (上课 shàngkè, just for listening)'],
    ['老师 好 ！', 'Hello, teacher!', 'The class (the little monkey) greeting him, teaching 老师 lǎoshī, teacher'],
    ['同学 们 好 ！', 'Hello, class!', 'The teacher’s reply (同学们 tóngxuémen; 们 is just for listening)'],
    ['我们 是 同学 ！', 'We’re classmates!', 'The little monkey at school, teaching 同学 tóngxué, classmate'],
    ['下课 ！', 'Class is over!', 'The teacher, after a lesson (下课 xiàkè, just for listening)']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 21 October 2026 (in the game), the school opens: ' + where})),
  ...[['一 ， 二 ， 三 ， 四 ！', 'One, two, three, four!', 'The teacher counting peaches onto his table, teaching 四 sì, four (and the same, one more each time, for 五 wǔ, 六 liù, 七 qī, 八 bā, 九 jiǔ and 十 shí: one, two… up to ten)'],
    ['桌子 上 有 几 个 桃子 ？', 'How many peaches are on the table?', 'The teacher, asking how many (几 jǐ and 个 gè are just for listening); the same with 苹果 (apples) and 碗 (bowls)'],
    ['这里 有 几 只 猴子 ？', 'How many monkeys are there?', 'The teacher, asking how many of something alive (几只); the same with 兔子 (rabbits) and 鸟 (birds)']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 21 October 2026 (in the game), the number lessons at school: ' + where})),
  ...[['这 是 黑色 。', 'This is black.', 'The teacher opening a pot of paint, teaching 黑色 hēisè, black (and the same for 蓝色 lánsè blue, 绿色 lǜsè green, 棕色 zōngsè brown, 橙色 chéngsè orange and 粉色 fěnsè pink)']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 21 October 2026 (in the game), the colour lessons at school: ' + where})),
  ...[['鹿 在 吃 草 。', 'The deer is eating grass.', 'The example on 鹿 (lù, deer)’s page: a deer you make friends with, in a sunny clearing in the pine wood'],
    ['草 里 有 狼 。', 'There is a wolf in the grass.', 'The example on 狼 (láng, wolf)’s page: wolves jump out of the long grass in the pine wood, to fight']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 21 October 2026 (in the game), the bigger pine wood: ' + where})),
  {zh:'树 上 有 蜘蛛 。', en:'There is a spider in the tree.', where:'New on 21 October 2026 (in the game): the example on 蜘蛛 (zhīzhū, spider)’s page; the spider takes the bee’s place in the long grass on the way up the mountain path'},
  {zh:'对不起 ！', en:'Sorry!', where:'New on 20 October 2026 (in the game): the hungry monkey, once he’s eaten, saying sorry for being so fussy; you reply 没关系 (méi guānxi, that’s OK)'},
  ...[['这 是 红色 。', 'This is red.', 'The teacher opening a pot of paint, teaching 红色 hóngsè, red (and the same for 黄色 huángsè, yellow, and 白色 báisè, white): the first three colours now, taught by the big monkey’s flowers in the prologue until now'],
    ['我们 去 刷 灯笼 吧 ！', 'Let’s go and paint the lanterns!', 'The class, going out to paint the school’s lanterns red (灯笼 dēnglong, lanterns, and 刷 shuā, to paint with a brush, just for listening): see the question below. (Since 24 October 2026 the other colours paint nothing: the sign, the step, the door, the roof, the windows, the walls and the pillars stay as they were built.)'],
    ['灯笼 是 红色 的 ！', 'The lanterns are red!', 'Once they’re painted']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 22 October 2026 (in the game), red, yellow and white at school: ' + where})),
  ...[['学校 很 好看 ！', 'The school looks lovely!', 'The big monkey, once you know red, yellow and white from the school’s first colour lesson (好看 hǎokàn, lovely, just for listening)'],
    ['我们 来 种花 吧 ！', 'Let’s plant some flowers!', 'The big monkey (种花 zhòng huā, to plant flowers, just for listening: written as one piece, so a voice saying it on its own can’t read 种 as zhǒng)'],
    ['我 要 红色 、 黄色 和 白色 的 花 ！', 'I want red, yellow and white flowers!', 'The big monkey, asking for flowers to plant in front of the school: see the question below about white flowers'],
    ['红色 的 花', 'A red flower', 'What you see on a card when you pick a red flower for him (and 黄色的花, a yellow flower, and 白色的花, a white flower)'],
    ['花 ！ 太 好 了 ！', 'Flowers! Wonderful!', 'The big monkey, when you bring them (it was 你有花吗？)'],
    ['我 要 红色 的 花 。', 'I want a red flower.', 'The sentence you finish when you give him the flowers (filling in 红色)']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 22 October 2026 (in the game), flowers for the school (the big monkey’s flowers were in the prologue until now): ' + where})),
  {zh:'南天门', py:'Nán Tiān Mén', en:'the Southern Gate of Heaven', where:'New on 23 October 2026 (in the game): written on the plaque of the gate of heaven in the opening, when the light from the little monkey’s eyes reaches heaven and two gods step out of it to look (in the book, 千里眼 Qiānlǐ Yǎn, Thousand-Mile Eye, and 顺风耳 Shùnfēng Ěr, Wind-Following Ear; the game doesn’t name them). Written left to right, in simplified characters (门): please check that reads naturally on a gate of heaven'},
  {zh:'这里 有 几 个 石头 ？', en:'How many stones are there?', where:'New on 23 October 2026 (in the game): two little monkeys on the hillside, building a tower of stones, as the troop does in the book (砌宝塔), ask you to count its stones with them. 块 (kuài) is the usual measure word for stones (几块石头): is 几个石头 natural for small stones, said by a child, or should it be 几块?'},
  {zh:'我们 在 玩 水 ！', en:'We’re playing in the water!', where:'New on 23 October 2026 (in the game): two little monkeys splashing each other in the hillside’s brook, as the troop washes by the stream in the book (绿水涧边随洗濯), when you say hello'},
  {zh:'羊 吃 草 。', en:'Sheep eat grass.', where:'New on 23 October 2026 (in the game): the example on 羊 (yáng, sheep)’s page. A sheep you make friends with in the meadow takes the fox’s place in the prologue, so you meet 羊, then 山羊 (shānyáng, goat): a mountain sheep. The fox comes in chapter 1, on the hillside'},
  {zh:'来 看看 ！', en:'Come and take a look!', where:'New on 24 October 2026 (in the game): the goat on the hillside’s lookout, the first time you come up beside it, before it walks you to its railing to show you the view (it said 去看看！, go and take a look, and a player walked on without looking)'},
  ...[['我们 有 家 ， 也 有 学校 ！', 'We have a home, and a school too!', 'The old monkey at school, after your first two lessons, teaching 有 yǒu, to have (a word without a picture, as 要 is): then it’s time for a great feast, for the whole troop'],
    ['我 有 桃子 。', 'I have peaches.', 'A sentence you finish in a lesson, to practise 有 (filling in 有)'],
    ['我 有 朋友 。', 'I have friends.', 'Another, to practise 有 (also in the story at the waterfall)']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 24 October 2026 (in the game), the feast announced: ' + where})),
  ...[['这 是 我们 的 大 桌子 ！', 'This is our big table!', 'The hungry monkey, by the feast’s big table under the big tree'],
    ['我们 有 桃子 ， 也 有 苹果 ！', 'We have peaches, and apples too!', 'The hungry monkey'],
    ['我们 没有 蜂蜜 ！', 'We don’t have any honey!', 'The hungry monkey, teaching 没有 méiyǒu, don’t have (蜂蜜 fēngmì, honey, just for listening till the bees)'],
    ['我 要 吃 蜂蜜 ！', 'I want to eat honey!', 'The hungry monkey'],
    ['我们 有 桃子 。', 'We have peaches.', 'The feast’s list, A at the table (and 我们有苹果。, we have apples)'],
    ['我们 没有 蜂蜜 。', 'We don’t have any honey.', 'The feast’s list'],
    ['我 没有 苹果 。', 'I don’t have any apples.', 'A sentence you finish in a lesson, to practise 没有 (filling in 没有)']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 24 October 2026 (in the game), the hungry monkey at the feast’s table: ' + where})),
  ...[['我们 来 捉迷藏 吧 ！', 'Let’s play hide and seek!', 'A little monkey at the home ground (捉迷藏 zhuō mícáng, hide and seek, just for listening)'],
    ['一 ， 二 ， 三 ， 四 ， 五 ， 六 ， 七 ， 八 ， 九 ， 十 ！', 'One, two, three, four, five, six, seven, eight, nine, ten!', 'You, counting with your eyes covered'],
    ['我 来 了 ！', 'Here I come!', 'You, when you’ve counted to ten (is this what children say in hide and seek?)'],
    ['我 在 大 树 后面 ！', 'I’m behind the big tree!', 'The little monkey, calling out where it’s hiding'],
    ['我 在 桌子 下面 ！', 'I’m under the table!', 'The little monkey (下面 xiàmiàn, under, just for listening)'],
    ['我 在 桥 下面 ！', 'I’m under the bridge!', 'The little monkey'],
    ['我 在 水 里 ！', 'I’m in the water!', 'The little monkey, in the pool'],
    ['我 在 花 里 ！', 'I’m in the flowers!', 'The little monkey, in the patch of flowers (would 花丛里, in the flowerbed, be more natural? 花丛 isn’t a word in the game)'],
    ['找到 你 了 ！', 'Found you!', 'You, finding it (找到 zhǎodào, to find, just for listening)']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 25 October 2026 (in the game), hide and seek: ' + where})),
  ...[['河边', 'The riverside', 'The name of the new path east from the home ground, along the stream, to the bees’ valley (shown and said as you arrive: is 河边 a good name for a place, or would 小河边 or another be better?)', 'hé biān'],
    ['蝴蝶 在 花 上 。', 'The butterfly is on the flower.', 'The example on 蝴蝶 (húdié, butterfly)’s page in the Word Scroll: a butterfly flutters over the wildflowers on the riverside'],
    ['百花谷', 'Valley of a Hundred Flowers', 'The name of the bees’ valley, at the end of the riverside (in the game since v266: please check the name)', 'Bǎi huā gǔ'],
    ['去 找 蜂王 吧 ！', 'Go and find the queen bee!', 'The sixth bee you make friends with in their valley (蜂王 fēngwáng, the queen bee, just for listening till you meet her: is 蜂王 right for a queen bee?). As each bee becomes your friend, you count them aloud: 一！, 一，二！ … up to 一，二，三，四，五，六！ (the counting lines the old monkey and the teacher say too)']]
    .map(([zh, en, where, py]) => ({zh, en, py, where:'New on 25 October 2026 (in the game), the way to the bees: ' + where})),
  {zh:'花 里 有 蜜蜂 ， 也 有 黄蜂 ！', en:'There are bees in the flowers, and wasps too!', where:'New on 26 October 2026 (in the game), the bees’ valley: the butterfly from the riverside’s wildflowers, fluttering in after you the first time you come into the valley, to tell you who lives in its tall flowers (蜜蜂 mìfēng, bee, and 黄蜂 huángfēng, wasp, just for listening till you meet them). It replaces 花里有黄蜂！, the example on 黄蜂’s page. Would 花丛里 (in the flowers) be more natural than 花里?'},
  ...[['你 要 什么 ？', 'What do you want?', 'The queen bee (蜂王 fēngwáng, taught on her card as she comes out of her old hollow tree; how it’s made: 蜂 bee + 王 king = 蜂王 queen bee: is that true to say?)'],
    ['我们 要 蜂蜜 ！', 'We want honey!', 'You, answering the queen bee (蜂蜜 fēngmì, honey, just for listening till the first honey). Then you play her word game to win her over'],
    ['好 ！ 我们 去 你 家 吧 ！', 'OK! Let’s go to your home!', 'The queen bee, won over: she and her swarm follow you home to the troop'],
    ['这里 有 花 ！', 'There are flowers here!', 'The queen bee, at the troop’s home ground, by the wildflowers where their hive will be'],
    ['我们 有 蜜蜂 了 ！', 'We have bees now!', 'The hungry monkey, once you’ve brought the bees home (he wants honey for the feast)']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 25 October 2026 (in the game), the queen bee: ' + where})),
  ...[['这 是 我们 的 家 ！', 'This is our home!', 'The queen bee, as the troop finishes building the bees a hive by the wildflowers at the home ground (three log hives with straw caps); then she and her swarm fly in'],
    ['我 要 吃 蜂蜜', 'I want to eat honey.', 'The sentence you complete (choosing 蜂蜜) to give the hungry monkey the honey you took from the hive. 蜂蜜 (fēngmì, honey) is taught as you take it; how it’s made: 蜂 bee + 蜜 honey = 蜂蜜 honey (and 蜜蜂, the other way round, is a bee: is that true to say?)'],
    ['蜂蜜 ！ 太 好 了 ！', 'Honey! Wonderful!', 'The hungry monkey, when you bring him the honey'],
    ['我们 有 蜂蜜 了 ！', 'We have honey now!', 'The hungry monkey, as he pours the honey into the empty bowl on the feast’s table'],
    ['我们 有 蜂蜜 。', 'We have honey.', 'The feast’s list at its big table, once the honey is in its bowl (before: 我们没有蜂蜜。)']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 25 October 2026 (in the game), the bees’ hive and honey: ' + where})),
  ...[['牧场', 'The pasture', 'The name of the new place south of the home ground, past the bridge: a way down through pines, then a sunny, open pasture with a spring, where a cow is lost (shown and said as you arrive: is 牧场 right for a wild mountain pasture with no farmer, or would 草地 or another name be better?)', 'mù chǎng'],
    ['山 上 有 牛 ！', 'There’s a cow on the mountain!', 'The thirsty monkey’s news (牛 niú, cow, just for listening till you find it). It’s one cow, lost and alone: would 山上有一头牛！ be more natural? (头 isn’t a word in the game yet)'],
    ['我 怕 狼 ！', 'I’m scared of wolves!', 'The cow, as you find it by its spring in the pasture (牛 taught on its card as you meet it, and said straight away)']]
    .map(([zh, en, where, py]) => ({zh, en, py, where:'New on 26 October 2026 (in the game), the lost cow: ' + where})),
  ...[['这 是 你 的 家 ！', 'This is your home!', 'You, to the cow, as you lead it into the pen the troop has built it, by the road'],
    ['我 有 家 了 ！', 'I have a home now!', 'The cow, in its pen, whenever you talk to it after that'],
    ['我 要 喝 牛奶 ！', 'I want to drink milk!', 'The thirsty monkey, as the cow gives you some of its milk (牛奶 niúnǎi), its thank-you; and the sentence you finish as you give it to him: 我要喝牛奶'],
    ['牛奶 ！ 太 好 了 ！', 'Milk! Wonderful!', 'The thirsty monkey, when you bring him the milk (as 水！太好了！ for water)'],
    ['我们 有 牛奶 了 ！', 'We have milk now!', 'The hungry monkey, as the troop sets up a second table for the feast, with the milk on it'],
    ['我们 有 牛奶 。', 'We have milk.', 'The feast’s list, at its tables'],
    ['酸奶 是 白色 的 。', 'Yoghurt is white.', 'The example on 酸奶 (suānnǎi, yoghurt)’s page in the Word Scroll'],
    ['奶酪 是 黄色 的 。', 'Cheese is yellow.', 'The example on 奶酪 (nǎilào, cheese)’s page']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 26 October 2026 (in the game), the cow’s new home: ' + where})),
  ...[['我 要 做 吃 的 ！', 'I’m going to make something to eat!', 'The thirsty monkey, taking some of the cow’s milk to his little dairy by its pen (做 zuò, to make, just for listening). Is it natural? Would 我要做好吃的！ (I’m going to make something tasty!) be better?'],
    ['好 了 ！', 'It’s ready!', 'The thirsty monkey, when what he’s made is ready: yoghurt (酸奶), then cheese (奶酪)'],
    ['我们 有 酸奶 。', 'We have yoghurt.', 'The feast’s list, at its tables'],
    ['我们 有 奶酪 。', 'We have cheese.', 'The feast’s list, at its tables']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 26 October 2026 (in the game), the little dairy: ' + where})),
  ...[['课程表', 'kè chéng biǎo', 'Timetable', 'The title of the card where you choose a lesson at school, and the chart on the classroom wall'],
    ['数学', 'shù xué', 'Maths', 'The number lessons’ subject, a tab on the timetable'],
    ['美术', 'měi shù', 'Art', 'The colour lessons’ subject (the class paints, and chooses paints): is 美术 right, or would another name suit lessons about colours better?'],
    ['练习', 'liàn xí', 'Practice', 'The timetable’s tab for a practice lesson, which asks about the words you know']]
    .map(([zh, py, en, where]) => ({zh, py, en, where:'New on 28 October 2026 (in the game), the school’s timetable, names shown with pinyin and English, not words to learn: ' + where})),
  ...[['体育', 'tǐ yù', 'PE', 'PE’s subject on the timetable: is 体育 what a Chinese primary school would call it?'],
    ['操场', 'cāo chǎng', 'Sports ground', 'The yard where PE happens: a sandy running track, a war drum, banners, practice staffs, stone padlocks and plum-blossom poles. Is 操场 right for an ancient one, or would 练武场 (liànwǔchǎng, martial arts practice ground) suit better?']]
    .map(([zh, py, en, where]) => ({zh, py, en, where:'New on 28 October 2026 (in the game), PE: ' + where})),
  ...[['一 ， 二 ， 三 ， 跑 ！', 'One, two, three, run!', 'The teacher, starting a race, teaching 跑 (to run). Is this what children say at the start of a race? (预备，跑！ is the other common one, but it has a new word.)'],
    ['很 好 ！', 'Very good!', 'The teacher at the finish of the race, however you did, and after the jog'],
    ['我们 去 跑步 吧 ！', 'Let’s go running!', 'The teacher, starting PE’s second lesson, teaching 跑步 (to go running, to jog): the class jogs once round the track']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 28 October 2026 (in the game), PE: ' + where})),
  ...[['我 来 了 ！', 'Here I am!', 'The 老板 (shop owner), come up from the meadow to the troop’s home ground to open a new shop'],
    ['这里 很 好 ！', 'It’s nice here!', 'The 老板, by the way in, where the troop builds his new shop'],
    ['我 要 蓝色 的 头带', 'I want the blue headband.', 'The sentence you finish to buy a headband at his shop (filling in the colour): one for each colour you know, 红色 黄色 白色 黑色 蓝色 绿色 棕色 橙色 粉色. Is 我要蓝色的头带 natural, or would 我要一条蓝色的头带 be better (条 isn’t a word in the game yet)?'],
    ['我 戴 蓝色 的 头带', 'I wear my blue headband.', 'Your monkey, putting a headband on in your wardrobe (one for each colour)'],
    ['我 要 桃子', 'I want a peach.', 'The sentence you finish to buy a peach at his shop'],
    ['我 要 蜂蜜', 'I want some honey.', 'The sentence you finish to buy honey at his shop'],
    ['我 要 鱼饵', 'I want some bait.', 'The sentence you finish to buy bait (鱼饵 yú’ěr, worms for fishing) at his shop']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 29 October 2026 (in the game), the 老板’s new shop: ' + where})),
  ...[['我 要 吃 大 鱼 ！', 'I want to eat a big fish!', 'The hungry monkey, wanting a big fish for the feast (大 just for listening, till you catch one)'],
    ['河 里 有 鱼 ！', 'There are fish in the river!', 'The fishing monkey by the stream at the home ground (钓鱼猴子 diàoyú hóuzi, his name in the game: is that a natural name?)'],
    ['这 是 鱼竿 。', 'This is a fishing rod.', 'The fishing monkey, giving you a rod (鱼竿 yúgān). How it’s made: 鱼 yú (fish) + 竿 gān (pole) = 鱼竿 fishing rod'],
    ['太 小 了 ！', 'It’s too small!', 'You, catching your first fish, a tiny one, and letting it go: teaching 小 (xiǎo, little)'],
    ['鱼 很 大 ！', 'The fish is so big!', 'You, catching a big fish: teaching 大 (dà, big). How it’s made: drawn like someone stretching their arms out wide, to show how big something is (is that a fair way to explain 大?)'],
    ['这 是 小 鱼', 'This is a little fish.', 'The sentence you finish (choosing 小 or 大) each time you catch a little fish, once you know both'],
    ['这 是 大 鱼', 'This is a big fish.', 'The sentence you finish as you give the hungry monkey the big fish, and each time you catch one'],
    ['鱼 ！ 太 好 了 ！', 'A fish! Wonderful!', 'The hungry monkey, as you bring him the fish'],
    ['我们 有 鱼 了 ！', 'We have fish now!', 'The hungry monkey, as the fish goes on the feast’s table'],
    ['我们 没有 鱼 。', 'We don’t have any fish.', 'The feast’s list, till you’ve caught one'],
    ['我 要 大 桃子', 'I want a big peach.', 'A sentence you finish in a lesson, to practise 大 (or 要, 我)'],
    ['我 有 小 鱼', 'I have a little fish.', 'A sentence you finish in a lesson, to practise 小']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 29 October 2026 (in the game), fishing: ' + where})),
  ...[['我 要 吃 虾 ！', 'I want to eat shrimp!', 'The hungry monkey, wanting shrimp for the feast (虾 xiā just for listening, till you catch one)'],
    ['虾 ！ 太 好 了 ！', 'Shrimp! Wonderful!', 'The hungry monkey, as you bring him three shrimp'],
    ['这 是 虾', 'This is a shrimp.', 'The sentence you finish (choosing 虾 or 鱼) as you give him the shrimp, and each time you catch one after that'],
    ['我们 有 虾 了 ！', 'We have shrimp now!', 'The hungry monkey, as a bowl of shrimp goes on the feast’s table'],
    ['我们 没有 虾 。', 'We don’t have any shrimp.', 'The feast’s list, till you’ve brought them'],
    ['我们 有 虾 。', 'We have shrimp.', 'The feast’s list, once they’re on the table']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 29 October 2026 (in the game), shrimp in the riverside’s clear brook: ' + where})),
  ...[['我 要 吃 螃蟹 ！', 'I want to eat crab!', 'The hungry monkey, wanting a crab for the feast (螃蟹 pángxiè just for listening, till you catch one)'],
    ['海 很 大 ！', 'The sea is so big!', 'You, the first time you come down to the shore (海边 hǎibiān, a draft name) and see the sea (海)'],
    ['螃蟹 ！ 太 好 了 ！', 'A crab! Wonderful!', 'The hungry monkey, as you bring him a crab'],
    ['这 是 螃蟹', 'This is a crab.', 'The sentence you finish (choosing 螃蟹, 虾 or 鱼) as you give him the crab, and each time you catch one after that'],
    ['我们 有 螃蟹 了 ！', 'We have crab now!', 'The hungry monkey, as the crab goes on a table of its own'],
    ['我们 没有 螃蟹 。', 'We don’t have any crab.', 'The feast’s list, till you’ve brought one'],
    ['我们 有 螃蟹 。', 'We have crab.', 'The feast’s list, once it’s on the table']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 29 October 2026 (in the game), a crab from the shore below the meadow: ' + where})),
  ...[['我们 考试 吧 ！', 'Let’s have an exam!', 'The teacher (the old monkey), once every food is on the feast’s tables: the area’s word test, before the feast (考试 kǎoshì just for listening)'],
    ['我们 有 桃子 ， 有 蜂蜜 ， 有 鱼 ！', 'We have peaches, honey and fish!', 'The feast scene, as it begins: the whole troop round the tables'],
    ['小 猴子 很 快乐 ！', 'The little monkey was very happy!', 'The feast scene, after the old monkey’s story of your first days (the story checked before): teaches 快乐; also the Word Scroll’s example for 快乐, as 小猴子很快乐。'],
    ['可是 美猴王 不 快乐 。', 'But the Monkey King isn’t happy.', 'The feast scene: you, at dusk, alone on a rock'],
    ['我们 会 老 ……', 'We’ll all grow old…', 'The feast scene: why he’s sad (told gently, for children)'],
    ['海 那边 有 神仙 。', 'Across the sea, there are immortals.', 'The feast scene: the old monkey, by the sea (in the book an old gibbon tells him)'],
    ['神仙 不会 老 ！', 'Immortals never grow old!', 'The feast scene: the old monkey'],
    ['我 要 去 找 神仙 ！', 'I’m going to find them!', 'The feast scene: you, at sunrise'],
    ['我们 来 做 木筏 吧 ！', 'Let’s make a raft!', 'The big monkey, after the feast (木筏 mùfá just for listening, till it’s built)'],
    ['我们 等 你 ！', 'We’ll wait for you!', 'The old monkey, seeing you off on the shore, after the troop’s 再见！'],
    ['美猴王 坐 木筏 走 了 。', 'The Monkey King sailed away on his raft.', 'The scene of you sailing away, the troop waving from the shore, after 再见！ and 我们等你！']]
    .map(([zh, en, where]) => ({zh, en, where:'New on 29 October 2026 (in the game), the end of chapter 1: ' + where})),
  {zh:'你好 ！ 我 是 大 猴子 。', en:'Hello! I’m the big monkey.', where:'New on 24 October 2026 (in the game): the big monkey in the meadow (大猴子 dà hóuzi, his name in the game), saying who he is, teaching 我 (wǒ, I). The hungry monkey now teaches 水果 (fruit) as he asks for some (我饿了。我要吃水果！), and 吃 (eat) when you give him the fruit, just before you finish 我要吃苹果。; each fruit tree teaches its own fruit, 桃子 or 苹果'},
  {zh:'这 是 我 的 地图 。', en:'This is my map.', where:'New on 31 October 2026 (in the game): the example on 地图 (dìtú, map)’s page. The big monkey gives you a map in chapter 1, as he sends you up to the pine wood, and you catch 地图 the first time you open it. Its How it’s made card says 地 (dì, ground) + 图 (tú, picture) = 地图, a picture of the ground: is that a fair way to explain it?'},
  ...[["金箍棒 在 哪里 ？","Jīngūbàng zài nǎlǐ?","Where’s the staff?","a little monkey, once the staff has gone into your ear"],
    ["在 我 的 耳朵 里 ！","Zài wǒ de ěrduo li!","In my ear!","you, answering, teaching 在"],
    ["树 太 高 了 ！","Shù tài gāo le!","The tree’s too tall!","the troop, at the tallest peach tree, teaching 高"],
    ["我们 怕 你 ！","Wǒmen pà nǐ!","We’re scared of you!","the ten kings of the underworld, in the dream, teaching 怕"],
    ["找 你 的 名字 ！","Zhǎo nǐ de míngzi!","Find your name!","the ten kings, opening the book of names, teaching 找"],
    ["醒醒 ！ 是 梦 ！","Xǐngxing! Shì mèng!","Wake up! It was a dream!","the old monkey, waking you, teaching 醒 and then 梦"],
    ["我们 不 会 老 了 ！","Wǒmen bú huì lǎo le!","We won’t grow old now!","the troop, once you’ve crossed out their names"],
    ["玉皇大帝 请 你 去 天宫 。","Yùhuáng Dàdì qǐng nǐ qù Tiāngōng.","The Jade Emperor invites you to Heaven.","the Great White Planet, at the end of Area 3, teaching 请"],
    ["东海龙王","Dōnghǎi Lóngwáng","the Dragon King of the Eastern Sea","a name"],
    ["龙婆","Lóngpó","the Dragon Queen","a name. Is 龙婆 right for a child, or 龙王的妻子 / 龙后?"],
    ["夜叉","yèchā","a sea guard (a yaksha)","a name, for the guard at the palace gate"],
    ["虾兵 ， 蟹将","xiābīng, xièjiàng","shrimp soldiers, crab generals","names"],
    ["太白金星","Tàibái Jīnxīng","the Great White Planet","a name"],
    ["海底 ， 水草林 ， 珊瑚礁 ， 海沟 ， 龙宫 ， 水晶宫 ， 海藏 ， 地府","hǎidǐ, shuǐcǎo lín, shānhú jiāo, hǎigōu, Lónggōng, Shuǐjīng Gōng, hǎicáng, dìfǔ","the seabed, the seaweed forest, the coral reef, the trench, the Dragon Palace, the Crystal Palace, the treasury, the underworld","the places’ names. Is 水草林 natural for a seaweed forest?"],
    ["十 个 王","shí ge wáng","ten kings","what to call the ten kings of the underworld on screen, gently (a name without 死 or 阎王, if that’s better for children)"]]
    .map(([zh, py, en, where]) => ({zh, py, en, planned:true, where:`Planned for Area 3, the Eastern Sea (15 November 2026), not in the game yet: ${where}. Is it natural?`}))
];

// Chapter 1, written but not built yet (the script was agreed on 17 October 2026). Its words aren't in the
// word bank yet, so each line gives its own pinyin. When it's built, these move into the area file.
// Questions for the native speaker about the game's Chinese.
const QUESTIONS = ['A sheep in the meadow teaches 羊 (yáng) as sheep, before the goat teaches 山羊 (shānyáng), so players see that a goat is a mountain sheep. Strictly, 羊 means any sheep or goat, and 绵羊 (miányáng) is the exact word for sheep. Is 羊 natural for the sheep?',
  'The big monkey wants red, yellow and white flowers to plant in front of the school. White flowers can be for funerals: are white ones all right in a flower bed in front of a school, or would pink (粉色 fěnsè) be better?',
  'Lanterns are usually made of red paper or cloth, not painted. Is 我们去刷灯笼吧！ (let’s go and paint the lanterns) natural for a class making the school’s lanterns red, or would something else be better?',
  'The goat’s tip says each Chinese character is one syllable (山 shān + 羊 yáng). 儿 in words such as 哪儿 (nǎr) joins the syllable before it: is the tip still fine for beginners as it is?',
  'The end of chapter 1: the old monkey tells you of 神仙 (shénxiān) across the sea, who never grow old (神仙不会老！). Is 神仙 right for the immortals Sun Wukong goes to find (in the book, the gibbon names buddhas, immortals and sages), or would 仙人 be better? And is 海那边有神仙。 natural for “across the sea, there are immortals”?',
  'The feast tells your sadness gently, for children: 可是美猴王不快乐。我们会老…… (But the Monkey King isn’t happy. We’ll all grow old…). Is 我们会老 natural, or would 我们都会老 be better (all of us)? We kept it to words the player knows or can hear.',
  'As you sail away: 美猴王坐木筏走了。 (The Monkey King sailed away on his raft.) Is 坐木筏走了 natural, or would 坐着木筏走了 or 乘木筏走了 be better?',
  'The shore below the meadow is called 海边 (hǎibiān), the seaside. Is that the natural name for a place on the shore where a river runs into the sea?',
  'When the troop is counted into the cave, the old monkey said 一只猴子。两只猴子。三只猴子。 while the cards taught 一, 二 and 三, which was muddling (two monkeys is 两只, not 二只). Now he counts them, as each one comes in: 一！ 一，二！ 一，二，三！ Is that natural? (两, for two of something, will be taught later as a word of its own, such as 两个苹果 at the shop. Until then, the number lessons never ask how many there are when there are two.)',
  // the Eastern Sea (Area 3), after the owner's review of it (16 November 2026)
  'The Eastern Sea (Area 3), Chapter 6, the dream: two officers of the underworld come for you with a rope. The book has 勾死人; the game wants something gentle for children, with no word for death, and calls them 差人 (chāirén). Is 差人 clear and gentle, or is there a better word?',
  'The dream: the ten kings of the underworld are 十王 (Shí Wáng) on their name plate, and the place is 地府 (dìfǔ). Are both all right for children? (The book of names is never named in Chinese on screen: in English it is “the book of names”.)',
  'Waking from the dream, you say 原来是梦！ (So it was a dream!), where it was 是梦！. Is 原来是梦！ natural for a child waking up?',
  'The officers say 跟我们走！ (Come with us!) as they tie the rope round you. Is it natural, and not too frightening?',
  'The troop, once you tell them about the book of names: 我们不会老了！ (We won’t grow old now!). Is it natural?',
  'You ask the Dragon King for clothes to go with the staff: 我还要衣服！ (I want some clothes too!). Is 还要 fine, or would 我还想要衣服！ be more natural?',
  'The octopus says 我有八只脚！ (I’ve got eight feet!), teaching 脚. For a child, is 八只脚 all right for an octopus’s arms, or should it be 八条腿 (and teach 腿)?',
  'The sea folk and the troop have many new everyday lines (16 November 2026), each said again and again, such as 鲸鱼很大吗？, 你打钟了吗？, 一万斤？太重了！, 绳子？什么绳子？ and 请你吃桃子！. Are they all natural? They’re all in the lines above.'];
const PUNCT ={'。':'.', '！':'!', '，':',', '？':'?', '、':',', '……':'…'};
// The sheet for each area (n: its number), as the page plays it (js/data.js: the area of the save it's given).
function sheetFor(n){
  const game = loadGame(n === 1 ? {} : {save:{version:34, area:n, w:{}, started:true}});
  const get = expr => JSON.parse(game.run(`JSON.stringify(${expr})`));
  const AREA = get('AREA'), BANK = get('WORD_BANK'), MENU = get('MENU_TILES'), MADE = get('MADE');
  // Pinyin for a sentence written with spaces between words, from the word bank.
  const py = zh => zh.split(' ').reduce((out, t) => PUNCT[t] ? out + PUNCT[t] : (out ? out + ' ' : '') + ((BANK[t] || {}).py || '??'), '');
  const chars = zh => zh.split(' ').join('');
  const row = cells => `| ${cells.join(' | ')} |`;
  const table = (head, rows) => [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');
  const name = id => {   // a character's name, or for an animal friend (which has none), its word, such as 山羊 (goat)
    if (id === 'player') return '小猴子 (You)';
    const c = AREA.characters.find(x => x.id === id);
    return c && c.name ? `${c.name.zh} (${c.name.en})` : c && BANK[c.look] ? `${c.look} (${BANK[c.look].en})` : id;
  };

  // Who says each line
  const saidBy = {};
  const add = (key, who) => { (saidBy[key] = saidBy[key] || new Set()).add(who); };
  for (const [who, parts] of Object.entries(AREA.talk)) for (const p of parts) for (const s of p.do) if (s.say) add(s.say, name(s.by || who));   // (by: someone else says it)
  for (const [who, parts] of Object.entries(AREA.talk)) for (const p of parts) for (const s of p.do) if (s.countGame){   // counting with you: the question, and what they say if you get them all right
    const g = AREA.countGames[s.countGame];
    for (const k of [g.thing.ask, ...(g.win || []).map(w => w.say)]) if (k) add(k, name(who));
  }
  for (const r of Object.values(AREA.requests)) for (const k of [r.ask, r.offer, r.thanks, r.wrong]) if (k) add(k, name(r.from));
  const SHOPS = AREA.shops || (AREA.shop ? {shop:AREA.shop} : {});   // (an area's one shop, or several: js/world.js)
  for (const sh of Object.values(SHOPS)) for (const k of [sh.ask, sh.welcome, sh.noProblem]) if (k) add(k, name(sh.who));
  for (const r of Object.values(AREA.requests)) for (const s of r.after || []) if (s.say) add(s.say, name(s.by || r.from));   // (what happens once it's done)
  for (const s of AREA.begin) if (s.say) add(s.say, name(s.by));   // (as you arrive)
  if (AREA.asking){ add(AREA.asking.line, name('player')); for (const t of Object.values(AREA.legend)) if (t.ask) add(t.ask, 'A person near, when you ask what it is'); }   // asking what something is
  for (const r of Object.values(AREA.requests)) if (r.wrongAnswer) add(r.wrongAnswer, name(r.from));
  if (AREA.hideSeek){   // hide and seek: you count and find it; it calls out where it's hiding
    const h = AREA.hideSeek;
    for (const k of [h.count, h.coming, h.found]) add(k, 'you');
    for (const p of h.spots) add(p.say, name(h.by));
  }

  const collect = Object.keys(BANK).filter(w => BANK[w].area === AREA.number), heard = Object.keys(BANK).filter(w => !BANK[w].area);
  const names = [...AREA.characters.filter(c => c.name).map(c => c.name), AREA.sign.name, AREA.name, ...Object.values(AREA.places).map(p => p.name), ...(AREA.lessons || []).map(s => s.subject)];   // characters, the sign, the area, its places and the school's subjects
  const builds = [...Object.values(AREA.requests).flatMap(r => (r.choices ? Object.values(r.choices) : [r]).map(c => [c.sentence, c.sentenceEn, name(r.from)])), ...Object.values(SHOPS).flatMap(sh => sh.items.map(i => [i.sentence, i.sentenceEn, name(sh.who)])), ...(AREA.wardrobe || []).filter(c => !(c.colourSentence && (c.colours || []).some(k => c.colourSentence.replace('{colour}', k) === c.sentence))).map(c => [c.sentence, c.sentenceEn, 'You, in the wardrobe']),
    ...(AREA.practiceSentences || []).map(c => [c.sentence, c.sentenceEn, 'You, in a lesson at school']),
    ...get('COLOUR_SENTENCES()').map(c => [c.zh, c.en, /要/.test(c.zh) ? `${name(AREA.shop.who)} (a headband in each colour you know)` : /头带/.test(c.zh) ? 'You, in the wardrobe (a headband in each colour)' : 'You, putting on a dragon king’s gift (Area 3), and in the wardrobe'])];   // (js/world.js)
  const notes = '';
  // how a word is made, in one line: its parts (each Chinese, pinyin, English) and the word they make, with its English, as
  // its card shows it (or, for your home's name, what they add up to); or the clue inside it; or the character it shares
  // with another word
  const part = ([zh, p, en]) => `${zh} ${p} (${en})`;
  const made = (m, w) => m.parts ? `${m.parts.map(part).join(' + ')} = ${w ? `${w} (${BANK[w].en.split(',')[0]})` : m.why}` : m.clue ? `${part(m.clue)}: ${m.why}` : m.same ? `${part(m.same)}, as in ${m.as}: ${m.why}` : m.why;

  return `# Chinese in Little Monkey: for checking

Everything the player reads or hears in Chinese, with pinyin and English. Please check that each
piece is natural, simple Mandarin that a child or beginner might hear, that the pinyin and tones are
right, and that the English means the same. Write anything to change in the last column.

This file is made from the game's content by \`npm run chinese\`; don't edit it by hand.
The pinyin of sentences is put together word by word, so tone changes (such as 一 and 不) are only
shown where the word list has them.

## ${AREA.name.zh} ${AREA.name.en}

### Lines characters say

${table(['Chinese', 'Pinyin', 'English', 'Said by', 'Notes'], Object.entries(AREA.lines).map(([k, l]) => [chars(l.zh), py(l.zh), l.en.replace(/\{([^}|]+)(?:\|([^}]*))?\}/g, (m, w, en) => en || BANK[w].en.split(',')[0]), [...(saidBy[k] || [])].join(', '), notes]))}

### Sentences the player completes (one word missing)

${table(['Chinese', 'Pinyin', 'English', 'Said to', 'Notes'], builds.map(([b, en, who]) => [chars(b), py(b), en || '', who, notes]))}

### What you pick and see

What a card shows when you pick a flower for the big monkey (a red flower, and so on), and when you look at a flower whose colour you know (each square of flowers is all one colour).

${table(['Chinese', 'Pinyin', 'English', 'Notes'], [...new Map([...Object.values(AREA.legend).filter(t => t.gather && t.gather.picked).map(t => t.gather.picked), ...get('COLOURED()')].map(f => [f.zh, f])).values()].map(f => [chars(f.zh), py(f.zh), f.en, notes]))}

### The feast's list

What A at the feast's big table shows: what the troop has, and what it still needs.

${table(['Chinese', 'Pinyin', 'English', 'Notes'], (AREA.feastList ? AREA.feastList.foods : []).flatMap(f => [f.yes, f.no].filter(Boolean)).map(l => [chars(l.zh), py(l.zh), l.en, notes]))}

### The sign

${table(['Chinese', 'Pinyin', 'English', 'Notes'], [[chars(AREA.sign.says.zh), py(AREA.sign.says.zh), AREA.sign.says.en, notes]])}

### The story at the waterfall

${table(['Chinese', 'Pinyin', 'English', 'Notes'], AREA.story.map(s => [chars(s.zh), py(s.zh), s.en, notes]))}

### Example sentences on word pages

For words that no line or story sentence uses, shown on the word's page in the Word Scroll.

${table(['Chinese', 'Pinyin', 'English', 'For the word', 'Notes'], Object.entries(AREA.examples).map(([w, e]) => [chars(e.zh), py(e.zh), e.en, w, notes]))}

### Questions after the story

${table(['Chinese', 'Pinyin', 'English', 'Answer', 'Notes'], AREA.storyQuestions.map(q => [chars(q.zh), py(q.zh), q.en || '', q.answer, notes]))}

### The opening scene

${table(['Chinese', 'Pinyin', 'English', 'Notes'], AREA.intro.map(c => [chars(c.zh), py(c.zh), c.en, notes]))}
${Object.entries(AREA.scenes || {}).filter(([, sc]) => sc.watch || sc.name).map(([id, sc]) => `
### Scene: ${sc.watch ? sc.watch.replace(/^Watch /, '') : sc.name}

${table(['Chinese', 'Pinyin', 'English', 'Notes'], sc.captions.map(c => [chars(c.zh), py(c.zh), c.en, notes]))}
`).join('')}${Object.values(AREA.scenes || {}).some(sc => !sc.watch && !sc.name) ? `
### Scenes after lessons (the class painting the school)

${table(['Chinese', 'Pinyin', 'English', 'Notes'], Object.values(AREA.scenes).filter(sc => !sc.watch && !sc.name).flatMap(sc => sc.captions).map(c => [chars(c.zh), py(c.zh), c.en, notes]))}
` : ''}
### Names

${table(['Chinese', 'Pinyin', 'English', 'Notes'], names.map(n => [n.zh, n.py, n.en, notes]))}

### Words to collect

${table(['Chinese', 'Pinyin', 'English', 'Notes'], collect.map(w => [w, BANK[w].py, BANK[w].en, notes]))}

### How words are made

Shown on a word's new-word card and its page in the Word Scroll (new on 23 October 2026, not checked yet): its parts and
what they add up to, the clue inside it, or the picture it was drawn from. Please check that each is true, well known and
simply put. A part's pinyin is as it's said in the word.

${table(['Word', 'Pinyin', 'How it’s made', 'Notes'], [...Object.entries(MADE).filter(([w]) => (BANK[w].area || 1) === AREA.number).map(([w, m]) => [w, BANK[w].py, made(m, w), notes]),
  ...(AREA.sign.made ? [[AREA.sign.says.zh, AREA.name.py, `${made(AREA.sign.made)} (your home’s name, on the sign by your stone, once you know its parts)`, notes]] : [])])}

### Tips about Chinese

Each shown once, on a card, the first time an animal plays with you (new on 23 October 2026, not checked yet). Please
check that each is true and simply put.

${table(['Tip', 'Example', 'Text', 'Notes'], Object.values(AREA.tips || {}).map(t => [t.title, t.example.map(([c, p]) => `${c} ${p}`).join(' + '), [t.heard, t.text].filter(Boolean).join('. '), notes]))}

${(AREA.isIt || []).length ? `### The child's game: is it?

Asked about a picture of something you know (the word asked about is one of these, which you know), and answered 是 (yes) or 不是 (no).

${table(['Chinese', 'Pinyin', 'English', 'Notes'], get('IS_IT_SENTENCES()').map(c => [chars(c.zh), py(c.zh), c.en, notes]))}

` : ''}${get('SIDE_BY_SIDE').filter(p => p.words.every(w => (BANK[w].area || 1) === AREA.number)).length ? `### Two words side by side

Two words easily mixed up, side by side on a card of their own: what each is for, an example or two, and a line to remember (new on 9 November 2026, not checked yet).

${table(['Words', 'What each is for', 'Examples', 'To remember', 'Notes'], get('SIDE_BY_SIDE').filter(p => p.words.every(w => (BANK[w].area || 1) === AREA.number)).map(p => [p.words.join(' / '),
  p.words.map(w => `${w}: ${p.use[w].for}`).join('; '), p.words.flatMap(w => p.use[w].ex.map(e => `${chars(e.zh)} ${py(e.zh)} (${e.en})`)).join('; '), p.remember, notes]))}

` : ''}${get('SIZED()').length ? `### Big and little wild creatures

Once you know 大 and 小, a wild creature can be a big one or a little one: its name says which, on its battle card and aloud (new on 8 November 2026, not checked yet).

${table(['Chinese', 'Pinyin', 'English', 'Notes'], get('SIZED()').map(c => [chars(c.zh), py(c.zh), c.en, notes]))}

` : ''}### Words only heard in sentences

${table(['Chinese', 'Pinyin', 'English', 'Notes'], heard.map(w => [w, BANK[w].py, BANK[w].en, notes]))}

## The menu

The names of the menu's tiles, shown with pinyin and English.

${table(['Chinese', 'Pinyin', 'English', 'Notes'], MENU.map(t => [t.zh, t.py, t.en, notes]))}

## New sentences to check

Sentences that haven't been checked yet: new ones waiting to go into the game, and new ones already in it.

${DRAFTS.length ? table(['Chinese', 'Pinyin', 'English', 'Where', 'Notes'], DRAFTS.map(d => [chars(d.zh), d.py || py(d.zh), d.en, d.where, notes])) : 'None at the moment.'}

## Questions

${QUESTIONS.map(q => '- ' + q).join('\n')}
`;
}

// The whole sheet: the first area's, with each other area's own part (from its name to the words only heard, which are
// everyone's) after it, leaving out what it doesn't have (tables with nothing in them).
function sheet(){
  const first = sheetFor(1), at = first.indexOf('### Words only heard in sentences');
  const others = JSON.parse(loadGame().run('JSON.stringify(AREAS.map(a => a.number))')).slice(1).map(n => {
    const s = sheetFor(n);
    return s.slice(s.indexOf('\n## ') + 1, s.indexOf('### Words only heard in sentences')).replace(/### [^\n]*\n\n(?:[^\n|#][^\n]*\n)*\n?\| [^\n]*\|\n\| ---[^\n]*\|\n+(?=###|$)/g, '');
  });
  return first.slice(0, at) + others.join('') + first.slice(at);
}

module.exports = {sheet, DRAFTS, QUESTIONS, FILE: path.join(ROOT, 'CHINESE.md')};
if (require.main === module){
  fs.writeFileSync(module.exports.FILE, sheet());
  console.log('Wrote CHINESE.md');
}
