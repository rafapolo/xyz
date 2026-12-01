// Linha do tempo: CNPJs religiosos abrindo e saindo, mês a mês (o CNEFE não tem data; só o CNPJ tem).
// Um ponto por CNPJ, no centro do CEP. Na GPU: aceso entre a abertura e a saída, clarão na abertura, vermelho na saída.
(() => {
  const P = window.templos, $ = (id) => document.getElementById(id);
  if (!P) return;
  const INI = (1966 - 1900) * 12, fmt = new Intl.NumberFormat(LOCAL);
  let pendente = null, d = null, baixando = null, ligada = false, t = 0, tocando = false, mexendo = false, para = 0, raf = 0, ult = 0;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  async function baixa() {
    const b = await P.fetchGz('tempo.bin.gz?v=' + P.fatos().tempo_v), dv = new DataView(b.buffer, b.byteOffset), h = dv.getUint32(0, true);
    const cab = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + h))), n = cab.n; let o = 4 + h;
    const la = P.deltas(b, o, n, 1e4); o += 4 * n; const lo = P.deltas(b, o, n, 1e4); o += 4 * n;
    const u16 = () => { const v = new Uint16Array(n); for (let i = 0; i < n; i++) v[i] = b[o + i] | (b[o + n + i] << 8); o += 2 * n; return v; };
    const abre = u16(), fecha = u16(), cat = b.subarray(o, o + n), pos = new Float32Array(2 * n), cor = new Uint8Array(4 * n);
    const rgb = P.dados().legend.map((l) => [1, 3, 5].map((k) => parseInt(l.cor.slice(k, k + 2), 16)));
    const abreF = Float32Array.from(abre), fechaF = Float32Array.from(fecha, (x) => (x === 65535 ? 1e9 : x)), catF = Float32Array.from(cat), fim = cab.ultimo, M = fim + 2, K = 9, ab = new Uint32Array(M * K), fe = new Uint32Array(M * K);
    for (let i = 0; i < n; i++) {
      pos[2 * i] = lo[i]; pos[2 * i + 1] = la[i];
      const c = rgb[cat[i]]; cor[4 * i] = c[0]; cor[4 * i + 1] = c[1]; cor[4 * i + 2] = c[2]; cor[4 * i + 3] = 200;
      ab[abre[i] * K + cat[i]]++; if (fecha[i] <= fim) fe[fecha[i] * K + cat[i]]++;
    }
    const dados = { length: n, attributes: { getPosition: { value: pos, size: 2 }, getFillColor: { value: cor, size: 4, normalized: true }, getOpen: { value: abreF, size: 1 }, getClose: { value: fechaF, size: 1 }, getCat: { value: catF, size: 1 } } };
    return { cab, n, dados, ab, fe, fim, K };
  }
  const focoCat = () => P.focoVertente();
  const soma = (m, a, de, ate) => { let s = 0; const f = focoCat(); for (let x = de; x <= ate; x++) if (f !== null) s += m[x * a + f]; else for (let k = 0; k < a; k++) s += m[x * a + k]; return s; };

  // um quadro só muda `day`; clarão e brasa só com a linha andando (tocando ou arrastando): parada, só quem está aberto
  function camadas() {
    const f = focoCat(), z = P.map.getZoom();
    return [new Luz.Tempo({ ...P.brilho(), id: 'tempo', data: d.dados, getRadius: 1, radiusUnits: 'pixels', radiusScale: P.raio(), stroked: false, pickable: false, parameters: { depthCompare: 'always' },
      day: t, flash: mexendo ? 11 : 0, fade: mexendo ? 18 : 0, pop: Math.max(0, Math.min(1, (z - 5) / 5)), cat: f === null ? -1 : f })];
  }
  const rot = (m) => new Intl.DateTimeFormat(LOCAL, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(1900, m, 15));
  let cum = null;   // acumulado por mês da vertente em foco
  function acumula() {
    const A = new Uint32Array(d.fim + 2), F = new Uint32Array(d.fim + 2);
    let a = 0, f = 0;
    for (let m = 0; m <= d.fim; m++) { a += soma(d.ab, d.K, m, m); f += soma(d.fe, d.K, m, m); A[m] = a; F[m] = f; }
    cum = { A, F, f: focoCat() };
  }
  function pinta() {
    if (!ligada || !d) return;
    if (!cum || cum.f !== focoCat()) { acumula(); histograma(); }
    const m = Math.floor(t);
    $('ln-data').textContent = rot(m); $('ln-abertos').textContent = fmt.format(cum.A[m]); $('ln-fechados').textContent = fmt.format(cum.F[m]); $('ln-ativos').textContent = fmt.format(cum.A[m] - cum.F[m]);
    P.infoNum(cum.A[m] - cum.F[m], T('ln_info'), focoCat() === null ? null : P.dados().legend[focoCat()].cor); P.contexto(rot(m) + ' · ' + T('ln_fonte_curta'));
    const r = $('ln-range'); r.value = m; r.setAttribute('aria-valuetext', rot(m));
    $('ln-cursor').style.left = ((t - INI) / (d.fim - INI)) * 100 + '%';
    P.redesenha();
  }
  function histograma() {
    const cv = $('ln-hist'), w = cv.clientWidth, h = cv.clientHeight, q = Math.min(2, devicePixelRatio || 1), g = cv.getContext('2d');
    if (!w) return;
    cv.width = w * q; cv.height = h * q; g.scale(q, q); g.clearRect(0, 0, w, h);
    const anos = Math.ceil((d.fim - INI + 1) / 12), A = [], F = [];
    for (let y = 0; y < anos; y++) { const de = INI + y * 12, ate = Math.min(d.fim, de + 11); A.push(soma(d.ab, d.K, de, ate)); F.push(soma(d.fe, d.K, de, ate)); }
    const mx = Math.max(...A, ...F, 1), bw = (w * 12) / (d.fim - INI), meio = h * 0.62;
    for (let y = 0; y < anos; y++) {
      const larg = Math.max(1, bw - 1.5);
      g.fillStyle = 'rgba(169,188,255,0.75)'; g.fillRect(y * bw, meio - (A[y] / mx) * meio, larg, (A[y] / mx) * meio);
      g.fillStyle = 'rgba(255,96,56,0.75)'; g.fillRect(y * bw, meio + 1, larg, (F[y] / mx) * (h - meio - 1) );
    }
  }
  function anda(agora) {
    if (!tocando) return;
    raf = requestAnimationFrame(anda);
    const dt = Math.min(100, agora - ult); ult = agora;
    if (document.hidden) return;
    t = Math.min(d.fim, t + (dt / 1000) * 18);   // um ano e meio por segundo: 1966 a hoje em ~40 s
    if (t >= d.fim) toca(false);
    pinta();
  }
  function toca(on) {
    tocando = on; mexendo = on; clearTimeout(para); cancelAnimationFrame(raf);
    $('ln-play').firstElementChild.textContent = on ? '❚❚' : '▶'; $('ln-play').setAttribute('aria-label', T(on ? 'ln_pausa' : 'ln_play'));
    if (on) { if (t >= d.fim) t = INI; ult = performance.now(); raf = requestAnimationFrame(anda); }
    if (!on) { url(); pinta(); }
  }
  function url() {
    const u = new URL(location.href);
    ligada ? u.searchParams.set('mes', `${1900 + Math.floor(t / 12)}-${String(Math.floor(t % 12) + 1).padStart(2, '0')}`) : u.searchParams.delete('mes');
    try { history.replaceState(history.state, '', u); } catch { /* file:// */ }
  }
  async function liga(on, mes) {
    if (on === ligada && mes === undefined) return;
    if (!on) { pendente = null; toca(false); ligada = false; $('linha').hidden = true; $('btLinha').hidden = false; document.body.classList.remove('com-linha'); P.camadas(null); url(); return; }
    $('btLinha').setAttribute('aria-busy', 'true');
    try { d = d || (await (baixando ||= baixa())); } catch (e) { baixando = null; console.warn('[templos] linha do tempo não carregou', e); $('btLinha').lastElementChild.textContent = T('ln_falhou'); return; } finally { $('btLinha').removeAttribute('aria-busy'); }
    ligada = true; $('linha').hidden = false; $('btLinha').hidden = true; document.body.classList.add('com-linha');
    const r = $('ln-range'); r.min = INI; r.max = d.fim;
    $('ln-ini').textContent = 1966; $('ln-fim').textContent = rot(d.fim);
    t = pendente ?? mes ?? d.fim; pendente = null; cum = null;
    P.camadas(camadas); pinta(); url();
  }
  $('btLinha').addEventListener('click', () => liga(true).then(() => { if (d && ligada && !reduz) { t = INI; toca(true); } }));
  $('ln-fecha').addEventListener('click', () => { liga(false); $('btLinha').focus({ preventScroll: true }); });
  $('ln-play').addEventListener('click', () => toca(!tocando));
  $('ln-range').addEventListener('input', (e) => { if (tocando) toca(false); t = +e.target.value; mexendo = !reduz; clearTimeout(para); para = setTimeout(() => { mexendo = false; pinta(); }, 250); pinta(); });
  $('ln-range').addEventListener('change', url);
  addEventListener('resize', () => { if (ligada && d) histograma(); });
  document.addEventListener('templos-foco', () => { if (ligada && cum && cum.f !== focoCat()) pinta(); });
  // para o tour: baixa sem abrir o painel (contas dos números) e põe a linha num mês, andando ou parada
  async function carrega() { d = d || (await (baixando ||= baixa())); return { ab: d.ab, fe: d.fe, K: d.K, fim: d.fim, INI }; }
  function poe(m, anda = true) { if (!ligada || !d) { pendente = m; return; } if (tocando) toca(false); t = Math.max(INI, Math.min(d.fim, m)); mexendo = anda && !reduz; pinta(); }
  window.linha = { liga, carrega, poe, estado: () => (ligada ? Math.floor(t) : null), tocando: () => tocando, toca };
  const ini = () => { $('btLinha').hidden = false; const m = /^(\d{4})-(\d{2})$/.exec(new URLSearchParams(location.search).get('mes') || ''); if (m) { const x = (+m[1] - 1900) * 12 + +m[2] - 1; liga(true, Math.max(INI, Math.min(x, 1523))); } };
  if (P.dados().LAT) ini(); else document.addEventListener('templos-prontos', ini, { once: true });
})();
