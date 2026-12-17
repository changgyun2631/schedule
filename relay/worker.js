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
    let r;
    try { r = await fetch('https://ntfy.sh/' + env.TOPIC, { method: 'POST', body }); }
    catch (e) { return reply(502, 'fetch ' + e); }
    return reply(r.ok ? 200 : 502, r.ok ? '{}' : 'ntfy ' + r.status);
  },
};
