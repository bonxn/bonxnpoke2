const Camera = (() => {
  let x = 0;
  let y = 0;

  function update(playerTileX, playerTileY, playerPixelOffsetX, playerPixelOffsetY) {
    // Center camera on player (in logical pixels)
    const playerPxX = playerTileX * TILE_SIZE + playerPixelOffsetX;
    const playerPxY = playerTileY * TILE_SIZE + playerPixelOffsetY;

    let targetX = playerPxX - Math.floor(CANVAS_WIDTH / 2) + Math.floor(TILE_SIZE / 2);
    let targetY = playerPxY - Math.floor(CANVAS_HEIGHT / 2) + Math.floor(TILE_SIZE / 2);

    // Clamp to map boundaries
    const mapPixelW = (typeof MAP_COLS !== 'undefined' ? MAP_COLS : 30) * TILE_SIZE;
    const mapPixelH = (typeof MAP_ROWS !== 'undefined' ? MAP_ROWS : 25) * TILE_SIZE;

    targetX = Math.max(0, Math.min(targetX, mapPixelW - CANVAS_WIDTH));
    targetY = Math.max(0, Math.min(targetY, mapPixelH - CANVAS_HEIGHT));

    // Snap (Pokemon Gold style)
    x = Math.round(targetX);
    y = Math.round(targetY);
  }

  function getOffset() {
    return { x, y };
  }

  return { update, getOffset };
})();
