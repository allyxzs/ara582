import { analisar, gerarEscala, type Operacao } from "./limpeza.ts";

// Dados fictícios e fixos da demo (offline, determinística).
// Data de referência fixa: terça-feira, 2026-12-15.
export function operacaoDemo(): Operacao {
  return {
    dataReferencia: "2026-12-15",
    turnos: [
      { local: "Recepção", responsavel: "Ana", inicio: "06:00", fim: "10:00", diasSemana: [1, 2, 3, 4, 5], tarefas: ["piso", "vidros", "lixeiras"] },
      { local: "Banheiros 2º andar", responsavel: "Bruno", inicio: "06:00", fim: "09:00", diasSemana: [1, 2, 3, 4, 5], tarefas: ["sanitários", "espelhos", "reposição"] },
      { local: "Copa", responsavel: "Carla", inicio: "11:00", fim: "13:00", diasSemana: [1, 2, 3, 4, 5], tarefas: ["bancadas", "geladeira", "piso"] },
      { local: "Auditório", responsavel: "Diego", inicio: "14:00", fim: "17:00", diasSemana: [1, 3, 5], tarefas: ["cadeiras", "palco", "carpete"] },
      { local: "Garagem", responsavel: "Elisa", inicio: "07:00", fim: "11:00", diasSemana: [1, 2, 3, 4, 5, 6], tarefas: ["varrição", "ralos", "lixeiras"] },
      { local: "Recepção", responsavel: "Fábio", inicio: "17:00", fim: "20:00", diasSemana: [1, 2, 3, 4, 5], tarefas: ["piso", "catracas", "vidros"] },
    ],
    produtos: [
      { nome: "Detergente neutro", categoria: "químico", estoque: 18, minimo: 12, unidade: "L", consumoMensal: 30, validade: "2027-06-30" },
      { nome: "Desinfetante", categoria: "químico", estoque: 6, minimo: 10, unidade: "L", consumoMensal: 20, validade: "2027-03-31" },
      { nome: "Papel higiênico", categoria: "descartável", estoque: 240, minimo: 200, unidade: "rolos", consumoMensal: 600 },
      { nome: "Saco de lixo 100L", categoria: "descartável", estoque: 90, minimo: 100, unidade: "un", consumoMensal: 300 },
      { nome: "Álcool 70%", categoria: "químico", estoque: 14, minimo: 8, unidade: "L", consumoMensal: 21, validade: "2026-12-28" },
      { nome: "Luvas de látex", categoria: "EPI", estoque: 350, minimo: 300, unidade: "pares", consumoMensal: 700 },
    ],
    inspecoes: [
      { local: "Recepção", data: "2026-12-14", inspetor: "Marina", itens: [{ item: "piso", nota: 9 }, { item: "vidros", nota: 8 }, { item: "lixeiras", nota: 9 }] },
      { local: "Banheiros 2º andar", data: "2026-12-14", inspetor: "Marina", itens: [{ item: "sanitários", nota: 7 }, { item: "espelhos", nota: 6 }, { item: "reposição", nota: 8 }] },
      { local: "Copa", data: "2026-12-14", inspetor: "Roberto", itens: [{ item: "bancadas", nota: 9 }, { item: "geladeira", nota: 9 }, { item: "piso", nota: 10 }] },
      { local: "Auditório", data: "2026-12-12", inspetor: "Roberto", itens: [{ item: "cadeiras", nota: 8 }, { item: "palco", nota: 8 }, { item: "carpete", nota: 7 }] },
    ],
  };
}

const num = (n: number) => n.toFixed(2).replace(".", ",").replace(/,00$/, "");

export function rodarDemo(): string {
  const op = operacaoDemo();
  const r = analisar(op);
  const hoje = gerarEscala(op.turnos, op.dataReferencia, 1)[0];
  const linhas: string[] = [
    "ARA 582 — Limpeza & Conservação (demo local, dados fictícios)",
    `Data de referência: ${r.dataReferencia} (${hoje.diaSemana}) · ${r.locais.length} locais · ${r.totalTurnos} turnos · ${num(r.horasSemanais)} h/semana`,
    `Escala de hoje (${hoje.data}): ${hoje.turnos.length} turnos, ${num(hoje.totalHoras)} h`,
    ...hoje.turnos.map((t) => `  ${t.inicio}–${t.fim}  ${t.local.padEnd(20)} ${t.responsavel}`),
    "Horas semanais por local:",
    ...r.horasPorLocal.map((l) => `  ${l.local.padEnd(20)} ${num(l.horasSemanais).padStart(5)} h/semana · ${l.turnos} turno(s)`),
    `Estoque: ${r.produtos.length} produtos · ${r.produtosAbaixoDoMinimo} abaixo do mínimo · menor autonomia ${r.menorAutonomiaDias} dia(s)`,
    ...r.produtos.map((p) => `  ${p.nome.padEnd(20)} ${String(p.estoque).padStart(4)} ${p.unidade.padEnd(6)} (mín. ${p.minimo}) · ~${p.diasDeEstoque} dia(s)${p.abaixoDoMinimo ? "  ← REPOR" : ""}`),
    `Qualidade: média ${r.qualidadeMedia !== null ? num(r.qualidadeMedia) : "—"}/10 · ${r.locaisAprovados}/${r.inspecoes.length} locais aprovados (mínimo 8)`,
    ...r.inspecoes.map((i) => `  ${i.local.padEnd(20)} ${num(i.media).padStart(5)}/10 · ${i.aprovado ? "aprovado" : "reinspecionar"} · pior item: ${i.piorItem.item} (${i.piorItem.nota})`),
    "Pendências:",
    ...r.pendencias.map((p) => `  - ${p}`),
  ];
  return linhas.join("\n") + "\n";
}
