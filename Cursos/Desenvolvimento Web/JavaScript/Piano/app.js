const altNames = {
    'C#2': 'Db2',
    'D#2': 'Eb2',
    'F#2': 'Gb2',
    'G#2': 'Ab2',
    'A#2': 'Bb2',
    'C#3': 'Db3',
    'D#3': 'Eb3',
    'F#3': 'Gb3',
    'G#3': 'Ab3',
    'A#3': 'Bb3',
    'C#4': 'Db4',
    'D#4': 'Eb4',
    'F#4': 'Gb4',
    'G#4': 'Ab4',
    'A#4': 'Bb4',
    'C#5': 'Db5',
    'D#5': 'Eb5',
    'F#5': 'Gb5',
    'G#5': 'Ab5',
    'A#5': 'Bb5',
    'C#6': 'Db6',
    'D#6': 'Eb6',
    'F#6': 'Gb6',
    'G#6': 'Ab6',
    'A#6': 'Bb6',
};

const notes = [
    'C2', 'C#2', 'D2', 'D#2', 'E2', 'F2', 'F#2', 'G2', 'G#2', 'A2', 'A#2', 'B2',  // Oitava 1
    'C3', 'C#3', 'D3', 'D#3', 'E3', 'F3', 'F#3', 'G3', 'G#3', 'A3', 'A#3', 'B3',  // Oitava 2
    'C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4',  // Oitava 3
    'C5', 'C#5', 'D5', 'D#5', 'E5', 'F5', 'F#5', 'G5', 'G#5', 'A5', 'A#5', 'B5',  // Oitava 4
    'C6', 'C#6', 'D6', 'D#6', 'E6', 'F6', 'F#6', 'G6', 'G#6', 'A6', 'A#6', 'B6',  // Oitava 5
    'C7',                                                                         // Oitava 6
];

const noteToSyllableMap = {
    'C': 'Do',
    'D': 'Re',
    'E': 'Mi',
    'F': 'Fa',
    'G': 'Sol',
    'A': 'La',
    'B': 'Si'
};

const keyToNoteMap = {
    '1': 'C2', 'shift+!': 'C#2', '2': 'D2', 'shift+@': 'D#2',
    '3': 'E2', '4': 'F2', 'shift+$': 'F#2', '5': 'G2', 'shift+%': 'G#2',
    '6': 'A2', 'shift+&': 'A#2', '7': 'B2', '8': 'C3', 'shift+*': 'C#3',
    '9': 'D3', 'shift+(': 'D#3', '0': 'E3', 'q': 'F3', 'shift+q': 'F#3',
    'w': 'G3', 'shift+w': 'G#3', 'e': 'A3', 'shift+e': 'A#3', 'r': 'B3',
    't': 'C4', 'shift+t': 'C#4', 'y': 'D4', 'shift+y': 'D#4', 'u': 'E4',
    'i': 'F4', 'shift+i': 'F#4', 'o': 'G4', 'shift+o': 'G#4', 'p': 'A4',
    'shift+p': 'A#4', 'a': 'B4', 's': 'C5', 'shift+s': 'C#5', 'd': 'D5',
    'shift+d': 'D#5', 'f': 'E5', 'g': 'F5', 'shift+g': 'F#5', 'h': 'G5',
    'shift+h': 'G#5', 'j': 'A5', 'shift+j': 'A#5', 'k': 'B5', 'l': 'C6',
    'shift+l': 'C#6', 'z': 'D6', 'shift+z': 'D#6', 'x': 'E6', 'c': 'F6',
    'shift+c': 'F#6', 'v': 'G6', 'shift+v': 'G#6', 'b': 'A6', 'shift+b': 
    'A#6', 'n': 'B6', 'm': 'C7'
};

const scaleMap = {
    'C_Major': ['C2','C3','C4','C5','C6','C7'], // Notas em C Major
    'A_minor': ['A2','A3','A4','A5','A6'], // Notas em A Minor
    'G_Major': ['F#2', 'G2', 'F#3', 'G3', 'F#4', 'G4', 'F#5', 'G5', 'F#6', 'G6'], // Notas em G Major, incluindo F#
    'E_minor': ['E2','F#2', 'E3', 'F#3', 'E4', 'F#4', 'E5', 'F#5', 'E6', 'F#6']
};

const metro = new Audio('sound/metro.mp3');
metro.loop = true; // Configura para rodar em loop

let isPlaying = false;
let recordingTimers = [];

function stopPlayback() {
    // Interrompe a reprodução
    isPlaying = false;

    // Limpa o destaque
    document.querySelectorAll('#melody-list span').forEach(span => {
        span.classList.remove('highlight-melody');
    });

    // Resetar a barra de progresso e esconder
    document.getElementById('progress-bar').style.width = '0%';
    document.getElementById('progress-container').style.display = 'none';
    recordingStatus.style.display = 'none';

    // Limpa todos os timers para parar imediatamente a execução
    recordingTimers.forEach(timerId => clearTimeout(timerId));
    recordingTimers = []; // Resetar a lista de timers

    // Reabilitar os controles da interface
    enablePianoKeys();
    document.getElementById('start-recording-btn').disabled = false;
    document.getElementById('stop-recording-btn').disabled = false;
    document.getElementById('play-recording-btn').disabled = false;
    document.getElementById('export-json-btn').disabled = false;
    document.getElementById('importButton').disabled = false;
    document.getElementById('play-music').disabled = false;
    document.getElementById('stop-playback-btn').disabled = true;
}

