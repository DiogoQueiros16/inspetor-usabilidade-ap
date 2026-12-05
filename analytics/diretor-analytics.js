// Padrão Builder (Gamma et al., 1995, p. 97) — papel: Director.
//
// Conhece o processo de construção dos analytics do Inspetor de Usabilidade:
//   1. declara cada analytic (nome e tipo), sempre pela mesma ordem;
//   2. para cada sessão de aluno da instância, calcula o valor de cada analytic
//      a partir da sessão e entrega-o ao construtor.
// Não sabe que representação está a ser produzida: só fala com a interface
// ConstrutorAnalytics. O mesmo processo dá três representações diferentes:
//   - ConstrutorListaAnalytics    -> analytics_list_url (contrato)
//   - ConstrutorAnalyticsInvenira -> analytics_url (JSON de todos os alunos)
//   - ConstrutorPerfilHtml        -> página do analytic qualitativo (professor)
//
// Tal como o RTFReader do livro lê o documento que vai converter, o Director lê
// as sessões que vai converter: recebe a fonte (o GestorSessoes) no construtor,
// por injeção a partir do arranque do servidor.

function resultado(sessao) {
  return sessao.submetidaEm && sessao.resultado ? sessao.resultado : null;
}

// Definição dos analytics: a ordem e os nomes são os do contrato com a Inven!RA.
// Acrescentar um analytic é acrescentar uma linha aqui; nenhum construtor muda.
const QUANTITATIVOS = [
  { nome: "Acedeu à atividade", tipo: "boolean",
    calcular: (s) => Boolean(s.inicio) },
  { nome: "Consultou as instruções", tipo: "boolean",
    calcular: (s) => Boolean(s.instrucoesConsultadas) },
  { nome: "Marcações efetuadas", tipo: "integer",
    calcular: (s) => s.marcacoes.length },
  { nome: "Avaliação submetida", tipo: "boolean",
    calcular: (s) => Boolean(s.submetidaEm) },
  { nome: "Problemas encontrados", tipo: "integer",
    calcular: (s) => (resultado(s) ? resultado(s).encontrados : 0) },
  { nome: "Percentagem de problemas encontrados", tipo: "integer",
    calcular: (s) => {
      const r = resultado(s);
      return r && r.problemasPlantados ? Math.round((100 * r.encontrados) / r.problemasPlantados) : 0;
    } },
  { nome: "Falsos positivos", tipo: "integer",
    calcular: (s) => (resultado(s) ? resultado(s).falsosPositivos : 0) },
  { nome: "Heurísticas corretamente identificadas", tipo: "integer",
    calcular: (s) => (resultado(s) ? resultado(s).heuristicasCorretas : 0) },
  { nome: "Tempo total (min)", tipo: "integer",
    calcular: (s) => (s.submetidaEm
      ? Math.round((new Date(s.submetidaEm) - new Date(s.inicio)) / 60000)
      : 0) }
];

const QUALITATIVOS = [
  { nome: "Mapa de problemas assinalados", tipo: "URL",
    url: (urlBase, activityID, stdID) =>
      `${urlBase}/mapa/${encodeURIComponent(activityID)}/${encodeURIComponent(stdID)}` }
];

class DiretorAnalytics {
  // fonteSessoes: objeto com obterSessoes(activityID) -> [sessão] (IAnalyticsSessoes).
  constructor(fonteSessoes) {
    this.fonteSessoes = fonteSessoes;
  }

  // criterios: { activityID, inveniraStdID, urlBase }
  // Sem activityID, só declara os analytics (é o que basta ao contrato).
  // Com inveniraStdID, limita-se a esse aluno.
  construir(construtor, criterios = {}) {
    const { activityID, inveniraStdID, urlBase = "" } = criterios;

    for (const a of QUANTITATIVOS) construtor.declararQuantitativo(a.nome, a.tipo);
    for (const a of QUALITATIVOS) construtor.declararQualitativo(a.nome, a.tipo);

    if (!activityID) return;

    let sessoes = this.fonteSessoes.obterSessoes(activityID);
    if (inveniraStdID !== undefined) {
      sessoes = sessoes.filter((s) => String(s.inveniraStdID) === String(inveniraStdID));
    }

    for (const sessao of sessoes) {
      construtor.iniciarAluno(sessao.inveniraStdID);
      for (const a of QUANTITATIVOS) {
        construtor.adicionarQuantitativo(a.nome, a.tipo, a.calcular(sessao));
      }
      for (const a of QUALITATIVOS) {
        construtor.adicionarQualitativo(a.nome, a.tipo, a.url(urlBase, activityID, sessao.inveniraStdID));
      }
      construtor.terminarAluno();
    }
  }
}

module.exports = DiretorAnalytics;
