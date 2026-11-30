/* Gabarito da suíte da plataforma (molde: tocador/atlas, rios-do-brasil, electra). Copiar para tests/ do projeto.
     SITE_URL=http://localhost:PORTA/ bun test tests/plataforma.test.ts
   Sem SITE_URL, testa a demo da skill. PRONTO: expressão JS que fica verdadeira quando o site terminou de abrir
   (ex.: "window.__estado"). ESTADOS: JSON { nome: código JS } dos estados em que o axe também passa, além do
   "Sobre aberto", que todo site tem (ex.: '{"gaveta aberta":"document.querySelector(\".puxador\").click()"}'). Roda em chromium E webkit (Safari é onde o celular quebra primeiro), desktop e celular.
   Só os navegadores do Playwright: nunca channel:"chrome". Preparar: bunx playwright install chromium webkit */
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { chromium, webkit, type Browser, type BrowserContext, type BrowserContextOptions, type Page } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { join } from "node:path";

const PRONTO = process.env.PRONTO ?? "document.readyState === 'complete'";
const TELAS: Record<string, BrowserContextOptions> = {
  desktop: { viewport: { width: 1280, height: 800 } },
  celular: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};
// WebGL por software no chromium sem tela (MapLibre e three.js não abrem sem ele)
const MOTORES = { chromium: () => chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), webkit: () => webkit.launch() };

let base = process.env.SITE_URL ?? "", servidor: ReturnType<typeof Bun.serve> | null = null;
const navs: Record<string, Browser> = {};
beforeAll(async () => {
  if (!base) {
    servidor = Bun.serve({ port: 0, fetch: async (r) => {
      const f = Bun.file(join(import.meta.dir, new URL(r.url).pathname));
      return (await f.exists()) ? new Response(f) : new Response("", { status: 404 });
    } });
    base = `http://localhost:${servidor.port}/demo.html`;
  }
  for (const [n, abre] of Object.entries(MOTORES)) navs[n] = await abre();
});
afterAll(async () => { try { await Promise.all(Object.values(navs).map((b) => b.close())); } finally { servidor?.stop(true); } });

type Abertura = { erros: string[]; falhas: string[]; contexto: BrowserContext };
type Opcoes = { sw?: boolean; init?: string; pronto?: boolean };
async function abre(motor: string, tela: string, f: (pg: Page, a: Abertura) => Promise<void>, o: Opcoes = {}) {
  const contexto = await navs[motor].newContext({ ...TELAS[tela], serviceWorkers: o.sw ? "allow" : "block" });
  try {
    if (o.init) await contexto.addInitScript(o.init);
    const pg = await contexto.newPage(), erros: string[] = [], falhas: string[] = [];
    pg.on("pageerror", (e) => { erros.push(e.message); falhas.push(e.message); });
    pg.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
    await pg.goto(base, { waitUntil: "domcontentloaded" });
    if (o.pronto === false) await pg.waitForLoadState("load"); else await pg.waitForFunction(PRONTO, null, { timeout: 30000 });
    await pg.waitForTimeout(800);
    await f(pg, { erros, falhas, contexto });
  } finally { await contexto.close(); }
}