// =====================================================================
//  MOTOR DE SÍNTESE DE PIANO (Web Audio API) — sem arquivos de áudio
//  Síntese aditiva com: parciais levemente inarmônicos (como cordas reais),
//  2 cordas desafinadas nos primeiros parciais (batimento/"chorus" natural),
//  decaimento em dois estágios, ruído do martelo, filtro que escurece com o
//  tempo, compressor e uma reverberação leve de sala.
// =====================================================================
const IS_IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IS_MOBILE = IS_IOS || /Android/i.test(navigator.userAgent) || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

// Celular usa os arquivos mp3 (sound/<nota>.mp3); computador usa a síntese.
// Para forçar um modo, troque por true (mp3) ou false (síntese).
const USE_SAMPLES = IS_MOBILE;

let audioContext = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });

// Parâmetros para ajustar o timbre de ouvido
const PIANO = {
    level: 0.22,        // volume geral de cada nota
    decayLow: 5.0,      // constante de decaimento (s) das notas graves
    decayHigh: 0.9,     // constante de decaimento (s) das notas agudas
    brightness: 1.0,    // brilho (multiplica a frequência de corte do filtro)
    hammerNoise: 0.07,  // intensidade do "toc" do martelo
    reverb: 0.18,       // quantidade de reverb (0 = seco)
    maxVoices: IS_MOBILE ? 16 : 28   // limite de notas simultâneas (menos no celular)
};

// Cadeia de saída: vozes -> masterGain -> compressor -> saída (+ reverb)
const masterGain = audioContext.createGain();
const compressor = audioContext.createDynamicsCompressor();
compressor.threshold.value = -20;
compressor.knee.value = 30;
compressor.ratio.value = 3;
compressor.attack.value = 0.01;
compressor.release.value = 0.25;
// Limitador suave (tanh): nunca estoura/distorce de forma áspera, mesmo com muitas notas
const softClip = audioContext.createWaveShaper();
(() => {
    const n = 2048, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * 2 - 1;
        curve[i] = Math.tanh(1.5 * x) / 1.5;
    }
    softClip.curve = curve;
    softClip.oversample = '2x';
})();
softClip.connect(audioContext.destination);
masterGain.connect(compressor);
compressor.connect(softClip);

function makeImpulseResponse(seconds) {
    const rate = audioContext.sampleRate;
    const len = Math.floor(rate * seconds);
    const ir = audioContext.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
        const d = ir.getChannelData(c);
        let lp = 0;
        for (let i = 0; i < len; i++) {
            const env = Math.pow(1 - i / len, 3);
            lp += ((Math.random() * 2 - 1) - lp) * 0.35; // escurece as altas frequências
            d[i] = lp * env;
        }
    }
    return ir;
}
if (!USE_SAMPLES) {   // o reverb só é usado na síntese
    const reverb = audioContext.createConvolver();
    const reverbGain = audioContext.createGain();
    reverb.buffer = makeImpulseResponse(IS_MOBILE ? 0.8 : 1.8);
    reverbGain.gain.value = PIANO.reverb;
    compressor.connect(reverb);
    reverb.connect(reverbGain);
    reverbGain.connect(softClip);
}

// Ruído usado no ataque do martelo
const noiseBuffer = (() => {
    const len = Math.floor(audioContext.sampleRate * 0.6);
    const buf = audioContext.createBuffer(1, len, audioContext.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
})();

// ---- Áudio no celular ------------------------------------------------
// 1) O navegador só libera o áudio depois de um gesto (no iOS, de preferência touchend/click).
// 2) No iPhone, o botão de silencioso muda mudo o Web Audio, a menos que a sessão seja "playback".
// 3) O contexto pode ser suspenso/interrompido (trocar de app, ligação, bloquear a tela),
//    por isso os ouvintes ficam sempre ativos e retomam o áudio quando preciso.
let silentEl = null;
function makeSilentWavUrl() {
    const sr = 8000, n = sr / 2;
    const buf = new ArrayBuffer(44 + n * 2);
    const v = new DataView(buf);
    const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    w(36, 'data'); v.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}
const unlockEvents = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
function unlockAudio() {
    if (navigator.audioSession) {
        try { navigator.audioSession.type = 'playback'; } catch (e) {}
    } else if (IS_IOS && !silentEl) {
        // iOS antigo: tocar um <audio> mudo faz o Web Audio ignorar o botão de silencioso
        silentEl = new Audio(makeSilentWavUrl());
        silentEl.loop = true;
        silentEl.play().catch(() => {});
    }
    if (audioContext.state !== 'running') {
        audioContext.resume();
        const b = audioContext.createBuffer(1, 1, 22050);
        const s = audioContext.createBufferSource();
        s.buffer = b;
        s.connect(audioContext.destination);
        s.start(0);
    }
}
unlockEvents.forEach(ev => window.addEventListener(ev, unlockAudio, { passive: true }));
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && audioContext.state !== 'running') audioContext.resume();
});

