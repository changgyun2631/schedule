# HANDOFF

## 2026-12-17 10:40 | Claude | 웹 완료/삭제 전송 실패 → Cloudflare 중계로 전환
- **변경 파일**: `index.html`(`RELAY` 상수, `sendAct`의 fetch 주소), `tests/ui.test.cjs`(모킹 주소 ntfy.sh → 중계), `relay/worker.js`·`relay/wrangler.toml`(신규)
- **핵심 변경**: 앱이 `ntfy.sh`로 직접 POST하던 것을 `https://schedule-relay.cgplaner.workers.dev/<topic>`으로 보낸다. Worker가 출처(`https://changgyun2631.github.io`)와 주소(비밀값 `TOPIC`)를 확인한 뒤 서버에서 `ntfy.sh`로 전달한다. 봇(`할일봇/bot.py`)은 그대로이고 ntfy를 그대로 폴링한다.
- **결정 이유**: 12-17 `ntfy.sh`가 브라우저 `Origin` 헤더가 붙은 POST를 모두 403 `blocked`(origin `ntlb`)로 거절. curl(Origin 없음)은 200. 앱 코드는 10-28 이후 변경 없음 → 서비스 쪽 변경으로 판단. 원인 문서는 못 찾음(미확인).
- **실패·함정**: `ntfy.sh` 정책이 영구인지 불명. Worker도 막힐 수 있음(서버 IP 차단 시). wrangler 로그인은 권한이 넓음(billing 등) → 끝나면 Cloudflare 설정 > 연결된 앱에서 해제 권장. workers.dev 하위 주소 `cgplaner` 등록됨(Cloudflare 계정 `vivalavida2631@gmail.com`). `relay/.wrangler/`는 git 제외.
- **사용자 확정사항**: 유료 서비스 금지(Workers 무료 플랜만). 
- **검증**: 중계 시험 — 올바른 출처·주소 200, 잘못된 출처 403, 잘못된 주소 404, OPTIONS 204(CORS 허용 출처 확인). 배포된 Pages에 새 `index.html` 반영 확인. **미검증**: 폰 앱에서 실제 삭제/완료 end-to-end(서명 요청은 일정을 바꾸므로 시험 안 함), `tests/ui.test.cjs`(playwright 모듈이 없어 실행 못 함, 주소 치환만 함).
- **다음 할 일**: 폰 앱을 완전히 종료 후 다시 열어 완료/삭제 1건 시험 → 봇 로그(`bot.log`)에 `웹 요청` 줄이 찍히는지 확인.
