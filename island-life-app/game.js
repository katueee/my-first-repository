/**
 * Game - Core game logic, player, interactions
 */
class Game {
    constructor() {
        this.playerName = 'プレイヤー';
        this.player = { x: 9, y: 9, dir: 'down', walking: false };
        this.moveState = { up: false, down: false, left: false, right: false };
        this.bells = 0;
        this.inventory = []; // { id, name, emoji, count, type }
        this.caughtBugs = new Set();
        this.caughtFish = new Set();
        this.currentTool = 'net';
        this.hour = new Date().getHours();
        this.minute = new Date().getMinutes();

        // World state
        this.villagerInstances = [];
        this.spawnedCreatures = [];
        this.fishShadows = [];
        this.plantedItems = [];
        this.shakenTrees = new Set();
        this.hitRocks = new Set();

        // Fishing state
        this.isFishing = false;
        this.fishBiting = false;
        this.fishTarget = null;
        this.fishTimer = null;

        // Dialog
        this.dialogQueue = [];
        this.dialogActive = false;

        this.initVillagers();
        this.spawnCreatures();
        this.spawnFishShadows();

        // Respawn timer
        setInterval(() => {
            this.spawnCreatures();
            this.spawnFishShadows();
        }, 30000);

        // Clock
        setInterval(() => {
            this.hour = new Date().getHours();
            this.minute = new Date().getMinutes();
        }, 10000);
    }

    initVillagers() {
        const positions = [
            { x: 5, y: 5 }, { x: 14, y: 8 }, { x: 4, y: 13 },
            { x: 15, y: 14 }, { x: 10, y: 17 }
        ];
        this.villagerInstances = VILLAGERS.map((v, i) => ({
            ...positions[i],
            id: i,
            data: v,
            homeX: positions[i].x,
            homeY: positions[i].y,
            moveTimer: 0,
            moveDir: null,
        }));
    }

