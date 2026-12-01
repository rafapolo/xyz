/* Gabarito de teste. No projeto: TOUR_URL aponta para o site servido localmente e a página expõe
   window.tour, window.som, window.__estado() (tudo o que o tour mexe) e window.__roteiro.
   Só o chromium do Playwright: nunca channel:"chrome". */
import { afterAll, beforeAll, expect, test } from "bun:test";
import { chromium, type Browser, type Page } from "playwright";
import { join } from "node:path";

let nav: Browser, servidor: ReturnType<typeof Bun.serve> | null = null, base = process.env.TOUR_URL ?? "";
beforeAll(async () => {
  if (!base) {
    servidor = Bun.serve({ port: 0, fetch: async (r) => {
      const f = Bun.file(join(import.meta.dir, new URL(r.url).pathname));
      return (await f.exists()) ? new Response(f) : new Response("", { status: 404 });
    } });
    base = `http://localhost:${servidor.port}/demo.html`;
  }
  nav = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });   // WebGL por software
});
afterAll(async () => { try { await nav?.close(); } finally { servidor?.stop(true); } });

async function com(query: string, f: (pg: Page, erros: string[]) => Promise<void>, ctx: object = {}) {
  const c = await nav.newContext({ viewport: { width: 1280, height: 800 }, ...ctx });
  try {
    const pg = await c.newPage(), erros: string[] = [];
    pg.on("pageerror", (e) => erros.push(e.message));
    pg.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
    await pg.addInitScript(`window.__audios = 0; { const A = AudioContext; window.AudioContext = class extends A { constructor(...a) { super(...a); window.__audios++; } }; }`);
    await pg.goto(base + query);
    await pg.waitForFunction("window.tour && !document.getElementById('loading')", undefined, { timeout: 30000 });
    await f(pg, erros);
    expect(erros).toEqual([]);
  } finally { await c.close(); }
}
const roda = <T>(pg: Page, s: string) => pg.evaluate(s) as Promise<T>;
const estado = (pg: Page) => roda<string>(pg, "window.__estado()");
const estadoSemCamera = async (pg: Page) => { const e = JSON.parse(await estado(pg)); delete e.cam; return e; };

test("convite: nenhum áudio antes do clique, o parâmetro sai do endereço, no máximo 120 s", () => com("?tour=1", async (pg) => {
  expect(await pg.locator("#tour-convite").isVisible()).toBe(true);
  expect(await roda<number>(pg, "window.__audios")).toBe(0);
  expect(pg.url()).not.toContain("tour=1");
  expect(await roda<number>(pg, "window.tour.total()")).toBeLessThanOrEqual(120000);
  await pg.click("#tour-comeca");
  expect(await roda<number>(pg, "window.__audios")).toBe(1);
  expect(await roda<boolean>(pg, "window.tour.ativo()")).toBe(true);
}), 150000);

for (const l of ["pt", "en"]) test(`visto até o fim em ${l}: todas as cenas e legendas passam e a interface volta`, () => com(`?tour=${l}&rapido=4`   /* 10 pula quadros no WebGL por software: o teste veria menos cenas do que o motor passou */, async (pg) => {
  const antes = await estadoSemCamera(pg);
  await roda(pg, `window.__v = { cenas: new Set(), frases: new Set(), fatos: new Set() };
    (function ve() { if (tour.ativo()) { __v.cenas.add(tour.cena()); const f = document.getElementById('tour-frase').textContent; if (f) __v.frases.add(f); __v.fatos.add(som.ultimoFato()); } requestAnimationFrame(ve); })()`);
  await pg.click("#tour-comeca");
  await pg.waitForFunction("!window.tour.ativo()", undefined, { timeout: 300000 });
  const v = await roda<any>(pg, "({ cenas: [...__v.cenas].filter(i => i >= 0), frases: [...__v.frases], fatos: [...__v.fatos], total: tour.cenas() })");
  expect(v.cenas.length).toBe(v.total);
  expect(v.frases.length).toBeGreaterThanOrEqual(v.total);
  expect(v.frases.join(" ")).not.toMatch(/[{}]|NaN|undefined/);
  const comFato = await roda<number>(pg, "__roteiro.filter(c => c.som?.fato).length");
  if (comFato) expect(v.fatos.filter((x: any) => x !== null).length).toBeGreaterThan(0);
  expect(await estadoSemCamera(pg)).toEqual(antes);
}), 400000);

