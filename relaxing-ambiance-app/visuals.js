/**
 * VisualEngine - WebGL shader-based high-quality ambient visuals
 * Each scene is a full-screen GLSL fragment shader rendered at 60fps
 */
class VisualEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.gl = this.canvas.getContext('webgl') || this.canvas.getContext('experimental-webgl');
        this.scene = 'campfire';
        this.animId = null;
        this.startTime = Date.now();
        this.programs = {};
        this.currentProgram = null;

        if (!this.gl) {
            console.warn('WebGL not available, visuals disabled');
            return;
        }

        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.initGL();
    }

    resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = window.innerWidth * dpr;
        this.canvas.height = window.innerHeight * dpr;
        this.canvas.style.width = window.innerWidth + 'px';
        this.canvas.style.height = window.innerHeight + 'px';
        if (this.gl) this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    initGL() {
        const gl = this.gl;
        // Full-screen quad
        const quad = new Float32Array([-1,-1, 1,-1, -1,1, 1,1]);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);
        this.quadBuffer = buf;

        // Compile all scene shaders
        this.programs.campfire = this.createProgram(VERT_SRC, FRAG_CAMPFIRE);
        this.programs.ocean    = this.createProgram(VERT_SRC, FRAG_OCEAN);
        this.programs.forest   = this.createProgram(VERT_SRC, FRAG_FOREST);
        this.programs.rain     = this.createProgram(VERT_SRC, FRAG_RAIN);
    }

    createProgram(vertSrc, fragSrc) {
        const gl = this.gl;
        const vs = this.compileShader(gl.VERTEX_SHADER, vertSrc);
        const fs = this.compileShader(gl.FRAGMENT_SHADER, fragSrc);
        if (!vs || !fs) return null;
        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            console.error('Program link error:', gl.getProgramInfoLog(prog));
            return null;
        }
        return prog;
    }

    compileShader(type, src) {
        const gl = this.gl;
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            console.error('Shader compile error:', gl.getShaderInfoLog(s));
            gl.deleteShader(s);
            return null;
        }
        return s;
    }

    setScene(scene) {
        this.scene = scene;
        this.currentProgram = this.programs[scene];
    }

    start() {
        this.setScene(this.scene);
        this.startTime = Date.now();
        this.loop();
    }

    stop() {
        if (this.animId) cancelAnimationFrame(this.animId);
        this.animId = null;
    }

    loop() {
        this.animId = requestAnimationFrame(() => this.loop());
        this.render();
    }

    render() {
        const gl = this.gl;
        const prog = this.currentProgram;
        if (!gl || !prog) return;

        gl.useProgram(prog);

        // Set uniforms
        const time = (Date.now() - this.startTime) / 1000.0;
        const tLoc = gl.getUniformLocation(prog, 'u_time');
        const rLoc = gl.getUniformLocation(prog, 'u_resolution');
        if (tLoc) gl.uniform1f(tLoc, time);
        if (rLoc) gl.uniform2f(rLoc, this.canvas.width, this.canvas.height);

        // Draw quad
        const posLoc = gl.getAttribLocation(prog, 'a_position');
        gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // Keep legacy method for thunder flash
    triggerLightning() {
        // handled inside rain shader via u_time
    }
}

// ===== Vertex Shader (shared) =====
const VERT_SRC = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

// ===== CAMPFIRE SHADER =====
const FRAG_CAMPFIRE = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;

// Simplex-like noise
float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = rot * p * 2.0;
        a *= 0.5;
    }
    return v;
}

