import { useState, useCallback } from 'react';
import { useGameStore } from '../../store/gameStore';
import { dialogues } from '../../data/animals';
import { playTap, playSuccess } from '../../utils/sound';
import { StatusBar } from '../common/StatusBar';
import { NavBar } from '../common/NavBar';
import type { Animal, Dialogue } from '../../types';
import styles from './VillageScreen.module.css';

/** 村画面 - 大きな動物＋リッチな背景＋大きな会話UI */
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
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; x: string; y: string }[]>([]);

  const startTalk = useCallback((animal: Animal) => {
    playTap();
    setTappedId(animal.id);
    setTimeout(() => setTappedId(null), 500);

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

    addFriendship(talkingAnimal.id, 3);

    // ハート浮遊演出
    const newHearts = Array.from({ length: 3 }).map((_, i) => ({
      id: Date.now() + i,
      x: `${30 + Math.random() * 40}%`,
      y: `${40 + Math.random() * 20}%`,
    }));
    setFloatingHearts(newHearts);
    setTimeout(() => setFloatingHearts([]), 1500);

    if (choice.reward) {
      const r = choice.reward;
      if (r.type === 'heart') addHearts(r.amount);
      if (r.type === 'star') addStars(r.amount);
      setTimeout(() => {
        const emoji = r.type === 'heart' ? '💖' : r.type === 'star' ? '⭐' : '🎁';
        showRewardPopup(r.type, r.amount, emoji);
      }, 1000);
    }
  }, [currentDialogue, talkingAnimal, addFriendship, addHearts, addStars, showRewardPopup]);

  const closeTalk = useCallback(() => {
    setTalkingAnimal(null);
    setCurrentDialogue(null);
    setResponse(null);
  }, []);

  // 動物の配置（間隔を広めに）
  const positions = [
    { left: '15%', top: '30%' },
    { left: '58%', top: '24%' },
    { left: '35%', top: '52%' },
  ];

  // 仲良し度のハートアイコン
  const friendHeart = (level: number) => {
    if (level >= 80) return '💕';
    if (level >= 50) return '💖';
    if (level >= 20) return '❤️';
    return '🤍';
  };

  return (
    <div className={styles.container}>
      <StatusBar />

      {/* 村の背景 */}
      <div className={styles.village}>
        {/* 背景装飾 - より豊かに */}
        <div className={styles.bgLayer}>
          <span className={styles.bgItem} style={{ left: '3%', top: '8%', fontSize: '40px' }}>☁️</span>
          <span className={styles.bgItem} style={{ left: '65%', top: '5%', fontSize: '32px', animationDelay: '2s' }}>☁️</span>
          <span className={styles.tree} style={{ left: '2%', top: '25%' }}>🌳</span>
          <span className={styles.tree} style={{ right: '3%', top: '20%' }}>🌲</span>
          <span className={styles.tree} style={{ left: '85%', top: '45%' }}>🌳</span>
          <span className={styles.groundItem} style={{ left: '12%', bottom: '22%' }}>🌷</span>
          <span className={styles.groundItem} style={{ left: '75%', bottom: '18%', animationDelay: '0.5s' }}>🌸</span>
          <span className={styles.groundItem} style={{ left: '45%', bottom: '12%', animationDelay: '1s' }}>🌼</span>
          <span className={styles.groundItem} style={{ right: '15%', bottom: '28%', animationDelay: '1.5s' }}>🌻</span>
          {/* 小さな家 */}
          <span style={{ position: 'absolute', right: '5%', top: '55%', fontSize: '36px' }}>🏡</span>
        </div>

        {/* 動物たち - より大きく魅力的に */}
        {animals.map((animal, i) => (
          <button
            key={animal.id}
            className={`${styles.animal} ${tappedId === animal.id ? styles.animalTapped : ''}`}
            style={{
              left: positions[i]?.left,
              top: positions[i]?.top,
              animationDelay: `${i * 0.7}s`,
            }}
            onClick={() => startTalk(animal)}
          >
            {/* 吹き出しヒント */}
            <span className={styles.speechHint}>💬</span>
            <span className={styles.animalEmoji}>{animal.emoji}</span>
            {/* 名前バッジ */}
            <span className={styles.nameBadge} style={{ background: animal.color }}>
              {animal.name}
            </span>
            {/* 仲良し度 */}
            <span className={styles.friendHeart}>{friendHeart(animal.friendshipLevel)}</span>
          </button>
        ))}

        {/* ハート浮遊演出 */}
        {floatingHearts.map((h) => (
          <span key={h.id} className={styles.floatingHeart} style={{ left: h.x, top: h.y }}>
            💖
          </span>
        ))}
      </div>

      {/* 会話ダイアログ - 大きく読みやすく */}
      {talkingAnimal && currentDialogue && (
        <div className={styles.dialogOverlay}>
          <div className={styles.dialog}>
            <div className={styles.dialogHeader}>
              <span className={styles.dialogAnimal}>{talkingAnimal.emoji}</span>
              <span className={styles.dialogName}>{talkingAnimal.name}</span>
            </div>

            {!response ? (
              <>
                <div className={styles.dialogBubble}>
                  {currentDialogue.text}
                </div>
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
                <div className={styles.dialogBubble}>
                  {response}
                </div>
                <div className={styles.heartBurst}>
                  {'💖'.repeat(3)}
                </div>
                <button className={styles.closeBtn} onClick={closeTalk}>
                  👍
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