const NOTE_INDEX = { 'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11 };
function noteToMidi(note) {
    const m = note.match(/^([A-G]#?)(\d)$/);
    return (parseInt(m[2], 10) + 1) * 12 + NOTE_INDEX[m[1]];   // C4 = 60
}

const voices = [];          // vozes ativas (inclui as que estão apenas "apagando")
const heldCount = {};       // quantas vozes seguradas por nota (para o destaque da tecla)

// ---- Modo mp3 (celular) ------------------------------------------------
const bufferCache = {};   // nota -> AudioBuffer decodificado

function decodeAudio(arrayBuffer) {
    // funciona com a versão antiga (callback) e a nova (Promise) do decodeAudioData
    return new Promise((resolve, reject) => {
        const p = audioContext.decodeAudioData(arrayBuffer, resolve, reject);
        if (p && p.catch) p.catch(reject);
    });
}

async function preloadAudioBuffers() {
    await Promise.all(notes.map(async (note) => {
        const actualNote = altNames[note] || note;
        try {
            const response = await fetch(`sound/${actualNote}.mp3`);
            bufferCache[note] = await decodeAudio(await response.arrayBuffer());
        } catch (e) {
            console.error(`Falha ao carregar o áudio da nota ${note}`, e);
        }
    }));
    document.getElementById('piano-container').style.display = 'flex';
    document.getElementById('pianoMessage').style.display = 'none';
}

function createSampleVoice(note) {
    const voice = { note, pos: 0, out: null, oscs: [], released: false, off: false, entry: null, timer: null, sample: true };
    const buffer = bufferCache[note];
    if (!buffer) return voice;   // ainda carregando: fica em silêncio

    const out = audioContext.createGain();
    out.connect(masterGain);
    const src = audioContext.createBufferSource();
    src.buffer = buffer;
    src.connect(out);
    voice.out = out;
    voice.oscs = [src];
    src.onended = () => {
        try { out.disconnect(); } catch (e) {}
        const i = voices.indexOf(voice);
        if (i >= 0) voices.splice(i, 1);
    };
    src.start(0);
    voices.push(voice);
    return voice;
}

function createVoice(note, velocity) {
    if (USE_SAMPLES) return createSampleVoice(note);
    const ctx = audioContext;

    // Rouba a voz mais antiga se passar do limite
    const live = voices.filter(v => !v.released);
    if (live.length >= PIANO.maxVoices) releaseVoice(live[0], true);

    const t0 = ctx.currentTime + 0.003;
    const midi = noteToMidi(note);
    const f0 = 440 * Math.pow(2, (midi - 69) / 12);
    const pos = Math.min(1, Math.max(0, (midi - 36) / 60));          // 0 = grave (C2) ... 1 = agudo (C7)
    const B = Math.min(0.02, 1e-4 * Math.pow(2, (midi - 40) / 10));   // inarmonicidade da corda

    const out = ctx.createGain();
    out.connect(masterGain);

    // Filtro passa-baixas: nota brilhante no ataque que vai escurecendo
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.4;
    const cutStart = Math.min(18000, (1500 + f0 * (4 + velocity * 10)) * PIANO.brightness);
    const cutEnd = Math.min(cutStart, Math.max(1200, f0 * 3));
    filter.frequency.setValueAtTime(cutStart, t0);
    filter.frequency.setTargetAtTime(cutEnd, t0 + 0.02, 1.4);
    filter.connect(out);

    // Parciais
    const nMax = Math.max(3, Math.round((10 - pos * 7) * (IS_MOBILE ? 0.65 : 1)));                            // 10 nos graves ... 3 nos agudos
    const tauSlow0 = PIANO.decayLow * Math.pow(PIANO.decayHigh / PIANO.decayLow, pos);
    const rolloff = 0.9 + (1 - velocity) * 0.9;                       // toque suave = menos harmônicos
    const partials = [];
    let norm = 0;
    for (let n = 1; n <= nMax; n++) {
        const f = n * f0 * Math.sqrt(1 + B * n * n);
        if (f > 16000 || f > ctx.sampleRate * 0.45) break;
        // martelo bate a ~13% da corda: alguns harmônicos ficam mais fracos
        let a = Math.pow(n, -rolloff) * (0.25 + 0.75 * Math.abs(Math.sin(Math.PI * n * 0.13)));
        if (n === 1) a *= 0.55 + 0.45 * Math.min(1, pos / 0.35);      // fundamental fraca nos graves
        partials.push({ n, f, a });
        norm += a * a;
    }
    norm = Math.sqrt(norm) || 1;

    const oscs = [];
    partials.forEach(({ n, f, a }) => {
        const strings = n <= 2 ? 2 : 1;
        const peak = (a / norm) * PIANO.level * Math.pow(velocity, 1.2) / strings;
        const tauSlow = tauSlow0 / (1 + 0.45 * (n - 1));              // agudos somem mais rápido
        const tauFast = Math.min(0.3, tauSlow * 0.15);
        const knee = tauFast * 2.5;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(peak, t0 + 0.008);
        g.gain.setTargetAtTime(peak * 0.4, t0 + 0.008, tauFast);                  // queda rápida inicial
        g.gain.setTargetAtTime(0, t0 + 0.008 + knee, tauSlow);                    // cauda longa
        g.connect(filter);

        for (let s = 0; s < strings; s++) {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = f;
            if (strings === 2) osc.detune.value = (s === 0 ? -1 : 1) * (0.5 + Math.random() * 0.7); // cents
            osc.connect(g);
            osc.start(t0);
            oscs.push(osc);
        }
    });

    // Ruído do martelo
    const ns = ctx.createBufferSource();
    ns.buffer = noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = Math.min(2500, 500 + f0 * 2);
    bp.Q.value = 0.7;
    const ng = ctx.createGain();
    const noiseAmp = PIANO.hammerNoise * velocity * (1 - 0.8 * pos);
    ng.gain.setValueAtTime(0, t0);
    ng.gain.linearRampToValueAtTime(noiseAmp, t0 + 0.003);
    ng.gain.setTargetAtTime(0, t0 + 0.003, 0.012);
    ns.connect(bp);
    bp.connect(ng);
    ng.connect(out);
    ns.start(t0, Math.random() * 0.4);
    ns.stop(t0 + 0.1);

    const voice = { note, pos, out, oscs, released: false, off: false, entry: null, timer: null };
    oscs[0].onended = () => {
        try { out.disconnect(); } catch (e) {}
        const i = voices.indexOf(voice);
        if (i >= 0) voices.splice(i, 1);
    };
    voice.timer = setTimeout(() => releaseVoice(voice), 30000);       // segurança
    voices.push(voice);
    return voice;
}

function releaseVoice(voice, fast = false) {
    if (voice.released) return;
    voice.released = true;
    if (voice.sample) {            // mp3: segue tocando até o fim; só corta rápido se for roubada
        if (fast && voice.out) {
            const t = audioContext.currentTime;
            voice.out.gain.setTargetAtTime(0, t, 0.03);
            try { voice.oscs[0].stop(t + 0.25); } catch (e) {}
        }
        return;
    }
    clearTimeout(voice.timer);
    const now = audioContext.currentTime;
    const tau = fast ? 0.03 : 0.06 + (1 - voice.pos) * 0.12;           // abafador: grave solta mais devagar
    voice.out.gain.setTargetAtTime(0, now, tau);
    const stopAt = now + tau * 10 + 0.05;
    voice.oscs.forEach(o => { try { o.stop(stopAt); } catch (e) {} });
}

// ---- API usada pelo resto do app ------------------------------------

// Começa a nota (fica soando enquanto a tecla estiver pressionada)
function noteOn(note, velocity = 0.8) {
    if (audioContext.state !== 'running') audioContext.resume();

    const volumeControl = document.getElementById('volume-control');
    const vol = parseFloat(volumeControl.value);
    masterGain.gain.setTargetAtTime(isNaN(vol) ? 1 : vol, audioContext.currentTime, 0.01);

    // leve humanização da dinâmica
    const v = Math.min(1, Math.max(0.2, velocity * (0.95 + Math.random() * 0.1)));
    const voice = createVoice(note, v);

    document.getElementById('last-note').innerHTML = note;
    heldCount[note] = (heldCount[note] || 0) + 1;
    const key = document.querySelector(`.key[data-note="${note}"]`);
    if (key) key.classList.add('pressed');

    if (isRecording) {
        voice.entry = { note: note, time: Date.now() - startTime };
        recording.push(voice.entry);
    }
    return voice;
}

// Solta a nota (o abafador cai)
function noteOff(voice) {
    if (!voice || voice.off) return;
    voice.off = true;
    releaseVoice(voice);

    heldCount[voice.note] = Math.max(0, (heldCount[voice.note] || 1) - 1);
    if (heldCount[voice.note] === 0) {
        const key = document.querySelector(`.key[data-note="${voice.note}"]`);
        if (key) key.classList.remove('pressed');
    }
    if (voice.entry) {
        voice.entry.duration = Math.max(30, (Date.now() - startTime) - voice.entry.time);
    }
}

// Toca uma nota por um tempo determinado (melodias, gravações)
function playNoteAudio(note, durationMs = 1200) {
    const voice = noteOn(note);
    setTimeout(() => noteOff(voice), durationMs);
    return voice;
}

window.addEventListener('load', () => {
    if (USE_SAMPLES) {
        // mostra "carregando" até decodificar os mp3
        document.getElementById('piano-container').style.display = 'none';
        document.getElementById('pianoMessage').style.display = 'block';
        preloadAudioBuffers();
    } else {
        document.getElementById('piano-container').style.display = 'flex';
        document.getElementById('pianoMessage').style.display = 'none';
    }
});

let recording = [];
let isRecording = false;
let startTime;

const recordingStatus = document.getElementById('recording-status');
const startRecordingBtn = document.getElementById('start-recording-btn');
const stopRecordingBtn = document.getElementById('stop-recording-btn');
const playRecordingBtn = document.getElementById('play-recording-btn');
stopRecordingBtn.disabled = true;

function startRecording() {
    recording = [];
    isRecording = true;
    startTime = Date.now();

    // Sinaliza na UI que está gravando
    recordingStatus.style.display = 'block';
    recordingStatus.textContent = 'Gravando...';
    startRecordingBtn.disabled = true;
    stopRecordingBtn.disabled = false;
    playRecordingBtn.disabled = true;
    document.getElementById('stop-playback-btn').disabled = true;
    document.getElementById('play-music').disabled = true;
    document.getElementById('export-json-btn').disabled = true;
    document.getElementById('importButton').disabled = true;

    console.log("Gravação iniciada...");
}

function stopRecording() {
    isRecording = false;

    // Sinaliza na UI que a gravação parou
    recordingStatus.style.display = 'none';
    startRecordingBtn.disabled = false;
    playRecordingBtn.disabled = false;
    document.getElementById('stop-playback-btn').disabled = false;
    document.getElementById('export-json-btn').disabled = false;
    document.getElementById('play-music').disabled = false;
    document.getElementById('importButton').disabled = false;

    console.log("Gravação finalizada:", recording);
}

function playRecording() {
    if (recording.length === 0) {
        alert("Nenhuma gravação disponível.");
        return;
    }

    isPlaying = true; // Iniciar reprodução
    const totalTime = recording[recording.length - 1].time;

    // Configuração inicial da interface
    recordingStatus.style.display = 'block';
    recordingStatus.textContent = 'Reproduzindo...';
    startRecordingBtn.disabled = true;
    stopRecordingBtn.disabled = true;
    playRecordingBtn.disabled = true;
    document.getElementById('export-json-btn').disabled = true;
    document.getElementById('importButton').disabled = true;
    document.getElementById('play-music').disabled = true;
    document.getElementById('stop-playback-btn').disabled = false;
    document.getElementById('progress-container').style.display = 'block';

    disablePianoKeys();

    recording.forEach((entry, index) => {
        const timerId = setTimeout(() => {
            if (!isPlaying) return; // Interrompe se a reprodução foi parada

            playNoteAudio(entry.note, entry.duration || 900);

            // Atualiza a barra de progresso
            const elapsedTime = entry.time;
            const progressPercent = (elapsedTime / totalTime) * 100;
            document.getElementById('progress-bar').style.width = progressPercent + '%';

            // Se for a última nota e ainda estiver em execução
            if (index === recording.length - 1 && isPlaying) {
                setTimeout(stop, 500); // Chama stop para redefinir a interface após o fim da gravação
                recordingStatus.style.display = 'none';
                startRecordingBtn.disabled = false;
                playRecordingBtn.disabled = false;
                document.getElementById('export-json-btn').disabled = false;
                document.getElementById('importButton').disabled = false;
                document.getElementById('play-music').disabled = false;
                document.getElementById('stop-playback-btn').disabled = true;
                enablePianoKeys();

                // Esconder a barra de progresso
                document.getElementById('progress-container').style.display = 'none';
                document.getElementById('progress-bar').style.width = '0%';  // Resetar a barra de progresso
            }
        }, entry.time);

        // Armazena o ID do timer
        recordingTimers.push(timerId);
    });
}

function exportRecordingAsJSON() {
    if (recording.length === 0) {
        alert("Nenhuma gravação disponível para exportação.");
        return;
    }

    // Converte a gravação em JSON
    const recordingJSON = JSON.stringify(recording, null, 2);

    // Cria um blob com os dados JSON
    const blob = new Blob([recordingJSON], { type: 'application/json' });

    // Cria um link para download
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'gravacao.json';

    // Adiciona e clica no link para iniciar o download
    document.body.appendChild(link);
    link.click();

    // Remove o link do DOM
    document.body.removeChild(link);
}

document.getElementById('importRecording').addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Usando FileReader para ler o conteúdo do arquivo
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const importedData = JSON.parse(e.target.result);
            
            // Verifica se o JSON tem o formato correto
            if (Array.isArray(importedData) && importedData.every(entry => entry.note && entry.time !== undefined)) {
                recording = importedData;  // Atualiza a gravação com o conteúdo importado
                alert("Gravação importada com sucesso!");
                updateMelodyList();  // Atualiza a lista de exibição se houver uma função para isso
            } else {
                alert("O arquivo JSON não está no formato correto.");
            }
        } catch (error) {
            console.error("Erro ao processar o arquivo JSON:", error);
            alert("Erro ao processar o arquivo. Verifique se ele está no formato JSON correto.");
        }

        // Reseta o valor do input para garantir que o evento "change" seja detectado na próxima vez
        event.target.value = '';
    };

    reader.readAsText(file);  // Lê o arquivo como texto
});

