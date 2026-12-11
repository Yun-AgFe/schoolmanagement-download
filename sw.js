// 핸드폰(웹) 전용: 앱 화면 파일을 저장해 두었다가 인터넷이 끊겨도 열리게 함.
// 데이터(업무·예산 등)는 여기서 다루지 않음 — Supabase 요청은 그대로 통과.
const CACHE = 'school-planner-shell-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// 항상 새 버전 먼저(네트워크), 안 되면 저장해 둔 것
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('./') : undefined)).then((hit) => hit || Response.error())),
  );
});
