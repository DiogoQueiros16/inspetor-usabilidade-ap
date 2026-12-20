# Inspetor de Usabilidade — Activity Provider para a Inven!RA

Arquitetura e Padrões de Software (UAb), tópicos 4 e 5. Diogo Queiroz.

## Serviços (ficheiro de registo)

| Pedido da Inven!RA | Rota |
|---|---|
| config_url | `GET /inspetor/configuracao.html` |
| json_params_url | `GET /inspetor/json-params` |
| user_url (deploy) | `GET /inspetor/deploy?activityID=...` |
| analytics_list_url | `GET /inspetor/lista-analytics` |
| analytics_url | `POST /inspetor/analytics` com `{"activityID": "..."}` |

O URL do analytic qualitativo é `GET /inspetor/mapa/{activityID}/{stdID}`.
O serviço "Provide activity" fica para uma fase posterior.

## Padrão de criação: Builder (semanas 2-3)

Pasta `analytics/`. Um único processo de construção (`DiretorAnalytics.construir`) produz três
representações dos analytics, sempre com os mesmos nomes e pela mesma ordem:

| Papel | Classe | Representação |
|---|---|---|
| Director | `DiretorAnalytics` | — |
| Builder | `ConstrutorAnalytics` (abstrata) | — |
| ConcreteBuilder | `ConstrutorListaAnalytics` | resposta de analytics_list_url |
| ConcreteBuilder | `ConstrutorAnalyticsInvenira` | resposta de analytics_url |
| ConcreteBuilder | `ConstrutorPerfilHtml` | página do analytic qualitativo |
| Client | rotas em `server.js` | escolhe o construtor e pede `obterResultado()` |

## Padrão de estrutura: Facade (tópico 5)

Pasta `fachada/`. As rotas de `server.js` deixaram de conhecer o `GestorSessoes`, o
`DiretorAnalytics` e os três construtores do Builder: falam só com a `FachadaInspetor`.

| Papel | Classe |
|---|---|
| Facade | `FachadaInspetor` (`registarInstancia`, `listaAnalytics`, `analyticsInstancia`, `paginaAluno`) |
| Classes do subsistema | `GestorSessoes`, `DiretorAnalytics`, `ConstrutorListaAnalytics`, `ConstrutorAnalyticsInvenira`, `ConstrutorPerfilHtml` |
| Client | rotas em `server.js` |

## Executar

```
npm install
npm start      # http://localhost:3000/inspetor/
npm test       # 19 testes (Builder, Facade e serviços)
node test.js https://inspetor-usabilidade.onrender.com   # testa o serviço publicado
```
