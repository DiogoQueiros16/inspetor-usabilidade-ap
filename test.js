// Testa os cinco serviços contra um servidor local ou publicado.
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
  console.log("A testar " + base);
  const falhas = await testar(base);
  if (servidor) servidor.close();
  console.log(falhas ? `${falhas} teste(s) falharam.` : "Todos os testes passaram.");
  process.exit(falhas ? 1 : 0);
})();