    spawnCreatures() {
        this.spawnedCreatures = [];
        const hour = this.hour;
        const availableBugs = BUGS.filter(b => {
            const [start, end] = b.hours;
            if (start < end) return hour >= start && hour < end;
            return hour >= start || hour < end;
        });

        // Spawn 3-5 bugs on grass tiles
        const count = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < count && availableBugs.length > 0; i++) {
            const bug = availableBugs[Math.floor(Math.random() * availableBugs.length)];
            const pos = this.findRandomTile([0, 7]); // grass or flower tiles
            if (pos) {
                this.spawnedCreatures.push({
                    x: pos.x, y: pos.y,
                    data: bug, type: 'bug',
                    fleeFactor: 0.3 + Math.random() * 0.5
                });
            }
        }
    }

    spawnFishShadows() {
        this.fishShadows = [];
        const count = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < count; i++) {
            const fish = FISH[Math.floor(Math.random() * FISH.length)];
            const pos = this.findRandomTile([1]); // water tiles
            if (pos) {
                this.fishShadows.push({
                    x: pos.x, y: pos.y,
                    data: fish, shadow: fish.shadow,
                    moveTimer: 0
                });
            }
        }
    }

    findRandomTile(types) {
        for (let attempt = 0; attempt < 50; attempt++) {
            const x = Math.floor(Math.random() * MAP_W);
            const y = Math.floor(Math.random() * MAP_H);
            if (types.includes(ISLAND_MAP[y]?.[x])) {
                return { x, y };
            }
        }
        return null;
    }

    update() {
        // Move player
        let dx = 0, dy = 0;
        if (this.moveState.up) { dy = -1; this.player.dir = 'up'; }
        if (this.moveState.down) { dy = 1; this.player.dir = 'down'; }
        if (this.moveState.left) { dx = -1; this.player.dir = 'left'; }
        if (this.moveState.right) { dx = 1; this.player.dir = 'right'; }

        this.player.walking = dx !== 0 || dy !== 0;

        if (this.player.walking && !this.isFishing && !this.dialogActive) {
            const nx = this.player.x + dx * 0.08;
            const ny = this.player.y + dy * 0.08;
            if (this.canWalk(nx, ny)) {
                this.player.x = nx;
                this.player.y = ny;
            }
        }

        // Move villagers randomly
        this.villagerInstances.forEach(v => {
            v.moveTimer--;
            if (v.moveTimer <= 0) {
                v.moveTimer = 60 + Math.floor(Math.random() * 120);
                const dirs = [[0,-1],[0,1],[-1,0],[1,0],[0,0],[0,0]]; // bias towards standing
                v.moveDir = dirs[Math.floor(Math.random() * dirs.length)];
            }
            if (v.moveDir && (v.moveDir[0] !== 0 || v.moveDir[1] !== 0)) {
                const nx = v.x + v.moveDir[0] * 0.02;
                const ny = v.y + v.moveDir[1] * 0.02;
                // Stay near home
                if (Math.abs(nx - v.homeX) < 3 && Math.abs(ny - v.homeY) < 3 && this.canWalk(nx, ny)) {
                    v.x = nx;
                    v.y = ny;
                }
            }
        });

        // Move fish shadows
        this.fishShadows.forEach(fs => {
            fs.moveTimer--;
            if (fs.moveTimer <= 0) {
                fs.moveTimer = 30 + Math.floor(Math.random() * 60);
                fs.dx = (Math.random() - 0.5) * 0.03;
                fs.dy = (Math.random() - 0.5) * 0.03;
            }
            const nx = fs.x + (fs.dx || 0);
            const ny = fs.y + (fs.dy || 0);
            if (ISLAND_MAP[Math.floor(ny)]?.[Math.floor(nx)] === 1) {
                fs.x = nx;
                fs.y = ny;
            }
        });

        // Flee creatures from player
        this.spawnedCreatures.forEach(cr => {
            const dist = Math.hypot(cr.x - this.player.x, cr.y - this.player.y);
            if (dist < 2.5 && dist > 0) {
                const angle = Math.atan2(cr.y - this.player.y, cr.x - this.player.x);
                cr.x += Math.cos(angle) * cr.fleeFactor * 0.03;
                cr.y += Math.sin(angle) * cr.fleeFactor * 0.03;
            }
        });
        // Remove creatures that went off valid tiles
        this.spawnedCreatures = this.spawnedCreatures.filter(cr =>
            [0,7].includes(ISLAND_MAP[Math.floor(cr.y)]?.[Math.floor(cr.x)])
        );
    }

    canWalk(x, y) {
        const tile = ISLAND_MAP[Math.floor(y)]?.[Math.floor(x)];
        return tile !== undefined && tile !== 1 && tile !== 6; // can't walk on water or rocks
    }

    // Get tile player is facing
    getFacingTile() {
        const dirs = { up: [0,-1], down: [0,1], left: [-1,0], right: [1,0] };
        const [dx, dy] = dirs[this.player.dir];
        return {
            x: Math.floor(this.player.x + dx),
            y: Math.floor(this.player.y + dy),
            tile: ISLAND_MAP[Math.floor(this.player.y + dy)]?.[Math.floor(this.player.x + dx)]
        };
    }

    // ===== Actions =====
    doAction() {
        if (this.dialogActive) {
            this.advanceDialog();
            return;
        }

        const facing = this.getFacingTile();

        // Talk to villager?
        const villager = this.villagerInstances.find(v =>
            Math.abs(v.x - facing.x) < 1.2 && Math.abs(v.y - facing.y) < 1.2
        );
        if (villager) {
            this.talkToVillager(villager);
            return;
        }

        // Shake tree?
        if (facing.tile === 5) {
            this.shakeTree(facing.x, facing.y);
            return;
        }

        // Hit rock?
        if (facing.tile === 6) {
            this.hitRock(facing.x, facing.y);
            return;
        }

        // Building interaction
        if (facing.tile === 8) {
            this.enterBuilding(facing.x, facing.y);
            return;
        }
    }

    useTool() {
        if (this.dialogActive) return;

        switch (this.currentTool) {
            case 'net': this.useNet(); break;
            case 'rod': this.useRod(); break;
            case 'shovel': this.useShovel(); break;
            case 'water': this.useWater(); break;
        }
    }

    // ===== Net (catch bugs) =====
    useNet() {
        const facing = this.getFacingTile();
        const caught = this.spawnedCreatures.find(cr =>
            cr.type === 'bug' && Math.abs(cr.x - facing.x) < 1.2 && Math.abs(cr.y - facing.y) < 1.2
        );
        if (caught) {
            this.spawnedCreatures = this.spawnedCreatures.filter(c => c !== caught);
            this.catchCreature(caught.data, 'bug');
        } else {
            this.showDialog('', 'スカッ！…何もいなかった');
        }
    }

    // ===== Rod (fishing) =====
    useRod() {
        if (this.isFishing) {
            // Try to catch
            if (this.fishBiting) {
                // Find closest fish to target
                const target = this.fishTarget;
                const fish = this.fishShadows.find(fs =>
                    Math.abs(fs.x - target.x) < 1.5 && Math.abs(fs.y - target.y) < 1.5
                );
                if (fish) {
                    this.fishShadows = this.fishShadows.filter(f => f !== fish);
                    this.cancelFishing();
                    this.catchCreature(fish.data, 'fish');
                }
            } else {
                this.cancelFishing();
                this.showDialog('', '早すぎた！魚に逃げられた…');
            }
            return;
        }

        // Cast line
        const facing = this.getFacingTile();
        if (facing.tile === 1) {
            this.isFishing = true;
            this.fishBiting = false;
            this.fishTarget = { x: facing.x, y: facing.y };
            // Random bite time
            const biteDelay = 2000 + Math.random() * 4000;
            this.fishTimer = setTimeout(() => {
                this.fishBiting = true;
                this.showDialog('', '…！ヒットだ！Bボタンで引き上げよう！');
                // Auto escape after 3 seconds
                this.fishTimer = setTimeout(() => {
                    if (this.isFishing) {
                        this.cancelFishing();
                        this.showDialog('', '逃げられちゃった…');
                    }
                }, 3000);
            }, biteDelay);
        } else {
            this.showDialog('', '水辺に向かって使おう！');
        }
    }

    cancelFishing() {
        this.isFishing = false;
        this.fishBiting = false;
        this.fishTarget = null;
        clearTimeout(this.fishTimer);
    }

    // ===== Shovel =====
    useShovel() {
        const facing = this.getFacingTile();
        if (facing.tile === 0) {
            // Plant a random flower
            const flower = FLOWERS[Math.floor(Math.random() * FLOWERS.length)];
            this.plantedItems.push({
                x: facing.x, y: facing.y,
                type: 'flower', emoji: flower.emoji, name: flower.name
            });
            this.showDialog('', `${flower.emoji} ${flower.name}を植えたよ！`);
        } else {
            this.showDialog('', 'ここには植えられないよ');
        }
    }

    // ===== Watering =====
    useWater() {
        const facing = this.getFacingTile();
        const plant = this.plantedItems.find(p =>
            Math.floor(p.x) === facing.x && Math.floor(p.y) === facing.y
        );
        if (plant) {
            this.showDialog('', `💧 ${plant.emoji} にお水をあげたよ！`);
        } else if (facing.tile === 7) {
            this.showDialog('', '💧 お花にお水をあげたよ！');
        } else {
            this.showDialog('', 'お花に向かって使おう！');
        }
    }

    // ===== Tree =====
    shakeTree(x, y) {
        const key = `${x},${y}`;
        if (this.shakenTrees.has(key)) {
            this.showDialog('', 'もう揺すったよ！明日また来よう');
            return;
        }
        this.shakenTrees.add(key);
        const fruit = FRUITS[Math.abs((x * 7 + y * 3)) % FRUITS.length];
        this.addToInventory({ id: fruit.id, name: fruit.name, emoji: fruit.emoji, type: 'fruit' });
        this.showDialog('', `🌳 木を揺すった！\n${fruit.emoji} ${fruit.name}が落ちてきた！`);

        // Small chance of bells
        if (Math.random() < 0.2) {
            const amount = 100 * (1 + Math.floor(Math.random() * 5));
            this.bells += amount;
            setTimeout(() => {
                this.showDialog('', `🔔 ${amount}ベルも見つけた！`);
            }, 1500);
        }
    }

    // ===== Rock =====
    hitRock(x, y) {
        const key = `${x},${y}`;
        if (this.hitRocks.has(key)) {
            this.showDialog('', 'もう叩いたよ！');
            return;
        }
        this.hitRocks.add(key);
        const amount = 200 + Math.floor(Math.random() * 800);
        this.bells += amount;
        this.showDialog('', `⛏️ 岩を叩いた！\n🔔 ${amount}ベルが出てきた！`);
    }

    // ===== Building =====
    enterBuilding(x, y) {
        // Sell items
        if (this.inventory.length > 0) {
            let totalBells = 0;
            const sold = [];
            this.inventory.forEach(item => {
                const creature = [...BUGS, ...FISH, ...FRUITS].find(c => c.id === item.id);
                if (creature?.bells) {
                    totalBells += creature.bells * item.count;
                    sold.push(`${item.emoji}${item.name} x${item.count}`);
                }
            });
            if (totalBells > 0) {
                this.bells += totalBells;
                this.inventory = [];
                this.showDialog('たぬきち 🦝', `ありがとうだなも！\n全部で🔔${totalBells}ベルで買い取ったなも！`);
            } else {
                this.showDialog('たぬきち 🦝', 'いらっしゃいだなも！\n何か持ってきてくれたら買い取るなも！');
            }
        } else {
            this.showDialog('たぬきち 🦝', 'いらっしゃいだなも！\n何か持ってきてくれたら買い取るなも！');
        }
    }

    // ===== Villager =====
    talkToVillager(villager) {
        const greetings = villager.data.greetings;
        const msg = greetings[Math.floor(Math.random() * greetings.length)]
            .replace('{name}', this.playerName);
        this.showDialog(`${villager.data.name} ${villager.data.emoji}`, msg);

        // Small bell gift
        if (Math.random() < 0.3) {
            const gift = 50 + Math.floor(Math.random() * 200);
            this.bells += gift;
            setTimeout(() => {
                this.showDialog(`${villager.data.name} ${villager.data.emoji}`,
                    `これあげるよ！🔔${gift}ベル！`);
            }, 2000);
        }
    }

    // ===== Catch =====
    catchCreature(data, type) {
        if (type === 'bug') this.caughtBugs.add(data.id);
        if (type === 'fish') this.caughtFish.add(data.id);
        this.addToInventory({ id: data.id, name: data.name, emoji: data.emoji, type });

        // Show catch animation
        showCatchAnimation(data.emoji, data.name,
            `${data.desc}\n💰 ${data.bells}ベル`);
    }

    // ===== Inventory =====
    addToInventory(item) {
        const existing = this.inventory.find(i => i.id === item.id);
        if (existing) {
            existing.count++;
        } else {
            this.inventory.push({ ...item, count: 1 });
        }
    }

    // ===== Dialog =====
    showDialog(speaker, text) {
        this.dialogQueue.push({ speaker, text });
        if (!this.dialogActive) this.advanceDialog();
    }

    advanceDialog() {
        if (this.dialogQueue.length === 0) {
            this.dialogActive = false;
            document.getElementById('dialog').classList.add('hidden');
            return;
        }
        this.dialogActive = true;
        const d = this.dialogQueue.shift();
        document.getElementById('dialog-speaker').textContent = d.speaker;
        document.getElementById('dialog-text').textContent = d.text;
        document.getElementById('dialog').classList.remove('hidden');
    }

    // ===== Save / Load =====
    save() {
        const data = {
            playerName: this.playerName,
            bells: this.bells,
            inventory: this.inventory,
            caughtBugs: [...this.caughtBugs],
            caughtFish: [...this.caughtFish],
            plantedItems: this.plantedItems,
            playerPos: { x: this.player.x, y: this.player.y },
        };
        localStorage.setItem('islandLife', JSON.stringify(data));
    }

    load() {
        const raw = localStorage.getItem('islandLife');
        if (!raw) return false;
        try {
            const data = JSON.parse(raw);
            this.playerName = data.playerName || 'プレイヤー';
            this.bells = data.bells || 0;
            this.inventory = data.inventory || [];
            this.caughtBugs = new Set(data.caughtBugs || []);
            this.caughtFish = new Set(data.caughtFish || []);
            this.plantedItems = data.plantedItems || [];
            if (data.playerPos) {
                this.player.x = data.playerPos.x;
                this.player.y = data.playerPos.y;
            }
            return true;
        } catch (e) {
            return false;
        }
    }
}
