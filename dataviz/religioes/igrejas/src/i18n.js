// todo texto da interface, em pt e en; o idioma sai de ?lang, do que o visitante escolheu antes ou do pt
const I18N = {
  pt: {
    titulo: 'Templos Religiosos do Brasil por Vertente', carregando: 'carregando 765 mil templos…', recarregar: 'Recarregar',
    erro: 'não foi possível carregar os templos: recarregue a página', pontos_mb: 'pontos · {a} de {b} MB',
    sem_gl: 'Este navegador não abriu o WebGL, que o mapa usa para desenhar. Tente outro navegador ou ative a aceleração de hardware.',
    gl_perdido: 'O WebGL parou, em geral por falta de memória no aparelho. Recarregue para voltar ao mapa.',
    tour_bt: '▶ Tour', tour_rot: 'Tour de 2 minutos', sobre_bt: 'Sobre', som_bt: 'Som do mapa (M)', lingua: 'Idioma', fechar: 'Fechar',
    puxador: 'Abrir ou recolher a legenda', recolher: 'Recolher legenda', nivel: 'Nível de detalhe da classificação religiosa',
    nivel_v: 'Vertente · 9 categorias', nivel_d: 'Denominação · nomenclatura 2010', limpar: '✕ Limpar seleção', tamanho: 'Tamanho do ponto',
    c_todos: 'Todos', c_com: 'Só com CNPJ', c_sem: 'Só sem CNPJ', vertente: 'Vertente', denominacao: 'Denominação',
    chip_com: 'Somente com CNPJ', chip_sem: 'Somente sem CNPJ', foco: 'Foco: ',
    contexto: '<strong>{n}</strong> pontos religiosos · <strong>{k}</strong> {tipo} · <strong>{m}</strong> municípios, sem o DF (IBGE)',
    categorias: 'categorias', denominacoes: 'denominações', exatos: 'pontos exatos', mil: ' mil',
    sem_nome: '(sem nome anotado)', nome_carrega: 'carregando nome…', oficial: 'Oficial', so_nome: 'Só nome',
    tt_den: 'Denominação · nomenclatura 2010', tt_conf: 'Confirmado oficial', tt_nome: 'Só pelo nome', tt_ativo: 'Ativo no CEP', tt_nao: 'Não encontrado', censo: 'Censo',
    notas: `<h2>Sobre este mapa</h2>
<p>570.428 templos <strong>oficiais</strong> do Cadastro Nacional de Endereços (CNEFE, Censo 2022), pelo critério do IBGE (estabelecimento religioso, o mesmo do número publicado, 579.800), mais 195.163 <strong>identificados só pelo nome</strong>: endereços que o recenseador não marcou como religiosos, mas cujo nome anotado em campo (“IGREJA ASSEMBLEIA DE DEUS”) deixa claro que são. Ficam no mapa com <strong>opacidade reduzida</strong>; descartá-los escondia cerca de 25% dos templos.</p>
<p>O <strong>Distrito Federal não aparece</strong>: a base não traz nenhum templo de lá. São 5.569 municípios em 26 estados.</p>
<h3>Vertente e denominação</h3>
<p>Não vêm prontas do Censo. O nome anotado é comparado com um dicionário de cerca de 1.030 padrões, cada um ligado a uma das 75 categorias da classificação “Religião” do Censo 2010 (IBGE). O modo “Vertente” agrupa nas 9 que o Censo 2022 publica; o modo “Denominação” mostra as categorias finas.</p>
<p>Desses padrões, 265 foram escritos à mão e cerca de 760 <strong>minerados dos próprios dados</strong>: cada trecho só entra se a vertente dele se sustenta entre templos já classificados por outro sinal. Em teste com 30% do dicionário escondido, a mineração recupera o rótulo certo em cerca de 98% dos casos em que se compromete. <strong>26% dos templos</strong> seguem sem classe, na maior parte porque o nome anotado é só “IGREJA” (82 mil) ou “SEM NOME”.</p>
<h3>CNPJ</h3>
<p>O filtro mostra se há CNPJ religioso ativo (CNAE 9491-0/00) no mesmo CEP. CEP com mais de 15 templos oficiais conta como “sem”: por isso quase toda cidade de CEP único aparece sem CNPJ, e os 20% do filtro não são uma proporção do país. Pela contagem inteira, há 206.623 CNPJs religiosos ativos (nov/2026, sem o DF) para 765.591 templos: ao menos 73% não têm um só seu.</p>`,
  },
  en: {
    titulo: 'Religious Temples of Brazil by Tradition', carregando: 'loading 765 thousand temples…', recarregar: 'Reload',
    erro: 'could not load the temples: reload the page', pontos_mb: 'points · {a} of {b} MB',
    sem_gl: 'This browser could not start WebGL, which the map needs to draw. Try another browser or turn on hardware acceleration.',
    gl_perdido: 'WebGL stopped, usually because the device ran out of memory. Reload to get the map back.',
    tour_bt: '▶ Tour', tour_rot: '2-minute tour', sobre_bt: 'About', som_bt: 'Map sound (M)', lingua: 'Language', fechar: 'Close',
    puxador: 'Open or collapse the legend', recolher: 'Collapse legend', nivel: 'Level of detail of the religious classification',
    nivel_v: 'Tradition · 9 categories', nivel_d: 'Denomination · 2010 nomenclature', limpar: '✕ Clear selection', tamanho: 'Point size',
    c_todos: 'All', c_com: 'With CNPJ', c_sem: 'Without CNPJ', vertente: 'Tradition', denominacao: 'Denomination',
    chip_com: 'Only with CNPJ', chip_sem: 'Only without CNPJ', foco: 'Focus: ',
    contexto: '<strong>{n}</strong> religious points · <strong>{k}</strong> {tipo} · <strong>{m}</strong> municipalities, without the Federal District (IBGE)',
    categorias: 'categories', denominacoes: 'denominations', exatos: 'points exactly', mil: 'k',
    sem_nome: '(no name recorded)', nome_carrega: 'loading name…', oficial: 'Official', so_nome: 'Name only',
    tt_den: 'Denomination · 2010 nomenclature', tt_conf: 'Officially confirmed', tt_nome: 'By name only', tt_ativo: 'Active in postcode', tt_nao: 'Not found', censo: 'Census',
    notas: `<h2>About this map</h2>
<p>570,428 <strong>official</strong> temples from the national address registry (CNEFE, 2022 Census), by IBGE’s criterion (religious establishment, the same as the published count, 579,800), plus 195,163 <strong>identified by name only</strong>: addresses the enumerator did not mark as religious but whose recorded name (“IGREJA ASSEMBLEIA DE DEUS”) makes it clear they are. They stay on the map at <strong>lower opacity</strong>; dropping them hid about 25% of temples.</p>
<p>The <strong>Federal District is missing</strong>: the dataset has no temple there. It covers 5,569 municipalities in 26 states.</p>
<h3>Tradition and denomination</h3>
<p>These do not come from the Census. The recorded name is matched against a dictionary of about 1,030 patterns, each tied to one of the 75 categories of the 2010 Census “Religion” classification (IBGE). “Tradition” groups them into the 9 the 2022 Census publishes; “Denomination” shows the fine categories.</p>
<p>Of those patterns, 265 were written by hand and about 760 <strong>mined from the data</strong>: a fragment only enters if its tradition holds among temples already classified by another signal. With 30% of the dictionary hidden, mining recovers the right label in about 98% of the cases it commits to. <strong>26% of temples</strong> remain unclassified, mostly because the recorded name is just “IGREJA” (church, 82 thousand) or “SEM NOME” (no name).</p>
<h3>CNPJ</h3>
<p>The filter shows whether there is an active religious CNPJ (company registration, code 9491-0/00) in the same postcode. Postcodes with more than 15 official temples count as “without”: that is why nearly every single-postcode town shows none, and the filter’s 20% is not a national share. By the full count there are 206,623 active religious CNPJs (Nov 2026, without the Federal District) for 765,591 temples: at least 73% have none of their own.</p>`,
  },
};
// nomes da legenda em inglês, por id; o que não está aqui fica como no Censo
const NOMES_EN = {
  95265: 'Pentecostal Evangelical', 95263: 'Roman Catholic', 95264: 'Mission Evangelical', 121096: 'Evangelical, undetermined', 2826: 'Spiritist',
  2827: 'Umbanda and Candomblé', 2824: 'Jehovah’s Witnesses', '-1': 'Other (Islamic, Jewish, Buddhist, Mormon, new Eastern religions)', 0: 'Unclassified',
  100409: 'Assembly of God', 99741: 'Baptist Church', 99739: 'Seventh-day Adventist', 99746: 'Christian Congregation in Brazil', 100411: 'Foursquare Gospel Church',
  100413: 'God is Love Church', 99748: 'others', 100404: 'Presbyterian Church', 99745: 'Universal Church of the Kingdom of God', 2829: 'Umbanda', 100414: 'Maranatha Church',
  2828: 'Candomblé', 100405: 'Methodist Church', 99743: 'others', 100410: 'Brazil for Christ Church', 100403: 'Lutheran Church', 100412: 'House of Blessing Church',
  100406: 'Congregational Church', 100423: 'Church of Jesus Christ of Latter-day Saints', 100428: 'World Messianic Church', 99740: 'Lutheran Mission Church',
  95269: 'Buddhism', 95268: 'Jewish', 95271: 'Islamic',
};
const LINGUA = (() => {
  const q = new URLSearchParams(location.search).get('lang') || new URLSearchParams(location.search).get('tour');
  if (q === 'en' || q === 'pt') return q;
  try { if (localStorage.getItem('templos-lingua') === 'en') return 'en'; } catch { /* sem armazenamento */ }
  return 'pt';
})();
const LOCAL = LINGUA === 'en' ? 'en-US' : 'pt-BR';
const T = (k) => I18N[LINGUA][k] ?? I18N.pt[k] ?? k;
const nomeCat = (l) => (LINGUA === 'en' && NOMES_EN[l.id]) || l.nome;
(() => {
  document.documentElement.lang = LOCAL;
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = T(e.dataset.t); });
  document.querySelectorAll('[data-ta]').forEach((e) => e.setAttribute('aria-label', T(e.dataset.ta)));
  document.querySelectorAll('#linguas button').forEach((b) => {
    b.setAttribute('aria-pressed', b.dataset.l === LINGUA);
    b.addEventListener('click', () => {
      if (b.dataset.l === LINGUA) return;
      try { localStorage.setItem('templos-lingua', b.dataset.l); if (window.templos?.map) { const m = window.templos.map, c = m.getCenter(); sessionStorage.setItem('templos-cam', JSON.stringify([c.lng, c.lat, m.getZoom()])); } } catch { /* sem armazenamento */ }
      const u = new URL(location.href); u.searchParams.set('lang', b.dataset.l); location.replace(u);
    });
  });
  document.getElementById('notas-corpo').innerHTML = T('notas');
  if (LINGUA === 'en') document.title = T('titulo');
})();
