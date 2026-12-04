// Service worker: guarda os arquivos do app para funcionar offline na academia.
const VERSAO = 'treino-v13';
const IMAGENS = 'treino-imagens-v1'; // separado: não é apagado quando o app atualiza
const ORIGEM_IMG = 'https://raw.githubusercontent.com';
const ARQUIVOS = ['./', 'index.html', 'app.css', 'app.js', 'exercicios.js', 'manifest.webmanifest', 'icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== VERSAO && k !== IMAGENS).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Rede primeiro (pega versão nova quando houver internet), cache se estiver offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const origem = new URL(e.request.url).origin;
  // Fotos dos exercícios: cache primeiro (não mudam), para funcionar offline na academia.
  if (origem === ORIGEM_IMG) {
    e.respondWith(caches.open(IMAGENS).then(c => c.match(e.request).then(achou => achou ||
      fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (origem !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copia = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
