import { useState, useCallback } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useReward } from '../../hooks/useReward';
import { dialogues } from '../../data/animals';
import { getFriendshipEmoji, FRIENDSHIP_PER_TALK } from '../../data/constants';
import { playTap, playSuccess } from '../../utils/sound';
import { GameLayout } from '../common/GameLayout';
import type { Animal, AnimalId, Dialogue } from '../../types';
import styles from './VillageScreen.module.css';

/** 動物の村での配置位置（5匹対応） */
const ANIMAL_POSITIONS = [
  { left: '10%', top: '28%' },
  { left: '55%', top: '22%' },
  { left: '30%', top: '46%' },
  { left: '65%', top: '50%' },
  { left: '12%', top: '60%' },
];

/** 村画面 */
export function VillageScreen() {
  const animals = useGameStore((s) => s.animals);
  const addFriendship = useGameStore((s) => s.addFriendship);
  const { grantReward } = useReward();

  const [talkingAnimal, setTalkingAnimal] = useState<Animal | null>(null);
  const [currentDialogue, setCurrentDialogue] = useState<Dialogue | null>(null);
  const [response, setResponse] = useState<string | null>(null);
  const [tappedId, setTappedId] = useState<string | null>(null);
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; x: string; y: string }[]>([]);

  const startTalk = useCallback((animal: Animal) => {
    playTap();
    setTappedId(animal.id);
    setTimeout(() => setTappedId(null), 500);

    const animalDialogues = dialogues[animal.id as AnimalId];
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

    addFriendship(talkingAnimal.id, FRIENDSHIP_PER_TALK);

    // ハート浮遊演出
    setFloatingHearts(
      Array.from({ length: 3 }, (_, i) => ({
        id: Date.now() + i,
        x: `${30 + Math.random() * 40}%`,
        y: `${40 + Math.random() * 20}%`,
      }))
    );
    setTimeout(() => setFloatingHearts([]), 1500);

    if (choice.reward) {
      grantReward(choice.reward, 1000);
    }
  }, [currentDialogue, talkingAnimal, addFriendship, grantReward]);

  const closeTalk = useCallback(() => {
    setTalkingAnimal(null);
    setCurrentDialogue(null);
    setResponse(null);
  }, []);

  return (
    <GameLayout>
      <div className={styles.village}>
        {/* 背景装飾 */}
        <VillageBackground />

        {/* 動物たち */}
        {animals.map((animal, i) => (
          <button
            key={animal.id}
            className={`${styles.animal} ${tappedId === animal.id ? styles.animalTapped : ''}`}
            style={{ left: ANIMAL_POSITIONS[i]?.left, top: ANIMAL_POSITIONS[i]?.top, animationDelay: `${i * 0.5}s` }}
            onClick={() => startTalk(animal)}
          >
            <span className={styles.speechHint}>💬</span>
            <span className={styles.animalEmoji}>{animal.emoji}</span>
            <span className={styles.nameBadge} style={{ background: animal.color }}>
              {animal.name}
            </span>
            <span className={styles.friendHeart}>{getFriendshipEmoji(animal.friendshipLevel)}</span>
          </button>
        ))}

        {/* ハート浮遊演出 */}
        {floatingHearts.map((h) => (
          <span key={h.id} className={styles.floatingHeart} style={{ left: h.x, top: h.y }}>
            💖
          </span>
        ))}
      </div>

      {/* 会話ダイアログ */}
      {talkingAnimal && currentDialogue && (
        <DialogueModal
          animal={talkingAnimal}
          dialogue={currentDialogue}
          response={response}
          onChoice={handleChoice}
          onClose={closeTalk}
        />
      )}
    </GameLayout>
  );
}

/** 村の背景装飾 */
function VillageBackground() {
  return (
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
      <span style={{ position: 'absolute', right: '5%', top: '55%', fontSize: '36px' }}>🏡</span>
    </div>
  );
}

/** 会話モーダル */
function DialogueModal({
  animal,
  dialogue,
  response,
  onChoice,
  onClose,
}: {
  animal: Animal;
  dialogue: Dialogue;
  response: string | null;
  onChoice: (idx: number) => void;
  onClose: () => void;
}) {
  return (
    <div className={styles.dialogOverlay}>
      <div className={styles.dialog}>
        <div className={styles.dialogHeader}>
          <span className={styles.dialogAnimal}>{animal.emoji}</span>
          <span className={styles.dialogName}>{animal.name}</span>
        </div>

        {!response ? (
          <>
            <div className={styles.dialogBubble}>{dialogue.text}</div>
            {dialogue.choices && (
              <div className={styles.choices}>
                {dialogue.choices.map((choice, idx) => (
                  <button key={idx} className={styles.choiceBtn} onClick={() => onChoice(idx)}>
                    {choice.text}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className={styles.dialogBubble}>{response}</div>
            <div className={styles.heartBurst}>{'💖'.repeat(3)}</div>
            <button className={styles.closeBtn} onClick={onClose}>
              👍
            </button>
          </>
        )}
      </div>
    </div>
  );
}
