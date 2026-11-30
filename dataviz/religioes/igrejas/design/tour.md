# Webdoc dos templos

Filme de cerca de 100 s (teto 120 s), 10 cenas, pt e en. Só Esc, espaço e M. Fatos e conferência em `achados.md`; roteiro, adaptador e som em `src/tour-templos.js`; motor (`tour.js`, `som.js`) copiado da skill webdoc, sem mudança.

| # | cena | câmera | o que aparece | número |
|---|---|---|---|---|
| 1 | abertura | Brasil, zoom 3,9 | 5,5 s da frase do total, depois 2 s para cada uma das 8 vertentes (nome, contagem, frase e timbre) | templos no mapa |
| 2 | só "IGREJA" | São Paulo | nome anotado = "IGREJA" | contado em `nomes.bin.gz` |
| 2b | CNPJ | São Paulo | com CNPJ no CEP, depois sem | 206.623 e 73% |
| 3 | paradoxo | Sudeste | católicos e evangélicos | 56,7% e 3,1 |
| 4 | fiéis | Belo Horizonte | católicos | 792 e 121 |
| 5 | municípios | Nordeste | católicos e evangélicos | 4.881 e 3.760 |
| 6 | Rocinha | zoom 14,4 | tudo, com anel | 134, 69, 12 (haversine na página) |
| 7 | terreiros | Salvador | umbanda e candomblé | 41 e 208 |
| 8 | isolado | Amajari | tudo, com anel | 129 km |
| 9 | fecho | Brasil | tudo | 104 m |

## Cuidados com as frases
- Cenas 3 a 5: razões entre templos **identificados** (26% do mapa não tem classe). Na 5, mesmo contando todo não classificado como católico, seriam 1.952 municípios.
- Cena 6: o superlativo vale para círculos de 500 m centrados em templo, em todo o mapa (que não inclui o DF).
- Cena 7: depende de como cada estado nomeia a casa no CNEFE; a frase diz "identificado".
- Cena 8: o ponto está na base "só pelo nome"; coordenada nível 1.

## Som
Dó maior pentatônico, 76 bpm. Católica: sino. Evangélica: órgão e palma no 2 e no 4. Umbanda e candomblé: atabaque (3-3-4-2-4) e tambor grave. Espírita: corda suave. Outras: nota aguda curta. Não classificado: sopro. O peso vem da mistura das classes à vista; o zoom abre ritmo, baixo e melodia.

## Conferido
Tempo real na GPU em 100 s, 8 ms por quadro (mediana), sem erro no console; pico do som por cena entre 0,12 e 0,31. **De ouvido ninguém conferiu.**
