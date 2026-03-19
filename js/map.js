// map.js - Apartment tile map data (20 columns x 15 rows)
//
// Rooms: 현관, 주방, 침실3, WC1, 거실, 침실2, 침실1
//
// Upper floor (rows 1-4): 현관 | 주방 | 침실3
// Hallway (row 5): open corridor connecting everything
// Lower floor (rows 6-13): WC1+침실2 | 거실 | 침실1
//

const V=0, WF=1, TF=2, CP=3, WH=4, WV=5, CTL=6, CTR=7, CBL=8, CBR=9;
const DO=10, DL=11, BT=12, BB=13, DK=14, CH=15, TV=16;
const SL=17, SM=18, SR=19, BST=20, BSB=21, FT=22, FB=23;
const TB=24, SK=25, TL=26, BTH=27, KC=28, SHR=29, RG=30, PL=31;
const WN=32, CU=33, DB=34, DTL=35, DTR=36, DBL=37, DBR=38, ST=39, WM=40;
// 3x3 bed tiles
const B3TL=41, B3TM=42, B3TR=43, B3ML=44, B3MM=45, B3MR=46, B3BL=47, B3BM=48, B3BR=49;
// 2x3 bed tiles
const B2TL=50, B2TR=51, B2ML=52, B2MR=53, B2BL=54, B2BR=55;

// Layer 0: Floor tiles (20 cols x 15 rows)
const floor = [
// col: 0    1    2    3    4    5    6    7    8    9   10   11   12   13   14   15   16   17   18   19
  [  V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V], // row 0
  [  V,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  CP,  CP,  CP,  CP,  CP,  CP,   V], // row 1
  [  V,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  CP,  CP,  CP,  CP,  CP,  CP,   V], // row 2
  [  V,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  CP,  CP,  CP,  CP,  CP,  CP,   V], // row 3
  [  V,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  TF,  CP,  CP,  CP,  CP,  CP,  CP,   V], // row 4
  [  V,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,   V], // row 5: hallway
  [  V,  TF,  TF,  TF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,   V], // row 6
  [  V,  TF,  TF,  TF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,   V], // row 7
  [  V,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,   V], // row 8
  [  V,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,   V], // row 9
  [  V,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,   V], // row 10
  [  V,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,   V], // row 11
  [  V,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,   V], // row 12
  [  V,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,  WF,   V], // row 13
  [  V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V,   V], // row 14
];

// Layer 1: Walls + furniture (0 = empty/transparent)
//
// Upper rooms (rows 1-4):
//   현관: cols 1-4    (4 wide interior)
//   주방: cols 6-11   (6 wide interior), shared wall at col 5 and col 12
//   침실3: cols 13-17 (5 wide interior, carpet)
//   Single walls at col 5 and col 12
//
// Lower rooms (rows 6-13):
//   WC1: cols 1-3, rows 6-7 (3x2)
//   침실2: cols 1-4, rows 8-13 (4x6)
//   거실: cols 5-13, rows 6-13 (9x8, main hub)
//   침실1: cols 15-18, rows 6-13 (4x8)
//   Wall at col 4/5, col 14
//
const objects = [
// col: 0    1    2    3    4    5    6    7    8    9   10   11   12   13   14   15   16   17   18   19
  [  V, CTL,  WH,  WH,  WH, CTR, CTL,  WH,  WH,  WH,  WH,  WH, CTR, CTL,  WH,  WH,  WH,  WH, CTR,   V], // row 0
  [  V,  WV,   0,   0,   0,  WV,  KC,  KC,  KC,  ST,   0,  FT,  WV,   0,   0,B3TL,B3TM,B3TR,  WV,   V], // row 1
  [  V,  WV,   0,   0,   0,  WV,   0,   0,   0,   0,   0,  FB,  WV,   0,   0,B3ML,B3MM,B3MR,  WV,   V], // row 2
  [  V,  WV,   0,   0,   0,  WV,   0, DTL, DTR,   0,  SK,   0,  WV,  DK,   0,B3BL,B3BM,B3BR,  WV,   V], // row 3
  [  V,  WV,   0,   0,   0,  WV,   0, DBL, DBR,   0,   0,  DB,  WV,  CH,   0,   0,   0,   0,  WV,   V], // row 4
//       |---------- hallway row 5: open corridor with doors ---------|
  [  V,   0,   0,  DO,   0,   0,  DO,   0,   0,   0,   0,   0,   0,  DO,  DO,   0,   0,  DO,   0,   V], // row 5
//       WC1 |     |------------ 거실 -----------|     |     |--- 침실1 ---|
  [  V,  WV,  TL,   0,  WV,   0,   0,   0,   0,  TV,   0,   0,   0,   0,  WV,   0,   0,   0,  WV,   V], // row 6
  [  V, CBL,  WH,  DO, CBR,   0,   0,   0,   0,   0,   0,   0,   0,   0,  WV,   0,   0,   0,  WV,   V], // row 7
//       침실2|     |------------ 거실 -----------|     |     |--- 침실1 ---|
  [  V,  WV,   0,   0,  WV,   0,   0,   0,   0,   0,   0,   0,   0,   0,  WV,   0,B2TL,B2TR,  WV,   V], // row 8
  [  V,  WV,   0,   0,  DO,   0,   0,   0,   0,   0,   0,   0,   0,   0,  WV,   0,B2ML,B2MR,  WV,   V], // row 9
  [  V,  WV,   0,   0,  WV,   0,  SL,  SM,  SM,  SR,   0,  CU,   0,   0,  WV,   0,B2BL,B2BR,  WV,   V], // row 10
  [  V,  WV,   0,   0,  WV,   0,   0,   0,  DB,   0,  RG,  RG,   0,   0,  WV,   0,  DK,   0,  WV,   V], // row 11
  [  V,  WV,  DK,   0,  WV,   0,   0,   0,   0,   0,  RG,  RG,   0,   0,  WV,   0,  CH,   0,  WV,   V], // row 12
  [  V,  WV,  CH,   0,  WV,   0,   0,   0,   0,   0,   0,   0,   0,   0,  WV,   0,   0,   0,  WV,   V], // row 13
  [  V, CBL,  WH,  WH, CBR, CBL,  WH,  WH,  WH,  WH,  WH,  WH,  WH,  WH, CBR, CBL,  WH,  WH, CBR,   V], // row 14
];

