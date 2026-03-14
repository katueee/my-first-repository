/**
 * VisualEngine — Hybrid Canvas2D + WebGL
 *
 * Architecture:
 *   Canvas2D generates crisp silhouette textures (FG / MG / BG) once per
 *   scene change. WebGL composites them with atmospheric shaders, dynamic
 *   lighting, particles, and post-processing in a single pass.
 *
 * Layer compositing order (back → front):
 *   Sky / atmosphere  →  BG silhouette  →  mid-effects (fire body, water)
 *   →  MG silhouette  →  main effects (sparks, rain streaks)
 *   →  FG silhouette  →  overlay (bloom glow, fog wisps)
 *   →  post (vignette, grading, dither)
 *
 * Performance targets:
 *   - 60 fps on iPhone 12+
 *   - DPR capped at 1.5
 *   - mediump where safe; highp only for time/UV
 *   - Max 5 FBM octaves
 *   - Single draw call per frame
 */

/* ================================================================
   0. Seeded random for reproducible silhouettes
   ================================================================ */
function srand(seed) {
    return function () {
        seed = (seed * 16807 + 0) % 2147483647;
        return (seed - 1) / 2147483646;
    };
}

/* ================================================================
   1. VisualEngine class
   ================================================================ */
class VisualEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.gl = this.canvas.getContext('webgl', {
            alpha: false, antialias: false, premultipliedAlpha: false,
        }) || this.canvas.getContext('experimental-webgl');
        this.scene = 'campfire';
        this.animId = null;
        this.startTime = Date.now();
        this.programs = {};
        this.current = null;      // { prog, locs }
        this.textures = {};       // per-scene { fg, mg, bg } GL textures
        this.offscreen = document.createElement('canvas');

        if (!this.gl) { console.warn('WebGL unavailable'); return; }

        this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL, true);
        this.resize();
        window.addEventListener('resize', () => { this.resize(); this.buildTextures(); });
        this.initGL();
    }

    /* ---- WebGL setup ---- */
    resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        this.canvas.width  = window.innerWidth  * dpr;
        this.canvas.height = window.innerHeight * dpr;
        this.canvas.style.width  = window.innerWidth  + 'px';
        this.canvas.style.height = window.innerHeight + 'px';
        if (this.gl) this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    initGL() {
        const gl = this.gl;
        const quad = new Float32Array([-1,-1, 1,-1, -1,1, 1,1]);
        this.quadBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
        gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

        for (const name of ['campfire','ocean','forest','rain']) {
            const src = { campfire: FRAG_CAMPFIRE, ocean: FRAG_OCEAN,
                          forest: FRAG_FOREST, rain: FRAG_RAIN }[name];
            const prog = this.linkProg(VERT_SRC, src);
            if (!prog) continue;
            this.programs[name] = {
                prog,
                locs: {
                    a_pos:  gl.getAttribLocation(prog, 'a_pos'),
                    u_time: gl.getUniformLocation(prog, 'u_time'),
                    u_res:  gl.getUniformLocation(prog, 'u_res'),
                    u_fg:   gl.getUniformLocation(prog, 'u_fg'),
                    u_mg:   gl.getUniformLocation(prog, 'u_mg'),
                    u_bg:   gl.getUniformLocation(prog, 'u_bg'),
                },
            };
        }
    }

    linkProg(vSrc, fSrc) {
        const gl = this.gl;
        const vs = this.compileSh(gl.VERTEX_SHADER, vSrc);
        const fs = this.compileSh(gl.FRAGMENT_SHADER, fSrc);
        if (!vs || !fs) return null;
        const p = gl.createProgram();
        gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS))
            { console.error(gl.getProgramInfoLog(p)); return null; }
        return p;
    }
    compileSh(type, src) {
        const gl = this.gl, s = gl.createShader(type);
        gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
            { console.error(gl.getShaderInfoLog(s)); gl.deleteShader(s); return null; }
        return s;
    }

    /* ---- Texture from offscreen Canvas2D ---- */
    uploadTex(canvas) {
        const gl = this.gl, t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        return t;
    }

    drawLayer(w, h, fn) {
        const c = this.offscreen; c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff';
        fn(ctx, w, h);
        return this.uploadTex(c);
    }

    buildTextures() {
        // Use half-res for silhouettes (good enough, saves memory)
        const w = Math.min(512, Math.ceil(this.canvas.width  / 2));
        const h = Math.min(1024, Math.ceil(this.canvas.height / 2));
        const old = this.textures[this.scene];
        if (old) { for (const t of Object.values(old)) this.gl.deleteTexture(t); }
        const draw = {
            campfire: () => this.genCampfire(w, h),
            ocean:    () => this.genOcean(w, h),
            forest:   () => this.genForest(w, h),
            rain:     () => this.genRain(w, h),
        };
        this.textures[this.scene] = draw[this.scene]();
    }

    /* ---- Scene lifecycle ---- */
    setScene(s) {
        this.scene = s;
        this.current = this.programs[s] || null;
        this.buildTextures();
    }
    start() { this.setScene(this.scene); this.startTime = Date.now(); this.loop(); }
    stop()  { if (this.animId) cancelAnimationFrame(this.animId); this.animId = null; }
    triggerLightning() {} // kept for API compat

    loop() { this.animId = requestAnimationFrame(() => this.loop()); this.render(); }

    render() {
        const gl = this.gl, c = this.current;
        if (!gl || !c) return;
        const tex = this.textures[this.scene];
        if (!tex) return;
        gl.useProgram(c.prog);

        // Textures
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.bg); gl.uniform1i(c.locs.u_bg, 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.mg); gl.uniform1i(c.locs.u_mg, 1);
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex.fg); gl.uniform1i(c.locs.u_fg, 2);

        // Uniforms
        gl.uniform1f(c.locs.u_time, (Date.now() - this.startTime) / 1000.0);
        gl.uniform2f(c.locs.u_res, this.canvas.width, this.canvas.height);

        // Quad
        gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
        gl.enableVertexAttribArray(c.locs.a_pos);
        gl.vertexAttribPointer(c.locs.a_pos, 2, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    /* ================================================================
       2. Silhouette generation — Canvas2D
       ================================================================ */

    /* ---- Campfire ---- */
    genCampfire(w, h) {
        const R = srand(42);
        const bg = this.drawLayer(w, h, (c, w, h) => {
            // Mountain range
            c.beginPath(); c.moveTo(0, h);
            for (let x = 0; x <= w; x += 2) {
                const n = x / w;
                const y = h * (0.32
                    - 0.07 * Math.sin(n * Math.PI * 1.3 + 0.2)
                    - 0.04 * Math.sin(n * Math.PI * 3.1 + 1.0)
                    - 0.025 * Math.sin(n * Math.PI * 6.5 + 2.3)
                    - 0.01 * Math.sin(n * Math.PI * 13.0 + 0.7));
                c.lineTo(x, y);
            }
            c.lineTo(w, h); c.closePath(); c.fill();
            // Treeline on top of mountains
            c.beginPath(); c.moveTo(0, h);
            for (let x = 0; x <= w; x += 3) {
                const n = x / w;
                let ty = h * (0.39 - 0.02 * Math.sin(n * 20) - 0.015 * Math.sin(n * 47));
                if (Math.sin(n * 31 + 1.0) > 0.3) ty -= h * 0.02;
                c.lineTo(x, ty);
            }
            c.lineTo(w, h); c.closePath(); c.fill();
        });

        const mg = this.drawLayer(w, h, (c, w, h) => {
            // Ground plane (slight undulation)
            c.beginPath(); c.moveTo(0, h);
            for (let x = 0; x <= w; x += 2) {
                const y = h * (0.76 + 0.008 * Math.sin(x * 0.02) + 0.005 * Math.sin(x * 0.07));
                c.lineTo(x, y);
            }
            c.lineTo(w, h); c.closePath(); c.fill();
            // Boulders
            const boulders = [[0.18, 0.74, 0.04, 0.025],[0.78, 0.73, 0.055, 0.03],
                              [0.92, 0.75, 0.035, 0.02],[0.06, 0.76, 0.03, 0.018]];
            for (const [bx, by, rw, rh] of boulders) {
                c.beginPath();
                c.ellipse(bx * w, by * h, rw * w, rh * h, -0.1, 0, Math.PI * 2);
                c.fill();
            }
        });

        const fg = this.drawLayer(w, h, (c, w, h) => {
            const cx = w * 0.5, baseY = h * 0.77;
            // Stone fire ring (8 stones in semicircle)
            for (let i = 0; i < 9; i++) {
                const a = Math.PI * 0.15 + (i / 8) * Math.PI * 0.7;
                const sx = cx + Math.cos(a) * w * 0.1;
                const sy = baseY - Math.sin(a) * h * 0.02 + h * 0.02;
                c.beginPath();
                c.ellipse(sx, sy, w * 0.018, h * 0.012, R() * 0.5, 0, Math.PI * 2);
                c.fill();
            }
            // Logs (3 crossing)
            c.lineWidth = h * 0.013; c.lineCap = 'round';
            c.beginPath(); c.moveTo(cx - w*0.09, baseY + h*0.01);
            c.lineTo(cx + w*0.06, baseY - h*0.01); c.stroke();
            c.beginPath(); c.moveTo(cx + w*0.08, baseY + h*0.012);
            c.lineTo(cx - w*0.05, baseY - h*0.008); c.stroke();
            c.beginPath(); c.moveTo(cx - w*0.02, baseY + h*0.015);
            c.lineTo(cx + w*0.01, baseY - h*0.005); c.stroke();
            // Close rock left edge
            c.beginPath();
            c.ellipse(w * 0.03, h * 0.82, w * 0.06, h * 0.06, 0.2, 0, Math.PI * 2);
            c.fill();
            // Tree trunk right edge
            c.fillRect(w * 0.92, h * 0.3, w * 0.04, h * 0.55);
            // Branch
            c.lineWidth = h * 0.006;
            c.beginPath(); c.moveTo(w * 0.92, h * 0.45);
            c.quadraticCurveTo(w * 0.85, h * 0.42, w * 0.82, h * 0.38); c.stroke();
        });
        return { fg, mg, bg };
    }

    /* ---- Ocean ---- */
    genOcean(w, h) {
        const bg = this.drawLayer(w, h, (c, w, h) => {
            // Distant headland (right side)
            c.beginPath(); c.moveTo(w * 0.65, h * 0.48);
            c.quadraticCurveTo(w * 0.78, h * 0.35, w * 0.88, h * 0.38);
            c.quadraticCurveTo(w * 0.95, h * 0.4, w, h * 0.42);
            c.lineTo(w, h); c.lineTo(w * 0.65, h); c.closePath(); c.fill();
            // Subtle cloud wisps
            c.globalAlpha = 0.35;
            for (const [cx, cy, rx, ry] of [[0.2,0.85,0.1,0.015],[0.5,0.9,0.12,0.012],[0.75,0.82,0.08,0.018]]) {
                c.beginPath(); c.ellipse(cx*w, cy*h, rx*w, ry*h, 0, 0, Math.PI*2); c.fill();
            }
            c.globalAlpha = 1;
        });

        const mg = this.drawLayer(w, h, (c, w, h) => {
            // Small mid-distance rocks poking from water
            const rocks = [[0.15,0.5,0.02,0.015],[0.22,0.49,0.015,0.01],[0.8,0.51,0.012,0.008]];
            for (const [rx, ry, rw, rh] of rocks) {
                c.beginPath(); c.ellipse(rx*w, ry*h, rw*w, rh*h, 0, 0, Math.PI*2); c.fill();
            }
            // Beach sand strip at bottom
            c.beginPath(); c.moveTo(0, h);
            for (let x = 0; x <= w; x += 3) {
                c.lineTo(x, h * (0.9 + 0.006 * Math.sin(x * 0.03)));
            }
            c.lineTo(w, h); c.closePath(); c.fill();
        });

        const fg = this.drawLayer(w, h, (c, w, h) => {
            // Large rock cluster left side
            c.beginPath();
            c.moveTo(0, h * 0.65);
            c.quadraticCurveTo(w * 0.04, h * 0.55, w * 0.08, h * 0.58);
            c.quadraticCurveTo(w * 0.12, h * 0.52, w * 0.15, h * 0.56);
            c.quadraticCurveTo(w * 0.17, h * 0.62, w * 0.14, h * 0.7);
            c.quadraticCurveTo(w * 0.1, h * 0.78, w * 0.05, h * 0.82);
            c.lineTo(0, h * 0.82); c.closePath(); c.fill();
            // Driftwood on beach
            c.lineWidth = h * 0.005; c.lineCap = 'round';
            c.beginPath(); c.moveTo(w * 0.6, h * 0.92);
            c.quadraticCurveTo(w * 0.65, h * 0.915, w * 0.72, h * 0.925); c.stroke();
            // Small rock right foreground
            c.beginPath();
            c.ellipse(w * 0.88, h * 0.88, w * 0.03, h * 0.018, 0.15, 0, Math.PI * 2);
            c.fill();
        });
        return { fg, mg, bg };
    }

    /* ---- Forest ---- */
    genForest(w, h) {
        function pine(c, x, baseY, ht, wd) {
            // trunk
            c.fillRect(x - wd * 0.07, baseY - ht * 0.25, wd * 0.14, ht * 0.25 + 2);
            // canopy: 4 layered triangles
            for (let i = 0; i < 4; i++) {
                const ly = baseY - ht * (0.18 + i * 0.2);
                const lw = wd * (1.0 - i * 0.15) * 0.5;
                const lh = ht * 0.26;
                c.beginPath(); c.moveTo(x, ly - lh);
                c.lineTo(x - lw, ly + 2); c.lineTo(x + lw, ly + 2); c.closePath(); c.fill();
            }
        }
        function deciduous(c, x, baseY, ht, wd) {
            c.fillRect(x - wd * 0.06, baseY - ht * 0.3, wd * 0.12, ht * 0.3 + 2);
            c.beginPath(); c.ellipse(x, baseY - ht * 0.45, wd * 0.45, ht * 0.35, 0, 0, Math.PI * 2); c.fill();
            c.beginPath(); c.ellipse(x - wd * 0.15, baseY - ht * 0.35, wd * 0.3, ht * 0.28, 0, 0, Math.PI * 2); c.fill();
        }

        const R = srand(77);
        const bg = this.drawLayer(w, h, (c, w, h) => {
            // Dense distant forest canopy (mass of rounded tops)
            c.beginPath(); c.moveTo(0, h);
            for (let x = 0; x <= w; x += 4) {
                const n = x / w;
                const y = h * (0.3 - 0.06 * Math.sin(n * 9 + 0.5)
                    - 0.04 * Math.sin(n * 17 + 1.2)
                    - 0.02 * Math.sin(n * 31 + 2.0));
                c.lineTo(x, y);
            }
            c.lineTo(w, h); c.closePath(); c.fill();
        });

        const mg = this.drawLayer(w, h, (c, w, h) => {
            // Mid-distance trees with visible trunks
            const gnd = h * 0.82;
            const trees = [];
            for (let i = 0; i < 10; i++) {
                trees.push({ x: R() * w, ht: h * (0.2 + R() * 0.2), wd: w * (0.04 + R() * 0.03) });
            }
            trees.sort((a, b) => a.x - b.x);
            for (const t of trees) {
                if (R() > 0.5) pine(c, t.x, gnd, t.ht, t.wd);
                else deciduous(c, t.x, gnd, t.ht, t.wd);
            }
            // Undergrowth bumps
            c.beginPath(); c.moveTo(0, h);
            for (let x = 0; x <= w; x += 3) {
                c.lineTo(x, gnd - 2 - Math.abs(Math.sin(x * 0.05)) * h * 0.01);
            }
            c.lineTo(w, h); c.closePath(); c.fill();
        });

        const fg = this.drawLayer(w, h, (c, w, h) => {
            // Large trunk left
            c.fillRect(0, h * 0.1, w * 0.07, h * 0.9);
            // Branch from left trunk
            c.lineWidth = h * 0.012; c.lineCap = 'round';
            c.beginPath(); c.moveTo(w * 0.07, h * 0.35);
            c.quadraticCurveTo(w * 0.18, h * 0.3, w * 0.25, h * 0.28); c.stroke();
            c.beginPath(); c.moveTo(w * 0.07, h * 0.55);
            c.quadraticCurveTo(w * 0.14, h * 0.5, w * 0.18, h * 0.52); c.stroke();
            // Large trunk right
            c.fillRect(w * 0.88, h * 0.05, w * 0.12, h * 0.95);
            c.lineWidth = h * 0.01;
            c.beginPath(); c.moveTo(w * 0.88, h * 0.3);
            c.quadraticCurveTo(w * 0.78, h * 0.25, w * 0.73, h * 0.22); c.stroke();
            // Fern / undergrowth at bottom
            for (let i = 0; i < 8; i++) {
                const fx = R() * w, fy = h * (0.85 + R() * 0.05);
                const fs = w * (0.02 + R() * 0.03);
                c.beginPath(); c.moveTo(fx - fs, fy);
                c.quadraticCurveTo(fx, fy - fs * 1.5, fx + fs, fy); c.fill();
            }
            // Ground
            c.fillRect(0, h * 0.88, w, h * 0.12);
        });
        return { fg, mg, bg };
    }

    /* ---- Rain / City ---- */
    genRain(w, h) {
        const R = srand(99);
        const bg = this.drawLayer(w, h, (c, w, h) => {
            // Distant small skyline
            let x = 0;
            while (x < w) {
                const bw = w * (0.015 + R() * 0.02);
                const bh = h * (0.03 + R() * 0.12);
                c.fillRect(x, h * 0.45 - bh, bw, bh);
                if (R() > 0.7) { // antenna
                    c.fillRect(x + bw * 0.4, h * 0.45 - bh - h * 0.02, bw * 0.08, h * 0.02);
                }
                x += bw + w * (0.002 + R() * 0.008);
            }
        });

        const mg = this.drawLayer(w, h, (c, w, h) => {
            // Mid-distance buildings (taller, wider)
            let x = 0;
            while (x < w) {
                const bw = w * (0.03 + R() * 0.04);
                const bh = h * (0.08 + R() * 0.25);
                const by = h * 0.5 - bh;
                c.fillRect(x, by, bw, bh);
                // Rooftop variation
                if (R() > 0.5) {
                    c.beginPath();
                    c.moveTo(x, by); c.lineTo(x + bw * 0.5, by - h * 0.015); c.lineTo(x + bw, by);
                    c.closePath(); c.fill();
                }
                x += bw + w * (0.005 + R() * 0.015);
            }
            // Ground / street
            c.fillRect(0, h * 0.5, w, h * 0.5);
        });

        const fg = this.drawLayer(w, h, (c, w, h) => {
            // Window frame / railing on left
            c.fillRect(0, 0, w * 0.04, h);           // left wall
            c.fillRect(0, 0, w * 0.25, h * 0.03);    // top sill
            c.fillRect(0, h * 0.55, w * 0.25, h * 0.02); // bottom sill
            c.fillRect(w * 0.23, 0, w * 0.02, h * 0.57); // vertical bar
            // Railing at bottom right
            c.fillRect(w * 0.7, h * 0.85, w * 0.3, h * 0.006);
            for (let i = 0; i < 5; i++) {
                c.fillRect(w * (0.72 + i * 0.06), h * 0.85, w * 0.005, h * 0.04);
            }
            // Awning / overhang top
            c.beginPath(); c.moveTo(w * 0.25, h * 0.03);
            c.lineTo(w * 0.35, h * 0.05); c.lineTo(w * 0.25, h * 0.05); c.closePath(); c.fill();
        });
        return { fg, mg, bg };
    }
}

