// Camadas de luz (molde: cantography). Cintila: cada célula de ~2 px do chão pulsa na própria fase e passo, como
// cidade vista de avião, sem trocar a cor da vertente. Tempo: além disso, o ponto acende com clarão e cresce ao abrir,
// brilha vermelho e apaga ao sair; a GPU decide por ponto, e cada quadro só muda um número.
(() => {
  if (!window.deck) return;
  const U = `layout(std140) uniform luzUniforms {\n  float tw;\n  float time;\n  float cell;\n} luz;\n`;
  const luz = {
    name: 'luz', vs: U + `float luz_hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }\n`, fs: U,
    uniformTypes: { tw: 'f32', time: 'f32', cell: 'f32' }, getUniforms: (p) => p,
    inject: { 'vs:DECKGL_FILTER_COLOR': `
  if (luz.tw > 0.0) {
    vec2 c = floor(geometry.worldPosition.xy / luz.cell);
    float h = luz_hash(c), g = luz_hash(c + 71.3), w = 1.6 + 3.4 * g;
    float s = sin(luz.time * w + 6.2832 * h) * (0.7 + 0.3 * sin(luz.time * w * 0.31 + 6.2832 * g));
    color.a *= 1.0 + luz.tw * s;                       // luz que sobe e desce
    color.rgb *= 1.0 + 0.45 * luz.tw * s;              // mesma cor, mais ou menos acesa
  }
` },
  };
  const TU = `layout(std140) uniform tlUniforms {\n  float day;\n  float flash;\n  float fade;\n  float pop;\n  float cat;\n} tl;\n`;
  const tl = {
    name: 'tl', fs: TU, vs: TU + `in float instanceOpen;
in float instanceClose;
in float instanceCat;
vec3 tl_state() {   // x: aparece, y: clarão da abertura 1 → 0, z: brasa da saída 1 → 0
  float ao = tl.day - instanceOpen, ac = tl.day - instanceClose;
  float fo = ao >= 0.0 && ao < tl.flash ? 1.0 - ao / tl.flash : 0.0;
  float fc = ac >= 0.0 && ac < tl.fade ? 1.0 - ac / tl.fade : 0.0;
  float lit = ao >= 0.0 && ac < 0.0 ? 1.0 : 0.0;
  float ok = tl.cat < 0.0 || abs(tl.cat - instanceCat) < 0.5 ? 1.0 : 0.0;
  return vec3(ok * max(lit, step(1e-4, fc)), fo, fc);
}
`,
    uniformTypes: { day: 'f32', flash: 'f32', fade: 'f32', pop: 'f32', cat: 'f32' }, getUniforms: (p) => p,
    inject: {
      'vs:DECKGL_FILTER_SIZE': `
  vec3 tls = tl_state();
  size *= tls.x * (1.0 + mix(0.6, 2.2, tl.pop) * tls.y * tls.y + 0.8 * tls.z);
`,
      'vs:DECKGL_FILTER_COLOR': `
  vec3 tlc = tl_state();
  color.rgb = mix(color.rgb, vec3(1.0), tlc.y);
  if (tlc.z > 0.0) { color.rgb = vec3(1.0, 0.314, 0.157); color.a = tlc.z; }
  else color.a = min(1.0, color.a * (1.0 + tlc.y));
  color.a *= tlc.x;
`,
    },
  };
  class Cintila extends deck.ScatterplotLayer {
    getShaders() { const s = super.getShaders(); return { ...s, modules: [...s.modules, luz] }; }
    draw(o) { const { tw, time, cell } = this.props; this.setShaderModuleProps({ luz: { tw, time, cell } }); super.draw(o); }
  }
  Cintila.layerName = 'Cintila'; Cintila.defaultProps = { tw: 0, time: 0, cell: 1 };
  class Tempo extends Cintila {
    getShaders() { const s = super.getShaders(); return { ...s, modules: [...s.modules, tl] }; }
    initializeState() {
      super.initializeState();
      this.getAttributeManager().addInstanced({ instanceOpen: { size: 1, accessor: 'getOpen' }, instanceClose: { size: 1, accessor: 'getClose' }, instanceCat: { size: 1, accessor: 'getCat' } });
    }
    draw(o) { const { day, flash, fade, pop, cat } = this.props; this.setShaderModuleProps({ tl: { day, flash, fade, pop, cat } }); super.draw(o); }
  }
  Tempo.layerName = 'Tempo'; Tempo.defaultProps = { day: 0, flash: 0, fade: 0, pop: 1, cat: -1 };
  window.Luz = { Cintila, Tempo };
})();
