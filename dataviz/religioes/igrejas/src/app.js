// Mapa de templos. Pontos são índices em arrays tipados, não 765 mil objetos: LAT/LON em graus, CAT[2] = vertente,
// CAT[6] = denominação, FLAGS bit0 = CNPJ ativo no CEP, bit1 = confirmado oficial.
(() => {
  const $ = (id) => document.getElementById(id);
  const fmt = new Intl.NumberFormat(LOCAL);
  const fmtAbrev = (n) => (n >= 1000 ? (n / 1000).toLocaleString(LOCAL, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + T('mil') : fmt.format(n));
  const hexToRgb = (hex) => { const v = parseInt(hex.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
  function corDeTexto(hex) {   // clareia a cor da vertente até ler bem sobre o painel escuro
    const [r, g, b] = hexToRgb(hex), lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255, k = Math.max(0, 0.62 - lum);
    return '#' + [r, g, b].map((c) => Math.round(c + (255 - c) * k).toString(16).padStart(2, '0')).join('');
  }

  // ── avisos ──
  function aviso(msg) { $('aviso-msg').textContent = msg; $('aviso').hidden = false; $('loading')?.remove(); }
  $('aviso-bt').addEventListener('click', () => location.reload());
  const temGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
  // contexto perdido (memória do aparelho): o evento não borbulha, mas a captura no documento o vê em qualquer canvas
  document.addEventListener('webglcontextlost', () => aviso(T('gl_perdido')), true);

  // ── painéis ──
  const notas = $('notas'), btNotas = $('btNotas');
  function abreNotas(on) { notas.hidden = !on; btNotas.setAttribute('aria-expanded', on); if (on) { fechaGaveta(); notas.querySelector('.fecha').focus({ preventScroll: true }); } else btNotas.focus({ preventScroll: true }); }
  btNotas.addEventListener('click', () => abreNotas(notas.hidden));
  notas.querySelector('.fecha').addEventListener('click', () => abreNotas(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !notas.hidden) abreNotas(false); });
  const fechaGaveta = () => { document.body.classList.remove('gaveta'); $('puxador').setAttribute('aria-expanded', 'false'); };
  $('puxador').addEventListener('click', () => { const on = document.body.classList.toggle('gaveta'); $('puxador').setAttribute('aria-expanded', on); if (on) { notas.hidden = true; btNotas.setAttribute('aria-expanded', 'false'); } });
  $('collapse-legend').addEventListener('click', function () {
    const on = $('legend').classList.toggle('collapsed');
    this.textContent = on ? '‹' : '›'; this.setAttribute('aria-expanded', !on);
  });
  // no celular, o título e a contagem entram na gaveta: um painel só
  const estreito = matchMedia('(max-width: 720px)');
  const arruma = () => { if (estreito.matches) $('puxador').after($('info')); else $('legend').before($('info')); };
  estreito.addEventListener('change', arruma); arruma();
  const vvh = () => document.documentElement.style.setProperty('--vvh', (window.visualViewport?.height || innerHeight) + 'px');
  window.visualViewport?.addEventListener('resize', vvh); vvh();

  if (!temGL) { aviso(T('sem_gl')); return; }

  const q0 = new URLSearchParams(location.search);
  const leve = q0.has('leve') ? q0.get('leve') !== '0' : (navigator.deviceMemory || 8) <= 3;
  const dpr = leve ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  let camIni = null;
  try { camIni = JSON.parse(sessionStorage.getItem('templos-cam')); sessionStorage.removeItem('templos-cam'); } catch { /* */ }
  const map = new maplibregl.Map({
    container: 'map', style: 'https://tiles.openfreemap.org/styles/dark',   // OpenFreeMap (OSM), sem chave nem limite
    center: camIni ? [camIni[0], camIni[1]] : [-51.9, -14.2], zoom: camIni ? camIni[2] : innerWidth < 720 ? 3 : 4,
    minZoom: 2, maxZoom: 18, attributionControl: false, pixelRatio: dpr,
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
  const overlay = new deck.MapboxOverlay({ layers: [], useDevicePixels: dpr });
  map.addControl(overlay);

  // ── estado ──
  const RAIO_PADRAO = 2.2, A_OFICIAL = 209, A_NOME = 89;   // 0,82 e 0,35 de 255
  let legend = [], legendFina = [], total = 0, meta = null, fatos = {};
  let LAT, LON, FLAGS, NOME_IDX = null, NOMES = null, nomesPedido = null;
  const CAT = {};
  let cnpjFilter = 'todos', radiusPx = RAIO_PADRAO, lockedCat = null, hoverCat = null, granularity = 'coarse';
  let filtroTour = null;   // { chave, f: (i) => bool } enquanto o filme manda no que aparece
  let pronto = false;

  // ── estado na URL: ?vertente=afro-brasileiras&cnpj=sem&nivel=denominacao ──
  const SLUG = { 95265: 'pentecostal', 95263: 'catolica', 95264: 'missao', 121096: 'evangelica-nao-determinada', 2826: 'espirita', 2827: 'afro-brasileiras', 2824: 'testemunhas-de-jeova', '-1': 'outras', 0: 'nao-classificado' };
  const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function slugOf(l, fina) {
    if (!fina) return SLUG[l.id] || slugify(l.nome);
    const s = slugify(l.nome);
    return s === 'outras' ? 'outras-' + SLUG[legend[l.coarseIdx].id] : s;   // "outras" aparece em mais de um ramo
  }
  const findBySlug = (lg, fina, slug) => lg.find((l) => slugOf(l, fina) === slug || slugify(l.nome) === slug);
  function readUrlState() {
    const q = new URLSearchParams(location.search), c = q.get('cnpj');
    if (c === 'com' || c === 'sem') cnpjFilter = c;
    const v = q.get('vertente') ? slugify(q.get('vertente')) : null;
    if (/^(fina|denominac)/.test(q.get('nivel') || '') && legendFina.length) granularity = 'fina';
    if (!v) return;
    for (const fina of granularity === 'fina' ? [true, false] : [false, true]) {   // no nível pedido, depois no outro
      const hit = findBySlug(fina ? legendFina : legend, fina, v);
      if (hit) { granularity = fina ? 'fina' : 'coarse'; lockedCat = hit.idx; return; }
    }
  }
  function writeUrlState() {
    const q = new URLSearchParams(location.search);
    ['vertente', 'cnpj', 'nivel'].forEach((k) => q.delete(k));
    if (granularity === 'fina') q.set('nivel', 'denominacao');
    if (lockedCat !== null) q.set('vertente', slugOf(activeLegend()[lockedCat], granularity === 'fina'));
    if (cnpjFilter !== 'todos') q.set('cnpj', cnpjFilter);
    const s = q.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
  }
  const activeFocus = () => (hoverCat !== null ? hoverCat : lockedCat);
  const activeLegend = () => (granularity === 'fina' ? legendFina : legend);
  const activeCatField = () => (granularity === 'fina' ? 6 : 2);

  // ── desenho: atributos binários montados uma vez por filtro (sem accessor por ponto) ──
  let pos = new Float32Array(0), cor = new Uint8Array(0), dataIdx = new Uint32Array(0), nDesenho = 0;
  function monta() {
    const cats = CAT[activeCatField()], rgbs = activeLegend().map((l) => hexToRgb(l.cor)), n = LAT.length;
    const foco = filtroTour ? null : activeFocus(), cn = filtroTour ? 'todos' : cnpjFilter;
    if (pos.length !== n * 2) { pos = new Float32Array(n * 2); cor = new Uint8Array(n * 4); dataIdx = new Uint32Array(n); }
    let k = 0;
    for (let i = 0; i < n; i++) {
      const f = FLAGS[i];
      if (filtroTour) { if (!filtroTour.f(i)) continue; }
      else if ((cn === 'com' && !(f & 1)) || (cn === 'sem' && f & 1) || (foco !== null && cats[i] !== foco)) continue;
      const c = rgbs[cats[i]];
      pos[2 * k] = LON[i]; pos[2 * k + 1] = LAT[i];
      cor[4 * k] = c[0]; cor[4 * k + 1] = c[1]; cor[4 * k + 2] = c[2]; cor[4 * k + 3] = f & 2 ? A_OFICIAL : A_NOME;
      dataIdx[k++] = i;
    }
    nDesenho = k;
  }
  let versao = 0, chave = '', dados = null;
  function render() {
    if (!pronto) return;
    const k = filtroTour ? 'tour:' + filtroTour.chave : [granularity, activeFocus(), cnpjFilter].join();
    if (k !== chave) { chave = k; monta(); versao++;
      // objeto único por filtro: mudar o tamanho do ponto não reenvia os 765 mil à GPU
      dados = { length: nDesenho, attributes: { getPosition: { value: pos.subarray(0, 2 * nDesenho), size: 2 }, getFillColor: { value: cor.subarray(0, 4 * nDesenho), size: 4, normalized: true } } }; }
    const layer = new deck.ScatterplotLayer({
      id: 'pontos-' + versao, data: dados,
      getRadius: 1, radiusScale: radiusPx, radiusUnits: 'pixels', pickable: !filtroTour, stroked: false, parameters: { depthCompare: 'always' },
      onHover: (info) => { if (info.index < 0) { lastHover = null; showTooltip(null); return; } abreTip(dataIdx[info.index], info.x, info.y); },
      onClick: (info) => { if (info.index >= 0) abreTip(dataIdx[info.index], info.x, info.y); },
    });
    overlay.setProps({ layers: [layer] });
    updateFilterChips();
  }

  // ── ficha do ponto ──
  const tooltip = $('point-tooltip');
  let lastHover = null;
  const escHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function showTooltip(html, x, y) {
    if (!html) { tooltip.style.display = 'none'; return; }
    tooltip.style.display = 'block'; tooltip.innerHTML = html;
    const w = tooltip.offsetWidth, h = tooltip.offsetHeight;   // não sai da tela
    tooltip.style.left = Math.max(8, Math.min(innerWidth - w - 8, x + 14)) + 'px';
    tooltip.style.top = Math.max(8, Math.min(innerHeight - h - 8, y + 14)) + 'px';
  }
  function tooltipHtml(i) {
    const nome = NOME_IDX ? escHtml(NOMES[NOME_IDX[i]]) || T('sem_nome') : `<span class="tt-loading">${T('nome_carrega')}</span>`;
    const oficial = FLAGS[i] & 2, cnpj = FLAGS[i] & 1, lg = activeLegend()[CAT[activeCatField()][i]];
    return `<div class="tt-head"><span class="tt-name">${nome}</span><span class="tt-badge${oficial ? ' on' : ''}">${T(oficial ? 'oficial' : 'so_nome')}</span></div>` +
      `<div class="tt-sub">${nomeCat(legend[CAT[2][i]])}</div><div class="tt-metric" style="color:${corDeTexto(lg.cor)}">${nomeCat(legendFina[CAT[6][i]])}</div>` +
      `<div class="tt-metric-label">${T('tt_den')}</div><div class="tt-grid"><div class="tt-cell"><span class="k">${T('censo')}</span><span class="v">${T(oficial ? 'tt_conf' : 'tt_nome')}</span></div>` +
      `<div class="tt-cell"><span class="k">CNPJ</span><span class="v">${T(cnpj ? 'tt_ativo' : 'tt_nao')}</span></div></div>`;
  }
  function abreTip(i, x, y) { lastHover = { i, x, y }; showTooltip(tooltipHtml(i), x, y); carregaNomes(); }
  map.on('movestart', () => { lastHover = null; showTooltip(null); });

  // ── legenda ──
  function updateFilterChips() {
    const chips = [], f = activeFocus();
    if (cnpjFilter !== 'todos') chips.push(T(cnpjFilter === 'com' ? 'chip_com' : 'chip_sem'));
    if (f !== null) chips.push(T('foco') + nomeCat(activeLegend()[f]));
    $('filter-chips').innerHTML = chips.map((c) => `<span class="chip">${c}</span>`).join('');
  }
  function updateContextLine() {
    const v = { n: fmt.format(total), k: activeLegend().length, tipo: T(granularity === 'fina' ? 'denominacoes' : 'categorias'), m: fmt.format(fatos.municipios || 5569) };
    $('context-line').innerHTML = T('contexto').replace(/\{(\w+)\}/g, (_, k) => v[k]);
  }
  function buildLegendItems() {
    const el = $('legend-items'); el.innerHTML = '';
    for (const l of activeLegend()) {
      const row = document.createElement('button');
      row.type = 'button'; row.className = 'item'; row.dataset.idx = l.idx;
      row.innerHTML = `<span class="swatch" style="background:${l.cor}"></span><span class="label">${nomeCat(l)}</span>` +
        `<span class="count" title="${fmt.format(l.n)} ${T('exatos')}">${fmtAbrev(l.n)} <span class="pct">· ${Math.round((l.n / total) * 100)}%</span></span>`;
      const passa = (on) => (e) => { if (e.pointerType !== 'mouse') return; hoverCat = on ? l.idx : null; render(); refreshLegend(); };
      row.addEventListener('pointerenter', passa(true)); row.addEventListener('pointerleave', passa(false));
      row.addEventListener('click', () => { lockedCat = lockedCat === l.idx ? null : l.idx; render(); refreshLegend(); writeUrlState(); });
      el.append(row);
    }
    refreshLegend();
  }
  function refreshLegend() {
    const f = activeFocus();
    document.querySelectorAll('#legend .item').forEach((r) => {
      const i = +r.dataset.idx;
      r.classList.toggle('faded', f !== null && i !== f); r.classList.toggle('focused', f === i); r.classList.toggle('locked', lockedCat === i);
      r.setAttribute('aria-pressed', lockedCat === i);
    });
    $('clear-focus').hidden = lockedCat === null;
  }
  const marcaCnpj = () => document.querySelectorAll('#cnpj-filter button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cnpj === cnpjFilter));
  const tituloLegenda = () => { $('legend-title').textContent = T(granularity === 'fina' ? 'denominacao' : 'vertente'); $('granularity-select').value = granularity; };

  // ── dados (formato em ../dados/gerar_data_json.py); .gz sem content-encoding: descomprime aqui ──
  let fflateP = null;
  const fflateJs = () => (fflateP ||= new Promise((ok, erro) => { const s = document.createElement('script'); s.src = '__FFLATE__'; s.onload = () => ok(window.fflate); s.onerror = () => erro(new Error('fflate')); document.head.append(s); }));
  async function fetchGz(url, aoBaixar) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(url + ': HTTP ' + r.status);
    const len = +r.headers.get('content-length');
    let buf;
    if (aoBaixar && len && r.body) {
      const leitor = r.body.getReader(), partes = []; let got = 0;
      for (;;) { const x = await leitor.read(); if (x.done) break; partes.push(x.value); got += x.value.length; aoBaixar(got, len); }
      buf = new Uint8Array(got); let o = 0; for (const p of partes) { buf.set(p, o); o += p.length; }
    } else buf = new Uint8Array(await r.arrayBuffer());
    if (buf[0] !== 0x1f || buf[1] !== 0x8b) return buf;   // algum proxy já descomprimiu
    if (typeof DecompressionStream === 'undefined') return (await fflateJs()).gunzipSync(buf);
    return new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  }
  const u32 = (b, o, n, i) => (b[o + i] | (b[o + n + i] << 8) | (b[o + 2 * n + i] << 16) | (b[o + 3 * n + i] << 24)) >>> 0;   // 4 planos de bytes
  function graus(b, o, n) {   // delta zigzag em 1e-5 grau
    const out = new Float32Array(n); let acc = 0;
    for (let i = 0; i < n; i++) { const u = u32(b, o, n, i); acc += (u >>> 1) ^ -(u & 1); out[i] = acc / 1e5; }
    return out;
  }
  // nomes anotados: só a ficha e o tour usam, então baixam no primeiro toque num ponto
  function carregaNomes() {
    return (nomesPedido ||= fetchGz('nomes.bin.gz?v=' + meta.v.nomes).then((c) => {
      const n = total, idx = new Uint32Array(n);
      for (let i = 0; i < n; i++) idx[i] = u32(c, 0, n, i);
      NOMES = new TextDecoder().decode(c.subarray(4 * n)).split('\n'); NOME_IDX = idx;
      if (lastHover) showTooltip(tooltipHtml(lastHover.i), lastHover.x, lastHover.y);
    }).catch((e) => { nomesPedido = null; console.warn('[templos] nomes não carregaram', e); }));
  }

  (async () => {
    try {
      const pega = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ': HTTP ' + r.status); return r.json(); });
      [meta, fatos] = await Promise.all([pega('meta.json?v=__DADOS_V__'), pega('fatos.json?v=__DADOS_V__')]);
      const mb = (x) => (x / 1e6).toLocaleString(LOCAL, { maximumFractionDigits: 1 });
      const n = meta.n;
      legend = meta.legend; legendFina = meta.legendFina || []; total = n;
      // o painel só precisa do meta.json: aparece antes de baixar os 2,8 MB de pontos
      readUrlState(); marcaCnpj(); tituloLegenda(); updateContextLine(); buildLegendItems(); writeUrlState();
      const com = meta.comCnaeTotal || 0, lin = (x) => `<span>${fmt.format(x)} · ${Math.round((x / total) * 100)}%</span>`;
      $('cnpj-counts').innerHTML = lin(com) + lin(total - com);
      const b = await fetchGz('pontos.bin.gz?v=' + meta.v.pontos, (a, t) => { $('loading-sub').textContent = T('pontos_mb').replace('{a}', mb(a)).replace('{b}', mb(t)); });
      LAT = graus(b, 0, n); await new Promise((ok) => setTimeout(ok)); LON = graus(b, 4 * n, n);
      CAT[2] = b.subarray(8 * n, 9 * n); CAT[6] = b.subarray(9 * n, 10 * n); FLAGS = b.subarray(10 * n, 11 * n);
      pronto = true;

      $('clear-focus').addEventListener('click', () => { lockedCat = hoverCat = null; render(); refreshLegend(); writeUrlState(); });
      $('granularity-select').addEventListener('change', (e) => { granularity = e.target.value; lockedCat = hoverCat = null; tituloLegenda(); updateContextLine(); buildLegendItems(); render(); writeUrlState(); });
      document.querySelectorAll('#cnpj-filter button').forEach((bt) => bt.addEventListener('click', () => { cnpjFilter = bt.dataset.cnpj; marcaCnpj(); render(); writeUrlState(); }));
      const r = $('radius-slider'), marca = () => { $('radius-value').textContent = radiusPx.toLocaleString(LOCAL, { minimumFractionDigits: 1 }); };
      marca(); r.addEventListener('input', () => { radiusPx = +r.value; marca(); render(); });
      render();
      requestAnimationFrame(() => requestAnimationFrame(() => { const l = $('loading'); if (l) { l.classList.add('done'); setTimeout(() => l.remove(), 500); } }));
      document.dispatchEvent(new Event('templos-prontos'));
    } catch (e) {
      console.error('[templos]', e);
      $('loading')?.classList.add('erro');
      if ($('loading-msg')) { $('loading-msg').textContent = T('erro'); $('loading-sub').textContent = String(e.message || e); }
    }
  })();

  // o que o tour usa
  window.templos = {
    map, carregaNomes, fina: (id) => legendFina.find((l) => l.id === id).n, abreFicha: (i) => abreTip(i, innerWidth / 2, innerHeight / 2), fatos: () => fatos, total: () => total,
    dados: () => ({ LAT, LON, CAT, FLAGS, NOME_IDX, NOMES, legend }),
    filtra(chaveF, f) { filtroTour = f ? { chave: chaveF, f } : null; showTooltip(null); render(); },
    filtro: () => filtroTour?.chave ?? null,
    raio(v) { if (v !== undefined) { radiusPx = v; render(); } return radiusPx; },
    estado: () => ({ granularity, lockedCat, cnpjFilter, radiusPx, filtro: filtroTour?.chave ?? null }),
    poeEstado(s) { granularity = s.granularity; lockedCat = s.lockedCat; cnpjFilter = s.cnpjFilter; radiusPx = s.radiusPx; filtroTour = null; marcaCnpj(); tituloLegenda(); buildLegendItems(); render(); },
  };
})();
