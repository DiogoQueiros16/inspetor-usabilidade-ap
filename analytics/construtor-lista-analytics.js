// Padrão Builder — papel: ConcreteBuilder.
// Representação: resposta a analytics_list_url (contrato de analytics com a Inven!RA).
//
//   { "qualAnalytics": [{ "name", "type" }], "quantAnalytics": [{ "name", "type" }] }
//
// Só redefine os passos de declaração: os passos sobre alunos ficam vazios (herdados).

const ConstrutorAnalytics = require("./construtor-analytics");

class ConstrutorListaAnalytics extends ConstrutorAnalytics {
  constructor() {
    super();
    this.lista = { qualAnalytics: [], quantAnalytics: [] };
  }

  declararQuantitativo(nome, tipo) {
    this.lista.quantAnalytics.push({ name: nome, type: tipo });
  }

  declararQualitativo(nome, tipo) {
    this.lista.qualAnalytics.push({ name: nome, type: tipo });
  }

  obterResultado() {
    return this.lista;
  }
}

module.exports = ConstrutorListaAnalytics;
