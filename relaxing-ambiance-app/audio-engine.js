/**
 * AudioEngine - Hybrid audio: high-quality MP3 nature sounds + procedural layers
 * Uses <audio> elements for MP3 (works with file:// and http://)
 * Web Audio API for procedural accent layers and BGM drone
 */
class AudioEngine {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.layerGain = null;      // Procedural accent layers
        this.bgmGain = null;        // BGM drone
        this.nodes = [];
        this.isPlaying = false;
        this.currentScene = null;
        this.fadeInterval = null;

        // MP3 via <audio> elements (works with file:// protocol)
        this.audioElements = {};
        this.mp3Volume = 0.7;
        this.MP3_FILES = {
            campfire: 'sounds/campfire.mp3',
            ocean:    'sounds/ocean.mp3',
            forest:   'sounds/forest.mp3',
            rain:     'sounds/rain.mp3',
        };
        this.mp3Loaded = {};

        // Pre-create <audio> elements
        for (const [scene, src] of Object.entries(this.MP3_FILES)) {
            const audio = new Audio();
            audio.loop = true;
            audio.preload = 'auto';
            audio.volume = 0;
            audio.src = src;
            // Track load status
            audio.addEventListener('canplaythrough', () => {
                this.mp3Loaded[scene] = true;
            }, { once: true });
            audio.addEventListener('error', () => {
                console.warn(`MP3 load failed for ${scene}: ${src}`);
                this.mp3Loaded[scene] = false;
            }, { once: true });
            this.audioElements[scene] = audio;
        }
    }

    init() {
        if (this.ctx) return;
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();

        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);

        // Procedural accent layer (default 25%)
        this.layerGain = this.ctx.createGain();
        this.layerGain.gain.value = 0.25;
        this.layerGain.connect(this.masterGain);

        // BGM drone (default 30%)
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.3;
        this.bgmGain.connect(this.masterGain);
    }

    cleanup() {
        // Stop all <audio> elements
        for (const audio of Object.values(this.audioElements)) {
            audio.pause();
            audio.currentTime = 0;
            audio.volume = 0;
        }
        // Stop procedural nodes
        this.nodes.forEach(n => {
            try { n.stop(); } catch(e) {}
            try { n.disconnect(); } catch(e) {}
        });
        this.nodes = [];
    }

    play(scene) {
        this.init();
        if (this.ctx.state === 'suspended') this.ctx.resume();
        this.cleanup();
        this.currentScene = scene;
        this.isPlaying = true;

        // 1) Start MP3 nature sound via <audio> element
        this.playMP3(scene);

        // 2) Procedural accent layers on top
        switch(scene) {
            case 'campfire': this.layerCampfire(); break;
            case 'ocean':    this.layerOcean(); break;
            case 'forest':   this.layerForest(); break;
            case 'rain':     this.layerRain(); break;
        }

        // 3) BGM drone
        this.playBgmDrone(scene);
    }

    stop() {
        this.isPlaying = false;
        // Fade out <audio>
        for (const audio of Object.values(this.audioElements)) {
            this._fadeAudioElement(audio, 0, 0.5);
        }
        if (this.masterGain) {
            this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5);
            setTimeout(() => {
                this.cleanup();
                if (this.masterGain) this.masterGain.gain.value = 1;
            }, 2000);
        }
    }

    setMainVolume(v) {
        // MP3 <audio> element volume
        this.mp3Volume = v;
        const audio = this.audioElements[this.currentScene];
        if (audio && !audio.paused) {
            audio.volume = Math.min(1, v);
        }
        // Procedural layers
        if (this.layerGain) this.layerGain.gain.setTargetAtTime(v * 0.35, this.ctx.currentTime, 0.1);
    }

    setBgmVolume(v) {
        if (this.bgmGain) this.bgmGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1);
    }

    fadeOut(duration) {
        if (!this.masterGain) return;
        const steps = 60;
        const interval = (duration * 1000) / steps;
        let step = 0;
        const startVol = this.masterGain.gain.value;
        const startMp3Vol = this.mp3Volume;
        clearInterval(this.fadeInterval);
        this.fadeInterval = setInterval(() => {
            step++;
            const t = 1 - step / steps;
            // Fade Web Audio
            this.masterGain.gain.value = Math.max(0, startVol * t);
            // Fade MP3 <audio> elements
            for (const audio of Object.values(this.audioElements)) {
                if (!audio.paused) audio.volume = Math.max(0, startMp3Vol * t);
            }
            if (step >= steps) {
                clearInterval(this.fadeInterval);
                this.stop();
                this.masterGain.gain.value = 1;
            }
        }, interval);
    }

    // ===== MP3 Playback via <audio> element =====
    playMP3(scene) {
        const audio = this.audioElements[scene];
        if (!audio) return;

        // Fade in from 0
        audio.volume = 0;
        audio.currentTime = 0;
        const playPromise = audio.play();
        if (playPromise) {
            playPromise.then(() => {
                this._fadeAudioElement(audio, this.mp3Volume, 1.5);
            }).catch(e => {
                console.warn('MP3 play failed, using procedural fallback:', e);
                if (this.layerGain) this.layerGain.gain.value = 0.7;
                this.playProceduralFallback(scene);
            });
        }
    }

    // Smooth volume fade for <audio> element
    _fadeAudioElement(audio, targetVol, durationSec) {
        const steps = Math.max(1, Math.floor(durationSec * 30));
        const interval = (durationSec * 1000) / steps;
        const startVol = audio.volume;
        let step = 0;
        const timer = setInterval(() => {
            step++;
            audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * (step / steps)));
            if (step >= steps) {
                clearInterval(timer);
                if (targetVol === 0) {
                    audio.pause();
                    audio.currentTime = 0;
                }
            }
        }, interval);
    }

    // Fallback: procedural-only if MP3 fails
    playProceduralFallback(scene) {
        switch(scene) {
            case 'campfire':
                this.createFilteredNoise('brown', 200, 'lowpass', 8, this.layerGain, 0.5);
                this.createFilteredNoise('white', 3000, 'bandpass', 2, this.layerGain, 0.08);
                this.createFilteredNoise('white', 6000, 'bandpass', 4, this.layerGain, 0.03);
                break;
            case 'ocean':
                this.createFilteredNoise('brown', 120, 'lowpass', 4, this.layerGain, 0.4);
                this.createFilteredNoise('pink', 800, 'lowpass', 2, this.layerGain, 0.2);
                break;
            case 'forest':
                this.createFilteredNoise('pink', 600, 'lowpass', 1, this.layerGain, 0.15);
                this.createFilteredNoise('white', 4000, 'bandpass', 3, this.layerGain, 0.04);
                break;
            case 'rain':
                this.createFilteredNoise('white', 2000, 'lowpass', 1, this.layerGain, 0.3);
                this.createFilteredNoise('pink', 5000, 'bandpass', 2, this.layerGain, 0.1);
                this.createFilteredNoise('brown', 80, 'lowpass', 4, this.layerGain, 0.15);
                break;
        }
    }

    // ===== Procedural Accent Layers =====
    // These add live, non-repetitive detail on top of the MP3 bed

    // --- Campfire: random crackling pops ---
    layerCampfire() {
        // Subtle crackle modulation
        const mod = this.ctx.createOscillator();
        const modGain = this.ctx.createGain();
        mod.frequency.value = 0.3;
        mod.type = 'sine';
        modGain.gain.value = 0.08;
        mod.connect(modGain);
        modGain.connect(this.layerGain.gain);
        mod.start();
        this.nodes.push(mod);

        this.schedulePops();
    }

    schedulePops() {
        if (!this.isPlaying || this.currentScene !== 'campfire') return;
        const delay = 0.8 + Math.random() * 4;
        setTimeout(() => {
            if (!this.isPlaying || this.currentScene !== 'campfire') return;
            this.createPop();
            this.schedulePops();
        }, delay * 1000);
    }

    createPop() {
        if (!this.ctx) return;
        const bufferSize = this.ctx.sampleRate * 0.05;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.15));
        }
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 2000 + Math.random() * 4000;
        filter.Q.value = 1;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.06 + Math.random() * 0.08;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.layerGain);
        source.start();
        this.nodes.push(source);
    }

    // --- Ocean: wave cycle modulation ---
    layerOcean() {
        // Slow wave cycle adds movement to the MP3 bed
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.08;
        lfo.type = 'sine';
        lfoGain.gain.value = 0.12;
        lfo.connect(lfoGain);
        lfoGain.connect(this.mainGain.gain);
        lfo.start();
        this.nodes.push(lfo);

        // Faint high-frequency foam detail
        this.createFilteredNoise('white', 6000, 'highpass', 1, this.layerGain, 0.03);
    }

    // --- Forest: bird chirps ---
    layerForest() {
        // Gentle wind modulation
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.12;
        lfo.type = 'sine';
        lfoGain.gain.value = 0.05;
        lfo.connect(lfoGain);
        lfoGain.connect(this.mainGain.gain);
        lfo.start();
        this.nodes.push(lfo);

        this.scheduleBirds();
    }

    scheduleBirds() {
        if (!this.isPlaying || this.currentScene !== 'forest') return;
        const delay = 4 + Math.random() * 10;
        setTimeout(() => {
            if (!this.isPlaying || this.currentScene !== 'forest') return;
            this.createBirdChirp();
            this.scheduleBirds();
        }, delay * 1000);
    }

    createBirdChirp() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const baseFreq = 2000 + Math.random() * 2000;
        osc.frequency.value = baseFreq;
        osc.type = 'sine';
        gain.gain.value = 0;

        // Stereo pan for spatial feel
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = (Math.random() - 0.5) * 1.6;

        osc.connect(gain);
        gain.connect(panner);
        panner.connect(this.layerGain);

        const now = this.ctx.currentTime;
        const chirpCount = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < chirpCount; i++) {
            const t = now + i * 0.15;
            gain.gain.setValueAtTime(0, t);
            gain.gain.linearRampToValueAtTime(0.05, t + 0.03);
            gain.gain.linearRampToValueAtTime(0, t + 0.1);
            osc.frequency.setValueAtTime(baseFreq + Math.random() * 500, t);
        }
        osc.start(now);
        osc.stop(now + chirpCount * 0.15 + 0.2);
        this.nodes.push(osc);
    }

    // --- Rain: occasional thunder ---
    layerRain() {
        // Subtle intensity modulation
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.07;
        lfo.type = 'sine';
        lfoGain.gain.value = 0.04;
        lfo.connect(lfoGain);
        lfoGain.connect(this.mainGain.gain);
        lfo.start();
        this.nodes.push(lfo);

        this.scheduleThunder();
    }

    scheduleThunder() {
        if (!this.isPlaying || this.currentScene !== 'rain') return;
        const delay = 20 + Math.random() * 40;
        setTimeout(() => {
            if (!this.isPlaying || this.currentScene !== 'rain') return;
            this.createThunder();
            this.scheduleThunder();
        }, delay * 1000);
    }

    createThunder() {
        if (!this.ctx) return;
        const duration = 2 + Math.random() * 2;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);

        // Stereo thunder
        for (let ch = 0; ch < 2; ch++) {
            const data = buffer.getChannelData(ch);
            for (let i = 0; i < bufferSize; i++) {
                const t = i / this.ctx.sampleRate;
                const env = Math.exp(-t * 1.5) * (0.5 + 0.5 * Math.sin(t * 3));
                data[i] = (Math.random() * 2 - 1) * env;
            }
        }

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 150;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.2;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.layerGain);
        source.start();
        this.nodes.push(source);
    }

    // ===== BGM Drone =====
    playBgmDrone(scene) {
        const notes = {
            campfire: [110, 165, 220],
            ocean:    [130.81, 196, 261.63],
            forest:   [146.83, 220, 293.66],
            rain:     [123.47, 185.00, 246.94]
        };
        const freqs = notes[scene] || notes.campfire;
        freqs.forEach(freq => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = freq;
            const gain = this.ctx.createGain();
            gain.gain.value = 0.06;
            const lfo = this.ctx.createOscillator();
            const lfoGain = this.ctx.createGain();
            lfo.frequency.value = 0.05 + Math.random() * 0.05;
            lfoGain.gain.value = 1;
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);
            osc.connect(gain);
            gain.connect(this.bgmGain);
            osc.start();
            lfo.start();
            this.nodes.push(osc, lfo);
        });
    }

    // ===== Utility =====
    createFilteredNoise(type, freq, filterType, Q, dest, vol) {
        const bufferSize = this.ctx.sampleRate * 4;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);

        if (type === 'white') {
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        } else if (type === 'pink') {
            let b0=0, b1=0, b2=0, b3=0, b4=0, b5=0, b6=0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                b0 = 0.99886*b0 + white*0.0555179;
                b1 = 0.99332*b1 + white*0.0750759;
                b2 = 0.96900*b2 + white*0.1538520;
                b3 = 0.86650*b3 + white*0.3104856;
                b4 = 0.55000*b4 + white*0.5329522;
                b5 = -0.7616*b5 - white*0.0168980;
                data[i] = (b0+b1+b2+b3+b4+b5+b6+white*0.5362) * 0.11;
                b6 = white * 0.115926;
            }
        } else { // brown
            let last = 0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                last = (last + (0.02 * white)) / 1.02;
                data[i] = last * 3.5;
            }
        }

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.value = freq;
        filter.Q.value = Q;

        const gain = this.ctx.createGain();
        gain.gain.value = vol;

        source.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        source.start();
        this.nodes.push(source);
    }

    // Preload all MP3 files for instant scene switching
    preloadAll() {
        for (const audio of Object.values(this.audioElements)) {
            audio.load();
        }
    }
}
