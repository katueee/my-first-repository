/**
 * Game Data - Creatures, villagers, items, map
 */

const BUGS = [
    { id: 'butterfly',  name: 'モンシロチョウ', emoji: '🦋', bells: 160, desc: 'ひらひらと花のまわりを飛ぶよ', hours: [4,19] },
    { id: 'ladybug',    name: 'テントウムシ',   emoji: '🐞', bells: 200, desc: 'ちいさくて赤いかわいい虫',     hours: [8,17] },
    { id: 'beetle',     name: 'カブトムシ',     emoji: '🪲', bells: 1350, desc: 'つのがカッコいい夏の王様！',   hours: [17,8] },
    { id: 'cricket',    name: 'コオロギ',       emoji: '🦗', bells: 130, desc: 'リーンリーンと鳴くよ',         hours: [17,8] },
    { id: 'dragonfly',  name: 'トンボ',         emoji: '🪰', bells: 230, desc: 'すいすい空を飛び回る',         hours: [8,19] },
    { id: 'bee',        name: 'ミツバチ',       emoji: '🐝', bells: 200, desc: '花のミツを集めているよ',       hours: [8,17] },
    { id: 'snail',      name: 'カタツムリ',     emoji: '🐌', bells: 250, desc: '雨の日にのんびりお散歩',       hours: [0,24] },
    { id: 'ant',        name: 'アリ',           emoji: '🐜', bells: 80,  desc: 'ちいさいけど力持ち！',         hours: [0,24] },
    { id: 'caterpillar',name: 'アオムシ',       emoji: '🐛', bells: 100, desc: 'もぐもぐ葉っぱを食べるよ',     hours: [4,19] },
    { id: 'spider',     name: 'クモ',           emoji: '🕷️', bells: 600, desc: 'きれいな巣を作る名人',         hours: [19,8] },
    { id: 'firefly',    name: 'ホタル',         emoji: '✨', bells: 300, desc: '夜にぴかぴか光るよ',           hours: [19,4] },
    { id: 'moth',       name: 'ガ',             emoji: '🦟', bells: 130, desc: '光に集まってくるよ',           hours: [19,4] },
];

const FISH = [
    { id: 'goldfish',  name: 'キンギョ',       emoji: '🐠', bells: 1300, desc: 'きらきら輝く金色の魚',   shadow: 'xs' },
    { id: 'crucian',   name: 'フナ',           emoji: '🐟', bells: 160,  desc: 'どこにでもいる親しみの魚', shadow: 's' },
    { id: 'koi',       name: 'ニシキゴイ',     emoji: '🐡', bells: 4000, desc: '泳ぐ宝石と呼ばれるよ',   shadow: 'm' },
    { id: 'bass',      name: 'ブラックバス',   emoji: '🐟', bells: 400,  desc: 'ファイトが強い魚！',     shadow: 'm' },
    { id: 'squid',     name: 'イカ',           emoji: '🦑', bells: 500,  desc: 'すみを吐いて逃げるよ',   shadow: 'm' },
    { id: 'octopus',   name: 'タコ',           emoji: '🐙', bells: 1200, desc: '足が8本あるよ',           shadow: 'm' },
    { id: 'blowfish',  name: 'フグ',           emoji: '🐡', bells: 5000, desc: 'ぷくーっとふくらむよ',   shadow: 'm' },
    { id: 'whale',     name: 'クジラ',         emoji: '🐋', bells: 8000, desc: '海の巨大な生き物！',     shadow: 'xl' },
    { id: 'dolphin',   name: 'イルカ',         emoji: '🐬', bells: 6000, desc: 'ジャンプが得意だよ',     shadow: 'l' },
    { id: 'turtle',    name: 'ウミガメ',       emoji: '🐢', bells: 3000, desc: 'ゆっくり泳ぐよ',         shadow: 'l' },
    { id: 'shrimp',    name: 'エビ',           emoji: '🦐', bells: 800,  desc: 'ピチピチはねるよ',       shadow: 's' },
    { id: 'crab',      name: 'カニ',           emoji: '🦀', bells: 1000, desc: '横歩きが得意！',         shadow: 's' },
];

const FRUITS = [
    { id: 'apple',  name: 'リンゴ',   emoji: '🍎', bells: 100 },
    { id: 'orange', name: 'オレンジ', emoji: '🍊', bells: 100 },
    { id: 'peach',  name: 'モモ',     emoji: '🍑', bells: 100 },
    { id: 'cherry', name: 'サクランボ', emoji: '🍒', bells: 100 },
    { id: 'coconut',name: 'ヤシのみ', emoji: '🥥', bells: 250 },
];

const FLOWERS = [
    { id: 'tulip',    name: 'チューリップ', emoji: '🌷', color: '#ff4444' },
    { id: 'rose',     name: 'バラ',         emoji: '🌹', color: '#ff2222' },
    { id: 'sunflower',name: 'ヒマワリ',     emoji: '🌻', color: '#ffcc00' },
    { id: 'cosmos',   name: 'コスモス',     emoji: '🌸', color: '#ff88aa' },
];

