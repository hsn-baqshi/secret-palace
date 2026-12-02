(() => {
  "use strict";

  let enabled = readPreference();
  let context = null;
  let voiceAudio = null;
  let narrationGeneration = 0;
  let musicAudio = null;
  let musicFadeTimer = 0;
  const MUSIC_VOLUME = 0.17;
  const MUSIC_DUCKED = 0.055;

  function readPreference() {
    try {
      return localStorage.getItem("poppy-sound") !== "off";
    } catch {
      return true;
    }
  }

  function ensureContext() {
    if (!enabled) return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!context) context = new AudioContextClass();
    if (context.state === "suspended") context.resume().catch(() => {});
    startMusic();
    return context;
  }

  function fadeMusicTo(target, milliseconds = 450) {
    if (!musicAudio) return;
    window.clearInterval(musicFadeTimer);
    const start = musicAudio.volume;
    const steps = Math.max(1, Math.round(milliseconds / 50));
    let step = 0;
    musicFadeTimer = window.setInterval(() => {
      if (!musicAudio) {
        window.clearInterval(musicFadeTimer);
        return;
      }
      step += 1;
      musicAudio.volume = Math.min(1, Math.max(0, start + (target - start) * (step / steps)));
      if (step >= steps) window.clearInterval(musicFadeTimer);
    }, 50);
  }

  function startMusic() {
    if (!enabled) return;
    if (!musicAudio) {
      musicAudio = new Audio("assets/audio/music-academy.mp3");
      musicAudio.loop = true;
      musicAudio.preload = "auto";
      musicAudio.volume = 0;
    }
    if (!musicAudio.paused) return;
    musicAudio.play()
      .then(() => fadeMusicTo(MUSIC_VOLUME, 900))
      .catch(() => {
        // The first tap will try again once the browser allows audio.
      });
  }

  function stopMusic() {
    if (!musicAudio) return;
    window.clearInterval(musicFadeTimer);
    musicAudio.pause();
  }

  function tone(frequency, delay = 0, duration = 0.22, volume = 0.045, type = "sine") {
    const audioContext = ensureContext();
    if (!audioContext) return;
    const start = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
  }

  function stopNarration() {
    narrationGeneration += 1;
    if (voiceAudio) {
      voiceAudio.onended = null;
      voiceAudio.onerror = null;
      voiceAudio.pause();
      voiceAudio = null;
    }
    if (musicAudio && !musicAudio.paused) fadeMusicTo(MUSIC_VOLUME, 500);
  }

  function playNarrationClip(key, onFinished, options = {}) {
    if (!options.keepSequence) stopNarration();
    if (!enabled || !/^[A-Za-z0-9-]+$/.test(key)) {
      onFinished?.();
      return;
    }
    const generation = narrationGeneration;
    const audio = new Audio(`assets/audio/${key}.mp3`);
    voiceAudio = audio;
    audio.preload = "auto";
    audio.volume = 0.9;
    fadeMusicTo(MUSIC_DUCKED, 260);
    const finish = () => {
      if (generation !== narrationGeneration) return;
      voiceAudio = null;
      if (musicAudio && !musicAudio.paused && !options.hasNext) fadeMusicTo(MUSIC_VOLUME, 650);
      onFinished?.();
    };
    audio.onended = finish;
    audio.onerror = finish;
    audio.play().catch(finish);
  }

  function narrate(key) {
    playNarrationClip(key);
  }

  function narrateSequence(keys, onComplete) {
    stopNarration();
    if (!enabled || !keys.length) {
      onComplete?.();
      return;
    }
    const generation = narrationGeneration;
    let completed = false;
    const complete = () => {
      if (completed) return;
      completed = true;
      onComplete?.();
    };
    const playAt = (index) => {
      if (generation !== narrationGeneration || !enabled) {
        complete();
        return;
      }
      if (index >= keys.length) {
        complete();
        return;
      }
      playNarrationClip(keys[index], () => playAt(index + 1), {
        keepSequence: true,
        hasNext: index < keys.length - 1,
      });
    };
    playAt(0);
  }

  function toggle() {
    enabled = !enabled;
    try {
      localStorage.setItem("poppy-sound", enabled ? "on" : "off");
    } catch {
      // Sound still works when storage is unavailable.
    }
    if (!enabled) {
      stopNarration();
      stopMusic();
    } else {
      startMusic();
    }
    return enabled;
  }

  window.PoppyAudio = {
    isEnabled: () => enabled,
    ensureContext,
    toggle,
    stopNarration,
    narrate,
    narrateSequence,
    flip() {
      tone(440, 0, 0.12, 0.025, "triangle");
      tone(660, 0.06, 0.13, 0.025, "triangle");
    },
    bloom(index) {
      const notes = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
      tone(notes[index % notes.length], 0, 0.35, 0.05);
      tone(notes[index % notes.length] * 1.5, 0.055, 0.22, 0.022);
    },
    match(step = 0) {
      const lift = 2 ** (Math.min(step, 8) / 24);
      [659.25, 783.99, 1046.5].forEach((note, index) => tone(note * lift, index * 0.09, 0.32, 0.045));
    },
    miss() {
      tone(392, 0, 0.17, 0.025, "triangle");
      tone(349.23, 0.12, 0.2, 0.022, "triangle");
    },
    tick() {
      tone(1174.66, 0, 0.09, 0.02, "triangle");
    },
    countPop(index = 0) {
      const notes = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.51];
      tone(notes[index % notes.length], 0, 0.16, 0.04, "sine");
      tone(notes[index % notes.length] * 2, 0.015, 0.1, 0.012, "sine");
    },
    correct(step = 0) {
      const lift = 2 ** (Math.min(step, 10) / 26);
      [659.25, 830.61, 987.77].forEach((note, index) => {
        tone(note * lift, index * 0.07, 0.3, 0.04, index === 1 ? "triangle" : "sine");
      });
    },
    sticker() {
      [783.99, 987.77, 1174.66, 1567.98, 2093].forEach((note, index) => {
        tone(note, index * 0.09, 0.42, 0.04, index % 2 ? "triangle" : "sine");
      });
    },
    sparkle() {
      [1318.51, 1567.98, 2093].forEach((note, index) => {
        tone(note, index * 0.055, 0.2, 0.018, "sine");
      });
    },
    celebrate() {
      [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((note, index) => {
        tone(note, index * 0.115, 0.36, 0.044, index % 2 ? "triangle" : "sine");
      });
    },
    startMusic,
    stopMusic,
  };

  Object.defineProperties(window.PoppyAudio, {
    enabled: { get: () => enabled, set: (value) => { if (Boolean(value) !== enabled) toggle(); } },
    unlocked: { get: () => Boolean(context) },
  });
  window.PoppyAudio.stop = () => { stopNarration(); stopMusic(); };
  window.PoppyAudio.setEnabled = (value) => { window.PoppyAudio.enabled = value; };
  window.PoppyAudio.narrate = (keys, maximumWait = 14000) => {
    const sequence = Array.isArray(keys) ? keys : [keys];
    return new Promise((resolve) => {
      let settled = false;
      const done = () => { if (!settled) { settled = true; clearTimeout(timer); resolve(); } };
      const timer = setTimeout(done, maximumWait);
      narrateSequence(sequence, done);
    });
  };
  window.PoppyAudio.sfx = (name) => {
    if (name === "correct") window.PoppyAudio.match();
    else if (name === "sparkle") window.PoppyAudio.sparkle();
    else if (name === "snap") { tone(880, 0, .08, .06, "triangle"); tone(220, .07, .13, .05); tone(1318, .16, .25, .04); }
    else if (name === "oops") window.PoppyAudio.miss();
    else window.PoppyAudio.tick();
  };

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopMusic();
    } else if (enabled) {
      startMusic();
    }
  });
})();
