import { useState, useCallback } from 'react';
import { useGameStore } from '../../store/gameStore';
import { dialogues } from '../../data/animals';
import { playTap, playSuccess } from '../../utils/sound';
import { StatusBar } from '../common/StatusBar';
import { NavBar } from '../common/NavBar';
import type { Animal, Dialogue } from '../../types';
import styles from './VillageScreen.module.css';

/** 村画面 - 動物表示 + 会話 */
export function VillageScreen() {
  const animals = useGameStore((s) => s.animals);
  const addFriendship = useGameStore((s) => s.addFriendship);
  const addHearts = useGameStore((s) => s.addHearts);
  const addStars = useGameStore((s) => s.addStars);
  const showRewardPopup = useGameStore((s) => s.showRewardPopup);

  const [talkingAnimal, setTalkingAnimal] = useState<Animal | null>(null);
  const [currentDialogue, setCurrentDialogue] = useState<Dialogue | null>(null);
  const [response, setResponse] = useState<string | null>(null);
  const [tappedId, setTappedId] = useState<string | null>(null);

  const startTalk = useCallback((animal: Animal) => {
    playTap();
    setTappedId(animal.id);
    setTimeout(() => setTappedId(null), 300);

    const animalDialogues = dialogues[animal.id];
    if (!animalDialogues?.length) return;
    const d = animalDialogues[Math.floor(Math.random() * animalDialogues.length)];
    setTalkingAnimal(animal);
    setCurrentDialogue(d);
    setResponse(null);
  }, []);

  const handleChoice = useCallback((choiceIdx: number) => {
    if (!currentDialogue?.choices || !talkingAnimal) return;
    playSuccess();
    const choice = currentDialogue.choices[choiceIdx];
    setResponse(choice.response);

    // 仲良し度UP
    addFriendship(talkingAnimal.id, 3);

    // 報酬
    if (choice.reward) {
      const r = choice.reward;
      if (r.type === 'heart') addHearts(r.amount);
      if (r.type === 'star') addStars(r.amount);
      setTimeout(() => {
        const emoji = r.type === 'heart' ? '💖' : r.type === 'star' ? '⭐' : '🎁';
        showRewardPopup(r.type, r.amount, emoji);
      }, 800);
    }
  }, [currentDialogue, talkingAnimal, addFriendship, addHearts, addStars, showRewardPopup]);

  const closeTalk = useCallback(() => {
    setTalkingAnimal(null);
    setCurrentDialogue(null);
    setResponse(null);
  }, []);

  // 動物の位置（村に散らばる）
  const positions = [
    { left: '20%', top: '35%' },
    { left: '60%', top: '28%' },
    { left: '40%', top: '55%' },
  ];

  return (
    <div className={styles.container}>
      <StatusBar />

      {/* 村の背景 */}
      <div className={styles.village}>
        {/* 装飾 */}
        <div className={styles.deco}>
          <span style={{ position: 'absolute', left: '5%', top: '20%', fontSize: '32px' }}>🌳</span>
          <span style={{ position: 'absolute', right: '8%', top: '18%', fontSize: '28px' }}>🌳</span>
          <span style={{ position: 'absolute', left: '15%', top: '65%', fontSize: '20px' }}>🌷</span>
          <span style={{ position: 'absolute', right: '20%', top: '70%', fontSize: '20px' }}>🌸</span>
          <span style={{ position: 'absolute', left: '50%', top: '10%', fontSize: '24px' }}>☁️</span>
          <span style={{ position: 'absolute', left: '75%', top: '8%', fontSize: '20px' }}>☁️</span>
          <span style={{ position: 'absolute', left: '10%', bottom: '20%', fontSize: '18px' }}>🌼</span>
          <span style={{ position: 'absolute', right: '10%', bottom: '25%', fontSize: '18px' }}>🌻</span>
        </div>

        {/* 動物たち */}
        {animals.map((animal, i) => (
          <button
            key={animal.id}
            className={`${styles.animal} ${tappedId === animal.id ? styles.tapped : ''}`}
            style={{
              left: positions[i]?.left,
              top: positions[i]?.top,
              animationDelay: `${i * 0.5}s`,
            }}
            onClick={() => startTalk(animal)}
          >
            <span className={styles.animalEmoji}>{animal.emoji}</span>
            <span className={styles.animalName}>{animal.name}</span>
            {/* 仲良し度バー */}
            <div className={styles.friendBar}>
              <div
                className={styles.friendFill}
                style={{
                  width: `${animal.friendshipLevel}%`,
                  background: animal.color,
                }}
              />
            </div>
          </button>
        ))}
      </div>

      {/* 会話ダイアログ */}
      {talkingAnimal && currentDialogue && (
        <div className={styles.dialogOverlay} onClick={response ? closeTalk : undefined}>
          <div className={styles.dialog}>
            <div className={styles.dialogAnimal}>{talkingAnimal.emoji}</div>
            <div className={styles.dialogName}>{talkingAnimal.name}</div>

            {!response ? (
              <>
                <div className={styles.dialogText}>{currentDialogue.text}</div>
                {currentDialogue.choices && (
                  <div className={styles.choices}>
                    {currentDialogue.choices.map((choice, idx) => (
                      <button
                        key={idx}
                        className={styles.choiceBtn}
                        onClick={() => handleChoice(idx)}
                      >
                        {choice.text}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className={styles.dialogText}>{response}</div>
                <div className={styles.heartFloat}>💖</div>
                <button className={styles.closeBtn} onClick={closeTalk}>
                  とじる
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <NavBar />
    </div>
  );
}