document.getElementById('importButton').addEventListener('click', () => {
    document.getElementById('importRecording').click();
});

startRecordingBtn.addEventListener('click', startRecording);
stopRecordingBtn.addEventListener('click', stopRecording);
playRecordingBtn.addEventListener('click', playRecording);
document.getElementById('export-json-btn').addEventListener('click', exportRecordingAsJSON);

function highlightKey(note) {
    const key = document.querySelector(`.key[data-note="${note}"]`);
    if (key) {
        key.classList.add('pressed');
        setTimeout(() => key.classList.remove('pressed'), 200);  // Remove o destaque após 200ms
    }
}

function createKey(note, isBlack) {
    const key = document.createElement('button');
    key.classList.add('key');
    if (isBlack) {
        key.classList.add('black');
    }

    key.setAttribute('data-note', note);
    key.style.touchAction = 'none';   // permite multitoque (acordes) sem rolar a página
    key.style.userSelect = 'none';
    key.style.webkitUserSelect = 'none';
    key.style.webkitTouchCallout = 'none';

    let voice = null;
    const release = () => {
        if (voice) { noteOff(voice); voice = null; }
    };
    key.addEventListener('pointerdown', (e) => {
        if (key.disabled) return;
        e.preventDefault();
        release();
        voice = noteOn(note, 0.8);
    });
    key.addEventListener('pointerup', release);
    key.addEventListener('pointercancel', release);
    key.addEventListener('pointerleave', release);
    key.addEventListener('contextmenu', (e) => e.preventDefault());
    // Ativação pelo teclado (Enter/Espaço com a tecla focada)
    key.addEventListener('click', (e) => {
        if (e.detail === 0) playNoteAudio(note, 600);
    });
    return key;
}

