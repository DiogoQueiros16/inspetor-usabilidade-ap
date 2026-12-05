// Padrão Builder — papel: ConcreteBuilder.
// Representação: página HTML que o professor (Awareness Agent) abre a partir do URL
// do analytic qualitativo "Mapa de problemas assinalados". Mostra os analytics do
// aluno numa tabela; o mapa visual das marcações chega numa fase posterior.
//
// Usa a declaração para montar o cabeçalho da tabela e os valores para as linhas.

const ConstrutorAnalytics = require("./construtor-analytics");

function escapeHtml(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function formatar(tipo, valor) {
  if (tipo === "boolean") return valor ? "Sim" : "Não";
  if (tipo === "URL") return `<a href="${escapeHtml(valor)}">${escapeHtml(valor)}</a>`;
  return escapeHtml(valor);
}

class ConstrutorPerfilHtml extends ConstrutorAnalytics {
  constructor(titulo) {
    super();
    this.titulo = titulo;
    this.declarados = 0;
    this.seccoes = [];
    this.linhas = null;
  }

  declararQuantitativo() {
    this.declarados++;
  }

  iniciarAluno(inveniraStdID) {
    this.linhas = [];
    this.seccoes.push({ inveniraStdID, linhas: this.linhas });
  }

  adicionarQuantitativo(nome, tipo, valor) {
    this.linhas.push(`<tr><th>${escapeHtml(nome)}</th><td>${formatar(tipo, valor)}</td></tr>`);
  }

  // A própria página é a representação do analytic qualitativo: não se liga a si mesma.
  adicionarQualitativo() {}

  terminarAluno() {
    this.linhas = null;
  }

  // Permite ao cliente distinguir "aluno sem dados" (404) sem ler o HTML.
  temAlunos() {
    return this.seccoes.length > 0;
  }

  obterResultado() {
    const corpo = this.seccoes.length
      ? this.seccoes.map((s) =>
          `<h3>Aluno Inven!RA ${escapeHtml(s.inveniraStdID)}</h3>` +
          `<table>${s.linhas.join("")}</table>`
        ).join("")
      : "<p>Sem dados para este aluno nesta instância.</p>";
    return `<!doctype html>
<html lang="pt">
<head>
<meta charset="utf-8">
<title>${escapeHtml(this.titulo)}</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 1rem; max-width: 40rem; color: #222; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border: 1px solid #ccc; padding: .35rem .5rem; text-align: left; }
  th { background: #f3f3f3; font-weight: 600; width: 65%; }
  .nota { font-size: .85rem; color: #555; }
</style>
</head>
<body>
<h2>${escapeHtml(this.titulo)}</h2>
${corpo}
<p class="nota">${this.declarados} analytics quantitativos registados nesta atividade.
O mapa visual das marcações sobre a interface-alvo chega numa fase posterior.</p>
</body>
</html>`;
  }
}

module.exports = ConstrutorPerfilHtml;
