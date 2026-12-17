// 일정관리 중계: 앱(브라우저) → 이 Worker → ntfy.sh. 서버끼리 보내므로 브라우저 Origin이 ntfy에 가지 않는다.
// 비밀 주소(TOPIC)는 Worker 비밀값으로만 둔다. 주소가 다르거나 출처가 다르면 거절.
const ORIGIN = 'https://changgyun2631.github.io';

export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    const reply = (status, body = '') => {
      console.log(JSON.stringify({ status, method: req.method, origin: req.headers.get('Origin'), body }));   // 비밀 주소는 기록하지 않는다
      return new Response(body, { status, headers: cors });
    };
    if (req.method === 'OPTIONS') return reply(204);
    if (req.method !== 'POST') return reply(405);
    if (req.headers.get('Origin') !== ORIGIN) return reply(403, 'origin');
    if (new URL(req.url).pathname !== '/' + env.TOPIC) return reply(404, 'path');
    const body = await req.text();
    if (body.length > 4000) return reply(413);
    // ntfy.sh가 Cloudflare 공용 주소에 429(한도)를 가끔 준다 → 한도·서버 오류만 짧게 쉬며 다시 시도
    let r, err;
    for (let i = 0; i < 6; i++) {
      try { r = await fetch('https://ntfy.sh/' + env.TOPIC, { method: 'POST', body }); err = null; }
      catch (e) { r = null; err = e; }
      if (r && r.ok) break;
      if (r && r.status !== 429 && r.status < 500) break;
      await new Promise(done => setTimeout(done, 400 * (i + 1)));
    }
    if (!r) return reply(502, 'fetch ' + err);
    return reply(r.ok ? 200 : 502, r.ok ? '{}' : 'ntfy ' + r.status);
  },
};
