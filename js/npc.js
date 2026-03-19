const NPCManager = {
  npcs: [
    {
      id: 'dad',
      name: '아빠',
      tileX: 7,
      tileY: 11,
      facing: 'down',
      sprite: 'npc_dad',
      dialogueIndex: 0,
      dialogues: [
        ['덕이야~ 잘 놀고 있어?', '오늘 날씨가 좋다. 산책 갈까?'],
        ['아빠가 TV 보고 있으니까', '조금만 기다려, 덕이.'],
        ['덕이는 정말 귀엽다!', '우리 집 최고의 가족이야.'],
        ['배고프면 밥그릇 확인해봐!']
      ]
    },
    {
      id: 'mom',
      name: '엄마',
      tileX: 9,
      tileY: 3,
      facing: 'down',
      sprite: 'npc_mom',
      dialogueIndex: 0,
      dialogues: [
        ['덕이~ 주방에 오면 안 돼!', '위험한 게 많단다.'],
        ['간식 줄까? 잠깐만 기다려~'],
        ['엄마가 맛있는 거 만들고 있어.', '저녁에 다 같이 먹자!'],
        ['덕이 밥그릇에 사료 넣어뒀어!', '가서 먹어~']
      ]
    },
    {
      id: 'twin1',
      name: '첫째',
      tileX: 15,
      tileY: 2,
      facing: 'left',
      sprite: 'npc_twin',
      dialogueIndex: 0,
      dialogues: [
        ['덕이! 같이 놀자!', '공 가져와, 공!'],
        ['숙제하고 있어...', '나중에 놀아줄게, 덕이.'],
        ['덕이는 누구를 더 좋아해?', '나? 동생?']
      ]
    },
    {
      id: 'twin2',
      name: '둘째',
      tileX: 15,
      tileY: 3,
      facing: 'down',
      sprite: 'npc_twin',
      dialogueIndex: 0,
      dialogues: [
        ['덕이~ 이리 와!', '내가 간식 줄게!'],
        ['형이랑 게임하고 있어.', '덕이도 구경할래?'],
        ['덕이 귀여워~', '쓰다듬어 줄게!']
      ]
    }
  ],

  getNPCAt(x, y) {
    return this.npcs.find(npc => npc.tileX === x && npc.tileY === y) || null;
  },

  getNextDialogue(npc) {
    const lines = npc.dialogues[npc.dialogueIndex];
    npc.dialogueIndex = (npc.dialogueIndex + 1) % npc.dialogues.length;
    return lines;
  },

  facePlayer(npc, playerX, playerY) {
    const dx = playerX - npc.tileX;
    const dy = playerY - npc.tileY;
    if (Math.abs(dx) > Math.abs(dy)) {
      npc.facing = dx > 0 ? 'right' : 'left';
    } else {
      npc.facing = dy > 0 ? 'down' : 'up';
    }
  },

  getAll() {
    return this.npcs;
  },

  update(dt) {
    // NPCs are stationary for now
  }
};

// Alias for compatibility with main.js/player.js/renderer.js
const NPCs = NPCManager;
