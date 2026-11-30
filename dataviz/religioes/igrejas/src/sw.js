// Gabarito (molde: electra e petroleo; lições do cantography). Trocar 'templos' pelo nome do site.
// scripts/build.js troca o nome pelo hash do conteúdo: cada build instala um worker novo, que apaga os caches do
// anterior. js/, fonts/ e os .bin.gz ficam num cache à parte que atravessa builds.
// PMTiles é lido por pedaços (Range, resposta 206), que a Cache API não guarda: esses passam direto.
const V = 'templos-dev';
const DADOS = 'templos-dados';
const PRECACHE = ['./', './index.html'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))).catch(() => {}));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== DADOS).map((k) => caches.delete(k)))));
  self.clients.claim();
});
const guarda = (e, req, res, nome) => e.waitUntil(caches.open(nome).then(async (c) => {
  // versão nova do mesmo dado (?v=): tira a velha, senão o cache que atravessa deploys cresce 5 MB a cada geração
  const u = new URL(req.url);
  if (u.searchParams.has('v')) for (const k of await c.keys()) { const v = new URL(k.url); if (v.pathname === u.pathname && v.search !== u.search) await c.delete(k); }
  return c.put(req, res);
}).catch(() => {}));

self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  // outras origens (ladrilhos, fontes, estilos do mapa base) ficam com o cache HTTP delas: guardadas aqui, cresciam
  // sem fim e congelavam o mapa base por um deploy inteiro (cantography)
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || u.pathname.endsWith('.pmtiles')) return;
  if (r.mode === 'navigate') {
    // página: rede primeiro (o deploy aparece na hora); redirect manual: pasta sem barra volta como veio
    e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin', redirect: 'manual' })
      .then((res) => { if (res.ok) guarda(e, r, res.clone(), V); return res; })
      .catch(() => caches.match(r).then((h) => h || caches.match('./index.html'))));
    return;
  }
  const nome = /\/(js|fonts)\/|\.bin\.gz$/.test(u.pathname) ? DADOS : V;
  e.respondWith(caches.match(r).then((h) => h || fetch(r).then((res) => {
    if (res.ok && res.status === 200) guarda(e, r, res.clone(), nome);
    return res;
  })));
});