test("canto: ▶ Tour · Sobre · ♪ · PT|EN, nessa ordem e na mesma linha; some durante o filme", () => com("", async (pg) => {
  if (!(await roda<boolean>(pg, "!!document.querySelector('#canto')"))) return;   // site sem o canto da platonizar
  const canto = await roda<{ id: string; x: number; y: number }[]>(pg, `[...document.querySelectorAll('#canto > *')].filter((e) => e.getBoundingClientRect().width)
    .map((e) => { const r = e.getBoundingClientRect(); return { id: e.id, x: r.left, y: Math.round(r.top + r.height / 2) }; })`);
  const ordem = ["btTour", "btNotas", "btSom", "linguas"], vistos = canto.map((c) => c.id).filter((id) => ordem.includes(id));
  expect(vistos[0]).toBe("btTour");   // o ▶ Tour sempre primeiro, à esquerda do Sobre
  expect(vistos).toEqual(ordem.filter((id) => vistos.includes(id)));
  expect(canto.map((c) => c.x)).toEqual([...canto.map((c) => c.x)].sort((a, b) => a - b));
  expect(Math.max(...canto.map((c) => c.y)) - Math.min(...canto.map((c) => c.y))).toBeLessThanOrEqual(1);
  await roda(pg, "window.tour.iniciar()");
  await pg.waitForTimeout(300);
  expect(await roda<boolean>(pg, "getComputedStyle(document.querySelector('#canto')).display === 'none'")).toBe(true);
}), 150000);

test("trava: clique, arrasto, rolagem e seta não mexem em nada; Esc devolve tudo", () => com("", async (pg) => {
  const antes = await estado(pg);
  await roda(pg, "window.__cliques = 0; document.addEventListener('click', e => { if (!e.target.closest('#tour-botoes')) window.__cliques++; })");
  await roda(pg, "tour.iniciar()");
  await pg.waitForFunction("tour.cena() >= 0");
  await pg.waitForTimeout(400);
  await pg.keyboard.press("Space");                         // pausado, a câmera tem de ficar imóvel
  await pg.waitForTimeout(100);
  const parado = await estado(pg);
  await pg.mouse.click(640, 400); await pg.mouse.dblclick(600, 300);
  await pg.mouse.move(500, 400); await pg.mouse.down(); await pg.mouse.move(800, 420, { steps: 8 }); await pg.mouse.up();
  await pg.mouse.wheel(0, -600);
  await pg.keyboard.press("ArrowRight");
  await pg.waitForTimeout(300);
  expect(await estado(pg)).toBe(parado);
  expect(await roda<number>(pg, "window.__cliques")).toBe(0);
  expect(await roda<boolean>(pg, "tour.pausado()")).toBe(true);
  await pg.click("#tour-pausa");
  expect(await roda<boolean>(pg, "tour.pausado()")).toBe(false);
  await pg.waitForTimeout(500);
  expect(await estado(pg)).not.toBe(parado);                // solto, o filme anda
  await pg.keyboard.press("Escape");
  await pg.waitForFunction("!tour.ativo()");
  expect(await estado(pg)).toBe(antes);
  await pg.waitForTimeout(1000);
  expect(await pg.locator("#tour").isVisible()).toBe(false);
  await pg.mouse.click(640, 400);
  expect(await roda<number>(pg, "window.__cliques"), "depois do tour o site volta a receber clique").toBe(1);
}), 150000);

test("som: soa sem estourar, pausa suspende, ♪ silencia e lembra", () => com("?tour=1", async (pg) => {
  await pg.click("#tour-comeca");
  let max = 0;
  for (let i = 0; i < 20; i++) { await pg.waitForTimeout(150); max = Math.max(max, await roda<number>(pg, "som.pico()")); }
  expect(max).toBeGreaterThan(0.005); expect(max).toBeLessThan(1);
  await pg.keyboard.press("Space"); await pg.waitForFunction("som.estado() === 'suspended'");
  await pg.keyboard.press("Space"); await pg.waitForFunction("som.estado() === 'running'");
  await pg.click("#tour-som"); await pg.waitForTimeout(700);
  expect(await roda<number>(pg, "som.pico()")).toBeLessThan(0.001);
  await pg.click("#tour-som"); await pg.waitForTimeout(1500);
  expect(await roda<number>(pg, "som.pico()")).toBeGreaterThan(0.001);
}), 150000);

