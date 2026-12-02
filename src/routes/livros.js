const express = require('express');
const db = require('../database/database');

const router = express.Router();

function validarLivro(corpo) {
  if (!corpo || typeof corpo !== 'object') {
    return 'O corpo da requisição deve ser um JSON.';
  }

  const { titulo, autor, ano, genero } = corpo;
  const erros = [];

  for (const [campo, valor] of [['titulo', titulo], ['autor', autor], ['genero', genero]]) {
    if (typeof valor !== 'string' || valor.trim() === '') {
      erros.push(`O campo "${campo}" é obrigatório e deve ser um texto não vazio.`);
    }
  }

  if (!Number.isInteger(ano)) {
    erros.push('O campo "ano" é obrigatório e deve ser um número inteiro.');
  }

  return erros.length > 0 ? erros.join(' ') : null;
}

function lerId(valor) {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router.get('/', (req, res, next) => {
  try {
    const livros = db.prepare('SELECT * FROM livros').all();
    res.status(200).json({ quantidade: livros.length, livros });
  } catch (erro) {
    next(erro);
  }
});

router.post('/', (req, res, next) => {
  try {
    const mensagem = validarLivro(req.body);
    if (mensagem) {
      return res.status(400).json({ erro: mensagem });
    }

    const { titulo, autor, ano, genero } = req.body;
    const resultado = db
      .prepare('INSERT INTO livros (titulo, autor, ano, genero) VALUES (?, ?, ?, ?)')
      .run(titulo.trim(), autor.trim(), ano, genero.trim());

    const criado = db
      .prepare('SELECT * FROM livros WHERE id = ?')
      .get(resultado.lastInsertRowid);

    res.status(201).json(criado);
  } catch (erro) {
    next(erro);
  }
});

router.put('/:id', (req, res, next) => {
  try {
    const id = lerId(req.params.id);
    if (id === null) {
      return res.status(400).json({ erro: 'O id informado é inválido.' });
    }

    const mensagem = validarLivro(req.body);
    if (mensagem) {
      return res.status(400).json({ erro: mensagem });
    }

    const { titulo, autor, ano, genero } = req.body;
    const resultado = db
      .prepare('UPDATE livros SET titulo = ?, autor = ?, ano = ?, genero = ? WHERE id = ?')
      .run(titulo.trim(), autor.trim(), ano, genero.trim(), id);

    if (resultado.changes === 0) {
      return res.status(404).json({ erro: 'Livro não encontrado.' });
    }

    const atualizado = db.prepare('SELECT * FROM livros WHERE id = ?').get(id);
    res.status(200).json(atualizado);
  } catch (erro) {
    next(erro);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const id = lerId(req.params.id);
    if (id === null) {
      return res.status(400).json({ erro: 'O id informado é inválido.' });
    }

    const resultado = db.prepare('DELETE FROM livros WHERE id = ?').run(id);

    if (resultado.changes === 0) {
      return res.status(404).json({ erro: 'Livro não encontrado.' });
    }

    res.status(200).json({ mensagem: 'Livro excluído com sucesso.' });
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;