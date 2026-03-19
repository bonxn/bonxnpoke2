const Game = (() => {
  let state = GameState.TITLE;
  let canvas = null;
  let lastTime = 0;
  let roomName = '';
  let roomAlpha = 0;
  let roomTimer = 0;
  let lastRoom = '';
  let audioInitialized = false;

  function init() {
    canvas = document.getElementById('game-canvas');
    if (typeof Sprites !== 'undefined' && Sprites.init) Sprites.init();
    Renderer.init(canvas);
    Input.init();

    // Set player start position (거실 소파 옆 쿠션 area)
    // This will be overridden if map defines a start position
    // 덕이 시작 위치: 거실 중앙 (9, 9)
    const startX = typeof GameMap !== 'undefined' && GameMap.startX !== undefined ? GameMap.startX : 9;
    const startY = typeof GameMap !== 'undefined' && GameMap.startY !== undefined ? GameMap.startY : 9;
    Player.setPosition(startX, startY);

    // Start game loop
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
  }

  function gameLoop(timestamp) {
    const dt = timestamp - lastTime;
    lastTime = timestamp;

    // Cap delta time to avoid huge jumps
    const cappedDt = Math.min(dt, 100);

    update(cappedDt);
    render(cappedDt);

    requestAnimationFrame(gameLoop);
  }

  function update(dt) {
    switch (state) {
      case GameState.TITLE:
        updateTitle(dt);
        break;
      case GameState.EXPLORING:
        updateExploring(dt);
        break;
      case GameState.DIALOGUE:
        updateDialogue(dt);
        break;
    }
  }

  function updateTitle(dt) {
    if (Input.wasPressed('Space') || Input.wasPressed('Enter')) {
      // Initialize audio on first user interaction
      if (!audioInitialized) {
        Audio.init();
        audioInitialized = true;
      }
      Audio.playBGM();
      state = GameState.EXPLORING;
    }
  }

  function updateExploring(dt) {
    Player.update(dt, state);

    // Update camera
    const ps = Player.getState();
    Camera.update(ps.tileX, ps.tileY, ps.pixelOffsetX, ps.pixelOffsetY);

    // Room transition detection
    if (typeof GameMap !== 'undefined' && GameMap.getRoomAt) {
      const currentRoom = GameMap.getRoomAt(ps.tileX, ps.tileY);
      if (currentRoom && currentRoom !== lastRoom) {
        lastRoom = currentRoom;
        roomName = currentRoom;
        roomAlpha = 1;
        roomTimer = 2000; // Show for 2 seconds
      }
    }

    // Fade room name
    if (roomTimer > 0) {
      roomTimer -= dt;
      if (roomTimer <= 500) {
        roomAlpha = Math.max(0, roomTimer / 500);
      }
    }

    // Interaction check
    if (Input.wasPressed('Space')) {
      const target = Player.getInteractionTarget();
      if (target) {
        if (target.type === 'npc') {
          if (typeof NPCManager !== 'undefined') {
            NPCManager.facePlayer(target.npc, Player.getState().tileX, Player.getState().tileY);
            const lines = NPCManager.getNextDialogue(target.npc);
            Audio.playSFX('talk');
            Dialogue.show(target.npc.name, lines);
            state = GameState.DIALOGUE;
          }
        } else if (target.type === 'tile') {
          Audio.playSFX('talk');
          Dialogue.show('', [target.message]);
          state = GameState.DIALOGUE;
        }
      }
    }

    // Update NPCs
    if (typeof NPCs !== 'undefined' && NPCs.update) {
      NPCs.update(dt);
    }
  }

  function updateDialogue(dt) {
    if (typeof Dialogue !== 'undefined') {
      Dialogue.update(dt);

      if (Input.wasPressed('Space') || Input.wasPressed('Enter')) {
        Dialogue.advance();
        if (!Dialogue.isActive()) {
          state = GameState.EXPLORING;
        }
      }
    }
  }

  function render(dt) {
    const ctx = Renderer.getContext();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    Renderer.clear();

    // Apply scale
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);

    switch (state) {
      case GameState.TITLE:
        Renderer.drawTitle(dt);
        break;
      case GameState.EXPLORING:
      case GameState.DIALOGUE:
        Renderer.drawMap(Camera);
        Renderer.drawEntities(Player, typeof NPCs !== 'undefined' ? NPCs : { getAll: () => [] }, Camera);
        Renderer.drawOverlay(Camera);
        Renderer.drawRoomName(roomName, roomAlpha);
        Renderer.drawDialogue();
        break;
    }

    ctx.restore();
  }

  // Expose state for other modules
  function getState() { return state; }
  function setState(s) { state = s; }

  return { init, getState, setState };
})();

// Start game when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  Game.init();
});