void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / u_resolution.y;

    // Night sky
    vec3 col = mix(vec3(0.02, 0.02, 0.06), vec3(0.04, 0.02, 0.01), uv.y);

    // Stars
    float starField = hash(floor(uv * 300.0));
    if (starField > 0.997) {
        float twinkle = 0.5 + 0.5 * sin(u_time * 2.0 + starField * 100.0);
        col += vec3(twinkle * 0.8) * step(0.5, 1.0 - uv.y);
    }

    // Fire position
    vec2 fireUV = vec2((uv.x - 0.5) * aspect, uv.y);
    float fireY = 0.28;

    // Ground
    float groundLine = 0.22;
    if (uv.y < groundLine) {
        col = mix(vec3(0.05, 0.03, 0.02), vec3(0.03, 0.02, 0.01), uv.y / groundLine);
    }

    // Fire glow (large ambient)
    float glowDist = length(vec2(fireUV.x, uv.y - fireY));
    float glow = 0.12 / (glowDist + 0.1);
    glow *= smoothstep(0.0, 0.5, uv.y);
    col += vec3(0.8, 0.3, 0.05) * glow * 0.2;

    // Ground glow reflection
    if (uv.y < groundLine + 0.05) {
        float groundGlow = 0.05 / (abs(fireUV.x) + 0.3);
        col += vec3(0.6, 0.2, 0.05) * groundGlow * 0.15;
    }

    // Logs
    float logY = fireY - 0.05;
    vec2 logUV1 = vec2(fireUV.x * 0.8 + (uv.y - logY) * 0.3, uv.y - logY);
    vec2 logUV2 = vec2(fireUV.x * 0.8 - (uv.y - logY) * 0.3, uv.y - logY);
    if (abs(logUV1.y) < 0.012 && abs(logUV1.x) < 0.1) {
        col = vec3(0.12, 0.06, 0.03) + noise(logUV1 * 50.0) * vec3(0.05, 0.02, 0.01);
    }
    if (abs(logUV2.y) < 0.012 && abs(logUV2.x) < 0.1) {
        col = vec3(0.12, 0.06, 0.03) + noise(logUV2 * 50.0) * vec3(0.05, 0.02, 0.01);
    }

    // Main fire body
    vec2 fc = vec2(fireUV.x, uv.y - fireY);
    float fireNoise1 = fbm(vec2(fc.x * 4.0, fc.y * 3.0 - u_time * 3.0));
    float fireNoise2 = fbm(vec2(fc.x * 8.0, fc.y * 5.0 - u_time * 4.5) + 5.0);
    float fireNoise3 = fbm(vec2(fc.x * 12.0 + 2.0, fc.y * 8.0 - u_time * 6.0));

    float fireShape = smoothstep(0.15 + fireNoise1 * 0.08, 0.0, abs(fc.x))
                    * smoothstep(-0.02, 0.2 + fireNoise2 * 0.1, fc.y)
                    * smoothstep(0.35 + fireNoise1 * 0.08, 0.05, fc.y);

    // Inner hot core
    float coreShape = smoothstep(0.08 + fireNoise2 * 0.04, 0.0, abs(fc.x))
                    * smoothstep(0.0, 0.08, fc.y)
                    * smoothstep(0.18 + fireNoise3 * 0.05, 0.02, fc.y);

    // Fire color gradient (hot white core -> yellow -> orange -> red tip)
    vec3 fireCol = mix(vec3(1.0, 0.9, 0.6), vec3(1.0, 0.5, 0.1), smoothstep(0.0, 0.15, fc.y));
    fireCol = mix(fireCol, vec3(0.8, 0.15, 0.02), smoothstep(0.15, 0.35, fc.y));

    vec3 coreCol = mix(vec3(1.0, 1.0, 0.95), vec3(1.0, 0.8, 0.3), smoothstep(0.0, 0.1, fc.y));

    col = mix(col, fireCol, fireShape * 0.9);
    col = mix(col, coreCol, coreShape * 0.8);

    // Embers / sparks
    for (int i = 0; i < 12; i++) {
        float fi = float(i);
        float seed = hash(vec2(fi, fi * 0.7));
        float t = fract(u_time * (0.15 + seed * 0.2) + seed * 10.0);
        vec2 emberPos = vec2(
            (seed - 0.5) * 0.15 + sin(t * 3.0 + fi) * 0.05,
            fireY + t * 0.35
        );
        float emberDist = length(vec2(fireUV.x - emberPos.x, uv.y - emberPos.y));
        float ember = 0.003 / (emberDist + 0.003);
        ember *= (1.0 - t);
        col += vec3(1.0, 0.5 + seed * 0.4, 0.1) * ember * 0.5;
    }

    // Smoke
    float smokeY = uv.y - (fireY + 0.2);
    if (smokeY > 0.0 && smokeY < 0.5) {
        float smokeN = fbm(vec2(fireUV.x * 3.0, smokeY * 2.0 - u_time * 0.5) + 10.0);
        float smoke = smoothstep(0.1 + smokeN * 0.06, 0.0, abs(fireUV.x))
                     * smoothstep(0.0, 0.05, smokeY)
                     * smoothstep(0.4, 0.05, smokeY);
        col = mix(col, vec3(0.15, 0.12, 0.1), smoke * 0.15);
    }

    // Vignette
    float vig = 1.0 - 0.4 * length(uv - 0.5);
    col *= vig;

    gl_FragColor = vec4(col, 1.0);
}
`;

// ===== OCEAN SHADER =====
const FRAG_OCEAN = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;

float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
               mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}

float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = rot * p * 2.0; a *= 0.5; }
    return v;
}

void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / u_resolution.y;

    // Horizon
    float horizon = 0.52;

    // Sky
    vec3 skyCol = mix(vec3(0.0, 0.02, 0.08), vec3(0.02, 0.06, 0.15), uv.y);
    vec3 col = skyCol;

    // Stars
    float star = hash(floor(uv * 400.0));
    if (star > 0.998 && uv.y > horizon) {
        float tw = 0.5 + 0.5 * sin(u_time * 1.5 + star * 80.0);
        col += vec3(tw * 0.7) * smoothstep(horizon, 1.0, uv.y);
    }

    // Moon
    vec2 moonPos = vec2(0.75, 0.82);
    float moonDist = length(vec2((uv.x - moonPos.x) * aspect, uv.y - moonPos.y));
    float moon = smoothstep(0.04, 0.035, moonDist);
    col = mix(col, vec3(0.9, 0.92, 0.95), moon);
    // Moon glow
    float moonGlow = 0.03 / (moonDist + 0.03);
    col += vec3(0.3, 0.35, 0.5) * moonGlow * 0.3;

    // Ocean area
    if (uv.y < horizon) {
        float depth = (horizon - uv.y) / horizon;

        // Wave distortion
        float wave1 = sin(uv.x * 20.0 + u_time * 0.8 + noise(vec2(uv.x * 5.0, u_time * 0.3)) * 3.0) * 0.005;
        float wave2 = sin(uv.x * 35.0 - u_time * 0.5 + depth * 10.0) * 0.003;
        float wave3 = fbm(vec2(uv.x * 3.0 + u_time * 0.1, depth * 2.0)) * 0.01;
        float waveH = wave1 + wave2 + wave3;

        vec2 wuv = vec2(uv.x, uv.y + waveH);

        // Ocean color
        vec3 deepColor = vec3(0.01, 0.04, 0.12);
        vec3 surfColor = vec3(0.03, 0.1, 0.2);
        vec3 oceanCol = mix(surfColor, deepColor, depth);

        // Specular highlights (moon reflection)
        float specX = (wuv.x - moonPos.x) * aspect;
        float moonRefl = exp(-specX * specX * 8.0) * (1.0 - depth);
        float shimmer = 0.5 + 0.5 * sin(wuv.x * 60.0 + u_time * 2.0 + hash(floor(wuv * 50.0)) * 6.28);
        moonRefl *= shimmer;
        oceanCol += vec3(0.4, 0.45, 0.55) * moonRefl * 0.3;

        // Foam at wavefront
        float foamLine = smoothstep(horizon - 0.01, horizon + 0.005, uv.y + waveH * 3.0);
        float foamNoise = fbm(vec2(uv.x * 15.0, u_time * 0.5));
        oceanCol = mix(oceanCol, vec3(0.35, 0.4, 0.45), foamLine * foamNoise * 0.5);

        // Wave crests
        float crest = smoothstep(0.003, 0.0, abs(wave1 + wave2));
        oceanCol += vec3(0.15, 0.2, 0.25) * crest * (1.0 - depth) * 0.5;

        col = oceanCol;
    }

    // Beach strip (near horizon below)
    float beachZone = smoothstep(0.08, 0.0, uv.y) * smoothstep(0.0, 0.02, uv.y);
    col = mix(col, vec3(0.08, 0.06, 0.04), beachZone * 0.5);

    // Very bottom - dark sand
    if (uv.y < 0.08) {
        float t = uv.y / 0.08;
        col = mix(vec3(0.03, 0.025, 0.02), col, t);
    }

    // Clouds
    float cloudY = uv.y - 0.7;
    if (cloudY > 0.0) {
        float cloudN = fbm(vec2(uv.x * 2.0 + u_time * 0.02, cloudY * 4.0));
        float cloud = smoothstep(0.45, 0.65, cloudN) * smoothstep(0.3, 0.05, cloudY);
        col = mix(col, vec3(0.06, 0.08, 0.14), cloud * 0.4);
    }

    // Atmospheric fog near horizon
    float fog = exp(-abs(uv.y - horizon) * 15.0) * 0.08;
    col += vec3(0.1, 0.12, 0.18) * fog;

    // Vignette
    col *= 1.0 - 0.35 * length(uv - 0.5);

    gl_FragColor = vec4(col, 1.0);
}
`;

