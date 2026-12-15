<p align="center"><img src="assets/demo.gif" alt="ARA 582 em ação: carrinho de limpeza e checklist plastificado sendo conferido" width="820"></p>

<p align="center"><img src="assets/logo.svg" alt="Logo do ARA 582" width="120"></p>

# ARA 582 · Limpeza & Conservação

> **O carrinho arrumado, o checklist plastificado e a inspeção carimbada — sem sair do seu computador.**

ARA 582 · Limpeza & Conservação — escalas, produtos e qualidade da limpeza profissional (família ARA 5xx). Agente local e privado, em TypeScript (Node 22+, type stripping nativo, zero dependências), que organiza a operação de limpeza de um prédio, escritório ou condomínio: quem limpa o quê e quando, o que tem no carrinho e o que precisa repor, e como foram as inspeções de qualidade de cada local.

## O que ele faz

- **Escalas por local** — turnos com responsável, horário (inclusive virando a noite), dias da semana e tarefas; gera a escala de qualquer período e soma as horas semanais por local.
- **Produtos e estoque** — estoque atual × mínimo, autonomia em dias pelo consumo mensal (mês de 30 dias) e validade: produto vencido ou vencendo em até 30 dias vira pendência.
- **Inspeções de qualidade registradas** — notas 0–10 por item, média por local, aprovação a partir de 8, pior item apontado e lista de pendências (repor, usar primeiro, reinspecionar) pronta para o checklist do turno.
- **Interface-objeto** — um carrinho de limpeza (alça, prateleiras com os frascos do estoque, balde amarelo com as horas da semana, esfregão e rodinhas) ao lado do checklist plastificado pendurado: folha laminada com furos de argola e brilho de plástico, caixinhas que se marcam com caneta vermelha e carimbo "Inspecionado · 582" quando tudo é conferido. Frasco com contorno tracejado amarelo = abaixo do estoque mínimo.

## Demonstração (dados fictícios, saída real)

```console
$ ./bin/ara582 demo
ARA 582 — Limpeza & Conservação (demo local, dados fictícios)
Data de referência: 2026-12-15 (ter) · 5 locais · 6 turnos · 93 h/semana
Escala de hoje (2026-12-15): 5 turnos, 16 h
  06:00–09:00  Banheiros 2º andar   Bruno
  06:00–10:00  Recepção             Ana
  07:00–11:00  Garagem              Elisa
  11:00–13:00  Copa                 Carla
  17:00–20:00  Recepção             Fábio
Horas semanais por local:
  Recepção                35 h/semana · 2 turno(s)
  Garagem                 24 h/semana · 1 turno(s)
  Banheiros 2º andar      15 h/semana · 1 turno(s)
  Copa                    10 h/semana · 1 turno(s)
  Auditório                9 h/semana · 1 turno(s)
Estoque: 6 produtos · 2 abaixo do mínimo · menor autonomia 9 dia(s)
  Desinfetante            6 L      (mín. 10) · ~9 dia(s)  ← REPOR
  Saco de lixo 100L      90 un     (mín. 100) · ~9 dia(s)  ← REPOR
  Papel higiênico       240 rolos  (mín. 200) · ~12 dia(s)
  Luvas de látex        350 pares  (mín. 300) · ~15 dia(s)
  Detergente neutro      18 L      (mín. 12) · ~18 dia(s)
  Álcool 70%             14 L      (mín. 8) · ~20 dia(s)
Qualidade: média 8,17/10 · 2/4 locais aprovados (mínimo 8)
  Banheiros 2º andar       7/10 · reinspecionar · pior item: espelhos (6)
  Auditório             7,67/10 · reinspecionar · pior item: carpete (7)
  Recepção              8,67/10 · aprovado · pior item: vidros (8)
  Copa                  9,33/10 · aprovado · pior item: bancadas (9)
Pendências:
  - Repor Desinfetante: 6 L em estoque, mínimo 10 L.
  - Repor Saco de lixo 100L: 90 un em estoque, mínimo 100 un.
  - Álcool 70% vence em 13 dia(s) — usar primeiro.
  - Reinspecionar Banheiros 2º andar: média 7,00 (mínimo 8); pior item: espelhos (6).
  - Reinspecionar Auditório: média 7,67 (mínimo 8); pior item: carpete (7).
```

A demo é determinística e offline: dados fictícios fixos, data de referência fixa (terça-feira, 2026-12-15).

<p align="center"><img src="assets/print.png" alt="Print da interface: carrinho de limpeza e checklist plastificado" width="820"></p>

<p align="center"><img src="assets/grafico.svg" alt="Gráfico de qualidade por local e autonomia de estoque" width="820"></p>

O gráfico acima é gerado pelo próprio código (`./bin/ara582 grafico`), byte a byte determinístico — o `make check` confere com `diff`.

## Como rodar

Requer Node 22 ou mais novo. Sem `npm install`: não há dependências.

```console
./bin/ara582 demo                                   # demonstração offline
./bin/ara582 analisar exemplo/limpeza.json          # resumo em JSON da sua operação
./bin/ara582 escala exemplo/limpeza.json 2026-12-15 7   # escala de 7 dias a partir da data
./bin/ara582 grafico > assets/grafico.svg           # gráfico SVG
./bin/ara582 serve                                  # interface em http://127.0.0.1:5820
./bin/ara582 --version
```

O arquivo de entrada é um JSON com `dataReferencia`, `turnos` (local, responsável, início/fim `HH:MM`, `diasSemana` 0=domingo…6=sábado, tarefas), `produtos` (nome, categoria, estoque, mínimo, unidade, consumo mensal, validade opcional) e `inspecoes` (local, data, inspetor, itens com nota 0–10). Veja `exemplo/limpeza.json`.

## API local

Servidor só em `127.0.0.1:5820`:

| Rota | O que devolve |
| --- | --- |
| `GET /` | a página do carrinho com o checklist |
| `GET /api/health` | `{"ok":true,"agente":"ara582","porta":5820}` |
| `GET /api/demo` | operação da demo + resumo + escala do dia |
| `POST /api/analisar` | corpo = operação JSON → resumo (horas, estoque, qualidade, pendências) |
| `POST /api/escala` | corpo = `{"turnos":[...],"inicio":"2026-12-15","dias":7}` → escala do período |

## Testes

```console
make check   # testes + diff do gráfico + demo + analisar no exemplo
```

São 10 testes (`node --test tests/*.test.ts`) cobrindo o núcleo (duração de turno virando a noite, geração de escala, estoque/validade, qualidade e validações), a demo e o gráfico determinísticos, o servidor (health/demo/POST/página) e a CLI.

## Privacidade

Tudo roda na sua máquina: servidor apenas em `127.0.0.1`, sem rede externa, sem CDN, sem telemetria, sem conta. Os dados da sua operação ficam nos seus arquivos JSON.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