test("a música sai do que está à vista e o zoom abre as camadas; o mesmo lugar soa igual", () => com("", async (pg) => {
  if (!(await roda<boolean>(pg, "!!window.__camera"))) return;   // gancho do projeto: __camera(cam) põe a câmera
  await roda(pg, "tour.ambiente(true)");
  const em = async (cam: string) => { await roda(pg, `__camera(${cam})`); 
    // WebGL por software: espera a leitura parar de mudar, não um tempo fixo
    let ant = "", igual = 0;
    for (let i = 0; i < 40 && igual < 4; i++) { await pg.waitForTimeout(400); const l = JSON.stringify(await roda<any>(pg, "som.leitura()")); igual = l === ant && i > 3 ? igual + 1 : 0; ant = l; }
    return JSON.parse(ant); };
  const longe = await em("{ centro: [-51.9, -14.2], zoom: 4, pitch: 0, bearing: 0 }"), perto = await em("{ centro: [-43.25, -22.98], zoom: 13, pitch: 0, bearing: 0 }");
  const vazio = await em("{ centro: [-30, -30], zoom: 9, pitch: 0, bearing: 0 }"), volta = await em("{ centro: [-43.25, -22.98], zoom: 13, pitch: 0, bearing: 0 }");
  expect(Object.keys(longe.mix).length).toBeGreaterThan(0);
  expect(perto.m).not.toEqual(longe.m);
  expect(perto.cam01.melodia).toBeGreaterThan(longe.cam01.melodia);
  expect(vazio.densidade).toBe(0); expect(Math.max(...vazio.m)).toBe(0);
  expect(volta).toEqual(perto);
}), 150000);

test("movimento reduzido: corta de plano em plano", () => com("", async (pg) => {
  await roda(pg, "tour.iniciar()");
  await pg.waitForFunction("tour.cena() >= 0"); await pg.waitForTimeout(150);
  const a = await estado(pg); await pg.waitForTimeout(600);
  expect(await estado(pg)).toBe(a);
}, { reducedMotion: "reduce" }), 150000);

test("celular: legenda e botões cabem na tela", () => com("", async (pg) => {
  await roda(pg, "tour.mostra(tour.cenas() - 1)"); await pg.waitForTimeout(1200);
  for (const id of ["tour-frase", "tour-sair", "tour-pausa", "tour-som"]) {
    const b = (await pg.locator("#" + id).boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.width).toBeLessThanOrEqual(390);
    expect(b.y).toBeGreaterThanOrEqual(0); expect(b.y + b.height).toBeLessThanOrEqual(844);
  }
}, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), 150000);

test("roteiro inválido tira só o tour do ar, não o site", () => com("", async (pg, erros) => {
  const r = await roda<any>(pg, "(() => { const t = criaTour({ roteiro: [{ id: 'x', kicker: { pt: 'k' }, frase: { pt: '42' } }], adaptador: {} }); return { i: t.invalido, a: t.ativo() }; })()");
  expect(r).toEqual({ i: true, a: false });
  expect(erros.splice(0).join()).toContain("roteiro do tour");
}), 150000);

test("o conferidor recusa roteiro longo, sem inglês, com número digitado ou sem dado", () => com("", async (pg) => {
  const erros = (s: string) => roda<string[]>(pg, `tourConfere(${s}, ['pt', 'en'], { a: 1 }).erros`);
  const c = (frase: string, mais = "") => `{ id: 'x', kicker: { pt: 'k', en: 'k' }, frase: ${frase} ${mais} }`;
  expect(await erros(`[${c("{ pt: 'Vale {a} desde 1998.', en: 'Worth {a} since 1998.' }")}]`)).toEqual([]);
  expect((await erros(`[${c("{ pt: 'São 42 casos.', en: 'So {a}.' }")}]`)).join()).toContain("digitado à mão");
  expect((await erros(`[${c("{ pt: 'oi' }")}]`)).join()).toContain("falta frase.en");
  expect((await erros(`[${c("{ pt: '{b}', en: '{b}' }")}]`)).join()).toContain("{b}");
  expect((await erros(`Array.from({ length: 9 }, () => (${c("{ pt: 'oi', en: 'hi' }", ", dur: 14000")}))`)).join()).toContain("teto");
}), 150000);

