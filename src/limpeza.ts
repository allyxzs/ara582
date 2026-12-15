// ARA 582 — Limpeza & Conservação: núcleo local de escalas por local,
// produtos/estoque e inspeções de qualidade registradas. Sem rede, sem
// dependências: só aritmética sobre os dados que o usuário fornece.

export interface Turno {
  local: string;
  responsavel: string;
  inicio: string; // "HH:MM"
  fim: string; // "HH:MM" (pode passar da meia-noite)
  diasSemana: number[]; // 0=domingo ... 6=sábado
  tarefas: string[];
}

export interface Produto {
  nome: string;
  categoria: string;
  estoque: number;
  minimo: number;
  unidade: string;
  consumoMensal: number;
  validade?: string; // ISO yyyy-mm-dd
}

export interface Inspecao {
  local: string;
  data: string; // ISO
  inspetor: string;
  itens: { item: string; nota: number }[]; // nota 0..10
}

export interface Operacao {
  dataReferencia: string; // ISO
  turnos: Turno[];
  produtos: Produto[];
  inspecoes: Inspecao[];
}

export const NOTA_MINIMA = 8;

function arred(n: number, casas = 2): number {
  const f = 10 ** casas;
  return Math.round(n * f) / f;
}

export function minutos(hora: string): number {
  const m = /^(\d{2}):(\d{2})$/.exec(hora);
  if (!m) throw new Error(`hora inválida (esperado HH:MM): ${hora}`);
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) throw new Error(`hora fora do relógio: ${hora}`);
  return h * 60 + min;
}

export function duracaoHoras(turno: Turno): number {
  let d = minutos(turno.fim) - minutos(turno.inicio);
  if (d <= 0) d += 24 * 60; // turno que atravessa a meia-noite
  return arred(d / 60);
}

function dataISO(s: string): Date {
  const d = new Date(`${s}T12:00:00Z`);
  if (Number.isNaN(d.getTime()) || !/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    throw new Error(`data inválida (esperado yyyy-mm-dd): ${s}`);
  }
  return d;
}

export function diasEntre(de: string, ate: string): number {
  return Math.round((dataISO(ate).getTime() - dataISO(de).getTime()) / 86400000);
}

const NOMES_DIA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

export interface DiaEscala {
  data: string;
  diaSemana: string;
  turnos: { local: string; responsavel: string; inicio: string; fim: string; horas: number }[];
  totalHoras: number;
}

export function gerarEscala(turnos: Turno[], inicioISO: string, dias: number): DiaEscala[] {
  if (!Number.isInteger(dias) || dias < 1 || dias > 62) {
    throw new Error("dias precisa ser inteiro entre 1 e 62");
  }
  for (const t of turnos) {
    if (!t.local || !t.responsavel) throw new Error("turno precisa de local e responsável");
    for (const d of t.diasSemana) {
      if (!Number.isInteger(d) || d < 0 || d > 6) throw new Error(`dia da semana inválido: ${d}`);
    }
    duracaoHoras(t);
  }
  const inicio = dataISO(inicioISO);
  const escala: DiaEscala[] = [];
  for (let i = 0; i < dias; i++) {
    const data = new Date(inicio.getTime() + i * 86400000);
    const iso = data.toISOString().slice(0, 10);
    const dow = data.getUTCDay();
    const doDia = turnos
      .filter((t) => t.diasSemana.includes(dow))
      .map((t) => ({ local: t.local, responsavel: t.responsavel, inicio: t.inicio, fim: t.fim, horas: duracaoHoras(t) }))
      .sort((a, b) => a.inicio.localeCompare(b.inicio) || a.local.localeCompare(b.local));
    escala.push({
      data: iso,
      diaSemana: NOMES_DIA[dow],
      turnos: doDia,
      totalHoras: arred(doDia.reduce((s, t) => s + t.horas, 0)),
    });
  }
  return escala;
}

export interface ProdutoResumo extends Produto {
  abaixoDoMinimo: boolean;
  diasDeEstoque: number | null; // pelo consumo mensal (mês de 30 dias)
  diasParaVencer: number | null;
}

export interface InspecaoResumo {
  local: string;
  data: string;
  inspetor: string;
  media: number;
  aprovado: boolean;
  piorItem: { item: string; nota: number };
}

export interface Resumo {
  dataReferencia: string;
  locais: string[];
  totalTurnos: number;
  horasPorLocal: { local: string; horasSemanais: number; turnos: number }[];
  horasSemanais: number;
  produtos: ProdutoResumo[];
  produtosAbaixoDoMinimo: number;
  menorAutonomiaDias: number | null;
  inspecoes: InspecaoResumo[];
  qualidadeMedia: number | null;
  locaisAprovados: number;
  pendencias: string[];
}

