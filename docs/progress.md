# 진행 기록

## 2026-03-19: 프로젝트 초기 설정
- 소크라테스식 문답으로 게임 사양 확정
  - 플레이어: 덕이 (갈색 소형 강아지)
  - NPC: 아빠, 엄마, 쌍둥이 아들 2명
  - 맵: 힐스테이트 수지구청역 아파트 도면 기반
- 도면 분석 → 맵 레이아웃 확정 (현관 좌상단, 거실 중앙하단, WC1 복도, WC2 침실1 내부)
- 엣지케이스 발견 및 반영: 현관 잠금, 덕이 쿠션/밥그릇, 타이틀 화면, BGM/효과음
- 병렬 워크트리 전략 수립 (Agent A/B/C)
- 문서 구조 생성 (CLAUDE.md, docs/)

## 2026-03-19: v1 구현 완료
- 3개 서브에이전트 워크트리 병렬 실행
  - Agent A (core-engine): index.html, game loop, input, camera, player, audio, renderer, main
  - Agent B (map-sprites): 30x22 3-layer 타일맵, 41개 타일 + 8 덕이 + 3 NPC 스프라이트 (총 970줄)
  - Agent C (npc-dialogue): NPC 4명 데이터/대사, Pokemon 스타일 대화창 시스템
- 통합 이슈 14개 발견 및 수정:
  - SOLID_TILES const 중복 선언 (SyntaxError) → map.js에서 제거
  - NPCManager vs NPCs 네이밍 → alias + getAll()/update() 추가
  - Sprites.init() 미호출 → main.js에 추가
  - Sprites.getTile/getPlayer/getNPC 누락 → 추가
  - Renderer drawMap flat array vs per-tile API → per-tile로 통일
  - getObjectAt/getFloorAt → getObjects/getFloor로 수정
  - Dialogue.show() 인자 불일치 → (speakerName, lines) 형식으로 수정
  - NPC spriteId → sprite 프로퍼티명 수정
  - MAP_COLS/MAP_ROWS 글로벌 상수 추가
  - facePlayer 호출 추가
- 덕이 시작 위치: (14, 17) 거실 쿠션 옆

## 2026-03-19: 디자인 스타일 적용 (GB 그레이스케일)
- 포켓몬스터 금 한글판 (Game Boy) 레퍼런스 이미지 5장 분석
- `docs/DesignPrinciple.md` 작성: 10개 섹션 (팔레트, 바닥, 벽, 가구, 캐릭터, 대화창, UI, 디더링, 안티패턴, 체크리스트)
- 전체 컬러 → 4색 그레이스케일 전환:
  - sprites.js: 모든 스프라이트 GB_PAL {White, Light Gray, Dark Gray, Black}으로 재작업
  - renderer.js: 폴백 컬러, 타이틀 화면, 방이름 팝업 모두 그레이스케일
  - dialogue.js: White 배경 + Black 테두리/텍스트 (원작 스타일), 이름 태그 제거
  - constants.js: GB_WHITE/GB_LIGHT/GB_DARK/GB_BLACK 상수 추가
- CLAUDE.md 업데이트: 디자인 원칙 반영, DesignPrinciple.md 참조 명시

## 2026-03-19: 스프라이트 High-Fidelity 재작업
- 레퍼런스 이미지 재분석: 단순 실루엣 → 포켓몬 골드 원작 수준 디테일 필요
- DesignPrinciple.md 업데이트:
  - 가구 규칙에 3D 깊이감, 내부 디테일, 텍스처 디더링 규칙 추가
  - 캐릭터 규칙에 얼굴 특징, 옷 주름, 머리카락 결 등 상세 규칙 추가
- sprites.js 전면 재작업:
  - 덕이 8프레임: 눈 하이라이트, 코/입 디테일, 등줄기 라인, 발톱, 걷기 바운스
  - NPC 3종: 눈 하이라이트, 옷 칼라/벨트/주름 디테일, 포켓몬 트레이너 프로포션
  - 바닥 3종: 나무결 액센트, 타일 줄눈선, 정확한 디더링 패턴
  - 벽 6종: 벽돌 모르타르 텍스처, 몰딩, 모서리 그림자
  - 가구 30종+: 책장 선반 구분/책 블록, TV 글레어/버튼, 소파 쿠션 디더링,
    침대 주름선, 냉장고 손잡이/경첩, 화분 개별 잎사귀, 싱크대 수전,
    세탁기 동심원 문, 스토브 버너 등 모든 가구에 내부 디테일 추가
