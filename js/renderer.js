const Renderer = (() => {
  let canvas = null;
  let ctx = null;
  let titleBlink = 0;

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
  }

  function clear() {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#181818';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  function drawTile(tileId, x, y) {
    if (tileId === TILES.VOID) return;

    // Use sprite system if available
    if (typeof Sprites !== 'undefined' && Sprites.getTile) {
      const tileCanvas = Sprites.getTile(tileId);
      if (tileCanvas) {
        ctx.drawImage(tileCanvas, x, y, TILE_SIZE, TILE_SIZE);
        return;
      }
    }

    // Fallback: GB 4-shade grayscale rectangles
    const colors = {
      [TILES.WOOD_FLOOR]: GB_WHITE,
      [TILES.TILE_FLOOR]: GB_LIGHT,
      [TILES.CARPET]: GB_LIGHT,
      [TILES.WALL_H]: GB_LIGHT,
      [TILES.WALL_V]: GB_LIGHT,
      [TILES.WALL_CORNER_TL]: GB_LIGHT,
      [TILES.WALL_CORNER_TR]: GB_LIGHT,
      [TILES.WALL_CORNER_BL]: GB_LIGHT,
      [TILES.WALL_CORNER_BR]: GB_LIGHT,
      [TILES.DOOR_OPEN]: GB_LIGHT,
      [TILES.DOOR_LOCKED]: GB_DARK,
      [TILES.BED_TOP]: GB_WHITE,
      [TILES.BED_BOTTOM]: GB_WHITE,
      [TILES.DESK]: GB_WHITE,
      [TILES.CHAIR]: GB_LIGHT,
      [TILES.TV]: GB_DARK,
      [TILES.SOFA_L]: GB_DARK,
      [TILES.SOFA_M]: GB_DARK,
      [TILES.SOFA_R]: GB_DARK,
      [TILES.BOOKSHELF_TOP]: GB_DARK,
      [TILES.BOOKSHELF_BOTTOM]: GB_DARK,
      [TILES.FRIDGE_TOP]: GB_WHITE,
      [TILES.FRIDGE_BOTTOM]: GB_WHITE,
      [TILES.TABLE]: GB_LIGHT,
      [TILES.SINK]: GB_WHITE,
      [TILES.TOILET]: GB_WHITE,
      [TILES.BATHTUB]: GB_WHITE,
      [TILES.KITCHEN_COUNTER]: GB_LIGHT,
      [TILES.SHOE_RACK]: GB_LIGHT,
      [TILES.RUG]: GB_LIGHT,
      [TILES.PLANT]: GB_DARK,
      [TILES.WINDOW]: GB_WHITE,
      [TILES.CUSHION]: GB_LIGHT,
      [TILES.DOG_BOWL]: GB_DARK,
      [TILES.DINING_TABLE_TL]: GB_LIGHT,
      [TILES.DINING_TABLE_TR]: GB_LIGHT,
      [TILES.DINING_TABLE_BL]: GB_LIGHT,
      [TILES.DINING_TABLE_BR]: GB_LIGHT,
      [TILES.STOVE]: GB_DARK,
      [TILES.WASHING_MACHINE]: GB_WHITE,
      // 3x3 bed
      [TILES.BED_3x3_TL]: GB_DARK, [TILES.BED_3x3_TM]: GB_DARK, [TILES.BED_3x3_TR]: GB_DARK,
      [TILES.BED_3x3_ML]: GB_LIGHT, [TILES.BED_3x3_MM]: GB_LIGHT, [TILES.BED_3x3_MR]: GB_LIGHT,
      [TILES.BED_3x3_BL]: GB_LIGHT, [TILES.BED_3x3_BM]: GB_LIGHT, [TILES.BED_3x3_BR]: GB_LIGHT,
      // 2x3 bed
      [TILES.BED_2x3_TL]: GB_DARK, [TILES.BED_2x3_TR]: GB_DARK,
      [TILES.BED_2x3_ML]: GB_LIGHT, [TILES.BED_2x3_MR]: GB_LIGHT,
      [TILES.BED_2x3_BL]: GB_LIGHT, [TILES.BED_2x3_BR]: GB_LIGHT,
    };

    ctx.fillStyle = colors[tileId] || GB_DARK;
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Add outline for walls
    if (tileId >= TILES.WALL_H && tileId <= TILES.WALL_CORNER_BR) {
      ctx.strokeStyle = GB_BLACK;
      ctx.lineWidth = 0.5;
      ctx.strokeRect(x + 0.5, y + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
    }
  }

  function drawMap(camera) {
    if (typeof GameMap === 'undefined') return;

    const cam = camera.getOffset();
    const startCol = Math.floor(cam.x / TILE_SIZE);
    const startRow = Math.floor(cam.y / TILE_SIZE);
    const endCol = startCol + SCREEN_COLS + 1;
    const endRow = startRow + SCREEN_ROWS + 1;

    // Draw floor layer
    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        if (r < 0 || c < 0 || r >= MAP_ROWS || c >= MAP_COLS) continue;
        const tileId = GameMap.getFloor(c, r);
        if (tileId !== undefined) {
          const screenX = c * TILE_SIZE - cam.x;
          const screenY = r * TILE_SIZE - cam.y;
          drawTile(tileId, screenX, screenY);
        }
      }
    }

    // Draw objects layer
    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        if (r < 0 || c < 0 || r >= MAP_ROWS || c >= MAP_COLS) continue;
        const tileId = GameMap.getObjects(c, r);
        if (tileId !== undefined && tileId !== 0) {
          const screenX = c * TILE_SIZE - cam.x;
          const screenY = r * TILE_SIZE - cam.y;
          drawTile(tileId, screenX, screenY);
        }
      }
    }
  }

  function drawEntities(player, npcs, camera) {
    const cam = camera.getOffset();
    const ps = player.getState();

    // Collect all entities for Y-sorting
    const entities = [];

    // Player
    entities.push({
      x: ps.renderX - cam.x,
      y: ps.renderY - cam.y,
      sortY: ps.renderY,
      type: 'player',
      state: ps
    });

    // NPCs
    if (typeof npcs !== 'undefined' && npcs.getAll) {
      const npcList = npcs.getAll();
      npcList.forEach(npc => {
        entities.push({
          x: npc.tileX * TILE_SIZE - cam.x,
          y: npc.tileY * TILE_SIZE - cam.y,
          sortY: npc.tileY * TILE_SIZE,
          type: 'npc',
          npc: npc
        });
      });
    }

    // Sort by Y
    entities.sort((a, b) => a.sortY - b.sortY);

    // Draw
    entities.forEach(ent => {
      if (ent.type === 'player') {
        drawPlayer(ent.x, ent.y, ent.state);
      } else if (ent.type === 'npc') {
        drawNPC(ent.x, ent.y, ent.npc);
      }
    });
  }

  function drawPlayer(x, y, state) {
    // Use sprite if available
    if (typeof Sprites !== 'undefined' && Sprites.getPlayer) {
      const sprite = Sprites.getPlayer(state.facing, state.animFrame);
      if (sprite) {
        ctx.drawImage(sprite, x, y, TILE_SIZE, TILE_SIZE);
        return;
      }
    }

    // Fallback: simple grayscale dog square
    ctx.fillStyle = GB_LIGHT;
    ctx.fillRect(x + 2, y + 2, 12, 12);
    // Eyes
    ctx.fillStyle = GB_BLACK;
    if (state.facing === 'down' || state.facing === 'left') {
      ctx.fillRect(x + 4, y + 5, 2, 2);
    }
    if (state.facing === 'down' || state.facing === 'right') {
      ctx.fillRect(x + 10, y + 5, 2, 2);
    }
    if (state.facing === 'up') {
      // Show back of head
      ctx.fillStyle = GB_DARK;
      ctx.fillRect(x + 4, y + 3, 8, 4);
    }
    // Ears
    ctx.fillStyle = GB_DARK;
    if (state.facing !== 'up') {
      ctx.fillRect(x + 2, y + 1, 3, 3);
      ctx.fillRect(x + 11, y + 1, 3, 3);
    }
    // Legs animation
    const legOff = state.animFrame === 1 ? 1 : 0;
    ctx.fillStyle = GB_LIGHT;
    ctx.fillRect(x + 4 - legOff, y + 13, 2, 2);
    ctx.fillRect(x + 10 + legOff, y + 13, 2, 2);
  }

  function drawNPC(x, y, npc) {
    // Use sprite if available
    if (typeof Sprites !== 'undefined' && Sprites.getNPC) {
      const sprite = Sprites.getNPC(npc.sprite, npc.facing, npc.animFrame || 0);
      if (sprite) {
        ctx.drawImage(sprite, x, y, TILE_SIZE, TILE_SIZE);
        return;
      }
    }

    // Fallback: grayscale square
    ctx.fillStyle = npc.color || GB_LIGHT;
    ctx.fillRect(x + 2, y + 2, 12, 12);
  }

  function drawOverlay(camera) {
    if (typeof GameMap === 'undefined' || !GameMap.getOverlay) return;

    const cam = camera.getOffset();
    const startCol = Math.floor(cam.x / TILE_SIZE);
    const startRow = Math.floor(cam.y / TILE_SIZE);
    const endCol = startCol + SCREEN_COLS + 1;
    const endRow = startRow + SCREEN_ROWS + 1;

    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        if (r < 0 || c < 0 || r >= MAP_ROWS || c >= MAP_COLS) continue;
        const tileId = GameMap.getOverlay(c, r);
        if (tileId !== undefined && tileId !== 0) {
          const screenX = c * TILE_SIZE - cam.x;
          const screenY = r * TILE_SIZE - cam.y;
          drawTile(tileId, screenX, screenY);
        }
      }
    }
  }

  function drawRoomName(name, alpha) {
    if (!name || alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Background box at top center
    const boxW = name.length * 7 + 16;
    const boxX = Math.floor((CANVAS_WIDTH - boxW) / 2);
    const boxY = 8;

    ctx.fillStyle = GB_DARK;
    ctx.fillRect(boxX, boxY, boxW, 16);
    ctx.strokeStyle = GB_BLACK;
    ctx.lineWidth = 0.5;
    ctx.strokeRect(boxX, boxY, boxW, 16);

    ctx.fillStyle = GB_WHITE;
    ctx.font = '8px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, CANVAS_WIDTH / 2, boxY + 8);

    ctx.restore();
  }

  // Title screen large sprites (drawn at 2x pixel scale)
  function _drawTitlePixels(data, x, y, scale) {
    const pal = { 1: GB_WHITE, 2: GB_LIGHT, 3: GB_DARK, 4: GB_BLACK };
    for (let r = 0; r < data.length; r++) {
      for (let c = 0; c < data[r].length; c++) {
        const v = data[r][c];
        if (v !== 0 && pal[v]) {
          ctx.fillStyle = pal[v];
          ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
        }
      }
    }
  }

  // Large 덕이 sprite for title (16x20 pixels, drawn at 2x = 32x40)
  const TITLE_DOG = [
    [0,0,0,0,4,4,0,0,0,0,4,4,0,0,0,0],
    [0,0,0,4,3,3,4,0,0,4,3,3,4,0,0,0],
    [0,0,0,4,3,2,4,4,4,4,2,3,4,0,0,0],
    [0,0,4,2,2,2,2,2,2,2,2,2,2,4,0,0],
    [0,0,4,2,4,4,2,2,2,4,4,2,2,4,0,0],
    [0,0,4,2,4,1,2,2,2,4,1,2,2,4,0,0],
    [0,0,4,2,2,2,2,4,2,2,2,2,2,4,0,0],
    [0,0,0,4,2,2,3,4,3,2,2,2,4,0,0,0],
    [0,0,0,0,4,1,1,1,1,1,1,4,0,0,0,0],
    [0,0,0,4,2,1,1,1,1,1,1,2,4,0,0,0],
    [0,0,0,4,2,2,3,1,1,3,2,2,4,0,0,0],
    [0,0,0,4,2,2,2,2,2,2,2,2,4,0,0,0],
    [0,0,0,4,2,2,2,2,2,2,2,2,4,0,0,0],
    [0,0,0,4,2,2,4,2,2,4,2,2,4,0,0,0],
    [0,0,0,4,2,4,4,0,0,4,4,2,4,0,0,0],
    [0,0,0,4,4,4,0,0,0,0,4,4,4,0,0,0],
  ];

  // Large 아빠 sprite for title (16x24 pixels, drawn at 2x = 32x48)
  const TITLE_DAD = [
    [0,0,0,0,0,4,4,4,4,4,4,0,0,0,0,0],
    [0,0,0,0,4,3,3,3,3,3,3,4,0,0,0,0],
    [0,0,0,4,3,3,3,3,3,3,3,3,4,0,0,0],
    [0,0,0,4,3,3,2,3,3,2,3,3,4,0,0,0],
    [0,0,0,4,1,1,1,1,1,1,1,1,4,0,0,0],
    [0,0,4,1,4,4,1,1,1,4,4,1,1,4,0,0],
    [0,0,4,1,4,1,1,1,1,4,1,1,1,4,0,0],
    [0,0,4,1,1,1,1,4,1,1,1,1,1,4,0,0],
    [0,0,0,4,1,1,1,1,1,1,1,1,4,0,0,0],
    [0,0,0,0,4,4,1,1,1,1,4,4,0,0,0,0],
    [0,0,0,4,2,2,4,4,4,4,2,2,4,0,0,0],
    [0,0,4,2,2,2,2,2,2,2,2,2,2,4,0,0],
    [0,0,4,1,2,2,2,2,2,2,2,2,1,4,0,0],
    [0,0,4,1,2,2,2,2,2,2,2,2,1,4,0,0],
    [0,0,0,4,2,2,2,2,2,2,2,2,4,0,0,0],
    [0,0,0,4,4,4,4,4,4,4,4,4,4,0,0,0],
    [0,0,0,4,3,3,3,4,4,3,3,3,4,0,0,0],
    [0,0,0,4,3,3,3,4,4,3,3,3,4,0,0,0],
    [0,0,0,4,3,3,3,4,4,3,3,3,4,0,0,0],
    [0,0,0,4,3,3,4,0,0,4,3,3,4,0,0,0],
    [0,0,0,4,4,4,4,0,0,4,4,4,4,0,0,0],
  ];

  function drawTitle(dt) {
    titleBlink += dt;

    // Background - White
    ctx.fillStyle = GB_WHITE;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // === TITLE TEXT (top area, bold blocky style) ===
    // Draw blocky "덕이의 집" title with shadow effect
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Shadow layer
    ctx.fillStyle = GB_DARK;
    ctx.font = 'bold 18px monospace';
    ctx.fillText('덕이의 집', CANVAS_WIDTH / 2 + 1, 28 + 1);

    // Main title
    ctx.fillStyle = GB_BLACK;
    ctx.fillText('덕이의 집', CANVAS_WIDTH / 2, 28);

    // Subtitle
    ctx.fillStyle = GB_DARK;
    ctx.font = 'bold 9px monospace';
    ctx.fillText('DUCKI\'S  HOUSE', CANVAS_WIDTH / 2, 44);

    // Decorative line under title
    ctx.fillStyle = GB_BLACK;
    ctx.fillRect(40, 52, CANVAS_WIDTH - 80, 1);
    ctx.fillStyle = GB_DARK;
    ctx.fillRect(40, 54, CANVAS_WIDTH - 80, 1);

    // === CHARACTER SPRITES (center area) ===
    // 덕이 (left, like Pikachu position) - drawn at 2x scale
    const dogX = CANVAS_WIDTH / 2 - 52;
    const dogY = 68;
    _drawTitlePixels(TITLE_DOG, dogX, dogY, 2);

    // 아빠 (right, like trainer position) - drawn at 2x scale
    const dadX = CANVAS_WIDTH / 2 + 16;
    const dadY = 60;
    _drawTitlePixels(TITLE_DAD, dadX, dadY, 2);

    // Ground shadow under characters
    ctx.fillStyle = GB_LIGHT;
    ctx.fillRect(dogX - 2, dogY + 33, 36, 2);
    ctx.fillRect(dadX - 2, dadY + 43, 36, 2);

    // === PRESS START (blinking) ===
    if (Math.floor(titleBlink / 500) % 2 === 0) {
      ctx.fillStyle = GB_BLACK;
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PRESS  START', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 22);
    }

    // === CREDITS ===
    ctx.fillStyle = GB_DARK;
    ctx.font = '6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('© 2026 BONX FAMILY', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 8);
  }

  function drawDialogue() {
    if (typeof Dialogue !== 'undefined' && Dialogue.isActive()) {
      Dialogue.render(ctx);
    }
  }

  function getContext() {
    return ctx;
  }

  return { init, clear, drawMap, drawEntities, drawOverlay, drawRoomName, drawTitle, drawDialogue, getContext };
})();
