// Dados de exemplo do Activity Provider "Inspetor de Usabilidade".
// Nesta fase (tópico 4, semana 1) não há base de dados: os catálogos são fixos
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

// Resposta de analytics_list_url (proposta do tópico 2, secção 4).
const listaAnalytics = {
  qualAnalytics: [
    { name: "Mapa de problemas assinalados", type: "URL" }
  ],
  quantAnalytics: [
    { name: "Acedeu à atividade", type: "boolean" },
    { name: "Consultou as instruções", type: "boolean" },
    { name: "Marcações efetuadas", type: "integer" },
    { name: "Avaliação submetida", type: "boolean" },
    { name: "Problemas encontrados", type: "integer" },
    { name: "Percentagem de problemas encontrados", type: "integer" },
    { name: "Falsos positivos", type: "integer" },
    { name: "Heurísticas corretamente identificadas", type: "integer" },
    { name: "Tempo total (min)", type: "integer" }
  ]
};

// Analytics de exemplo de três alunos: um que terminou, um a meio e um que só acedeu.
const alunosExemplo = [
  {
    inveniraStdID: "1001",
    valores: [true, true, 7, true, 5, 63, 2, 4, 17]
  },
  {
    inveniraStdID: "1002",
    valores: [true, false, 3, false, 0, 0, 0, 0, 0]
  },
  {
    inveniraStdID: "1003",
    valores: [true, true, 0, false, 0, 0, 0, 0, 0]
  }
];

module.exports = {
  conjuntosHeuristicas,
  interfacesAlvo,
  jsonParams,
  listaAnalytics,
  alunosExemplo
};
