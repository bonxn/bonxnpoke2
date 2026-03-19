const Input = (() => {
  const held = {};
  const pressed = {};

  const TRACKED_KEYS = new Set([
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'Space', 'Enter'
  ]);

  function init() {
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
