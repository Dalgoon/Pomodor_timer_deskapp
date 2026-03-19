# Pomodoro Timer Desktop App (Updated)

실물 원반형 뽀모도로 타이머를 모방한 Electron 데스크톱 앱.

## Proposed Changes

### Project Setup

#### [NEW] [package.json](file:///c:/Users/user/.gemini/antigravity/Pomodoro_Timer/package.json)
- Electron + axios(사운드 다운로드용) 의존성
- `npm start` → Electron 앱 실행
- `npm run download-sounds` → 무료 알림음 자동 다운로드 스크립트 실행

#### [NEW] [download-sounds.js](file:///c:/Users/user/.gemini/antigravity/Pomodoro_Timer/download-sounds.js)
- 무료 사운드 파일을 `assets/sounds/` 폴더에 자동 다운로드
- 사용 소스: **Pixabay / 공개 도메인 CDN URL** (무료·저작권 없음)
- 다운로드 목록: `bell.mp3`, `chime.mp3`, `ding.mp3`, `digital.mp3`, `soft.mp3`
- 이미 파일이 있으면 스킵

---

### Electron Main Process

#### [NEW] [main.js](file:///c:/Users/user/.gemini/antigravity/Pomodoro_Timer/main.js)
- 프레임리스 원형 창, 투명 배경 (`frame: false`, `transparent: true`)
- 기본 `alwaysOnTop: false`, IPC로 토글 가능
- `ipcMain`핸들: `toggle-always-on-top`, `toggle-mini-mode`, `play-sound`, `minimize`, `close`
- 창 크기: 기본 창 280×280px / 미니 모드 활성화 시 140×140px으로 축소(1/4 크기) 및 항상 위 고정(Always On Top)

#### [NEW] [preload.js](file:///c:/Users/user/.gemini/antigravity/Pomodoro_Timer/preload.js)
- `contextBridge`로 renderer에 안전한 API 노출
  - `electronAPI.toggleAlwaysOnTop()` → 최상위 토글 (반환값: 현재 상태)
  - `electronAPI.toggleMiniMode()` → 미니 모드 윈도우 리사이징 및 항상 위 토글
  - `electronAPI.minimize()`, `electronAPI.close()`
  - `electronAPI.playSound(fileName)` → main에서 재생 요청

---

### UI (Renderer)

#### [MODIFY] [index.html](file:///c:/Users/user/.gemini/antigravity/Pomodoro_Timer/index.html)
- **아날로그 타이머 화면(변경)**: 
  - `<svg class="analog-timer">`를 추가하여 하얀 바탕에 남은 시간만큼 색칠된 부채꼴 표시
  - **눈금 및 숫자 표시**: 타이머 테두리에 눈금선과 5분 단위(5, 10, ... 60) 숫자 요소를 표시
  - **중앙 조절 원**: 타이머 정중앙에 마우스 휠 조작을 가이드하는 컨트롤 원 UI 추가
  - **디지털 시계**: 타이머 정중앙 하단부에 남은 시간을 직관적으로 보여주는 텍스트 요소 추가
- **설정 패널(수정)**:
  - Work Time 입력 필드 (기본 25분)
  - Break Time 입력 필드 (기본 5분)

#### [MODIFY] [styles.css](file:///c:/Users/user/.gemini/antigravity/Pomodoro_Timer/styles.css)
- 아날로그 모드 스타일 가이드
  - 타이머 배경을 하얀색으로 변경, 기존 링 숨김, 눈금 및 숫자 스타일 추가
  - **중앙 조절 원 및 하단 디지털 시계**: 시인성을 해치지 않는 조화로운 스타일 적용
- **미니 모드 클래스 (`.mini-mode`)**
  - 원판과 색깔 부채꼴 등 필수 요소만 보이도록 중앙 원, 하단 디지털 시계, 눈금 등 부가 요소 숨김 처리
  - 크기가 1/4 (가로/세로 절반인 140px)로 줄어들어도 색깔 부채꼴이 스케일에 맞게 렌더링되도록 조정

#### [MODIFY] [renderer.js](file:///c:/Users/user/.gemini/antigravity/Pomodoro_Timer/renderer.js)
- **부채꼴 드로잉 로직**: 남은 시간을 환산하여 SVG 동적 계산.
- **휠 스크롤 리모컨**: 중심부 컨트롤 원 내부에서 `wheel` 이벤트 감지 시 동작 방향에 따라 5분 단위로 시간 즉시 증감
- **더블 클릭 미니모드**: 타이머 메인 영역(원판 바탕) `dblclick` 시 미니 모드 클래스를 토글하고 `electronAPI.toggleMiniMode()` 호출
- **디지털 시계 업데이트**: 중앙 아래 텍스트도 매 초 타이머 틱마다 함께 `MM:SS` 로 갱신
- **Custom Times 저장**: 설정 패널에서 입력받은 값을 저장 및 적용
- 모드(Analog/Digital) 토글 시 UI Update 분기 처리
- 타이머 리셋 시 새로 설정된 시간 적용

---

## Key Design Decisions

| 항목 | 결정 | 이유 |
|---|---|---|
| Always-on-top | **토글 버튼** (기본 OFF) | 사용자 선택권 부여 |
| 색상 | CSS 변수 5가지 프리셋 | 다크/밝은 톤 모두 지원 |
| 알림음 | `assets/sounds/` 로컬 파일 | 오프라인 동작 보장 |
| 사운드 다운로드 | 공개 도메인 CDN에서 `npm run download-sounds` | 저작권 없는 무료 음원 |
| 설정 저장 | `localStorage` | 재시작 시 설정 유지 |

## Verification Plan

### Automated
- `npm run download-sounds` → 5개 사운드 파일 다운로드 확인
- `npm start` → 앱 실행 확인

### Manual (사용자)
1. 원형 타이머 UI 표시 확인
2. 톱니바퀴 → 설정 패널 열기
3. 색상 테마 변경 → 즉시 적용 확인
4. 알림음 변경 → 미리듣기 또는 타이머 완료 시 재생 확인
5. 최상위 토글 → 다른 창 위에 고정/해제 확인
6. 앱 재시작 후 설정 유지 확인
