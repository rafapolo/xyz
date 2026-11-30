# Achados para o webdoc

Pesquisa de 2026-11-30. Templos: CNEFE / Censo 2022 (IBGE), 765.591 pontos, classificados pelo nome anotado em campo. Fiéis: Censo 2022 (IBGE), tabela 9537, pessoas de 10 anos ou mais.
Via A: parquet com código de município. Via B: só o binário que a página baixa (sem município, distância haversine em força bruta).

| # | fato (frase) | valor | fonte | esperado (antes) | conferência (outra via) | busca (pt e en) | por que contar |
|---|---|---|---|---|---|---|---|
| 1 | templos no mapa | 765.591 (570.428 oficiais + 195.163 só pelo nome) | CNEFE 2022 | IBGE publica 579,8 mil oficiais; −1,6% | B: 765.591 | **contexto**: 579,8 mil publicado em fev/2024 | o tamanho do todo |
| 2 | nome anotado é só "IGREJA" | 81.948 (10,7%) | CNEFE 2022 | dezenas de milhares | recontado por situação: 43.612 oficiais + 38.336 só pelo nome | não achei publicado | um em cada dez templos não diz de quem é |
| 3 | católicos × templos evangélicos por igreja católica | 56,7% dos brasileiros; 3,09 templos evangélicos por igreja católica (390.867 ÷ 126.518) | Censo e CNEFE 2022 | 2 a 6 | B: 3,089; fiéis: linha Brasil da tabela, 100.216.153 | **contexto**: em 2021, 6,1 por CNPJ (Diniz Alves) | a maioria não aparece na paisagem |
| 4 | fiéis por templo | 792 católicos; 121 evangélicos (47.418.024 ÷ 390.867) | idem | centenas × uma centena | mesma conta com a linha Brasil e com a soma dos municípios | não achei publicado | um modelo é de paróquia, o outro de esquina |
| 5 | municípios de maioria católica com mais templos evangélicos | 3.760 de 4.881 | idem | metade ou mais | 2ª via: linhas MU da tabela 9537, contagens brutas, por código de município: 4.881 / 3.760. Teto pessimista (todo "não classificado" como católico): 1.952 | não achei publicado | a frase diz "entre os templos identificados" |
| 6 | mais templos num raio de 500 m (centrado num templo) | Rocinha, 134: 69 evangélicos, 12 católicos, 45 sem classe | CNEFE 2022 | ~100, em favela | B: 134 / 69 / 12; superlativo refeito por grade e haversine em todo candidato (53.874): maior círculo 134, na Rocinha | não achei publicado (a média das favelas, sim) | densidade que não se vê do asfalto |
| 7 | Salvador: terreiros × igrejas católicas | 1.041 × 481 | CNEFE 2022 | terreiros ≥ católicas | B: 1.208 num círculo de 18 km, que pega vizinhos | **contexto**: "cinco vezes mais", cadastro de 2024 | a cidade das 365 igrejas |
| 8 | adeptos por terreiro | BA 41; RS 208 | Censo e CNEFE | dezenas a centenas | 2ª via: soma das linhas MU da tabela 9537 por prefixo de UF: BA 123.321 ÷ 3.022 = 40,8; RS 306.497 ÷ 1.474 = 207,9 | não achei publicado | o estado com mais adeptos é o que menos aparece no mapa |
| 9 | templo mais isolado | Amajari (RR): vizinho a 129,1 km | CNEFE 2022 | 50 a 200 km, Amazônia | B: 129,14 km | não achei publicado | o avesso da Rocinha |
| 10 | mediana até o templo vizinho | 104 m | CNEFE 2022 | 100 a 300 m | B, amostra de 1.500: 103 m | não achei publicado | o fecho |
| 11 | CNPJs religiosos ativos × templos | 206.623 para 765.591: ao menos 73% sem um só seu | Receita Federal (nov/2026, CNAE 9491-0/00, sem DF e exterior) e CNEFE 2022 | 3 a 4 templos por CNPJ | 206.617 na contagem anterior, de safra independente (metodologia §6); 2026 é posterior ao Censo, o que só subestima os sem CNPJ | não achei publicado; a Fapesp diz que muitas operam sem CNPJ, sem número | o Censo vê o que o registro não vê |
| 12 | frases das 8 vertentes | Assembleia 55,2%; Batista 46,8%; espírita só pelo nome 40,6%; umbanda e candomblé em BA+SP+RJ 58,7%; Salão do Reino 62,0%; mórmons 61,6% | CNEFE 2022 | — | parquet com código de município × binário da página: iguais | não achei publicado | dizem o que cada vertente é por dentro |

Conferência de 2026-11-30 com o DF na base (772.826; as linhas fora do DF são idênticas às anteriores em lugar, nome e vertente): "IGREJA" 82.349; municípios 4.881 / 3.760; Rocinha 134 / 69 / 12, ainda o maior círculo; isolado 129,1 km; vizinho 104 m; adeptos 41 / 208; CNPJ 210.620, ao menos 72% sem. Os valores da tabela acima são da base sem o DF. A página lê os novos dos dados.

## Cuidados
- `com_cnae` (filtro de CNPJ) zera CEP com mais de 15 templos oficiais: 1,2% "com" em municípios de 10 a 50 mil habitantes, 38,7% acima de 200 mil. Só nos CEPs até 15, 40,8% têm CNPJ no CEP. Por isso nenhuma frase usa os 20%.
- O DF (7.235 templos) entrou na base em 2026-11-30; a versão anterior não tinha nenhum.
- 26% dos templos não têm classe; as razões usam só os classificados.
- O templo isolado está na base "só pelo nome" (anotado "IGREJA"); a coordenada é nível 1.

## Descartados
| fato | motivo |
|---|---|
| % com CNPJ por vertente | mede CEP com CNPJ, não o templo; subestima a Igreja Católica |
| Templos por habitante, por município | população disponível é estimativa de 2021; mistura anos |
| "% católica por UF" do relatório | valores de antes da mineração do dicionário; recalculados e diferentes |
| Série de fundação por CNPJ | mede formalização, não fundação |