// ===== FOREST SHADER =====
const FRAG_FOREST = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float hash1(float p) { return fract(sin(p * 127.1) * 43758.5453); }

float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
               mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}

float fbm(vec2 p) {
    float v=0.0, a=0.5;
    for(int i=0;i<6;i++){v+=a*noise(p);p=mat2(0.8,0.6,-0.6,0.8)*p*2.0;a*=0.5;}
    return v;
}

// Tree shape SDF-like function
float tree(vec2 uv, vec2 pos, float h, float w) {
    vec2 d = uv - pos;
    // Trunk
    float trunk = step(abs(d.x), w * 0.08) * step(0.0, d.y) * step(d.y, h * 0.4);
    // Canopy (layered triangles)
    float canopy = 0.0;
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float cy = pos.y + h * 0.3 + fi * h * 0.2;
        float cw = w * (1.0 - fi * 0.15);
        float triY = uv.y - cy;
        if (triY > 0.0 && triY < h * 0.3) {
            float triW = cw * (1.0 - triY / (h * 0.3));
            canopy = max(canopy, step(abs(d.x), triW));
        }
    }
    return max(trunk, canopy);
}

void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / u_resolution.y;

    // Deep forest night sky
    vec3 col = mix(vec3(0.01, 0.015, 0.01), vec3(0.02, 0.04, 0.03), uv.y * uv.y);

    // Subtle sky glow through canopy
    float skyGlow = smoothstep(0.5, 1.0, uv.y) * 0.04;
    col += vec3(0.05, 0.08, 0.12) * skyGlow;

    // Stars (visible through canopy gaps)
    float star = hash(floor(uv * 350.0));
    if (star > 0.9975 && uv.y > 0.6) {
        float tw = 0.4 + 0.6 * sin(u_time * 1.5 + star * 60.0);
        col += vec3(tw * 0.5);
    }

    // Mist layer
    float mist = fbm(vec2(uv.x * 3.0 + u_time * 0.03, uv.y * 2.0));
    float mistLayer = smoothstep(0.2, 0.5, uv.y) * smoothstep(0.7, 0.4, uv.y);
    col += vec3(0.05, 0.08, 0.05) * mist * mistLayer * 0.3;

    // Ground
    float groundLine = 0.18;
    if (uv.y < groundLine) {
        float groundN = fbm(vec2(uv.x * 10.0, uv.y * 5.0));
        col = mix(vec3(0.015, 0.025, 0.01), vec3(0.02, 0.035, 0.015), groundN);
        // Moss / undergrowth detail
        float moss = fbm(vec2(uv.x * 30.0, uv.y * 20.0 + u_time * 0.02));
        col += vec3(0.01, 0.03, 0.005) * moss;
    }

    // Background trees (distant, lighter)
    for (int i = 0; i < 8; i++) {
        float fi = float(i);
        float tx = hash1(fi * 3.7) * 1.2 - 0.1;
        float th = 0.3 + hash1(fi * 5.3) * 0.25;
        float tw = 0.03 + hash1(fi * 7.1) * 0.02;
        float treeMask = tree(uv, vec2(tx, groundLine), th, tw);
        float sway = sin(u_time * 0.3 + fi * 2.0) * 0.003;
        treeMask = max(treeMask, tree(uv, vec2(tx + sway, groundLine), th, tw));
        vec3 treeCol = vec3(0.015, 0.03, 0.015) + fi * vec3(0.002, 0.003, 0.002);
        col = mix(col, treeCol, treeMask * 0.8);
    }

    // Foreground trees (closer, darker, bigger)
    for (int i = 0; i < 5; i++) {
        float fi = float(i);
        float tx = hash1(fi * 11.3 + 5.0);
        float th = 0.5 + hash1(fi * 13.7 + 3.0) * 0.35;
        float tw = 0.05 + hash1(fi * 17.1 + 7.0) * 0.04;
        float sway = sin(u_time * 0.4 + fi * 3.0) * 0.005;
        float treeMask = tree(uv, vec2(tx + sway, groundLine - 0.02), th, tw);
        vec3 treeCol = vec3(0.01, 0.018, 0.008);
        col = mix(col, treeCol, treeMask * 0.9);

        // Leaf detail on canopy edges
        float leafN = fbm(vec2(uv.x * 50.0 + fi * 3.0, uv.y * 40.0 + u_time * 0.1));
        float leafEdge = treeMask * leafN;
        col += vec3(0.005, 0.015, 0.003) * leafEdge;
    }

    // Fireflies
    for (int i = 0; i < 20; i++) {
        float fi = float(i);
        float seed = hash1(fi * 7.3);
        float fx = hash1(fi * 3.1 + 1.0) + sin(u_time * 0.2 * (0.5 + seed) + fi * 2.0) * 0.08;
        float fy = 0.2 + hash1(fi * 5.7 + 2.0) * 0.5 + cos(u_time * 0.15 * (0.3 + seed) + fi * 3.0) * 0.05;
        float pulse = 0.5 + 0.5 * sin(u_time * (1.5 + seed * 2.0) + fi * 4.0);
        pulse = pulse * pulse * pulse; // sharper pulse

        float dist = length(vec2((uv.x - fx) * aspect, uv.y - fy));
        float glow = 0.005 / (dist + 0.005) * pulse;
        float outerGlow = 0.02 / (dist + 0.02) * pulse;

        col += vec3(0.5, 0.9, 0.2) * glow * 0.5;
        col += vec3(0.2, 0.5, 0.1) * outerGlow * 0.08;
    }

    // Falling leaves
    for (int i = 0; i < 6; i++) {
        float fi = float(i);
        float seed = hash1(fi * 9.3 + 20.0);
        float lx = fract(seed + u_time * 0.01 * (0.5 + seed) + sin(u_time * 0.3 + fi) * 0.05);
        float ly = fract(seed * 3.0 - u_time * 0.03 * (0.3 + seed * 0.5));
        float dist = length(vec2((uv.x - lx) * aspect, uv.y - ly));
        float leaf = smoothstep(0.008, 0.003, dist);
        col += vec3(0.15, 0.08, 0.02) * leaf * 0.4;
    }

    // Vignette (heavier for forest mood)
    col *= 1.0 - 0.5 * length(uv - 0.5);

    gl_FragColor = vec4(col, 1.0);
}
`;

// ===== RAIN SHADER =====
const FRAG_RAIN = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float hash1(float p) { return fract(sin(p * 127.1) * 43758.5453); }

float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
               mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}

float fbm(vec2 p) {
    float v=0.0, a=0.5;
    for(int i=0;i<4;i++){v+=a*noise(p);p*=2.0;a*=0.5;}
    return v;
}

void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / u_resolution.y;

    // Stormy sky
    vec3 col = mix(vec3(0.03, 0.03, 0.06), vec3(0.05, 0.05, 0.1), uv.y);

    // Storm clouds
    float cloud = fbm(vec2(uv.x * 2.5 + u_time * 0.02, uv.y * 3.0 + 0.5));
    float cloudLayer = smoothstep(0.35, 0.7, cloud) * smoothstep(0.5, 1.0, uv.y);
    col += vec3(0.04, 0.04, 0.07) * cloudLayer;

    // Lightning flash (periodic)
    float lightningCycle = floor(u_time * 0.06);
    float lightningPhase = fract(u_time * 0.06);
    float lightningOn = step(0.95, hash(vec2(lightningCycle, 0.0)));
    float lightningFlash = lightningOn * exp(-lightningPhase * 20.0);
    col += vec3(0.4, 0.4, 0.6) * lightningFlash;

    // City skyline
    float groundY = 0.18;
    float cityBase = groundY;

    for (int i = 0; i < 25; i++) {
        float fi = float(i);
        float bx = fi / 25.0 + hash1(fi * 3.7) * 0.02;
        float bw = 0.02 + hash1(fi * 5.3) * 0.025;
        float bh = 0.08 + hash1(fi * 7.1) * 0.28;

        if (uv.x > bx - bw && uv.x < bx + bw && uv.y > cityBase && uv.y < cityBase + bh) {
            col = vec3(0.02, 0.02, 0.035);

            // Windows
            vec2 wuv = vec2((uv.x - bx + bw) / (bw * 2.0), (uv.y - cityBase) / bh);
            float wx = floor(wuv.x * (3.0 + fi * 0.3));
            float wy = floor(wuv.y * (6.0 + fi * 0.5));
            float windowOn = step(0.55, hash(vec2(wx + fi * 10.0, wy)));
            float windowShape = step(0.3, fract(wuv.x * (3.0 + fi * 0.3)))
                              * step(fract(wuv.x * (3.0 + fi * 0.3)), 0.8)
                              * step(0.2, fract(wuv.y * (6.0 + fi * 0.5)))
                              * step(fract(wuv.y * (6.0 + fi * 0.5)), 0.85);

            // Warm window glow
            vec3 windowCol = mix(vec3(0.6, 0.4, 0.15), vec3(0.4, 0.5, 0.6), hash(vec2(wx, wy + fi)));
            col += windowCol * windowOn * windowShape * 0.25;

            // Window glow onto building
            col += windowCol * windowOn * windowShape * 0.02;
        }
    }

    // Ground / wet street
    if (uv.y < groundY) {
        float wetness = 0.4 + 0.2 * noise(vec2(uv.x * 10.0, u_time * 0.1));
        col = vec3(0.02, 0.02, 0.03);

        // Puddle reflections
        float puddle = smoothstep(0.4, 0.6, noise(vec2(uv.x * 8.0, uv.y * 3.0)));
        if (puddle > 0.0) {
            // Reflect city lights
            float reflY = groundY + (groundY - uv.y);
            vec3 reflCol = vec3(0.04, 0.04, 0.06);
            for (int i = 0; i < 10; i++) {
                float fi = float(i);
                float bx = fi / 25.0 + hash1(fi * 3.7) * 0.02;
                float ripple = sin(uv.x * 80.0 + u_time * 3.0) * 0.003;
                float dist = abs(uv.x - bx);
                reflCol += vec3(0.3, 0.25, 0.1) * 0.04 / (dist + 0.05);
            }
            reflCol *= (1.0 + lightningFlash * 2.0);
            col = mix(col, reflCol, puddle * wetness);
        }
    }

    // Rain drops
    float rainIntensity = 0.0;
    for (int layer = 0; layer < 3; layer++) {
        float fl = float(layer);
        float speed = 12.0 + fl * 5.0;
        float density = 80.0 + fl * 40.0;
        float width = 0.002 - fl * 0.0005;

        vec2 rainUV = vec2(uv.x * density, uv.y + u_time * speed);
        float cellX = floor(rainUV.x);
        float cellY = floor(rainUV.y);

        float offsetX = hash(vec2(cellX, 0.0)) * 0.8;
        float dropX = fract(rainUV.x) - offsetX;
        float dropY = fract(rainUV.y);

        float dropLen = 0.15 + hash(vec2(cellX, cellY)) * 0.2;
        float drop = step(abs(dropX), width)
                    * step(0.0, dropY) * step(dropY, dropLen)
                    * (0.08 + fl * 0.03);

        // Slight angle
        float angle = 0.05;
        float angledDrop = step(abs(dropX - dropY * angle), width)
                         * step(0.0, dropY) * step(dropY, dropLen)
                         * (0.08 + fl * 0.03);

        rainIntensity += angledDrop;
    }
    col += vec3(0.4, 0.45, 0.55) * rainIntensity;

    // Rain fog / mist
    float mist = fbm(vec2(uv.x * 4.0 + u_time * 0.05, uv.y * 3.0));
    col += vec3(0.03, 0.03, 0.05) * mist * 0.15;

    // Vignette
    col *= 1.0 - 0.4 * length(uv - 0.5);

    gl_FragColor = vec4(col, 1.0);
}
`;