const heldByCode = {};  // tecla física (event.code) -> voz que está soando

function isTypingTarget(el) {
    if (!el) return false;
    if (el.tagName === 'TEXTAREA') return true;
    if (el.tagName === 'INPUT') {
        return !['checkbox', 'radio', 'range', 'button', 'file'].includes(el.type);
    }
    return false;
}

window.addEventListener('keydown', (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (isTypingTarget(document.activeElement)) return;
    if (heldByCode[event.code]) return;   // já está soando

    let key = event.key.toLowerCase();
    if (event.shiftKey) {
        key = 'shift+' + key;
    }

    const note = keyToNoteMap[key];
    if (note) {
        heldByCode[event.code] = noteOn(note);   // várias teclas = acorde
    }
});

// Solta a nota ao soltar a tecla física (independe do Shift ter sido solto antes)
window.addEventListener('keyup', (event) => {
    const voice = heldByCode[event.code];
    if (voice) {
        noteOff(voice);
        delete heldByCode[event.code];
    }
});

// Evita notas "presas" se a janela perder o foco
window.addEventListener('blur', () => {
    Object.keys(heldByCode).forEach(code => {
        noteOff(heldByCode[code]);
        delete heldByCode[code];
    });
});

const pianoContainer = document.getElementById('piano');

