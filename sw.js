'use strict';

const CACHE_NAME = 'biohelix-v9.9.0-cache';

const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './manifest.json',
    './styles.css',
    './i18n.js',
    './dna3d.js',
    './dna_calc.js',
    './masala_templates_dnk.js',
    './masala_templates_dnk_ext.js',
    './masala_steps.js',
    './masala_engine.js',
    './masala_templates_genetika.js',
    './masala_templates_genetika2.js',
    './masala_templates_bio.js',
    './masala_templates_atf.js',
    './masala_templates_atf2.js',
    './masala_kit.js',
    './masala_templates_mitoz.js',
    './masala_templates_fotosintez.js',
    './masala_templates_oziq.js',
    './masala_templates_ekologiya.js',
    './masala_explain.js',
    './masala_explain_ext.js',
    './masala_genetika_ui.js',
    './masala_report.js',
    './genetics.js',
    './bio_calcs.js',
    './labs_and_ref.js',
    './app.js',
    './nav_back.js',
    './games_part1.js',
    './games_part2.js',
    './chess_worker.js',
    './biochess3d.js',
    './libs/three.min.js',
    './icon-192.png',
    './icon-512.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return Promise.allSettled(
                ASSETS_TO_CACHE.map((asset) =>
                    cache.add(asset).catch((err) => {
                        console.warn('BioHelix SW: Cache skipped for asset:', asset, err);
                    })
                )
            );
        }).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME)
                    .map((name) => caches.delete(name))
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    const reqUrl = new URL(event.request.url);
    if (reqUrl.origin !== self.location.origin) return;

    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            if (cachedResponse) {
                return cachedResponse;
            }
            return fetch(event.request)
                .then((networkResponse) => {
                    if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
                        return networkResponse;
                    }
                    const responseToCache = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseToCache);
                    });
                    return networkResponse;
                })
                .catch(() => {
                    if (event.request.mode === 'navigate') {
                        return caches.match('./index.html');
                    }
                    return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
                });
        })
    );
});