export function analisar(op: Operacao): Resumo {
  dataISO(op.dataReferencia);
  if (!Array.isArray(op.turnos) || !Array.isArray(op.produtos) || !Array.isArray(op.inspecoes)) {
    throw new Error("operação precisa de turnos, produtos e inspecoes (listas)");
  }
  gerarEscala(op.turnos, op.dataReferencia, 1); // valida turnos

  const porLocal = new Map<string, { local: string; horasSemanais: number; turnos: number }>();
  for (const t of op.turnos) {
    const atual = porLocal.get(t.local) ?? { local: t.local, horasSemanais: 0, turnos: 0 };
    atual.horasSemanais = arred(atual.horasSemanais + duracaoHoras(t) * t.diasSemana.length);
    atual.turnos += 1;
    porLocal.set(t.local, atual);
  }
  const horasPorLocal = [...porLocal.values()].sort((a, b) => b.horasSemanais - a.horasSemanais || a.local.localeCompare(b.local));

  const produtos: ProdutoResumo[] = op.produtos.map((p) => {
    if (p.estoque < 0 || p.minimo < 0 || p.consumoMensal < 0) {
      throw new Error(`produto ${p.nome}: estoque, mínimo e consumo não podem ser negativos`);
    }
    return {
      ...p,
      abaixoDoMinimo: p.estoque < p.minimo,
      diasDeEstoque: p.consumoMensal > 0 ? arred((p.estoque / p.consumoMensal) * 30, 1) : null,
      diasParaVencer: p.validade ? diasEntre(op.dataReferencia, p.validade) : null,
    };
  }).sort((a, b) => (a.diasDeEstoque ?? 1e9) - (b.diasDeEstoque ?? 1e9) || a.nome.localeCompare(b.nome));

  const inspecoes: InspecaoResumo[] = op.inspecoes.map((ins) => {
    dataISO(ins.data);
    if (ins.itens.length === 0) throw new Error(`inspeção de ${ins.local} sem itens`);
    for (const it of ins.itens) {
      if (it.nota < 0 || it.nota > 10) throw new Error(`nota fora de 0..10 em ${ins.local}: ${it.item}=${it.nota}`);
    }
    const media = arred(ins.itens.reduce((s, i) => s + i.nota, 0) / ins.itens.length);
    const piorItem = [...ins.itens].sort((a, b) => a.nota - b.nota)[0];
    return { local: ins.local, data: ins.data, inspetor: ins.inspetor, media, aprovado: media >= NOTA_MINIMA, piorItem };
  }).sort((a, b) => a.media - b.media || a.local.localeCompare(b.local));

  const totalNotas = op.inspecoes.reduce((s, i) => s + i.itens.reduce((x, it) => x + it.nota, 0), 0);
  const qtdNotas = op.inspecoes.reduce((s, i) => s + i.itens.length, 0);

  const pendencias: string[] = [];
  for (const p of produtos) {
    if (p.abaixoDoMinimo) pendencias.push(`Repor ${p.nome}: ${p.estoque} ${p.unidade} em estoque, mínimo ${p.minimo} ${p.unidade}.`);
    if (p.diasParaVencer !== null && p.diasParaVencer < 0) pendencias.push(`${p.nome} venceu há ${-p.diasParaVencer} dia(s) — retirar de uso.`);
    else if (p.diasParaVencer !== null && p.diasParaVencer <= 30) pendencias.push(`${p.nome} vence em ${p.diasParaVencer} dia(s) — usar primeiro.`);
  }
  for (const ins of inspecoes) {
    if (!ins.aprovado) pendencias.push(`Reinspecionar ${ins.local}: média ${ins.media.toFixed(2).replace(".", ",")} (mínimo ${NOTA_MINIMA}); pior item: ${ins.piorItem.item} (${ins.piorItem.nota}).`);
  }

  const autonomias = produtos.map((p) => p.diasDeEstoque).filter((d): d is number => d !== null);
  return {
    dataReferencia: op.dataReferencia,
    locais: horasPorLocal.map((l) => l.local),
    totalTurnos: op.turnos.length,
    horasPorLocal,
    horasSemanais: arred(horasPorLocal.reduce((s, l) => s + l.horasSemanais, 0)),
    produtos,
    produtosAbaixoDoMinimo: produtos.filter((p) => p.abaixoDoMinimo).length,
    menorAutonomiaDias: autonomias.length ? Math.min(...autonomias) : null,
    inspecoes,
    qualidadeMedia: qtdNotas ? arred(totalNotas / qtdNotas) : null,
    locaisAprovados: inspecoes.filter((i) => i.aprovado).length,
    pendencias,
  };
}
