// Padrão Builder (Gamma et al., 1995, p. 97) — papel: Builder.
//
// Interface abstrata comum a todos os construtores de analytics. Declara um passo
// de construção por cada parte que o DiretorAnalytics sabe produzir.
//
// Todos os passos têm uma implementação vazia por omissão: cada construtor
// concreto só redefine os passos de que precisa (Gamma et al., 1995, p. 101,
// "empty methods as default in Builder"). Por exemplo, o ConstrutorListaAnalytics
// só se interessa pela declaração dos analytics e ignora os valores dos alunos.
//
// O passo obterResultado() não faz parte desta interface: cada construtor concreto
// devolve um produto de tipo diferente (objeto JSON, lista, página HTML), e é o
// cliente, que criou o construtor, quem lho pede (Gamma et al., 1995, p. 101,
// "why no abstract class for products?").

class ConstrutorAnalytics {
  constructor() {
    if (new.target === ConstrutorAnalytics) {
      throw new TypeError("ConstrutorAnalytics é abstrato: use um construtor concreto.");
    }
  }

  // Passos sobre a definição dos analytics (o "contrato" com a Inven!RA).
  declararQuantitativo(nome, tipo) {}
  declararQualitativo(nome, tipo) {}

  // Passos sobre os valores de um aluno.
  iniciarAluno(inveniraStdID) {}
  adicionarQuantitativo(nome, tipo, valor) {}
  adicionarQualitativo(nome, tipo, url) {}
  terminarAluno() {}
}

module.exports = ConstrutorAnalytics;
