import { createServer, type Server } from "node:http";
import { analisar, gerarEscala, type Operacao, type Turno } from "./limpeza.ts";
import { operacaoDemo } from "./demo.ts";
import { PAGINA_HTML } from "./pagina.ts";

export const PORTA = 5820;

function json(res: import("node:http").ServerResponse, status: number, valor: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(valor));
}

async function lerCorpo(req: import("node:http").IncomingMessage): Promise<unknown> {
  const partes: Buffer[] = [];
  for await (const parte of req) partes.push(parte as Buffer);
  return JSON.parse(Buffer.concat(partes).toString("utf-8"));
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      if (req.method === "GET" && url.pathname === "/") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(PAGINA_HTML);
      } else if (req.method === "GET" && url.pathname === "/api/health") {
        json(res, 200, { ok: true, agente: "ara582", porta: PORTA });
      } else if (req.method === "GET" && url.pathname === "/api/demo") {
        const operacao = operacaoDemo();
        json(res, 200, {
          operacao,
          resumo: analisar(operacao),
          escalaHoje: gerarEscala(operacao.turnos, operacao.dataReferencia, 1)[0],
        });
      } else if (req.method === "POST" && url.pathname === "/api/analisar") {
        const operacao = (await lerCorpo(req)) as Operacao;
        json(res, 200, analisar(operacao));
      } else if (req.method === "POST" && url.pathname === "/api/escala") {
        const c = (await lerCorpo(req)) as { turnos: Turno[]; inicio: string; dias: number };
        json(res, 200, gerarEscala(c.turnos, c.inicio, c.dias));
      } else {
        json(res, 404, { erro: "rota não encontrada" });
      }
    } catch (e) {
      json(res, 400, { erro: e instanceof Error ? e.message : "erro inesperado" });
    }
  });
}

export function servir(): void {
  criarServidor().listen(PORTA, "127.0.0.1", () => {
    console.log(`ARA 582 em http://127.0.0.1:${PORTA} (só localhost; Ctrl+C para parar)`);
  });
}
