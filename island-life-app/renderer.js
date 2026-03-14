/**
 * Renderer - Draws the island world on canvas
 */
class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.season = getSeasonColors();
        this.waterFrame = 0;
        this.particlePool = [];
    }

    resize() {
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.ctx.scale(dpr, dpr);
        this.screenW = rect.width;
        this.screenH = rect.height;
        // Calculate tile size to fit nicely
        this.tileSize = Math.max(28, Math.floor(Math.min(this.screenW, this.screenH) / 12));
    }

    render(game) {
        const c = this.ctx;
        const ts = this.tileSize;
        this.waterFrame += 0.02;

        // Camera offset (center on player)
        const camX = game.player.x * ts - this.screenW / 2 + ts / 2;
        const camY = game.player.y * ts - this.screenH / 2 + ts / 2;

        // Sky color based on time
        this.drawSky(c, game.hour);

        c.save();
        c.translate(-camX, -camY);

        // Draw tiles
        this.drawTiles(c, ts, game, camX, camY);

        // Draw world objects (trees, rocks, flowers, buildings)
        this.drawObjects(c, ts, game);

        // Draw spawned creatures
        this.drawCreatures(c, ts, game);

        // Draw villagers
        this.drawVillagers(c, ts, game);

        // Draw player
        this.drawPlayer(c, ts, game);

        // Draw fishing line if active
        if (game.isFishing) {
            this.drawFishingLine(c, ts, game);
        }

        c.restore();

        // Weather particles
        this.drawWeather(c, game);
    }

    drawSky(c, hour) {
        let sky;
        if (hour >= 6 && hour < 8) {
            // Dawn
            sky = this.lerpColor('#1a1a3e', '#87CEEB', (hour - 6) / 2);
        } else if (hour >= 8 && hour < 17) {
            sky = '#87CEEB';
        } else if (hour >= 17 && hour < 19) {
            // Dusk
            const t = (hour - 17) / 2;
            sky = this.lerpColor('#87CEEB', '#ff7744', t < 0.5 ? t * 2 : 1);
            if (t >= 0.5) sky = this.lerpColor('#ff7744', '#1a1a3e', (t - 0.5) * 2);
        } else if (hour >= 19 || hour < 6) {
            sky = '#0d0d2b';
        } else {
            sky = '#87CEEB';
        }
        c.fillStyle = sky;
        c.fillRect(0, 0, this.screenW, this.screenH);
    }

    drawTiles(c, ts, game, camX, camY) {
        const startCol = Math.max(0, Math.floor(camX / ts) - 1);
        const endCol = Math.min(MAP_W, Math.ceil((camX + this.screenW) / ts) + 1);
        const startRow = Math.max(0, Math.floor(camY / ts) - 1);
        const endRow = Math.min(MAP_H, Math.ceil((camY + this.screenH) / ts) + 1);

        for (let r = startRow; r < endRow; r++) {
            for (let col = startCol; col < endCol; col++) {
                const tile = ISLAND_MAP[r]?.[col] ?? 1;
                const x = col * ts;
                const y = r * ts;

                if (tile === 1) {
                    // Water - animated
                    c.fillStyle = '#3388bb';
                    c.fillRect(x, y, ts, ts);
                    const waveAlpha = 0.15 + 0.1 * Math.sin(this.waterFrame + col * 0.5 + r * 0.3);
                    c.fillStyle = `rgba(100,200,255,${waveAlpha})`;
                    c.fillRect(x, y, ts, ts);
                    // Wave lines
                    c.strokeStyle = 'rgba(255,255,255,0.15)';
                    c.lineWidth = 1;
                    const wy = y + ts/2 + Math.sin(this.waterFrame * 2 + col * 0.8) * 3;
                    c.beginPath();
                    c.moveTo(x, wy);
                    c.quadraticCurveTo(x + ts/2, wy - 4, x + ts, wy);
                    c.stroke();
                } else if (tile === 0) {
                    c.fillStyle = this.season.grass;
                    c.fillRect(x, y, ts, ts);
                    // Grass detail
                    if ((col + r) % 3 === 0) {
                        c.fillStyle = 'rgba(0,0,0,0.04)';
                        c.fillRect(x + ts*0.2, y + ts*0.3, 2, 4);
                        c.fillRect(x + ts*0.6, y + ts*0.7, 2, 3);
                    }
                } else if (tile === 2) {
                    c.fillStyle = '#e8d5a3';
                    c.fillRect(x, y, ts, ts);
                    // Sand dots
                    c.fillStyle = 'rgba(0,0,0,0.05)';
                    if ((col * 7 + r * 3) % 5 === 0) {
                        c.fillRect(x + ts*0.3, y + ts*0.4, 2, 2);
                        c.fillRect(x + ts*0.7, y + ts*0.6, 2, 2);
                    }
                } else if (tile === 3) {
                    c.fillStyle = '#c9a96e';
                    c.fillRect(x, y, ts, ts);
                    c.fillStyle = 'rgba(0,0,0,0.06)';
                    c.fillRect(x+1, y+1, ts-2, ts-2);
                } else {
                    c.fillStyle = TILE_COLORS[tile] || '#6abf4b';
                    c.fillRect(x, y, ts, ts);
                }
            }
        }
    }

    drawObjects(c, ts, game) {
        // Draw trees, rocks, flowers, buildings from map
        for (let r = 0; r < MAP_H; r++) {
            for (let col = 0; col < MAP_W; col++) {
                const tile = ISLAND_MAP[r]?.[col];
                const x = col * ts;
                const y = r * ts;

                if (tile === 5) {
                    this.drawTree(c, x, y, ts, col, r);
                } else if (tile === 6) {
                    this.drawRock(c, x, y, ts);
                } else if (tile === 7) {
                    this.drawFlower(c, x, y, ts, col, r);
                } else if (tile === 8) {
                    this.drawBuilding(c, x, y, ts, col, r);
                }
            }
        }

        // Draw planted items
        game.plantedItems.forEach(item => {
            const x = item.x * ts;
            const y = item.y * ts;
            if (item.type === 'flower') {
                c.font = `${ts * 0.7}px serif`;
                c.textAlign = 'center';
                c.fillText(item.emoji, x + ts/2, y + ts * 0.75);
            } else if (item.type === 'sapling') {
                const age = Date.now() - item.planted;
                const growth = Math.min(1, age / 60000); // 1 min to grow
                const sz = 0.3 + growth * 0.7;
                c.font = `${ts * sz}px serif`;
                c.textAlign = 'center';
                c.fillText('🌱', x + ts/2, y + ts * 0.8);
            }
        });
    }

    drawTree(c, x, y, ts, col, row) {
        const sway = Math.sin(Date.now() * 0.001 + col * 2 + row) * 2;
        // Trunk
        c.fillStyle = '#6b4226';
        const tw = ts * 0.25;
        c.fillRect(x + ts/2 - tw/2, y + ts * 0.35, tw, ts * 0.65);
        // Check if this tree has fruit
        const treeKey = `${col},${row}`;
        const hasFruit = !this._shakenTrees?.has(treeKey);
        // Canopy
        c.fillStyle = this.season.tree;
        c.beginPath();
        c.arc(x + ts/2 + sway, y + ts * 0.3, ts * 0.45, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,0.1)';
        c.beginPath();
        c.arc(x + ts/2 + sway - 3, y + ts * 0.25, ts * 0.2, 0, Math.PI * 2);
        c.fill();
        // Fruit
        if (hasFruit) {
            const fruit = FRUITS[Math.abs((col * 7 + row * 3)) % FRUITS.length];
            c.font = `${ts * 0.3}px serif`;
            c.textAlign = 'center';
            c.fillText(fruit.emoji, x + ts * 0.35 + sway, y + ts * 0.45);
            c.fillText(fruit.emoji, x + ts * 0.7 + sway, y + ts * 0.35);
        }
    }

    drawRock(c, x, y, ts) {
        c.fillStyle = '#888888';
        c.beginPath();
        c.ellipse(x + ts/2, y + ts * 0.6, ts * 0.4, ts * 0.3, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#999999';
        c.beginPath();
        c.ellipse(x + ts * 0.45, y + ts * 0.55, ts * 0.25, ts * 0.2, -0.2, 0, Math.PI * 2);
        c.fill();
        // Highlight
        c.fillStyle = 'rgba(255,255,255,0.15)';
        c.beginPath();
        c.ellipse(x + ts * 0.4, y + ts * 0.48, ts * 0.12, ts * 0.08, -0.3, 0, Math.PI * 2);
        c.fill();
    }

    drawFlower(c, x, y, ts, col, row) {
        const flower = FLOWERS[Math.abs((col * 5 + row * 2)) % FLOWERS.length];
        const sway = Math.sin(Date.now() * 0.002 + col + row * 3) * 1.5;
        c.font = `${ts * 0.55}px serif`;
        c.textAlign = 'center';
        c.fillText(flower.emoji, x + ts/2 + sway, y + ts * 0.7);
    }

    drawBuilding(c, x, y, ts, col, row) {
        // Check if this is top-left of a 2x2 building
        if (col > 0 && ISLAND_MAP[row]?.[col-1] === 8) return;
        if (row > 0 && ISLAND_MAP[row-1]?.[col] === 8) return;

        const bw = ts * 2;
        const bh = ts * 2;
        // Wall
        c.fillStyle = '#f5e6c8';
        c.fillRect(x + 2, y + ts * 0.3, bw - 4, bh * 0.7);
        // Roof
        c.fillStyle = '#cc6633';
        c.beginPath();
        c.moveTo(x - 4, y + ts * 0.35);
        c.lineTo(x + bw/2, y - ts * 0.15);
        c.lineTo(x + bw + 4, y + ts * 0.35);
        c.closePath();
        c.fill();
        // Door
        c.fillStyle = '#8b5e3c';
        c.fillRect(x + bw/2 - ts * 0.2, y + ts * 0.8, ts * 0.4, ts * 0.5);
        // Door knob
        c.fillStyle = '#ffcc00';
        c.beginPath();
        c.arc(x + bw/2 + ts * 0.1, y + ts * 1.05, 2, 0, Math.PI * 2);
        c.fill();
        // Window
        c.fillStyle = '#aaddff';
        c.fillRect(x + ts * 0.25, y + ts * 0.5, ts * 0.35, ts * 0.3);
        c.fillRect(x + bw - ts * 0.6, y + ts * 0.5, ts * 0.35, ts * 0.3);
        // Window cross
        c.strokeStyle = '#f5e6c8';
        c.lineWidth = 2;
        [x + ts * 0.25, x + bw - ts * 0.6].forEach(wx => {
            c.beginPath();
            c.moveTo(wx + ts * 0.175, y + ts * 0.5);
            c.lineTo(wx + ts * 0.175, y + ts * 0.8);
            c.moveTo(wx, y + ts * 0.65);
            c.lineTo(wx + ts * 0.35, y + ts * 0.65);
            c.stroke();
        });
        // Sign
        const isShop = col < 10;
        c.font = `${ts * 0.25}px sans-serif`;
        c.textAlign = 'center';
        c.fillStyle = '#5a3e2b';
        c.fillText(isShop ? 'たぬき商店' : 'まめきち亭', x + bw/2, y + ts * 0.2);
    }

    drawCreatures(c, ts, game) {
        game.spawnedCreatures.forEach(cr => {
            const x = cr.x * ts;
            const y = cr.y * ts;
            const bob = Math.sin(Date.now() * 0.003 + cr.x * 5) * 2;
            c.font = `${ts * 0.6}px serif`;
            c.textAlign = 'center';
            c.fillText(cr.data.emoji, x + ts/2, y + ts * 0.7 + bob);
            // Shadow
            c.fillStyle = 'rgba(0,0,0,0.1)';
            c.beginPath();
            c.ellipse(x + ts/2, y + ts * 0.85, ts * 0.2, ts * 0.06, 0, 0, Math.PI * 2);
            c.fill();
        });

        // Fish shadows in water
        game.fishShadows.forEach(fs => {
            const x = fs.x * ts;
            const y = fs.y * ts;
            const wobble = Math.sin(Date.now() * 0.004 + fs.x * 3) * 3;
            const sizes = { xs: 0.15, s: 0.2, m: 0.3, l: 0.4, xl: 0.5 };
            const sz = sizes[fs.shadow] || 0.25;
            c.fillStyle = 'rgba(0,0,0,0.25)';
            c.beginPath();
            c.ellipse(x + ts/2 + wobble, y + ts/2, ts * sz, ts * sz * 0.5, 0, 0, Math.PI * 2);
            c.fill();
        });
    }

    drawVillagers(c, ts, game) {
        game.villagerInstances.forEach(v => {
            const x = v.x * ts;
            const y = v.y * ts;
            const bob = Math.sin(Date.now() * 0.002 + v.id * 10) * 1.5;
            // Body circle
            c.fillStyle = v.data.color;
            c.beginPath();
            c.arc(x + ts/2, y + ts * 0.55 + bob, ts * 0.35, 0, Math.PI * 2);
            c.fill();
            // Face emoji
            c.font = `${ts * 0.5}px serif`;
            c.textAlign = 'center';
            c.fillText(v.data.emoji, x + ts/2, y + ts * 0.7 + bob);
            // Name tag
            c.fillStyle = 'rgba(255,255,255,0.85)';
            const nameW = ts * 0.9;
            c.fillRect(x + ts/2 - nameW/2, y - 4 + bob, nameW, 14);
            c.fillStyle = '#333';
            c.font = `bold ${9}px sans-serif`;
            c.fillText(v.data.name, x + ts/2, y + 7 + bob);
        });
    }

    drawPlayer(c, ts, game) {
        const px = game.player.x * ts;
        const py = game.player.y * ts;
        const bob = game.player.walking ? Math.sin(Date.now() * 0.01) * 2 : 0;
        const dir = game.player.dir;

        // Shadow
        c.fillStyle = 'rgba(0,0,0,0.15)';
        c.beginPath();
        c.ellipse(px + ts/2, py + ts * 0.9, ts * 0.3, ts * 0.08, 0, 0, Math.PI * 2);
        c.fill();

        // Body
        c.fillStyle = '#ffcc88';
        c.beginPath();
        c.arc(px + ts/2, py + ts * 0.35 + bob, ts * 0.22, 0, Math.PI * 2);
        c.fill();

        // Hair
        c.fillStyle = '#553322';
        c.beginPath();
        c.arc(px + ts/2, py + ts * 0.28 + bob, ts * 0.22, Math.PI, 0, false);
        c.fill();

        // Eyes
        const eyeOffX = dir === 'left' ? -3 : dir === 'right' ? 3 : 0;
        c.fillStyle = '#333';
        c.beginPath();
        c.arc(px + ts/2 - 4 + eyeOffX, py + ts * 0.35 + bob, 2, 0, Math.PI * 2);
        c.arc(px + ts/2 + 4 + eyeOffX, py + ts * 0.35 + bob, 2, 0, Math.PI * 2);
        c.fill();

        // Mouth
        c.fillStyle = '#ff6666';
        c.beginPath();
        c.arc(px + ts/2 + eyeOffX, py + ts * 0.42 + bob, 2, 0, Math.PI);
        c.fill();

        // Shirt
        c.fillStyle = '#44aaff';
        c.fillRect(px + ts * 0.25, py + ts * 0.5 + bob, ts * 0.5, ts * 0.35);
        // Arms
        c.fillStyle = '#ffcc88';
        c.fillRect(px + ts * 0.18, py + ts * 0.52 + bob, ts * 0.1, ts * 0.2);
        c.fillRect(px + ts * 0.72, py + ts * 0.52 + bob, ts * 0.1, ts * 0.2);

        // Legs
        c.fillStyle = '#336699';
        c.fillRect(px + ts * 0.3, py + ts * 0.82 + bob, ts * 0.15, ts * 0.12);
        c.fillRect(px + ts * 0.55, py + ts * 0.82 + bob, ts * 0.15, ts * 0.12);

        // Tool in hand
        if (game.currentTool) {
            const toolEmojis = { net: '🪱', rod: '🎣', shovel: '⛏️', water: '💧' };
            c.font = `${ts * 0.3}px serif`;
            c.textAlign = 'center';
            c.fillText(toolEmojis[game.currentTool] || '', px + ts * 0.85, py + ts * 0.65 + bob);
        }

        // Player name
        c.fillStyle = 'rgba(90,143,60,0.9)';
        const nw = ts * 1.2;
        const nh = 16;
        c.fillRect(px + ts/2 - nw/2, py - 12 + bob, nw, nh);
        c.fillStyle = '#fff';
        c.font = `bold 10px sans-serif`;
        c.textAlign = 'center';
        c.fillText(game.playerName, px + ts/2, py - 1 + bob);
    }

    drawFishingLine(c, ts, game) {
        const px = game.player.x * ts + ts/2;
        const py = game.player.y * ts + ts * 0.5;
        const fx = game.fishTarget.x * ts + ts/2;
        const fy = game.fishTarget.y * ts + ts/2;

        c.strokeStyle = '#aaa';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(px, py);
        c.quadraticCurveTo((px + fx)/2, Math.min(py, fy) - 20, fx, fy);
        c.stroke();

        // Bobber
        const bobY = fy + Math.sin(Date.now() * 0.005) * 3;
        c.fillStyle = '#ff3333';
        c.beginPath();
        c.arc(fx, bobY, 4, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(fx, bobY - 2, 2.5, 0, Math.PI * 2);
        c.fill();

        // Splash if fish biting
        if (game.fishBiting) {
            c.strokeStyle = 'rgba(255,255,255,0.5)';
            c.lineWidth = 1;
            const r = 6 + Math.sin(Date.now() * 0.02) * 4;
            c.beginPath();
            c.arc(fx, bobY, r, 0, Math.PI * 2);
            c.stroke();
        }
    }

    drawWeather(c, game) {
        // Simple particle effect for ambiance
        if (game.hour >= 19 || game.hour < 6) {
            // Fireflies at night
            for (let i = 0; i < 5; i++) {
                const x = (Math.sin(Date.now() * 0.001 * (i + 1) * 0.3) * 0.5 + 0.5) * this.screenW;
                const y = (Math.cos(Date.now() * 0.0008 * (i + 1) * 0.4) * 0.5 + 0.5) * this.screenH * 0.7;
                const alpha = 0.3 + 0.7 * Math.abs(Math.sin(Date.now() * 0.003 + i * 2));
                c.fillStyle = `rgba(200,255,100,${alpha})`;
                c.beginPath();
                c.arc(x, y, 3, 0, Math.PI * 2);
                c.fill();
            }
        }
    }

    lerpColor(a, b, t) {
        const ah = parseInt(a.slice(1), 16);
        const bh = parseInt(b.slice(1), 16);
        const ar = ah >> 16, ag = (ah >> 8) & 0xff, ab = ah & 0xff;
        const br = bh >> 16, bg = (bh >> 8) & 0xff, bb = bh & 0xff;
        const rr = Math.round(ar + (br - ar) * t);
        const rg = Math.round(ag + (bg - ag) * t);
        const rb = Math.round(ab + (bb - ab) * t);
        return `rgb(${rr},${rg},${rb})`;
    }

    // Title screen background
    renderTitle(canvas) {
        const c = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        canvas.width = canvas.offsetWidth * dpr;
        canvas.height = canvas.offsetHeight * dpr;
        c.scale(dpr, dpr);
        const w = canvas.offsetWidth;
        const h = canvas.offsetHeight;

        // Sky
        const sky = c.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#87CEEB');
        sky.addColorStop(0.6, '#a8d8ea');
        sky.addColorStop(1, '#6abf4b');
        c.fillStyle = sky;
        c.fillRect(0, 0, w, h);

        // Clouds
        c.fillStyle = 'rgba(255,255,255,0.6)';
        [[w*0.2, h*0.15, 60], [w*0.6, h*0.1, 80], [w*0.8, h*0.2, 50]].forEach(([cx, cy, r]) => {
            c.beginPath();
            c.arc(cx + Math.sin(Date.now()*0.0003) * 10, cy, r, 0, Math.PI * 2);
            c.arc(cx + r*0.5, cy - r*0.3, r*0.7, 0, Math.PI * 2);
            c.arc(cx - r*0.4, cy - r*0.1, r*0.6, 0, Math.PI * 2);
            c.fill();
        });

        // Island
        c.fillStyle = '#5a8f3c';
        c.beginPath();
        c.ellipse(w/2, h * 0.72, w * 0.45, h * 0.15, 0, 0, Math.PI * 2);
        c.fill();

        // Beach
        c.fillStyle = '#e8d5a3';
        c.beginPath();
        c.ellipse(w/2, h * 0.75, w * 0.48, h * 0.12, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#5a8f3c';
        c.beginPath();
        c.ellipse(w/2, h * 0.71, w * 0.42, h * 0.13, 0, 0, Math.PI * 2);
        c.fill();

        // Trees on island
        [w*0.3, w*0.5, w*0.65].forEach((tx, i) => {
            c.fillStyle = '#6b4226';
            c.fillRect(tx - 4, h*0.58, 8, 30);
            c.fillStyle = '#4a9e2e';
            c.beginPath();
            c.arc(tx, h * 0.55, 20, 0, Math.PI * 2);
            c.fill();
        });

        // Water
        c.fillStyle = '#4499cc';
        c.fillRect(0, h * 0.78, w, h * 0.22);

        // Waves
        c.strokeStyle = 'rgba(255,255,255,0.3)';
        c.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            c.beginPath();
            const wy = h * 0.8 + i * 15;
            for (let x = 0; x < w; x += 5) {
                const y = wy + Math.sin(x * 0.02 + Date.now() * 0.002 + i) * 4;
                x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
            }
            c.stroke();
        }
    }
}
