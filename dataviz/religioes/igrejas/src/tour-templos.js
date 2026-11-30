/* Webdoc dos templos: roteiro, adaptador do MapLibre e tema sonoro. Motor em tour.js e som.js (copiados da skill webdoc).
   Números: {chave} vem de valores(), contado nos pontos que a página carrega ou em fatos.json (design/achados.md). */
(() => {
  const P = window.templos;
  if (!P) return;   // sem WebGL não há mapa nem tour
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const EV = (c) => c === 0 || c === 2 || c === 3, CAT_ = (c) => c === 1, AFRO = (c) => c === 5;
  const ROCINHA = [-43.248273, -22.988043], AMAJARI = [-64.185356, 3.926873];

  const roteiro = [
    { id: 'abertura', camera: { centro: [-52.5, -14.5], zoom: 3.9, pitch: 0, bearing: 0 }, deriva: { zoom: 0.35 }, filtro: 'tudo', raio: 1.6, dur: 23500, voo: 0.1, quadro: (k) => desfila(k * 23500),
      kicker: { pt: 'Brasil · 2022 · IBGE', en: 'Brazil · 2022 · IBGE' },
      frase: { pt: '{total} templos: cada ponto é um endereço anotado de porta em porta no Censo.', en: '{total} temples: each dot is an address noted door to door by the Census.' },
      som: { raiz: 0, fato: { valor: 'total', min: 1000, max: 1000000, escala: 'log' } } },
    { id: 'so-igreja', camera: { centro: [-46.63, -23.55], zoom: 9.4, pitch: 35, bearing: -10 }, arco: { zoom: -1.2 }, deriva: { zoom: 0.4, bearing: 14 }, filtro: 'igreja', raio: 2.2,
      kicker: { pt: 'São Paulo e o Brasil · 2022 · IBGE', en: 'São Paulo and Brazil · 2022 · IBGE' },
      frase: { pt: 'No país, {so_igreja} deles têm um nome só: “IGREJA”. O Censo não anotou de quem.', en: 'Nationwide, {so_igreja} of them have a single name: “IGREJA”, church. The Census did not note whose.' },
      som: { raiz: -2, fato: { valor: 'so_igreja', min: 1000, max: 1000000, escala: 'log' } } },
    { id: 'cnpj', camera: { centro: [-46.63, -23.56], zoom: 11, pitch: 45, bearing: 16 }, arco: { zoom: -0.5 }, deriva: { bearing: 22, zoom: 0.4 }, filtro: 'comcnpj', raio: 2.6, dur: 11000, quadro: (k) => viraCnpj(k),
      kicker: { pt: 'São Paulo e o Brasil · Censo 2022 e CNPJ 2026 · IBGE e Receita Federal', en: 'São Paulo and Brazil · 2022 Census and 2026 registry · IBGE and Receita Federal' },
      frase: { pt: 'São {cnpj} CNPJs religiosos ativos para {total} templos: ao menos {sem_pct}% não têm um só seu.', en: 'There are {cnpj} active religious CNPJs for {total} temples: at least {sem_pct}% have none of their own.' },
      som: { raiz: -3, fato: { valor: 'sem_pct', min: 0, max: 100 } } },
    { id: 'paradoxo', camera: { centro: [-43.5, -17.5], zoom: 5.3, pitch: 20, bearing: 6 }, arco: { zoom: -0.6 }, deriva: { zoom: 0.3, bearing: -8 }, filtro: 'catev', raio: 1.6, literais: ['10'],
      kicker: { pt: 'Brasil · 10 anos ou mais · 2022 · IBGE', en: 'Brazil · aged 10 and over · 2022 · IBGE' },
      frase: { pt: '{cat_pct|1}% se dizem católicos. Mas há {razao|1} templos evangélicos para cada igreja católica identificada.', en: '{cat_pct|1}% say they are Catholic. Yet there are {razao|1} evangelical temples per identified Catholic church.' },
      som: { raiz: 0, fato: { valor: 'razao', min: 0, max: 5 } } },
    { id: 'fieis', camera: { centro: [-43.94, -19.92], zoom: 10.4, pitch: 40, bearing: 22 }, arco: { zoom: -1 }, deriva: { bearing: 18, zoom: 0.3 }, filtro: 'cat', raio: 3.2,
      kicker: { pt: 'Belo Horizonte e o Brasil · 2022 · IBGE', en: 'Belo Horizonte and Brazil · 2022 · IBGE' },
      frase: { pt: 'São {f_cat} católicos para cada igreja católica e só {f_ev} evangélicos para cada templo evangélico.', en: 'There are {f_cat} Catholics per Catholic church and just {f_ev} evangelicals per evangelical temple.' },
      som: { raiz: 3, fato: { valor: 'f_cat', min: 10, max: 1000, escala: 'log' } } },
    { id: 'municipios', camera: { centro: [-40.5, -9], zoom: 6, pitch: 25, bearing: -12 }, arco: { zoom: -0.8 }, deriva: { bearing: 12, zoom: 0.2 }, filtro: 'catev', raio: 2,
      kicker: { pt: 'Municípios · 2022 · IBGE', en: 'Municipalities · 2022 · IBGE' },
      frase: { pt: 'Em {mun_maj} municípios a maioria é católica. Em {mun_ev} deles, há mais templos evangélicos identificados que católicos.', en: 'In {mun_maj} municipalities most people are Catholic. In {mun_ev} of them, identified evangelical temples outnumber Catholic ones.' },
      som: { raiz: -4, fato: { valor: 'mun_ev', min: 100, max: 5570, escala: 'log' } } },
    { id: 'rocinha', camera: { centro: ROCINHA, zoom: 14.4, pitch: 50, bearing: 30 }, arco: { zoom: -2.4 }, deriva: { bearing: 30, zoom: 0.3 }, filtro: 'tudo', raio: 4.2, anel: ROCINHA, literais: ['500'],
      kicker: { pt: 'Rocinha · Rio de Janeiro · 2022 · IBGE', en: 'Rocinha · Rio de Janeiro · 2022 · IBGE' },
      frase: { pt: 'Nada no mapa é mais denso: {roc} templos em um raio de 500 m. {roc_ev} evangélicos, {roc_cat} católicos.', en: 'Nothing on the map is denser: {roc} temples within 500 m. {roc_ev} evangelical, {roc_cat} Catholic.' },
      som: { raiz: 5, fato: { valor: 'roc', min: 1, max: 200, escala: 'log' } } },
    { id: 'terreiros', camera: { centro: [-38.46, -12.93], zoom: 11.2, pitch: 40, bearing: -20 }, arco: { zoom: -2 }, deriva: { bearing: 18, zoom: 0.3 }, filtro: 'afro', raio: 3.6,
      kicker: { pt: 'Salvador · Bahia · 2022 · IBGE', en: 'Salvador · Bahia · 2022 · IBGE' },
      frase: { pt: 'Na Bahia, um terreiro identificado para cada {afro_ba} adeptos. No Rio Grande do Sul, para cada {afro_rs}.', en: 'In Bahia, one identified terreiro per {afro_ba} followers. In Rio Grande do Sul, one per {afro_rs}.' },
      som: { raiz: -2, fato: { valor: 'afro_ba', min: 10, max: 300, escala: 'log' } } },
    { id: 'isolado', camera: { centro: AMAJARI, zoom: 7.6, pitch: 30, bearing: 10 }, arco: { zoom: -2.6 }, deriva: { zoom: -0.9, bearing: -14 }, filtro: 'tudo', raio: 5, anel: AMAJARI,
      kicker: { pt: 'Amajari · Roraima · 2022 · IBGE', en: 'Amajari · Roraima · 2022 · IBGE' },
      frase: { pt: 'E o mais sozinho do mapa: o templo vizinho mais perto fica a {isolado_km} km.', en: 'And the loneliest on the map: the nearest neighbouring temple is {isolado_km} km away.' },
      som: { raiz: -5, fato: { valor: 'isolado_km', min: 1, max: 200, escala: 'log' } } },
    { id: 'fecho', camera: { centro: [-52.5, -14.5], zoom: 3.9, pitch: 0, bearing: 0 }, deriva: { zoom: -0.15 }, filtro: 'tudo', raio: 1.6,
      kicker: { pt: 'Brasil · 2022 · IBGE', en: 'Brazil · 2022 · IBGE' },
      frase: { pt: 'Metade dos templos do mapa tem outro a até {vizinho_m} metros.', en: 'Half the temples on the map have another within {vizinho_m} metres.' },
      som: { raiz: 0, fato: { valor: 'vizinho_m', min: 10, max: 10000, escala: 'log' } } },
  ];

  const D = () => P.dados();
  const FILTROS = {
    tudo: () => () => true,
    cat: () => { const c = D().CAT[2]; return (i) => CAT_(c[i]); },
    catev: () => { const c = D().CAT[2]; return (i) => CAT_(c[i]) || EV(c[i]); },
    afro: () => { const c = D().CAT[2]; return (i) => AFRO(c[i]); },
    comcnpj: () => { const f = D().FLAGS; return (i) => f[i] & 1; },
    semcnpj: () => { const f = D().FLAGS; return (i) => !(f[i] & 1); },
    igreja: () => { const { NOME_IDX, NOMES } = D(); const k = NOMES.indexOf('IGREJA'); return (i) => NOME_IDX[i] === k; },
  };
  // abertura: 1 s para cada uma das 8 vertentes classificadas (idx 0 a 7 da legenda), depois o mapa inteiro
  const DESFILE = { ini: 5500, passo: 2000, n: 8 };   // 5,5 s para ler a frase do total com o mapa inteiro; 2 s por vertente
  const FRASES_V = [
    { pt: '{ad}% são da Assembleia de Deus.', en: '{ad}% are Assembly of God.' },
    { pt: 'Tem menos templos que a Assembleia de Deus.', en: 'Fewer temples than Assembly of God alone.' },
    { pt: '{bat}% são da Igreja Batista.', en: '{bat}% are Baptist.' },
    { pt: 'O nome não diz de qual igreja.', en: 'The name does not say which church.' },
    { pt: '{esp}% só aparecem pelo nome.', en: '{esp}% show up by name only.' },
    { pt: '{afro3}% ficam na Bahia, em São Paulo e no Rio.', en: '{afro3}% are in Bahia, São Paulo and Rio.' },
    { pt: '{salao}% se anotam “Salão do Reino”.', en: '{salao}% are noted as “Kingdom Hall”.' },
    { pt: '{morm}% são mórmons.', en: '{morm}% are Mormon.' },
  ];
  let VALORES = null;
  for (let v = 0; v < DESFILE.n; v++) FILTROS['v' + v] = () => { const c = D().CAT[2]; return (i) => c[i] === v; };
  let vertente = -1, vozVertente = null, rotulo = null;
  function mostraVertente(v) {
    if (v < 0) { rotulo?.remove(); rotulo = null; vertente = -1; return; }
    if (v === vertente) return;
    vertente = v;
    const l = D().legend[v];
    if (!rotulo) { rotulo = document.createElement('div'); rotulo.id = 'tour-vertente'; rotulo.setAttribute('aria-hidden', 'true'); document.body.append(rotulo); }
    rotulo.innerHTML = '<i></i><b></b><span></span>';
    rotulo.querySelector('i').style.background = l.cor;
    rotulo.querySelector('b').textContent = nomeCat(l).replace(/ \(.*\)$/, '');
    rotulo.querySelector('span').textContent = new Intl.NumberFormat(LOCAL).format(l.n);
    P.raio(2.2); P.filtra('v' + v, FILTROS['v' + v]());
    vozVertente = CLASSE[v];
    // a legenda do filme passa a ser a frase da vertente
    VALORES ||= adaptador.valores();
    const fr = document.getElementById('tour-frase');
    if (fr) fr.textContent = FRASES_V[v][LINGUA].replace(/\{(\w+)\}/g, (_, k) => Math.round(VALORES[k]));
    document.getElementById('tour-cap')?.classList.add('on');
    window.som?.fato(lim(Math.log10(l.n) / 6, 0, 1));
    vozVertente = null;
  }
  // cena do CNPJ: primeiro os templos com CNPJ no CEP, depois os sem; o rótulo não traz contagem (ver design/achados.md)
  function viraCnpj(k) {
    const sem = k > 0.55, chave = sem ? 'semcnpj' : 'comcnpj';
    if (!rotulo) { rotulo = document.createElement('div'); rotulo.id = 'tour-vertente'; rotulo.setAttribute('aria-hidden', 'true'); document.body.append(rotulo); }
    const txt = LINGUA === 'en' ? (sem ? 'No CNPJ found in the postcode' : 'CNPJ in the same postcode') : sem ? 'Sem CNPJ no mesmo CEP' : 'Com CNPJ no mesmo CEP';
    if (rotulo.textContent !== txt) { rotulo.innerHTML = '<b></b>'; rotulo.querySelector('b').textContent = txt; }
    if (P.filtro() !== chave) P.filtra(chave, FILTROS[chave]());
  }
  function desfila(ms) {
    const v = Math.floor((ms - DESFILE.ini) / DESFILE.passo);
    if (v >= 0 && v < DESFILE.n) return mostraVertente(v);
    if (vertente >= 0) {
      mostraVertente(-1); P.raio(1.6); P.filtra('tudo', FILTROS.tudo());
      const fr = document.getElementById('tour-frase');
      if (fr) fr.textContent = roteiro[0].frase[LINGUA].replace('{total}', new Intl.NumberFormat(LOCAL).format(P.total()));
    }
  }
  const ajusteZoom = () => Math.min(0, Math.log2(Math.min(innerWidth / 1280, innerHeight / 800)));

  // ── índice espacial (0,25°) montado uma vez: a célula guarda os pontos em ordem embaralhada fixa ──
  let G = null;
  function grade() {
    if (G) return G;
    const { LAT, LON } = D(), n = LAT.length, W = 170, H = 180, cel = new Uint32Array(n), ini = new Uint32Array(W * H + 1);
    for (let i = 0; i < n; i++) { const c = lim(((LAT[i] + 34.5) * 4) | 0, 0, H - 1) * W + lim(((LON[i] + 74.5) * 4) | 0, 0, W - 1); cel[i] = c; ini[c + 1]++; }
    for (let c = 0; c < W * H; c++) ini[c + 1] += ini[c];
    const ord = new Uint32Array(n), p = ini.slice();
    for (let j = 0, i = 0; j < n; j++, i = (i + 290021) % n) ord[p[cel[i]]++] = i;   // passo primo com n: visita todos, sem ordem de categoria
    return (G = { W, H, ini, ord });
  }
  // anel sobre o lugar citado: o ponto sozinho some no mapa escuro
  let anel = null;
  function poeAnel(ll) {
    anel?.remove(); anel = null;
    if (!ll) return;
    const e = document.createElement('div'); e.className = 'anel';
    anel = new maplibregl.Marker({ element: e }).setLngLat(ll).addTo(P.map);
  }
  const CLASSE = ['evangelica', 'catolica', 'evangelica', 'evangelica', 'espirita', 'afro', 'outra', 'outra', 'sem'];

  const adaptador = {
    async preparar() {
      P.assenta();   // no filme os pontos cintilam desde o começo, também pelo link direto
      await P.carregaNomes();
      if (!D().NOME_IDX) throw new Error('nomes não carregaram: sem eles a cena do "IGREJA" diria zero');   // o motor sai do filme
      grade();
    },
    valores() {
      const { LAT, LON, CAT, NOME_IDX, NOMES } = D(), c = CAT[2], F = P.fatos(), n = c.length;
      let cat = 0, ev = 0, roc = 0, roc_ev = 0, roc_cat = 0, so = 0;
      const k = NOMES ? NOMES.indexOf('IGREJA') : -1, g = Math.PI / 180, cl = Math.cos(ROCINHA[1] * g);
      for (let i = 0; i < n; i++) {
        if (CAT_(c[i])) cat++; else if (EV(c[i])) ev++;
        if (NOME_IDX && NOME_IDX[i] === k) so++;
        if (Math.abs(LAT[i] - ROCINHA[1]) < 0.006 && Math.abs(LON[i] - ROCINHA[0]) < 0.006) {
          const h = Math.sin(((LAT[i] - ROCINHA[1]) * g) / 2) ** 2 + cl * Math.cos(LAT[i] * g) * Math.sin(((LON[i] - ROCINHA[0]) * g) / 2) ** 2;
          if (2 * 6371008.8 * Math.asin(Math.sqrt(h)) <= 500) { roc++; if (EV(c[i])) roc_ev++; else if (CAT_(c[i])) roc_cat++; }
        }
      }
      const fina = (id) => P.fina(id), tam = D().legend.map((l) => l.n);
      let salao = 0, espN = 0;
      const ehSalao = NOMES ? NOMES.map((s) => s.includes('SALAO DO REINO')) : [];
      for (let i = 0; i < n; i++) { if (c[i] === 6 && NOME_IDX && ehSalao[NOME_IDX[i]]) salao++; if (c[i] === 4 && !(D().FLAGS[i] & 2)) espN++; }
      const pc = (a, b) => (100 * a) / b;
      return { ad: pc(fina(100409), tam[0]), bat: pc(fina(99741), tam[2]), esp: pc(espN, tam[4]), afro3: F.afro3, salao: pc(salao, tam[6]), morm: pc(fina(100423), tam[7]),
        cnpj: F.cnpj, sem_pct: Math.floor(pc(n - F.cnpj, n)), total: n, so_igreja: so, razao: ev / cat, cat_pct: F.cat_pct, f_cat: Math.round(F.fieis_cat / cat), f_ev: Math.round(F.fieis_ev / ev),
        mun_maj: F.mun_maj, mun_ev: F.mun_ev, roc, roc_ev, roc_cat, afro_ba: F.afro_ba, afro_rs: F.afro_rs, isolado_km: F.isolado_km, vizinho_m: F.vizinho_m };
    },
    camera: {
      angulares: ['bearing'],
      ler() { const m = P.map, c = m.getCenter(); return { centro: [c.lng, c.lat], zoom: m.getZoom() - ajusteZoom(), pitch: m.getPitch(), bearing: m.getBearing() }; },
      por(c) { P.map.jumpTo({ center: c.centro, zoom: c.zoom + ajusteZoom(), pitch: c.pitch, bearing: c.bearing }); },
      sinais(c) {
        const p = maplibregl.MercatorCoordinate.fromLngLat(c.centro), k = (2 ** c.zoom * 512) / innerWidth;
        return { perto: lim((c.zoom - 3.5) / 10, 0, 1), incl: lim(c.pitch / 60, 0, 1), rumo: (c.bearing * Math.PI) / 180, pos: [p.x * k, p.y * k] };
      },
    },
    elementos() {
      const m = P.map, w = innerWidth, h = innerHeight, { LAT, LON, CAT } = D(), c = CAT[2], { W, H, ini, ord } = grade(), b = m.getBounds(), els = [];
      const f = P.filtro(), passa = f && FILTROS[f] && (f !== 'igreja' || D().NOME_IDX) ? FILTROS[f]() : () => true;
      const y0 = Math.floor((b.getSouth() + 34.5) * 4), y1 = Math.floor((b.getNorth() + 34.5) * 4), x0 = Math.floor((b.getWest() + 74.5) * 4), x1 = Math.floor((b.getEast() + 74.5) * 4);
      let tot = 0;
      const cels = [];
      for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) { const k = y * W + x, q = ini[k + 1] - ini[k]; if (q) { cels.push(k); tot += q; } }
      const passo = Math.max(1, tot / 12000);   // amostra fixa por célula; o filtro tira o resto até ~3 mil na tela
      for (const k of cels) {
        const q = ini[k + 1] - ini[k], leva = Math.ceil(q / passo);
        for (let j = 0; j < leva && els.length < 3000; j++) {
          const i = ord[ini[k] + j];
          if (!passa(i)) continue;
          const p = m.project([LON[i], LAT[i]]);
          if (p.x < 0 || p.x > w || p.y < 0 || p.y > h) continue;
          els.push({ classe: CLASSE[c[i]], x: (p.x / w) * 2 - 1, y: p.y / h, peso: c[i] === 8 ? 0.4 : 1, id: i });
        }
      }
      return els;
    },
    aplicar(c) { window.linha?.liga(false); mostraVertente(-1); poeAnel(c.anel); P.raio(c.raio); P.filtra(c.filtro, FILTROS[c.filtro]()); },
    estado: {
      salvar: () => ({ ...P.estado(), linha: window.linha?.estado() ?? null, cam: adaptador.camera.ler() }),
      restaurar(s, { fim }) { if (s.linha !== null) window.linha.liga(true, s.linha); mostraVertente(-1); poeAnel(null); P.poeEstado(s); if (!fim) adaptador.camera.por(s.cam); },
    },
    maos(on) {
      const m = P.map;
      m.setPadding(on ? { top: 0, bottom: 0, left: 0, right: 0 } : { top: 0, bottom: Math.round(innerHeight * (innerWidth < 720 ? 0.26 : 0.14)), left: 0, right: 0 });
      for (const k of ['scrollZoom', 'boxZoom', 'dragPan', 'keyboard', 'doubleClickZoom', 'touchZoomRotate', 'dragRotate']) on ? m[k].enable() : m[k].disable();
    },
  };

  // ── som: o som real de cada culto — sino (católica), órgão e palma (evangélica), atabaque (afro), corda suave (espírita), sopro (o resto) ──
  const orgao = (K, freq, t, dur, v, pan) => { K.nota(freq, t, dur, v, { tipo: 'sine', pan, brilho: 6, ataque: 0.05, envio: 0.7 }); K.nota(freq * 2, t, dur, v * 0.45, { tipo: 'sine', pan, brilho: 6, ataque: 0.05 }); K.nota(freq * 3, t, dur, v * 0.2, { tipo: 'sine', pan, brilho: 6, ataque: 0.05 }); };
  const tema = {
    raizHz: 130.81, escala: [0, 2, 4, 7, 9], bpm: 76, sala: 5,
    bordao: [[0, -1, 'sine', 0.8], [7, -1, 'sine', 0.35], [0, 0, 'triangle', 0.12]],
    passo(K, { t, n, cam, raiz, vista, cam01 }) {
      const mx = vista.mix || {}, ev = mx.evangelica || 0, af = mx.afro || 0;
      // palma no 2 e no 4, com a força dos templos evangélicos à vista
      if (n % 8 === 4 && ev > 0.05) K.golpe(t, 0.35 * ev * cam01.ritmo, { freq: 1500, dec: 0.1, q: 1.2, envio: 0.5 });
      // atabaque: célula 3-3-4-2-4 (toque de ijexá simplificado), grave e agudo
      const A = [1, 0, 0, 0.7, 0, 0, 1, 0, 0, 0, 0.7, 0, 1, 0, 0.5, 0][n % 16];
      if (A && af > 0.05) { K.golpe(t, A * 0.7 * af * (0.3 + 0.7 * cam01.ritmo), { freq: A === 1 ? 170 : 420, dec: A === 1 ? 0.22 : 0.12, q: 2.5, envio: 0.25 }); K.nota(A === 1 ? 98 : 196, t, 0.16, A * 0.35 * af * cam01.ritmo, { tipo: 'sine', brilho: 3 }); }
      if (n % 16 === 0) K.nota(K.hz(raiz, -1), t, 2.6, 0.5 * cam01.baixo + 0.03, { tipo: 'sine' });
    },
    vozes: {
      catolica: (K, { t, freq, v, pan }) => K.sino(freq, t, v * 0.6, pan),
      evangelica: (K, { t, freq, v, pan, dur }) => orgao(K, freq, t, dur * 2, v * 0.6, pan),
      afro: (K, { t, freq, v, pan }) => { K.golpe(t, v * 0.6, { freq: 300 + (freq % 260), dec: 0.15, q: 3, pan, envio: 0.25 }); K.nota(freq / 2, t, 0.3, v * 0.35, { tipo: 'sine', pan }); },
      espirita: (K, { t, freq, v, pan }) => K.nota(freq, t, 1.4, v * 0.6, { tipo: 'triangle', pan, brilho: 2, ataque: 0.12, envio: 0.9 }),
      outra: (K, { t, freq, v, pan }) => K.nota(freq * 2, t, 0.6, v * 0.4, { tipo: 'triangle', pan, brilho: 4 }),
      sem: (K, { t, freq, v, pan }) => K.sopro(t, 0.9, v * 0.35, { freq: freq, ate: freq * 1.5, pan }),
    },
    cena(K, { t, i, raiz }) { K.sino(K.hz(raiz, 0), t, 0.5); if (i) K.sopro(t, 2.2, 0.25, { freq: 300, ate: 800 }); },
    fato(K, { t, v, freq }) {
      if (vozVertente) { tema.vozes[vozVertente](K, { t, freq, v: 0.9, pan: 0, dur: 0.4 }); tema.vozes[vozVertente](K, { t: t + 0.3, freq: freq * 1.5, v: 0.6, pan: 0, dur: 0.4 }); return; }
      orgao(K, freq, t, 0.8 + v * 1.4, 0.45 + v * 0.35, 0); K.sino(freq * 2, t + 0.08, 0.25 + v * 0.3); },
    cadencia(K, { t }) { [4, 3, 2, 0].forEach((g, i) => orgao(K, K.hz(K.grau(g), 0), t + i * 0.45, 1.1, 0.5, 0)); K.sino(K.hz(0, -1), t + 1.9, 0.9); return 2.6; },
  };

  function inicia() {
    const som = (window.som = criaSom({ chave: 'templos-som', tema }));
    const tour = (window.tour = criaTour({ roteiro, adaptador, som, idiomas: LINGUA === 'en' ? ['en', 'pt'] : ['pt', 'en'] }));
    window.__roteiro = roteiro;
    window.__vertentes = FRASES_V;
    window.__estado = () => JSON.stringify({ ...P.estado(), cam: adaptador.camera.ler() });
    window.__camera = (c) => adaptador.camera.por({ ...adaptador.camera.ler(), ...c });
    const bt = document.getElementById('btTour'), bs = document.getElementById('btSom');
    bt.hidden = bs.hidden = !!tour.invalido;
    bt.onclick = () => tour.iniciar();
    let amb = false;
    const alterna = () => { amb = !amb; tour.ambiente(amb); bs.classList.toggle('mudo', !amb); bs.setAttribute('aria-pressed', amb); };
    bs.onclick = alterna;
    addEventListener('keydown', (e) => { if ((e.key === 'm' || e.key === 'M') && !tour.ativo() && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && !e.metaKey && !e.ctrlKey && !e.altKey) alterna(); });
  }
  if (P.dados().LAT) inicia(); else document.addEventListener('templos-prontos', inicia, { once: true });
})();
