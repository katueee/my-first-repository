/**
 * サウンドユーティリティ
 * 実ファイルがなくてもクラッシュしないよう、Web Audio APIで簡単な効果音を生成
 * 後で実ファイルに差し替え可能
 */

const audioContext = typeof AudioContext !== 'undefined'
  ? new AudioContext()
  : null;

function playTone(frequency: number, duration: number, type: OscillatorType = 'sine') {
  if (!audioContext) return;
  // ユーザー操作後にresume必要
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.value = 0.1;
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioContext.destination);
  osc.start();
  osc.stop(audioContext.currentTime + duration);
}

/** タップ音 */
export function playTap() {
  playTone(800, 0.1);
}

/** 成功音 */
export function playSuccess() {
  if (!audioContext) return;
  playTone(523, 0.15);
  setTimeout(() => playTone(659, 0.15), 100);
  setTimeout(() => playTone(784, 0.2), 200);
}

/** 報酬獲得音 */
export function playReward() {
  if (!audioContext) return;
  playTone(660, 0.1);
  setTimeout(() => playTone(880, 0.1), 80);
  setTimeout(() => playTone(1100, 0.15), 160);
  setTimeout(() => playTone(1320, 0.3), 240);
}
