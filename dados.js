// Dados de exemplo do Activity Provider "Inspetor de Usabilidade".
// Nesta fase (tópico 4) não há base de dados: os catálogos são fixos
// e as instâncias criadas no deploy ficam em memória.

const conjuntosHeuristicas = {
  nielsen: {
    nome: "10 heurísticas de Nielsen (1994)",
    heuristicas: [
      "Visibilidade do estado do sistema",
      "Correspondência entre o sistema e o mundo real",
      "Controlo e liberdade do utilizador",
      "Consistência e normas",
      "Prevenção de erros",
      "Reconhecer em vez de recordar",
      "Flexibilidade e eficiência de utilização",
      "Estética e design minimalista",
      "Ajudar a reconhecer, diagnosticar e recuperar de erros",
      "Ajuda e documentação"
    ]
  },
  shneiderman: {
    nome: "8 regras de ouro de Shneiderman et al. (2016)",
    heuristicas: [
      "Procurar a consistência",
      "Procurar a usabilidade universal",
      "Dar feedback informativo",
      "Desenhar diálogos que levem ao fim da tarefa",
      "Prevenir erros",
      "Permitir reverter ações facilmente",
      "Manter o utilizador no controlo",
      "Reduzir a carga da memória de curto prazo"
    ]
  }
};

// Interfaces-alvo (só os metadados; as interfaces em si chegam numa fase posterior).
const interfacesAlvo = [
  { id: "formulario-inscricao-v1", nome: "Formulário de inscrição", problemasPlantados: 7 },
  { id: "carrinho-compras-v1", nome: "Carrinho de compras", problemasPlantados: 8 },
  { id: "marcacao-consultas-v1", nome: "App de marcação de consultas", problemasPlantados: 6 }
];

// Resposta de json_params_url (proposta do tópico 2, secção 3).
const jsonParams = [
  { name: "instrucoes", type: "text/plain" },
  { name: "interface_alvo", type: "text/plain" },
  { name: "modo_atribuicao", type: "text/plain" },
  { name: "conjunto_heuristicas", type: "text/plain" },
  { name: "heuristicas_ativas", type: "text/plain" },
  { name: "mostrar_feedback", type: "boolean" },
  { name: "tempo_limite_min", type: "integer" }
];

// Sessões de exemplo de três alunos: um que terminou, um a meio e um que só acedeu.
// Os analytics já não estão aqui: são calculados a partir das sessões pelo
// DiretorAnalytics (padrão Builder, pasta analytics/). O "resultado" é o que o
// Avaliador grava no momento da submissão (numa fase posterior).
const sessoesExemplo = [
  {
    inveniraStdID: "1001",
    interfaceAlvo: "carrinho-compras-v1",
    inicio: "2026-11-30T10:00:00Z",
    instrucoesConsultadas: true,
    marcacoes: [
      { zona: "botao-remover", heuristica: 3 },
      { zona: "total-sem-portes", heuristica: 1 },
      { zona: "codigo-promocional", heuristica: 9 },
      { zona: "icone-sem-legenda", heuristica: 6 },
      { zona: "quantidade-negativa", heuristica: 5 },
      { zona: "cabecalho", heuristica: 8 },
      { zona: "rodape", heuristica: 4 }
    ],
    submetidaEm: "2026-11-30T10:17:00Z",
    resultado: { problemasPlantados: 8, encontrados: 5, falsosPositivos: 2, heuristicasCorretas: 4 }
  },
  {
    inveniraStdID: "1002",
    interfaceAlvo: "formulario-inscricao-v1",
    inicio: "2026-11-30T10:05:00Z",
    instrucoesConsultadas: false,
    marcacoes: [
      { zona: "campo-data", heuristica: 5 },
      { zona: "mensagem-erro", heuristica: 9 },
      { zona: "botao-enviar", heuristica: 1 }
    ],
    submetidaEm: null,
    resultado: null
  },
  {
    inveniraStdID: "1003",
    interfaceAlvo: "marcacao-consultas-v1",
    inicio: "2026-11-30T10:12:00Z",
    instrucoesConsultadas: true,
    marcacoes: [],
    submetidaEm: null,
    resultado: null
  }
];

module.exports = {
  conjuntosHeuristicas,
  interfacesAlvo,
  jsonParams,
  sessoesExemplo
};
