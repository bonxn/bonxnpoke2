const Player = (() => {
  let tileX = 5;
  let tileY = 5;
  let facing = 'down'; // 'up', 'down', 'left', 'right'
  let moving = false;
  let moveTimer = 0;
  let fromX = 0;
  let fromY = 0;
  let toX = 0;
  let toY = 0;
  let pixelOffsetX = 0;
  let pixelOffsetY = 0;
  let animFrame = 0;
  let stepCount = 0;

  function setPosition(x, y) {
    tileX = x;
    tileY = y;
    fromX = x;
    fromY = y;
    toX = x;
    toY = y;
    pixelOffsetX = 0;
    pixelOffsetY = 0;
  }

  function update(dt, gameState) {
    if (moving) {
      moveTimer += dt;
      const progress = Math.min(moveTimer / MOVE_SPEED, 1);

      pixelOffsetX = (toX - fromX) * TILE_SIZE * progress;
      pixelOffsetY = (toY - fromY) * TILE_SIZE * progress;

      if (progress >= 1) {
        tileX = toX;
        tileY = toY;
        pixelOffsetX = 0;
        pixelOffsetY = 0;
        moving = false;
        moveTimer = 0;
        stepCount++;
        animFrame = stepCount % 2;
      }
      return;
    }

    if (gameState !== GameState.EXPLORING) return;

    // Check input for movement
    let dx = 0, dy = 0;
    if (Input.isDown('ArrowUp')) { dx = 0; dy = -1; facing = 'up'; }
    else if (Input.isDown('ArrowDown')) { dx = 0; dy = 1; facing = 'down'; }
    else if (Input.isDown('ArrowLeft')) { dx = -1; dy = 0; facing = 'left'; }
    else if (Input.isDown('ArrowRight')) { dx = 1; dy = 0; facing = 'right'; }

    if (dx !== 0 || dy !== 0) {
      tryMove(dx, dy);
    }
  }

  function tryMove(dx, dy) {
    const newX = tileX + dx;
    const newY = tileY + dy;

    // Check map boundaries
    const cols = typeof MAP_COLS !== 'undefined' ? MAP_COLS : 30;
    const rows = typeof MAP_ROWS !== 'undefined' ? MAP_ROWS : 25;
    if (newX < 0 || newX >= cols || newY < 0 || newY >= rows) return false;

    // Check map solids
    if (typeof GameMap !== 'undefined' && GameMap.isSolid(newX, newY)) {
      return false;
    }

    // Check NPC collision
    if (typeof NPCs !== 'undefined' && NPCs.getNPCAt(newX, newY)) {
      return false;
    }

    // Start movement
    moving = true;
    moveTimer = 0;
    fromX = tileX;
    fromY = tileY;
    toX = newX;
    toY = newY;

    // Play step sound
    if (typeof Audio !== 'undefined' && Audio.playSFX) {
      Audio.playSFX('step');
    }

    return true;
  }

  function getInteractionTarget() {
    const dirOffsets = {
      up: { dx: 0, dy: -1 },
      down: { dx: 0, dy: 1 },
      left: { dx: -1, dy: 0 },
      right: { dx: 1, dy: 0 }
    };
    const off = dirOffsets[facing];
    const targetX = tileX + off.dx;
    const targetY = tileY + off.dy;

    // Check NPC first
    if (typeof NPCs !== 'undefined') {
      const npc = NPCs.getNPCAt(targetX, targetY);
      if (npc) return { type: 'npc', npc, x: targetX, y: targetY };
    }

    // Check interactable tile
    if (typeof GameMap !== 'undefined') {
      const objectTile = GameMap.getObjects ? GameMap.getObjects(targetX, targetY) : 0;
      const floorTile = GameMap.getFloor ? GameMap.getFloor(targetX, targetY) : 0;
      const tileId = objectTile || floorTile;
      if (INTERACTABLE_TILES[tileId]) {
        return { type: 'tile', tileId, message: INTERACTABLE_TILES[tileId], x: targetX, y: targetY };
      }
    }

    return null;
  }

  function getState() {
    return {
      tileX, tileY, facing, moving, animFrame,
      pixelOffsetX, pixelOffsetY,
      renderX: (moving ? fromX * TILE_SIZE + pixelOffsetX : tileX * TILE_SIZE),
      renderY: (moving ? fromY * TILE_SIZE + pixelOffsetY : tileY * TILE_SIZE)
    };
  }

  return { setPosition, update, tryMove, getInteractionTarget, getState };
})();
