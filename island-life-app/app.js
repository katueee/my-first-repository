/**
 * App Controller - Glues everything together
 */
let game, renderer;
let titleAnimId;

// ===== Title Screen =====
(function initTitle() {
    const tc = document.getElementById('title-canvas');
    const r = new Renderer(tc); // just for the helper
    function animTitle() {
        titleAnimId = requestAnimationFrame(animTitle);
        r.renderTitle(tc);
    }
    animTitle();
})();

function startGame() {
    cancelAnimationFrame(titleAnimId);
    const name = document.getElementById('player-name').value.trim() || 'プレイヤー';

    document.getElementById('title-screen').classList.remove('active');
    document.getElementById('game-screen').classList.add('active');

    game = new Game();
    game.playerName = name;
    game.load(); // restore save if exists
    game.playerName = name; // use entered name

    renderer = new Renderer(document.getElementById('game-canvas'));
    renderer._shakenTrees = game.shakenTrees;

    gameLoop();
    updateHUD();
    setInterval(updateHUD, 5000);
    setInterval(() => game.save(), 15000); // auto save
}

function gameLoop() {
    requestAnimationFrame(gameLoop);
    game.update();
    renderer.render(game);
}

// ===== Controls =====
function startMove(dir) {
    if (game) game.moveState[dir] = true;
}
function stopMove(dir) {
    if (game) game.moveState[dir] = false;
}

function doAction() {
    if (game) game.doAction();
}
function useTool() {
    if (game) game.useTool();
}

function selectTool(tool) {
    if (!game) return;
    game.currentTool = tool;
    document.querySelectorAll('.tool-item').forEach(el => {
        el.classList.toggle('active', el.dataset.tool === tool);
    });
}

// Keyboard support
document.addEventListener('keydown', e => {
    if (!game) return;
    switch(e.key) {
        case 'ArrowUp': case 'w': startMove('up'); break;
        case 'ArrowDown': case 's': startMove('down'); break;
        case 'ArrowLeft': case 'a': startMove('left'); break;
        case 'ArrowRight': case 'd': startMove('right'); break;
        case 'z': case ' ': doAction(); break;
        case 'x': useTool(); break;
        case '1': selectTool('net'); break;
        case '2': selectTool('rod'); break;
        case '3': selectTool('shovel'); break;
        case '4': selectTool('water'); break;
    }
});
document.addEventListener('keyup', e => {
    if (!game) return;
    switch(e.key) {
        case 'ArrowUp': case 'w': stopMove('up'); break;
        case 'ArrowDown': case 's': stopMove('down'); break;
        case 'ArrowLeft': case 'a': stopMove('left'); break;
        case 'ArrowRight': case 'd': stopMove('right'); break;
    }
});

// Dialog tap to advance
document.getElementById('dialog').addEventListener('click', () => {
    if (game && game.dialogActive) game.advanceDialog();
});

// ===== HUD =====
function updateHUD() {
    if (!game) return;
    const h = game.hour;
    const m = game.minute;
    const ampm = h < 12 ? 'AM' : 'PM';
    const h12 = h % 12 || 12;
    document.getElementById('hud-clock').textContent =
        `${h12}:${m.toString().padStart(2,'0')} ${ampm}`;

    const now = new Date();
    const months = ['1','2','3','4','5','6','7','8','9','10','11','12'];
    document.getElementById('hud-date').textContent =
        `${months[now.getMonth()]}月${now.getDate()}日`;

    document.getElementById('hud-bells').textContent = game.bells.toLocaleString();
}

// ===== Catch Animation =====
function showCatchAnimation(emoji, name, desc) {
    const overlay = document.getElementById('catch-overlay');
    document.getElementById('catch-emoji').textContent = emoji;
    document.getElementById('catch-name').textContent = name + ' を捕まえた！';
    document.getElementById('catch-desc').textContent = desc;
    overlay.classList.remove('hidden');
    setTimeout(() => overlay.classList.add('hidden'), 2500);
}

