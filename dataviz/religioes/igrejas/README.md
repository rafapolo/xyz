# Templos Religiosos do Brasil

Mapa dos 772.826 templos do Censo 2022 (CNEFE), por vertente e denominação. Método em `../metodologia.md`.

- Fontes em `src/`. `bun install && bun run build` gera `index.html`, `sw.js` e `js/` (commitados: o deploy do repositório publica a pasta como está). Depois de rodar `../dados/gerar_data_json.py` ou `gerar_fatos.py`, rode o build.
- `bun run dev` serve a pasta em http://localhost:8810/ ; `SITE_URL=http://localhost:8810/ PRONTO="!document.getElementById('loading')&&window.templos" bun test tests/plataforma.test.ts` e `TOUR_URL=… bun test tests/tour.test.ts`.
- Tour: `?tour=1` (`&lang=en` em inglês) ou `/tour/`.

## Linha do tempo e cintilar

`src/tempo.js` mostra 319.661 CNPJs religiosos abrindo e saindo de 1966 a nov/2026 (`tempo.bin.gz`, 1,2 MB, só baixa ao abrir; `?mes=2010-01`). `src/luz.js` faz os pontos cintilarem como cidade vista de avião e o estouro de abrir e sair, na GPU; não cintila com movimento reduzido, aba escondida, modo leve ou WebGL por software.

## Desempenho

Lighthouse 12.8 (mediana de 3, chromium do Playwright com GPU, servidor local com gzip), 2026-11-30:

| | celular antes → depois | desktop antes → depois |
|---|---|---|
| Desempenho | 53 → 98 | 71 → 100 |
| Acessibilidade | 100 → 100 | 100 → 100 |
| Boas práticas | 96 → 100 | 100 → 100 |
| SEO | 100 → 100 | 100 → 100 |
| LCP simulado | 19,2 s → 1,7 s | 5,4 s → 0,4 s |
| CLS | 0 → 0,009 | 0,015 → 0,001 |
| Baixado | 7,1 → 5,7 MB | 7,7 → 5,0 MB |

O 98 do celular foi refeito com o cintilar em sete rodadas alternadas com a versão sem ele: 98 e 98 de mediana (83 a 98 e 86 a 98). O laço do cintilar só começa 4 s depois do mapa pronto, ou no primeiro gesto: rodando já na abertura, a nota caía para 74. Três rodadas não bastam para julgar isso.

CLS pelo `PerformanceObserver`, abertura e tour inteiro: 0,001. Memória no tour (GPU, um processo de página): até 714 MB. O painel sai pronto no HTML (build lê `meta.json`), sem esperar os scripts.

Abertura: HTML 17 KB + app 20 KB + vendor 442 KB em gzip, pontos 2,7 MB. Sob demanda: nomes 2,4 MB (primeiro ponto tocado ou tour) e fflate (só sem `DecompressionStream`). Suíte da plataforma: 8 de 26 → todas verdes (chromium e webkit, com os estados extras do axe).

Fora do padrão da platonizar, de propósito: tema só escuro (o mapa base e as cores da legenda foram feitos para ele).
