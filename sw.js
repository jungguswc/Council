// 서비스 워커: PC·휴대폰에 앱으로 설치하기 위한 것. 명단 데이터는 여기 저장하지 않음(구글 시트에서 매번 불러옴).
const CACHE = 'council-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('council-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // 구글 스크립트·엑셀 라이브러리 요청은 그대로 통과
  // 인터넷 먼저(새 버전 바로 반영), 안 되면 저장본
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || Response.error())));
});
