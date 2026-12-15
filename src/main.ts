// ARA 582 — Limpeza & Conservação: escalas, produtos e qualidade da
// limpeza profissional, tudo local e privado.
import { readFileSync } from "node:fs";
import { analisar, gerarEscala, type Operacao } from "./limpeza.ts";
import { rodarDemo } from "./demo.ts";
import { graficoSVG } from "./grafico.ts";
import { servir } from "./servidor.ts";

export const VERSAO = "1.0.0";

const USO = `ARA 582 — Limpeza & Conservação (local e privado)
Uso:
  ara582 demo                                   demonstração determinística offline
  ara582 analisar arquivo.json                  resume escalas, estoque e inspeções (exemplo/limpeza.json)
  ara582 escala arquivo.json <início> <dias>    gera a escala a partir de uma data (yyyy-mm-dd)
  ara582 grafico                                gráfico SVG no stdout
  ara582 serve                                  interface web em http://127.0.0.1:5820
  ara582 --version | --help
`;

export function executar(args: string[]): void {
  const [comando, ...resto] = args;
  switch (comando) {
    case undefined:
    case "--help":
    case "-h":
    case "help":
      process.stdout.write(USO);
      break;
    case "--version":
    case "version":
      console.log("ara582", VERSAO);
      break;
    case "demo":
      process.stdout.write(rodarDemo());
      break;
    case "grafico":
      process.stdout.write(graficoSVG());
      break;
    case "analisar": {
      if (!resto[0]) throw new Error("uso: ara582 analisar arquivo.json");
      const operacao = JSON.parse(readFileSync(resto[0], "utf-8")) as Operacao;
      console.log(JSON.stringify(analisar(operacao), null, 2));
      break;
    }
    case "escala": {
      if (!resto[0] || !resto[1]) throw new Error("uso: ara582 escala arquivo.json <início yyyy-mm-dd> <dias>");
      const operacao = JSON.parse(readFileSync(resto[0], "utf-8")) as Operacao;
      const dias = Number(resto[2] ?? 7);
      for (const dia of gerarEscala(operacao.turnos, resto[1], dias)) {
        console.log(`${dia.data} (${dia.diaSemana}) · ${dia.turnos.length} turno(s) · ${dia.totalHoras} h`);
        for (const t of dia.turnos) console.log(`  ${t.inicio}–${t.fim}  ${t.local} — ${t.responsavel}`);
      }
      break;
    }
    case "serve":
      servir();
      break;
    default:
      process.stdout.write(USO);
      process.exitCode = 2;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    executar(process.argv.slice(2));
  } catch (e) {
    console.error("erro:", e instanceof Error ? e.message : e);
    process.exit(1);
  }
}
