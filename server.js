// Activity Provider "Inspetor de Usabilidade" para a Inven!RA.
// Tópico 4: os cinco Web services de URL fixo do ficheiro de registo
// (configuração, parâmetros, deploy, lista de analytics e analytics), com dados de exemplo.
// Semanas 2-3: padrão de criação Builder (pasta analytics/) para montar os analytics.
// O mesmo DiretorAnalytics produz três representações: a lista de analytics_list_url,
// o JSON de analytics_url e a página HTML do analytic qualitativo.
// O serviço "Provide activity" (POST ao URL da instância) fica para uma fase posterior.

const express = require("express");
const { conjuntosHeuristicas, interfacesAlvo, jsonParams } = require("./dados");
const GestorSessoes = require("./gestor-sessoes");
const {
  DiretorAnalytics,
  ConstrutorListaAnalytics,
  ConstrutorAnalyticsInvenira,
  ConstrutorPerfilHtml
} = require("./analytics");

const app = express();
const PORT = process.env.PORT || 3000;
const BASE = "/inspetor";

// O Render (e outros alojamentos) estão atrás de um proxy HTTPS:
// assim req.protocol devolve "https" e os URL gerados ficam corretos.
app.set("trust proxy", true);
app.use(express.json());

// A Inven!RA chama os serviços a partir de outro domínio.
app.use((req, res, next) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// JSON malformado no corpo de um POST: responde 400 em vez de uma página de erro HTML.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "O corpo do pedido não é JSON válido." });
  }
  next(err);
});

// Composição no arranque: um só GestorSessoes (estado em memória nesta fase),
// injetado no DiretorAnalytics, em vez de cada módulo o ir buscar por require.
const gestorSessoes = new GestorSessoes();
const diretorAnalytics = new DiretorAnalytics(gestorSessoes);

function urlBase(req) {
  return `${req.protocol}://${req.get("host")}`;
}

function registo(req) {
  const base = urlBase(req) + BASE;
  return {
    name: "Inspetor de Usabilidade",
    config_url: `${base}/configuracao.html`,
    json_params_url: `${base}/json-params`,
    user_url: `${base}/deploy`,
    analytics_url: `${base}/analytics`,
    analytics_list_url: `${base}/lista-analytics`
  };
}