/* ================================================================
   3. Shared GLSL
   ================================================================ */
const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() { v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const GLSL_LIB = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2  u_res;
uniform sampler2D u_bg, u_mg, u_fg;

float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float h11(float n){ return fract(sin(n)*43758.5453); }
vec2  h22(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }

float vnoise(vec2 p){
    vec2 i=floor(p), f=fract(p);
    f=f*f*f*(f*(f*6.0-15.0)+10.0);
    return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),
               mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p, int n){
    float v=0.0, a=0.5;
    mat2 r=mat2(.866,.5,-.5,.866);
    for(int i=0;i<5;i++){ if(i>=n) break; v+=a*vnoise(p); p=r*p*2.0+1.7; a*=.5; }
    return v;
}
// ACES tonemapping
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.0,1.0); }
// Dither to 8-bit
vec3 dither(vec3 c, vec2 uv){ return c + (h21(uv*u_res + fract(u_time))-0.5)/255.0; }
float vig(vec2 uv, float s){ vec2 q=uv-0.5; return 1.0-s*dot(q,q)*2.0; }
`;

/* ================================================================
   4-A. CAMPFIRE
   ================================================================ */
const FRAG_CAMPFIRE = GLSL_LIB + `

float fireFBM(vec2 p){
    float v=0.0, a=0.5;
    mat2 r=mat2(.8,.6,-.6,.8);
    for(int i=0;i<6;i++){ v+=a*abs(vnoise(p)*2.0-1.0); p=r*p*2.1+.3; a*=.47; }
    return v;
}

