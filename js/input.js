const Input = (() => {
  const held = {};
  const pressed = {};

  const TRACKED_KEYS = new Set([
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'Space', 'Enter'
  ]);

  function init() {
    // Keyboard input
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (TRACKED_KEYS.has(code)) {
        e.preventDefault();
        if (!held[code]) {
          pressed[code] = true;
        }
        held[code] = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      const code = e.code;
      if (TRACKED_KEYS.has(code)) {
        e.preventDefault();
        held[code] = false;
      }
    });

    // Mobile touch controls
    initMobileControls();
  }

  function initMobileControls() {
    const controls = document.getElementById('mobile-controls');
    if (!controls) return;

    const buttons = controls.querySelectorAll('[data-key]');
    const activeKeys = new Map(); // touchId → key

    buttons.forEach(btn => {
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const key = btn.dataset.key;
        for (const touch of e.changedTouches) {
          activeKeys.set(touch.identifier, key);
        }
        if (!held[key]) {
          pressed[key] = true;
        }
        held[key] = true;
        btn.classList.add('pressed');
      }, { passive: false });

      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        const key = btn.dataset.key;
        for (const touch of e.changedTouches) {
          activeKeys.delete(touch.identifier);
        }
        // Only release if no other touch is holding this key
        let stillHeld = false;
        for (const k of activeKeys.values()) {
          if (k === key) { stillHeld = true; break; }
        }
        if (!stillHeld) {
          held[key] = false;
        }
        btn.classList.remove('pressed');
      }, { passive: false });

      btn.addEventListener('touchcancel', (e) => {
        e.preventDefault();
        const key = btn.dataset.key;
        for (const touch of e.changedTouches) {
          activeKeys.delete(touch.identifier);
        }
        held[key] = false;
        btn.classList.remove('pressed');
      }, { passive: false });

      // Prevent context menu on long press
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    });

    // Prevent any default touch behavior on the controls container
    controls.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    controls.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }

  function isDown(code) {
    return !!held[code];
  }

  function wasPressed(code) {
    if (pressed[code]) {
      pressed[code] = false;
      return true;
    }
    return false;
  }

  return { init, isDown, wasPressed };
})();
