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

## 2026-03-19: 이동 버그 수정
- **증상**: 덕이가 왼쪽으로만 이동 가능, 다른 방향 불가
- **원인**: `TILES.VOID=0`이 `SOLID_TILES`에 포함 → objects 레이어에서 빈 칸(=0)이 모두 VOID로 판정되어 통행 불가
- **수정**: `isSolid()` 로직 변경 — floor==VOID면 벽(true), obj==0이면 통과(false), 이후 SOLID_TILES 판정

## 2026-03-19: 맵 크기 조정
- 초기 맵 30x22 → 너무 넓어서 16x12로 축소 → 너무 좁아서 20x15로 최종 확정
- 방 구성: 현관(1-4,1-4), 주방(6-12,1-4), 침실3(13-18,1-4), WC1(1-3,6-7), 침실2(1-3,8-13), 거실(5-13,6-13), 침실1(15-18,6-13)
- 복도(row 5)로 상/하층 연결, 단일 연속 맵 유지

## 2026-03-19: 배경음악 — 외부 mp3 로딩 시스템
- 저작권 문제로 프로그래밍 BGM 재생성 대신 외부 파일 로딩 방식 채택
- `bgm.mp3`를 프로젝트 루트에 배치, HTML5 Audio로 로드
- 로드 실패 시 프로그래밍 칩튠 BGM 폴백 자동 전환
- SFX(step, talk, text, locked)는 기존 Web Audio API 유지

## 2026-03-19: 타이틀 화면 리디자인
- 포켓몬 옐로우 한국판 타이틀 화면 레퍼런스 기반 재구성
- TITLE_DOG (덕이, 피카츄 위치), TITLE_DAD (아빠, 트레이너 위치) 대형 픽셀아트 배열
- White 배경, "덕이의 집" 굵은 제목 + 그림자, "DUCKI'S HOUSE" 부제
- "PRESS START" 깜빡임, "© 2026 BONX FAMILY" 크레딧

## 2026-03-19: GitHub Pages 배포
- 리포: `bonxn/bonxnpoke2`, 브랜치: `bonxn/pokemon-house-game`
- private → public 전환 후 GitHub Pages 활성화
- 배포 URL: https://bonxn.github.io/bonxnpoke2/

## 2026-03-19: 모바일 Game Boy 스타일 터치 컨트롤
- `@media (pointer: coarse)` 로 터치 디바이스에서만 컨트롤 표시
- 좌하단: D-Pad (3x3 그리드, 방향 4버튼 + 중앙 십자)
- 우하단: A 버튼(Space=상호작용), B 버튼(Enter=대화 진행)
- Game Boy 외관 재현: 어두운 배경(#282828), 십자키 인셋 쉐도우, 빨간 원형 A/B 버튼
- 멀티터치 지원: touchId 추적으로 동시 입력 처리
- 캔버스 높이 자동 조정: `max-height: calc(100vh - 180px)`
