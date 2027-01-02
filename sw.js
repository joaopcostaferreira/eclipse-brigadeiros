// Permite instalar o app e abrir sem internet. Rede primeiro: sempre busca a versão nova; a cópia guardada só vale sem conexão.
// Guarda só os arquivos do app, nunca os dados (esses ficam no cache do Firebase, apagado ao sair).
const CACHE = 'eclipse-v4';
const ARQUIVOS = ['./', 'index.html', 'tema.js', 'estilo.css', 'app.js', 'base.js', 'calc.js', 'arte.js', 'store.js', 'config.js', 'migrar.js', 'encomenda.js', 'mercado.js', 'financas.js', 'cadastro.js', 'manifest.webmanifest', 'img/lua.png', 'img/logo.png', 'img/logo-escuro.png', 'img/favicon.png', 'img/icone-192.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('eclipse-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); const meu = url.origin === location.origin;
  if (!meu && !url.href.startsWith('https://www.gstatic.com/firebasejs/') && !['fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname)) return;
  const rede = meu ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req);
  e.respondWith(rede.then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then((k) => k.put(req, c))); } return r; })
    .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
