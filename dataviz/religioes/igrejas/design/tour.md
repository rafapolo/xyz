# Webdoc dos templos

Filme de até 120 s, 10 cenas, pt e en. Só Esc, espaço e M. Fatos e conferência em `achados.md`; roteiro, adaptador e som em `src/tour-templos.js`; motor (`tour.js`, `som.js`) copiado da skill webdoc (versão de 2026-12-01: ♪ fora do tour pelo motor, `som.fluxo()` para exportar, rampa sem estouro no Firefox).

## Arco (refeito em 2026-12-01)
Antes, o filme era uma lista de extremos (o mais denso, o mais isolado, o nome mais vago). Agora tem fio: **o Censo vê o templo; o cadastro conta a onda**. Metade das cenas anda pela linha do tempo dos CNPJs: o antes (1990), a onda até o recorde (2013), a escala humana do recorde, o refluxo (2018), e o hoje, que volta ao Censo pelo contraste CNPJ × templo. Depois, o que a onda deixou na paisagem: o paradoxo católico, a Rocinha (onde a onda virou paisagem), os terreiros, e o fecho no templo típico.

| # | cena | forma | câmera | o que aparece | frase (pt) |
|---|---|---|---|---|---|
| 1 | abertura | todo | Brasil, zoom 3,9 | todos os templos | {total} templos: cada ponto é um endereço anotado de porta em porta pelo Censo de 2022. |
| 2 | cadastro-1990 | tempo | Brasil | linha do tempo de 1985 a dez/1990 | Antes do Censo, o cadastro: em 1990, a Receita tinha {at1990} CNPJs religiosos ativos. |
| 3 | onda | tempo | Brasil → São Paulo | linha anda de 1991 a dez/2013, clarões das aberturas | Depois, a onda. Em {pico_ano}, o ano recorde, abriram {pico_n}: {pico_ev}% deles evangélicos. (a série 1991–2013 vira melodia) |
| 4 | hora | escala humana | São Paulo, zoom 10,6 | linha em 2013 | Naquele ano, um CNPJ evangélico novo a cada {min_ev} minutos, dia e noite. |
| 5 | virada | tempo | Sudeste | linha anda de jul a dez/2018, saídas em vermelho | Em 2018, {sai18} saíram do cadastro de uma vez: a Receita declarou inaptos os que não entregavam declaração. |
| 6 | cnpj | contraste | São Paulo | com CNPJ no CEP, depois sem | Hoje são {cnpj} CNPJs ativos para {total} templos: ao menos {sem_pct}% não têm um só seu. |
| 7 | paradoxo | contraste | Sudeste | católicos e evangélicos | {cat_pct}% se dizem católicos. Mas há {razao} templos evangélicos para cada igreja católica identificada. |
| 8 | rocinha | personagem | zoom 14,4, anel | tudo | Na Rocinha, a onda virou paisagem: {roc} templos em 500 m. {roc_ev} evangélicos, {roc_cat} católicos. |
| 9 | terreiros | contraste | Salvador | umbanda e candomblé | Na Bahia, um terreiro identificado para cada {afro_ba} adeptos. No Rio Grande do Sul, para cada {afro_rs}. |
| 10 | fecho | típico | Brasil | tudo | No templo típico do Brasil, o vizinho mais perto fica a {vizinho_m} metros. |

Saíram: o desfile das 8 vertentes (lista, sem arco), "só IGREJA", fiéis por templo, municípios e o templo mais isolado (extremo sem par).

## Cuidados com as frases
- Cenas 2 a 5: CNPJ mede formalização, não fundação; o kicker diz "Receita Federal". O ano corrente, incompleto, não entra no recorde.
- Cena 5: a causa vem da IN RFB 1.863/2018 (contexto em `achados.md`); 23.361 das 24.458 saídas são "inapta".
- Cenas 7 e 9: razões entre templos **identificados** (26% do mapa não tem classe).
- Cena 8: o superlativo de densidade não está mais na frase.

## Som
Dó maior pentatônico, 76 bpm. Católica: sino. Evangélica: órgão e palma no 2 e no 4. Umbanda e candomblé: atabaque (3-3-4-2-4) e tambor grave. Espírita: corda suave. Outras: nota aguda curta. Não classificado: sopro. Na cena 3 a série de aberturas por ano (1991–2013) toca como melodia. **De ouvido ninguém conferiu.**

## Vídeo
`bun ~/Projetos/skill-webdoc/skills/webdoc/assets/exporta.ts http://localhost:8810/ --lang pt --saida ~/Desktop/templos-tour-pt.mp4` (ffmpeg). Fica fora do repositório.
