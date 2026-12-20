// Padrão Facade (Gamma et al., 1995, p. 185) — papel: Facade.
//
// Interface única e simples sobre o subsistema que trata das instâncias e dos
// analytics do Inspetor de Usabilidade. As rotas HTTP (clientes) deixam de conhecer
// o GestorSessoes, o DiretorAnalytics e os três construtores do Builder: pedem à
// fachada o que querem e recebem o resultado. A fachada:
//   - não esconde o subsistema (os seus componentes continuam acessíveis e testáveis);
//   - não tem lógica de negócio: só sabe quais as classes a usar e por que ordem;
//   - não conhece HTTP (nem req, nem res): devolve dados e o servidor responde.

const {
  DiretorAnalytics,
  ConstrutorListaAnalytics,
  ConstrutorAnalyticsInvenira,
  ConstrutorPerfilHtml
} = require("../analytics");

class FachadaInspetor {
  // gestorSessoes: objeto com criarInstancia(activityID) e obterSessoes(activityID).
  // diretorAnalytics é opcional: por omissão a fachada cria o seu, a partir do gestor.
  constructor(gestorSessoes, diretorAnalytics = new DiretorAnalytics(gestorSessoes)) {
    this.gestorSessoes = gestorSessoes;
    this.diretorAnalytics = diretorAnalytics;
  }

  // user_url (deploy): regista a instância; o servidor acrescenta o URL de acesso.
  registarInstancia(activityID) {
    this.gestorSessoes.criarInstancia(activityID);
  }

  // analytics_list_url: contrato dos analytics (sem sessões).
  listaAnalytics() {
    const construtor = new ConstrutorListaAnalytics();
    this.diretorAnalytics.construir(construtor);
    return construtor.obterResultado();
  }

  // analytics_url: analytics de todos os alunos da instância, no formato da Inven!RA.
  analyticsInstancia(activityID, urlBase) {
    const construtor = new ConstrutorAnalyticsInvenira();
    this.diretorAnalytics.construir(construtor, { activityID, urlBase });
    return construtor.obterResultado();
  }

  // URL do analytic qualitativo: página HTML de um aluno.
  // Devolve { encontrado, html }; encontrado é falso se o aluno não existe na instância.
  paginaAluno(activityID, inveniraStdID, urlBase) {
    const construtor = new ConstrutorPerfilHtml(
      `Mapa de problemas assinalados – instância ${activityID}`
    );
    this.diretorAnalytics.construir(construtor, { activityID, inveniraStdID, urlBase });
    return { encontrado: construtor.temAlunos(), html: construtor.obterResultado() };
  }
}

module.exports = FachadaInspetor;
