/* 알 훔치기 대작전 — 오프라인 저장(서비스 워커). tools/build-single-file.js pwa 가 만들어요. 손으로 고치지 않아요. */
'use strict';
const CACHE = 'egg-heist-64b47a02cb';
const FILES = ["./","./index.html","./manifest.webmanifest","./icon-180.png","./icon-192.png","./icon-512.png","./icon-512-maskable.png"];

// 새 판을 받으면 통째로 저장해 두고 바로 바꿔요(다음에 열 때 새 판)
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
// 옛 판 저장은 지워요(게임 기록은 따로라 그대로예요)
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('egg-heist-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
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