test("cenas de tempo: a linha acende no mês da cena e os números saem da linha do tempo", () => com("", async (pg) => {
  const ids = ["cadastro-1990", "onda", "hora", "virada"];
  // frases: a cena parada, com a legenda posta (tour.mostra)
  const frases = await roda<string[]>(pg, `(async () => { const r = []; for (const id of ${JSON.stringify(ids)}) {
    await tour.mostra(__roteiro.findIndex((c) => c.id === id));
    for (let k = 0; k < 60; k++) { const f = document.getElementById('tour-frase').textContent; if (f && !f.includes('…') && f !== r.at(-1)) break; await new Promise((ok) => setTimeout(ok, 200)); }
    r.push(document.getElementById('tour-frase').textContent); } tour.parar(); return r; })()`);
  await pg.waitForFunction("!tour.ativo()");
  // meses: o fim de cada cena de tempo (quadro(1)) põe a linha no mês dela
  const meses = await roda<number[]>(pg, `(async () => { await window.linha.liga(true); const r = [];
    for (const id of ${JSON.stringify(ids)}) { __roteiro.find((c) => c.id === id).quadro(1); r.push(window.linha.estado()); } return r; })()`);
  const cenas = ids.map((id, k) => [id, meses[k], frases[k]]);
  const mes = (a: number) => (a - 1900) * 12 + 11;
  expect(meses).toEqual([mes(1990), mes(2013), mes(2013), mes(2018)]);
  // conferidos por outra via em design/achados.md (parquet da Receita e o binário decodificado em Python)
  expect(cenas[0][2]).toContain("45.353");
  expect(cenas[1][2]).toContain("2013"); expect(cenas[1][2]).toContain("11.867"); expect(cenas[1][2]).toContain("75%");
  expect(cenas[2][2]).toContain("59 minutos");
  expect(cenas[3][2]).toContain("24.458");
  expect(cenas.map((c) => c[2]).join(" ")).not.toMatch(/[{}]|NaN|undefined/);
  // ao menos 1/3 das cenas vem do tempo (regra da skill webdoc)
  expect(await roda<number>(pg, "__roteiro.filter((c) => c.tempo).length / __roteiro.length")).toBeGreaterThanOrEqual(1 / 3);
}), 150000);

test("linha do tempo: abre, anda, conta certo, obedece à legenda, guarda o mês no endereço e fecha", () => com("?mes=2000-06", async (pg) => {
  await pg.waitForFunction("window.linha.estado() !== null", undefined, { timeout: 30000 });
  expect(await roda<string>(pg, "document.getElementById('ln-data').textContent")).toMatch(/2000/);
  const num = (id: string) => roda<number>(pg, `+document.getElementById('${id}').textContent.replace(/\\D/g, '')`);
  expect(await num("ln-ativos")).toBe((await num("ln-abertos")) - (await num("ln-fechados")));
  await roda(pg, "window.linha.liga(true, 1522)");
  expect(await num("ln-abertos")).toBe(319661); expect(await num("ln-ativos")).toBe(210618);
  expect(pg.url()).toContain("mes=2026-11");
  await roda(pg, "document.querySelectorAll('#legend .item')[1].click()"); await pg.waitForTimeout(600);
  const cat = await num("ln-abertos"); expect(cat).toBeGreaterThan(0); expect(cat).toBeLessThan(319661);
  await roda(pg, "document.querySelectorAll('#legend .item')[1].click()");
  await roda(pg, "window.linha.liga(true, 800); window.linha.toca(true)"); await pg.waitForTimeout(3000);
  expect(await roda<number>(pg, "window.linha.estado()")).toBeGreaterThan(800);
  await roda(pg, "document.getElementById('ln-fecha').click()"); await pg.waitForTimeout(300);
  expect(await roda<any>(pg, "window.linha.estado()")).toBe(null);
  expect(pg.url()).not.toContain("mes=");
}), 150000);

test("o tour esconde a linha do tempo e a devolve no mesmo mês", () => com("?mes=2010-01", async (pg) => {
  await pg.waitForFunction("window.linha.estado() !== null", undefined, { timeout: 30000 });
  const antes = await roda<number>(pg, "window.linha.estado()");
  await roda(pg, "tour.iniciar()"); await pg.waitForFunction("tour.cena() >= 0", undefined, { timeout: 30000 });
  expect(await roda<any>(pg, "window.linha.estado()")).toBe(null);
  await pg.keyboard.press("Escape"); await pg.waitForFunction("!tour.ativo()");
  await pg.waitForFunction("window.linha.estado() !== null", undefined, { timeout: 10000 });
  expect(await roda<number>(pg, "window.linha.estado()")).toBe(antes);
}), 150000);
