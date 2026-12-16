/* Keystation recorded switch playback. License and provenance: ./audio/credits.html */
(() => {
  'use strict';
  const Audio = window.AudioContext || window.webkitAudioContext;
  const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const choices = ['tactile', 'linear', 'clicky'];
  const defaults = {
    normal: ['KeyF', 'KeyJ', 'KeyD', 'KeyK', 'KeyE', 'KeyO', 'KeyN', 'KeyA'],
    space: ['Space'],
    enter: ['Enter', 'NumpadEnter'],
    modifier: ['ShiftLeft', 'ShiftRight', 'ControlLeft', 'AltLeft', 'Tab']
  };
  const rows = [
    'Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace',
    'Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash',
    'CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter',
    'ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight'
  ].map(row => row.split(' '));
  const edge = new Map([
    ['ControlLeft', -.25], ['MetaLeft', -.22], ['AltLeft', -.15],
    ['AltRight', .15], ['MetaRight', .22], ['ControlRight', .25],
    ['ArrowUp', .25], ['ArrowDown', .25], ['ArrowLeft', .25], ['ArrowRight', .29]
  ]);
  rows.forEach(row => row.forEach((code, i) => edge.set(code, (i / (row.length - 1) - .5) * .54)));

  // Download and decode locally bundled assets before the first gesture.
  // An offline decoder doesn't need permission to make audible sound.
  const banks = new Map(), fallbacks = new Map(), voices = new Set();
  const quiet = new Map();
  const base = new URL('./audio/', document.currentScript?.src || document.baseURI);
  let context, mix, pending, resumed, metadata;

  async function request(url, as) {
    const response = await fetch(new URL(url, base));
    if (!response.ok) throw new Error('Can’t load keyboard audio');
    return response[as]();
  }

  function startLoading() {
    metadata = request('index.json', 'json').catch(() => null);
    let decoder;
    try { if (Offline) decoder = new Offline(1, 1, 44100); } catch {}
    for (const profile of choices) {
      const bank = { decode: null, bytes: null, buffer: null };
      banks.set(profile, bank);
      bank.ready = request(profile + '.wav', 'arrayBuffer')
        .then(bytes => {
          bank.bytes = bytes;
          if (decoder || context) return decode(bank, decoder || context);
          return null;
        })
        .catch(() => null);
    }
  }

  function decode(bank, decoder) {
    if (bank.buffer || bank.decode || !bank.bytes) return bank.decode;
    bank.decode = Promise.resolve().then(async () => {
      try {
        // decodeAudioData detaches its input; preserve the original bytes if a
        // legacy offline decoder fails and the real context can try instead.
        const [buffer, manifest] = await Promise.all([
          decoder.decodeAudioData(bank.bytes.slice(0)), metadata
        ]);
        const sampleRate = Number(manifest?.sampleRate);
        if (sampleRate > 0 && manifest.timings && buffer.duration > 0) {
          bank.buffer = buffer;
          bank.manifest = manifest;
          bank.bytes = null;
        }
      } catch {} finally {
        bank.decode = null;
      }
    });
    return bank.decode;
  }

  function setup() {
    context = new Audio({ latencyHint: 'interactive' });
    fallbacks.clear();
    mix = context.createGain();
    // Soft limiting protects hard key chords without flattening ordinary strikes.
    if (context.createWaveShaper) {
      const limiter = context.createWaveShaper(), curve = new Float32Array(1025);
      const knee = .56, cap = .92;
      for (let i = 0; i < curve.length; i++) {
        const x = i / (curve.length - 1) * 2 - 1;
        const n = Math.abs(x);
        curve[i] = n <= knee ? x : Math.sign(x) * (knee + (cap - knee) * Math.tanh((n - knee) / (cap - knee)));
      }
      limiter.curve = curve;
      mix.connect(limiter);
      limiter.connect(context.destination);
    } else mix.connect(context.destination);
  }

  function fallback(kind, profile, up) {
    const id = kind + ':' + profile + ':' + up;
    if (fallbacks.has(id)) return fallbacks.get(id);
    const sampleRate = 32000, length = Math.round(sampleRate * (up ? .027 : .047));
    const buffer = context.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    const shift = kind === 'space' ? .68 : kind === 'enter' ? .84 : 1;
    const bright = profile === 'clicky' ? 1.2 : profile === 'tactile' ? 1 : .82;
    let lp = 0, peak = .01;
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate, fade = Math.min(1, i / 13, (length - i) / 80);
      lp += .61 * (Math.random() * 2 - 1 - lp);
      const modes = [472 * shift, 1089 * shift * bright, 2496 * bright];
      data[i] = fade * (
        .52 * lp * Math.exp(-t * (up ? 320 : 390)) +
        .57 * Math.sin(t * 2 * Math.PI * modes[0]) * Math.exp(-t * (up ? 245 : 175)) +
        .26 * Math.sin(t * 2 * Math.PI * modes[1]) * Math.exp(-t * 330) +
        .09 * bright * bright * Math.sin(t * 2 * Math.PI * modes[2]) * Math.exp(-t * 550)
      );
      peak = Math.max(peak, Math.abs(data[i]));
    }
    const scale = (up ? .21 : .45) / peak;
    for (let i = 0; i < length; i++) data[i] *= scale;
    fallbacks.set(id, buffer);
    return buffer;
  }

  function pick(kind, profile, phase, code) {
    const bank = banks.get(profile);
    if (!bank?.buffer) {
      if (bank) void decode(bank, context);
      return null;
    }
    const keys = bank.manifest.timings[profile];
    const exact = Object.hasOwn(keys, code) ? keys[code]?.[phase] : null;
    if (exact) return exact;
    const pool = defaults[kind].map(key => keys[key]?.[phase]).filter(Boolean);
    return pool[Math.floor(Math.random() * pool.length)] || null;
  }

  function discard(voice) {
    if (!voices.delete(voice)) return;
    voice.source.onended = null;
    try { voice.source.stop(); } catch {}
    try { voice.source.disconnect(); voice.gain.disconnect(); voice.pan?.disconnect(); } catch {}
  }

  function strike({kind, profile, volume, up, code}) {
    try {
      const bank = banks.get(profile), part = pick(kind, profile, up ? 1 : 0, code);
      const source = context.createBufferSource(), gain = context.createGain();
      const pan = context.createStereoPanner && context.createStereoPanner();
      source.buffer = part ? bank.buffer : fallback(kind, profile, up);
      // Reduced pitch and volume scatter preserves the recorded key's timbre.
      source.playbackRate.value = .981 + Math.random() * .038;
      gain.gain.value = volume * (.90 + Math.random() * .10);
      if (pan) {
        pan.pan.value = edge.get(code) || 0;
        source.connect(pan);
        pan.connect(gain);
      } else source.connect(gain);
      gain.connect(mix);
      const voice = {source, gain, pan};
      if (voices.size >= 14) discard(voices.values().next().value);
      voices.add(voice);
      source.onended = () => discard(voice);
      try {
        if (part) source.start(0, part[0] / bank.manifest.sampleRate, part[1] / bank.manifest.sampleRate);
        else source.start();
      } catch (error) {
        discard(voice);
        throw error;
      }
      return true;
    } catch {
      // Keyboard interaction stays functional if browser audio is unavailable.
      return false;
    }
  }

  // Fixed punch-in phrase used for both choices: TAP [Space] [Enter] TAP.
  // Each row is [recorded key, press at ms, hold for ms]. This schedule is
  // also used to measure the comparison gains offline.
  const phrase = [
    ['KeyT', 0, 61], ['KeyA', 118, 64], ['KeyP', 243, 60], ['Space', 395, 72],
    ['Enter', 575, 82], ['KeyT', 770, 61], ['KeyA', 890, 65], ['KeyP', 1015, 67]
  ];
  // FFmpeg ebur128, fixed 1.2 s 32 kHz PCM render at pitch 1.0:
  // Linear -25.7 LUFS, tactile -27.6 LUFS, clicky -24.4 LUFS.
  // The gains target -30 LUFS at 100% volume and keep/leave peaks below
  // the ordinary playback limiter knee. They do not affect typing.
  const comparisonGains = {linear: .6095, tactile: .7586, clicky: .5248};
  let comparison = null;

  function finishAudition(job, passed) {
    if (comparison !== job) return;
    comparison = null;
    clearTimeout(job.timeout);
    job.context.removeEventListener?.('statechange', job.stateChanged);
    for (const source of job.sources) {
      source.onended = null;
      try { source.stop(); } catch {}
      try { source.disconnect(); } catch {}
    }
    job.sources.clear();
    job.gain?.disconnect();
    job.resolve(passed);
  }

  function stopAudition() {
    if (comparison) finishAudition(comparison, false);
  }

  async function runAudition(job, bank, profile, volume, unlock) {
    try {
      await Promise.all([bank.ready, unlock]);
      if (comparison !== job) return;
      if (!bank.buffer) await decode(bank, job.context);
      if (comparison !== job) return;
      if (!bank.buffer || job.context.state !== 'running') {
        finishAudition(job, false);
        return;
      }
      const keys = bank.manifest.timings[profile], rate = bank.manifest.sampleRate;
      const clips = phrase.flatMap(([key, at, hold]) =>
        [at, at + hold].map((time, phase) => {
          const part = keys[key]?.[phase];
          if (!part || part[1] <= 0 || (part[0] + part[1]) / rate > bank.buffer.duration) {
            throw new Error('Incomplete comparison recording');
          }
          return [time / 1000, part[0] / rate, part[1] / rate];
        })
      );
      const current = job.context;
      job.gain = current.createGain();
      job.gain.gain.value = volume * comparisonGains[profile];
      job.gain.connect(mix);
      job.stateChanged = () => {
        if (current.state !== 'running') finishAudition(job, false);
      };
      current.addEventListener?.('statechange', job.stateChanged);
      const start = current.currentTime + .024;
      for (const [time, offset, length] of clips) {
        const source = current.createBufferSource();
        job.sources.add(source);
        source.buffer = bank.buffer;
        source.playbackRate.value = 1;
        source.connect(job.gain);
        source.onended = () => {
          source.disconnect();
          job.sources.delete(source);
          if (!job.sources.size) finishAudition(job, true);
        };
        source.start(start + time, offset, length);
      }
      clearTimeout(job.timeout);
      job.timeout = setTimeout(() => finishAudition(job, false), 2000);
    } catch {
      finishAudition(job, false);
    }
  }

  function audition(profile, volume = .6) {
    stopAudition();
    const bank = banks.get(profile);
    if (!Audio || !bank || !Number.isFinite(volume) || volume <= 0) return Promise.resolve(false);
    try {
      if (!context || context.state === 'closed') {
        stop();
        setup();
      }
      const current = context;
      // Call resume on the initiating gesture, before awaiting a download.
      const unlock = current.state === 'running' ? Promise.resolve() : current.resume();
      return new Promise(resolve => {
        const job = { context: current, resolve, sources: new Set() };
        comparison = job;
        // A failed media request or blocked audio context cannot play later.
        job.timeout = setTimeout(() => finishAudition(job, false), 3500);
        void runAudition(job, bank, profile, Math.min(volume, 1), unlock);
      });
    } catch {
      return Promise.resolve(false);
    }
  }

  function stop() {
    stopAudition();
    pending = null;
    quiet.clear();
    for (const voice of voices) discard(voice);
  }

  function play(kind = 'normal', profile = 'tactile', volume = .6, phase = 'down', code = '') {
    if (!Audio || !Number.isFinite(volume) || volume <= 0) return false;
    if (!Object.hasOwn(defaults, kind)) kind = 'normal';
    if (!choices.includes(profile)) profile = 'tactile';
    const up = phase === 'up';
    if (typeof code !== 'string') code = '';
    const entry = {kind, profile, volume: Math.min(volume, 1), up, code, time: performance.now()};
    try {
      if (!context || context.state === 'closed') {
        stop();
        setup();
      }
      if (context.state === 'running') {
        pending = null;
        if (up && quiet.delete(code || kind)) return false;
        return strike(entry);
      }
      // Keep at most the most recent pending keydown while unlocking audio.
      // A quick release or a superseding stroke mustn't cause late playback.
      if (up) {
        if (pending?.code === code && pending.kind === kind) pending = null;
        quiet.delete(code || kind);
        return false;
      }
      const current = context;
      quiet.set(code || kind, true);
      if (quiet.size > 32) quiet.delete(quiet.keys().next().value);
      pending = entry;
      if (resumed !== current) {
        resumed = current;
        current.resume().then(() => {
          if (current !== context || current.state !== 'running') return;
          const event = pending;
          pending = null;
          if (event && performance.now() - event.time < 110) {
            quiet.delete(event.code || event.kind);
            strike(event);
          }
        }).catch(() => {}).finally(() => {
          if (resumed === current) resumed = null;
        });
      }
      return true;
    } catch {
      return false;
    }
  }

  window.KeyAudio = Object.freeze({ play, stop, audition, stopAudition });
  if (Audio) startLoading();
})();
