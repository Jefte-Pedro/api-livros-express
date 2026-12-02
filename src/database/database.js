const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', '..', 'livros.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS livros (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    autor TEXT NOT NULL,
    ano INTEGER NOT NULL,
    genero TEXT NOT NULL
  )
`);

const livrosIniciais = [
  ['Harry Potter e a Pedra Filosofal', 'J. K. Rowling', 1997, 'Fantasia'],
  ['O Hobbit', 'J. R. R. Tolkien', 1937, 'Fantasia'],
  ['Dom Casmurro', 'Machado de Assis', 1899, 'Romance'],
];

const { total } = db.prepare('SELECT COUNT(*) AS total FROM livros').get();

if (total === 0) {
  const inserir = db.prepare(
    'INSERT INTO livros (titulo, autor, ano, genero) VALUES (?, ?, ?, ?)'
  );
  const inserirTodos = db.transaction((livros) => {
    for (const livro of livros) inserir.run(...livro);
  });
  inserirTodos(livrosIniciais);
}

module.exports = db;