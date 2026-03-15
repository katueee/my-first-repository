/**
 * サウンドユーティリティ
 * Web Audio APIで子ども向けの可愛い効果音を生成
 * あとで実ファイルに差し替え可能
 */

let audioContext: AudioContext | null = null;
let _soundEnabled = true;

/** 音ON/OFFの取得 */
export function isSoundEnabled(): boolean {
  return _soundEnabled;
}

/** 音ON/OFFの設定 */
export function setSoundEnabled(enabled: boolean): void {
  _soundEnabled = enabled;
}

function getAudioContext(): AudioContext | null {
  if (!_soundEnabled) return null;
  if (!audioContext && typeof AudioContext !== 'undefined') {
    audioContext = new AudioContext();
  }
  if (audioContext?.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
}

function playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.08) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.value = volume;
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

/** タップ音 - ぽこっ */
export function playTap() {
  playTone(600, 0.08, 'sine', 0.06);
  playTone(900, 0.06, 'sine', 0.03);
}

/** 成功音 - ぴろりーん♪ */
export function playSuccess() {
  playTone(523, 0.12, 'sine', 0.06);
  setTimeout(() => playTone(659, 0.12, 'sine', 0.06), 80);
  setTimeout(() => playTone(784, 0.12, 'sine', 0.06), 160);
  setTimeout(() => playTone(1047, 0.25, 'sine', 0.08), 240);
}

/** 報酬獲得音 - キラキラーン✨ */
export function playReward() {
  playTone(660, 0.1, 'sine', 0.06);
  setTimeout(() => playTone(880, 0.1, 'sine', 0.06), 60);
  setTimeout(() => playTone(1100, 0.1, 'sine', 0.06), 120);
  setTimeout(() => playTone(1320, 0.15, 'sine', 0.06), 180);
  setTimeout(() => playTone(1760, 0.3, 'triangle', 0.05), 250);
  // キラキラの余韻
  setTimeout(() => playTone(2200, 0.4, 'sine', 0.03), 350);
}
