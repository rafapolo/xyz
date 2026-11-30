// todo texto da interface, em pt e en; o idioma sai de ?lang, do que o visitante escolheu antes ou do pt
const I18N = {
  pt: {
    titulo: 'Templos Religiosos do Brasil por Vertente', carregando: 'carregando 772 mil templos…', recarregar: 'Recarregar',
    erro: 'não foi possível carregar os templos: recarregue a página', pontos_mb: 'pontos · {a} de {b} MB',
    sem_gl: 'Este navegador não abriu o WebGL, que o mapa usa para desenhar. Tente outro navegador ou ative a aceleração de hardware.',
    gl_perdido: 'O WebGL parou, em geral por falta de memória no aparelho. Recarregue para voltar ao mapa.',
    tour_bt: '▶ Tour', tour_rot: 'Tour de 2 minutos', sobre_bt: 'Sobre', som_bt: 'Som do mapa (M)', lingua: 'Idioma', fechar: 'Fechar',
    puxador: 'Abrir ou recolher a legenda', recolher: 'Recolher legenda', nivel: 'Nível de detalhe da classificação religiosa',
    nivel_v: 'Vertente · 9 categorias', nivel_d: 'Denominação · nomenclatura 2010', limpar: '✕ Limpar seleção', tamanho: 'Tamanho do ponto',
    c_todos: 'Todos', c_com: 'Só com CNPJ', c_sem: 'Só sem CNPJ', vertente: 'Vertente', denominacao: 'Denominação',
    chip_com: 'Somente com CNPJ', chip_sem: 'Somente sem CNPJ', foco: 'Foco: ',
    contexto: '{k} {tipo} · {m} municípios', templos: 'templos', do_total: '{p}% dos templos do mapa', na_tela: '{n} na área visível', tirar: 'Tirar filtro: ', ln_info: 'CNPJs religiosos ativos', ln_fonte_curta: 'Receita Federal',
    categorias: 'categorias', denominacoes: 'denominações', exatos: 'pontos exatos', mil: ' mil',
    sem_nome: '(sem nome anotado)', nome_carrega: 'carregando nome…', oficial: 'Oficial', so_nome: 'Só nome',
    tt_den: 'Denominação · nomenclatura 2010', tt_conf: 'Confirmado oficial', tt_nome: 'Só pelo nome', tt_ativo: 'Ativo no CEP', tt_nao: 'Não encontrado', censo: 'Censo',
    ln_abre: 'Linha do tempo', ln_rot: 'Linha do tempo dos CNPJs religiosos', ln_play: 'Tocar', ln_pausa: 'Pausar', ln_abertos: 'abertos', ln_fechados: 'saíram', ln_ativos: 'ativos',
    ln_tempo: 'Mês', ln_fonte: 'CNPJs religiosos, Receita Federal; cada um no centro do CEP', ln_falhou: 'A linha do tempo não carregou',
    notas: `<h2>Sobre este mapa</h2>
<p>575.834 templos <strong>oficiais</strong> do Cadastro Nacional de Endereços (CNEFE, Censo 2022), pelo critério do IBGE (estabelecimento religioso, o mesmo do número publicado, 579.800), mais 196.992 <strong>identificados só pelo nome</strong>: endereços que o recenseador não marcou como religiosos, mas cujo nome anotado em campo (“IGREJA ASSEMBLEIA DE DEUS”) deixa claro que são. Ficam no mapa com <strong>opacidade reduzida</strong>; descartá-los escondia cerca de 25% dos templos.</p>
<h3>Vertente e denominação</h3>
<p>Não vêm prontas do Censo. O nome anotado é comparado com um dicionário de cerca de 1.030 padrões, cada um ligado a uma das 75 categorias da classificação “Religião” do Censo 2010 (IBGE). O modo “Vertente” agrupa nas 9 que o Censo 2022 publica; o modo “Denominação” mostra as categorias finas.</p>
<p>Desses padrões, 265 foram escritos à mão e cerca de 760 <strong>minerados dos próprios dados</strong>: cada trecho só entra se a vertente dele se sustenta entre templos já classificados por outro sinal. Em teste com 30% do dicionário escondido, a mineração recupera o rótulo certo em cerca de 98% dos casos em que se compromete. <strong>26% dos templos</strong> seguem sem classe, na maior parte porque o nome anotado é só “IGREJA” (82 mil) ou “SEM NOME”.</p>
<h3>CNPJ</h3>
<p>O filtro mostra se há CNPJ religioso ativo (CNAE 9491-0/00) no mesmo CEP. CEP com mais de 15 templos oficiais conta como “sem”: por isso quase toda cidade de CEP único aparece sem CNPJ, e os 20% do filtro não são uma proporção do país. Pela contagem inteira, há 210.620 CNPJs religiosos ativos (nov/2026) para 772.826 templos: ao menos 72% não têm um só seu.</p>
<h3>Linha do tempo</h3>
<p>O Censo não diz quando um templo abriu; só o CNPJ tem data. A linha mostra 319.661 CNPJs religiosos da Receita Federal (safra nov/2026), de vertente dada pela razão social, do mês de abertura ao da saída. “Saíram” junta baixados, inaptos, suspensos e nulos, na data da situação: a Receita faz isso em massa, e os picos são dela, não de templos fechando no mesmo mês. Antes dos anos 1990 as saídas quase não aparecem. Cada ponto fica no centro do CEP (27 mil, sem CEP no Censo, no centro do município); quem divide o ponto abre em espiral.</p>`,
  },
  en: {
    titulo: 'Religious Temples of Brazil by Tradition', carregando: 'loading 772 thousand temples…', recarregar: 'Reload',
    erro: 'could not load the temples: reload the page', pontos_mb: 'points · {a} of {b} MB',
    sem_gl: 'This browser could not start WebGL, which the map needs to draw. Try another browser or turn on hardware acceleration.',
    gl_perdido: 'WebGL stopped, usually because the device ran out of memory. Reload to get the map back.',
    tour_bt: '▶ Tour', tour_rot: '2-minute tour', sobre_bt: 'About', som_bt: 'Map sound (M)', lingua: 'Language', fechar: 'Close',
    puxador: 'Open or collapse the legend', recolher: 'Collapse legend', nivel: 'Level of detail of the religious classification',
    nivel_v: 'Tradition · 9 categories', nivel_d: 'Denomination · 2010 nomenclature', limpar: '✕ Clear selection', tamanho: 'Point size',
    c_todos: 'All', c_com: 'With CNPJ', c_sem: 'Without CNPJ', vertente: 'Tradition', denominacao: 'Denomination',
    chip_com: 'Only with CNPJ', chip_sem: 'Only without CNPJ', foco: 'Focus: ',
    contexto: '{k} {tipo} · {m} municipalities', templos: 'temples', do_total: '{p}% of the temples on the map', na_tela: '{n} in view', tirar: 'Remove filter: ', ln_info: 'active religious CNPJs', ln_fonte_curta: 'Receita Federal',
    categorias: 'categories', denominacoes: 'denominations', exatos: 'points exactly', mil: 'k',
    sem_nome: '(no name recorded)', nome_carrega: 'loading name…', oficial: 'Official', so_nome: 'Name only',
    tt_den: 'Denomination · 2010 nomenclature', tt_conf: 'Officially confirmed', tt_nome: 'By name only', tt_ativo: 'Active in postcode', tt_nao: 'Not found', censo: 'Census',
    ln_abre: 'Timeline', ln_rot: 'Timeline of religious CNPJs', ln_play: 'Play', ln_pausa: 'Pause', ln_abertos: 'opened', ln_fechados: 'left', ln_ativos: 'active',
    ln_tempo: 'Month', ln_fonte: 'Religious CNPJs, Receita Federal; each at its postcode’s centre', ln_falhou: 'The timeline did not load',
    notas: `<h2>About this map</h2>
<p>575,834 <strong>official</strong> temples from the national address registry (CNEFE, 2022 Census), by IBGE’s criterion (religious establishment, the same as the published count, 579,800), plus 196,992 <strong>identified by name only</strong>: addresses the enumerator did not mark as religious but whose recorded name (“IGREJA ASSEMBLEIA DE DEUS”) makes it clear they are. They stay on the map at <strong>lower opacity</strong>; dropping them hid about 25% of temples.</p>
<h3>Tradition and denomination</h3>
<p>These do not come from the Census. The recorded name is matched against a dictionary of about 1,030 patterns, each tied to one of the 75 categories of the 2010 Census “Religion” classification (IBGE). “Tradition” groups them into the 9 the 2022 Census publishes; “Denomination” shows the fine categories.</p>
<p>Of those patterns, 265 were written by hand and about 760 <strong>mined from the data</strong>: a fragment only enters if its tradition holds among temples already classified by another signal. With 30% of the dictionary hidden, mining recovers the right label in about 98% of the cases it commits to. <strong>26% of temples</strong> remain unclassified, mostly because the recorded name is just “IGREJA” (church, 82 thousand) or “SEM NOME” (no name).</p>
<h3>CNPJ</h3>
<p>The filter shows whether there is an active religious CNPJ (company registration, code 9491-0/00) in the same postcode. Postcodes with more than 15 official temples count as “without”: that is why nearly every single-postcode town shows none, and the filter’s 20% is not a national share. By the full count there are 210,620 active religious CNPJs (Nov 2026) for 772,826 temples: at least 72% have none of their own.</p>
<h3>Timeline</h3>
<p>The Census does not say when a temple opened; only the CNPJ is dated. The line shows 319,661 religious CNPJs from Receita Federal (Nov 2026 edition), tradition read from the registered name, from the month of opening to the month of leaving. “Left” joins closed, unfit, suspended and void, on the date of that status: Receita does this in bulk, so the peaks are its own, not temples closing in one month. Before the 1990s departures barely show. Each dot sits at its postcode’s centre (27 thousand with no postcode in the Census, at the municipality’s); those sharing a spot open in a spiral.</p>`,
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