notes.forEach(note => {
    const isBlack = note.includes('#');  // Verifica se a nota é preta
    const key = createKey(note, isBlack);
    pianoContainer.appendChild(key);
});

async function playMusic(melody, delay) {
    // Iniciar reprodução
    isPlaying = true;

    // Desabilita os controles
    disablePianoKeys();
    document.getElementById('start-recording-btn').disabled = true;
    document.getElementById('stop-recording-btn').disabled = true;
    document.getElementById('play-recording-btn').disabled = true;
    document.getElementById('export-json-btn').disabled = true;
    document.getElementById('importButton').disabled = true;
    document.getElementById('play-music').disabled = true;
    document.getElementById('stop-playback-btn').disabled = false;

    for (let index = 0; index < melody.length && isPlaying; index++) {
        const element = melody[index];
        
        let currentSpan;
        if (Array.isArray(element)) {
            currentSpan = document.getElementById(`chord-${index}`);
        } else {
            currentSpan = document.getElementById(`note-${index}`);
        }

        // Remove o destaque de todos os outros spans
        document.querySelectorAll('#melody-list span').forEach(span => {
            span.classList.remove('highlight-melody');
        });

        // Adiciona o destaque ao item atual
        currentSpan.classList.add('highlight-melody');

        // Toca a nota ou acorde, se ainda estiver em execução
        const hold = Math.max(delay * 1.2, 500);  // quanto tempo a nota é segurada
        if (Array.isArray(element)) {
            playChordAudio(element, hold);
        } else {
            playNoteAudio(element, hold);
        }
        
        // Aguardar o tempo de delay antes de tocar a próxima nota/acorde
        await new Promise(resolve => setTimeout(resolve, delay));
    }

    stopPlayback(); // Limpa a interface após a reprodução completa
}

