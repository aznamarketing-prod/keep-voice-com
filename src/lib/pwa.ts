import { refusesOfflineWorker } from './pwa-policy';
export async function initializeOfflineApp() {
 if (!('serviceWorker' in navigator)) return;
 const refused = refusesOfflineWorker(location.hostname, import.meta.env.PROD, window.self !== window.top, new URLSearchParams(location.search).get('sw') === 'off');
 if (refused) {
  for (const reg of await navigator.serviceWorker.getRegistrations()) {
   if ([reg.active, reg.waiting, reg.installing].some(w => w && new URL(w.scriptURL).pathname === '/sw.js')) await reg.unregister();
  }
  return;
 }
 const {registerSW} = await import('virtual:pwa-register');
 registerSW({immediate:true, onRegisteredSW: async (_url, registration) => {
  if (!registration) return;
  try {const cache = await caches.open(`workbox-runtime-${registration.scope}`); if (!await cache.match(location.pathname)) await cache.add(location.pathname);} catch { /* Offline cache can be restricted. */ }
 }});
}
