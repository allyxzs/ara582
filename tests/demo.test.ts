import { test } from "node:test";
import assert from "node:assert/strict";
import { rodarDemo } from "../src/demo.ts";
import { graficoSVG } from "../src/grafico.ts";

test("demo é determinística e traz os números conferidos", () => {
  assert.equal(rodarDemo(), rodarDemo());
  const d = rodarDemo();
  assert.ok(d.includes("93 h/semana"));
  assert.ok(d.includes("qualidade") || d.includes("Qualidade: média 8,17/10"));
  assert.ok(d.includes("2 abaixo do mínimo"));
  assert.ok(d.includes("2026-12-15 (ter)"));
});

test("grafico é determinístico e nomeia locais e produtos", () => {
  assert.equal(graficoSVG(), graficoSVG());
  const g = graficoSVG();
  assert.ok(g.startsWith("<svg"));
  assert.ok(g.includes("Copa") && g.includes("Desinfetante") && g.includes("repor"));
});