const VILLAGERS = [
    {
        id: 'tanuki', name: 'たぬきち', emoji: '🦝',
        color: '#8B6914',
        greetings: [
            'やあ！今日もいい天気だなも！',
            'おや、{name}じゃないか！元気かなも？',
            'お店でいいものが入荷したなも！',
            'この島もにぎやかになってきたなも！',
            'むむ、今日は何をするつもりだなも？',
        ]
    },
    {
        id: 'owl', name: 'フータ', emoji: '🦉',
        color: '#6B5B3A',
        greetings: [
            'おや、{name}さん！新しい発見はありましたか？',
            '博物館に寄贈してくれると嬉しいホ！',
            '虫は…ちょっと苦手ホ…',
            '魚の研究は実に興味深いホ！',
            '図鑑を埋めていきましょうホ！',
        ]
    },
    {
        id: 'dog', name: 'しずえ', emoji: '🐕',
        color: '#C4A44A',
        greetings: [
            'おはようございます、{name}さん！',
            '今日も島のために頑張りましょう！',
            'お花を植えると島の評価が上がりますよ！',
            '住民のみなさんも喜んでいますよ！',
            'いつもお疲れさまです！',
        ]
    },
    {
        id: 'cat', name: 'みゃー', emoji: '🐱',
        color: '#FF9944',
        greetings: [
            'にゃー！{name}、遊ぼうにゃ！',
            'お魚つれた？おすそわけしてにゃ！',
            'いい天気にゃ〜ひなたぼっこするにゃ',
            'にゃにゃ！いいもの見つけたにゃ！',
            'おなかすいたにゃ〜',
        ]
    },
    {
        id: 'penguin', name: 'ペンタ', emoji: '🐧',
        color: '#4488CC',
        greetings: [
            'やぁ{name}！海で泳いできたぺん！',
            'この島は暖かくていいぺん！',
            '釣りはロマンぺん！',
            '今日も元気いっぱいぺん！',
            'かき氷食べたいぺん〜',
        ]
    },
];

// Island map tiles
// 0=grass, 1=water, 2=sand, 3=path, 4=bridge, 5=tree, 6=rock, 7=flower, 8=building
const TILE_SIZE = 32;
const MAP_W = 20;
const MAP_H = 24;

const ISLAND_MAP = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1,1,1,1],
    [1,1,2,2,2,0,0,0,0,0,0,0,0,0,0,2,2,2,1,1],
    [1,2,2,0,0,0,5,0,0,0,0,0,0,5,0,0,0,2,2,1],
    [1,2,0,0,5,0,0,0,0,3,3,0,0,0,0,5,0,0,2,1],
    [1,2,0,0,0,0,0,0,0,3,3,0,0,0,0,0,0,0,2,1],
    [1,2,0,0,0,0,8,8,0,3,3,0,8,8,0,0,0,0,2,1],
    [1,2,0,0,0,0,8,8,0,3,3,0,8,8,0,0,6,0,2,1],
    [1,2,0,5,0,0,0,0,0,3,3,0,0,0,0,0,0,0,2,1],
    [1,2,0,0,0,7,0,0,3,3,3,3,0,0,7,0,0,0,2,1],
    [1,2,0,0,7,7,0,0,3,0,0,3,0,0,7,7,0,0,2,1],
    [1,2,0,0,0,0,0,0,3,0,0,3,0,0,0,0,0,0,2,1],
    [1,2,0,0,5,0,6,0,0,0,0,0,0,6,0,5,0,0,2,1],
    [1,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1],
    [1,2,0,0,0,0,0,5,0,0,0,0,5,0,0,0,0,0,2,1],
    [1,2,0,5,0,0,0,0,0,0,0,0,0,0,0,0,5,0,2,1],
    [1,2,0,0,0,0,7,0,0,0,0,0,0,7,0,0,0,0,2,1],
    [1,2,0,0,0,7,7,0,0,0,0,0,0,7,7,0,0,0,2,1],
    [1,2,0,0,0,0,0,0,0,6,0,0,0,0,0,0,0,0,2,1],
    [1,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,1],
    [1,1,2,2,0,0,5,0,0,0,0,0,0,5,0,0,2,2,1,1],
    [1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1,1,1],
    [1,1,1,1,1,2,2,2,2,2,2,2,2,2,2,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

// Tile colors
const TILE_COLORS = {
    0: '#6abf4b', // grass
    1: '#4499cc', // water
    2: '#e8d5a3', // sand
    3: '#c9a96e', // path
    4: '#8b7355', // bridge
};

// Seasonal variations
function getSeasonColors() {
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) return { grass: '#6abf4b', tree: '#4a9e2e', accent: '#ff88aa' }; // spring
    if (month >= 5 && month <= 7) return { grass: '#4a9e2e', tree: '#2d7a1a', accent: '#00ccff' }; // summer
    if (month >= 8 && month <= 10) return { grass: '#c4943a', tree: '#d4742a', accent: '#ff6644' }; // autumn
    return { grass: '#88aa88', tree: '#556655', accent: '#aaddff' }; // winter
}
