# 덕이의 집 탐험 - 포켓몬 골드 스타일 픽셀 게임

## 프로젝트 개요
가족 아파트(힐스테이트 수지구청역, 단층)를 포켓몬 금 버전(GBC) 스타일 탑다운 픽셀 게임으로 구현.
플레이어는 갈색 소형 강아지 **덕이**로, 방향키로 집안 탐험, Space/Enter로 NPC 대화.

## 기술 스택
- HTML Canvas + 바닐라 JS (빌드 도구 없음)
- 16x16 타일, 3x 스케일 → 48px 렌더링
- 스프라이트: 외부 이미지 없이 Canvas 프로그래밍 생성
- 오디오: 외부 bgm.mp3 (HTML5 Audio) + Web Audio API 칩튠 폴백 / SFX는 Web Audio API
- 모바일: CSS `@media (pointer: coarse)` + 터치 이벤트 기반 Game Boy 스타일 컨트롤

## 디자인 원칙
- **4색 그레이스케일 전용** (GB_WHITE #E8E8E8, GB_LIGHT #A0A0A0, GB_DARK #585858, GB_BLACK #181818)
- 포켓몬스터 금 한글판 (Game Boy, 1999) 오리지널 스타일 준수
- 컬러 사용 절대 금지, 디더링 패턴으로 중간 톤 표현
- 단일 연속 맵 (방 전환 로딩 없음)
- 모든 에셋은 코드로 생성 (외부 파일 의존성 제로)
- **디자인 작업 시 반드시 `docs/DesignPrinciple.md` 참조**

## 주의사항
- `js/` 파일은 모듈이 아닌 전역 스크립트 (script 태그 순서 중요)
- 로드 순서: constants → sprites → map → input → camera → player → audio → npc → dialogue → renderer → main
- `imageSmoothingEnabled = false` 필수 (픽셀아트 선명도)
- 브라우저 오디오 정책: 사용자 첫 입력 후 AudioContext 활성화
- `isSolid()` 충돌 판정: floor==VOID → 벽, obj==0 → 통과, 그 외 SOLID_TILES 참조
- 모바일 컨트롤은 `index.html` 내 `#mobile-controls` DIV로 구현, `input.js`에서 터치 이벤트 바인딩

## 실행 방법
```
python3 -m http.server 8080
# 브라우저에서 http://localhost:8080 접속
```

## 배포
- GitHub Pages: https://bonxn.github.io/bonxnpoke2/
- 리포: `bonxn/bonxnpoke2` (public), 브랜치: `bonxn/pokemon-house-game`

## 맵 구조 (20x15)
- 상단(rows 1-4): 현관(1-4) | 주방(6-12) | 침실3(13-18)
- 복도(row 5): 전체 연결 통로
- 하단(rows 6-13): WC1(1-3,6-7) + 침실2(1-3,8-13) | 거실(5-13) | 침실1(15-18)
- NPC: 아빠(7,11 거실), 엄마(9,3 주방), 쌍둥이(15,2 / 15,3 침실3)
- 덕이 시작: (9,9) 거실 중앙

## 문서 구조
- `docs/DesignPrinciple.md` — **디자인 기준 문서** (팔레트, 스프라이트, 대화창, 디더링, 모바일 컨트롤)
- `docs/progress.md` — 완료 작업, 상세 경위
- `docs/plan-*.md` — 기능별 계획, 설계 결정
