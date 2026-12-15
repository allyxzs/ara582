import { analisar } from "./limpeza.ts";
import { operacaoDemo } from "./demo.ts";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const num = (n: number) => n.toFixed(2).replace(".", ",").replace(/,00$/, "");

// Gráfico determinístico gerado pelo próprio código: qualidade por local
// (inspeções) e autonomia de estoque em dias, com os dados da demo.
export function graficoSVG(): string {
  const r = analisar(operacaoDemo());
  const partes: string[] = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="820" height="520" viewBox="0 0 820 520" role="img" aria-label="Qualidade e estoque da demo do ARA 582">',
    '<rect width="820" height="520" fill="#e8f2ef"/>',
    '<rect x="0" y="0" width="820" height="10" fill="#f2b705"/>',
    '<text x="40" y="52" font-family="Verdana,sans-serif" font-size="25" font-weight="bold" fill="#0d4f4a">ARA 582 — Limpeza &amp; Conservação</text>',
    '<text x="40" y="78" font-family="Verdana,sans-serif" font-size="14" fill="#3d6b66">Qualidade das inspeções por local (nota 0–10, mínimo 8) · dados fictícios da demo</text>',
  ];
  let y = 100;
  const inspecoes = [...r.inspecoes].sort((a, b) => b.media - a.media);
  for (const i of inspecoes) {
    const largura = Math.round((i.media / 10) * 380);
    const cor = i.aprovado ? "#0e7c74" : "#c0392b";
    partes.push(`<text x="40" y="${y + 15}" font-family="Verdana,sans-serif" font-size="14" fill="#0d4f4a">${esc(i.local)}</text>`);
    partes.push(`<rect x="250" y="${y}" width="380" height="17" rx="3" fill="#cfe3de"/>`);
    partes.push(`<rect x="250" y="${y}" width="${largura}" height="17" rx="3" fill="${cor}"/>`);
    partes.push(`<line x1="${250 + 304}" y1="${y - 3}" x2="${250 + 304}" y2="${y + 20}" stroke="#f2b705" stroke-width="3"/>`);
    partes.push(`<text x="645" y="${y + 15}" font-family="Verdana,sans-serif" font-size="13" fill="#0d4f4a">${num(i.media)}/10</text>`);
    y += 32;
  }
  y += 14;
  partes.push(`<text x="40" y="${y}" font-family="Verdana,sans-serif" font-size="16" font-weight="bold" fill="#0d4f4a">Autonomia de estoque (dias pelo consumo mensal)</text>`);
  y += 16;
  const maior = Math.max(...r.produtos.map((p) => p.diasDeEstoque ?? 0));
  for (const p of r.produtos) {
    const dias = p.diasDeEstoque ?? 0;
    const largura = Math.round((dias / maior) * 380);
    const cor = p.abaixoDoMinimo ? "#c0392b" : "#2a9d8f";
    partes.push(`<text x="40" y="${y + 15}" font-family="Verdana,sans-serif" font-size="14" fill="#0d4f4a">${esc(p.nome)}</text>`);
    partes.push(`<rect x="250" y="${y}" width="380" height="17" rx="3" fill="#cfe3de"/>`);
    partes.push(`<rect x="250" y="${y}" width="${largura}" height="17" rx="3" fill="${cor}"/>`);
    partes.push(`<text x="645" y="${y + 15}" font-family="Verdana,sans-serif" font-size="13" fill="#0d4f4a">${dias} dia(s)${p.abaixoDoMinimo ? " · repor" : ""}</text>`);
    y += 32;
  }
  partes.push('<text x="40" y="500" font-family="Verdana,sans-serif" font-size="12" fill="#5b7d78">Linha amarela = nota mínima 8. Gráfico gerado pelo próprio ARA 582 (comando grafico).</text>');
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