function escapeHtml(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

// ---------------------------------------------------------------------------
// Ficheiro de registo da atividade (para consulta; não é um dos cinco serviços)
// ---------------------------------------------------------------------------
app.get("/", (req, res) => res.json(registo(req)));
app.get([BASE, `${BASE}/`, `${BASE}/registo.json`], (req, res) => res.json(registo(req)));

// ---------------------------------------------------------------------------
// 1. config_url: página de configuração (GET, sem parâmetros)
// Não guarda nada nem tem botão "Guardar": a Inven!RA recolhe os valores dos
// campos com nome (hidden) indicados em json_params_url.
// ---------------------------------------------------------------------------
app.get(`${BASE}/configuracao.html`, (req, res) => {
  const opcoesInterfaces = interfacesAlvo
    .map((i) => `<option value="${i.id}">${escapeHtml(i.nome)} (${i.problemasPlantados} problemas)</option>`)
    .join("");
  const opcoesConjuntos = Object.entries(conjuntosHeuristicas)
    .map(([id, c]) => `<option value="${id}">${escapeHtml(c.nome)}</option>`)
    .join("");
  const primeiraInterface = interfacesAlvo[0].id;
  const conjuntosJson = JSON.stringify(
    Object.fromEntries(Object.entries(conjuntosHeuristicas).map(([id, c]) => [id, c.heuristicas]))
  ).replace(/</g, "\\u003c");

  res.type("html").send(`<!doctype html>
<html lang="pt">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Configuração – Inspetor de Usabilidade</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 1rem; max-width: 42rem; color: #222; }
  fieldset { border: 1px solid #ccc; border-radius: 6px; margin-bottom: 1rem; }
  label { display: block; margin: .4rem 0; }
  textarea, select, input[type=number] { width: 100%; box-sizing: border-box; padding: .3rem; }
  #lista-heuristicas label { font-weight: normal; }
  .nota { font-size: .85rem; color: #555; }
</style>
</head>
<body>
<div id="inspetor-config">
  <h2>Inspetor de Usabilidade – configuração</h2>

  <fieldset>
    <legend>Enquadramento para o aluno</legend>
    <label for="v-instrucoes">Instruções</label>
    <textarea id="v-instrucoes" rows="3">Imagine que é um cliente a comprar pela 1.ª vez.</textarea>
  </fieldset>

  <fieldset>
    <legend>Interface-alvo</legend>
    <label><input type="radio" name="v-modo" value="mesma" checked> Todos os alunos recebem a mesma interface</label>
    <label><input type="radio" name="v-modo" value="sorteio"> Sortear uma interface elegível por aluno</label>
    <label for="v-interface">Interface</label>
    <select id="v-interface">${opcoesInterfaces}</select>
    <p class="nota">No modo sorteio, a interface escolhida é ignorada.</p>
  </fieldset>

  <fieldset>
    <legend>Heurísticas</legend>
    <label for="v-conjunto">Conjunto de heurísticas</label>
    <select id="v-conjunto">${opcoesConjuntos}</select>
    <div id="lista-heuristicas"></div>
  </fieldset>

  <fieldset>
    <legend>Sessão</legend>
    <label><input type="checkbox" id="v-feedback" checked> Mostrar ao aluno, depois de submeter, os problemas que lhe escaparam</label>
    <label for="v-tempo">Tempo limite em minutos (0 = sem limite)</label>
    <input type="number" id="v-tempo" min="0" step="1" value="20">
  </fieldset>

  <!-- Campos recolhidos pela Inven!RA (nomes iguais aos de json_params_url) -->
  <input type="hidden" name="instrucoes" id="instrucoes">
  <input type="hidden" name="interface_alvo" id="interface_alvo" value="${primeiraInterface}">
  <input type="hidden" name="modo_atribuicao" id="modo_atribuicao" value="mesma">
  <input type="hidden" name="conjunto_heuristicas" id="conjunto_heuristicas" value="nielsen">
  <input type="hidden" name="heuristicas_ativas" id="heuristicas_ativas" value="">
  <input type="hidden" name="mostrar_feedback" id="mostrar_feedback" value="true">
  <input type="hidden" name="tempo_limite_min" id="tempo_limite_min" value="20">
</div>
<script>
(function () {
  var conjuntos = ${conjuntosJson};
  var $ = function (id) { return document.getElementById(id); };

  function desenharHeuristicas() {
    var lista = conjuntos[$("v-conjunto").value] || [];
    $("lista-heuristicas").innerHTML = lista.map(function (h, i) {
      return '<label><input type="checkbox" class="v-heur" value="' + (i + 1) + '" checked> ' +
        (i + 1) + '. ' + h + '</label>';
    }).join("");
  }

  function sincronizar() {
    $("instrucoes").value = $("v-instrucoes").value;
    $("modo_atribuicao").value = document.querySelector('input[name="v-modo"]:checked').value;
    $("interface_alvo").value = $("v-interface").value;
    $("v-interface").disabled = $("modo_atribuicao").value === "sorteio";
    $("conjunto_heuristicas").value = $("v-conjunto").value;
    var todas = document.querySelectorAll(".v-heur");
    var marcadas = Array.prototype.filter.call(todas, function (c) { return c.checked; })
      .map(function (c) { return c.value; });
    // Vazio = todas as heurísticas do conjunto (proposta, secção 3).
    $("heuristicas_ativas").value = marcadas.length === todas.length ? "" : marcadas.join(",");
    $("mostrar_feedback").value = $("v-feedback").checked ? "true" : "false";
    var t = parseInt($("v-tempo").value, 10);
    $("tempo_limite_min").value = isNaN(t) || t < 0 ? "0" : String(t);
  }

  $("v-conjunto").addEventListener("change", function () { desenharHeuristicas(); sincronizar(); });
  $("inspetor-config").addEventListener("input", sincronizar);
  $("inspetor-config").addEventListener("change", sincronizar);
  desenharHeuristicas();
  sincronizar();
})();
</script>
</body>
</html>`);
});

// ---------------------------------------------------------------------------
// 2. json_params_url: parâmetros recolhíveis da página de configuração (GET)
// ---------------------------------------------------------------------------
app.get(`${BASE}/json-params`, (req, res) => res.json(jsonParams));

// ---------------------------------------------------------------------------
// 3. user_url: deploy de uma instância (GET ?activityID=...)
// Prepara a instância para guardar analytics e devolve o URL de acesso.
// ---------------------------------------------------------------------------
app.get(`${BASE}/deploy`, (req, res) => {
  const activityID = req.query.activityID;
  if (!activityID) {
    return res.status(400).json({ erro: "Falta o parâmetro activityID." });
  }
  gestorSessoes.criarInstancia(activityID);
  const url = `${urlBase(req)}${BASE}/atividade/${encodeURIComponent(activityID)}`;
  res.type("text/plain").send(url);
});

// ---------------------------------------------------------------------------
// 4. analytics_list_url: lista de analytics recolhidos (GET)
// Builder: cliente cria o ConstrutorListaAnalytics, o Director constrói, o cliente
// pede o resultado. Sem activityID o Director só declara os analytics.
// ---------------------------------------------------------------------------
app.get(`${BASE}/lista-analytics`, (req, res) => {
  const construtor = new ConstrutorListaAnalytics();
  diretorAnalytics.construir(construtor);
  res.json(construtor.obterResultado());
});

// ---------------------------------------------------------------------------
// 5. analytics_url: analytics de todos os alunos de uma instância (POST {activityID})
// Builder: mesmo Director, outro construtor concreto (formato da Inven!RA).
// Nesta fase as sessões são de exemplo, para qualquer activityID.
// ---------------------------------------------------------------------------
app.post(`${BASE}/analytics`, (req, res) => {
  const activityID = req.body && req.body.activityID;
  if (!activityID) {
    return res.status(400).json({ erro: "O corpo do pedido deve ser JSON com o campo activityID." });
  }
  const construtor = new ConstrutorAnalyticsInvenira();
  diretorAnalytics.construir(construtor, { activityID, urlBase: urlBase(req) + BASE });
  res.json(construtor.obterResultado());
});

app.get(`${BASE}/analytics`, (req, res) => {
  res.status(405).set("Allow", "POST").json({
    erro: "Use POST com o corpo JSON {\"activityID\": \"...\"}."
  });
});

// ---------------------------------------------------------------------------
// Páginas de apoio aos URL devolvidos (ainda provisórias)
// ---------------------------------------------------------------------------

// URL da instância devolvido pelo deploy. O POST "Provide activity" fica para mais tarde.
app.all(`${BASE}/atividade/:activityID`, (req, res) => {
  res.status(501).type("html").send(
    `<!doctype html><meta charset="utf-8"><title>Inspetor de Usabilidade</title>` +
    `<p>Instância <strong>${escapeHtml(req.params.activityID)}</strong> criada.</p>` +
    `<p>O acesso do aluno (serviço "Provide activity") ainda não está implementado nesta fase do projeto.</p>`
  );
});

// Analytic qualitativo "Mapa de problemas assinalados" (VisualizadorMapa).
// Builder: mesmo Director, terceiro construtor concreto (página HTML do aluno).
app.get(`${BASE}/mapa/:activityID/:stdID`, (req, res) => {
  const { activityID, stdID } = req.params;
  const construtor = new ConstrutorPerfilHtml(
    `Mapa de problemas assinalados – instância ${activityID}`
  );
  diretorAnalytics.construir(construtor, {
    activityID,
    inveniraStdID: stdID,
    urlBase: urlBase(req) + BASE
  });
  res.status(construtor.temAlunos() ? 200 : 404).type("html").send(construtor.obterResultado());
});

app.use((req, res) => res.status(404).json({ erro: "Recurso não encontrado.", registo: registo(req) }));

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Inspetor de Usabilidade a correr em http://localhost:${PORT}${BASE}/`);
  });
}

module.exports = app;
