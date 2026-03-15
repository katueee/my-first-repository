import type { Animal, AnimalId, Dialogue } from '../types';

/** 初期どうぶつデータ */
export const initialAnimals: Animal[] = [
  {
    id: 'mimi',
    name: 'ミミ',
    type: 'rabbit',
    personality: 'げんき',
    likes: 'おはな',
    friendshipLevel: 10,
    emoji: '🐰',
    color: '#FFB6C1',
  },
  {
    id: 'popo',
    name: 'ポポ',
    type: 'bear',
    personality: 'のんびり',
    likes: 'たべもの',
    friendshipLevel: 10,
    emoji: '🐻',
    color: '#DEB887',
  },
  {
    id: 'lulu',
    name: 'ルル',
    type: 'cat',
    personality: 'おしゃれ',
    likes: 'かぐ',
    friendshipLevel: 10,
    emoji: '🐱',
    color: '#DDA0DD',
  },
  {
    id: 'koro',
    name: 'コロ',
    type: 'dog',
    personality: 'やんちゃ',
    likes: 'あそび',
    friendshipLevel: 0,
    emoji: '🐶',
    color: '#F4A460',
  },
  {
    id: 'penpen',
    name: 'ペンペン',
    type: 'penguin',
    personality: 'まじめ',
    likes: 'おほしさま',
    friendshipLevel: 0,
    emoji: '🐧',
    color: '#87CEEB',
  },
];

/** 会話データ（動物IDでインデックス） */
export const dialogues: Record<AnimalId, Dialogue[]> = {
  mimi: [
    {
      text: 'やっほー！きょうも いいてんき だね！🌸',
      choices: [
        { text: 'うん！🌞', response: 'えへへ、うれしいな！', reward: { type: 'heart', amount: 1 } },
        { text: 'おはなきれい！🌷', response: 'ほんと！おはな だいすき！', reward: { type: 'heart', amount: 2 } },
      ],
    },
    {
      text: 'ぴょんぴょん！あそぼ あそぼ！🎵',
      choices: [
        { text: 'いいよ！✨', response: 'わーい！たのしいね！', reward: { type: 'heart', amount: 1 } },
        { text: 'なにする？🤔', response: 'おにわで おはなみ しよ！', reward: { type: 'star', amount: 1 } },
      ],
    },
    {
      text: 'きれいな おはなを みつけたの！みて みて！🌺',
      choices: [
        { text: 'かわいい！🌸', response: 'でしょー！ミミのたからもの！', reward: { type: 'heart', amount: 2 } },
        { text: 'いいにおい！👃', response: 'くんくん、ほんとだ！いいかおり！', reward: { type: 'heart', amount: 1 } },
      ],
    },
  ],
  popo: [
    {
      text: 'むにゃ～。おなか すいたな～ 🍯',
      choices: [
        { text: 'おやつあるよ！🍪', response: 'わぁ！ありがとう！もぐもぐ', reward: { type: 'heart', amount: 2 } },
        { text: 'いっしょにたべよ！🍰', response: 'うん！みんなで たべると おいしいね！', reward: { type: 'star', amount: 1 } },
      ],
    },
    {
      text: 'おひるね したいな～ ☁️ ふわぁ',
      choices: [
        { text: 'おやすみ～😴', response: 'すぅ～...むにゃ...ありがと...', reward: { type: 'heart', amount: 1 } },
        { text: 'いっしょにねよ！💤', response: 'ぽかぽか あったかいね～', reward: { type: 'heart', amount: 2 } },
      ],
    },
    {
      text: 'きょうは はちみつパンを つくったよ！🍞',
      choices: [
        { text: 'おいしそう！😋', response: 'えへへ、とくいりょうり なんだ！', reward: { type: 'heart', amount: 1 } },
        { text: 'たべたい！🙋', response: 'はい、どうぞ！もぐもぐ！', reward: { type: 'star', amount: 1 } },
      ],
    },
  ],
  lulu: [
    {
      text: 'ふふ、きょうの おようふく かわいいでしょ？👗',
      choices: [
        { text: 'かわいい！💖', response: 'ありがと！おしゃれ だいじ！', reward: { type: 'heart', amount: 2 } },
        { text: 'にあってる！✨', response: 'うふふ、うれしい！', reward: { type: 'star', amount: 1 } },
      ],
    },
    {
      text: 'おへやを もっと かわいく したいな～ 🏠',
      choices: [
        { text: 'てつだうよ！🔨', response: 'ほんと？いっしょに かざろ！', reward: { type: 'heart', amount: 1 } },
        { text: 'どんなのがいい？🎨', response: 'ふわふわの クッション がほしいの！', reward: { type: 'heart', amount: 2 } },
      ],
    },
    {
      text: 'あたらしい リボン かったの！みて！🎀',
      choices: [
        { text: 'すてき！🌟', response: 'にゃふふ、おきにいり なの！', reward: { type: 'heart', amount: 2 } },
        { text: 'いろきれい！🎨', response: 'でしょ？ルルの センスよ！', reward: { type: 'star', amount: 1 } },
      ],
    },
  ],
  koro: [
    {
      text: 'わんわん！いっしょに はしろう！🏃',
      choices: [
        { text: 'よーいどん！💨', response: 'やったー！ぼく はやいよ！', reward: { type: 'heart', amount: 2 } },
        { text: 'まてまて～！🐾', response: 'わふっ！おいかけっこ だいすき！', reward: { type: 'heart', amount: 1 } },
      ],
    },
    {
      text: 'ボール みつけたよ！あそぼ！⚽',
      choices: [
        { text: 'なげるよ！🎾', response: 'わん！とってくるね！', reward: { type: 'star', amount: 1 } },
        { text: 'じょうず！👏', response: 'えへへ、もっと ほめて！', reward: { type: 'heart', amount: 2 } },
      ],
    },
    {
      text: 'しっぽ ふりふり～！きょうも げんきだよ！🐕',
      choices: [
        { text: 'いいこ！🥰', response: 'わふー！なでなで して！', reward: { type: 'heart', amount: 2 } },
        { text: 'げんきだね！✨', response: 'うん！まいにち たのしい！', reward: { type: 'heart', amount: 1 } },
      ],
    },
  ],
  penpen: [
    {
      text: 'きょうの おほしさま、きれいだね～ ⭐',
      choices: [
        { text: 'きらきら！✨', response: 'うん、ずっと みてたいな…', reward: { type: 'star', amount: 2 } },
        { text: 'いっしょにみよ！🌙', response: 'わぁ、うれしい…ぺんっ', reward: { type: 'heart', amount: 2 } },
      ],
    },
    {
      text: 'ぺんぺん、おさかな つかまえたよ！🐟',
      choices: [
        { text: 'すごい！🎉', response: 'えへ…とくい なんだ', reward: { type: 'heart', amount: 1 } },
        { text: 'おいしそう！😋', response: 'はんぶんこ するね！', reward: { type: 'heart', amount: 2 } },
      ],
    },
    {
      text: 'すべって ころんじゃった…ぺんっ 🧊',
      choices: [
        { text: 'だいじょうぶ？💕', response: 'うん…やさしいね、ありがと', reward: { type: 'heart', amount: 2 } },
        { text: 'かわいい！😆', response: 'もー！わらわないで～', reward: { type: 'star', amount: 1 } },
      ],
    },
  ],
};
