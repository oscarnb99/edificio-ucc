// Recibe los avisos de la oficina y los enseña. No guarda nada en el móvil.
const PLANTA = /^[a-z]{3,20}$/;
let cambio = false; // si sustituye a otro anterior, recarga la app para que no siga con la copia vieja
self.addEventListener('install', () => { cambio = !!self.registration.active; self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim().then(async () => { if (!cambio) return; for (const c of await self.clients.matchAll({type:'window'})) c.navigate(c.url).catch(() => {}); })));
// La página se pide siempre a internet, nunca a la copia guardada en el móvil
self.addEventListener('fetch', e => { if (e.request.mode === 'navigate') e.respondWith(fetch(e.request.url, {cache:'no-store'}).catch(() => fetch(e.request))); });
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch {}
  const d = PLANTA.test(m.d) ? m.d : '';
  e.waitUntil(self.registration.showNotification(String(m.t || 'Edificio UCC'), {body:String(m.c || 'Tu equipo ha terminado una tarea.'), icon:'icono-192.png', data:{d}})
    .then(() => self.registration.getNotifications()).then(l => self.navigator.setAppBadge?.(l.length || 1)).catch(() => {}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const d = e.notification.data?.d || '';
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(async l => { const c = l[0]; if (!c) return self.clients.openWindow('./' + (d ? '?planta=' + d : '')); await c.focus().catch(() => {}); if (d) c.postMessage({ver:d}); }));
});
