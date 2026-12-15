import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, diasEntre, duracaoHoras, gerarEscala, minutos } from "../src/limpeza.ts";
import { operacaoDemo } from "../src/demo.ts";

test("horas e duração de turno, inclusive virando a noite", () => {
  assert.equal(minutos("06:30"), 390);
  assert.equal(duracaoHoras({ local: "X", responsavel: "A", inicio: "06:00", fim: "10:00", diasSemana: [1], tarefas: [] }), 4);
  assert.equal(duracaoHoras({ local: "X", responsavel: "A", inicio: "22:00", fim: "02:00", diasSemana: [1], tarefas: [] }), 4);
  assert.throws(() => minutos("25:00"), /fora do relógio/);
  assert.throws(() => minutos("6h"), /inválida/);
});

test("escala da semana da demo: terça tem 5 turnos/16h, domingo nenhum", () => {
  const op = operacaoDemo();
  const semana = gerarEscala(op.turnos, "2026-12-14", 7); // seg 14 ... dom 20
  assert.equal(semana[0].diaSemana, "seg");
  assert.equal(semana[0].turnos.length, 6); // segunda inclui Auditório
  assert.equal(semana[1].data, "2026-12-15");
  assert.equal(semana[1].turnos.length, 5);
  assert.equal(semana[1].totalHoras, 16);
  assert.equal(semana[5].turnos.length, 1); // sábado: só Garagem
  assert.equal(semana[6].turnos.length, 0); // domingo
  assert.throws(() => gerarEscala(op.turnos, "2026-12-15", 0), /entre 1 e 62/);
});

test("resumo da demo: horas, estoque e qualidade", () => {
  const r = analisar(operacaoDemo());
  assert.equal(r.horasSemanais, 93);
  assert.equal(r.locais.length, 5);
  assert.deepEqual(r.horasPorLocal[0], { local: "Recepção", horasSemanais: 35, turnos: 2 });
  assert.equal(r.produtosAbaixoDoMinimo, 2);
  assert.equal(r.menorAutonomiaDias, 9);
  assert.equal(r.qualidadeMedia, 8.17);
  assert.equal(r.locaisAprovados, 2);
  assert.equal(r.pendencias.length, 5);
  const alcool = r.produtos.find((p) => p.nome === "Álcool 70%");
  assert.equal(alcool?.diasParaVencer, 13);
  assert.equal(alcool?.diasDeEstoque, 20);
});

test("validações: nota fora da faixa, estoque negativo, validade vencida vira pendência", () => {
  const op = operacaoDemo();
  op.inspecoes[0].itens[0].nota = 11;
  assert.throws(() => analisar(op), /0\.\.10/);
  const op2 = operacaoDemo();
  op2.produtos[0].estoque = -1;
  assert.throws(() => analisar(op2), /negativos/);
  const op3 = operacaoDemo();
  op3.produtos[0].validade = "2026-12-01";
  assert.ok(analisar(op3).pendencias.some((p) => p.includes("venceu há 14")));
  assert.equal(diasEntre("2026-12-15", "2026-12-28"), 13);
});
