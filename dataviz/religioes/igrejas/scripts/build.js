#!/usr/bin/env bun
// Build do mapa de templos. Gabarito: skill platonizar (assets/build.js), adaptado ao monorepo xyz:
// o deploy publica a pasta crua, então as fontes ficam em src/ e o resultado (index.html, sw.js, js/) é commitado aqui.
//  - vendor (MapLibre + só as classes do deck.gl que a página usa) e app com o hash do conteúdo no nome;
//  - CSS embutido e minificado; o bloco seo:start…seo:end do scripts/gera_seo.ts fica como está no index.html;
//  - o cache do service worker leva o hash do conteúdo (não o commit, que ainda não existe na hora do build).
import { minify } from "html-minifier-terser";
import { minify as terser } from "terser";
import { transform } from "lightningcss";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import { join } from "path";

const ROOT = new URL("..", import.meta.url).pathname;
const ler = (p) => readFileSync(join(ROOT, p), "utf-8");
const hash = (s) => new Bun.CryptoHasher("sha256").update(s).digest("hex").slice(0, 8);
const TERSER = { compress: { passes: 2 }, mangle: true, format: { comments: false } };

// ── vendor: MapLibre já vem minificado; deck.gl em pacote próprio; fflate à parte, só baixa sem DecompressionStream ──
async function pacote(entrada) {
  const r = await Bun.build({ entrypoints: [join(ROOT, entrada)], target: "browser", format: "iife", minify: true, define: { "process.env.NODE_ENV": '"production"' } });
  if (!r.success) throw new AggregateError(r.logs, `pacote ${entrada} falhou`);
  return (await terser(await r.outputs[0].text(), TERSER)).code;
}
const vendor = ler("node_modules/maplibre-gl/dist/maplibre-gl.js").replace(/\/\/# sourceMappingURL=.*/g, "") + "\n;" + (await pacote("scripts/deck-entry.js"));
const fflate = await pacote("scripts/fflate-entry.js");

const APP = ["i18n.js", "app.js", "tour.js", "som.js", "tour-templos.js"];
const DADOS_V = hash(ler("meta.json") + ler("fatos.json"));
const FFLATE_NOME = `js/fflate.${hash(fflate)}.js`;
let app = "";
for (const f of APP) app += (await terser(ler(`src/${f}`).replaceAll("__DADOS_V__", DADOS_V).replaceAll("__FFLATE__", FFLATE_NOME), TERSER)).code + "\n;";

rmSync(join(ROOT, "js"), { recursive: true, force: true });
mkdirSync(join(ROOT, "js"));
const vendorNome = `js/vendor.${hash(vendor)}.js`, appNome = `js/app.${hash(app)}.js`;
writeFileSync(join(ROOT, vendorNome), vendor);
writeFileSync(join(ROOT, appNome), app);
writeFileSync(join(ROOT, FFLATE_NOME), fflate);

// ── CSS ──
const CSS = ["node_modules/maplibre-gl/dist/maplibre-gl.css", "src/app.css", "src/plataforma.css", "src/canto.css", "src/tour.css", "src/ajustes.css"];
const { code: css } = transform({ filename: "x.css", code: Buffer.from(CSS.map(ler).join("\n")), minify: true });

// ── HTML ──
let html = ler("src/index.html");
// painel já escrito no HTML (em pt): o texto pinta sem esperar o vendor, o app e o meta.json; o app refaz depois
const M = JSON.parse(ler("meta.json")), F = JSON.parse(ler("fatos.json")), nf = new Intl.NumberFormat("pt-BR");
const abrev = (n) => (n >= 1000 ? (n / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " mil" : nf.format(n));
const pct = (n) => Math.round((n / M.n) * 100);
const itens = M.legend.map((l) => `<button type="button" class="item" data-idx="${l.idx}" aria-pressed="false"><span class="swatch" style="background:${l.cor}"></span><span class="label">${l.nome}</span><span class="count" title="${nf.format(l.n)} pontos exatos">${abrev(l.n)} <span class="pct">· ${pct(l.n)}%</span></span></button>`).join("");
const lin = (n) => `<span>${nf.format(n)} · ${pct(n)}%</span>`;
const poe = (id, dentro) => { const alvo = `id="${id}"></div>`; if (!html.includes(alvo)) throw new Error("src/index.html: sem " + id); html = html.replace(alvo, () => `id="${id}">${dentro}</div>`); };
poe("context-line", `<strong>${nf.format(M.n)}</strong> pontos religiosos · <strong>${M.legend.length}</strong> categorias · <strong>${nf.format(F.municipios)}</strong> municípios, sem o DF (IBGE)`);
poe("legend-items", itens);
poe("cnpj-counts", lin(M.comCnaeTotal) + lin(M.n - M.comCnaeTotal));
html = html.replace("</head>", `<link rel="preload" href="meta.json?v=${DADOS_V}" as="fetch" crossorigin><link rel="preload" href="fatos.json?v=${DADOS_V}" as="fetch" crossorigin><style>${css}</style></head>`);
html = html.replace("</body>", `<script defer src="${vendorNome}"></script><script defer src="${appNome}"></script>
<script>if(location.protocol!=='file:'&&'serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js'))</script></body>`);
html = await minify(html, { collapseWhitespace: true, removeComments: true, removeRedundantAttributes: true, useShortDoctype: true, minifyJS: true, sortAttributes: true });
const antes = existsSync(join(ROOT, "index.html")) ? ler("index.html") : "";
const seo = antes.match(/<!-- seo:start[\s\S]*?<!-- seo:end -->\n/);
if (!seo) throw new Error("index.html sem o bloco seo:start…seo:end: rode scripts/gera_seo.ts na raiz");
html = html.replace("</head>", () => `${seo[0]}</head>`);
writeFileSync(join(ROOT, "index.html"), html);

// ── service worker ──
const V = `templos-${hash(html + vendorNome + appNome + DADOS_V)}`;
const sw = ler("src/sw.js").replace(/^const V = '[^']*';/m, `const V = '${V}';`);
if (!sw.includes(V)) throw new Error("sw.js: não achei a linha const V = '…';");
writeFileSync(join(ROOT, "sw.js"), (await terser(sw, { ...TERSER, toplevel: true })).code);

const kb = (n) => (n / 1024).toFixed(1) + " KB";
for (const f of ["index.html", vendorNome, appNome, FFLATE_NOME]) { const b = readFileSync(join(ROOT, f)); console.log(`${f.padEnd(24)} ${kb(b.length)} (${kb(Bun.gzipSync(b).length)} gzip)`); }
console.log(`sw ${V}`);