void main(){
    vec2 uv=v_uv;
    float asp=u_res.x/u_res.y;
    vec2 p=vec2((uv.x-.5)*asp, uv.y);
    float t=u_time;

    // --- Heat haze (only above fire) ---
    float hazeStr=smoothstep(.35,.65,uv.y)*smoothstep(.25,0.0,abs(uv.x-.5));
    float haze=fbm(vec2(p.x*10.0, p.y*5.0-t*2.5),4)*.006*hazeStr;
    vec2 suv=uv+vec2(haze,0.0);
    vec2 sp=vec2((suv.x-.5)*asp, suv.y);

    // Sample layers
    float bgM=texture2D(u_bg, suv).r;
    float mgM=texture2D(u_mg, suv).r;
    float fgM=texture2D(u_fg, suv).r;

    // --- Sky ---
    vec3 col=mix(vec3(.03,.015,.01), vec3(.008,.008,.03), smoothstep(.3,.95,uv.y));

    // Stars
    vec2 sc=floor(uv*280.0);
    float sh=h21(sc);
    if(sh>.994){
        vec2 sp2=(sc+h22(sc))/280.0;
        float sd=length((uv-sp2)*vec2(asp,1.0));
        float tw=.5+.5*sin(t*(1.5+sh*3.0)+sh*80.0);
        col+=mix(vec3(.7,.75,1.),vec3(1.,.9,.7),sh)*smoothstep(.0025,0.0,sd)*tw*step(.45,uv.y);
    }

    // --- BG silhouette (mountains, treeline) ---
    // Tint: dark blue-gray with faint warm sky glow behind
    vec3 bgCol=vec3(.018,.018,.03);
    // Sky gradient behind mountains for depth
    bgCol=mix(bgCol, vec3(.03,.02,.025), smoothstep(.3,.5,uv.y));
    col=mix(col, bgCol, bgM);

    // --- Fire body (between BG and MG) ---
    vec2 fc=sp-vec2(0.0, .27);
    float n1=fireFBM(vec2(fc.x*3.5, fc.y*3.0-t*2.0));
    float n2=fireFBM(vec2(fc.x*7.0, fc.y*5.0-t*3.5)+5.0);

    // Tapered flame shape
    float shape=smoothstep(.14+n1*.05, 0.0, abs(fc.x)-(0.5-fc.y*.4)*.15)
               *smoothstep(-.03, .08, fc.y)*smoothstep(.45+n1*.08, 0.0, fc.y);
    // Inner core
    float core=smoothstep(.06+n2*.03,0.0,abs(fc.x))
              *smoothstep(0.0,.06,fc.y)*smoothstep(.18+n2*.04,.01,fc.y);

    // Blackbody color ramp
    float temp=smoothstep(0.0,.45,fc.y);
    vec3 fCol=mix(vec3(1.,.95,.8), vec3(1.,.55,.1), smoothstep(0.,.2,temp));
    fCol=mix(fCol, vec3(.7,.12,.02), smoothstep(.2,.5,temp));

    col=mix(col, fCol, clamp(shape*.85,0.0,1.0));
    col+=vec3(1.,1.,.9)*clamp(core*.4,0.0,1.0);

    // --- Fire glow (bloom approximation) ---
    float gd=length(vec2(sp.x, uv.y-.34));
    col+=vec3(.5,.15,.03)*.015/(gd*gd+.015);
    col+=vec3(.3,.08,.01)*.03/(gd+.2);

    // --- MG silhouette (ground + boulders) ---
    // Warm fire-lit ground
    float fireLight=.12/(length(vec2(sp.x,uv.y-.27))+.15);
    vec3 mgCol=vec3(.02,.013,.008)+vec3(.35,.12,.03)*fireLight;
    // Add subtle ground texture
    float gtex=vnoise(uv*vec2(40.,20.))*.02;
    mgCol+=gtex;
    col=mix(col, mgCol, mgM);

    // --- Embers ---
    for(int i=0;i<18;i++){
        float fi=float(i);
        float seed=h11(fi*7.3+1.0);
        float life=fract(t*(.07+seed*.12)+seed*10.0);
        float ex=(seed-.5)*.18+sin(life*5.0+fi)*0.04*(1.0+life);
        float ey=.27+life*(.35+seed*.2);
        float ed=length(vec2(sp.x-ex, uv.y-ey));
        float bright=(1.0-life)*(1.0-life);
        // Some embers flash brighter
        bright*=1.0+step(.85,sin(t*8.0+fi*3.0))*.5;
        float ember=.0008/(ed*ed+.00008)*bright;
        vec3 eCol=mix(vec3(1.,.7,.2),vec3(1.,.3,.05),life);
        col+=eCol*ember*.004;
    }

    // --- FG silhouette (stones, logs, rock, trunk) ---
    // Dark with fire rim light
    float fgFire=.08/(length(vec2(sp.x, uv.y-.27))+.12);
    vec3 fgCol=vec3(.012,.008,.005)+vec3(.3,.1,.02)*fgFire*.4;
    // Bark texture on trunk area
    float bark=vnoise(uv*vec2(60.,40.))*.015;
    fgCol+=bark*step(.88,uv.x);
    col=mix(col, fgCol, fgM);

    // --- Smoke (overlay, after FG) ---
    float smokeY=uv.y-.48;
    if(smokeY>0.0){
        float sn=fbm(vec2(sp.x*3.0, smokeY*2.0-t*.35)+20.0, 5);
        float smoke=smoothstep(.06+sn*.03,0.0,abs(sp.x))
                   *smoothstep(0.,.04,smokeY)*smoothstep(.4,0.0,smokeY)*sn;
        col=mix(col, vec3(.06,.055,.05), smoke*.18);
    }

    // --- Post ---
    col*=vig(v_uv,.6);
    col=aces(col*1.15);
    col=dither(col,v_uv);
    gl_FragColor=vec4(max(col,0.0),1.0);
}
`;

/* ================================================================
   4-B. OCEAN
   ================================================================ */
const FRAG_OCEAN = GLSL_LIB + `

