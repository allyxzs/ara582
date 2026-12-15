// Página-objeto: carrinho de limpeza (alça, prateleiras com frascos, balde,
// esfregão, rodinhas) com o checklist plastificado pendurado ao lado —
// folha laminada com furos de argola, brilho diagonal e caixinhas que se
// marcam com caneta. Sem CDN, sem rede externa: só a API local.
export const PAGINA_HTML = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 582 — Limpeza &amp; Conservação</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; font-family: Verdana, Geneva, sans-serif; color:#0d3b37;
         background:#dfe9e4; background-image: repeating-linear-gradient(0deg, transparent 0 46px, #cdd9d2 46px 48px),
         repeating-linear-gradient(90deg, transparent 0 46px, #cdd9d2 46px 48px); }
  .corredor { max-width:1060px; margin:0 auto; padding:26px 18px 40px; }
  .placa { display:inline-block; background:#f2b705; color:#3a2c00; font-weight:bold;
           padding:8px 16px; border:3px solid #3a2c00; border-radius:6px; transform:rotate(-1.2deg);
           box-shadow:3px 4px 0 rgba(0,0,0,.25); letter-spacing:.04em; }
  .placa small { display:block; font-weight:normal; font-size:12px; }
  .cena { display:flex; gap:34px; align-items:flex-start; margin-top:26px; flex-wrap:wrap; }

  /* ===== carrinho ===== */
  .carrinho { width:380px; flex:none; position:relative; padding-top:6px; }
  .alca { height:16px; margin:0 26px; border:7px solid #5a6b68; border-bottom:none;
          border-radius:60px 60px 0 0; }
  .corpo { background:#0e7c74; border:4px solid #0a5a54; border-radius:10px 10px 14px 14px;
           padding:14px 16px 10px; box-shadow: inset 0 -14px 0 rgba(0,0,0,.16), 6px 8px 0 rgba(13,59,55,.18); }
  .prateleira { background:#0a5a54; border-radius:6px; padding:10px 10px 8px; margin-bottom:12px; }
  .prateleira h3 { margin:0 0 8px; color:#bfe8e1; font-size:11px; letter-spacing:.18em; text-transform:uppercase; }
  .frascos { display:flex; gap:10px; align-items:flex-end; min-height:64px; }
  .frasco { width:42px; text-align:center; color:#eafffb; font-size:9px; line-height:1.15; }
  .frasco .garrafa { margin:0 auto 4px; width:30px; border-radius:5px 5px 7px 7px; position:relative;
                     border:2px solid rgba(0,0,0,.28); }
  .frasco .garrafa::before { content:""; position:absolute; top:-9px; left:9px; width:8px; height:8px;
                             background:#33413f; border-radius:2px 2px 0 0; }
  .frasco .rotulo { background:#fffdf4; color:#0d3b37; margin:8px 3px 0; padding:2px 0; border-radius:2px; font-weight:bold; }
  .frasco.alerta .garrafa { outline:3px dashed #f2b705; outline-offset:2px; }
  .balde { display:flex; gap:14px; align-items:stretch; }
  .balde .recipiente { flex:1; background:#f2b705; border:3px solid #b98a04; border-radius:4px 4px 16px 16px;
                       color:#3a2c00; padding:10px 12px; font-size:13px; }
  .balde .recipiente b { font-size:22px; display:block; }
  .esfregao { width:52px; position:relative; }
  .esfregao .cabo { position:absolute; left:24px; top:-58px; width:7px; height:118px; background:#8a6b42;
                    border-radius:4px; transform:rotate(9deg); transform-origin:bottom; }
  .esfregao .fios { position:absolute; bottom:2px; left:2px; width:48px; height:34px;
                    background:repeating-linear-gradient(90deg,#e8e2cf 0 5px,#cfc5a6 5px 8px);
                    border-radius:0 0 14px 14px; }
  .rodinhas { display:flex; justify-content:space-between; padding:8px 34px 0; }
  .roda { width:44px; height:44px; border-radius:50%; background:#26312f; border:6px solid #5a6b68;
          position:relative; }
  .roda::after { content:""; position:absolute; inset:11px; border-radius:50%; background:#9fb3ae; }
  .chao { height:10px; background:#b7c8bf; border-radius:50%; margin:4px 8px 0; }

  /* ===== checklist plastificado ===== */
  .checklist { flex:1; min-width:330px; background:#fffdf4; border-radius:8px; position:relative;
               padding:20px 24px 22px 52px; transform:rotate(.5deg);
               box-shadow:5px 7px 0 rgba(13,59,55,.20); overflow:hidden; }
  .checklist::before { content:""; position:absolute; inset:0; pointer-events:none;
    background:linear-gradient(115deg, rgba(255,255,255,.75) 0 18%, rgba(255,255,255,0) 34% 70%, rgba(255,255,255,.45) 88% 100%); }
  .furos { position:absolute; left:16px; top:0; bottom:0; display:flex; flex-direction:column;
           justify-content:space-evenly; }
  .furo { width:18px; height:18px; border-radius:50%; background:#dfe9e4;
          box-shadow: inset 0 2px 4px rgba(0,0,0,.35), 0 0 0 3px #d8d2ba; }
  .checklist h1 { font-size:21px; margin:0 0 2px; color:#0a5a54; }
  .checklist .sub { font-size:12.5px; color:#5b7d78; margin:0 0 14px; }
  .checklist h2 { font-size:12px; letter-spacing:.16em; text-transform:uppercase; color:#0e7c74;
                  border-bottom:2px solid #f2b705; padding-bottom:4px; margin:18px 0 8px; }
  table { width:100%; border-collapse:collapse; font-size:13.5px; }
  td, th { padding:5px 4px; text-align:left; border-bottom:1px dotted #c9c2a4; }
  th { font-size:11px; text-transform:uppercase; letter-spacing:.08em; color:#5b7d78; }
  .item { display:flex; align-items:center; gap:10px; padding:6px 2px; font-size:14px; cursor:pointer;
          border-bottom:1px dotted #c9c2a4; }
  .caixa { width:22px; height:22px; flex:none; border:2.5px solid #0a5a54; border-radius:4px;
           display:grid; place-items:center; font-size:19px; color:#c0392b; font-weight:bold;
           font-family:"Comic Sans MS","Segoe Print",cursive; background:rgba(255,255,255,.6); }
  .item.feito .rotulo-item { text-decoration:line-through; color:#7a8a86; }
  .nota { font-weight:bold; } .ok { color:#0e7c74; } .ruim { color:#c0392b; }
  .barra { height:10px; background:#e3ddc4; border-radius:5px; overflow:hidden; margin-top:6px; }
  .barra i { display:block; height:100%; background:#0e7c74; width:0; transition:width .25s; }
  .carimbo { position:absolute; right:18px; bottom:16px; border:3px double #c0392b; color:#c0392b;
             padding:5px 12px; border-radius:6px; font-weight:bold; letter-spacing:.12em; font-size:13px;
             transform:rotate(-7deg); opacity:0; transition:opacity .2s; text-transform:uppercase; }
  .carimbo.visivel { opacity:.85; }
  .rodape { margin-top:26px; font-size:12.5px; color:#47665f; }
  button { background:#0e7c74; color:#fff; border:none; border-bottom:4px solid #0a5a54; border-radius:6px;
           padding:9px 16px; font:inherit; font-size:13.5px; cursor:pointer; margin-top:14px; }
  button:active { transform:translateY(2px); border-bottom-width:2px; }
</style>
</head>
<body>
<div class="corredor">
  <div class="placa">⚠ PISO MOLHADO — ARA 582<small>Limpeza &amp; Conservação · escalas, produtos e qualidade · só neste computador</small></div>
  <div class="cena">
    <div class="carrinho" aria-label="Carrinho de limpeza">
      <div class="alca"></div>
      <div class="corpo">
        <div class="prateleira"><h3>Prateleira de cima · químicos</h3><div class="frascos" id="quimicos"></div></div>
        <div class="prateleira"><h3>Prateleira de baixo · descartáveis e EPI</h3><div class="frascos" id="descartaveis"></div></div>
        <div class="balde">
          <div class="recipiente"><b id="horas">—</b>horas de escala por semana</div>
          <div class="esfregao"><div class="cabo"></div><div class="fios"></div></div>
        </div>
      </div>
      <div class="rodinhas"><div class="roda"></div><div class="roda"></div></div>
      <div class="chao"></div>
    </div>

    <div class="checklist" aria-label="Checklist plastificado">
      <div class="furos"><div class="furo"></div><div class="furo"></div><div class="furo"></div><div class="furo"></div></div>
      <h1>Checklist do turno</h1>
      <p class="sub" id="sub">Carregando a escala da demo…</p>
      <h2>Escala de hoje</h2>
      <table><thead><tr><th>Horário</th><th>Local</th><th>Quem</th></tr></thead><tbody id="escala"></tbody></table>
      <h2>Conferir no carrinho (marque com a caneta)</h2>
      <div id="conferencia"></div>
      <div class="barra"><i id="progresso"></i></div>
      <p class="sub" id="progresso-texto"></p>
      <h2>Inspeções de qualidade</h2>
      <table><thead><tr><th>Local</th><th>Média</th><th>Situação</th></tr></thead><tbody id="inspecoes"></tbody></table>
      <button id="recarregar" type="button">Recarregar dados da demo</button>
      <div class="carimbo" id="carimbo">Inspecionado · 582</div>
    </div>
  </div>
  <p class="rodape">Local e privado: servidor em 127.0.0.1:5820, sem nuvem, sem telemetria. Frasco com contorno tracejado amarelo = abaixo do estoque mínimo.</p>
</div>
<script>
const CORES = ["#2a9d8f","#457b9d","#e76f51","#6a8eae","#84a98c","#bc6c25"];
function frasco(p, i) {
  const altura = 34 + Math.min(30, p.estoque);
  return '<div class="frasco' + (p.abaixoDoMinimo ? " alerta" : "") + '">' +
    '<div class="garrafa" style="height:' + altura + 'px;background:' + CORES[i % CORES.length] + '">' +
    '<div class="rotulo">' + p.estoque + " " + p.unidade + "</div></div>" + p.nome + "</div>";
}
async function carregar() {
  const dados = await (await fetch("/api/demo")).json();
  const r = dados.resumo;
  document.getElementById("horas").textContent = String(r.horasSemanais).replace(".", ",") + " h";
  document.getElementById("sub").textContent =
    "Referência " + r.dataReferencia + " · " + r.locais.length + " locais · qualidade média " +
    String(r.qualidadeMedia).replace(".", ",") + "/10 · " + r.produtosAbaixoDoMinimo + " produto(s) para repor";
  document.getElementById("quimicos").innerHTML =
    r.produtos.filter(p => p.categoria === "químico").map(frasco).join("");
  document.getElementById("descartaveis").innerHTML =
    r.produtos.filter(p => p.categoria !== "químico").map(frasco).join("");
  document.getElementById("escala").innerHTML = dados.escalaHoje.turnos.map(t =>
    "<tr><td>" + t.inicio + "–" + t.fim + "</td><td>" + t.local + "</td><td>" + t.responsavel + "</td></tr>").join("");
  document.getElementById("inspecoes").innerHTML = r.inspecoes.map(i =>
    "<tr><td>" + i.local + '</td><td class="nota ' + (i.aprovado ? "ok" : "ruim") + '">' +
    String(i.media).replace(".", ",") + "/10</td><td>" + (i.aprovado ? "aprovado" : "reinspecionar") + "</td></tr>").join("");
  const conf = document.getElementById("conferencia");
  conf.innerHTML = r.pendencias.map(p =>
    '<label class="item"><span class="caixa"></span><span class="rotulo-item">' + p + "</span></label>").join("");
  const itens = [...conf.querySelectorAll(".item")];
  function atualizar() {
    const feitos = itens.filter(el => el.classList.contains("feito")).length;
    document.getElementById("progresso").style.width = (itens.length ? feitos / itens.length * 100 : 100) + "%";
    document.getElementById("progresso-texto").textContent =
      feitos + " de " + itens.length + " pendências conferidas";
    document.getElementById("carimbo").classList.toggle("visivel", itens.length > 0 && feitos === itens.length);
  }
  itens.forEach(el => el.addEventListener("click", () => {
    el.classList.toggle("feito");
    el.querySelector(".caixa").textContent = el.classList.contains("feito") ? "✓" : "";
    atualizar();
  }));
  atualizar();
}
document.getElementById("recarregar").addEventListener("click", carregar);
carregar();
</script>
</body>
</html>
`;
