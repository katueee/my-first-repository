import type { Animal, Dialogue } from '../types';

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
];

/** 会話データ */
export const dialogues: Record<string, Dialogue[]> = {
  mimi: [
    {
      animalId: 'mimi',
      text: 'やっほー！きょうも いいてんき だね！🌸',
      choices: [
        { text: 'うん！🌞', response: 'えへへ、うれしいな！', reward: { type: 'heart', amount: 1 } },
        { text: 'おはなきれい！🌷', response: 'ほんと！おはな だいすき！', reward: { type: 'heart', amount: 2 } },
      ],
    },
    {
      animalId: 'mimi',
      text: 'ぴょんぴょん！あそぼ あそぼ！🎵',
      choices: [
        { text: 'いいよ！✨', response: 'わーい！たのしいね！', reward: { type: 'heart', amount: 1 } },
        { text: 'なにする？🤔', response: 'おにわで おはなみ しよ！', reward: { type: 'star', amount: 1 } },
      ],
    },
    {
      animalId: 'mimi',
      text: 'きれいな おはなを みつけたの！みて みて！🌺',
      choices: [
        { text: 'かわいい！🌸', response: 'でしょー！ミミのたからもの！', reward: { type: 'heart', amount: 2 } },
        { text: 'いいにおい！👃', response: 'くんくん、ほんとだ！いいかおり！', reward: { type: 'heart', amount: 1 } },
      ],
    },
  ],
  popo: [
    {
      animalId: 'popo',
      text: 'むにゃ～。おなか すいたな～ 🍯',
      choices: [
        { text: 'おやつあるよ！🍪', response: 'わぁ！ありがとう！もぐもぐ', reward: { type: 'heart', amount: 2 } },
        { text: 'いっしょにたべよ！🍰', response: 'うん！みんなで たべると おいしいね！', reward: { type: 'star', amount: 1 } },
      ],
    },
    {
      animalId: 'popo',
      text: 'おひるね したいな～ ☁️ ふわぁ',
      choices: [
        { text: 'おやすみ～😴', response: 'すぅ～...むにゃ...ありがと...', reward: { type: 'heart', amount: 1 } },
        { text: 'いっしょにねよ！💤', response: 'ぽかぽか あったかいね～', reward: { type: 'heart', amount: 2 } },
      ],
    },
    {
      animalId: 'popo',
      text: 'きょうは はちみつパンを つくったよ！🍞',
      choices: [
        { text: 'おいしそう！😋', response: 'えへへ、とくいりょうり なんだ！', reward: { type: 'heart', amount: 1 } },
        { text: 'たべたい！🙋', response: 'はい、どうぞ！もぐもぐ！', reward: { type: 'star', amount: 1 } },
      ],
    },
  ],
  lulu: [
    {
      animalId: 'lulu',
      text: 'ふふ、きょうの おようふく かわいいでしょ？👗',
      choices: [
        { text: 'かわいい！💖', response: 'ありがと！おしゃれ だいじ！', reward: { type: 'heart', amount: 2 } },
        { text: 'にあってる！✨', response: 'うふふ、うれしい！', reward: { type: 'star', amount: 1 } },
      ],
    },
    {
      animalId: 'lulu',
      text: 'おへやを もっと かわいく したいな～ 🏠',
      choices: [
        { text: 'てつだうよ！🔨', response: 'ほんと？いっしょに かざろ！', reward: { type: 'heart', amount: 1 } },
        { text: 'どんなのがいい？🎨', response: 'ふわふわの クッション がほしいの！', reward: { type: 'heart', amount: 2 } },
      ],
    },
    {
      animalId: 'lulu',
      text: 'あたらしい リボン かったの！みて！🎀',
      choices: [
        { text: 'すてき！🌟', response: 'にゃふふ、おきにいり なの！', reward: { type: 'heart', amount: 2 } },
        { text: 'いろきれい！🎨', response: 'でしょ？ルルの センスよ！', reward: { type: 'star', amount: 1 } },
      ],
    },
  ],
};
