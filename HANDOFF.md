# HANDOFF

## 2026-12-17 19:25 | Claude | '19일에 식사' 인식 추가 + 도움말 문구
- **변경 파일**: `할일봇/bot.py`(`korean_date`의 'D일' 정규식·`rest`의 '에' 제거·`selftest` 단언 3줄), `index.html`(도움말 한 줄)
- **핵심 변경**: '월 없는 19일 식사'는 원래 이번 달(지났으면 다음 달)로 인식됨(12/19 송년회 #104로 확인). 빠져 있던 '19일에 식사', '12월 19일에 식사'(조사 '에')를 추가. '에어컨'처럼 붙은 글자는 건드리지 않음.
- **실패·함정**: '19일식사'(띄어쓰기 없음)는 '3일간 출장' 등과 헷갈려 일부러 제외. 봇 재시작은 `작업현황판/start_servers.py`가 지켜보다 약 60초 뒤 자동으로 다시 띄움(할일봇 PID만 종료, 포카리봇은 그대로).
- **검증**: `python bot.py --test` ok, 재시작 후 `bot.log` '시작'·ntfy 폴링 재개 확인, 새 문장 파싱 4건 확인. **미검증**: 폰에서 실제 입력.
- **다음 할 일**: 12/19에 같은 '송년회'가 #104·#105 두 개(시험 중복) — 사용자가 하나 삭제.

## 2026-12-17 12:05 | Claude | 삭제 간헐 실패 원인(ntfy 429) 대응
- **변경 파일**: `relay/worker.js`(ntfy 전달 재시도·거절 사유 로그), `index.html`(`scheduleAction` 전송 1회 자동 재시도, 실패 문구에 사유 표시)
- **핵심 변경**: 폰 요청은 Worker에 도착하는데 Worker→`ntfy.sh`에서 가끔 **429**(한도)가 나 502가 돌아와 앱이 '전송을 확인하지 못했어요'를 띄움(Worker 로그로 확인). Worker가 429/5xx면 최대 6회 쉬며 재시도, 앱도 실패 시 1.5초 뒤 1회 재시도. 실패 문구 끝에 `(서버 응답 NNN)`/`(연결 안 됨)`/`(시간 초과)` 표시.
- **실패·함정**: 1초 간격 연속 시험은 20% 실패(429), 12초 간격은 12/12 성공 → 한도는 Cloudflare 공용 출구 주소 때문으로 추정. 근본 해결은 ntfy 의존 제거(Cloudflare KV 큐 + 봇이 Worker를 폴링) 또는 ntfy.sh 계정 토큰 — 아직 안 함. 파이썬 `urllib` 기본 접속정보는 Cloudflare가 403(1010)으로 막음 → 시험은 curl 사용.
- **검증**: 앱과 같은 HMAC 서명(`del|102||ts`)을 curl로 중계에 보냄 → 봇 로그 `웹 요청 del 102` 처리·웹 올리기, `todos.json` items에서 #102 제거 확인. **미검증**: 폰에서 실제 눌러서 성공하는지.
- **다음 할 일**: 폰에서 재시험. 또 429 계열 실패가 반복되면 ntfy 의존 제거(위 근본 해결) 진행.

## 2026-12-17 11:25 | Claude | 상단 사용법 도움말 버튼
- **변경 파일**: `index.html`(`.help-btn`·`.brand-tools` 헤더, `<dialog id="help">`, `helpBtn`/`helpClose` 핸들러, 관련 CSS)
- **핵심 변경**: 헤더 '일정관리' 옆에 작은 `?` 버튼. 누르면 네이티브 모달(`showModal`)로 사용법 표시: 일정 넣는 문법, 완료·미루기·삭제(웹은 `#46 삭제해줘`처럼 '해줘'까지 써야 삭제로 인식 — 안 쓰면 새 일정으로 추가됨), 상태 표시 뜻, 텔레그램 전용 `@` 명령. 내용 출처는 `할일봇/bot.py`의 `HELP_TEXT`와 `index.html`의 `deleteEnding`.
- **결정 이유**: 기존 `#editor` 다이얼로그 스타일(`.editor`, `.edit-head`)을 재사용해 모바일에서 아래 시트로 뜬다. 바깥 눌러 닫기는 `closedby="any"` + 사파리용 대체 코드.
- **검증**: 로컬 서버로 모바일(375px)·데스크톱에서 열기/닫기·포커스 복귀·본문 스크롤 확인, 인라인 스크립트 문법 검사 통과. **미검증**: 실제 폰(PWA) 화면, `tests/ui.test.cjs`(playwright 없음).
- **다음 할 일**: 봇 명령이 바뀌면 도움말 문구도 같이 고치기. 없으면 없음.

## 2026-12-17 10:40 | Claude | 웹 완료/삭제 전송 실패 → Cloudflare 중계로 전환
- **변경 파일**: `index.html`(`RELAY` 상수, `sendAct`의 fetch 주소), `tests/ui.test.cjs`(모킹 주소 ntfy.sh → 중계), `relay/worker.js`·`relay/wrangler.toml`(신규)
- **핵심 변경**: 앱이 `ntfy.sh`로 직접 POST하던 것을 `https://schedule-relay.cgplaner.workers.dev/<topic>`으로 보낸다. Worker가 출처(`https://changgyun2631.github.io`)와 주소(비밀값 `TOPIC`)를 확인한 뒤 서버에서 `ntfy.sh`로 전달한다. 봇(`할일봇/bot.py`)은 그대로이고 ntfy를 그대로 폴링한다.
- **결정 이유**: 12-17 `ntfy.sh`가 브라우저 `Origin` 헤더가 붙은 POST를 모두 403 `blocked`(origin `ntlb`)로 거절. curl(Origin 없음)은 200. 앱 코드는 10-28 이후 변경 없음 → 서비스 쪽 변경으로 판단. 원인 문서는 못 찾음(미확인).
- **실패·함정**: `ntfy.sh` 정책이 영구인지 불명. Worker도 막힐 수 있음(서버 IP 차단 시). wrangler 로그인은 권한이 넓음(billing 등) → 끝나면 Cloudflare 설정 > 연결된 앱에서 해제 권장. workers.dev 하위 주소 `cgplaner` 등록됨(Cloudflare 계정 `vivalavida2631@gmail.com`). `relay/.wrangler/`는 git 제외.
- **사용자 확정사항**: 유료 서비스 금지(Workers 무료 플랜만). 
- **검증**: 중계 시험 — 올바른 출처·주소 200, 잘못된 출처 403, 잘못된 주소 404, OPTIONS 204(CORS 허용 출처 확인). 배포된 Pages에 새 `index.html` 반영 확인. **미검증**: 폰 앱에서 실제 삭제/완료 end-to-end(서명 요청은 일정을 바꾸므로 시험 안 함), `tests/ui.test.cjs`(playwright 모듈이 없어 실행 못 함, 주소 치환만 함).
- **다음 할 일**: 폰 앱을 완전히 종료 후 다시 열어 완료/삭제 1건 시험 → 봇 로그(`bot.log`)에 `웹 요청` 줄이 찍히는지 확인.
