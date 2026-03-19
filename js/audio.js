const Audio = (() => {
  let ctx = null;
  let bgmPlaying = false;
  let bgmTimeout = null;
  let initialized = false;
  let bgmAudioElement = null;
  let useFallbackBGM = false;

  // Pentatonic scale notes (Pokemon home-like warm feel)
  const NOTE_FREQS = {
    C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.00, A4: 440.00,
    C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.00
  };

  function init() {
    if (initialized) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      initialized = true;
    } catch (e) {
      console.warn('Web Audio API not available');
    }

    // Try to load external bgm.mp3
    bgmAudioElement = new window.Audio('bgm.mp3');
    bgmAudioElement.loop = true;
    bgmAudioElement.volume = 0.5;

    // Test if the file can be loaded
    bgmAudioElement.addEventListener('canplaythrough', () => {
      useFallbackBGM = false;
    }, { once: true });

    bgmAudioElement.addEventListener('error', () => {
      console.warn('bgm.mp3 not found, falling back to programmatic chiptune BGM');
      useFallbackBGM = true;
      bgmAudioElement = null;
    }, { once: true });

    // Attempt to load
    bgmAudioElement.load();
  }

  function playNote(freq, duration, startTime, volume, type) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(volume || 0.08, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  function playBGM() {
    if (bgmPlaying) return;
    bgmPlaying = true;

    // Try external BGM first
    if (bgmAudioElement && !useFallbackBGM) {
      bgmAudioElement.play().then(() => {
        // External BGM playing successfully
      }).catch(() => {
        console.warn('bgm.mp3 playback failed, falling back to programmatic chiptune BGM');
        useFallbackBGM = true;
        bgmAudioElement = null;
        playChiptuneBGM();
      });
      return;
    }

    // Fallback to programmatic chiptune
    playChiptuneBGM();
  }

  function playChiptuneBGM() {
    if (!ctx || !bgmPlaying) return;

    function playLoop() {
      if (!bgmPlaying) return;
      const now = ctx.currentTime;
      const bpm = 120;
      const beat = 60 / bpm;
      const half = beat / 2;

      // Warm melody (8 bars, pentatonic)
      const melody = [
        // Bar 1-2
        { note: 'E4', time: 0, dur: beat },
        { note: 'G4', time: beat, dur: beat },
        { note: 'A4', time: beat * 2, dur: beat },
        { note: 'G4', time: beat * 3, dur: half },
        { note: 'E4', time: beat * 3.5, dur: half },
        // Bar 3-4
        { note: 'D4', time: beat * 4, dur: beat },
        { note: 'E4', time: beat * 5, dur: beat },
        { note: 'G4', time: beat * 6, dur: beat * 1.5 },
        { note: 'E4', time: beat * 7.5, dur: half },
        // Bar 5-6
        { note: 'A4', time: beat * 8, dur: beat },
        { note: 'G4', time: beat * 9, dur: half },
        { note: 'A4', time: beat * 9.5, dur: half },
        { note: 'C5', time: beat * 10, dur: beat },
        { note: 'A4', time: beat * 11, dur: beat },
        // Bar 7-8
        { note: 'G4', time: beat * 12, dur: beat },
        { note: 'E4', time: beat * 13, dur: beat },
        { note: 'D4', time: beat * 14, dur: beat * 1.5 },
        { note: 'C4', time: beat * 15.5, dur: half },
      ];

      // Bass line
      const bass = [
        { note: 'C4', time: 0, dur: beat * 2 },
        { note: 'C4', time: beat * 2, dur: beat * 2 },
        { note: 'G4', time: beat * 4, dur: beat * 2 },
        { note: 'C4', time: beat * 6, dur: beat * 2 },
        { note: 'A4', time: beat * 8, dur: beat * 2 },
        { note: 'E4', time: beat * 10, dur: beat * 2 },
        { note: 'G4', time: beat * 12, dur: beat * 2 },
        { note: 'C4', time: beat * 14, dur: beat * 2 },
      ];

      melody.forEach(n => {
        playNote(NOTE_FREQS[n.note], n.dur, now + n.time, 0.06, 'square');
      });

      bass.forEach(n => {
        playNote(NOTE_FREQS[n.note] / 2, n.dur, now + n.time, 0.04, 'triangle');
      });

      const loopDuration = beat * 16;
      bgmTimeout = setTimeout(() => playLoop(), loopDuration * 1000 - 50);
    }

    playLoop();
  }

  function stopBGM() {
    bgmPlaying = false;
    if (bgmTimeout) {
      clearTimeout(bgmTimeout);
      bgmTimeout = null;
    }
    if (bgmAudioElement) {
      bgmAudioElement.pause();
      bgmAudioElement.currentTime = 0;
    }
  }

  function playSFX(name) {
    if (!ctx) return;
    const now = ctx.currentTime;

    switch (name) {
      case 'step': {
        playNote(600, 0.05, now, 0.03, 'square');
        break;
      }
      case 'talk': {
        playNote(800, 0.08, now, 0.06, 'square');
        playNote(1000, 0.08, now + 0.08, 0.06, 'square');
        break;
      }
      case 'text': {
        playNote(900, 0.03, now, 0.03, 'square');
        break;
      }
      case 'locked': {
        playNote(200, 0.1, now, 0.06, 'square');
        playNote(150, 0.15, now + 0.1, 0.06, 'square');
        break;
      }
    }
  }

  return { init, playBGM, stopBGM, playSFX };
})();
