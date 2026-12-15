import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const bin = new URL("../bin/ara582", import.meta.url).pathname;
const rodar = (...args: string[]) => execFileSync(bin, args, { encoding: "utf-8" });

test("CLI: --version, demo e analisar no exemplo", () => {
  assert.equal(rodar("--version").trim(), "ara582 1.0.0");
  assert.ok(rodar("demo").includes("ARA 582"));
  const exemplo = new URL("../exemplo/limpeza.json", import.meta.url).pathname;
  const resumo = JSON.parse(rodar("analisar", exemplo));
  assert.equal(resumo.horasSemanais, 93);
  assert.ok(rodar("escala", exemplo, "2026-12-15", "1").includes("16 h"));
  assert.ok(rodar("grafico").startsWith("<svg"));
});
