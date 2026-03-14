/**
 * Chill Night - Main App Controller
 */

// Global instances
const audioEngine = new AudioEngine();
const visualEngine = new VisualEngine('visual-canvas');

let isPlaying = false;
let currentScene = 'campfire';
let timerMinutes = 0;
let timerInterval = null;
let timerEndTime = null;

// ===== Splash Screen =====
(function initSplash() {
    const container = document.getElementById('stars');
    for (let i = 0; i < 60; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.setProperty('--dur', (1 + Math.random() * 3) + 's');
        star.style.animationDelay = Math.random() * 3 + 's';
        container.appendChild(star);
    }
})();

function enterApp() {
    document.getElementById('splash').classList.remove('active');
    document.getElementById('main').classList.add('active');
    visualEngine.setScene(currentScene);
    visualEngine.start();
    // Preload all MP3 nature sounds for instant scene switching
    audioEngine.preloadAll();
}

// ===== Scene Switching =====
function switchScene(scene) {
    currentScene = scene;
    // Update tabs
    document.querySelectorAll('.scene-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.scene === scene);
    });
    // Update body class for theming
    document.body.className = `scene-${scene}`;
    // Update sound label
    const labels = { campfire: '焚き火', ocean: '波の音', forest: '森の音', rain: '雨音' };
    document.getElementById('main-sound-label').textContent = labels[scene];
    // Switch visuals
    visualEngine.setScene(scene);
    // If playing, switch audio
    if (isPlaying) {
        audioEngine.play(scene);
    }
}

// ===== Play / Pause =====
function togglePlay() {
    if (isPlaying) {
        pauseAmbiance();
    } else {
        playAmbiance();
    }
}

function playAmbiance() {
    isPlaying = true;
    audioEngine.play(currentScene);
    document.getElementById('play-icon').style.display = 'none';
    document.getElementById('pause-icon').style.display = 'block';
    document.getElementById('play-btn').classList.add('playing');
}

function pauseAmbiance() {
    isPlaying = false;
    audioEngine.stop();
    document.getElementById('play-icon').style.display = 'block';
    document.getElementById('pause-icon').style.display = 'none';
    document.getElementById('play-btn').classList.remove('playing');
}

// ===== Volume Controls =====
function setMainVolume(val) {
    audioEngine.setMainVolume(val / 100);
}

function setBgmVolume(val) {
    audioEngine.setBgmVolume(val / 100);
}

// ===== Timer =====
function openTimerModal() {
    document.getElementById('timer-modal').classList.add('open');
}

function closeTimerModal() {
    document.getElementById('timer-modal').classList.remove('open');
}

function setTimer(minutes) {
    timerMinutes = minutes;
    clearInterval(timerInterval);

    if (minutes === 0) {
        document.getElementById('timer-text').textContent = 'タイマー';
        closeTimerModal();
        return;
    }

    timerEndTime = Date.now() + minutes * 60 * 1000;
    updateTimerDisplay();
    timerInterval = setInterval(() => {
        const remaining = timerEndTime - Date.now();
        if (remaining <= 0) {
            clearInterval(timerInterval);
            document.getElementById('timer-text').textContent = 'タイマー';
            // Fade out and stop
            audioEngine.fadeOut(10);
            setTimeout(() => pauseAmbiance(), 11000);
            return;
        }
        // Fade out in last 30 seconds
        if (remaining <= 30000 && remaining > 29000) {
            audioEngine.fadeOut(30);
        }
        updateTimerDisplay();
    }, 1000);

    closeTimerModal();

    // Highlight selected button
    document.querySelectorAll('.timer-btn').forEach(btn => btn.classList.remove('selected'));
    event.target.classList.add('selected');
}

function updateTimerDisplay() {
    const remaining = Math.max(0, timerEndTime - Date.now());
    const min = Math.floor(remaining / 60000);
    const sec = Math.floor((remaining % 60000) / 1000);
    document.getElementById('timer-text').textContent =
        `${min}:${sec.toString().padStart(2, '0')}`;
}

// ===== Service Worker Registration =====
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(() => {});
    });
}

// Prevent zoom on double tap
document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - (window._lastTouch || 0) < 300) e.preventDefault();
    window._lastTouch = now;
}, { passive: false });
