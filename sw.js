/* 알 훔치기 대작전 — 오프라인 저장(서비스 워커). tools/build-single-file.js pwa 가 만들어요. 손으로 고치지 않아요. */
'use strict';
const CACHE = 'egg-heist-973c53bf05';
const FILES = ["./","./index.html","./manifest.webmanifest","./icon-180.png","./icon-192.png","./icon-512.png","./icon-512-maskable.png"];

// 새 판을 받으면 통째로 저장해 두고 바로 바꿔요. 브라우저에 잠깐 남은 옛 파일 말고 서버에서 새로 받아요
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});
// 옛 판 저장은 지우고(게임 기록은 따로라 그대로예요), 전에 하던 화면은 바로 새 판으로 다시 열어요
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    const old = keys.filter(function (k) { return k.indexOf('egg-heist-') === 0 && k !== CACHE; });
    return Promise.all(old.map(function (k) { return caches.delete(k); }))
      .then(function () { return self.clients.claim(); })
      .then(function () {
        if (!old.length) return;                 // 처음 설치한 사람은 그대로
        return self.clients.matchAll({ type: 'window' }).then(function (list) {
          // 기다리지 않아요 — 다시 여는 요청은 이 일이 끝나야 처리돼요
          list.forEach(function (c) { if (c.navigate) c.navigate(c.url).catch(function () {}); });
        });
      });
  }));
});
// 저장해 둔 것을 먼저 보여 줘요 → 인터넷이 없어도 켜져요
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      if (req.mode === 'navigate') return c.match('./index.html').then(function (page) { return page || fetch(req); });
      return fetch(req);
    });
  }));
});