document.getElementById('show-shortcuts').addEventListener('change', (event) => {
    const showShortcuts = event.target.checked; // Verifica se a checkbox está marcada
    if (showShortcuts) {
        document.getElementById('show-notes').checked = false; // Desmarca a outra checkbox
        document.getElementById('show-scales').checked = false; 
        document.getElementById('show-syllables').checked = false;
    }
    updateKeyLabels(showShortcuts); // Atualiza a exibição das teclas
});

document.getElementById('show-notes').addEventListener('change', (event) => {
    const showNotes = event.target.checked; // Verifica se a checkbox está marcada
    if (showNotes) {
        document.getElementById('show-shortcuts').checked = false; // Desmarca a outra checkbox
        document.getElementById('show-scales').checked = false; 
        document.getElementById('show-syllables').checked = false;
    }
    updateNotesLabels(showNotes); // Atualiza a exibição das teclas
});

document.getElementById('scale-selector').addEventListener('change', (event) => {
    const selectedScale = event.target.value; // Valor da escala selecionada
    if (selectedScale) {
        highlightScale(selectedScale); // Função para destacar as notas da escala
    }
});

document.getElementById('play-audio').addEventListener('change', (event) => {
    if (event.target.checked) {
        metro.play(); // Toca o áudio em loop
    } else {
        metro.pause(); // Pausa o áudio
        metro.currentTime = 0; // Reseta o tempo para o início
    }
});

function highlightScale(scale) {
    const keys = document.querySelectorAll('.key'); // Seleciona todas as teclas
    const keysCircles = document.querySelectorAll('.key-circle');
    const notesInScale = scaleMap[scale]; // Notas correspondentes à escala selecionada
    
    keys.forEach(key => {
        const note = key.getAttribute('data-note'); // Nota da tecla
        if (notesInScale.includes(note) && key.firstChild) {
            key.firstChild.classList.add('highlight'); // Adiciona destaque se a nota fizer parte da escala
        } else if (key.firstChild) {
            key.firstChild.classList.remove('highlight'); // Remove o destaque se a nota não fizer parte da escala
        }
    });
}

document.getElementById('show-scales').addEventListener('change', (event) => {
    const showScales = event.target.checked;
    document.getElementById('show-notes').checked = false;
    document.getElementById('show-shortcuts').checked = false;
    document.getElementById('show-syllables').checked = false;
    updateKeyLabels(false);
    updateScaleCircles(showScales);

    const dropdown = document.getElementById('scale-selector');
    const selectedValue = dropdown.value; // Obtém o valor atual selecionado
    if (showScales) {
        highlightScale(selectedValue);
    }
});

function updateScaleCircles(showScales) {
    const keys = document.querySelectorAll('.key');
    keys.forEach(key => {
        let circle = key.querySelector('.key-circle');
        
        if (!circle && showScales) {
            // Cria o círculo se ele ainda não existir e a opção for marcada
            circle = document.createElement('div');
            circle.classList.add('key-circle'); // Usa classes para gradientes de cor
            key.appendChild(circle); // Adiciona o círculo à tecla
        } else if (circle && !showScales) {
            // Remove o círculo se a opção for desmarcada
            key.removeChild(circle);
        }
    });
}

document.getElementById('show-syllables').addEventListener('change', (event) => {
    const showSyllables = event.target.checked; // Verifica se a checkbox está marcada
    if (showSyllables) {
        document.getElementById('show-notes').checked = false;  // Desmarca outras checkboxes
        document.getElementById('show-shortcuts').checked = false;
        document.getElementById('show-scales').checked = false;
    }
    updateSyllablesLabels(showSyllables); // Atualiza a exibição das sílabas
});

function updateSyllablesLabels(showSyllables) {
    const keys = document.querySelectorAll('.key');
    keys.forEach(key => {
        const note = key.getAttribute('data-note').replace(/[0-9]/g, ''); // Extrai a nota
        const syllable = noteToSyllableMap[note]; // Obtém a sílaba correspondente
        if (showSyllables && syllable) {
            key.textContent = syllable; // Exibe a sílaba
        } else {
            key.textContent = ''; // Remove o texto se não estiver exibindo sílabas
        }
    });
}

