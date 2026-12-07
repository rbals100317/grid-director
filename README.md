# GRID DIRECTOR · Formula Edition

RIFT DIRECTOR의 포뮬러 레이싱 팀 단장 버전입니다. 2026년 개막 발표 라인업과 최초 발표 캘린더를 바탕으로 만든 비공식 팬 게임이며 경기 결과, 성능, 계약과 급여는 가상 데이터입니다.

## 실행

정적 웹 파일이므로 웹 서버에서 별도 설치 없이 실행됩니다. 로컬 실행은 이 디렉터리에서 `python3 -m http.server 8080` 후 브라우저에서 `http://localhost:8080`를 방문하세요.

## 게임

- 11팀, 22명 주전 드라이버, 24라운드 및 커스텀 팀
- Q1/Q2/Q3 퀄리파잉, 랩 단위 AI 레이스, 라이브 순위, 타이어 마모, 피트전략, 날씨·SC/VSC·리타이어
- 팀 프린시펄의 공격/균형/절약 및 피트인 지시, 실시간 진행 또는 같은 엔진으로 자동 스킵
- 차량 R&D, 훈련과 기술진, 드라이버 영입/계약, 예산 및 이사회, 시즌 순위 및 기록
- 브라우저 자동 저장, 10개 슬롯, JSON 가져오기·내보내기

서버 계정 및 원본 RIFT DIRECTOR 저장 기록은 복사하지 않았습니다. 모든 진행은 브라우저에 저장됩니다.

## 검증

`npm test`: Node.js에서 그리드, 퀄리파잉, 피트 전략, 저장 후 동일 RNG 결과, 시즌 정산 및 24라운드 전체 진행을 점검합니다.

자료: [2026 개막 라인업](https://www.formula1.com/en/latest/article/who-are-the-2026-formula-1-drivers.3mVj9UTWK7Puz2QuScnzuz), [2026 최초 발표 일정](https://corp.formula1.com/formula-1-and-fia-announce-2026-calendar/).
