// Testa os padrões Builder e Facade (só em local) e os cinco serviços contra um servidor local ou publicado.
// Uso: node test.js                          (arranca o servidor numa porta livre)
//      node test.js https://xxxx.onrender.com (testa o serviço publicado)

const assert = require("assert");

async function testar(base) {
  const r = (caminho, opcoes) => fetch(base + caminho, opcoes);
  let falhas = 0;
  async function caso(nome, fn) {
    try { await fn(); console.log("OK   " + nome); }
    catch (e) { falhas++; console.log("FALHA " + nome + ": " + e.message); }
  }

  await caso("config_url devolve HTML com os campos de json_params", async () => {
    const res = await r("/inspetor/configuracao.html");
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    const params = await (await r("/inspetor/json-params")).json();
    for (const p of params) assert.ok(html.includes(`name="${p.name}"`), "falta o campo " + p.name);
  });

  await caso("json_params_url devolve 7 parâmetros", async () => {
    const params = await (await r("/inspetor/json-params")).json();
    assert.strictEqual(params.length, 7);
    params.forEach((p) => assert.ok(p.name && p.type));
  });

  await caso("user_url devolve o URL da instância", async () => {
    const res = await r("/inspetor/deploy?activityID=IAP42-inspetor-3");
    assert.strictEqual(res.status, 200);
    const url = await res.text();
    assert.ok(url.endsWith("/inspetor/atividade/IAP42-inspetor-3"), url);
  });

  await caso("user_url sem activityID dá 400", async () => {
    assert.strictEqual((await r("/inspetor/deploy")).status, 400);
  });

  await caso("analytics_list_url devolve qual e quant", async () => {
    const lista = await (await r("/inspetor/lista-analytics")).json();
    assert.strictEqual(lista.qualAnalytics.length, 1);
    assert.strictEqual(lista.quantAnalytics.length, 9);
  });

  await caso("analytics_url (POST) devolve analytics por aluno", async () => {
    const res = await r("/inspetor/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activityID: "IAP42-inspetor-3" })
    });
    assert.strictEqual(res.status, 200);
    const dados = await res.json();
    assert.ok(Array.isArray(dados) && dados.length > 0);
    assert.strictEqual(dados[0].quantAnalytics.length, 9);
    assert.ok(dados[0].qualAnalytics[0].value.includes("/inspetor/mapa/IAP42-inspetor-3/"));
  });

  await caso("analytics_url sem activityID dá 400", async () => {
    const res = await r("/inspetor/analytics", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: "{}"
    });
    assert.strictEqual(res.status, 400);
  });

  await caso("lista e analytics têm os mesmos nomes, pela mesma ordem (mesmo Director)", async () => {
    const lista = await (await r("/inspetor/lista-analytics")).json();
    const dados = await (await r("/inspetor/analytics", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activityID: "IAP42-inspetor-3" })
    })).json();
    for (const aluno of dados) {
      assert.deepStrictEqual(aluno.quantAnalytics.map((a) => [a.name, a.type]),
        lista.quantAnalytics.map((a) => [a.name, a.type]));
      assert.deepStrictEqual(aluno.qualAnalytics.map((a) => [a.name, a.type]),
        lista.qualAnalytics.map((a) => [a.name, a.type]));
    }
  });

  await caso("URL do analytic qualitativo abre a página do aluno (ConstrutorPerfilHtml)", async () => {
    const dados = await (await r("/inspetor/analytics", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activityID: "IAP42-inspetor-3" })
    })).json();
    const url = new URL(dados[0].qualAnalytics[0].value);
    const res = await r(url.pathname);
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes("Aluno Inven!RA 1001") && html.includes("Problemas encontrados"));
  });

  await caso("página do analytic qualitativo de aluno inexistente dá 404", async () => {
    assert.strictEqual((await r("/inspetor/mapa/IAP42-inspetor-3/9999")).status, 404);
  });

  return falhas;
}