// ===== Inventory =====
function openInventory() {
    if (!game) return;
    const grid = document.getElementById('inventory-grid');
    grid.innerHTML = '';
    const slots = Math.max(16, game.inventory.length);
    for (let i = 0; i < slots; i++) {
        const slot = document.createElement('div');
        slot.className = 'inv-slot';
        const item = game.inventory[i];
        if (item) {
            slot.innerHTML = `
                <span>${item.emoji}</span>
                <span class="inv-name">${item.name}</span>
                <span class="inv-count">x${item.count}</span>
            `;
        }
        grid.appendChild(slot);
    }
    document.getElementById('inventory-modal').classList.remove('hidden');
}

function closeInventory() {
    document.getElementById('inventory-modal').classList.add('hidden');
}

// ===== Menu =====
function openMenu() {
    document.getElementById('menu-modal').classList.remove('hidden');
}
function closeMenu() {
    document.getElementById('menu-modal').classList.add('hidden');
}

// ===== Encyclopedia =====
let currentEncTab = 'bugs';
function openEncyclopedia() {
    closeMenu();
    showEncTab('bugs');
    document.getElementById('encyclopedia-modal').classList.remove('hidden');
}
function closeEncyclopedia() {
    document.getElementById('encyclopedia-modal').classList.add('hidden');
}
function showEncTab(tab) {
    currentEncTab = tab;
    document.querySelectorAll('.enc-tab').forEach(el => {
        el.classList.toggle('active', el.textContent.includes(tab === 'bugs' ? 'むし' : 'さかな'));
    });
    const grid = document.getElementById('encyclopedia-grid');
    grid.innerHTML = '';
    const list = tab === 'bugs' ? BUGS : FISH;
    const caught = tab === 'bugs' ? game.caughtBugs : game.caughtFish;
    list.forEach(creature => {
        const item = document.createElement('div');
        const found = caught.has(creature.id);
        item.className = 'enc-item' + (found ? ' found' : '');
        item.innerHTML = `
            <span>${found ? creature.emoji : '❓'}</span>
            <span class="enc-name">${found ? creature.name : '???'}</span>
        `;
        grid.appendChild(item);
    });
}

// ===== Island Info =====
function showIslandInfo() {
    closeMenu();
    if (!game) return;
    const content = document.getElementById('island-info-content');
    const bugTotal = BUGS.length;
    const fishTotal = FISH.length;
    content.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:12px;font-size:15px;color:#333;">
            <div>👤 <strong>${game.playerName}</strong></div>
            <div>🔔 所持ベル: <strong>${game.bells.toLocaleString()}</strong></div>
            <div>🐛 虫図鑑: <strong>${game.caughtBugs.size}/${bugTotal}</strong></div>
            <div>🐟 魚図鑑: <strong>${game.caughtFish.size}/${fishTotal}</strong></div>
            <div>🎒 もちもの: <strong>${game.inventory.length}種類</strong></div>
            <div>🌷 植えた花: <strong>${game.plantedItems.filter(p=>p.type==='flower').length}本</strong></div>
            <div>🏝️ 季節: <strong>${getSeasonName()}</strong></div>
        </div>
    `;
    document.getElementById('island-info-modal').classList.remove('hidden');
}
function closeIslandInfo() {
    document.getElementById('island-info-modal').classList.add('hidden');
}

function getSeasonName() {
    const m = new Date().getMonth();
    if (m >= 2 && m <= 4) return '🌸 はる';
    if (m >= 5 && m <= 7) return '🌻 なつ';
    if (m >= 8 && m <= 10) return '🍁 あき';
    return '❄️ ふゆ';
}

// ===== Service Worker =====
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(() => {});
    });
}

// Prevent zoom
document.addEventListener('touchend', e => {
    const now = Date.now();
    if (now - (window._lastTouch || 0) < 300) e.preventDefault();
    window._lastTouch = now;
}, { passive: false });

// Prevent context menu
document.addEventListener('contextmenu', e => e.preventDefault());
