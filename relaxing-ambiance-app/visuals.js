/**
 * VisualEngine - Canvas-based ambient visual effects
 */
class VisualEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.scene = 'campfire';
        this.animId = null;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.w = this.canvas.width = window.innerWidth;
        this.h = this.canvas.height = window.innerHeight;
    }

    setScene(scene) {
        this.scene = scene;
        this.particles = [];
        this.initScene();
    }

    initScene() {
        switch(this.scene) {
            case 'campfire': this.initCampfire(); break;
            case 'ocean': this.initOcean(); break;
            case 'forest': this.initForest(); break;
            case 'rain': this.initRain(); break;
        }
    }

    start() {
        this.initScene();
        this.loop();
    }

    stop() {
        if (this.animId) cancelAnimationFrame(this.animId);
        this.animId = null;
    }

    loop() {
        this.animId = requestAnimationFrame(() => this.loop());
        this.update();
        this.draw();
    }

    update() {
        switch(this.scene) {
            case 'campfire': this.updateCampfire(); break;
            case 'ocean': this.updateOcean(); break;
            case 'forest': this.updateForest(); break;
            case 'rain': this.updateRain(); break;
        }
    }

    draw() {
        switch(this.scene) {
            case 'campfire': this.drawCampfire(); break;
            case 'ocean': this.drawOcean(); break;
            case 'forest': this.drawForest(); break;
            case 'rain': this.drawRain(); break;
        }
    }

    // ===== CAMPFIRE =====
    initCampfire() {
        this.particles = [];
        this.embers = [];
    }

    updateCampfire() {
        const cx = this.w / 2;
        const cy = this.h * 0.72;
        // Emit fire particles
        for (let i = 0; i < 3; i++) {
            this.particles.push({
                x: cx + (Math.random() - 0.5) * 60,
                y: cy,
                vx: (Math.random() - 0.5) * 1.5,
                vy: -1.5 - Math.random() * 2.5,
                life: 1,
                decay: 0.008 + Math.random() * 0.012,
                size: 15 + Math.random() * 25,
                type: 'flame'
            });
        }
        // Emit embers
        if (Math.random() < 0.15) {
            this.embers.push({
                x: cx + (Math.random() - 0.5) * 40,
                y: cy - 10,
                vx: (Math.random() - 0.5) * 2,
                vy: -2 - Math.random() * 3,
                life: 1,
                decay: 0.005 + Math.random() * 0.008,
                size: 2 + Math.random() * 3
            });
        }
        // Update
        this.particles.forEach(p => {
            p.x += p.vx + (Math.random() - 0.5) * 0.5;
            p.y += p.vy;
            p.life -= p.decay;
            p.size *= 0.99;
        });
        this.embers.forEach(p => {
            p.x += p.vx + Math.sin(Date.now() * 0.003 + p.x) * 0.3;
            p.y += p.vy;
            p.vy *= 0.99;
            p.life -= p.decay;
        });
        this.particles = this.particles.filter(p => p.life > 0);
        this.embers = this.embers.filter(p => p.life > 0);
    }

    drawCampfire() {
        const c = this.ctx;
        // Night sky gradient
        const bg = c.createLinearGradient(0, 0, 0, this.h);
        bg.addColorStop(0, '#050510');
        bg.addColorStop(0.5, '#0a0a1a');
        bg.addColorStop(1, '#1a0f0a');
        c.fillStyle = bg;
        c.fillRect(0, 0, this.w, this.h);

        // Stars
        this.drawStars(c);

        // Ground
        c.fillStyle = '#0d0a07';
        c.fillRect(0, this.h * 0.78, this.w, this.h * 0.22);

        // Fire glow
        const cx = this.w / 2;
        const cy = this.h * 0.72;
        const glowSize = 200 + Math.sin(Date.now() * 0.003) * 20;
        const glow = c.createRadialGradient(cx, cy, 0, cx, cy, glowSize);
        glow.addColorStop(0, 'rgba(255,120,30,0.15)');
        glow.addColorStop(0.5, 'rgba(255,80,20,0.05)');
        glow.addColorStop(1, 'rgba(255,60,10,0)');
        c.fillStyle = glow;
        c.fillRect(0, 0, this.w, this.h);

        // Logs
        this.drawLogs(c, cx, cy);

        // Flame particles
        this.particles.forEach(p => {
            const alpha = p.life * 0.7;
            const gradient = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            if (p.life > 0.6) {
                gradient.addColorStop(0, `rgba(255,255,200,${alpha})`);
                gradient.addColorStop(0.3, `rgba(255,180,50,${alpha * 0.8})`);
                gradient.addColorStop(1, `rgba(255,80,20,0)`);
            } else {
                gradient.addColorStop(0, `rgba(255,120,30,${alpha * 0.6})`);
                gradient.addColorStop(1, `rgba(200,50,10,0)`);
            }
            c.fillStyle = gradient;
            c.beginPath();
            c.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            c.fill();
        });

        // Embers
        this.embers.forEach(p => {
            c.fillStyle = `rgba(255,${150 + Math.random()*105},50,${p.life})`;
            c.beginPath();
            c.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            c.fill();
        });
    }

    drawLogs(c, cx, cy) {
        c.save();
        c.fillStyle = '#2a1810';
        c.strokeStyle = '#1a0e08';
        c.lineWidth = 2;
        // Left log
        c.save();
        c.translate(cx - 30, cy + 15);
        c.rotate(-0.3);
        c.fillRect(-40, -6, 80, 12);
        c.strokeRect(-40, -6, 80, 12);
        c.restore();
        // Right log
        c.save();
        c.translate(cx + 30, cy + 15);
        c.rotate(0.3);
        c.fillRect(-40, -6, 80, 12);
        c.strokeRect(-40, -6, 80, 12);
        c.restore();
        c.restore();
    }

    drawStars(c) {
        if (!this._stars) {
            this._stars = [];
            for (let i = 0; i < 80; i++) {
                this._stars.push({
                    x: Math.random() * this.w,
                    y: Math.random() * this.h * 0.6,
                    size: Math.random() * 1.5 + 0.5,
                    speed: Math.random() * 0.002 + 0.001
                });
            }
        }
        this._stars.forEach(s => {
            const alpha = 0.3 + 0.7 * Math.abs(Math.sin(Date.now() * s.speed));
            c.fillStyle = `rgba(255,255,255,${alpha})`;
            c.beginPath();
            c.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            c.fill();
        });
    }

    // ===== OCEAN =====
    initOcean() {
        this.waveOffset = 0;
        this.foamParticles = [];
    }

    updateOcean() {
        this.waveOffset += 0.005;
        // Foam
        if (Math.random() < 0.3) {
            this.foamParticles.push({
                x: Math.random() * this.w,
                y: this.h * 0.55 + Math.random() * 20,
                life: 1,
                decay: 0.005 + Math.random() * 0.01,
                size: 2 + Math.random() * 4
            });
        }
        this.foamParticles.forEach(p => {
            p.x += Math.sin(Date.now() * 0.001 + p.x * 0.01) * 0.3;
            p.life -= p.decay;
        });
        this.foamParticles = this.foamParticles.filter(p => p.life > 0);
    }

    drawOcean() {
        const c = this.ctx;
        // Sky
        const sky = c.createLinearGradient(0, 0, 0, this.h * 0.5);
        sky.addColorStop(0, '#050520');
        sky.addColorStop(1, '#0a1525');
        c.fillStyle = sky;
        c.fillRect(0, 0, this.w, this.h * 0.5);

        this.drawStars(c);

        // Moon
        const moonX = this.w * 0.75;
        const moonY = this.h * 0.15;
        const moonGlow = c.createRadialGradient(moonX, moonY, 0, moonX, moonY, 100);
        moonGlow.addColorStop(0, 'rgba(200,220,255,0.3)');
        moonGlow.addColorStop(1, 'rgba(200,220,255,0)');
        c.fillStyle = moonGlow;
        c.fillRect(moonX - 100, moonY - 100, 200, 200);
        c.fillStyle = '#dde8f0';
        c.beginPath();
        c.arc(moonX, moonY, 25, 0, Math.PI * 2);
        c.fill();

        // Ocean
        const waterTop = this.h * 0.5;
        const water = c.createLinearGradient(0, waterTop, 0, this.h);
        water.addColorStop(0, '#0a2540');
        water.addColorStop(0.5, '#061830');
        water.addColorStop(1, '#030d1a');
        c.fillStyle = water;
        c.fillRect(0, waterTop, this.w, this.h * 0.5);

        // Waves
        for (let layer = 0; layer < 4; layer++) {
            const yBase = waterTop + layer * 30 + 20;
            const alpha = 0.15 - layer * 0.03;
            c.strokeStyle = `rgba(100,180,255,${alpha})`;
            c.lineWidth = 2;
            c.beginPath();
            for (let x = 0; x < this.w; x += 3) {
                const y = yBase + Math.sin(x * 0.008 + this.waveOffset * (3 - layer) + layer) * (12 - layer * 2)
                    + Math.sin(x * 0.015 + this.waveOffset * 2 + layer * 2) * 5;
                x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
            }
            c.stroke();
        }

        // Moon reflection
        c.globalAlpha = 0.1;
        for (let i = 0; i < 8; i++) {
            const ry = waterTop + 30 + i * 20;
            const rw = 3 + Math.sin(Date.now() * 0.002 + i) * 2;
            c.fillStyle = '#aaccff';
            c.fillRect(moonX - rw, ry, rw * 2, 8);
        }
        c.globalAlpha = 1;

        // Beach/sand
        c.fillStyle = '#1a1510';
        c.fillRect(0, this.h * 0.82, this.w, this.h * 0.18);
        const sandGrad = c.createLinearGradient(0, this.h * 0.80, 0, this.h * 0.85);
        sandGrad.addColorStop(0, '#0a1525');
        sandGrad.addColorStop(1, '#1a1510');
        c.fillStyle = sandGrad;
        c.fillRect(0, this.h * 0.80, this.w, this.h * 0.05);

        // Foam
        this.foamParticles.forEach(p => {
            c.fillStyle = `rgba(200,230,255,${p.life * 0.3})`;
            c.beginPath();
            c.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            c.fill();
        });
    }

    // ===== FOREST =====
    initForest() {
        this.fireflies = [];
        for (let i = 0; i < 25; i++) {
            this.fireflies.push({
                x: Math.random() * this.w,
                y: this.h * 0.3 + Math.random() * this.h * 0.5,
                phase: Math.random() * Math.PI * 2,
                speed: 0.3 + Math.random() * 0.5,
                size: 2 + Math.random() * 3
            });
        }
        this.leaves = [];
    }

    updateForest() {
        this.fireflies.forEach(f => {
            f.x += Math.sin(Date.now() * 0.001 * f.speed + f.phase) * 0.4;
            f.y += Math.cos(Date.now() * 0.0008 * f.speed + f.phase) * 0.3;
        });
        // Falling leaves
        if (Math.random() < 0.03) {
            this.leaves.push({
                x: Math.random() * this.w,
                y: -10,
                vx: (Math.random() - 0.5) * 0.5,
                vy: 0.3 + Math.random() * 0.5,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.02,
                size: 4 + Math.random() * 6,
                life: 1
            });
        }
        this.leaves.forEach(l => {
            l.x += l.vx + Math.sin(Date.now() * 0.002 + l.x) * 0.3;
            l.y += l.vy;
            l.rot += l.rotSpeed;
            if (l.y > this.h * 0.85) l.life -= 0.02;
        });
        this.leaves = this.leaves.filter(l => l.life > 0);
    }

    drawForest() {
        const c = this.ctx;
        // Sky
        const sky = c.createLinearGradient(0, 0, 0, this.h);
        sky.addColorStop(0, '#050510');
        sky.addColorStop(0.4, '#0a1008');
        sky.addColorStop(1, '#060d05');
        c.fillStyle = sky;
        c.fillRect(0, 0, this.w, this.h);

        this.drawStars(c);

        // Trees (silhouettes)
        this.drawTreeSilhouettes(c);

        // Ground
        const ground = c.createLinearGradient(0, this.h * 0.8, 0, this.h);
        ground.addColorStop(0, '#0a1508');
        ground.addColorStop(1, '#050a04');
        c.fillStyle = ground;
        c.fillRect(0, this.h * 0.8, this.w, this.h * 0.2);

        // Fireflies
        this.fireflies.forEach(f => {
            const glow = 0.3 + 0.7 * Math.abs(Math.sin(Date.now() * 0.002 + f.phase));
            const grad = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.size * 4);
            grad.addColorStop(0, `rgba(180,255,100,${glow * 0.6})`);
            grad.addColorStop(0.5, `rgba(150,255,80,${glow * 0.15})`);
            grad.addColorStop(1, 'rgba(100,200,50,0)');
            c.fillStyle = grad;
            c.fillRect(f.x - f.size*4, f.y - f.size*4, f.size*8, f.size*8);
            c.fillStyle = `rgba(200,255,150,${glow})`;
            c.beginPath();
            c.arc(f.x, f.y, f.size * 0.5, 0, Math.PI * 2);
            c.fill();
        });

        // Leaves
        this.leaves.forEach(l => {
            c.save();
            c.translate(l.x, l.y);
            c.rotate(l.rot);
            c.fillStyle = `rgba(60,120,40,${l.life * 0.6})`;
            c.beginPath();
            c.ellipse(0, 0, l.size, l.size * 0.5, 0, 0, Math.PI * 2);
            c.fill();
            c.restore();
        });
    }

    drawTreeSilhouettes(c) {
        if (!this._trees) {
            this._trees = [];
            for (let i = 0; i < 12; i++) {
                this._trees.push({
                    x: (i / 12) * this.w + Math.random() * 60 - 30,
                    h: this.h * (0.35 + Math.random() * 0.3),
                    w: 30 + Math.random() * 40
                });
            }
        }
        this._trees.forEach(t => {
            c.fillStyle = '#0a1a08';
            // Trunk
            c.fillRect(t.x - 5, this.h * 0.8 - t.h * 0.3, 10, t.h * 0.3 + 5);
            // Canopy (triangle layers)
            for (let i = 0; i < 3; i++) {
                const y = this.h * 0.8 - t.h * 0.3 - i * t.h * 0.22;
                const w = t.w * (1 - i * 0.2);
                c.beginPath();
                c.moveTo(t.x, y - t.h * 0.25);
                c.lineTo(t.x - w, y + 10);
                c.lineTo(t.x + w, y + 10);
                c.closePath();
                c.fillStyle = `rgba(10,${26 + i*5},8,${0.9 - i*0.1})`;
                c.fill();
            }
        });
    }

    // ===== RAIN =====
    initRain() {
        this.raindrops = [];
        this.splashes = [];
        this.lightningAlpha = 0;
    }

    updateRain() {
        // Rain
        for (let i = 0; i < 8; i++) {
            this.raindrops.push({
                x: Math.random() * (this.w + 100) - 50,
                y: -10,
                vy: 12 + Math.random() * 8,
                length: 15 + Math.random() * 20,
                alpha: 0.1 + Math.random() * 0.2
            });
        }
        this.raindrops.forEach(r => {
            r.x -= 1;
            r.y += r.vy;
            if (r.y > this.h * 0.85) {
                if (Math.random() < 0.3) {
                    this.splashes.push({
                        x: r.x, y: r.y,
                        life: 1, size: 2 + Math.random() * 3
                    });
                }
            }
        });
        this.raindrops = this.raindrops.filter(r => r.y < this.h);
        this.splashes.forEach(s => s.life -= 0.05);
        this.splashes = this.splashes.filter(s => s.life > 0);
        // Lightning fade
        if (this.lightningAlpha > 0) this.lightningAlpha *= 0.9;
    }

    triggerLightning() {
        this.lightningAlpha = 0.3;
    }

    drawRain() {
        const c = this.ctx;
        // Sky
        const sky = c.createLinearGradient(0, 0, 0, this.h);
        sky.addColorStop(0, '#0a0a15');
        sky.addColorStop(0.5, '#101020');
        sky.addColorStop(1, '#0a0a12');
        c.fillStyle = sky;
        c.fillRect(0, 0, this.w, this.h);

        // Clouds
        this.drawClouds(c);

        // Lightning flash
        if (this.lightningAlpha > 0.01) {
            c.fillStyle = `rgba(200,200,255,${this.lightningAlpha})`;
            c.fillRect(0, 0, this.w, this.h);
        }

        // City/buildings silhouette
        this.drawBuildings(c);

        // Ground
        c.fillStyle = '#08080f';
        c.fillRect(0, this.h * 0.85, this.w, this.h * 0.15);

        // Rain
        c.strokeStyle = 'rgba(150,170,200,0.15)';
        c.lineWidth = 1;
        this.raindrops.forEach(r => {
            c.globalAlpha = r.alpha;
            c.beginPath();
            c.moveTo(r.x, r.y);
            c.lineTo(r.x - 1, r.y + r.length);
            c.stroke();
        });
        c.globalAlpha = 1;

        // Splashes
        this.splashes.forEach(s => {
            c.strokeStyle = `rgba(150,170,200,${s.life * 0.3})`;
            c.beginPath();
            c.arc(s.x, s.y, s.size * (1 - s.life + 1), 0, Math.PI, true);
            c.stroke();
        });

        // Puddle reflections
        c.fillStyle = 'rgba(100,120,160,0.03)';
        for (let i = 0; i < 5; i++) {
            const px = (i + 0.5) * this.w / 5;
            const py = this.h * 0.88;
            c.beginPath();
            c.ellipse(px, py, 40, 5, 0, 0, Math.PI * 2);
            c.fill();
        }
    }

    drawClouds(c) {
        if (!this._clouds) {
            this._clouds = [];
            for (let i = 0; i < 6; i++) {
                this._clouds.push({
                    x: Math.random() * this.w,
                    y: 20 + Math.random() * 80,
                    w: 150 + Math.random() * 200,
                    h: 40 + Math.random() * 30
                });
            }
        }
        this._clouds.forEach(cl => {
            const grad = c.createRadialGradient(cl.x, cl.y, 0, cl.x, cl.y, cl.w * 0.5);
            grad.addColorStop(0, 'rgba(30,30,50,0.6)');
            grad.addColorStop(1, 'rgba(20,20,35,0)');
            c.fillStyle = grad;
            c.beginPath();
            c.ellipse(cl.x, cl.y, cl.w * 0.5, cl.h, 0, 0, Math.PI * 2);
            c.fill();
        });
    }

    drawBuildings(c) {
        if (!this._buildings) {
            this._buildings = [];
            let x = 0;
            while (x < this.w) {
                const w = 20 + Math.random() * 50;
                const h = 60 + Math.random() * 180;
                this._buildings.push({ x, w, h, windows: [] });
                // Windows
                for (let wy = 10; wy < h - 10; wy += 15) {
                    for (let wx = 5; wx < w - 5; wx += 10) {
                        if (Math.random() < 0.3) {
                            this._buildings[this._buildings.length-1].windows.push({
                                x: wx, y: wy,
                                on: Math.random() < 0.4
                            });
                        }
                    }
                }
                x += w + Math.random() * 10;
            }
        }
        const baseY = this.h * 0.85;
        this._buildings.forEach(b => {
            c.fillStyle = '#0c0c18';
            c.fillRect(b.x, baseY - b.h, b.w, b.h);
            // Windows
            b.windows.forEach(win => {
                if (win.on) {
                    c.fillStyle = 'rgba(255,200,100,0.15)';
                    c.fillRect(b.x + win.x, baseY - b.h + win.y, 5, 8);
                }
            });
        });
    }
}
