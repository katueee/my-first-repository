/**
 * AudioEngine - Web Audio API based ambient sound generator
 * Generates procedural ambient sounds without external audio files
 */
class AudioEngine {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.mainGain = null;
        this.bgmGain = null;
        this.nodes = [];
        this.isPlaying = false;
        this.currentScene = null;
        this.fadeInterval = null;
    }

    init() {
        if (this.ctx) return;
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);

        this.mainGain = this.ctx.createGain();
        this.mainGain.gain.value = 0.7;
        this.mainGain.connect(this.masterGain);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.3;
        this.bgmGain.connect(this.masterGain);
    }

    cleanup() {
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

        switch(scene) {
            case 'campfire': this.playCampfire(); break;
            case 'ocean': this.playOcean(); break;
            case 'forest': this.playForest(); break;
            case 'rain': this.playRain(); break;
        }
        this.playBgmDrone(scene);
    }

    stop() {
        this.isPlaying = false;
        if (this.masterGain) {
            this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5);
            setTimeout(() => {
                this.cleanup();
                if (this.masterGain) this.masterGain.gain.value = 1;
            }, 2000);
        }
    }

    setMainVolume(v) {
        if (this.mainGain) this.mainGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1);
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
        clearInterval(this.fadeInterval);
        this.fadeInterval = setInterval(() => {
            step++;
            const vol = startVol * (1 - step / steps);
            this.masterGain.gain.value = Math.max(0, vol);
            if (step >= steps) {
                clearInterval(this.fadeInterval);
                this.stop();
                this.masterGain.gain.value = 1;
            }
        }, interval);
    }

    // ===== Campfire =====
    playCampfire() {
        // Brown noise base (fire roar)
        this.createFilteredNoise('brown', 200, 'lowpass', 8, this.mainGain, 0.5);
        // Mid crackle layer
        this.createFilteredNoise('white', 3000, 'bandpass', 2, this.mainGain, 0.08);
        // High crackle
        this.createFilteredNoise('white', 6000, 'bandpass', 4, this.mainGain, 0.03);
        // Modulate crackling
        this.createCrackleModulation();
    }

    createCrackleModulation() {
        const mod = this.ctx.createOscillator();
        const modGain = this.ctx.createGain();
        mod.frequency.value = 0.3;
        mod.type = 'sine';
        modGain.gain.value = 0.15;
        mod.connect(modGain);
        modGain.connect(this.mainGain.gain);
        mod.start();
        this.nodes.push(mod);

        // Random pops
        this.schedulePops();
    }

    schedulePops() {
        if (!this.isPlaying || this.currentScene !== 'campfire') return;
        const delay = 0.5 + Math.random() * 3;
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
        gain.gain.value = 0.1 + Math.random() * 0.15;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.mainGain);
        source.start();
        this.nodes.push(source);
    }

    // ===== Ocean =====
    playOcean() {
        // Deep ocean rumble
        this.createFilteredNoise('brown', 120, 'lowpass', 4, this.mainGain, 0.4);
        // Surf wash
        this.createFilteredNoise('pink', 800, 'lowpass', 2, this.mainGain, 0.2);
        // Wave cycling modulation
        this.createWaveModulation();
    }

    createWaveModulation() {
        // Slow wave cycle
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.08; // ~12 sec wave cycle
        lfo.type = 'sine';
        lfoGain.gain.value = 0.25;
        lfo.connect(lfoGain);
        lfoGain.connect(this.mainGain.gain);
        lfo.start();
        this.nodes.push(lfo);

        // Secondary wave
        const lfo2 = this.ctx.createOscillator();
        const lfo2Gain = this.ctx.createGain();
        lfo2.frequency.value = 0.05;
        lfo2.type = 'sine';
        lfo2Gain.gain.value = 0.15;
        lfo2.connect(lfo2Gain);
        lfo2Gain.connect(this.mainGain.gain);
        lfo2.start();
        this.nodes.push(lfo2);
    }

    // ===== Forest =====
    playForest() {
        // Wind through leaves
        this.createFilteredNoise('pink', 600, 'lowpass', 1, this.mainGain, 0.15);
        // Rustling
        this.createFilteredNoise('white', 4000, 'bandpass', 3, this.mainGain, 0.04);
        // Wind modulation
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.15;
        lfo.type = 'sine';
        lfoGain.gain.value = 0.08;
        lfo.connect(lfoGain);
        lfoGain.connect(this.mainGain.gain);
        lfo.start();
        this.nodes.push(lfo);
        // Bird chirps
        this.scheduleBirds();
    }

    scheduleBirds() {
        if (!this.isPlaying || this.currentScene !== 'forest') return;
        const delay = 3 + Math.random() * 8;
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
        osc.connect(gain);
        gain.connect(this.mainGain);
        const now = this.ctx.currentTime;
        const chirpCount = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < chirpCount; i++) {
            const t = now + i * 0.15;
            gain.gain.setValueAtTime(0, t);
            gain.gain.linearRampToValueAtTime(0.06, t + 0.03);
            gain.gain.linearRampToValueAtTime(0, t + 0.1);
            osc.frequency.setValueAtTime(baseFreq + Math.random() * 500, t);
        }
        osc.start(now);
        osc.stop(now + chirpCount * 0.15 + 0.2);
        this.nodes.push(osc);
    }

    // ===== Rain =====
    playRain() {
        // Heavy rain base
        this.createFilteredNoise('white', 2000, 'lowpass', 1, this.mainGain, 0.3);
        // Rain detail
        this.createFilteredNoise('pink', 5000, 'bandpass', 2, this.mainGain, 0.1);
        // Low rumble (distant thunder ambience)
        this.createFilteredNoise('brown', 80, 'lowpass', 4, this.mainGain, 0.15);
        // Subtle modulation
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.1;
        lfo.type = 'sine';
        lfoGain.gain.value = 0.06;
        lfo.connect(lfoGain);
        lfoGain.connect(this.mainGain.gain);
        lfo.start();
        this.nodes.push(lfo);
        // Occasional thunder
        this.scheduleThunder();
    }

    scheduleThunder() {
        if (!this.isPlaying || this.currentScene !== 'rain') return;
        const delay = 15 + Math.random() * 30;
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
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            const t = i / this.ctx.sampleRate;
            const env = Math.exp(-t * 1.5) * (0.5 + 0.5 * Math.sin(t * 3));
            data[i] = (Math.random() * 2 - 1) * env;
        }
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 150;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.25;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.mainGain);
        source.start();
        this.nodes.push(source);
    }

    // ===== BGM Drone =====
    playBgmDrone(scene) {
        const notes = {
            campfire: [110, 165, 220],     // A2 chord
            ocean: [130.81, 196, 261.63],   // C3 chord
            forest: [146.83, 220, 293.66],  // D3 chord
            rain: [123.47, 185.00, 246.94]  // B2 chord
        };
        const freqs = notes[scene] || notes.campfire;
        freqs.forEach(freq => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = freq;
            const gain = this.ctx.createGain();
            gain.gain.value = 0.06;
            // Slow detuning for warmth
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
}
