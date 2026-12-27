// Recibe los avisos de la oficina y los enseña. No guarda nada.
const PLANTA = /^[a-z]{3,20}$/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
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
