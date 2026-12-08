/* 홈 화면 설치 조건용 최소 서비스워커
 * - 이 껍데기 페이지의 파일(같은 주소 안)만 다룸
 * - 앱스 스크립트(script.google.com 등 다른 주소) 요청은 절대 손대지 않음 → 캐시 안 함
 * - 페이지(index.html)는 항상 인터넷에서 새로 받고, 안 될 때만 저장본 사용
 */
const CACHE = 'shell-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './logo.png',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // 다른 주소(앱스 스크립트·구글 로그인 등)나 GET 이 아닌 요청은 그대로 통과 (캐시 안 함)
  if (url.origin !== self.location.origin || e.request.method !== 'GET') return;
  // 이 껍데기 범위 밖의 파일도 통과
  if (!url.pathname.startsWith(new URL('./', self.location).pathname)) return;

  if (e.request.mode === 'navigate') {
    // 페이지: 인터넷 먼저 → 실패하면 저장본
    e.respondWith(fetch(e.request).catch(() => caches.match('./index.html')));
    return;
  }
  // 아이콘·로고 등: 저장본 먼저 → 없으면 인터넷
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