float oceanH(vec2 p, float t){
    float h=0.0;
    h+=sin(dot(p,vec2(.8,.3))*8.0+t*1.2)*.012;
    h+=sin(dot(p,vec2(-.5,.7))*13.0+t*1.6+1.0)*.007;
    h+=sin(dot(p,vec2(.3,1.))*22.0+t*2.2+2.0)*.004;
    h+=sin(dot(p,vec2(-.8,-.2))*38.0+t*2.8+3.0)*.002;
    h+=vnoise(p*8.0+t*.3)*.005;
    return h;
}
vec3 oceanN(vec2 p, float t){
    float e=.002, h=oceanH(p,t);
    return normalize(vec3(h-oceanH(p+vec2(e,0),t), e, h-oceanH(p+vec2(0,e),t)));
}

void main(){
    vec2 uv=v_uv;
    float asp=u_res.x/u_res.y;
    float t=u_time;

    float bgM=texture2D(u_bg, uv).r;
    float mgM=texture2D(u_mg, uv).r;
    float fgM=texture2D(u_fg, uv).r;

    float horizon=.52;

    // --- Sky ---
    vec3 col=mix(vec3(.015,.03,.08), vec3(.004,.008,.03), smoothstep(horizon,1.0,uv.y));
    // Atmospheric glow at horizon
    col+=vec3(.02,.03,.06)*exp(-abs(uv.y-horizon)*12.0);

    // Stars
    vec2 sc=floor(uv*320.0);
    float sh=h21(sc);
    if(sh>.995 && uv.y>horizon+.05){
        float tw=.4+.6*sin(t*1.3+sh*70.0);
        vec2 sp=(sc+h22(sc))/320.0;
        col+=vec3(.6,.7,.9)*smoothstep(.002,0.0,length((uv-sp)*vec2(asp,1.)))*tw;
    }

    // Moon
    vec2 moon=vec2(.72,.82);
    float md=length(vec2((uv.x-moon.x)*asp, uv.y-moon.y));
    col=mix(col, vec3(.85,.88,.92)-vnoise(uv*200.)*.08, smoothstep(.038,.034,md));
    col+=vec3(.12,.15,.25)*.012/(md+.012);
    col+=vec3(.06,.08,.15)*.05/(md+.05);

    // BG silhouette (headland + clouds)
    vec3 bgCol=vec3(.012,.015,.03);
    bgCol+=vec3(.02,.025,.04)*smoothstep(0.0,.5,uv.y-horizon); // aerial perspective
    col=mix(col, bgCol, bgM);

    // Clouds
    float cy=uv.y-.62;
    if(cy>0.0 && cy<.25){
        float cn=fbm(vec2(uv.x*2.5+t*.012, cy*6.0),5);
        float cloud=smoothstep(.42,.65,cn)*smoothstep(.2,.02,cy);
        vec3 cloudCol=vec3(.03,.04,.08)+vec3(.04,.05,.08)*smoothstep(.3,0.0,md);
        col=mix(col, cloudCol, cloud*.5);
    }

    // --- Ocean ---
    if(uv.y<horizon){
        float depth=(horizon-uv.y)/horizon;
        vec2 ouv=vec2(uv.x, depth);
        float wh=oceanH(ouv*5.0, t);
        vec3 N=oceanN(ouv*5.0, t);

        vec3 deep=vec3(.004,.012,.04);
        vec3 surf=vec3(.012,.04,.1);
        vec3 oCol=mix(surf, deep, pow(depth,.7));

        // Subsurface scattering
        oCol+=vec3(.008,.03,.06)*pow(max(0.0,1.0-depth),3.0)*.5;

        // Fresnel
        vec3 V=normalize(vec3(0,.3,1));
        float fresnel=pow(1.0-max(0.0,dot(N,V)),4.0);
        oCol=mix(oCol, vec3(.015,.03,.07), fresnel*.4);

        // Moon reflection path — many small specular points
        float mrx=(uv.x-moon.x)*asp;
        float moonPath=exp(-mrx*mrx*8.0)*(1.0-depth);
        float shimmer=abs(sin(uv.x*80.0+wh*250.0+t*2.0+vnoise(vec2(uv.x*30.0,depth*10.0+t))*6.28));
        shimmer=pow(shimmer, 3.0); // sharpen sparkles
        moonPath*=shimmer;
        oCol+=vec3(.45,.5,.6)*moonPath*.15;

        // Specular highlight
        vec3 L=normalize(vec3(moon.x-uv.x,.5,moon.y-uv.y));
        vec3 H2=normalize(L+V);
        oCol+=vec3(.7,.75,.9)*pow(max(0.0,dot(N,H2)),200.0)*(1.0-depth)*.3;

        // Wave crest foam
        float crest=smoothstep(.015,.022,wh);
        float foamN=vnoise(ouv*35.0+t*.4);
        oCol+=vec3(.2,.25,.3)*crest*foamN*(1.0-depth)*.35;

        // Shore foam
        float shore=smoothstep(.025,0.0,depth);
        float shoreWave=sin(uv.x*12.0+t*.7)*.5+.5;
        float sf=shore*smoothstep(.3,.7,shoreWave+vnoise(uv*18.0));
        oCol+=vec3(.3,.33,.38)*sf*.3;

        col=oCol;
    }

    // MG silhouette (mid-rocks, sand)
    vec3 mgCol=vec3(.02,.018,.013);
    // Wet sand reflection
    float wetRefl=smoothstep(.88,.92,uv.y)*.15;
    mgCol+=col*wetRefl;
    col=mix(col, mgCol, mgM);

    // FG silhouette (rocks, driftwood)
    // Wet rock: dark with faint specular
    float fgSpec=pow(max(0.0,dot(vec3(0,1,0), normalize(vec3(uv.x-.1,.5,.3)))), 8.0)*.08;
    vec3 fgCol=vec3(.01,.012,.018)+fgSpec;
    // Moon rim on rock edge
    float edge=abs(texture2D(u_fg, uv+vec2(.003,0)).r - texture2D(u_fg, uv-vec2(.003,0)).r);
    fgCol+=vec3(.05,.06,.1)*edge*2.0;
    col=mix(col, fgCol, fgM);

    // Fog at horizon
    col+=vec3(.02,.025,.04)*exp(-abs(uv.y-horizon)*20.)*.3;

    // --- Post ---
    col*=vig(v_uv,.45);
    col=aces(col*1.2);
    col=dither(col,v_uv);
    gl_FragColor=vec4(max(col,0.0),1.0);
}
`;

/* ================================================================
   4-C. FOREST
   ================================================================ */
const FRAG_FOREST = GLSL_LIB + `
void main(){
    vec2 uv=v_uv;
    float asp=u_res.x/u_res.y;
    float t=u_time;

    float bgM=texture2D(u_bg, uv).r;
    float mgM=texture2D(u_mg, uv).r;
    float fgM=texture2D(u_fg, uv).r;

    // --- Sky (visible through canopy gaps) ---
    vec3 col=mix(vec3(.008,.012,.008), vec3(.01,.015,.025), uv.y*uv.y);
    // Moon behind trees (diffuse glow)
    vec2 moon=vec2(.35,.88);
    float md=length(vec2((uv.x-moon.x)*asp, uv.y-moon.y));
    col+=vec3(.03,.04,.06)*.025/(md+.06);

    // Stars (sparse, seen through gaps)
    vec2 sc=floor(uv*300.0);
    float sh=h21(sc);
    if(sh>.997 && uv.y>.55){
        float tw=.3+.7*sin(t*1.2+sh*50.0);
        vec2 sp=(sc+h22(sc))/300.0;
        col+=vec3(.5,.55,.7)*smoothstep(.0018,0.0,length((uv-sp)*vec2(asp,1.)))*tw;
    }

    // --- BG silhouette (distant forest mass) with aerial perspective ---
    vec3 bgCol=vec3(.012,.018,.012);
    bgCol+=vec3(.008,.012,.015)*smoothstep(.3,.8,uv.y); // fade to sky
    col=mix(col, bgCol, bgM);

    // --- Light shafts (between BG and MG) ---
    for(int i=0;i<5;i++){
        float fi=float(i);
        float rx=moon.x+(fi-2.0)*.08+sin(t*.08+fi)*.015;
        float rw=.015+fi*.003;
        float ray=smoothstep(rw,0.0,abs(uv.x-rx));
        ray*=smoothstep(.15,.75,uv.y)*smoothstep(.9,.7,uv.y);
        ray*=(.3+.7*vnoise(vec2(uv.x*5.0+fi, uv.y*3.0-t*.08)));
        // Only in gaps (where BG=0)
        ray*=(1.0-bgM)*(1.0-mgM);
        col+=vec3(.015,.025,.015)*ray*.12;
    }

    // --- Ground fog (low) ---
    float gfog=fbm(vec2(uv.x*5.0+t*.02, uv.y*3.0),4);
    float gfogMask=smoothstep(.1,.25,uv.y)*smoothstep(.45,.2,uv.y);
    col+=vec3(.02,.03,.02)*gfog*gfogMask*.25;

    // --- MG silhouette (mid trees + undergrowth) ---
    // Gentle sway
    vec2 sway_uv=uv+vec2(sin(uv.y*4.0+t*.25)*.003, 0.0);
    float mgSway=texture2D(u_mg, sway_uv).r;
    vec3 mgCol=vec3(.008,.013,.007);
    // Faint moon backlight on edges
    float mgEdge=abs(texture2D(u_mg, sway_uv+vec2(.004,0)).r-texture2D(u_mg, sway_uv-vec2(.004,0)).r);
    mgCol+=vec3(.01,.015,.01)*mgEdge*1.5;
    col=mix(col, mgCol, mgSway);

    // --- Fireflies (depth-varied) ---
    for(int i=0;i<22;i++){
        float fi=float(i);
        float seed=h11(fi*7.3+2.0);
        float seed2=h11(fi*11.1+5.0);

        float fx=h11(fi*3.1+1.0)+sin(t*(.12+seed*.12)+fi*2.0)*.08;
        float fy=.15+seed2*.5+cos(t*(.08+seed*.1)+fi*3.0)*.04;

        // Sharp on, slow fade pulse
        float phase=t*(1.0+seed*2.0)+fi*4.0;
        float pulse=smoothstep(0.,.08,fract(phase))*smoothstep(.5,.08,fract(phase));
        pulse=pulse*pulse;

        // Depth: closer fireflies are bigger and brighter
        float depth=seed2;  // 0=close, 1=far
        float size=mix(.006,.002,depth);

        float dist=length(vec2((uv.x-fx)*asp, uv.y-fy));
        float core=size*size/(dist*dist+size*size*.3)*pulse;
        float halo=size*4.0/(dist+size*4.0)*pulse;

        // Only show where NOT blocked by FG silhouette
        float vis=(1.0-fgM)*(1.0-mgSway*.5);
        vec3 ffCol=mix(vec3(.5,.9,.2), vec3(.3,1.,.4), seed);
        col+=ffCol*core*.04*vis;
        col+=ffCol*halo*.008*vis;
    }

    // --- Aerial fog (high) ---
    float afog=fbm(vec2(uv.x*3.0+t*.015, uv.y*2.0+1.0),4);
    float afogMask=smoothstep(.35,.6,uv.y)*smoothstep(.8,.55,uv.y);
    col+=vec3(.015,.02,.02)*afog*afogMask*.15;

    // --- FG silhouette (trunks, branches, ferns, ground) ---
    // Apply sway
    vec2 fg_uv=uv+vec2(sin(uv.y*2.0+t*.3)*.002, 0.0);
    float fgSway=texture2D(u_fg, fg_uv).r;
    vec3 fgCol=vec3(.005,.008,.004);
    // Bark texture
    float bark=vnoise(uv*vec2(50.,70.))*.01;
    fgCol+=bark;
    // Moon rim on edges
    float fgEdge=abs(texture2D(u_fg, fg_uv+vec2(.003,0)).r-texture2D(u_fg, fg_uv-vec2(.003,0)).r);
    fgCol+=vec3(.015,.02,.015)*fgEdge*1.5;
    col=mix(col, fgCol, fgSway);

    // --- Falling leaves (overlay) ---
    for(int i=0;i<5;i++){
        float fi=float(i);
        float seed=h11(fi*9.3+20.0);
        float lx=fract(seed+t*.006*(0.5+seed)+sin(t*.15+fi)*.03);
        float ly=fract(seed*3.7-t*.015*(.3+seed*.5));
        float dist=length(vec2((uv.x-lx)*asp, uv.y-ly));
        float leaf=smoothstep(.006,.002,dist);
        col+=mix(vec3(.08,.05,.02),vec3(.04,.06,.02),seed)*leaf*.3;
    }

    // --- Post ---
    col*=vig(v_uv,.65);
    col=aces(col*1.05);
    col=dither(col,v_uv);
    gl_FragColor=vec4(max(col,0.0),1.0);
}
`;

/* ================================================================
   4-D. RAIN / CITY
   ================================================================ */
const FRAG_RAIN = GLSL_LIB + `

