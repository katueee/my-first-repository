/**
 * VisualEngine - WebGL shader-based AAA-quality ambient visuals
 * Techniques: volumetric raymarching, Gerstner waves, god rays,
 * atmospheric scattering, Fresnel, bloom, film grain, HDR tonemapping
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
            console.warn('WebGL not available');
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
        const quad = new Float32Array([-1,-1, 1,-1, -1,1, 1,1]);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);
        this.quadBuffer = buf;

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
            console.error('Link error:', gl.getProgramInfoLog(prog));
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
            console.error('Shader error:', gl.getShaderInfoLog(s));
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

        const time = (Date.now() - this.startTime) / 1000.0;
        const tLoc = gl.getUniformLocation(prog, 'u_time');
        const rLoc = gl.getUniformLocation(prog, 'u_resolution');
        if (tLoc) gl.uniform1f(tLoc, time);
        if (rLoc) gl.uniform2f(rLoc, this.canvas.width, this.canvas.height);

        const posLoc = gl.getAttribLocation(prog, 'a_position');
        gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    triggerLightning() {}
}

const VERT_SRC = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

// ============================================================
//  SHARED GLSL LIBRARY (prepended to each fragment shader)
// ============================================================
const GLSL_LIB = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;

// --- Noise ---
float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}
float hash1(float n) { return fract(sin(n) * 43758.5453); }
vec2 hash2(vec2 p) {
    return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);
}

float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); // quintic
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
               mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}

// Gradient noise (smoother)
float gnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f*f*(3.0-2.0*f);
    float a = dot(hash2(i) - 0.5, f);
    float b = dot(hash2(i + vec2(1,0)) - 0.5, f - vec2(1,0));
    float c = dot(hash2(i + vec2(0,1)) - 0.5, f - vec2(0,1));
    float d = dot(hash2(i + vec2(1,1)) - 0.5, f - vec2(1,1));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) + 0.5;
}

float fbm(vec2 p, int oct) {
    float v = 0.0, a = 0.5;
    mat2 rot = mat2(0.866, 0.5, -0.5, 0.866);
    for (int i = 0; i < 8; i++) {
        if (i >= oct) break;
        v += a * vnoise(p);
        p = rot * p * 2.0 + vec2(1.7, 9.2);
        a *= 0.5;
    }
    return v;
}

// ACES filmic tonemapping
vec3 aces(vec3 x) {
    float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

// Film grain
float grain(vec2 uv, float t) {
    return (hash(uv * 500.0 + t * 100.0) - 0.5) * 0.04;
}

// Vignette
float vignette(vec2 uv, float strength) {
    vec2 q = uv - 0.5;
    return 1.0 - strength * dot(q, q) * 2.0;
}
`;

// ============================================================
//  CAMPFIRE — Volumetric fire, heat haze, embers, smoke, logs
// ============================================================
const FRAG_CAMPFIRE = GLSL_LIB + `

// Turbulent FBM for fire
float fireFBM(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 7; i++) {
        float n = vnoise(p);
        n = abs(n * 2.0 - 1.0); // ridged
        v += a * n;
        p = rot * p * 2.1 + vec2(0.3, 1.7);
        a *= 0.48;
    }
    return v;
}

// Volumetric fire density
float fireDensity(vec2 p, float t) {
    vec2 q = p;
    q.y -= t * 1.8;
    float n1 = fireFBM(q * 3.0);
    q.y -= t * 0.8;
    float n2 = fireFBM(q * 6.0 + 3.0);

    // Flame shape envelope
    float shape = smoothstep(0.2, 0.0, abs(p.x))
                * smoothstep(-0.05, 0.15, p.y)
                * smoothstep(0.55, 0.0, p.y);

    // Narrow at top, wide at base
    float taper = smoothstep(0.12 + n1 * 0.06, 0.0, abs(p.x) - (0.5 - p.y) * 0.15);

    return taper * shape * (0.7 + n1 * 0.5 + n2 * 0.3);
}

void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / u_resolution.y;
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y);
    float t = u_time;

    // ----- Heat haze distortion -----
    float haze = fbm(vec2(p.x * 8.0, p.y * 4.0 - t * 2.0), 4) * 0.008;
    float hazeArea = smoothstep(0.3, 0.7, uv.y) * smoothstep(0.2, 0.0, abs(uv.x - 0.5));
    uv.x += haze * hazeArea;

    // Recompute with distortion
    p = vec2((uv.x - 0.5) * aspect, uv.y);

    // ----- Night sky -----
    vec3 col = vec3(0.0);
    vec3 skyHigh = vec3(0.01, 0.01, 0.04);
    vec3 skyLow = vec3(0.04, 0.02, 0.015);
    col = mix(skyLow, skyHigh, smoothstep(0.3, 0.95, uv.y));

    // Stars (procedural starfield with varied brightness and color temp)
    vec2 starCell = floor(uv * 250.0);
    float starHash = hash(starCell);
    if (starHash > 0.993) {
        vec2 starPos = (starCell + hash2(starCell)) / 250.0;
        float starDist = length((uv - starPos) * vec2(aspect, 1.0));
        float starBright = smoothstep(0.003, 0.0, starDist);
        float twinkle = 0.6 + 0.4 * sin(t * (2.0 + starHash * 4.0) + starHash * 100.0);
        vec3 starCol = mix(vec3(0.8, 0.85, 1.0), vec3(1.0, 0.9, 0.7), starHash);
        col += starCol * starBright * twinkle * step(0.4, uv.y);
    }

    // ----- Ground -----
    float groundLine = 0.22;
    if (uv.y < groundLine) {
        float gn = fbm(vec2(uv.x * 15.0, uv.y * 8.0), 5);
        col = mix(vec3(0.015, 0.01, 0.008), vec3(0.04, 0.025, 0.015), gn);
        // Scattered pebbles
        float peb = smoothstep(0.65, 0.7, vnoise(uv * 80.0));
        col += vec3(0.02) * peb;
    }

    // ----- Ground glow from fire -----
    float groundGlow = 0.15 / (length(vec2(p.x, uv.y - 0.24)) + 0.15);
    col += vec3(0.4, 0.12, 0.02) * groundGlow * 0.1 * smoothstep(groundLine + 0.02, groundLine - 0.05, uv.y);

    // ----- Logs with bark texture -----
    vec2 fireBase = vec2(0.0, 0.23);
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float angle = -0.35 + fi * 0.35;
        float ca = cos(angle), sa = sin(angle);
        vec2 lp = p - fireBase;
        lp = vec2(lp.x * ca + lp.y * sa, -lp.x * sa + lp.y * ca);
        if (abs(lp.y) < 0.018 && abs(lp.x) < 0.12) {
            float bark = fbm(lp * vec2(60.0, 30.0), 4);
            vec3 logCol = mix(vec3(0.06, 0.03, 0.015), vec3(0.1, 0.05, 0.025), bark);
            // Hot glow at center
            float centerHeat = smoothstep(0.08, 0.0, abs(lp.x)) * smoothstep(0.018, 0.005, abs(lp.y));
            logCol += vec3(0.6, 0.15, 0.02) * centerHeat * (0.5 + 0.5 * sin(t * 3.0 + fi));
            col = logCol;
        }
    }

    // ----- Fire body (multi-sample volumetric) -----
    vec2 fc = p - vec2(0.0, 0.26);
    float density = 0.0;
    float densityCore = 0.0;
    // Sample at multiple depths for volume
    for (int s = 0; s < 4; s++) {
        float fs = float(s);
        vec2 offset = vec2(sin(fs * 1.5) * 0.01, fs * 0.005);
        float d = fireDensity(fc + offset, t + fs * 0.1);
        density += d;
        if (s < 2) densityCore += d;
    }
    density /= 4.0;
    densityCore /= 2.0;

    // Fire color: physically-based blackbody approximation
    float temp = smoothstep(0.0, 0.5, fc.y); // 0=base(hot), 1=tip(cool)
    vec3 hotCore = vec3(1.0, 0.95, 0.8);       // ~6000K whitish
    vec3 midFlame = vec3(1.0, 0.6, 0.12);      // ~2000K orange
    vec3 tipFlame = vec3(0.6, 0.1, 0.01);      // ~1200K deep red
    vec3 fireCol = mix(hotCore, midFlame, smoothstep(0.0, 0.25, temp));
    fireCol = mix(fireCol, tipFlame, smoothstep(0.2, 0.6, temp));

    col = mix(col, fireCol, smoothstep(0.0, 0.3, density));
    // Extra bright core
    col += hotCore * smoothstep(0.2, 0.6, densityCore) * 0.5;

    // ----- Ambient fire glow (bloom simulation) -----
    float bloomDist = length(vec2(p.x, uv.y - 0.35));
    float bloom = 0.06 / (bloomDist * bloomDist + 0.02);
    col += vec3(0.5, 0.15, 0.03) * bloom * 0.015;
    // Secondary wide glow
    col += vec3(0.3, 0.08, 0.01) * 0.03 / (bloomDist + 0.2);

    // ----- Embers -----
    for (int i = 0; i < 20; i++) {
        float fi = float(i);
        float seed = hash1(fi * 7.3 + 1.0);
        float life = fract(t * (0.08 + seed * 0.15) + seed * 10.0);
        float x = (seed - 0.5) * 0.2 + sin(life * 6.0 + fi) * 0.04 * (1.0 + life);
        float y = 0.26 + life * (0.4 + seed * 0.2);
        vec2 ep = vec2(x, y);
        float d = length(vec2(p.x - ep.x, uv.y - ep.y));
        float brightness = (1.0 - life) * (1.0 - life);
        float ember = 0.001 / (d * d + 0.0001) * brightness;
        vec3 emberCol = mix(vec3(1.0, 0.7, 0.2), vec3(1.0, 0.3, 0.05), life);
        col += emberCol * ember * 0.003;
    }

    // ----- Smoke -----
    float smokeY = uv.y - 0.5;
    if (smokeY > 0.0) {
        float sn = fbm(vec2(p.x * 3.0, smokeY * 2.0 - t * 0.4) + 20.0, 5);
        float sn2 = fbm(vec2(p.x * 6.0, smokeY * 4.0 - t * 0.6) + 40.0, 4);
        float smoke = smoothstep(0.08 + sn2 * 0.04, 0.0, abs(p.x))
                     * smoothstep(0.0, 0.05, smokeY)
                     * smoothstep(0.45, 0.0, smokeY)
                     * (sn * 0.6 + 0.4);
        col = mix(col, vec3(0.08, 0.07, 0.065), smoke * 0.2);
    }

    // ----- Post-processing -----
    col *= vignette(v_uv, 0.6);
    col = aces(col * 1.2);
    col += grain(v_uv, t);

    gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

// ============================================================
//  OCEAN — Gerstner waves, Fresnel, god rays, subsurface
// ============================================================
const FRAG_OCEAN = GLSL_LIB + `

// Gerstner wave displacement
vec2 gerstner(vec2 p, vec2 dir, float amp, float freq, float phase) {
    float d = dot(p, dir);
    float s = sin(d * freq + phase);
    float c = cos(d * freq + phase);
    return vec2(dir.x * amp * c, amp * s);
}

float oceanHeight(vec2 p, float t) {
    float h = 0.0;
    h += gerstner(p, normalize(vec2(1.0, 0.3)), 0.012, 8.0, t * 1.2).y;
    h += gerstner(p, normalize(vec2(-0.7, 0.5)), 0.008, 12.0, t * 1.5 + 1.0).y;
    h += gerstner(p, normalize(vec2(0.3, 1.0)), 0.005, 20.0, t * 2.0 + 2.0).y;
    h += gerstner(p, normalize(vec2(-0.5, -0.3)), 0.003, 35.0, t * 2.5 + 3.0).y;
    h += vnoise(p * 8.0 + t * 0.3) * 0.006;
    return h;
}

vec3 oceanNormal(vec2 p, float t) {
    float e = 0.002;
    float h = oceanHeight(p, t);
    float hx = oceanHeight(p + vec2(e, 0.0), t);
    float hy = oceanHeight(p + vec2(0.0, e), t);
    return normalize(vec3(h - hx, e, h - hy));
}

void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / u_resolution.y;
    float t = u_time;

    float horizon = 0.52;
    vec3 col = vec3(0.0);

    // ----- Sky with atmospheric gradient -----
    vec3 skyZenith = vec3(0.005, 0.01, 0.04);
    vec3 skyHorizon = vec3(0.02, 0.04, 0.1);
    float skyT = smoothstep(horizon, 1.0, uv.y);
    col = mix(skyHorizon, skyZenith, skyT * skyT);

    // Atmospheric scattering near horizon
    col += vec3(0.03, 0.04, 0.07) * exp(-abs(uv.y - horizon) * 10.0);

    // Stars with milky way band
    if (uv.y > horizon + 0.05) {
        vec2 starCell = floor(uv * 300.0);
        float sh = hash(starCell);
        if (sh > 0.994) {
            vec2 sp = (starCell + hash2(starCell)) / 300.0;
            float sd = length((uv - sp) * vec2(aspect, 1.0));
            float sb = smoothstep(0.0025, 0.0, sd);
            float tw = 0.5 + 0.5 * sin(t * (1.5 + sh * 3.0) + sh * 80.0);
            col += mix(vec3(0.7, 0.8, 1.0), vec3(1.0, 0.85, 0.7), sh) * sb * tw;
        }
        // Faint milky way
        float mw = fbm(vec2(uv.x * 3.0 + 0.5, uv.y * 2.0), 4);
        col += vec3(0.01, 0.012, 0.02) * smoothstep(0.4, 0.7, mw) * smoothstep(horizon + 0.1, 0.9, uv.y);
    }

    // ----- Moon -----
    vec2 moonPos = vec2(0.75, 0.82);
    float moonDist = length(vec2((uv.x - moonPos.x) * aspect, uv.y - moonPos.y));
    // Moon disk with surface detail
    float moonMask = smoothstep(0.04, 0.038, moonDist);
    vec3 moonSurf = vec3(0.85, 0.88, 0.92);
    float craters = vnoise(vec2(uv.x - moonPos.x, uv.y - moonPos.y) * 200.0) * 0.1;
    moonSurf -= craters;
    col = mix(col, moonSurf, moonMask);
    // Moon glow layers
    col += vec3(0.15, 0.18, 0.3) * 0.015 / (moonDist + 0.015);
    col += vec3(0.08, 0.1, 0.18) * 0.06 / (moonDist + 0.06);

    // ----- Clouds -----
    float cloudY = uv.y - 0.6;
    if (cloudY > 0.0 && cloudY < 0.3) {
        float cn = fbm(vec2(uv.x * 2.0 + t * 0.015, cloudY * 5.0), 5);
        float cloud = smoothstep(0.42, 0.65, cn) * smoothstep(0.25, 0.02, cloudY);
        vec3 cloudCol = vec3(0.04, 0.05, 0.1);
        // Moon-lit edge
        float moonLight = smoothstep(0.4, 0.0, length(uv - moonPos));
        cloudCol += vec3(0.06, 0.07, 0.12) * moonLight;
        col = mix(col, cloudCol, cloud * 0.6);
    }

    // ----- Ocean -----
    if (uv.y < horizon) {
        float depth = (horizon - uv.y) / horizon;
        vec2 oceanUV = vec2(uv.x, depth);

        float waveH = oceanHeight(oceanUV * 5.0, t);
        vec3 normal = oceanNormal(oceanUV * 5.0, t);

        // Deep → surface color
        vec3 deepCol = vec3(0.005, 0.015, 0.05);
        vec3 surfCol = vec3(0.015, 0.05, 0.12);
        vec3 oceanCol = mix(surfCol, deepCol, pow(depth, 0.7));

        // Subsurface scattering (light through waves)
        float sss = pow(max(0.0, 1.0 - depth), 3.0) * (0.5 + 0.5 * waveH / 0.03);
        oceanCol += vec3(0.01, 0.04, 0.08) * sss * 0.5;

        // Fresnel reflection
        vec3 viewDir = normalize(vec3(0.0, 0.3, 1.0));
        float fresnel = pow(1.0 - max(0.0, dot(normal, viewDir)), 4.0);
        vec3 reflCol = mix(skyHorizon, vec3(0.02, 0.04, 0.08), depth);
        oceanCol = mix(oceanCol, reflCol, fresnel * 0.5);

        // Moon reflection path (god ray on water)
        float moonReflX = (uv.x - moonPos.x) * aspect;
        float moonPath = exp(-moonReflX * moonReflX * 6.0) * (1.0 - depth);
        // Shimmer from wave distortion
        float shimmer = 0.3 + 0.7 * abs(sin(
            uv.x * 80.0 + waveH * 200.0 + t * 2.0
            + vnoise(vec2(uv.x * 30.0, depth * 10.0 + t)) * 6.0
        ));
        moonPath *= shimmer;
        oceanCol += vec3(0.5, 0.55, 0.65) * moonPath * 0.15;

        // Specular highlight from moon
        vec3 lightDir = normalize(vec3(moonPos.x - uv.x, 0.5, moonPos.y - uv.y));
        vec3 halfVec = normalize(lightDir + viewDir);
        float spec = pow(max(0.0, dot(normal, halfVec)), 120.0);
        oceanCol += vec3(0.8, 0.85, 1.0) * spec * (1.0 - depth) * 0.4;

        // Wave crest foam
        float crest = smoothstep(0.018, 0.025, waveH);
        float foamNoise = vnoise(oceanUV * 30.0 + t * 0.5);
        oceanCol += vec3(0.25, 0.3, 0.35) * crest * foamNoise * (1.0 - depth) * 0.4;

        // Shore foam
        float shore = smoothstep(0.02, 0.0, depth);
        float shoreWave = sin(uv.x * 15.0 + t * 0.8) * 0.5 + 0.5;
        float shoreFoam = shore * smoothstep(0.3, 0.7, shoreWave + vnoise(uv * 20.0));
        oceanCol += vec3(0.3, 0.35, 0.4) * shoreFoam * 0.3;

        col = oceanCol;
    }

    // ----- Beach -----
    if (uv.y < 0.08) {
        float sandN = fbm(uv * vec2(20.0, 10.0), 4);
        vec3 sandCol = mix(vec3(0.04, 0.035, 0.025), vec3(0.06, 0.05, 0.035), sandN);
        // Wet sand near water
        float wetness = smoothstep(0.03, 0.07, uv.y);
        sandCol *= 0.7 + 0.3 * wetness;
        float t2 = smoothstep(0.0, 0.08, uv.y);
        col = mix(sandCol, col, smoothstep(0.06, 0.08, uv.y));
    }

    // ----- God rays from moon -----
    float rayAngle = atan(uv.y - moonPos.y, (uv.x - moonPos.x) * aspect);
    float rays = 0.5 + 0.5 * sin(rayAngle * 12.0 + t * 0.2);
    float rayMask = 0.008 / (moonDist + 0.1) * rays;
    col += vec3(0.06, 0.08, 0.15) * rayMask * smoothstep(0.5, horizon, uv.y);

    // ----- Post -----
    col *= vignette(v_uv, 0.5);
    col = aces(col * 1.3);
    col += grain(v_uv, t) * 0.7;

    gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

// ============================================================
//  FOREST — Volumetric light shafts, layered trees, fireflies
// ============================================================
const FRAG_FOREST = GLSL_LIB + `

float treeTrunk(vec2 uv, float x, float w) {
    return smoothstep(w, w * 0.6, abs(uv.x - x));
}

float treeCanopy(vec2 uv, vec2 center, float radius) {
    float d = length((uv - center) * vec2(1.0, 1.4));
    float noise = vnoise(uv * 30.0 + center * 10.0) * radius * 0.3;
    return smoothstep(radius + noise, radius * 0.7 + noise, d);
}

// Conifer (pine) tree shape
float pineTree(vec2 uv, vec2 base, float height, float width) {
    vec2 d = uv - base;
    float trunk = step(abs(d.x), width * 0.06) * step(0.0, d.y) * step(d.y, height * 0.25);
    float canopy = 0.0;
    for (int i = 0; i < 4; i++) {
        float fi = float(i);
        float layerY = base.y + height * (0.2 + fi * 0.18);
        float layerW = width * (1.0 - fi * 0.18);
        float dy = uv.y - layerY;
        if (dy > 0.0 && dy < height * 0.25) {
            float triW = layerW * (1.0 - dy / (height * 0.25));
            float n = vnoise(vec2(uv.x * 40.0 + fi * 5.0, uv.y * 30.0)) * width * 0.08;
            canopy = max(canopy, smoothstep(triW + n, triW * 0.7 + n, abs(d.x)));
        }
    }
    return max(trunk, canopy);
}

void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / u_resolution.y;
    float t = u_time;

    // ----- Night forest sky -----
    vec3 col = vec3(0.0);
    vec3 skyTop = vec3(0.008, 0.012, 0.025);
    vec3 skyBot = vec3(0.01, 0.02, 0.015);
    col = mix(skyBot, skyTop, uv.y * uv.y);

    // Subtle aurora / sky glow
    float aurora = fbm(vec2(uv.x * 1.5 + t * 0.02, uv.y * 3.0 + 1.0), 4);
    col += vec3(0.01, 0.025, 0.015) * smoothstep(0.4, 0.7, aurora) * smoothstep(0.5, 0.95, uv.y) * 0.5;

    // Stars through canopy
    vec2 starCell = floor(uv * 350.0);
    float sh = hash(starCell);
    if (sh > 0.996) {
        vec2 sp = (starCell + hash2(starCell)) / 350.0;
        float sd = length((uv - sp) * vec2(aspect, 1.0));
        float tw = 0.4 + 0.6 * sin(t * 1.5 + sh * 60.0);
        col += vec3(0.6, 0.7, 0.9) * smoothstep(0.002, 0.0, sd) * tw;
    }

    // Moon through trees (faint)
    vec2 moonPos = vec2(0.3, 0.88);
    float moonDist = length(vec2((uv.x - moonPos.x) * aspect, uv.y - moonPos.y));
    col += vec3(0.05, 0.06, 0.1) * 0.02 / (moonDist + 0.05);

    // ----- Volumetric light shafts (god rays through canopy) -----
    float raySource = moonPos.x;
    for (int i = 0; i < 6; i++) {
        float fi = float(i);
        float rayX = raySource + (fi - 2.5) * 0.1 + sin(t * 0.1 + fi) * 0.02;
        float rayW = 0.02 + fi * 0.005;
        float ray = smoothstep(rayW, 0.0, abs(uv.x - rayX));
        ray *= smoothstep(0.15, 0.8, uv.y);
        ray *= (0.3 + 0.7 * vnoise(vec2(uv.x * 5.0 + fi, uv.y * 3.0 - t * 0.1)));
        col += vec3(0.02, 0.035, 0.02) * ray * 0.12;
    }

    // ----- Volumetric fog -----
    float fog = fbm(vec2(uv.x * 4.0 + t * 0.025, uv.y * 2.5 + t * 0.01), 5);
    float fogMask = smoothstep(0.15, 0.5, uv.y) * smoothstep(0.75, 0.35, uv.y);
    col += vec3(0.025, 0.04, 0.03) * fog * fogMask * 0.3;

    // ----- Ground -----
    float groundLine = 0.15;
    if (uv.y < groundLine) {
        float gn = fbm(uv * vec2(20.0, 10.0), 5);
        vec3 groundCol = mix(vec3(0.01, 0.018, 0.008), vec3(0.02, 0.03, 0.012), gn);
        // Moss patches
        float moss = smoothstep(0.5, 0.7, fbm(uv * vec2(30.0, 15.0) + 5.0, 4));
        groundCol += vec3(0.005, 0.02, 0.003) * moss;
        // Fallen leaves
        float leaves = smoothstep(0.6, 0.65, vnoise(uv * 60.0));
        groundCol += vec3(0.03, 0.015, 0.005) * leaves;
        col = groundCol;
    }

    // Ground fog
    float groundFog = exp(-(uv.y - groundLine) * 8.0) * step(uv.y, groundLine + 0.15);
    col += vec3(0.015, 0.02, 0.015) * groundFog * 0.5;

    // ----- Background trees (far, faint) -----
    for (int i = 0; i < 12; i++) {
        float fi = float(i);
        float tx = hash1(fi * 3.7) * 1.2 - 0.1;
        float th = 0.25 + hash1(fi * 5.3) * 0.2;
        float tw = 0.025 + hash1(fi * 7.1) * 0.015;
        float sway = sin(t * 0.2 + fi * 2.5) * 0.004;
        float tm = pineTree(uv, vec2(tx + sway, groundLine - 0.01), th, tw);
        vec3 treeCol = vec3(0.012, 0.022, 0.012) + fi * vec3(0.001, 0.002, 0.001);
        col = mix(col, treeCol, tm * 0.7);
    }

    // ----- Foreground trees (large, detailed) -----
    for (int i = 0; i < 6; i++) {
        float fi = float(i);
        float tx = hash1(fi * 11.3 + 5.0);
        float th = 0.45 + hash1(fi * 13.7 + 3.0) * 0.35;
        float tw = 0.04 + hash1(fi * 17.1 + 7.0) * 0.03;
        float sway = sin(t * 0.3 + fi * 3.0) * 0.006;
        float tm = pineTree(uv, vec2(tx + sway, groundLine - 0.02), th, tw);

        // Bark/leaf texture
        float tex = fbm(uv * vec2(50.0, 40.0) + fi * 3.0, 3);
        vec3 treeCol = vec3(0.006, 0.012, 0.005) + vec3(0.004, 0.008, 0.003) * tex;

        // Moon backlight rim
        float rim = smoothstep(0.03, 0.0, abs(uv.x - tx - sway - tw * 0.5));
        treeCol += vec3(0.01, 0.015, 0.01) * rim;

        col = mix(col, treeCol, tm * 0.92);
    }

    // ----- Fireflies -----
    for (int i = 0; i < 25; i++) {
        float fi = float(i);
        float seed = hash1(fi * 7.3 + 2.0);
        float seed2 = hash1(fi * 11.1 + 5.0);

        float fx = hash1(fi * 3.1 + 1.0) + sin(t * (0.15 + seed * 0.15) + fi * 2.0) * 0.1;
        float fy = 0.15 + seed2 * 0.55 + cos(t * (0.1 + seed * 0.12) + fi * 3.0) * 0.06;

        // Organic pulse (sharp on, slow fade)
        float phase = t * (1.0 + seed * 2.5) + fi * 4.0;
        float pulse = smoothstep(0.0, 0.1, fract(phase)) * smoothstep(0.6, 0.1, fract(phase));
        pulse = pulse * pulse;

        float dist = length(vec2((uv.x - fx) * aspect, uv.y - fy));

        // Core glow
        float core = 0.002 / (dist * dist + 0.00005) * pulse;
        // Outer halo
        float halo = 0.008 / (dist + 0.008) * pulse;

        vec3 ffCol = mix(vec3(0.4, 0.9, 0.15), vec3(0.6, 1.0, 0.3), seed);
        col += ffCol * core * 0.004;
        col += ffCol * halo * 0.015;
    }

    // ----- Falling leaves -----
    for (int i = 0; i < 8; i++) {
        float fi = float(i);
        float seed = hash1(fi * 9.3 + 20.0);
        float lx = fract(seed + t * 0.008 * (0.5 + seed) + sin(t * 0.2 + fi) * 0.04);
        float ly = fract(seed * 3.7 - t * 0.02 * (0.3 + seed * 0.5));
        float rot = t * (0.5 + seed) + fi * 2.0;
        vec2 lp = vec2((uv.x - lx) * aspect, uv.y - ly);
        // Rotate
        float c = cos(rot), s = sin(rot);
        lp = vec2(lp.x * c - lp.y * s, lp.x * s + lp.y * c);
        float leaf = smoothstep(0.008, 0.003, length(lp * vec2(1.0, 2.0)));
        vec3 leafCol = mix(vec3(0.1, 0.06, 0.02), vec3(0.06, 0.08, 0.02), seed);
        col += leafCol * leaf * 0.3;
    }

    // ----- Post -----
    col *= vignette(v_uv, 0.7);
    col = aces(col * 1.1);
    col += grain(v_uv, t) * 0.5;

    gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

// ============================================================
//  RAIN — Volumetric rain, neon city, wet reflections, lightning
// ============================================================
const FRAG_RAIN = GLSL_LIB + `

// Building SDF
float building(vec2 uv, float bx, float bw, float bh, float baseY) {
    vec2 d = abs(uv - vec2(bx, baseY + bh * 0.5)) - vec2(bw, bh * 0.5);
    return step(max(d.x, d.y), 0.0);
}

void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / u_resolution.y;
    float t = u_time;

    // ----- Lightning -----
    float lCycle = floor(t * 0.05);
    float lPhase = fract(t * 0.05);
    float lOn = step(0.93, hash(vec2(lCycle, 1.0)));
    float flash = lOn * (exp(-lPhase * 15.0) + 0.3 * exp(-lPhase * 5.0) * step(0.3, hash(vec2(lCycle, 2.0))));

    // ----- Storm sky -----
    vec3 skyBase = vec3(0.015, 0.015, 0.035);
    vec3 skyLight = vec3(0.03, 0.03, 0.06);
    vec3 col = mix(skyBase, skyLight, uv.y * 0.5);
    col += vec3(0.2, 0.22, 0.35) * flash * 0.5;

    // Storm clouds (multi-octave)
    float cloud1 = fbm(vec2(uv.x * 2.0 + t * 0.015, uv.y * 4.0 + 0.5), 6);
    float cloud2 = fbm(vec2(uv.x * 4.0 - t * 0.02, uv.y * 6.0 + 2.0), 5);
    float cloudMask = smoothstep(0.4, 0.7, cloud1) * smoothstep(0.3, 0.9, uv.y);
    cloudMask += smoothstep(0.45, 0.7, cloud2) * smoothstep(0.4, 0.85, uv.y) * 0.5;
    vec3 cloudCol = vec3(0.03, 0.03, 0.06);
    // Lightning illuminated clouds
    cloudCol += vec3(0.15, 0.15, 0.25) * flash;
    col = mix(col, cloudCol, cloudMask * 0.6);

    // ----- City skyline -----
    float cityBase = 0.18;

    // Background buildings (distant, shorter)
    for (int i = 0; i < 30; i++) {
        float fi = float(i);
        float bx = fi / 30.0 + hash1(fi * 3.7 + 100.0) * 0.015;
        float bw = 0.012 + hash1(fi * 5.3 + 100.0) * 0.02;
        float bh = 0.05 + hash1(fi * 7.1 + 100.0) * 0.3;
        float roofStyle = hash1(fi * 9.3 + 100.0);

        if (uv.x > bx - bw && uv.x < bx + bw && uv.y > cityBase && uv.y < cityBase + bh) {
            vec3 bldgCol = vec3(0.012, 0.012, 0.025) + vec3(0.005) * flash;

            // Antenna on tall buildings
            if (bh > 0.2 && abs(uv.x - bx) < 0.001 && uv.y > cityBase + bh && uv.y < cityBase + bh + 0.03) {
                col = vec3(0.01, 0.01, 0.02);
                // Blinking red light
                float blink = step(0.5, sin(t * 2.0 + fi));
                if (uv.y > cityBase + bh + 0.025) col += vec3(0.5, 0.05, 0.02) * blink;
            }

            // Windows
            vec2 wuv = vec2((uv.x - bx + bw) / (bw * 2.0), (uv.y - cityBase) / bh);
            float cols = 3.0 + floor(fi * 0.5);
            float rows = 5.0 + floor(fi * 0.7);
            float wx = floor(wuv.x * cols);
            float wy = floor(wuv.y * rows);
            float windowOn = step(0.6, hash(vec2(wx + fi * 10.0, wy + fi * 5.0)));

            float winShapeX = smoothstep(0.15, 0.25, fract(wuv.x * cols)) *
                              smoothstep(0.85, 0.75, fract(wuv.x * cols));
            float winShapeY = smoothstep(0.1, 0.2, fract(wuv.y * rows)) *
                              smoothstep(0.9, 0.8, fract(wuv.y * rows));
            float winShape = winShapeX * winShapeY;

            // Varied warm window colors
            float colorSeed = hash(vec2(wx + fi * 7.0, wy));
            vec3 winCol;
            if (colorSeed < 0.4) {
                winCol = vec3(0.7, 0.5, 0.15); // warm yellow
            } else if (colorSeed < 0.7) {
                winCol = vec3(0.4, 0.55, 0.7); // cool blue
            } else {
                winCol = vec3(0.7, 0.6, 0.5);  // neutral warm
            }

            bldgCol += winCol * windowOn * winShape * 0.2;
            // Window light bleed
            bldgCol += winCol * windowOn * winShape * 0.01;

            col = bldgCol;
        }
    }

    // ----- Neon signs (a few colored glows on buildings) -----
    for (int i = 0; i < 4; i++) {
        float fi = float(i);
        float nx = 0.15 + fi * 0.22 + hash1(fi * 3.0) * 0.05;
        float ny = cityBase + 0.05 + hash1(fi * 5.0 + 1.0) * 0.08;
        float nd = length(vec2((uv.x - nx) * aspect, uv.y - ny));
        vec3 neonCol;
        if (fi < 1.0) neonCol = vec3(1.0, 0.15, 0.3);      // pink
        else if (fi < 2.0) neonCol = vec3(0.1, 0.5, 1.0);   // blue
        else if (fi < 3.0) neonCol = vec3(0.1, 1.0, 0.6);   // cyan-green
        else neonCol = vec3(1.0, 0.6, 0.1);                   // orange
        col += neonCol * 0.008 / (nd + 0.015);
        col += neonCol * 0.002 / (nd + 0.05);
    }

    // ----- Wet ground / street -----
    if (uv.y < cityBase) {
        vec3 streetCol = vec3(0.01, 0.01, 0.018);

        // Wet surface reflections
        float reflY = cityBase + (cityBase - uv.y) * 0.6;
        float ripple = vnoise(vec2(uv.x * 40.0 + t * 0.5, uv.y * 20.0 + t * 0.3)) * 0.02;
        vec2 reflUV = vec2(uv.x + ripple, reflY);

        // Reflect building lights
        float wetness = 0.4 + 0.3 * vnoise(vec2(uv.x * 8.0, uv.y * 4.0 + t * 0.05));

        // Neon reflections in puddles
        for (int i = 0; i < 4; i++) {
            float fi = float(i);
            float nx = 0.15 + fi * 0.22 + hash1(fi * 3.0) * 0.05;
            float rd = abs(uv.x - nx + ripple);
            vec3 neonCol;
            if (fi < 1.0) neonCol = vec3(1.0, 0.15, 0.3);
            else if (fi < 2.0) neonCol = vec3(0.1, 0.5, 1.0);
            else if (fi < 3.0) neonCol = vec3(0.1, 1.0, 0.6);
            else neonCol = vec3(1.0, 0.6, 0.1);
            float reflStr = 0.003 / (rd + 0.02) * (1.0 - uv.y / cityBase);
            streetCol += neonCol * reflStr * wetness;
        }

        // Window light reflections
        float winRefl = vnoise(vec2(uv.x * 20.0 + ripple * 5.0, reflY * 30.0));
        streetCol += vec3(0.04, 0.03, 0.015) * winRefl * wetness * 0.15;

        // Puddle highlights
        float puddle = smoothstep(0.55, 0.7, vnoise(vec2(uv.x * 6.0, uv.y * 3.0)));
        streetCol += vec3(0.01, 0.01, 0.015) * puddle;

        // Ripple circles in puddles
        for (int i = 0; i < 8; i++) {
            float fi = float(i);
            float rx = hash1(fi * 13.7 + floor(t * 0.5 + fi * 0.3) * 7.0);
            float ry = hash1(fi * 17.3 + floor(t * 0.5 + fi * 0.3) * 11.0) * cityBase;
            float age = fract(t * 0.5 + fi * 0.3);
            float ringR = age * 0.03;
            float ringDist = abs(length(vec2((uv.x - rx) * aspect, uv.y - ry)) - ringR);
            float ring = smoothstep(0.003, 0.0, ringDist) * (1.0 - age);
            streetCol += vec3(0.04, 0.04, 0.06) * ring * puddle;
        }

        // Lightning reflection
        streetCol += vec3(0.1, 0.1, 0.15) * flash * wetness;

        col = streetCol;
    }

    // ----- Rain layers (3 depth layers) -----
    for (int layer = 0; layer < 3; layer++) {
        float fl = float(layer);
        float speed = 10.0 + fl * 6.0;
        float density = 60.0 + fl * 50.0;
        float width = 0.0015 - fl * 0.0003;
        float alpha = 0.06 - fl * 0.015;
        float angle = 0.08 + fl * 0.02;

        for (int i = 0; i < 3; i++) {
            float fi = float(i);
            vec2 rainUV = uv;
            rainUV.x += fi * 0.33 / density;
            rainUV = vec2(rainUV.x * density, rainUV.y + t * speed + fi * 100.0);

            float cellX = floor(rainUV.x);
            float cellY = floor(rainUV.y);
            float offsetX = hash(vec2(cellX, fl + fi * 10.0)) * 0.8;
            float dropLen = 0.1 + hash(vec2(cellX, cellY + fl)) * 0.25;

            float dropX = fract(rainUV.x) - offsetX;
            float dropY = fract(rainUV.y);

            // Angled drop
            float dx = dropX - dropY * angle;
            float drop = smoothstep(width, 0.0, abs(dx))
                       * step(0.0, dropY) * step(dropY, dropLen);

            col += vec3(0.35, 0.4, 0.5) * drop * alpha;
        }
    }

    // ----- Atmospheric mist -----
    float mist = fbm(vec2(uv.x * 3.0 + t * 0.03, uv.y * 2.0), 4);
    col += vec3(0.02, 0.02, 0.035) * mist * 0.1;

    // ----- Post -----
    col *= vignette(v_uv, 0.5);
    col = aces(col * 1.1);
    col += grain(v_uv, t);

    gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;