// Layer 2: Overlay
const overlay = [];
for (let y = 0; y < 15; y++) {
  overlay.push(new Array(20).fill(0));
}

const GameMap = {
  MAP_COLS: 20,
  MAP_ROWS: 15,
  layers: [floor, objects, overlay],

  getFloor(x, y) {
    if (y < 0 || y >= this.MAP_ROWS || x < 0 || x >= this.MAP_COLS) return V;
    return this.layers[0][y][x];
  },

  getObjects(x, y) {
    if (y < 0 || y >= this.MAP_ROWS || x < 0 || x >= this.MAP_COLS) return 0;
    return this.layers[1][y][x];
  },

  getOverlay(x, y) {
    if (y < 0 || y >= this.MAP_ROWS || x < 0 || x >= this.MAP_COLS) return 0;
    return this.layers[2][y][x];
  },

  isSolid(x, y) {
    if (x < 0 || x >= this.MAP_COLS || y < 0 || y >= this.MAP_ROWS) return true;
    const floorTile = this.getFloor(x, y);
    if (floorTile === 0) return true;
    const obj = this.getObjects(x, y);
    if (obj === 0) return false;
    return SOLID_TILES.has(obj);
  },

  getRoomAt(x, y) {
    for (const room of this.rooms) {
      if (x >= room.x1 && x <= room.x2 && y >= room.y1 && y <= room.y2) {
        return room.name;
      }
    }
    return null;
  },

  rooms: [
    { name: '현관', x1: 1, y1: 1, x2: 4, y2: 4 },
    { name: '주방', x1: 6, y1: 1, x2: 11, y2: 4 },
    { name: '침실 3 (쌍둥이방)', x1: 13, y1: 1, x2: 17, y2: 4 },
    { name: '화장실 1', x1: 1, y1: 5, x2: 3, y2: 7 },
    { name: '거실', x1: 5, y1: 5, x2: 13, y2: 13 },
    { name: '침실 2 (서재)', x1: 1, y1: 8, x2: 3, y2: 13 },
    { name: '침실 1 (부모님방)', x1: 15, y1: 5, x2: 18, y2: 13 },
  ],

  tileNames: {
    0: 'tile_void', 1: 'tile_wood_floor', 2: 'tile_tile_floor', 3: 'tile_carpet',
    4: 'tile_wall_h', 5: 'tile_wall_v', 6: 'tile_wall_corner_tl', 7: 'tile_wall_corner_tr',
    8: 'tile_wall_corner_bl', 9: 'tile_wall_corner_br', 10: 'tile_door_open', 11: 'tile_door_locked',
    12: 'tile_bed_top', 13: 'tile_bed_bottom', 14: 'tile_desk', 15: 'tile_chair',
    16: 'tile_tv', 17: 'tile_sofa_l', 18: 'tile_sofa_m', 19: 'tile_sofa_r',
    20: 'tile_bookshelf_top', 21: 'tile_bookshelf_bottom', 22: 'tile_fridge_top', 23: 'tile_fridge_bottom',
    24: 'tile_table', 25: 'tile_sink', 26: 'tile_toilet', 27: 'tile_bathtub',
    28: 'tile_kitchen_counter', 29: 'tile_shoe_rack', 30: 'tile_rug', 31: 'tile_plant',
    32: 'tile_window', 33: 'tile_cushion', 34: 'tile_dog_bowl',
    35: 'tile_dining_table_tl', 36: 'tile_dining_table_tr',
    37: 'tile_dining_table_bl', 38: 'tile_dining_table_br',
    39: 'tile_stove', 40: 'tile_washing_machine',
    41: 'tile_bed_3x3_tl', 42: 'tile_bed_3x3_tm', 43: 'tile_bed_3x3_tr',
    44: 'tile_bed_3x3_ml', 45: 'tile_bed_3x3_mm', 46: 'tile_bed_3x3_mr',
    47: 'tile_bed_3x3_bl', 48: 'tile_bed_3x3_bm', 49: 'tile_bed_3x3_br',
    50: 'tile_bed_2x3_tl', 51: 'tile_bed_2x3_tr',
    52: 'tile_bed_2x3_ml', 53: 'tile_bed_2x3_mr',
    54: 'tile_bed_2x3_bl', 55: 'tile_bed_2x3_br'
  }
};