void main(){
    vec2 uv=v_uv;
    float asp=u_res.x/u_res.y;
    float t=u_time;

    float bgM=texture2D(u_bg, uv).r;
    float mgM=texture2D(u_mg, uv).r;
    float fgM=texture2D(u_fg, uv).r;

    // --- Lightning ---
    float lCyc=floor(t*.045);
    float lPh=fract(t*.045);
    float lOn=step(.92,h21(vec2(lCyc,1.0)));
    float flash=lOn*(exp(-lPh*12.0)+.25*exp(-lPh*4.0)*step(.3,h21(vec2(lCyc,2.0))));

    // --- Storm sky ---
    vec3 col=mix(vec3(.012,.012,.03), vec3(.025,.025,.055), uv.y*.6);
    col+=vec3(.15,.16,.25)*flash*.4;

    // Clouds (layered)
    float c1=fbm(vec2(uv.x*2.0+t*.012, uv.y*4.0+.5),5);
    float c2=fbm(vec2(uv.x*4.0-t*.015, uv.y*6.0+2.0),4);
    float cloudMask=smoothstep(.38,.65,c1)*smoothstep(.35,.9,uv.y);
    cloudMask+=smoothstep(.4,.65,c2)*smoothstep(.4,.85,uv.y)*.4;
    vec3 cloudCol=vec3(.025,.025,.05)+vec3(.1,.1,.18)*flash;
    col=mix(col, cloudCol, cloudMask*.55);

    // --- BG silhouette (distant skyline) ---
    // Faint glow behind distant buildings
    vec3 bgCol=vec3(.008,.008,.018)+vec3(.005)*flash;
    col=mix(col, bgCol, bgM);

    // --- MG silhouette (buildings + ground) ---
    // Window lights (procedural on MG mask area)
    float baseY=.5;
    vec3 mgCol=vec3(.01,.01,.02)+vec3(.004)*flash;

    // Add window lights where MG is active and above ground
    if(uv.y>baseY-0.01 && mgM>.5){
        // Don't draw windows on ground area
        float buildingZone=smoothstep(baseY, baseY+.02, uv.y);
        vec2 wuv=uv*vec2(60.0, 80.0);
        float wx=floor(wuv.x), wy=floor(wuv.y);
        float winOn=step(.62, h21(vec2(wx*7.0, wy*11.0)));
        float winX=smoothstep(.15,.25,fract(wuv.x))*smoothstep(.85,.75,fract(wuv.x));
        float winY=smoothstep(.1,.2,fract(wuv.y))*smoothstep(.9,.8,fract(wuv.y));
        float win=winX*winY*winOn*buildingZone;

        float colorSeed=h21(vec2(wx,wy+99.0));
        vec3 winCol=colorSeed<.4 ? vec3(.65,.45,.12) :
                    colorSeed<.7 ? vec3(.3,.45,.6)    : vec3(.6,.5,.4);
        mgCol+=winCol*win*.18;
    }

    col=mix(col, mgCol, mgM);

    // --- Neon signs ---
    vec3 neons[4];
    neons[0]=vec3(.9,.12,.25);  // pink
    neons[1]=vec3(.08,.4,.9);   // blue
    neons[2]=vec3(.08,.85,.5);  // cyan-green
    neons[3]=vec3(.9,.5,.08);   // orange
    for(int i=0;i<4;i++){
        float fi=float(i);
        float nx=.18+fi*.2+h11(fi*3.0)*.04;
        float ny=baseY+.04+h11(fi*5.0+1.0)*.06;
        float nd=length(vec2((uv.x-nx)*asp, uv.y-ny));
        col+=neons[i]*.006/(nd+.012);
        col+=neons[i]*.0015/(nd+.04);
    }

    // --- Wet ground reflections (below baseY) ---
    if(uv.y<baseY && mgM>.3){
        float wetN=vnoise(vec2(uv.x*35.0+t*.4, uv.y*18.0+t*.2))*.015;
        float wetness=.35+.2*vnoise(vec2(uv.x*6.0, uv.y*3.0+t*.04));

        // Neon reflections in puddles
        for(int i=0;i<4;i++){
            float fi=float(i);
            float nx=.18+fi*.2+h11(fi*3.0)*.04;
            float rd=abs(uv.x-nx+wetN);
            float refl=.002/(rd+.015)*(baseY-uv.y)/baseY;
            col+=neons[i]*refl*wetness;
        }

        // Window light reflections
        float winRefl=vnoise(vec2(uv.x*20.0+wetN*5.0, (baseY+(baseY-uv.y))*30.0));
        col+=vec3(.035,.028,.012)*winRefl*wetness*.12;

        // Puddle ripple circles
        for(int i=0;i<6;i++){
            float fi=float(i);
            float rx=h11(fi*13.7+floor(t*.4+fi*.3)*7.0);
            float ry=h11(fi*17.3+floor(t*.4+fi*.3)*11.0)*baseY;
            float age=fract(t*.4+fi*.3);
            float ringR=age*.025;
            float ringD=abs(length(vec2((uv.x-rx)*asp, uv.y-ry))-ringR);
            col+=vec3(.03,.03,.05)*smoothstep(.002,0.0,ringD)*(1.0-age)*wetness;
        }

        col+=vec3(.06,.06,.1)*flash*wetness;
    }

    // --- Headlights (occasional) ---
    float hlTime=fract(t*.03);
    float hlActive=step(.7,h11(floor(t*.03)*7.0));
    if(hlActive>.5){
        float hlX=hlTime;
        float hlY=baseY-.01;
        float hld=length(vec2((uv.x-hlX)*asp, uv.y-hlY));
        col+=vec3(.8,.7,.5)*.003/(hld+.02)*smoothstep(.5,.0,abs(uv.y-hlY)*10.0);
    }

    // --- FG silhouette (window frame, railing) ---
    vec3 fgCol=vec3(.006,.006,.012)+vec3(.003)*flash;
    col=mix(col, fgCol, fgM);

    // --- Window glass droplets (on FG area) ---
    if(fgM<.5 && uv.x<.25 && uv.y<.55){
        // Scattered drops
        for(int i=0;i<10;i++){
            float fi=float(i);
            float dx=h11(fi*19.3)*.2+.03;
            float dy=h11(fi*23.7)*.52+.02;
            float dr=.003+h11(fi*31.1)*.004;
            float dd=length(vec2((uv.x-dx)*asp, uv.y-dy));
            if(dd<dr){
                // Refracted scene behind
                vec2 refr=uv+vec2(dd*.1, -dd*.15);
                vec3 behind=mix(vec3(.02,.02,.04), vec3(.04,.03,.02), h21(refr*50.0));
                float spec=pow(1.0-dd/dr, 4.0)*.3;
                col=mix(col, behind+spec, smoothstep(dr, dr*.5, dd));
            }
        }
        // Drip streaks
        for(int i=0;i<4;i++){
            float fi=float(i);
            float sx=h11(fi*43.0+7.0)*.2+.03;
            float sy=fract(h11(fi*37.0)*5.0-t*.03*(1.0+h11(fi*47.0)));
            float sd=abs(uv.x-sx)*asp;
            float streak=smoothstep(.002,0.0,sd)*smoothstep(0.0,.01,uv.y-sy)*smoothstep(.08,0.0,uv.y-sy);
            col+=vec3(.03,.03,.05)*streak*.5;
        }
    }

    // --- Rain layers (3 depths, varied) ---
    for(int layer=0;layer<3;layer++){
        float fl=float(layer);
        float speed=9.0+fl*5.0;
        float density=50.0+fl*40.0;
        float w2=.0012-fl*.0002;
        float alpha=.055-fl*.012;
        float angle=.06+fl*.015;

        for(int sub=0;sub<2;sub++){
            float fsub=float(sub);
            vec2 ruv=vec2(uv.x*density+fsub*17.0, uv.y+t*speed+fsub*71.0);
            float cx2=floor(ruv.x);
            float offX=h21(vec2(cx2, fl+fsub*10.0))*.8;
            float dropLen=.1+h21(vec2(cx2,floor(ruv.y)+fl))*.2;
            float dx=fract(ruv.x)-offX;
            float dy=fract(ruv.y);
            float drop=smoothstep(w2,0.0,abs(dx-dy*angle))*step(0.0,dy)*step(dy,dropLen);
            // Don't draw rain on FG (we're inside)
            drop*=(1.0-fgM);
            col+=vec3(.3,.35,.45)*drop*alpha;
        }
    }

    // --- Mist ---
    float mist=fbm(vec2(uv.x*3.0+t*.025, uv.y*2.0),4);
    col+=vec3(.015,.015,.025)*mist*.08*(1.0-fgM);

    // --- Post ---
    col*=vig(v_uv,.45);
    col=aces(col*1.05);
    col=dither(col,v_uv);
    gl_FragColor=vec4(max(col,0.0),1.0);
}
`;