// Testes do padrão Builder sem HTTP: o mesmo Director com três construtores.
function testarBuilder() {
  const {
    DiretorAnalytics, ConstrutorAnalytics, ConstrutorListaAnalytics,
    ConstrutorAnalyticsInvenira, ConstrutorPerfilHtml
  } = require("./analytics");
  const fonte = { obterSessoes: () => require("./dados").sessoesExemplo };
  const diretor = new DiretorAnalytics(fonte);
  let falhas = 0;
  function caso(nome, fn) {
    try { fn(); console.log("OK   [Builder] " + nome); }
    catch (e) { falhas++; console.log("FALHA [Builder] " + nome + ": " + e.message); }
  }

  caso("ConstrutorAnalytics é abstrato", () => {
    assert.throws(() => new ConstrutorAnalytics(), TypeError);
  });

  caso("contrato construído sem sessões", () => {
    const c = new ConstrutorListaAnalytics();
    diretor.construir(c);
    const lista = c.obterResultado();
    assert.strictEqual(lista.quantAnalytics.length, 9);
    assert.strictEqual(lista.qualAnalytics.length, 1);
  });

  caso("valores calculados a partir das sessões", () => {
    const c = new ConstrutorAnalyticsInvenira();
    diretor.construir(c, { activityID: "x", urlBase: "http://h/inspetor" });
    const alunos = c.obterResultado();
    assert.strictEqual(alunos.length, 3);
    const v = (aluno, nome) => aluno.quantAnalytics.find((a) => a.name === nome).value;
    assert.strictEqual(v(alunos[0], "Marcações efetuadas"), 7);
    assert.strictEqual(v(alunos[0], "Percentagem de problemas encontrados"), 63);
    assert.strictEqual(v(alunos[0], "Tempo total (min)"), 17);
    assert.strictEqual(v(alunos[1], "Avaliação submetida"), false);
    assert.strictEqual(v(alunos[1], "Problemas encontrados"), 0);
    assert.strictEqual(alunos[2].qualAnalytics[0].value, "http://h/inspetor/mapa/x/1003");
  });

  caso("perfil HTML filtra um aluno", () => {
    const c = new ConstrutorPerfilHtml("t");
    diretor.construir(c, { activityID: "x", inveniraStdID: "1002" });
    assert.ok(c.temAlunos());
    const html = c.obterResultado();
    assert.ok(html.includes("Aluno Inven!RA 1002") && !html.includes("Aluno Inven!RA 1001"));
  });

  return falhas;
}

// Testes do padrão Facade sem HTTP: a fachada com um gestor falso, para provar que
// só fala com o subsistema (e que o subsistema continua utilizável sem ela).
function testarFachada() {
  const { FachadaInspetor } = require("./fachada");
  const { DiretorAnalytics, ConstrutorAnalyticsInvenira } = require("./analytics");
  const sessoes = require("./dados").sessoesExemplo;
  const chamadas = [];
  const gestorFalso = {
    criarInstancia: (id) => chamadas.push(["criarInstancia", id]),
    obterSessoes: (id) => { chamadas.push(["obterSessoes", id]); return sessoes; }
  };
  const fachada = new FachadaInspetor(gestorFalso);
  let falhas = 0;
  function caso(nome, fn) {
    try { fn(); console.log("OK   [Facade] " + nome); }
    catch (e) { falhas++; console.log("FALHA [Facade] " + nome + ": " + e.message); }
  }

  caso("registarInstancia delega no gestor", () => {
    fachada.registarInstancia("a1");
    assert.deepStrictEqual(chamadas.pop(), ["criarInstancia", "a1"]);
  });

  caso("listaAnalytics devolve o contrato sem pedir sessões", () => {
    chamadas.length = 0;
    const lista = fachada.listaAnalytics();
    assert.strictEqual(lista.quantAnalytics.length, 9);
    assert.strictEqual(lista.qualAnalytics.length, 1);
    assert.strictEqual(chamadas.length, 0);
  });

  caso("analyticsInstancia é igual ao resultado do Builder usado diretamente", () => {
    const direto = new ConstrutorAnalyticsInvenira();
    new DiretorAnalytics(gestorFalso).construir(direto, { activityID: "x", urlBase: "http://h/i" });
    assert.deepStrictEqual(fachada.analyticsInstancia("x", "http://h/i"), direto.obterResultado());
  });

  caso("paginaAluno distingue aluno existente de inexistente", () => {
    const sim = fachada.paginaAluno("x", "1001", "http://h/i");
    assert.ok(sim.encontrado && sim.html.includes("Aluno Inven!RA 1001"));
    assert.strictEqual(fachada.paginaAluno("x", "9999", "http://h/i").encontrado, false);
  });

  caso("o Director pode ser injetado (testabilidade)", () => {
    const falso = { construir: (c) => c.declararQuantitativo("só um", "integer") };
    const f = new FachadaInspetor(gestorFalso, falso);
    assert.deepStrictEqual(f.listaAnalytics().quantAnalytics, [{ name: "só um", type: "integer" }]);
  });

  return falhas;
}

(async () => {
  let base = process.argv[2];
  let servidor;
  if (!base) {
    const app = require("./server");
    servidor = app.listen(0);
    await new Promise((ok) => servidor.once("listening", ok));
    base = "http://localhost:" + servidor.address().port;
  }
  base = base.replace(/\/+$/, "");
  let falhas = servidor ? testarBuilder() + testarFachada() : 0;
  console.log("A testar " + base);
  falhas += await testar(base);
  if (servidor) servidor.close();
  console.log(falhas ? `${falhas} teste(s) falharam.` : "Todos os testes passaram.");
  process.exit(falhas ? 1 : 0);
})();
