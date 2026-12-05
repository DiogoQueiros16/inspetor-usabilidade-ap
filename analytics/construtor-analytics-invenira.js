// Padrão Builder — papel: ConcreteBuilder.
// Representação: resposta a analytics_url (POST {activityID}), no formato da Inven!RA:
//
//   [ { "inveniraStdID", "quantAnalytics": [{ "name", "type", "value" }],
//                        "qualAnalytics":  [{ "name", "type", "value": URL }] } ]
//
// Ignora os passos de declaração (herdados vazios): só lhe interessam os valores.

const ConstrutorAnalytics = require("./construtor-analytics");

class ConstrutorAnalyticsInvenira extends ConstrutorAnalytics {
  constructor() {
    super();
    this.alunos = [];
    this.atual = null;
  }

  iniciarAluno(inveniraStdID) {
    this.atual = { inveniraStdID, quantAnalytics: [], qualAnalytics: [] };
  }

  adicionarQuantitativo(nome, tipo, valor) {
    this.atual.quantAnalytics.push({ name: nome, type: tipo, value: valor });
  }

  adicionarQualitativo(nome, tipo, url) {
    this.atual.qualAnalytics.push({ name: nome, type: tipo, value: url });
  }

  terminarAluno() {
    this.alunos.push(this.atual);
    this.atual = null;
  }

  obterResultado() {
    return this.alunos;
  }
}

module.exports = ConstrutorAnalyticsInvenira;
