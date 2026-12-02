# API Livros Express

API REST de catálogo de livros, desenvolvida com Node.js, Express.js e SQLite. Atividade avaliativa da disciplina **Backend Frameworks** (Lista de Exercícios 1).

## Sumário

1. [Objetivo](#objetivo)
2. [Sobre a atividade](#sobre-a-atividade)
3. [Tecnologias](#tecnologias)
4. [Pré-requisitos](#pré-requisitos)
5. [Instalação](#instalação)
6. [Execução](#execução)
7. [Estrutura do projeto](#estrutura-do-projeto)
8. [Como o código funciona](#como-o-código-funciona)
9. [Modelo de dados e carga inicial](#modelo-de-dados-e-carga-inicial)
10. [Rotas](#rotas)
11. [Validação e tratamento de erros](#validação-e-tratamento-de-erros)
12. [Testes e evidências](#testes-e-evidências)
13. [Documentação da atividade](#documentação-da-atividade)
14. [Decisões de projeto](#decisões-de-projeto)
15. [Autoria](#autoria)

## Objetivo

Desenvolver uma API REST que permite **consultar, cadastrar, atualizar e excluir livros**, com os dados persistidos em um banco SQLite.

## Sobre a atividade

A atividade revisa os conceitos trabalhados na avaliação:

- estrutura de aplicações Node.js com Express;
- organização de rotas;
- métodos HTTP GET, POST, PUT e DELETE;
- parâmetros de URL e corpo JSON;
- respostas JSON e códigos de status HTTP;
- integração com banco de dados;
- tratamento de erros.

Requisitos principais da Lista 1:

- Quatro operações: `GET /livros`, `POST /livros`, `PUT /livros/:id` e `DELETE /livros/:id`.
- Todas as operações acessam o banco; os livros não ficam apenas em memória.
- A tabela é criada automaticamente e três livros iniciais são inseridos sem duplicar quando o servidor reinicia.
- Código organizado em módulos, com validação de dados, tratamento de IDs inexistentes e falhas de banco, sem expor detalhes internos ao cliente.
- Códigos de status HTTP coerentes.

O enunciado original está em [`docs/requirements/lista-1-requisitos.pdf`](docs/requirements/lista-1-requisitos.pdf).

## Tecnologias

| Tecnologia | Uso |
|---|---|
| Node.js 26.14.0 | ambiente de execução |
| Express.js | servidor HTTP, rotas e middlewares |
| better-sqlite3 | acesso ao banco SQLite |
| nodemon | reinício automático em desenvolvimento |
| REST Client (extensão do VS Code, de Huachao Mao) | execução dos testes |

## Pré-requisitos

- Node.js e npm
- Git

## Instalação

```bash
git clone https://github.com/Jefte-pedro/api-livros-express.git
cd api-livros-express
npm install
```

## Execução

Modo normal:

```bash
npm start
```

Modo desenvolvimento, com reinício automático a cada alteração:

```bash
npm run dev
```

A API fica disponível em `http://localhost:3000`. Se a variável de ambiente `PORT` estiver definida, ela é usada no lugar da porta 3000.

Na primeira execução, a aplicação cria sozinha o arquivo do banco (`livros.db`, na raiz do projeto), a tabela e os três livros iniciais. Nenhuma configuração manual é necessária.

## Estrutura do projeto

```
api-livros-express/
├── src/
│   ├── database/
│   │   └── database.js     # conexão, criação da tabela e carga inicial
│   ├── routes/
│   │   └── livros.js       # rotas, validações e consultas
│   └── app.js              # configuração do Express e tratamento de erros
├── docs/
│   ├── evidences/          # prints dos testes 2, 8 e 10
│   └── requirements/       # PDF com o enunciado da atividade
├── testes.http             # requisições usadas nos testes
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Como o código funciona

### `src/app.js`

Cria a aplicação Express e registra:

1. `express.json()`, que interpreta o corpo JSON das requisições;
2. o roteador de livros, montado em `/livros`;
3. um tratador de rotas inexistentes, que responde 404;
4. um tratador central de erros: JSON malformado vira 400, e qualquer falha inesperada vira 500 com mensagem genérica. O erro real é registrado apenas no console do servidor, nunca enviado ao cliente.

### `src/database/database.js`

- Abre (ou cria) o arquivo `livros.db` na raiz do projeto.
- Cria a tabela `livros` com `CREATE TABLE IF NOT EXISTS`.
- Conta os registros. Se a tabela estiver vazia, insere os três livros iniciais dentro de uma transação, ou seja, entram os três ou nenhum. Como a inserção só acontece com a tabela vazia, reiniciar o servidor não duplica nada.

### `src/routes/livros.js`

Contém as quatro rotas e duas funções auxiliares:

- `validarLivro(corpo)`: confere se `titulo`, `autor` e `genero` são textos não vazios e se `ano` é um número inteiro. Devolve uma mensagem de erro ou `null`.
- `lerId(valor)`: converte o `:id` da URL em inteiro positivo, ou devolve `null` se for inválido.

Todas as consultas ao banco usam parâmetros (`?`), o que evita SQL injection.

## Modelo de dados e carga inicial

Tabela `livros`:

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| id | INTEGER, chave primária, autoincremento | gerado pelo banco | não deve ser enviado no JSON de cadastro |
| titulo | TEXT | sim | |
| autor | TEXT | sim | |
| ano | INTEGER | sim | número inteiro no JSON (`1954`, não `"1954"`) |
| genero | TEXT | sim | |

Livros inseridos na primeira inicialização:

| Título | Autor | Ano | Gênero |
|---|---|---|---|
| Harry Potter e a Pedra Filosofal | J. K. Rowling | 1997 | Fantasia |
| O Hobbit | J. R. R. Tolkien | 1937 | Fantasia |
| Dom Casmurro | Machado de Assis | 1899 | Romance |

## Rotas

| Método | Endpoint | Descrição | Status de sucesso |
|---|---|---|---|
| GET | `/livros` | lista os livros e a quantidade | 200 |
| POST | `/livros` | cadastra um livro | 201 |
| PUT | `/livros/:id` | atualiza o livro do id informado | 200 |
| DELETE | `/livros/:id` | exclui o livro do id informado | 200 |

### GET /livros

Retorna um objeto com a quantidade e a lista de livros.

```json
{
  "quantidade": 3,
  "livros": [
    { "id": 1, "titulo": "Harry Potter e a Pedra Filosofal", "autor": "J. K. Rowling", "ano": 1997, "genero": "Fantasia" },
    { "id": 2, "titulo": "O Hobbit", "autor": "J. R. R. Tolkien", "ano": 1937, "genero": "Fantasia" },
    { "id": 3, "titulo": "Dom Casmurro", "autor": "Machado de Assis", "ano": 1899, "genero": "Romance" }
  ]
}
```

### POST /livros

Corpo da requisição (sem `id`):

```json
{
  "titulo": "A Sociedade do Anel",
  "autor": "J. R. R. Tolkien",
  "ano": 1954,
  "genero": "Fantasia"
}
```

Resposta `201 Created`:

```json
{
  "id": 4,
  "titulo": "A Sociedade do Anel",
  "autor": "J. R. R. Tolkien",
  "ano": 1954,
  "genero": "Fantasia"
}
```

Se faltar campo obrigatório ou houver campo inválido, responde `400 Bad Request`, por exemplo sem o campo `autor`:

```json
{ "erro": "O campo \"autor\" é obrigatório e deve ser um texto não vazio." }
```

### PUT /livros/:id

O id vem pela URL e os novos valores pelo corpo JSON, com os mesmos campos do POST. Exemplo: `PUT /livros/2`

```json
{
  "titulo": "O Hobbit — Edição revisada",
  "autor": "J. R. R. Tolkien",
  "ano": 1937,
  "genero": "Fantasia"
}
```

Resposta `200 OK` com o registro atualizado:

```json
{
  "id": 2,
  "titulo": "O Hobbit — Edição revisada",
  "autor": "J. R. R. Tolkien",
  "ano": 1937,
  "genero": "Fantasia"
}
```

Se o id não existir, responde `404 Not Found`:

```json
{ "erro": "Livro não encontrado." }
```

### DELETE /livros/:id

Exemplo: `DELETE /livros/3`. Resposta `200 OK`:

```json
{ "mensagem": "Livro excluído com sucesso." }
```

Se o id não existir, responde `404 Not Found` com `{ "erro": "Livro não encontrado." }`.

## Validação e tratamento de erros

| Situação | Status | Resposta |
|---|---|---|
| Campo obrigatório ausente, vazio ou com tipo errado (POST/PUT) | 400 | mensagem explicando o campo |
| `id` inválido na URL (por exemplo `abc`) | 400 | `"O id informado é inválido."` |
| JSON malformado no corpo | 400 | `"JSON inválido no corpo da requisição."` |
| Livro inexistente (PUT/DELETE) | 404 | `"Livro não encontrado."` |
| Rota inexistente | 404 | `"Rota não encontrada."` |
| Falha interna ou de banco | 500 | `"Erro interno do servidor."` (sem detalhes técnicos) |

## Testes e evidências

Os testes foram feitos com a extensão **REST Client** (Huachao Mao) do VS Code. As requisições estão no arquivo [`testes.http`](testes.http).

Como reproduzir:

1. Instale a extensão REST Client no VS Code.
2. Inicie a API com `npm start`.
3. Abra o `testes.http` e clique em **Send Request** acima de cada bloco, **na ordem** (de cima para baixo). A ordem importa porque os testes 6 e 7 dependem de o livro 3 existir.

Para repetir os testes com o banco no estado inicial, pare o servidor, apague o arquivo `livros.db` e inicie de novo.

Resultados dos 10 testes (prints dos testes 2, 8 e 10 em [`docs/evidences/`](docs/evidences/)):

| # | Requisição | Esperado | Obtido | Print |
|---|---|---|---|---|
| 1 | GET /livros | 3 livros e quantidade | 200 OK, `quantidade: 3` | - |
| 2 | POST /livros | 201 e livro criado | 201 Created, `id: 4` | ![teste 2](docs/evidences/teste-02-post.png) |
| 3 | GET /livros | livro novo aparece | 200 OK, `quantidade: 4` | - |
| 4 | PUT /livros/2 | registro atualizado | 200 OK, título alterado | - |
| 5 | GET /livros | dados atualizados aparecem | 200 OK, id 2 atualizado | - |
| 6 | DELETE /livros/3 | livro excluído | 200 OK, mensagem de confirmação | - |
| 7 | GET /livros | livro 3 não aparece | 200 OK, `quantidade: 3` sem o id 3 | - |
| 8 | PUT /livros/9999 | 404 | 404 Not Found | ![teste 8](docs/evidences/teste-08-put-404.png) |
| 9 | DELETE /livros/9999 | 404 | 404 Not Found | - |
| 10 | POST /livros sem autor | 400 com mensagem | 400 Bad Request, mensagem sobre o campo "autor" | ![teste 10](docs/evidences/teste-10-post-400.png) |

## Documentação da atividade

- [Enunciado da Lista de Exercícios 1 (PDF)](docs/requirements/lista-1-requisitos.pdf)
- [Prints de evidência dos testes](docs/evidences/)

## Decisões de projeto

- **Carga inicial:** os três livros só são inseridos quando a tabela está vazia. Se todos os livros forem excluídos e o servidor reiniciar, os três iniciais voltam.
- **DELETE:** retorna 200 com mensagem de confirmação, uma das duas opções aceitas no enunciado (a outra seria 204 sem conteúdo).
- **Tipo do `ano`:** precisa ser número inteiro no JSON. Texto como `"1954"` é rejeitado com 400.
- **Id inválido:** um id que não seja inteiro positivo (por exemplo `abc`) retorna 400. Um id válido que não existe retorna 404.
- **Banco:** o arquivo `livros.db` é criado pela própria aplicação e está no `.gitignore`, então cada máquina gera o seu.

## Autoria

Atividade individual da disciplina Backend Frameworks.

Autor: Jefté Pedro