function updateKeyLabels(showShortcuts) {
    const keys = document.querySelectorAll('.key');
    const specialCharsMap = {
        'shift+': '⬆',
        '!': '1',
        '@': '2',
        '#': '3',
        '$': '4',
        '%': '5',
        '&': '7',
        '*': '8',
        '(': '9'
    };

    keys.forEach(key => {
        const note = key.getAttribute('data-note');
        if (showShortcuts) {
            const shortcut = Object.keys(keyToNoteMap).find(k => keyToNoteMap[k] === note);
            const displayShortcut = shortcut 
                ? shortcut.replace(/shift\+|[!@#$%&*()]/g, match => specialCharsMap[match] || match)
                : note;
            key.textContent = displayShortcut;
        } else {
            key.textContent = ''; // Limpa o conteúdo se o atalho não for exibido
        }
    });
}

function updateNotesLabels(showNotes) {
    const keys = document.querySelectorAll('.key');
    keys.forEach(key => {
        const note = key.getAttribute('data-note').replace(/[0-9]/g, '');;
        if (showNotes) {
            key.textContent = note; // Exibe o atalho com a seta para cima
        } else {
            key.textContent = ''; // Exibe a nota normalmente
        }
    });
}

function generateMelodyOptions() {
    const melodySelect = document.getElementById('note-select');
    const chordSelect = document.getElementById('chord-select');
    notes.forEach(note => {
        const optionMelody = document.createElement('option');
        const optionChord = document.createElement('option');
        optionMelody.value = note;
        optionMelody.textContent = note;
        optionChord.value = note;
        optionChord.textContent = note;
        melodySelect.appendChild(optionMelody);
        chordSelect.appendChild(optionChord);
    });
}

window.onload = generateMelodyOptions;

const melody = [];  // Array para armazenar as notas selecionadas

document.getElementById('add-note').addEventListener('click', () => {
    const noteSelect = document.getElementById('note-select');
    const selectedNote = noteSelect.value;
    
    melody.push(selectedNote);  // Adiciona a nota à melodia
    updateMelodyList();  // Atualiza a lista de notas exibida
});

document.getElementById('add-chord').addEventListener('click', () => {
    const noteSelect = document.getElementById('chord-select');
    const selectedNotes = Array.from(noteSelect.selectedOptions).map(option => option.value);

    if (selectedNotes.length > 0) {
        melody.push(selectedNotes);  // Adiciona o acorde à melodia
        updateMelodyList();  // Atualiza a lista de acordes exibida
    }
});

function updateMelodyList() {
    const melodyList = document.getElementById('melody-list');
    melodyList.innerHTML = '';  // Limpa a lista antes de atualizar

    if (melody.length <= 0) {
        melodyList.style.padding = '0px';
        document.getElementById('current-melody').style.display = 'none';
    } else {
        document.getElementById('current-melody').style.display = 'block';
    }

    melody.forEach((item, index) => {
        const span = document.createElement('span');

        // Verifica se o item é um acorde (array de notas) ou uma nota única
        if (Array.isArray(item)) {
            span.innerHTML = `<b>Acorde ${index + 1}:</b> ${item.join(', ')}`;
            span.id = `chord-${index}`;  // Define o ID do acorde baseado no índice
        } else {
            span.innerHTML = `<b>Nota ${index + 1}:</b> ${item}`;
            span.id = `note-${index}`;  // Define o ID da nota baseado no índice
        }

        // Adiciona um botão "Remover" para cada nota/acorde
        const removeButton = document.createElement('button');
        removeButton.textContent = 'Remover';
        removeButton.classList.add("remove-button");
        removeButton.addEventListener('click', () => {
            melody.splice(index, 1);  // Remove a nota/acorde pelo índice
            updateMelodyList();  // Atualiza a lista
        });

        span.appendChild(removeButton);
        melodyList.appendChild(span);
    });
}

function playChordAudio(chord, durationMs = 1500) {
    // Todas as notas começam no mesmo instante (síntese local, sem arquivos)
    chord.forEach(note => playNoteAudio(note, durationMs));
}

document.getElementById('play-music').onclick = () => {
    // Pega o intervalo de tempo entre as notas
    const delay = parseInt(document.getElementById('delay-input').value, 10);
    
    // Toca a melodia com os parâmetros definidos
    if (melody.length > 0) {
        playMusic(melody, delay);
    } else {
        alert("Por favor, selecione ao menos uma nota ou acorde.");
    }
};

const chordSelect = document.getElementById('chord-select');

let expandTimeout;  // Variável para armazenar o timeout

chordSelect.addEventListener('mouseenter', () => {
    clearTimeout(expandTimeout);  // Limpa o timeout anterior
    expandTimeout = setTimeout(() => {
        chordSelect.classList.add('expanded');  // Adiciona a classe para expandir após 300ms
    }, 600);  // Ajuste o tempo conforme necessário
});

chordSelect.addEventListener('mouseleave', () => {
    clearTimeout(expandTimeout);  // Limpa o timeout anterior
    expandTimeout = setTimeout(() => {
        chordSelect.classList.remove('expanded');  // Remove a classe após 300ms
    }, 150);  // Ajuste o tempo conforme necessário
});

function disablePianoKeys() {
    const keys = document.querySelectorAll('.key');
    keys.forEach(key => {
        key.disabled = true;  // Desativa cada tecla
        key.classList.add('disabled');  // Adiciona uma classe para feedback visual (opcional)
    });
}

function enablePianoKeys() {
    const keys = document.querySelectorAll('.key');
    keys.forEach(key => {
        key.disabled = false;  // Ativa cada tecla
        key.classList.remove('disabled');  // Remove a classe de feedback visual (opcional)
    });
}