// Componente GestorSessoes (versão desta fase): único dono do estado.
// Guarda as instâncias criadas pelo deploy e fornece as sessões dos alunos.
//
// O serviço "Provide activity" ainda não está implementado, por isso nenhuma
// instância tem sessões reais: obterSessoes devolve as sessões de exemplo para
// qualquer activityID. Quando houver sessões reais, só este módulo muda.

const { sessoesExemplo } = require("./dados");

class GestorSessoes {
  constructor() {
    this.instancias = new Map();
  }

  // IInstancias
  criarInstancia(activityID) {
    if (!this.instancias.has(activityID)) {
      this.instancias.set(activityID, { criadaEm: new Date().toISOString(), sessoes: [] });
    }
    return this.instancias.get(activityID);
  }

  // IAnalyticsSessoes
  obterSessoes(activityID) {
    const instancia = this.instancias.get(activityID);
    if (instancia && instancia.sessoes.length) return instancia.sessoes;
    return sessoesExemplo;
  }
}

module.exports = GestorSessoes;
