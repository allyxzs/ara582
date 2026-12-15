import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";
import { operacaoDemo } from "../src/demo.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  base = `http://127.0.0.1:${endereco.port}`;
});
after(() => servidor.close());

test("health e demo", async () => {
  const health = await (await fetch(`${base}/api/health`)).json();
  assert.deepEqual(health, { ok: true, agente: "ara582", porta: 5820 });
  const demo = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(demo.resumo.horasSemanais, 93);
  assert.equal(demo.escalaHoje.turnos.length, 5);
});

test("página é o carrinho com checklist plastificado", async () => {
  const html = await (await fetch(`${base}/`)).text();
  assert.ok(html.includes("carrinho") && html.includes("Checklist do turno") && html.includes("PISO MOLHADO"));
});

test("POST /api/analisar e /api/escala", async () => {
  const r = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(operacaoDemo()),
  });
  assert.equal((await r.json()).qualidadeMedia, 8.17);
  const e = await fetch(`${base}/api/escala`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ turnos: operacaoDemo().turnos, inicio: "2026-12-15", dias: 2 }),
  });
  const escala = await e.json();
  assert.equal(escala.length, 2);
  assert.equal(escala[0].totalHoras, 16);
  const nf = await fetch(`${base}/api/nada`);
  assert.equal(nf.status, 404);
});