// estados em que o axe passa de novo (molde: tocador/tests/a11y.spec.js, um teste por estado, inclusive o celular)
const ESTADOS: Record<string, string> = { "Sobre aberto": "document.querySelector('#btNotas')?.click()", ...JSON.parse(process.env.ESTADOS ?? "{}") };
const axe = async (pg: Page) => (await new AxeBuilder({ page: pg }).withTags(["wcag2a", "wcag2aa"]).analyze())
  .violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(", ")}`);

// navegador sem DecompressionStream (iOS < 16.4, Firefox < 113): o gzip tem de cair no fflate (molde: tocador/tests/compat.spec.js)
const SEM_DECOMPRESSION = "delete window.DecompressionStream; delete window.CompressionStream;";
// navegador ou aparelho sem WebGL: conta os pedidos e devolve null (molde: tocador/tests/3d.spec.js)
const SEM_WEBGL = `(() => { const o = HTMLCanvasElement.prototype.getContext; window.__pediuGL = 0;
  HTMLCanvasElement.prototype.getContext = function (t, ...r) { if (/webgl/.test(t)) { window.__pediuGL++; return null; } return o.call(this, t, ...r); }; })()`;
// guarda os contextos WebGL da página para o teste poder perdê-los
const GUARDA_GL = `(() => { const o = HTMLCanvasElement.prototype.getContext; window.__gl = [];
  HTMLCanvasElement.prototype.getContext = function (t, ...r) { const c = o.call(this, t, ...r);
    if (c && /webgl/.test(t) && !window.__gl.includes(c)) window.__gl.push(c); return c; }; })()`;
const RECARREGAR = /recarreg|reload|tentar de novo|try again/i;

// o que o dedo ou o ponteiro alcança: visível, dentro da tela e não coberto por outra coisa no centro
const ALVOS = `(() => [...document.querySelectorAll('button, [role=button], summary, select, input:not([type=hidden]):not([type=range]), [role=tab]')]
  .filter((e) => !e.closest('[data-alvo-livre]'))
  .map((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (!r.width || !r.height || s.visibility === 'hidden' || +s.opacity === 0 || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return null;
    const cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
    const topo = document.elementFromPoint(cx, cy);
    if (!topo || !(e === topo || e.contains(topo) || topo.contains(e))) return null;
    return { nome: (e.id ? '#' + e.id : e.tagName.toLowerCase()) + ' ' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top) };
  }).filter(Boolean))()`;

for (const motor of Object.keys(MOTORES)) for (const tela of Object.keys(TELAS)) describe(`${motor} · ${tela}`, () => {
  test("abre sem erro no console e sem rolagem de lado", () => abre(motor, tela, async (pg, { erros }) => {
    const lado = await pg.evaluate("document.documentElement.scrollWidth - innerWidth");
    expect(lado).toBeLessThanOrEqual(0);
    expect(erros).toEqual([]);
  }), 60000);

  test("o canto: Sobre · PT|EN em cima à direita, na mesma linha", () => abre(motor, tela, async (pg) => {
    // o ▶ Tour e o ♪, quando há tour, entram pela webdoc, e a ordem completa é conferida na suíte dela
    const canto = await pg.evaluate(`[...document.querySelectorAll('#canto > *')].filter((e) => e.getBoundingClientRect().width)
      .map((e) => { const r = e.getBoundingClientRect(); return { id: e.id, x: r.left, dir: innerWidth - r.right, topo: r.top, y: Math.round(r.top + r.height / 2) }; })`) as { id: string; x: number; dir: number; topo: number; y: number }[];
    const ids = canto.map((c) => c.id);
    expect(ids).toContain("btNotas");
    if (ids.includes("linguas")) expect(ids.indexOf("btNotas")).toBeLessThan(ids.indexOf("linguas"));
    expect(Math.min(...canto.map((c) => c.dir))).toBeLessThanOrEqual(24);    // encostado à direita
    expect(Math.max(...canto.map((c) => c.topo))).toBeLessThanOrEqual(80);   // em cima
    expect(canto.map((c) => c.x)).toEqual([...canto.map((c) => c.x)].sort((a, b) => a - b));
    expect(Math.max(...canto.map((c) => c.y)) - Math.min(...canto.map((c) => c.y))).toBeLessThanOrEqual(1);   // mesmo eixo
  }), 60000);

  if (tela === "celular") test("alvos de toque com pelo menos 44 × 44 px", () => abre(motor, tela, async (pg) => {
    const pequenos = (await pg.evaluate(ALVOS) as { nome: string; w: number; h: number }[]).filter((a) => a.w < 44 || a.h < 44);
    expect(pequenos.map((a) => `${a.nome} ${a.w}×${a.h}`)).toEqual([]);
  }), 60000);

  if (tela === "desktop") {
    test("abre sem DecompressionStream e sem erro (o gzip cai no fflate)", () => abre(motor, tela, async (pg, { erros }) => {
      expect(await pg.evaluate("typeof DecompressionStream")).toBe("undefined");
      expect(erros).toEqual([]);
    }, { init: SEM_DECOMPRESSION }), 60000);

    test("sem WebGL, avisa na tela em vez de quebrar", () => abre(motor, tela, async (pg, { falhas }) => {
      await pg.waitForTimeout(1500);
      expect(falhas).toEqual([]);
      if (await pg.evaluate("window.__pediuGL")) expect(await pg.evaluate("document.body.innerText")).toMatch(/WebGL/);
    }, { init: SEM_WEBGL, pronto: false }), 60000);

    test("WebGL perdido (memória do aparelho): aviso e botão de recarregar", () => abre(motor, tela, async (pg, { falhas }) => {
      const perdidos = await pg.evaluate(`window.__gl.map((g) => g.getExtension('WEBGL_lose_context')).filter(Boolean).map((x) => x.loseContext()).length`);
      if (!perdidos) return;   // o site não usa WebGL
      await pg.waitForTimeout(800);
      expect(falhas).toEqual([]);
      expect(await pg.evaluate("document.body.innerText")).toMatch(/WebGL/);
      expect(await pg.getByRole("button", { name: RECARREGAR }).or(pg.getByRole("link", { name: RECARREGAR })).first().isVisible()).toBe(true);
    }, { init: GUARDA_GL }), 60000);
  }

  if (motor === "chromium") {
    test("barras de rolagem pelo ::-webkit-scrollbar (scrollbar-color/width só no Firefox)", () => abre(motor, tela, async (pg) => {
      // o Chrome ignora o pseudo-elemento quando scrollbar-color ou scrollbar-width estão no elemento
      // scrollbar-color é herdada: acusa só onde é declarada (difere da do pai)
      const ruins = await pg.evaluate(`[...document.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e);
        const pai = e.parentElement ? getComputedStyle(e.parentElement).scrollbarColor : 'auto';
        return (s.scrollbarColor && s.scrollbarColor !== 'auto' && s.scrollbarColor !== pai) || s.scrollbarWidth === 'thin'; })
        .map((e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + [...e.classList].join('.')))`);
      expect(ruins).toEqual([]);
    }), 60000);

    test("acessibilidade: nada do WCAG 2 A e AA no axe", () => abre(motor, tela, async (pg) => {
      expect(await axe(pg)).toEqual([]);
    }), 60000);

    for (const [nome, js] of Object.entries(ESTADOS)) test(`acessibilidade com ${nome}`, () => abre(motor, tela, async (pg, { falhas }) => {
      await pg.evaluate(js);
      await pg.waitForTimeout(500);
      expect(falhas).toEqual([]);
      expect(await axe(pg)).toEqual([]);
    }), 60000);
  }
});

// service worker ligado de verdade: o resto da suíte o bloqueia (molde: tocador/tests/sw.spec.js)
const COM_WORKER = `(async () => { if (!('serviceWorker' in navigator)) return false;
  const espera = (p) => Promise.race([p, new Promise((ok) => setTimeout(() => ok(null), 8000))]);
  if (!(await espera(navigator.serviceWorker.ready))) return false;
  if (!navigator.serviceWorker.controller) await espera(new Promise((ok) => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true })));
  return !!navigator.serviceWorker.controller; })()`;
const ABRE_SW = { sw: true };

describe("service worker", () => {
  test("registra um worker que assume a página", () => abre("chromium", "desktop", async (pg) => {
    expect(await pg.evaluate(COM_WORKER)).toBe(true);
  }, ABRE_SW), 60000);

  test("uma página guardada no cache não vence a da rede (o deploy aparece na hora)", () => abre("chromium", "desktop", async (pg) => {
    expect(await pg.evaluate(COM_WORKER)).toBe(true);
    const titulo = await pg.title();
    await pg.evaluate(`(async () => { const ns = await caches.keys();
      for (const n of ns.length ? ns : ['velho']) await (await caches.open(n)).put(location.href, new Response('<title>pagina velha</title>', { headers: { 'Content-Type': 'text/html' } })); })()`);
    await pg.reload({ waitUntil: "domcontentloaded" });
    expect(await pg.title()).toBe(titulo);
  }, ABRE_SW), 60000);

  test("sem rede, a página volta do cache", () => abre("chromium", "desktop", async (pg, { contexto }) => {
    expect(await pg.evaluate(COM_WORKER)).toBe(true);
    const titulo = await pg.title();
    await pg.reload({ waitUntil: "load" });            // agora pelo worker, que guarda a página e o que ela pede
    await pg.waitForFunction(PRONTO, null, { timeout: 30000 });
    await contexto.setOffline(true);
    // só a casca: mapa base e ladrilhos de outra origem passam direto pelo worker e, sem rede, não chegam
    await pg.reload({ waitUntil: "domcontentloaded" });
    expect(await pg.title()).toBe(titulo);
    expect(await pg.locator("#canto").count()).toBe(1);
  }, ABRE_SW), 60000);
});

describe("cabeça da página", () => {
  test("viewport do aparelho, sem travar o zoom de pinça, e cartão de compartilhar", () => abre("chromium", "desktop", async (pg) => {
    const h = await pg.evaluate(`({
      vp: document.querySelector('meta[name=viewport]')?.content || '',
      lang: document.documentElement.lang,
      tema: document.querySelectorAll('meta[name=theme-color]').length,
      og: !!document.querySelector('meta[property="og:image"]') && !!document.querySelector('meta[property="og:title"]'),
      tw: document.querySelector('meta[name="twitter:card"]')?.content,
      icone: !!document.querySelector('link[rel=icon]') && !!document.querySelector('link[rel=apple-touch-icon]'),
    })`) as Record<string, any>;
    expect(h.vp).toContain("width=device-width");
    expect(h.vp).toContain("viewport-fit=cover");
    expect(h.vp).not.toMatch(/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*[0-4](\.|,|$)/);   // WCAG 1.4.4
    expect(h.lang).toBeTruthy();
    expect(h.tema).toBeGreaterThanOrEqual(1);
    expect(h.og).toBe(true);
    expect(h.tw).toBe("summary_large_image");
    expect(h.icone).toBe(true);
  }), 60000);
});
